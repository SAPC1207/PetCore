import { useState, useEffect } from 'react'
import { HERO_SLIDES } from '../data.js'

const FEATURES = [
  { icon: '🚚', label: 'Envío a domicilio',     sub: 'Área metropolitana'   },
  { icon: '🐾', label: 'Asesoría veterinaria',   sub: 'Productos avalados'   },
  { icon: '🔒', label: 'Pago seguro',             sub: 'Múltiples métodos'    },
  { icon: '↩',  label: 'Devoluciones',            sub: 'Garantía incluida'    },
]

export default function HomePage({ user, onNav }) {
  const [slide, setSlide] = useState(0)

  // Auto-avance cada 5 s
  useEffect(() => {
    const t = setInterval(() => setSlide(s => (s + 1) % HERO_SLIDES.length), 5000)
    return () => clearInterval(t)
  }, [])

  // Destino del CTA según rol
  const ctaDest =
    user.role === 'cliente'  ? 'Crear pedido' :
    user.role === 'admin'    ? 'Dashboard'     : 'Pedidos'

  const ctaLabel =
    user.role === 'cliente'  ? 'Crear mi pedido ahora →' :
    user.role === 'admin'    ? 'Ir al dashboard →'        :
                               'Ver pedidos activos →'

  return (
    <div className="page-anim">

      <div className="home-hero">

        {/* ── Slider ── */}
        <div className="hero-slider">
          {HERO_SLIDES.map((s, i) => (
            <div key={i} className={`slide${i === slide ? ' slide-active' : ''}`}>
              <div className="slide-bg" style={{ background: s.bg }} />
              <div className="slide-overlay" />
              <div className="slide-content">
                <div className="slide-tag">{s.tag}</div>
                <div className="slide-title">{s.title}</div>
                <p className="slide-desc">{s.desc}</p>
                <button className="slide-cta" onClick={() => onNav(ctaDest)}>
                  {user.role === 'cliente' ? 'Pedir ahora' : 'Ver pedidos'}
                </button>
              </div>
            </div>
          ))}

          {/* Flechas */}
          <button
            className="slider-arrow arrow-prev"
            onClick={() => setSlide(s => (s - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
          >‹</button>
          <button
            className="slider-arrow arrow-next"
            onClick={() => setSlide(s => (s + 1) % HERO_SLIDES.length)}
          >›</button>

          {/* Puntos */}
          <div className="slider-dots">
            {HERO_SLIDES.map((_, i) => (
              <div
                key={i}
                className={`sdot${i === slide ? ' sdot-active' : ''}`}
                onClick={() => setSlide(i)}
              />
            ))}
          </div>
        </div>

        {/* ── Panel de marca ── */}
        <div className="hero-brand">
          <div className="brand-name">🐾 PetCore</div>
          <div className="brand-tagline">Tu tienda para mascotas</div>
          <div className="brand-divider" />
          <p className="brand-desc">
            Somos tu aliado en el cuidado de tus mascotas. Ofrecemos alimentos
            premium, accesorios y productos de higiene seleccionados por
            veterinarios, con entrega rápida y atención personalizada.
          </p>
          <div className="brand-stats">
            {[['500+','Productos'],['98%','Satisfacción'],['24h','Entrega'],['5★','Valoración']].map(([n, l]) => (
              <div className="stat-box" key={l}>
                <div className="stat-num">{n}</div>
                <div className="stat-lbl">{l}</div>
              </div>
            ))}
          </div>
          <button className="btn btn-primary btn-full" onClick={() => onNav(ctaDest)}>
            {ctaLabel}
          </button>
        </div>

      </div>

      {/* ── Barra de características ── */}
      <div className="features-bar">
        {FEATURES.map(f => (
          <div className="feat-item" key={f.label}>
            <div className="feat-icon">{f.icon}</div>
            <div>
              <p className="feat-label">{f.label}</p>
              <span className="feat-sub">{f.sub}</span>
            </div>
          </div>
        ))}
      </div>

    </div>
  )
}
