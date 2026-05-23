import { useState, useMemo } from 'react'
import { MOCK_PRODUCTS } from '../../data.js'

const CATS = ['Todos', 'Alimento', 'Accesorio', 'Higiene']

function stockLevel(stock) {
  if (stock === 0)  return { cls: 'p-err',  label: 'Sin stock',   bar: 0,   barCls: 'bar-err'  }
  if (stock <= 5)   return { cls: 'p-warn', label: 'Stock bajo',  bar: 20,  barCls: 'bar-warn' }
  if (stock <= 15)  return { cls: 'p-info', label: 'Stock medio', bar: 55,  barCls: 'bar-info' }
  return              { cls: 'p-ok',   label: 'Stock OK',    bar: 100, barCls: 'bar-ok'   }
}

export default function EmpleadoInventarioPage({ showToast }) {
  const [search,  setSearch]  = useState('')
  const [cat,     setCat]     = useState('Todos')
  const [sortBy,  setSortBy]  = useState('nombre')
  const [view,    setView]    = useState('tabla') // 'tabla' | 'tarjetas'

  const filtered = useMemo(() => {
    let list = MOCK_PRODUCTS.filter(p =>
      (cat === 'Todos' || p.cat === cat) &&
      p.name.toLowerCase().includes(search.toLowerCase())
    )
    switch (sortBy) {
      case 'stock-asc':  return [...list].sort((a, b) => a.stock - b.stock)
      case 'stock-desc': return [...list].sort((a, b) => b.stock - a.stock)
      case 'precio':     return [...list].sort((a, b) => a.price - b.price)
      default:           return [...list].sort((a, b) => a.name.localeCompare(b.name))
    }
  }, [search, cat, sortBy])

  // Resumen general
  const sinStock  = MOCK_PRODUCTS.filter(p => p.stock === 0).length
  const stockBajo = MOCK_PRODUCTS.filter(p => p.stock > 0 && p.stock <= 5).length
  const stockOk   = MOCK_PRODUCTS.filter(p => p.stock > 15).length
  const totalProd = MOCK_PRODUCTS.length

  return (
    <div className="page-anim">
      <div className="container">
        <h1 className="page-title">Inventario</h1>

        {/* ── Resumen ── */}
        <div className="inv-summary-grid">
          <div className="inv-sum-card inv-sum-total">
            <div className="inv-sum-icon">📦</div>
            <div className="inv-sum-num">{totalProd}</div>
            <div className="inv-sum-lbl">Productos totales</div>
          </div>
          <div className="inv-sum-card inv-sum-ok">
            <div className="inv-sum-icon">✅</div>
            <div className="inv-sum-num">{stockOk}</div>
            <div className="inv-sum-lbl">Stock OK</div>
          </div>
          <div className="inv-sum-card inv-sum-warn">
            <div className="inv-sum-icon">⚠️</div>
            <div className="inv-sum-num">{stockBajo}</div>
            <div className="inv-sum-lbl">Stock bajo</div>
          </div>
          <div className="inv-sum-card inv-sum-err">
            <div className="inv-sum-icon">🚫</div>
            <div className="inv-sum-num">{sinStock}</div>
            <div className="inv-sum-lbl">Sin stock</div>
          </div>
        </div>

        {/* ── Filtros ── */}
        <div className="emp-filter-row">
          <div style={{ position: 'relative', flex: 1 }}>
            <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>🔍</span>
            <input
              className="form-input"
              style={{ paddingLeft: 36 }}
              placeholder="Buscar producto..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: 6 }}>
            {CATS.map(c => (
              <button
                key={c}
                className={`cat-pill${cat === c ? ' pill-active' : ''}`}
                onClick={() => setCat(c)}
              >{c}</button>
            ))}
          </div>

          <div className="select-wrapper" style={{ minWidth: 180 }}>
            <select className="form-select" value={sortBy} onChange={e => setSortBy(e.target.value)}>
              <option value="nombre">Ordenar: Nombre</option>
              <option value="stock-asc">Stock: menor a mayor</option>
              <option value="stock-desc">Stock: mayor a menor</option>
              <option value="precio">Precio</option>
            </select>
          </div>

          {/* Toggle vista */}
          <div className="inv-view-toggle">
            <button
              className={`inv-view-btn${view === 'tabla' ? ' active' : ''}`}
              onClick={() => setView('tabla')}
              title="Vista tabla"
            >☰</button>
            <button
              className={`inv-view-btn${view === 'tarjetas' ? ' active' : ''}`}
              onClick={() => setView('tarjetas')}
              title="Vista tarjetas"
            >⊞</button>
          </div>
        </div>

        <p style={{ fontSize: 12, color: 'var(--texto-s)', marginBottom: '1rem' }}>
          {filtered.length} producto{filtered.length !== 1 ? 's' : ''} encontrado{filtered.length !== 1 ? 's' : ''}
        </p>

        {/* ── Vista tabla ── */}
        {view === 'tabla' && (
          <div className="section-card" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Categoría</th>
                    <th>Precio</th>
                    <th>Stock actual</th>
                    <th>Estado</th>
                    <th>Nivel</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(p => {
                    const lvl = stockLevel(p.stock)
                    return (
                      <tr key={p.id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <span style={{ fontSize: '1.4rem' }}>{p.emoji}</span>
                            <div>
                              <div style={{ fontWeight: 600, fontSize: 13 }}>{p.name}</div>
                              <div style={{ fontSize: 11, color: 'var(--texto-s)' }}>{p.desc}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--verde-med)', textTransform: 'uppercase', letterSpacing: '.4px' }}>
                            {p.cat}
                          </span>
                        </td>
                        <td style={{ fontFamily: 'var(--fd)', fontWeight: 700, color: 'var(--verde)', fontSize: 14 }}>
                          ${p.price.toLocaleString('es-CO')}
                        </td>
                        <td style={{ fontWeight: 700, fontSize: 15 }}>{p.stock} uds</td>
                        <td>
                          <span className={`pill ${lvl.cls}`}>
                            <span className="pill-dot" />{lvl.label}
                          </span>
                        </td>
                        <td style={{ minWidth: 100 }}>
                          <div className="inv-bar-wrap">
                            <div className={`inv-bar ${lvl.barCls}`} style={{ width: `${lvl.bar}%` }} />
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Vista tarjetas ── */}
        {view === 'tarjetas' && (
          <div className="inv-cards-grid">
            {filtered.map(p => {
              const lvl = stockLevel(p.stock)
              return (
                <div key={p.id} className="inv-product-card">
                  <div className="inv-card-emoji">{p.emoji}</div>
                  <div className="inv-card-cat">{p.cat}</div>
                  <div className="inv-card-name">{p.name}</div>
                  <div className="inv-card-desc">{p.desc}</div>
                  <div className="inv-card-bottom">
                    <div style={{ fontFamily: 'var(--fd)', fontSize: '1.1rem', fontWeight: 700, color: 'var(--verde)' }}>
                      ${p.price.toLocaleString('es-CO')}
                    </div>
                    <span className={`pill ${lvl.cls}`}>
                      <span className="pill-dot" />{p.stock} uds
                    </span>
                  </div>
                  <div className="inv-bar-wrap" style={{ marginTop: 8 }}>
                    <div className={`inv-bar ${lvl.barCls}`} style={{ width: `${lvl.bar}%` }} />
                  </div>
                  {p.stock <= 5 && (
                    <div className="inv-alert-badge">
                      {p.stock === 0 ? '🚫 Reabastecer urgente' : '⚠️ Stock bajo — avisar admin'}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}

      </div>
    </div>
  )
}
