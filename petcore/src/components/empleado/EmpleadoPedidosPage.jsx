import { useState, useEffect } from 'react'
import { apiGetPedidos, apiActualizarEstadoPedido, apiCancelarPedido } from '../../api.js'

const STATUS_CFG = {
  preliminar: { cls: 'p-warn', label: 'Preliminar'  },
  confirmado: { cls: 'p-ok',   label: 'Confirmado'  },
  en_proceso: { cls: 'p-info', label: 'En proceso'  },
  entregado:  { cls: 'p-done', label: 'Entregado'   },
  cancelado:  { cls: 'p-err',  label: 'Cancelado'   },
}

const NEXT_STATUS = {
  preliminar: ['confirmado', 'cancelado'],
  confirmado: ['en_proceso', 'cancelado'],
  en_proceso: ['entregado',  'cancelado'],
  entregado:  [],
  cancelado:  [],
}

const STATUS_LABELS = {
  confirmado: 'Confirmar',
  en_proceso: 'Marcar en proceso',
  entregado:  'Marcar entregado',
  cancelado:  'Cancelar pedido',
}

export default function EmpleadoPedidosPage({ showToast }) {
  const [pedidos,  setPedidos]  = useState([])
  const [loading,  setLoading]  = useState(true)
  const [search,   setSearch]   = useState('')
  const [filterSt, setFilterSt] = useState('todos')
  const [expanded, setExpanded] = useState(null)

  const cargarPedidos = () => {
    setLoading(true)
    apiGetPedidos()
      .then(res => { if (res.success) setPedidos(res.data) })
      .finally(() => setLoading(false))
  }

  useEffect(() => { cargarPedidos() }, [])

  const filtered = pedidos.filter(p =>
    (filterSt === 'todos' || p.estado === filterSt) &&
    (
      p.cliente?.toLowerCase().includes(search.toLowerCase()) ||
      String(p.id).includes(search)
    )
  )

  const counts = pedidos.reduce((acc, p) => {
    acc[p.estado] = (acc[p.estado] || 0) + 1
    return acc
  }, {})

  const handleEstado = async (id, estado) => {
    try {
      const res = estado === 'cancelado'
        ? await apiCancelarPedido(id)
        : await apiActualizarEstadoPedido(id, estado)
      if (res.success) {
        showToast(`Pedido #${id} → "${STATUS_CFG[estado]?.label}"`, 'ok')
        cargarPedidos()
      } else {
        showToast(res.message || 'Error al actualizar.', 'err')
      }
    } catch {
      showToast('Error de conexión con el servidor.', 'err')
    }
  }

  return (
    <div className="page-anim">
      <div className="container">
        <h1 className="page-title">Gestión de pedidos</h1>

        {/* Tarjetas resumen */}
        <div className="emp-stats-grid">
          {[
            { key: 'preliminar', label: 'Preliminares', icon: '🕐', cls: 'estat-warn' },
            { key: 'confirmado', label: 'Confirmados',  icon: '✅', cls: 'estat-ok'   },
            { key: 'en_proceso', label: 'En proceso',   icon: '🚚', cls: 'estat-info' },
            { key: 'entregado',  label: 'Entregados',   icon: '📦', cls: 'estat-done' },
          ].map(s => (
            <div
              key={s.key}
              className={`emp-stat-card ${s.cls}${filterSt === s.key ? ' emp-stat-active' : ''}`}
              onClick={() => setFilterSt(filterSt === s.key ? 'todos' : s.key)}
            >
              <div className="emp-stat-icon">{s.icon}</div>
              <div className="emp-stat-num">{counts[s.key] || 0}</div>
              <div className="emp-stat-lbl">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Filtros */}
        <div className="emp-filter-row">
          <div style={{ position: 'relative', flex: 1 }}>
            <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>🔍</span>
            <input
              className="form-input"
              style={{ paddingLeft: 36 }}
              placeholder="Buscar por cliente o ID de pedido..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="select-wrapper" style={{ minWidth: 180 }}>
            <select className="form-select" value={filterSt} onChange={e => setFilterSt(e.target.value)}>
              <option value="todos">Todos los estados</option>
              {Object.entries(STATUS_CFG).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Lista de pedidos */}
        <div className="section-card" style={{ padding: 0, overflow: 'hidden' }}>
          {loading ? (
            <div className="empty-state"><div className="empty-icon">⏳</div><p>Cargando pedidos...</p></div>
          ) : filtered.length === 0 ? (
            <div className="empty-state"><div className="empty-icon">📋</div><p>No hay pedidos que coincidan.</p></div>
          ) : (
            filtered.map(p => {
              const cfg       = STATUS_CFG[p.estado] || {}
              const nextStats = NEXT_STATUS[p.estado] || []
              const isOpen    = expanded === p.id
              const fecha     = new Date(p.creado_en).toLocaleDateString('es-CO')

              return (
                <div key={p.id} className="emp-pedido-card">
                  <div className="emp-pedido-header" onClick={() => setExpanded(isOpen ? null : p.id)}>
                    <div className="emp-ped-left">
                      <span className="emp-ped-id">#{p.id}</span>
                      <div>
                        <div className="emp-ped-client">{p.cliente}</div>
                        <div className="emp-ped-date">
                          {fecha}{p.direccion && ` · 📍 ${p.direccion}`}
                        </div>
                      </div>
                    </div>
                    <div className="emp-ped-right">
                      <div className="emp-ped-total">${parseFloat(p.total).toLocaleString('es-CO')}</div>
                      <span className={`pill ${cfg.cls}`}>
                        <span className="pill-dot" />{cfg.label}
                      </span>
                      <span className="expand-icon">{isOpen ? '▲' : '▼'}</span>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="emp-pedido-detail">
                      <div className="emp-items-list">
                        <p className="emp-detail-label">Resumen del pedido</p>
                        <div className="emp-item-row">
                          <span style={{ color: 'var(--texto-s)' }}>Subtotal</span>
                          <span>${parseFloat(p.subtotal).toLocaleString('es-CO')}</span>
                        </div>
                        <div className="emp-item-row">
                          <span style={{ color: 'var(--texto-s)' }}>Envío</span>
                          <span>${parseFloat(p.costo_envio).toLocaleString('es-CO')}</span>
                        </div>
                        <div className="emp-item-total">
                          <span>Total</span>
                          <span>${parseFloat(p.total).toLocaleString('es-CO')}</span>
                        </div>
                        {p.notas && (
                          <p style={{ fontSize: 12, color: 'var(--texto-s)', marginTop: 8 }}>📝 {p.notas}</p>
                        )}
                      </div>

                      {nextStats.length > 0 && (
                        <div className="emp-actions">
                          <p className="emp-detail-label">Actualizar estado</p>
                          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                            {nextStats.map(ns => (
                              <button
                                key={ns}
                                className={`btn btn-sm ${ns === 'cancelado' ? 'btn-danger' : 'btn-primary'}`}
                                onClick={() => handleEstado(p.id, ns)}
                              >
                                {STATUS_LABELS[ns]}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {nextStats.length === 0 && (
                        <div style={{ fontSize: 13, color: 'var(--texto-s)', padding: '0.5rem 0' }}>
                          Estado final — sin más acciones.
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })
          )}
        </div>

      </div>
    </div>
  )
}