import { useState } from 'react'
import { apiLogin } from '../api.js'

const ROLES = ['cliente', 'empleado', 'admin']
const VISTA = { login: 'login', registro: 'registro', recuperar: 'recuperar' }

// ── Helpers ───────────────────────────────────────────────────────────────────
const BASE_URL = 'http://localhost:4000/api'

const apiRegister = (datos) =>
  fetch(`${BASE_URL}/auth/register`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(datos),
  }).then(r => r.json())

const apiSolicitarRecuperacion = (email) =>
  fetch(`${BASE_URL}/auth/solicitar-recuperacion`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ email }),
  }).then(r => r.json())

export default function LoginPage({ onLogin }) {
  const [vista,    setVista]    = useState(VISTA.login)
  const [loading,  setLoading]  = useState(false)
  const [mensaje,  setMensaje]  = useState('')
  const [authErr,  setAuthErr]  = useState('')
  const [errors,   setErrors]   = useState({})

  // Login
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [role,     setRole]     = useState('cliente')

  // Registro
  const [regForm, setRegForm] = useState({
    nombre: '', apellido: '', email: '', password: '', confirmar: '',
  })

  // Recuperar
  const [recEmail, setRecEmail] = useState('')

  const resetAll = (v) => {
    setVista(v)
    setAuthErr('')
    setMensaje('')
    setErrors({})
  }

  // ── LOGIN ──────────────────────────────────────────────────────────────────
  const validateLogin = () => {
    const e = {}
    if (!email)                            e.email    = 'El correo es requerido'
    else if (!/\S+@\S+\.\S+/.test(email)) e.email    = 'Correo inválido'
    if (!password)                         e.password = 'La contraseña es requerida'
    if (!role)                             e.role     = 'Selecciona un rol'
    return e
  }

  const handleLogin = async () => {
    const e = validateLogin()
    if (Object.keys(e).length) { setErrors(e); return }
    setErrors({})
    setAuthErr('')
    setLoading(true)
    try {
      const res = await apiLogin(email, password, role)
      if (res.success) {
        localStorage.setItem('petcore_token', res.data.token)
        const u = res.data.usuario
        onLogin({
          id:    u.id,
          name:  u.nombre + ' ' + u.apellido,
          email: u.email,
          role:  u.rol,
          rol:   u.rol,
        })
      } else {
        setAuthErr(res.message || 'Credenciales incorrectas.')
      }
    } catch {
      setAuthErr('Error de conexión con el servidor.')
    } finally {
      setLoading(false)
    }
  }

  // ── REGISTRO ───────────────────────────────────────────────────────────────
  const validateRegister = () => {
    const e = {}
    if (!regForm.nombre.trim())   e.nombre    = 'El nombre es requerido'
    if (!regForm.apellido.trim()) e.apellido  = 'El apellido es requerido'
    if (!regForm.email.trim())    e.email     = 'El correo es requerido'
    else if (!/\S+@\S+\.\S+/.test(regForm.email)) e.email = 'Correo inválido'
    if (!regForm.password)        e.password  = 'La contraseña es requerida'
    else if (regForm.password.length < 6) e.password = 'Mínimo 6 caracteres'
    if (regForm.password !== regForm.confirmar) e.confirmar = 'Las contraseñas no coinciden'
    return e
  }

  const handleRegister = async () => {
    const e = validateRegister()
    if (Object.keys(e).length) { setErrors(e); return }
    setErrors({})
    setAuthErr('')
    setLoading(true)
    try {
      const res = await apiRegister({
        nombre:   regForm.nombre,
        apellido: regForm.apellido,
        email:    regForm.email,
        password: regForm.password,
      })
      if (res.success) {
        setMensaje(res.message)
        setRegForm({ nombre: '', apellido: '', email: '', password: '', confirmar: '' })
      } else {
        setAuthErr(res.message || 'Error al registrarse.')
      }
    } catch {
      setAuthErr('Error de conexión con el servidor.')
    } finally {
      setLoading(false)
    }
  }

  // ── RECUPERAR ──────────────────────────────────────────────────────────────
  const handleRecuperar = async () => {
    if (!recEmail || !/\S+@\S+\.\S+/.test(recEmail)) {
      setErrors({ recEmail: 'Ingresa un correo válido' })
      return
    }
    setErrors({})
    setAuthErr('')
    setLoading(true)
    try {
      const res = await apiSolicitarRecuperacion(recEmail)
      if (res.success) {
        setMensaje(res.message)
        setRecEmail('')
      } else {
        setAuthErr(res.message || 'Error al enviar el correo.')
      }
    } catch {
      setAuthErr('Error de conexión con el servidor.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">

      {/* ── Panel izquierdo ── */}
      <div className="login-left">
        <div className="login-left-content">
          <div className="login-logo">🐾 PetCore</div>
          <div className="login-tagline">Sistema de pedidos para mascotas</div>
          <p className="login-desc">
            Gestiona pedidos, inventario y clientes de tu tienda de mascotas
            desde una sola plataforma moderna, segura y fácil de usar.
          </p>
          <div className="login-features">
            {[
              'Control de inventario en tiempo real',
              'Gestión de pedidos con timer de edición',
              'Roles: Cliente, Empleado y Administrador',
              'Seguridad con JWT y bcrypt',
            ].map(f => (
              <div className="login-feat" key={f}>
                <div className="login-feat-dot" />
                <span>{f}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Panel derecho ── */}
      <div className="login-right">

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, marginBottom: '1.8rem', background: 'var(--crema)', borderRadius: 'var(--r-sm)', padding: 4 }}>
          {[
            { key: VISTA.login,    label: 'Iniciar sesión' },
            { key: VISTA.registro, label: 'Registrarse'    },
          ].map(t => (
            <button
              key={t.key}
              onClick={() => resetAll(t.key)}
              style={{
                flex: 1, padding: '8px 12px', border: 'none',
                borderRadius: 'var(--r-xs)', cursor: 'pointer',
                fontFamily: 'var(--fb)', fontSize: 13, fontWeight: 600,
                background: vista === t.key ? 'var(--blanco)' : 'transparent',
                color:      vista === t.key ? 'var(--verde)'  : 'var(--texto-s)',
                boxShadow:  vista === t.key ? 'var(--shadow)' : 'none',
                transition: 'all .2s',
              }}
            >{t.label}</button>
          ))}
        </div>

        {/* Mensaje de éxito */}
        {mensaje && (
          <div style={{ background: 'var(--verde-xl)', border: '1px solid var(--verde-claro)', borderRadius: 'var(--r-sm)', padding: '12px 14px', fontSize: 13, color: 'var(--verde)', marginBottom: '1.2rem', lineHeight: 1.6 }}>
            ✅ {mensaje}
          </div>
        )}

        {/* Error */}
        {authErr && (
          <div className="login-alert">⚠ {authErr}</div>
        )}

        {/* ══ LOGIN ══ */}
        {vista === VISTA.login && (
          <>
            <div className="login-form-title">Bienvenido de nuevo</div>
            <p className="login-form-sub">Ingresa tus credenciales para continuar</p>

            <div className="form-group">
              <label className="form-label">Correo electrónico</label>
              <input className={`form-input${errors.email ? ' input-error' : ''}`}
                type="email" placeholder="usuario@petcore.co"
                value={email} onChange={e => { setEmail(e.target.value); setErrors(p => ({ ...p, email: '' })) }}
                onKeyDown={e => e.key === 'Enter' && handleLogin()} />
              {errors.email && <p className="form-error">{errors.email}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">Contraseña</label>
              <input className={`form-input${errors.password ? ' input-error' : ''}`}
                type="password" placeholder="••••••••"
                value={password} onChange={e => { setPassword(e.target.value); setErrors(p => ({ ...p, password: '' })) }}
                onKeyDown={e => e.key === 'Enter' && handleLogin()} />
              {errors.password && <p className="form-error">{errors.password}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">Rol</label>
              <div className="select-wrapper">
                <select className={`form-select${errors.role ? ' input-error' : ''}`}
                  value={role} onChange={e => { setRole(e.target.value); setErrors(p => ({ ...p, role: '' })) }}>
                  <option value="">-- Selecciona un rol --</option>
                  {ROLES.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
                </select>
              </div>
              {errors.role && <p className="form-error">{errors.role}</p>}
            </div>

            <button className="btn-login" onClick={handleLogin} disabled={loading}>
              {loading ? <><span className="spinner" /> Verificando...</> : 'Iniciar sesión →'}
            </button>

            <button
              onClick={() => resetAll(VISTA.recuperar)}
              style={{ background: 'none', border: 'none', color: 'var(--verde)', cursor: 'pointer', fontSize: 13, marginTop: '1rem', textDecoration: 'underline', fontFamily: 'var(--fb)' }}
            >
              ¿Olvidaste tu contraseña?
            </button>
          </>
        )}

        {/* ══ REGISTRO ══ */}
        {vista === VISTA.registro && !mensaje && (
          <>
            <div className="login-form-title">Crear cuenta</div>
            <p className="login-form-sub">Completa el formulario para registrarte como cliente</p>

            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Nombre</label>
                <input className={`form-input${errors.nombre ? ' input-error' : ''}`}
                  placeholder="Tu nombre"
                  value={regForm.nombre} onChange={e => { setRegForm(p => ({ ...p, nombre: e.target.value })); setErrors(p => ({ ...p, nombre: '' })) }} />
                {errors.nombre && <p className="form-error">{errors.nombre}</p>}
              </div>
              <div className="form-group">
                <label className="form-label">Apellido</label>
                <input className={`form-input${errors.apellido ? ' input-error' : ''}`}
                  placeholder="Tu apellido"
                  value={regForm.apellido} onChange={e => { setRegForm(p => ({ ...p, apellido: e.target.value })); setErrors(p => ({ ...p, apellido: '' })) }} />
                {errors.apellido && <p className="form-error">{errors.apellido}</p>}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Correo electrónico</label>
              <input className={`form-input${errors.email ? ' input-error' : ''}`}
                type="email" placeholder="tucorreo@ejemplo.com"
                value={regForm.email} onChange={e => { setRegForm(p => ({ ...p, email: e.target.value })); setErrors(p => ({ ...p, email: '' })) }} />
              {errors.email && <p className="form-error">{errors.email}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">Contraseña</label>
              <input className={`form-input${errors.password ? ' input-error' : ''}`}
                type="password" placeholder="Mínimo 6 caracteres"
                value={regForm.password} onChange={e => { setRegForm(p => ({ ...p, password: e.target.value })); setErrors(p => ({ ...p, password: '' })) }} />
              {errors.password && <p className="form-error">{errors.password}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">Confirmar contraseña</label>
              <input className={`form-input${errors.confirmar ? ' input-error' : ''}`}
                type="password" placeholder="Repite tu contraseña"
                value={regForm.confirmar} onChange={e => { setRegForm(p => ({ ...p, confirmar: e.target.value })); setErrors(p => ({ ...p, confirmar: '' })) }} />
              {errors.confirmar && <p className="form-error">{errors.confirmar}</p>}
            </div>

            <button className="btn-login" onClick={handleRegister} disabled={loading}>
              {loading ? <><span className="spinner" /> Registrando...</> : 'Crear cuenta →'}
            </button>
          </>
        )}

        {/* ══ RECUPERAR CONTRASEÑA ══ */}
        {vista === VISTA.recuperar && !mensaje && (
          <>
            <div className="login-form-title">Recuperar contraseña</div>
            <p className="login-form-sub">Ingresa tu correo y te enviaremos un enlace para restablecer tu contraseña</p>

            <div className="form-group">
              <label className="form-label">Correo electrónico</label>
              <input className={`form-input${errors.recEmail ? ' input-error' : ''}`}
                type="email" placeholder="tucorreo@ejemplo.com"
                value={recEmail} onChange={e => { setRecEmail(e.target.value); setErrors({}) }}
                onKeyDown={e => e.key === 'Enter' && handleRecuperar()} />
              {errors.recEmail && <p className="form-error">{errors.recEmail}</p>}
            </div>

            <button className="btn-login" onClick={handleRecuperar} disabled={loading}>
              {loading ? <><span className="spinner" /> Enviando...</> : 'Enviar enlace →'}
            </button>

            <button
              onClick={() => resetAll(VISTA.login)}
              style={{ background: 'none', border: 'none', color: 'var(--verde)', cursor: 'pointer', fontSize: 13, marginTop: '1rem', textDecoration: 'underline', fontFamily: 'var(--fb)' }}
            >
              ← Volver al login
            </button>
          </>
        )}

      </div>
    </div>
  )
}
