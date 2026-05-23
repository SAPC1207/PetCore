import { useState, useEffect } from 'react'
import { apiGetDirecciones, apiCreatePedido, apiConfirmarPedido } from '../api.js'

const STEPS    = ['Productos', 'Dirección de envío', 'Confirmar pedido']
const CIUDADES = ['Bucaramanga', 'Floridablanca', 'Girón', 'Piedecuesta']

function Stepper({ step }) {
  return (
    <div className="stepper">
      {STEPS.map((s, i) => (
        <div
          key={s}
          style={{ display: 'flex', alignItems: 'center', flex: i < STEPS.length - 1 ? 1 : 'none' }}
        >
          <div className={`step-item${step === i ? ' step-active' : step > i ? ' step-done' : ''}`}>
            <div className="step-circle">{step > i ? '✓' : i + 1}</div>
            <span className="step-label">{s}</span>
          </div>
          {i < STEPS.length - 1 && (
            <div className={`step-sep${step > i ? ' sep-done' : ''}`} />
          )}
        </div>
      ))}
    </div>
  )
}

export default function CrearPedidoPage({
  cart, onRemove, onChangeQty, onConfirm,
  timerStarted, timerSeconds, orderLocked,
}) {
  const [step,        setStep]        = useState(0)
  const [direcciones, setDirecciones] = useState([])
  const [selAddr,     setSelAddr]     = useState(null)
  const [useNew,      setUseNew]      = useState(false)
  const [newAddr,     setNewAddr]     = useState({
    calle: '', ciudad: 'Bucaramanga', telefono: '', codigo: '', notas: '',
  })
  const [addrError,   setAddrError]   = useState('')
  const [confirmed,   setConfirmed]   = useState(false)
  const [orderId,     setOrderId]     = useState('')
  const [submitting,  setSubmitting]  = useState(false)
  const [apiError,    setApiError]    = useState('')

  // Cargar direcciones del usuario desde el backend
  useEffect(() => {
    apiGetDirecciones()
      .then(res => {
        if (res.success && res.data.length) {
          setDirecciones(res.data)
          setSelAddr(res.data.find(d => d.es_principal) || res.data[0])
        }
      })
      .catch(() => {})
  }, [])

  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0)
  const total    = subtotal + 8000

  const fmtTimer = () => {
    const m = String(Math.floor(timerSeconds / 60)).padStart(2, '0')
    const s = String(timerSeconds % 60).padStart(2, '0')
    return `${m}:${s}`
  }

  const goToShipping = () => {
    if (!cart.length) return
    setStep(1)
    window.scrollTo(0, 0)
  }

  const goToConfirm = () => {
    if (useNew && !newAddr.calle.trim()) {
      setAddrError('Ingresa la dirección completa.')
      return
    }
    setAddrError('')
    setStep(2)
    window.scrollTo(0, 0)
  }

  const handleConfirm = async () => {
    setSubmitting(true)
    setApiError('')
    try {
      // Armar items para el backend
      const items = cart.map(i => ({
        producto_id: i.id,
        cantidad:    i.qty,
      }))

      // Crear pedido preliminar
      const resPedido = await apiCreatePedido({
        items,
        direccion_id: (!useNew && selAddr) ? selAddr.id : null,
        notas: newAddr.notas || null,
      })

      if (!resPedido.success) {
        setApiError(resPedido.message || 'Error al crear el pedido.')
        setSubmitting(false)
        return
      }

      const pedidoId = resPedido.data.id

      // Confirmar el pedido
      const resConfirmar = await apiConfirmarPedido(pedidoId)

      if (!resConfirmar.success) {
        setApiError(resConfirmar.message || 'Error al confirmar el pedido.')
        setSubmitting(false)
        return
      }

      const addr = useNew
        ? `${newAddr.calle}, ${newAddr.ciudad}`
        : selAddr?.calle + ', ' + selAddr?.ciudad

      setOrderId(`#${pedidoId}`)
      setConfirmed(true)
      onConfirm(addr, `#${pedidoId}`)
    } catch {
      setApiError('Error de conexión con el servidor.')
    } finally {
      setSubmitting(false)
    }
  }

  /* Pantalla de confirmación */
  if (confirmed) {
    return (
      <div className="page-anim">
        <div className="container">
          <div className="confirm-card">
            <div className="confirm-icon">🎉</div>
            <div className="confirm-title">¡Pedido confirmado!</div>
            <p className="confirm-sub">
              Tu pedido <strong>{orderId}</strong> ha sido registrado correctamente.
              <br />Puedes verlo en "Mis pedidos".
            </p>
            <div className="locked-badge">🔒 Pedido registrado en la base de datos</div>
            <div className="confirm-items">
              {cart.map(i => (
                <div className="confirm-row" key={i.id}>
                  <span>{i.emoji} {i.name} ×{i.qty}</span>
                  <span>${(i.price * i.qty).toLocaleString('es-CO')}</span>
                </div>
              ))}
              <div className="confirm-row">
                <span style={{ color: 'var(--texto-s)' }}>Envío</span>
                <span>$8.000</span>
              </div>
              <div className="confirm-total">
                <span>Total pagado</span>
                <span>${total.toLocaleString('es-CO')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="page-anim">
      <div className="container">
        <h1 className="page-title">Crear pedido</h1>

        {/* Timer activo */}
        {timerStarted && !orderLocked && (
          <div className={`timer-banner${timerSeconds <= 60 ? ' urgent' : ''}`}>
            <div className="timer-icon">⏱</div>
            <div className="timer-text">
              <strong>Tiempo para editar.</strong> Después el pedido quedará registrado automáticamente.
            </div>
            <div className="timer-count">{fmtTimer()}</div>
          </div>
        )}

        {orderLocked && (
          <div className="timer-banner urgent">
            <div className="timer-icon">🔒</div>
            <div className="timer-text">
              <strong>Tiempo agotado.</strong> El pedido quedó registrado y no se puede editar.
            </div>
          </div>
        )}

        <Stepper step={step} />

        {/* Error de API */}
        {apiError && (
          <div style={{ background: 'var(--danger-cl)', border: '1px solid #FFCDD2', borderRadius: 'var(--r-sm)', padding: '10px 14px', fontSize: 13, color: 'var(--danger)', marginBottom: '1rem' }}>
            ⚠ {apiError}
          </div>
        )}

        {/* ══ PASO 1: Productos ══ */}
        {step === 0 && (
          <div className="order-layout">
            <div>
              <div className="section-card">
                <div className="section-title">🛒 Productos en el carrito</div>
                {cart.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon">🛒</div>
                    <p>Tu carrito está vacío.<br />Agrega productos desde el catálogo.</p>
                  </div>
                ) : (
                  cart.map(item => (
                    <div key={item.id} className="cart-item-row">
                      <div className="ci-emoji">{item.emoji}</div>
                      <div className="ci-info">
                        <div className="ci-name">{item.name}</div>
                        <div className="ci-sub">${item.price.toLocaleString('es-CO')} c/u</div>
                      </div>
                      {!orderLocked && (
                        <div className="qty-control-cart">
                          <button className="qty-btn" onClick={() => onChangeQty(item.id, item.qty - 1)}>−</button>
                          <span className="qty-num">{item.qty}</span>
                          <button className="qty-btn" onClick={() => onChangeQty(item.id, item.qty + 1)}>+</button>
                        </div>
                      )}
                      <div className="ci-total">${(item.price * item.qty).toLocaleString('es-CO')}</div>
                      {!orderLocked && (
                        <button className="ci-del" onClick={() => onRemove(item.id)}>✕</button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Resumen */}
            <div className="cart-sticky">
              <div className="section-card">
                <div className="section-title">Resumen</div>
                <div className="order-summary">
                  {cart.map(i => (
                    <div className="sum-row" key={i.id}>
                      <span className="sum-label">{i.emoji} {i.name} ×{i.qty}</span>
                      <span>${(i.price * i.qty).toLocaleString('es-CO')}</span>
                    </div>
                  ))}
                  <div className="sum-row"><span className="sum-label">Subtotal</span><span>${subtotal.toLocaleString('es-CO')}</span></div>
                  <div className="sum-row"><span className="sum-label">Envío</span><span>$8.000</span></div>
                  <div className="sum-total"><span>Total</span><span>${total.toLocaleString('es-CO')}</span></div>
                </div>
                <button
                  className="btn btn-primary btn-full mt-2"
                  disabled={!cart.length || orderLocked}
                  onClick={goToShipping}
                >
                  Continuar con el envío →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ══ PASO 2: Dirección ══ */}
        {step === 1 && (
          <div className="order-layout">
            <div className="section-card">
              <div className="section-title">📍 Datos de envío</div>
              <p style={{ fontSize: 13, color: 'var(--texto-s)', marginBottom: '1rem' }}>
                Selecciona una dirección guardada o ingresa una nueva.
              </p>

              {/* Direcciones del backend */}
              {direcciones.length > 0 && (
                <div className="addr-options">
                  {direcciones.map(a => (
                    <div
                      key={a.id}
                      className={`addr-card${!useNew && selAddr?.id === a.id ? ' addr-selected' : ''}`}
                      onClick={() => { setSelAddr(a); setUseNew(false) }}
                    >
                      <div className="addr-ref">{a.nombre_referencia}</div>
                      <div className="addr-txt">{a.calle}, {a.ciudad}</div>
                    </div>
                  ))}
                </div>
              )}

              <div className="divider-or">o ingresa una nueva</div>

              <div
                className={`new-addr-box${useNew ? ' new-addr-active' : ''}`}
                onClick={() => setUseNew(true)}
              >
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Dirección completa *</label>
                    <input
                      className={`form-input${addrError ? ' input-error' : ''}`}
                      placeholder="Calle, carrera, número, apto..."
                      value={newAddr.calle}
                      onChange={e => setNewAddr(p => ({ ...p, calle: e.target.value }))}
                      onClick={e => { e.stopPropagation(); setUseNew(true) }}
                    />
                    {addrError && <p className="form-error">{addrError}</p>}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Ciudad</label>
                    <div className="select-wrapper">
                      <select
                        className="form-select"
                        value={newAddr.ciudad}
                        onChange={e => setNewAddr(p => ({ ...p, ciudad: e.target.value }))}
                        onClick={e => e.stopPropagation()}
                      >
                        {CIUDADES.map(c => <option key={c}>{c}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Teléfono</label>
                    <input
                      className="form-input"
                      placeholder="300 000 0000"
                      value={newAddr.telefono}
                      onChange={e => setNewAddr(p => ({ ...p, telefono: e.target.value }))}
                      onClick={e => { e.stopPropagation(); setUseNew(true) }}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Código postal</label>
                    <input
                      className="form-input"
                      placeholder="680001"
                      value={newAddr.codigo}
                      onChange={e => setNewAddr(p => ({ ...p, codigo: e.target.value }))}
                      onClick={e => { e.stopPropagation(); setUseNew(true) }}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Indicaciones adicionales (opcional)</label>
                  <input
                    className="form-input"
                    placeholder="Casa esquinera, apto piso 3, portería..."
                    value={newAddr.notas}
                    onChange={e => setNewAddr(p => ({ ...p, notas: e.target.value }))}
                    onClick={e => { e.stopPropagation(); setUseNew(true) }}
                  />
                </div>
              </div>

              <div className="flex-row flex-end mt-2">
                <button className="btn btn-secondary" onClick={() => setStep(0)}>← Volver</button>
                <button className="btn btn-primary" onClick={goToConfirm}>Confirmar dirección →</button>
              </div>
            </div>

            {/* Resumen paso 2 */}
            <div className="cart-sticky">
              <div className="section-card">
                <div className="section-title">Resumen</div>
                <div className="order-summary">
                  {cart.map(i => (
                    <div className="sum-row" key={i.id}>
                      <span className="sum-label">{i.emoji} {i.name} ×{i.qty}</span>
                      <span>${(i.price * i.qty).toLocaleString('es-CO')}</span>
                    </div>
                  ))}
                  <div className="sum-row"><span className="sum-label">Envío</span><span>$8.000</span></div>
                  <div className="sum-total"><span>Total</span><span>${total.toLocaleString('es-CO')}</span></div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ══ PASO 3: Confirmar ══ */}
        {step === 2 && (
          <div className="confirm-card">
            <div className="confirm-icon">📋</div>
            <div className="confirm-title">Confirma tu pedido</div>
            <p className="confirm-sub">
              Revisa el resumen. Una vez confirmado, el pedido se guardará en la base de datos.
            </p>
            <div className="confirm-items">
              {cart.map(i => (
                <div className="confirm-row" key={i.id}>
                  <span>{i.emoji} {i.name} ×{i.qty}</span>
                  <span>${(i.price * i.qty).toLocaleString('es-CO')}</span>
                </div>
              ))}
              <div className="confirm-row">
                <span style={{ color: 'var(--texto-s)' }}>Dirección</span>
                <span style={{ maxWidth: 200, textAlign: 'right', fontSize: 12 }}>
                  {useNew ? `${newAddr.calle}, ${newAddr.ciudad}` : `${selAddr?.calle}, ${selAddr?.ciudad}`}
                </span>
              </div>
              <div className="confirm-row">
                <span style={{ color: 'var(--texto-s)' }}>Envío</span>
                <span>$8.000</span>
              </div>
              <div className="confirm-total">
                <span>Total</span>
                <span>${total.toLocaleString('es-CO')}</span>
              </div>
            </div>
            <div className="flex-row" style={{ justifyContent: 'center', gap: 12 }}>
              <button className="btn btn-secondary" onClick={() => setStep(1)}>← Editar</button>
              <button
                className="btn btn-primary"
                onClick={handleConfirm}
                disabled={submitting}
              >
                {submitting ? '⏳ Procesando...' : 'Confirmar pedido ✓'}
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}