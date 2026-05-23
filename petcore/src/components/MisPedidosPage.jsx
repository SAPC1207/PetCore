import { useState, useEffect } from 'react'
import { apiGetPedidos, apiCancelarPedido } from '../api.js'

export default function MisPedidosPage({ showToast }) {
  const [pedidos,  setPedidos]  = useState([])
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState(false)
  const [expanded, setExpanded] = useState(null)

  const cargarPedidos = () => {
    setLoading(true)
    apiGetPedidos()
      .then(res => {
        if (res.success) setPedidos(res.data)
        else setError(true)
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }

  useEffect(() => { cargarPedidos() }, [])

  const handleCancelar = async (id) => {
    if (!window.confirm('¿Estás seguro de que deseas cancelar este pedido?')) return
    try {
      const res = await apiCancelarPedido(id)
      if (res.success) {
        showToast('Pedido cancelado correctamente.', 'warn')
        cargarPedidos()
      } else {
        showToast(res.message || 'No se pudo cancelar el pedido.', 'err')
      }
    } catch {
      showToast('Error de conexión con el servidor.', 'err')
    }
  }

  const statusConfig = {
    preliminar: { cls: 'p-warn', label: 'Preliminar'  },
    confirmado: { cls: 'p-ok',   label: 'Confirmado'  },
    en_proceso: { cls: 'p-info', label: 'En proceso'  },
    entregado:  { cls: 'p-done', label: 'Entregado'   },
    cancelado:  { cls: 'p-err',  label: 'Cancelado'   },
  }

  if (loading) {
    return (
      <div className="page-anim">
        <div className="container">
          <h1 className="page-title">Mis pedidos</h1>
          <div className="empty-state">
            <div className="empty-icon">⏳</div>
            <p>Cargando pedidos...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="page-anim">
        <div className="container">
          <h1 className="page-title">Mis pedidos</h1>
          <div className="empty-state">
            <div className="empty-icon">❌</div>
            <p>Error al cargar los pedidos. Verifica que el backend esté corriendo.</p>
          </div>
        </div>
      </div>
    )
  }

  if (!pedidos.length) {
    return (
      <div className="page-anim">
        <div className="container">
          <h1 className="page-title">Mis pedidos</h1>
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <p>Aún no has realizado ningún pedido.<br />¡Crea tu primer pedido ahora!</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="page-anim">
      <div className="container">
        <h1 className="page-title">Mis pedidos</h1>
        <p style={{ fontSize: 14, color: 'var(--texto-s)', marginBottom: '1.5rem' }}>
          {pedidos.length} pedido{pedidos.length !== 1 ? 's' : ''} en total
        </p>

        {pedidos.map(o => {
          const cfg    = statusConfig[o.estado] || { cls: 'p-warn', label: o.estado }
          const isOpen = expanded === o.id
          const fecha  = new Date(o.creado_en).toLocaleDateString('es-CO')

          return (
            <div key={o.id} className="order-card-v2">

              {/* Cabecera */}
              <div
                className="order-card-header"
                onClick={() => setExpanded(isOpen ? null : o.id)}
              >
                <div>
                  <div className="oc-id">Pedido #{o.id}</div>
                  <div className="oc-prods">{o.direccion || 'Sin dirección registrada'}</div>
                  <div className="oc-date">{fecha}</div>
                </div>
                <div className="oc-right">
                  <div className="oc-total">${parseFloat(o.total).toLocaleString('es-CO')}</div>
                  <span className={`pill ${cfg.cls}`}>
                    <span className="pill-dot" />
                    {cfg.label}
                  </span>
                  <span className="expand-icon">{isOpen ? '▲' : '▼'}</span>
                </div>
              </div>

              {/* Detalle expandible */}
              {isOpen && (
                <div className="order-card-detail">
                  <div style={{ borderTop: '1px solid var(--borde)', paddingTop: '1rem', marginTop: '.5rem' }}>
                    <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--texto-s)', textTransform: 'uppercase', letterSpacing: '.5px', marginBottom: 10 }}>
                      Detalle del pedido
                    </p>

                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '5px 0', borderBottom: '1px solid var(--crema-osc)' }}>
                      <span style={{ color: 'var(--texto-s)' }}>Subtotal</span>
                      <span>${parseFloat(o.subtotal).toLocaleString('es-CO')}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '5px 0', borderBottom: '1px solid var(--crema-osc)' }}>
                      <span style={{ color: 'var(--texto-s)' }}>Envío</span>
                      <span>${parseFloat(o.costo_envio).toLocaleString('es-CO')}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15, fontWeight: 700, color: 'var(--verde)', paddingTop: 8 }}>
                      <span>Total</span>
                      <span>${parseFloat(o.total).toLocaleString('es-CO')}</span>
                    </div>

                    {o.direccion && (
                      <p style={{ fontSize: 12, color: 'var(--texto-s)', marginTop: 10 }}>
                        📍 {o.direccion}
                      </p>
                    )}

                    {o.notas && (
                      <p style={{ fontSize: 12, color: 'var(--texto-s)', marginTop: 6 }}>
                        📝 {o.notas}
                      </p>
                    )}

                    {/* Botón cancelar si está en estado preliminar o confirmado */}
                    {['preliminar', 'confirmado'].includes(o.estado) && (
                      <div style={{ marginTop: 12 }}>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleCancelar(o.id)}
                        >
                          Cancelar pedido
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}