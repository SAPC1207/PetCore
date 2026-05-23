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

export default function AdminPedidosPage({ showToast }) {
  const [pedidos,   setPedidos]   = useState([])
  const [loading,   setLoading]   = useState(true)
  const [search,    setSearch]    = useState('')
  const [filterSt,  setFilterSt]  = useState('todos')
  const [expanded,  setExpanded]  = useState(null)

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
      p.cliente_email?.toLowerCase().includes(search.toLowerCase()) ||
      String(p.id).includes(search)
    )
  )

  const counts      = pedidos.reduce((acc, p) => { acc[p.estado] = (acc[p.estado] || 0) + 1; return acc }, {})
  const totalFact   = pedidos
    .filter(p => ['confirmado','en_proceso','entregado'].includes(p.estado))
    .reduce((s, p) => s + parseFloat(p.total), 0)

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
        <h1 className="page-title">Todos los pedidos</h1>

        {/* KPIs */}
        <div className="adm-kpi-grid" style={{ gridTemplateColumns: 'repeat(5,1fr)', marginBottom: '1.5rem' }}>
          {[
            { label: 'Total pedidos', value: pedidos.length,          icon: '📋', cls: 'kpi-blue'  },
            { label: 'Preliminares',  value: counts.preliminar || 0,  icon: '🕐', cls: 'kpi-warn'  },
            { label: 'En proceso',    value: counts.en_proceso || 0,  icon: '🚚', cls: 'kpi-blue'  },
            { label: 'Entregados',    value: counts.entregado  || 0,  icon: '✅', cls: 'kpi-green' },
            { label: 'Facturado',     value: `$${(totalFact/1000000).toFixed(2)}M`, icon: '💵', cls: 'kpi-green' },
          ].map(k => (
            <div key={k.label} className={`adm-kpi-card ${k.cls}`}>
              <div className="kpi-icon">{k.icon}</div>
              <div className="kpi-value">{k.value}</div>
              <div className="kpi-label">{k.label}</div>
            </div>
          ))}
        </div>

        {/* Filtros */}
        <div className="emp-filter-row" style={{ marginBottom: '1.2rem' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>🔍</span>
            <input className="form-input" style={{ paddingLeft: 36 }}
              placeholder="Buscar por cliente, correo o ID..."
              value={search} onChange={e => setSearch(e.target.value)} />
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

        <p style={{ fontSize: 12, color: 'var(--texto-s)', marginBottom: '1rem' }}>
          {filtered.length} pedido{filtered.length !== 1 ? 's' : ''} encontrado{filtered.length !== 1 ? 's' : ''}
        </p>

        {/* Lista */}
        <div className="section-card" style={{ padding: 0, overflow: 'hidden' }}>
          {loading ? (
            <div className="empty-state"><div className="empty-icon">⏳</div><p>Cargando pedidos...</p></div>
          ) : filtered.length === 0 ? (
            <div className="empty-state"><div className="empty-icon">📋</div><p>No hay pedidos que coincidan.</p></div>
          ) : (
            filtered.map(p => {
              const cfg        = STATUS_CFG[p.estado] || {}
              const nextStats  = NEXT_STATUS[p.estado] || []
              const isOpen     = expanded === p.id
              const fecha      = new Date(p.creado_en).toLocaleDateString('es-CO')

              return (
                <div key={p.id} className="emp-pedido-card">
                  <div className="emp-pedido-header" onClick={() => setExpanded(isOpen ? null : p.id)}>
                    <div className="emp-ped-left">
                      <span className="emp-ped-id">#{p.id}</span>
                      <div>
                        <div className="emp-ped-client">{p.cliente}</div>
                        <div className="emp-ped-date">
                          {p.cliente_email} · {fecha}
                          {p.direccion && ` · 📍 ${p.direccion}`}
                        </div>
                      </div>
                    </div>
                    <div className="emp-ped-right">
                      <div className="emp-ped-total">${parseFloat(p.total).toLocaleString('es-CO')}</div>
                      <span className={`pill ${cfg.cls}`}><span className="pill-dot" />{cfg.label}</span>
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