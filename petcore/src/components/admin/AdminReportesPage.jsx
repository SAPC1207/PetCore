import { useState, useEffect } from 'react'
import { apiGetMetricas } from '../../api.js'

const CAT_COLORS = { Alimento: 'var(--verde)', Accesorio: 'var(--azul)', Higiene: 'var(--naranja)' }

export default function AdminReportesPage() {
  const [data,    setData]    = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(false)

  useEffect(() => {
    apiGetMetricas()
      .then(res => {
        if (res.success) setData(res.data)
        else setError(true)
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="page-anim">
      <div className="container">
        <h1 className="page-title">Reportes y métricas</h1>
        <div className="empty-state"><div className="empty-icon">⏳</div><p>Cargando reportes...</p></div>
      </div>
    </div>
  )

  if (error) return (
    <div className="page-anim">
      <div className="container">
        <h1 className="page-title">Reportes y métricas</h1>
        <div className="empty-state"><div className="empty-icon">❌</div><p>Error al cargar los reportes. Verifica que el backend esté corriendo.</p></div>
      </div>
    </div>
  )

  const { kpis, ventas_mes, ventas_cat, top_productos, top_clientes } = data
  const maxMonto   = Math.max(...ventas_mes.map(d => d.monto), 1)
  const maxVentas  = Math.max(...top_productos.map(p => p.ventas), 1)

  return (
    <div className="page-anim">
      <div className="container">
        <h1 className="page-title">Reportes y métricas</h1>

        {/* KPIs */}
        <div className="adm-kpi-grid" style={{ gridTemplateColumns: 'repeat(4,1fr)', marginBottom: '1.5rem' }}>
          {[
            { icon: '💵', label: 'Ingresos totales',  value: `$${(kpis.total_ingresos/1000000).toFixed(2)}M`, cls: 'kpi-green' },
            { icon: '📦', label: 'Pedidos totales',   value: kpis.total_pedidos,                              cls: 'kpi-blue'  },
            { icon: '🛒', label: 'Ticket promedio',   value: `$${kpis.ticket_promedio.toLocaleString('es-CO')}`, cls: 'kpi-blue' },
            { icon: '👥', label: 'Clientes activos',  value: kpis.clientes_activos,                           cls: 'kpi-green' },
          ].map(k => (
            <div key={k.label} className={`adm-kpi-card ${k.cls}`}>
              <div className="kpi-icon">{k.icon}</div>
              <div className="kpi-value">{k.value}</div>
              <div className="kpi-label">{k.label}</div>
            </div>
          ))}
        </div>

        <div className="adm-dash-grid">

          {/* Gráfico ventas por mes */}
          <div className="section-card">
            <div className="section-title">📈 Ventas mensuales</div>
            {ventas_mes.length === 0 ? (
              <div className="empty-state" style={{ padding: '2rem' }}>
                <div className="empty-icon">📊</div>
                <p>No hay ventas registradas aún.</p>
              </div>
            ) : (
              <div className="adm-bar-chart">
                {ventas_mes.map(d => (
                  <div key={d.mes} className="adm-bar-col">
                    <div className="adm-bar-label-top">${(d.monto / 1000000).toFixed(1)}M</div>
                    <div className="adm-bar-track">
                      <div className="adm-bar-fill" style={{ height: `${(d.monto / maxMonto) * 100}%` }} />
                    </div>
                    <div className="adm-bar-day">{d.mes}</div>
                    <div className="adm-bar-pedidos">{d.pedidos} ped.</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Ventas por categoría */}
          <div className="section-card">
            <div className="section-title">🏷️ Ventas por categoría</div>
            {ventas_cat.length === 0 ? (
              <div className="empty-state" style={{ padding: '2rem' }}>
                <div className="empty-icon">📊</div>
                <p>No hay ventas por categoría aún.</p>
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '0.5rem' }}>
                  {ventas_cat.map(c => (
                    <div key={c.categoria}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13 }}>
                        <span style={{ fontWeight: 600 }}>{c.categoria}</span>
                        <span style={{ color: 'var(--texto-s)' }}>
                          ${(c.monto / 1000000).toFixed(2)}M · <strong>{c.pct}%</strong>
                        </span>
                      </div>
                      <div className="inv-bar-wrap" style={{ height: 10, borderRadius: 5 }}>
                        <div style={{
                          height: '100%',
                          width:  `${c.pct}%`,
                          background: CAT_COLORS[c.categoria] || 'var(--verde)',
                          borderRadius: 5,
                          transition: 'width .5s ease',
                        }} />
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 14, marginTop: '1.5rem', flexWrap: 'wrap' }}>
                  {ventas_cat.map(c => (
                    <div key={c.categoria} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12 }}>
                      <div style={{ width: 10, height: 10, borderRadius: 2, background: CAT_COLORS[c.categoria] || 'var(--verde)' }} />
                      {c.categoria}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

        </div>

        <div className="adm-dash-grid">

          {/* Top productos */}
          <div className="section-card">
            <div className="section-title">🏆 Productos más vendidos</div>
            {top_productos.length === 0 ? (
              <div className="empty-state" style={{ padding: '1.5rem' }}>
                <div className="empty-icon">📦</div>
                <p>No hay ventas de productos aún.</p>
              </div>
            ) : (
              top_productos.map((p, i) => (
                <div key={p.nombre} style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '10px 0',
                  borderBottom: i < top_productos.length - 1 ? '1px solid var(--crema-osc)' : 'none',
                }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: '50%',
                    background: i === 0 ? '#FFD700' : i === 1 ? '#C0C0C0' : i === 2 ? '#CD7F32' : 'var(--crema-osc)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 12, fontWeight: 700,
                    color: i < 3 ? 'white' : 'var(--texto-s)',
                    flexShrink: 0,
                  }}>{i + 1}</div>
                  <span style={{ fontSize: '1.3rem' }}>{p.emoji}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {p.nombre}
                    </div>
                    <div style={{ marginTop: 4 }}>
                      <div className="inv-bar-wrap">
                        <div style={{
                          height: '100%',
                          width: `${(p.ventas / maxVentas) * 100}%`,
                          background: 'var(--verde-claro)',
                          borderRadius: 3,
                        }} />
                      </div>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--verde)' }}>{p.ventas} uds</div>
                    <div style={{ fontSize: 11, color: 'var(--texto-s)' }}>${(p.ingresos / 1000000).toFixed(2)}M</div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Top clientes */}
          <div className="section-card">
            <div className="section-title">👥 Clientes frecuentes</div>
            {top_clientes.length === 0 ? (
              <div className="empty-state" style={{ padding: '1.5rem' }}>
                <div className="empty-icon">👥</div>
                <p>No hay clientes con pedidos aún.</p>
              </div>
            ) : (
              <>
                {top_clientes.map((c, i) => (
                  <div key={c.nombre} style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '10px 0',
                    borderBottom: i < top_clientes.length - 1 ? '1px solid var(--crema-osc)' : 'none',
                  }}>
                    <div className="nav-avatar av-cliente" style={{ width: 36, height: 36, fontSize: 13, flexShrink: 0 }}>
                      {c.nombre.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{c.nombre}</div>
                      <div style={{ fontSize: 11, color: 'var(--texto-s)' }}>{c.pedidos} pedidos realizados</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontFamily: 'var(--fd)', fontWeight: 700, fontSize: 14, color: 'var(--verde)' }}>
                        ${c.total.toLocaleString('es-CO')}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--texto-s)' }}>total gastado</div>
                    </div>
                  </div>
                ))}
                <button className="btn btn-secondary btn-full" style={{ marginTop: '1rem' }}>
                  📥 Exportar reporte CSV
                </button>
              </>
            )}
          </div>

        </div>
      </div>
    </div>
  )
}