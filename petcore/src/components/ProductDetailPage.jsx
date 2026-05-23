import { useState } from 'react'

function Stars({ rating }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      {[1, 2, 3, 4, 5].map(i => (
        <span
          key={i}
          style={{
            color: i <= Math.round(rating) ? '#F4A261' : '#D3D1C7',
            fontSize: 18,
          }}
        >★</span>
      ))}
    </div>
  )
}

export default function ProductDetailPage({ product, cart, onAdd, onBack }) {
  const [qty, setQty] = useState(1)

  const inCart = cart.some(c => c.id === product.id)

  const stockClass =
    product.stock === 0 ? 's-out' :
    product.stock <= 5  ? 's-low' : 's-ok'

  const stockLabel =
    product.stock === 0 ? 'Sin stock' :
    product.stock <= 5  ? `Pocas unidades (${product.stock})` :
                          `${product.stock} disponibles`

  return (
    <div className="page-anim">
      <div className="container">

        {/* Breadcrumb */}
        <div className="breadcrumb">
          <button className="breadcrumb-link" onClick={onBack}>Catálogo</button>
          <span className="breadcrumb-sep">›</span>
          <span className="breadcrumb-current">{product.name}</span>
        </div>

        <div className="detail-layout">

          {/* Panel imagen */}
          <div className="detail-img-wrap">
            <div className="detail-emoji-box">{product.emoji}</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
              <span className={`stock-tag ${stockClass}`}>{stockLabel}</span>
              {product.tags.map(t => (
                <span key={t} className="tag-pill">{t}</span>
              ))}
            </div>
          </div>

          {/* Panel información */}
          <div className="detail-info">
            <div className="detail-cat">{product.cat}</div>
            <h1 className="detail-name">{product.name}</h1>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '1rem' }}>
              <Stars rating={product.rating} />
              <span style={{ fontSize: 14, color: 'var(--texto-s)' }}>
                {product.rating} · {product.reviews} reseñas
              </span>
            </div>

            <div className="detail-price">${product.price.toLocaleString('es-CO')}</div>
            <p className="detail-desc-short">{product.desc}</p>

            <div className="detail-divider" />

            <p className="detail-desc-long">{product.detail}</p>

            <div className="detail-divider" />

            {/* Selector de cantidad + agregar */}
            {product.stock > 0 && !inCart && (
              <div className="qty-add-row">
                <div className="qty-control">
                  <button
                    className="qty-btn"
                    onClick={() => setQty(q => Math.max(1, q - 1))}
                  >−</button>
                  <span className="qty-num">{qty}</span>
                  <button
                    className="qty-btn"
                    onClick={() => setQty(q => Math.min(product.stock, q + 1))}
                  >+</button>
                  <span style={{ fontSize: 12, color: 'var(--texto-s)' }}>
                    Máx. {product.stock}
                  </span>
                </div>
                <button
                  className="btn btn-primary detail-add-btn"
                  onClick={() => onAdd(product, qty)}
                >
                  🛒 Agregar al carrito
                </button>
              </div>
            )}

            {inCart && (
              <div className="detail-added-banner">✓ Ya está en tu carrito</div>
            )}

            {product.stock === 0 && (
              <div className="detail-out-banner">Sin stock disponible por el momento</div>
            )}

            <button
              className="btn btn-secondary"
              style={{ marginTop: '1.2rem' }}
              onClick={onBack}
            >
              ← Volver al catálogo
            </button>
          </div>

        </div>
      </div>
    </div>
  )
}
