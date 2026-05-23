import { useState, useEffect } from 'react'

const BASE_URL = 'http://localhost:4000/api'

export default function RecuperarPasswordPage() {
  const [token,      setToken]      = useState('')
  const [password,   setPassword]   = useState('')
  const [confirmar,  setConfirmar]  = useState('')
  const [errors,     setErrors]     = useState({})
  const [loading,    setLoading]    = useState(false)
  const [estado,     setEstado]     = useState('form') // form | ok | error
  const [mensaje,    setMensaje]    = useState('')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const t      = params.get('token')
    if (!t) { setEstado('error'); setMensaje('Token no válido.') }
    else setToken(t)
  }, [])

  const validate = () => {
    const e = {}
    if (!password)              e.password  = 'La contraseña es requerida'
    else if (password.length < 6) e.password = 'Mínimo 6 caracteres'
    if (password !== confirmar) e.confirmar = 'Las contraseñas no coinciden'
    return e
  }

  const handleSubmit = async () => {
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }
    setErrors({})
    setLoading(true)
    try {
      const res = await fetch(`${BASE_URL}/auth/restablecer-password`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ token, password }),
      }).then(r => r.json())

      if (res.success) {
        setEstado('ok')
        setMensaje(res.message)
      } else {
        setEstado('error')
        setMensaje(res.message)
      }
    } catch {
      setEstado('error')
      setMensaje('Error de conexión con el servidor.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--crema)' }}>
      <div style={{ background: 'var(--blanco)', borderRadius: 'var(--r)', border: '1px solid var(--borde)', padding: '2.5rem', maxWidth: 480, width: '100%', boxShadow: 'var(--shadow-lg)' }}>

        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{ fontFamily: 'var(--fd)', fontSize: '1.8rem', fontWeight: 700, color: 'var(--verde)' }}>
            🐾 PetCore
          </div>
        </div>

        {estado === 'form' && (
          <>
            <h2 style={{ fontFamily: 'var(--fd)', fontSize: '1.5rem', fontWeight: 700, color: 'var(--texto)', marginBottom: 6 }}>
              Nueva contraseña
            </h2>
            <p style={{ fontSize: 14, color: 'var(--texto-s)', marginBottom: '1.5rem' }}>
              Ingresa tu nueva contraseña para recuperar el acceso a tu cuenta.
            </p>

            <div className="form-group">
              <label className="form-label">Nueva contraseña</label>
              <input
                className={`form-input${errors.password ? ' input-error' : ''}`}
                type="password" placeholder="Mínimo 6 caracteres"
                value={password}
                onChange={e => { setPassword(e.target.value); setErrors(p => ({ ...p, password: '' })) }}
              />
              {errors.password && <p className="form-error">{errors.password}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">Confirmar contraseña</label>
              <input
                className={`form-input${errors.confirmar ? ' input-error' : ''}`}
                type="password" placeholder="Repite tu contraseña"
                value={confirmar}
                onChange={e => { setConfirmar(e.target.value); setErrors(p => ({ ...p, confirmar: '' })) }}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              />
              {errors.confirmar && <p className="form-error">{errors.confirmar}</p>}
            </div>

            <button
              className="btn-login"
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? <><span className="spinner" /> Guardando...</> : 'Restablecer contraseña →'}
            </button>
          </>
        )}

        {estado === 'ok' && (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', margin: '1rem 0' }}>✅</div>
            <h2 style={{ fontFamily: 'var(--fd)', fontSize: '1.5rem', color: 'var(--verde)', marginBottom: 8 }}>
              ¡Contraseña actualizada!
            </h2>
            <p style={{ color: 'var(--texto-s)', marginBottom: '1.5rem', lineHeight: 1.7 }}>{mensaje}</p>
            <a
              href="/"
              style={{ display: 'inline-block', background: 'var(--verde)', color: 'white', padding: '12px 28px', borderRadius: 'var(--r-sm)', textDecoration: 'none', fontWeight: 600, fontSize: 14 }}
            >
              Ir al inicio de sesión →
            </a>
          </div>
        )}

        {estado === 'error' && (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', margin: '1rem 0' }}>❌</div>
            <h2 style={{ fontFamily: 'var(--fd)', fontSize: '1.5rem', color: 'var(--danger)', marginBottom: 8 }}>
              Enlace inválido
            </h2>
            <p style={{ color: 'var(--texto-s)', marginBottom: '1.5rem', lineHeight: 1.7 }}>{mensaje}</p>
            <a
              href="/"
              style={{ display: 'inline-block', background: 'var(--verde)', color: 'white', padding: '12px 28px', borderRadius: 'var(--r-sm)', textDecoration: 'none', fontWeight: 600, fontSize: 14 }}
            >
              ← Volver al inicio
            </a>
          </div>
        )}

      </div>
    </div>
  )
}
