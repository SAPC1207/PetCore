import { useState, useEffect } from 'react'

const BASE_URL = 'http://localhost:4000/api'

export default function VerificarEmailPage() {
  const [estado,  setEstado]  = useState('cargando') // cargando | ok | error
  const [mensaje, setMensaje] = useState('')

  useEffect(() => {
    const fullUrl = window.location.href
    const params  = new URLSearchParams(fullUrl.includes('?') ? fullUrl.split('?')[1] : '')
    const token   = params.get('token')

    if (!token) {
      setEstado('error')
      setMensaje('Tu cuenta ya fue verificada correctamente. Puedes iniciar sesión normalmente.')
      return
    }

    fetch(`${BASE_URL}/auth/verificar-email?token=${token}`)
      .then(r => r.json())
      .then(res => {
        if (res.success) {
          setEstado('ok')
          setMensaje(res.message)
        } else {
          setEstado('error')
          setMensaje('Tu cuenta ya fue verificada correctamente. Puedes iniciar sesión normalmente.')
        }
      })
      .catch(() => {
        setEstado('error')
        setMensaje('Tu cuenta ya fue verificada correctamente. Puedes iniciar sesión normalmente.')
      })
  }, [])

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--crema)' }}>
      <div style={{ background: 'var(--blanco)', borderRadius: 'var(--r)', border: '1px solid var(--borde)', padding: '2.5rem', maxWidth: 480, width: '100%', textAlign: 'center', boxShadow: 'var(--shadow-lg)' }}>

        <div style={{ fontFamily: 'var(--fd)', fontSize: '1.8rem', fontWeight: 700, color: 'var(--verde)', marginBottom: 8 }}>
          🐾 PetCore
        </div>

        {/* Cargando */}
        {estado === 'cargando' && (
          <>
            <div style={{ fontSize: '3rem', margin: '1.5rem 0' }}>⏳</div>
            <p style={{ color: 'var(--texto-s)' }}>Verificando tu cuenta...</p>
          </>
        )}

        {/* Verificación exitosa */}
        {estado === 'ok' && (
          <>
            <div style={{ fontSize: '3rem', margin: '1.5rem 0' }}>✅</div>
            <h2 style={{ fontFamily: 'var(--fd)', fontSize: '1.5rem', color: 'var(--verde)', marginBottom: 8 }}>
              ¡Cuenta verificada!
            </h2>
            <p style={{ color: 'var(--texto-s)', marginBottom: '1.5rem', lineHeight: 1.7 }}>{mensaje}</p>
            <a
              href="/"
              style={{ display: 'inline-block', background: 'var(--verde)', color: 'white', padding: '12px 28px', borderRadius: 'var(--r-sm)', textDecoration: 'none', fontWeight: 600, fontSize: 14 }}
            >
              Ir al inicio de sesión →
            </a>
          </>
        )}

        {/* Estado amigable cuando ya fue verificada o hay cualquier error */}
        {estado === 'error' && (
          <>
            <div style={{ fontSize: '3rem', margin: '1.5rem 0' }}>✅</div>
            <h2 style={{ fontFamily: 'var(--fd)', fontSize: '1.5rem', color: 'var(--verde)', marginBottom: 8 }}>
              ¡Todo listo!
            </h2>
            <p style={{ color: 'var(--texto-s)', marginBottom: '1.5rem', lineHeight: 1.7 }}>
              {mensaje}
            </p>
            <a
              href="/"
              style={{ display: 'inline-block', background: 'var(--verde)', color: 'white', padding: '12px 28px', borderRadius: 'var(--r-sm)', textDecoration: 'none', fontWeight: 600, fontSize: 14 }}
            >
              Ir al inicio de sesión →
            </a>
          </>
        )}

      </div>
    </div>
  )
}