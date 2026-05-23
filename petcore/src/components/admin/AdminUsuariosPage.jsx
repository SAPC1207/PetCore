import { useState, useEffect } from 'react'
import {
  apiGetUsuarios,
  apiCreateUsuario,
  apiUpdateUsuario,
  apiDeleteUsuario,
} from '../../api.js'

const ROLES      = ['cliente', 'empleado', 'admin']
const EMPTY_FORM = { nombre: '', apellido: '', email: '', password: '', rol: 'cliente', activo: true }

export default function AdminUsuariosPage({ showToast }) {
  const [usuarios,    setUsuarios]    = useState([])
  const [loading,     setLoading]     = useState(true)
  const [search,      setSearch]      = useState('')
  const [filterRol,   setFilterRol]   = useState('todos')
  const [modal,       setModal]       = useState(null)
  const [form,        setForm]        = useState(EMPTY_FORM)
  const [editId,      setEditId]      = useState(null)
  const [deleteId,    setDeleteId]    = useState(null)
  const [formErrors,  setFormErrors]  = useState({})
  const [submitting,  setSubmitting]  = useState(false)

  const cargarUsuarios = () => {
    setLoading(true)
    apiGetUsuarios()
      .then(res => { if (res.success) setUsuarios(res.data) })
      .finally(() => setLoading(false))
  }

  useEffect(() => { cargarUsuarios() }, [])

  const filtered = usuarios.filter(u =>
    (filterRol === 'todos' || u.rol === filterRol) &&
    (
      u.nombre.toLowerCase().includes(search.toLowerCase())   ||
      u.apellido.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
    )
  )

  const validateForm = () => {
    const e = {}
    if (!form.nombre.trim())   e.nombre   = 'El nombre es requerido'
    if (!form.apellido.trim()) e.apellido = 'El apellido es requerido'
    if (!form.email.trim())    e.email    = 'El correo es requerido'
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Correo inválido'
    if (modal === 'crear' && !form.password) e.password = 'La contraseña es requerida'
    if (form.password && form.password.length < 6) e.password = 'Mínimo 6 caracteres'
    return e
  }

  const openCrear = () => { setForm(EMPTY_FORM); setFormErrors({}); setModal('crear') }

  const openEditar = (u) => {
    setForm({ nombre: u.nombre, apellido: u.apellido, email: u.email, password: '', rol: u.rol, activo: u.activo })
    setEditId(u.id)
    setFormErrors({})
    setModal('editar')
  }

  const openDelete = (id) => { setDeleteId(id); setModal('confirmar-del') }

  const handleSave = async () => {
    const e = validateForm()
    if (Object.keys(e).length) { setFormErrors(e); return }
    setSubmitting(true)
    try {
      const datos = {
        nombre:   form.nombre,
        apellido: form.apellido,
        email:    form.email,
        rol:      form.rol,
        activo:   form.activo,
        ...(form.password && { password: form.password }),
      }
      const res = modal === 'crear'
        ? await apiCreateUsuario(datos)
        : await apiUpdateUsuario(editId, datos)

      if (res.success) {
        showToast(modal === 'crear' ? `Usuario ${form.nombre} creado` : 'Usuario actualizado', 'ok')
        cargarUsuarios()
        setModal(null)
      } else {
        showToast(res.message || 'Error al guardar.', 'err')
      }
    } catch {
      showToast('Error de conexión con el servidor.', 'err')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async () => {
    setSubmitting(true)
    try {
      const u   = usuarios.find(x => x.id === deleteId)
      const res = await apiDeleteUsuario(deleteId)
      if (res.success) {
        showToast(`Usuario ${u?.nombre} eliminado.`, 'warn')
        cargarUsuarios()
        setModal(null)
      } else {
        showToast(res.message || 'Error al eliminar.', 'err')
      }
    } catch {
      showToast('Error de conexión con el servidor.', 'err')
    } finally {
      setSubmitting(false)
    }
  }

  const handleToggleActivo = async (u) => {
    try {
      const res = await apiUpdateUsuario(u.id, { activo: !u.activo })
      if (res.success) {
        showToast(`${u.nombre} ${u.activo ? 'desactivado' : 'activado'}.`, 'ok')
        cargarUsuarios()
      } else {
        showToast(res.message || 'Error.', 'err')
      }
    } catch {
      showToast('Error de conexión con el servidor.', 'err')
    }
  }

  const counts = {
    total:     usuarios.length,
    activos:   usuarios.filter(u => u.activo).length,
    clientes:  usuarios.filter(u => u.rol === 'cliente').length,
    empleados: usuarios.filter(u => u.rol === 'empleado').length,
  }

  return (
    <div className="page-anim">
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h1 className="page-title" style={{ marginBottom: 0 }}>Gestión de usuarios</h1>
          <button className="btn btn-primary" onClick={openCrear}>+ Nuevo usuario</button>
        </div>

        {/* KPIs */}
        <div className="adm-kpi-grid" style={{ gridTemplateColumns: 'repeat(4,1fr)', marginBottom: '1.5rem' }}>
          {[
            { label: 'Total usuarios', value: counts.total,     icon: '👥', cls: 'kpi-blue'  },
            { label: 'Activos',        value: counts.activos,   icon: '✅', cls: 'kpi-green' },
            { label: 'Clientes',       value: counts.clientes,  icon: '🛒', cls: 'kpi-blue'  },
            { label: 'Empleados',      value: counts.empleados, icon: '👔', cls: 'kpi-warn'  },
          ].map(k => (
            <div key={k.label} className={`adm-kpi-card ${k.cls}`}>
              <div className="kpi-icon">{k.icon}</div>
              <div className="kpi-value">{k.value}</div>
              <div className="kpi-label">{k.label}</div>
            </div>
          ))}
        </div>

        {/* Filtros */}
        <div className="emp-filter-row" style={{ marginBottom: '1.2rem' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>🔍</span>
            <input className="form-input" style={{ paddingLeft: 36 }}
              placeholder="Buscar por nombre o correo..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="select-wrapper" style={{ minWidth: 160 }}>
            <select className="form-select" value={filterRol} onChange={e => setFilterRol(e.target.value)}>
              <option value="todos">Todos los roles</option>
              {ROLES.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
            </select>
          </div>
        </div>

        {/* Tabla */}
        <div className="section-card" style={{ padding: 0, overflow: 'hidden' }}>
          {loading ? (
            <div className="empty-state"><div className="empty-icon">⏳</div><p>Cargando usuarios...</p></div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Usuario</th><th>Rol</th><th>Registro</th><th>Estado</th><th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(u => (
                    <tr key={u.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div className={`nav-avatar av-${u.rol}`} style={{ width: 32, height: 32, fontSize: 12, fontWeight: 700, flexShrink: 0 }}>
                            {u.nombre[0]}{u.apellido[0]}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 13 }}>{u.nombre} {u.apellido}</div>
                            <div style={{ fontSize: 11, color: 'var(--texto-s)' }}>{u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td><span className={`role-badge badge-${u.rol}`}>{u.rol}</span></td>
                      <td style={{ fontSize: 12, color: 'var(--texto-s)' }}>
                        {new Date(u.creado_en).toLocaleDateString('es-CO')}
                      </td>
                      <td>
                        <span className={`pill ${u.activo ? 'p-ok' : 'p-err'}`}>
                          <span className="pill-dot" />{u.activo ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td>
                        <div className="flex-row">
                          <button className="btn btn-secondary btn-sm" onClick={() => openEditar(u)}>Editar</button>
                          <button
                            className="btn btn-sm"
                            style={{ background: 'transparent', border: '1.5px solid var(--texto-s)', color: 'var(--texto-s)' }}
                            onClick={() => handleToggleActivo(u)}
                          >
                            {u.activo ? 'Desactivar' : 'Activar'}
                          </button>
                          <button className="btn btn-danger btn-sm" onClick={() => openDelete(u.id)}>Eliminar</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Modal crear/editar */}
        {(modal === 'crear' || modal === 'editar') && (
          <div className="adm-modal-overlay" onClick={() => setModal(null)}>
            <div className="adm-modal" onClick={e => e.stopPropagation()}>
              <div className="adm-modal-header">
                <span className="adm-modal-title">{modal === 'crear' ? 'Nuevo usuario' : 'Editar usuario'}</span>
                <button className="adm-modal-close" onClick={() => setModal(null)}>✕</button>
              </div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Nombre</label>
                  <input className={`form-input${formErrors.nombre ? ' input-error' : ''}`}
                    value={form.nombre} onChange={e => setForm(p => ({ ...p, nombre: e.target.value }))} />
                  {formErrors.nombre && <p className="form-error">{formErrors.nombre}</p>}
                </div>
                <div className="form-group">
                  <label className="form-label">Apellido</label>
                  <input className={`form-input${formErrors.apellido ? ' input-error' : ''}`}
                    value={form.apellido} onChange={e => setForm(p => ({ ...p, apellido: e.target.value }))} />
                  {formErrors.apellido && <p className="form-error">{formErrors.apellido}</p>}
                </div>
                <div className="form-group">
                  <label className="form-label">Correo electrónico</label>
                  <input className={`form-input${formErrors.email ? ' input-error' : ''}`}
                    type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
                  {formErrors.email && <p className="form-error">{formErrors.email}</p>}
                </div>
                <div className="form-group">
                  <label className="form-label">{modal === 'crear' ? 'Contraseña' : 'Nueva contraseña (opcional)'}</label>
                  <input className={`form-input${formErrors.password ? ' input-error' : ''}`}
                    type="password" placeholder="••••••••"
                    value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} />
                  {formErrors.password && <p className="form-error">{formErrors.password}</p>}
                </div>
                <div className="form-group">
                  <label className="form-label">Rol</label>
                  <div className="select-wrapper">
                    <select className="form-select" value={form.rol} onChange={e => setForm(p => ({ ...p, rol: e.target.value }))}>
                      {ROLES.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
                    </select>
                  </div>
                </div>
              </div>
              {modal === 'editar' && (
                <div className="form-group">
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 14 }}>
                    <input type="checkbox" checked={form.activo} onChange={e => setForm(p => ({ ...p, activo: e.target.checked }))} />
                    Usuario activo
                  </label>
                </div>
              )}
              <div className="flex-row flex-end mt-2">
                <button className="btn btn-secondary" onClick={() => setModal(null)}>Cancelar</button>
                <button className="btn btn-primary" onClick={handleSave} disabled={submitting}>
                  {submitting ? '⏳ Guardando...' : modal === 'crear' ? 'Crear usuario' : 'Guardar cambios'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal eliminar */}
        {modal === 'confirmar-del' && (
          <div className="adm-modal-overlay" onClick={() => setModal(null)}>
            <div className="adm-modal adm-modal-sm" onClick={e => e.stopPropagation()}>
              <div className="adm-modal-header">
                <span className="adm-modal-title">Eliminar usuario</span>
                <button className="adm-modal-close" onClick={() => setModal(null)}>✕</button>
              </div>
              <p style={{ fontSize: 14, color: 'var(--texto-s)', marginBottom: '1.5rem' }}>
                ¿Estás seguro de que deseas eliminar a <strong>{(() => { const u = usuarios.find(x => x.id === deleteId); return u ? `${u.nombre} ${u.apellido}` : '' })()}</strong>? Esta acción no se puede deshacer.
              </p>
              <div className="flex-row flex-end">
                <button className="btn btn-secondary" onClick={() => setModal(null)}>Cancelar</button>
                <button className="btn btn-danger" onClick={handleDelete} disabled={submitting}>
                  {submitting ? '⏳...' : 'Eliminar'}
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}