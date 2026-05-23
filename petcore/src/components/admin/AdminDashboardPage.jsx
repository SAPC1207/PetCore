import { useState, useEffect } from 'react'
import { apiGetDashboard } from '../../api.js'

const STATUS_CFG = {
  preliminar: { cls: 'p-warn', label: 'Preliminar'  },
  confirmado: { cls: 'p-ok',   label: 'Confirmado'  },
  en_proceso: { cls: 'p-info', label: 'En proceso'  },
  entregado:  { cls: 'p-done', label: 'Entregado'   },
  cancelado:  { cls: 'p-err',  label: 'Cancelado'   },
}

export default function AdminDashboardPage({ onNav }) {
  const [data,    setData]    = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(false)

  useEffect(() => {
    apiGetDashboard()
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
        <h1 className="page-title">Dashboard</h1>
        <div className="empty-state"><div className="empty-icon">⏳</div><p>Cargando métricas...</p></div>
      </div>
    </div>
  )

  if (error) return (
    <div className="page-anim">
      <div className="container">
        <h1 className="page-title">Dashboard</h1>
        <div className="empty-state"><div className="empty-icon">❌</div><p>Error al cargar el dashboard. Verifica que el backend esté corriendo.</p></div>
      </div>
    </div>
  )

  const { kpis, ventas_semana, stock_bajo, ultimos_pedidos } = data
  const maxMonto = Math.max(...ventas_semana.map(d => d.monto), 1)

  return (
    <div className="page-anim">
      <div className="container">
        <h1 className="page-title">Dashboard</h1>

        {/* KPIs */}
        <div className="adm-kpi-grid">
          {[
            { icon: '📦', label: 'Pedidos esta semana',  value: kpis.pedidos_semana,                                    sub: `${kpis.pedidos_pendientes} preliminares`, cls: 'kpi-blue'  },
            { icon: '💵', label: 'Ventas esta semana',   value: `$${(kpis.ventas_semana/1000000).toFixed(2)}M`,         sub: 'Pedidos confirmados',                    cls: 'kpi-green' },
            { icon: '👥', label: 'Usuarios activos',     value: kpis.usuarios_activos,                                  sub: 'Cuentas habilitadas',                    cls: 'kpi-blue'  },
            { icon: '⚠️', label: 'Productos stock bajo', value: kpis.stock_bajo, sub: 'Requieren atención',
              cls: kpis.stock_bajo > 0 ? 'kpi-err' : 'kpi-green',
              action: () => onNav('Inventario') },
          ].map(k => (
            <div
              key={k.label}
              className={`adm-kpi-card ${k.cls}${k.action ? ' kpi-clickable' : ''}`}
              onClick={k.action}
            >
              <div className="kpi-icon">{k.icon}</div>
              <div className="kpi-value">{k.value}</div>
              <div className="kpi-label">{k.label}</div>
              <div className="kpi-sub">{k.sub}</div>
            </div>
          ))}
        </div>

        <div className="adm-dash-grid">

          {/* Gráfico ventas semana */}
          <div className="section-card">
            <div className="section-title">📈 Ventas por día (esta semana)</div>
            {ventas_semana.length === 0 ? (
              <div className="empty-state" style={{ padding: '2rem' }}>
                <div className="empty-icon">📊</div>
                <p>No hay ventas registradas esta semana.</p>
              </div>
            ) : (
              <div className="adm-bar-chart">
                {ventas_semana.map(d => (
                  <div key={d.dia} className="adm-bar-col">
                    <div className="adm-bar-label-top">
                      ${(d.monto / 1000).toFixed(0)}k
                    </div>
                    <div className="adm-bar-track">
                      <div
                        className="adm-bar-fill"
                        style={{ height: `${(d.monto / maxMonto) * 100}%` }}
                      />
                    </div>
                    <div className="adm-bar-day">{d.dia}</div>
                    <div className="adm-bar-pedidos">{d.pedidos} ped.</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Últimos pedidos */}
          <div className="section-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.1rem' }}>
              <div className="section-title" style={{ marginBottom: 0 }}>🧾 Últimos pedidos</div>
              <button className="btn btn-secondary btn-sm" onClick={() => onNav('Pedidos')}>Ver todos</button>
            </div>
            {ultimos_pedidos.length === 0 ? (
              <div className="empty-state" style={{ padding: '1.5rem' }}>
                <div className="empty-icon">📋</div>
                <p>No hay pedidos aún.</p>
              </div>
            ) : (
              ultimos_pedidos.map(p => {
                const cfg = STATUS_CFG[p.estado] || {}
                return (
                  <div key={p.id} className="adm-recent-row">
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{p.cliente}</div>
                      <div style={{ fontSize: 11, color: 'var(--texto-s)' }}>
                        #{p.id} · {new Date(p.creado_en).toLocaleDateString('es-CO')}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontFamily: 'var(--fd)', fontWeight: 700, color: 'var(--verde)', fontSize: 14 }}>
                        ${p.total.toLocaleString('es-CO')}
                      </span>
                      <span className={`pill ${cfg.cls}`}>
                        <span className="pill-dot" />{cfg.label}
                      </span>
                    </div>
                  </div>
                )
              })
            )}
          </div>

        </div>

        {/* Alertas de stock */}
        {stock_bajo.length > 0 && (
          <div className="section-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div className="section-title" style={{ marginBottom: 0 }}>🔔 Alertas de inventario</div>
              <button className="btn btn-secondary btn-sm" onClick={() => onNav('Inventario')}>Ir a inventario</button>
            </div>
            <div className="adm-alerts-grid">
              {stock_bajo.map(p => (
                <div key={p.id} className={`adm-alert-item${p.stock_total === 0 ? ' alert-err' : ' alert-warn'}`}>
                  <span style={{ fontSize: '1.4rem' }}>{p.emoji}</span>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{p.nombre}</div>
                    <div style={{ fontSize: 11 }}>
                      {p.stock_total === 0 ? '🚫 Sin stock' : `⚠️ Solo ${p.stock_total} unidades`}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
