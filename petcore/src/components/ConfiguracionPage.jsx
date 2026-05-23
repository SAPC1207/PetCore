import { useState, useEffect } from 'react'
import {
  apiGetDirecciones,
  apiCreateDireccion,
  apiDeleteDireccion,
  apiSetPrincipal,
} from '../api.js'

const TABS = ['Perfil', 'Contraseña', 'Direcciones', 'Notificaciones']

export default function ConfiguracionPage({ user, showToast }) {
  const [tab,       setTab]       = useState('Perfil')
  const [perfil,    setPerfil]    = useState({
    name:      user?.name     || '',
    email:     user?.email    || '',
    telefono:  '300 000 0000',
  })
  const [passForm,  setPassForm]  = useState({ actual: '', nueva: '', confirmar: '' })
  const [passErr,   setPassErr]   = useState({})
  const [notifs,    setNotifs]    = useState({ pedidos: true, stock: false, promo: true, email: true })

  // Direcciones
  const [direcciones, setDirecciones] = useState([])
  const [loadingDir,  setLoadingDir]  = useState(true)
  const [newAddr,     setNewAddr]     = useState({ nombre_referencia: '', calle: '', ciudad: 'Bucaramanga', telefono: '', es_principal: false })
  const [addrErrors,  setAddrErrors]  = useState({})
  const [submitting,  setSubmitting]  = useState(false)

  const cargarDirecciones = () => {
    setLoadingDir(true)
    apiGetDirecciones()
      .then(res => { if (res.success) setDirecciones(res.data) })
      .finally(() => setLoadingDir(false))
  }

  useEffect(() => {
    if (tab === 'Direcciones') cargarDirecciones()
  }, [tab])

  const savePerfil = () => {
    if (!perfil.name.trim()) { showToast('El nombre es requerido', 'err'); return }
    showToast('Perfil actualizado correctamente', 'ok')
  }

  const savePassword = () => {
    const e = {}
    if (!passForm.actual)                        e.actual     = 'Ingresa tu contraseña actual'
    if (!passForm.nueva)                         e.nueva      = 'Ingresa la nueva contraseña'
    else if (passForm.nueva.length < 6)          e.nueva      = 'Mínimo 6 caracteres'
    if (passForm.nueva !== passForm.confirmar)   e.confirmar  = 'Las contraseñas no coinciden'
    if (Object.keys(e).length) { setPassErr(e); return }
    setPassErr({})
    setPassForm({ actual: '', nueva: '', confirmar: '' })
    showToast('Contraseña actualizada correctamente', 'ok')
  }

  const handleAddAddress = async () => {
    const e = {}
    if (!newAddr.nombre_referencia.trim()) e.nombre_referencia = 'El nombre de referencia es requerido'
    if (!newAddr.calle.trim())             e.calle             = 'La dirección es requerida'
    if (Object.keys(e).length) { setAddrErrors(e); return }
    setAddrErrors({})
    setSubmitting(true)
    try {
      const res = await apiCreateDireccion(newAddr)
      if (res.success) {
        showToast('Dirección agregada correctamente', 'ok')
        setNewAddr({ nombre_referencia: '', calle: '', ciudad: 'Bucaramanga', telefono: '', es_principal: false })
        cargarDirecciones()
      } else {
        showToast(res.message || 'Error al agregar dirección.', 'err')
      }
    } catch {
      showToast('Error de conexión con el servidor.', 'err')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteAddress = async (id) => {
    if (!window.confirm('¿Eliminar esta dirección?')) return
    try {
      const res = await apiDeleteDireccion(id)
      if (res.success) {
        showToast('Dirección eliminada.', 'warn')
        cargarDirecciones()
      } else {
        showToast(res.message || 'Error al eliminar.', 'err')
      }
    } catch {
      showToast('Error de conexión con el servidor.', 'err')
    }
  }

  const handleSetPrincipal = async (id) => {
    try {
      const res = await apiSetPrincipal(id)
      if (res.success) {
        showToast('Dirección principal actualizada.', 'ok')
        cargarDirecciones()
      } else {
        showToast(res.message || 'Error.', 'err')
      }
    } catch {
      showToast('Error de conexión con el servidor.', 'err')
    }
  }

  return (
    <div className="page-anim">
      <div className="container">
        <h1 className="page-title">Configuración</h1>

        {/* Tabs */}
        <div className="cfg-tabs">
          {TABS.map(t => (
            <button
              key={t}
              className={`cfg-tab${tab === t ? ' cfg-tab-active' : ''}`}
              onClick={() => setTab(t)}
            >
              {t === 'Perfil'         && '👤 '}
              {t === 'Contraseña'     && '🔒 '}
              {t === 'Direcciones'    && '📍 '}
              {t === 'Notificaciones' && '🔔 '}
              {t}
            </button>
          ))}
        </div>

        {/* ── PERFIL ── */}
        {tab === 'Perfil' && (
          <div className="section-card">
            <div className="section-title">Información personal</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: '1.8rem' }}>
              <div className="nav-avatar av-cliente" style={{ width: 64, height: 64, fontSize: 22 }}>
                {perfil.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 16 }}>{perfil.name}</div>
                <div style={{ fontSize: 13, color: 'var(--texto-s)' }}>{perfil.email}</div>
                <span className="role-badge badge-cliente" style={{ marginTop: 4, display: 'inline-block' }}>cliente</span>
              </div>
            </div>
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Nombre completo</label>
                <input className="form-input" value={perfil.name}
                  onChange={e => setPerfil(p => ({ ...p, name: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Correo electrónico</label>
                <input className="form-input" type="email" value={perfil.email}
                  onChange={e => setPerfil(p => ({ ...p, email: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Teléfono</label>
                <input className="form-input" value={perfil.telefono}
                  onChange={e => setPerfil(p => ({ ...p, telefono: e.target.value }))} />
              </div>
            </div>
            <div className="flex-row flex-end mt-2">
              <button className="btn btn-primary" onClick={savePerfil}>Guardar cambios</button>
            </div>
          </div>
        )}

        {/* ── CONTRASEÑA ── */}
        {tab === 'Contraseña' && (
          <div className="section-card" style={{ maxWidth: 480 }}>
            <div className="section-title">Cambiar contraseña</div>
            <div className="form-group">
              <label className="form-label">Contraseña actual</label>
              <input className={`form-input${passErr.actual ? ' input-error' : ''}`}
                type="password" placeholder="••••••••"
                value={passForm.actual}
                onChange={e => { setPassForm(p => ({ ...p, actual: e.target.value })); setPassErr(p => ({ ...p, actual: '' })) }} />
              {passErr.actual && <p className="form-error">{passErr.actual}</p>}
            </div>
            <div className="form-group">
              <label className="form-label">Nueva contraseña</label>
              <input className={`form-input${passErr.nueva ? ' input-error' : ''}`}
                type="password" placeholder="Mínimo 6 caracteres"
                value={passForm.nueva}
                onChange={e => { setPassForm(p => ({ ...p, nueva: e.target.value })); setPassErr(p => ({ ...p, nueva: '' })) }} />
              {passErr.nueva && <p className="form-error">{passErr.nueva}</p>}
            </div>
            <div className="form-group">
              <label className="form-label">Confirmar nueva contraseña</label>
              <input className={`form-input${passErr.confirmar ? ' input-error' : ''}`}
                type="password" placeholder="••••••••"
                value={passForm.confirmar}
                onChange={e => { setPassForm(p => ({ ...p, confirmar: e.target.value })); setPassErr(p => ({ ...p, confirmar: '' })) }} />
              {passErr.confirmar && <p className="form-error">{passErr.confirmar}</p>}
            </div>
            <button className="btn btn-primary mt-1" onClick={savePassword}>Actualizar contraseña</button>
          </div>
        )}

        {/* ── DIRECCIONES ── */}
        {tab === 'Direcciones' && (
          <div>
            {/* Direcciones guardadas */}
            <div className="section-card">
              <div className="section-title">Mis direcciones guardadas</div>
              {loadingDir ? (
                <div className="empty-state" style={{ padding: '1.5rem' }}>
                  <div className="empty-icon">⏳</div><p>Cargando...</p>
                </div>
              ) : direcciones.length === 0 ? (
                <div className="empty-state" style={{ padding: '1.5rem' }}>
                  <div className="empty-icon">📍</div>
                  <p>No tienes direcciones guardadas.</p>
                </div>
              ) : (
                direcciones.map(a => (
                  <div key={a.id} className="cfg-addr-row">
                    <div className="cfg-addr-icon">📍</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{a.nombre_referencia}</div>
                      <div style={{ fontSize: 12, color: 'var(--texto-s)' }}>{a.calle}, {a.ciudad}</div>
                    </div>
                    <div className="flex-row">
                      {a.es_principal ? (
                        <span className="pill p-ok"><span className="pill-dot" />Principal</span>
                      ) : (
                        <button className="btn btn-secondary btn-sm" onClick={() => handleSetPrincipal(a.id)}>
                          Hacer principal
                        </button>
                      )}
                      <button className="btn btn-danger btn-sm" onClick={() => handleDeleteAddress(a.id)}>
                        Eliminar
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Nueva dirección */}
            <div className="section-card">
              <div className="section-title">Agregar nueva dirección</div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Nombre de referencia</label>
                  <input
                    className={`form-input${addrErrors.nombre_referencia ? ' input-error' : ''}`}
                    placeholder="Casa, Trabajo, Gym..."
                    value={newAddr.nombre_referencia}
                    onChange={e => setNewAddr(p => ({ ...p, nombre_referencia: e.target.value }))}
                  />
                  {addrErrors.nombre_referencia && <p className="form-error">{addrErrors.nombre_referencia}</p>}
                </div>
                <div className="form-group">
                  <label className="form-label">Dirección completa</label>
                  <input
                    className={`form-input${addrErrors.calle ? ' input-error' : ''}`}
                    placeholder="Calle, carrera, número..."
                    value={newAddr.calle}
                    onChange={e => setNewAddr(p => ({ ...p, calle: e.target.value }))}
                  />
                  {addrErrors.calle && <p className="form-error">{addrErrors.calle}</p>}
                </div>
                <div className="form-group">
                  <label className="form-label">Ciudad</label>
                  <div className="select-wrapper">
                    <select className="form-select" value={newAddr.ciudad}
                      onChange={e => setNewAddr(p => ({ ...p, ciudad: e.target.value }))}>
                      {['Bucaramanga','Floridablanca','Girón','Piedecuesta'].map(c => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Teléfono (opcional)</label>
                  <input className="form-input" placeholder="300 000 0000"
                    value={newAddr.telefono}
                    onChange={e => setNewAddr(p => ({ ...p, telefono: e.target.value }))} />
                </div>
              </div>
              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 14 }}>
                  <input type="checkbox" checked={newAddr.es_principal}
                    onChange={e => setNewAddr(p => ({ ...p, es_principal: e.target.checked }))} />
                  Establecer como dirección principal
                </label>
              </div>
              <button className="btn btn-primary" onClick={handleAddAddress} disabled={submitting}>
                {submitting ? '⏳ Guardando...' : '+ Agregar dirección'}
              </button>
            </div>
          </div>
        )}

        {/* ── NOTIFICACIONES ── */}
        {tab === 'Notificaciones' && (
          <div className="section-card" style={{ maxWidth: 520 }}>
            <div className="section-title">Preferencias de notificación</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {[
                { key: 'pedidos', label: 'Estado de mis pedidos',     sub: 'Actualizaciones cuando tu pedido cambie de estado'     },
                { key: 'stock',   label: 'Alertas de stock',          sub: 'Cuando un producto agotado vuelva a estar disponible'  },
                { key: 'promo',   label: 'Promociones y ofertas',     sub: 'Descuentos especiales y novedades de PetCore'          },
                { key: 'email',   label: 'Notificaciones por correo', sub: 'Resumen semanal en tu correo electrónico'              },
              ].map(n => (
                <div key={n.key} className="cfg-notif-row">
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{n.label}</div>
                    <div style={{ fontSize: 12, color: 'var(--texto-s)', marginTop: 2 }}>{n.sub}</div>
                  </div>
                  <div
                    className={`cfg-toggle${notifs[n.key] ? ' toggle-on' : ''}`}
                    onClick={() => {
                      setNotifs(p => ({ ...p, [n.key]: !p[n.key] }))
                      showToast(`${n.label} ${!notifs[n.key] ? 'activado' : 'desactivado'}`, 'ok')
                    }}
                  >
                    <div className="cfg-toggle-knob" />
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