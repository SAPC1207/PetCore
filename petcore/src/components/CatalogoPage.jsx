import { useState, useMemo, useEffect } from 'react'
import { apiGetProductos } from '../api.js'
import ProductDetailPage from './ProductDetailPage.jsx'

const CATS = ['Todos', 'Alimento', 'Accesorio', 'Higiene']

const SORT_OPTIONS = [
  { value: 'default',    label: 'Relevancia'            },
  { value: 'price-asc',  label: 'Precio: menor a mayor' },
  { value: 'price-desc', label: 'Precio: mayor a menor' },
  { value: 'rating',     label: 'Mejor valorados'       },
  { value: 'stock',      label: 'Disponibilidad'        },
]

function stockInfo(stock) {
  if (stock === 0) return ['s-out', 'Sin stock']
  if (stock <= 5)  return ['s-low', `Pocas (${stock})`]
  return ['s-ok', `${stock} disp.`]
}

function Stars({ rating }) {
  return (
    <span style={{ display: 'inline-flex', gap: 2 }}>
      {[1, 2, 3, 4, 5].map(i => (
        <span key={i} style={{ color: i <= Math.round(rating) ? '#F4A261' : '#D3D1C7', fontSize: 13 }}>★</span>
      ))}
    </span>
  )
}

// Normaliza producto del backend al formato que usa el frontend
function normalizar(p) {
  return {
    id:       p.id,
    name:     p.nombre,
    cat:      p.categoria,
    emoji:    p.emoji    || '🐾',
    price:    parseFloat(p.precio),
    stock:    p.stock_disponible ?? p.stock_total,
    desc:     p.descripcion,
    detail:   p.descripcion_larga || p.descripcion,
    rating:   parseFloat(p.rating) || 4.5,
    reviews:  p.reviews || 0,
    tags:     [p.categoria],
  }
}

export default function CatalogoPage({ cart, onAdd, onAddWithQty }) {
  const [q,          setQ]          = useState('')
  const [cat,        setCat]        = useState('Todos')
  const [sort,       setSort]       = useState('default')
  const [detailProd, setDetailProd] = useState(null)
  const [productos,  setProductos]  = useState([])
  const [loading,    setLoading]    = useState(true)
  const [error,      setError]      = useState(false)

  useEffect(() => {
    apiGetProductos()
      .then(res => {
        if (res.success) {
          setProductos(res.data.map(normalizar))
        } else {
          setError(true)
        }
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }, [])

  const filtered = useMemo(() => {
    let list = productos.filter(p =>
      (cat === 'Todos' || p.cat === cat) &&
      (
        p.name.toLowerCase().includes(q.toLowerCase()) ||
        p.desc.toLowerCase().includes(q.toLowerCase()) ||
        p.cat.toLowerCase().includes(q.toLowerCase())
      )
    )
    switch (sort) {
      case 'price-asc':  return [...list].sort((a, b) => a.price - b.price)
      case 'price-desc': return [...list].sort((a, b) => b.price - a.price)
      case 'rating':     return [...list].sort((a, b) => b.rating - a.rating)
      case 'stock':      return [...list].sort((a, b) => b.stock - a.stock)
      default:           return list
    }
  }, [q, cat, sort, productos])

  if (detailProd) {
    return (
      <ProductDetailPage
        product={detailProd}
        cart={cart}
        onAdd={(product, qty) => {
          onAddWithQty(product, qty)
          setDetailProd(null)
        }}
        onBack={() => setDetailProd(null)}
      />
    )
  }

  return (
    <div className="page-anim">
      <div className="container">
        <h1 className="page-title">Catálogo de productos</h1>

        {/* Barra de búsqueda y filtros */}
        <div className="catalog-bar">
          <div className="catalog-search-wrap">
            <span className="search-icon">🔍</span>
            <input
              className="search-input-full"
              type="text"
              placeholder="Buscar productos, marcas o categorías..."
              value={q}
              onChange={e => setQ(e.target.value)}
            />
            {q && <button className="search-clear" onClick={() => setQ('')}>✕</button>}
          </div>

          <div className="catalog-filters-row">
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {CATS.map(c => (
                <button
                  key={c}
                  className={`cat-pill${cat === c ? ' pill-active' : ''}`}
                  onClick={() => setCat(c)}
                >{c}</button>
              ))}
            </div>
            <div className="select-wrapper sort-select-wrap">
              <select
                className="form-select sort-select"
                value={sort}
                onChange={e => setSort(e.target.value)}
              >
                {SORT_OPTIONS.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="catalog-count">
            {loading ? 'Cargando productos...' : `${filtered.length} producto${filtered.length !== 1 ? 's' : ''} encontrado${filtered.length !== 1 ? 's' : ''}`}
          </div>
        </div>

        {/* Lista */}
        <div className="section-card" style={{ padding: '1rem' }}>
          {loading && (
            <div className="empty-state">
              <div className="empty-icon">⏳</div>
              <p>Cargando productos...</p>
            </div>
          )}

          {error && !loading && (
            <div className="empty-state">
              <div className="empty-icon">❌</div>
              <p>Error al cargar los productos. Verifica que el backend esté corriendo.</p>
            </div>
          )}

          {!loading && !error && filtered.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">🔍</div>
              <p>No hay productos que coincidan. Intenta con otros términos.</p>
            </div>
          )}

          {!loading && !error && filtered.length > 0 && (
            <div className="products-list">
              {filtered.map(p => {
                const inCart   = cart.some(c => c.id === p.id)
                const [sc, sl] = stockInfo(p.stock)
                return (
                  <div
                    key={p.id}
                    className={`prod-row-v2${p.stock === 0 ? ' prod-disabled' : ''}`}
                  >
                    <div className="prod-emoji-v2" onClick={() => setDetailProd(p)}>
                      {p.emoji}
                    </div>

                    <div className="prod-info-v2" onClick={() => setDetailProd(p)}>
                      <div className="prod-cat-badge">{p.cat}</div>
                      <div className="prod-name-v2">{p.name}</div>
                      <div className="prod-desc-v2">{p.desc}</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                        <Stars rating={p.rating} />
                        <span style={{ fontSize: 11, color: 'var(--texto-s)' }}>({p.reviews})</span>
                        <span className={`stock-tag ${sc}`}>{sl}</span>
                      </div>
                    </div>

                    <div className="prod-actions-v2">
                      <div className="prod-price-v2">${p.price.toLocaleString('es-CO')}</div>
                      <button
                        className="btn btn-sm btn-secondary"
                        onClick={() => setDetailProd(p)}
                      >Ver detalle</button>
                      <button
                        className={`btn btn-primary btn-sm${inCart ? ' btn-added' : ''}`}
                        disabled={p.stock === 0}
                        onClick={() => !inCart && onAdd(p)}
                      >
                        {inCart ? '✓ En carrito' : p.stock === 0 ? 'Sin stock' : '+ Agregar'}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}