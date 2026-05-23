import { useState, useEffect } from 'react'
import {
  apiGetProductos,
  apiCreateProducto,
  apiUpdateProducto,
  apiDeleteProducto,
  apiUpdateStock,
} from '../../api.js'

const CATS       = ['Alimento', 'Accesorio', 'Higiene']
const EMPTY_FORM = { nombre: '', categoria: 'Alimento', emoji: '🐾', precio: '', stock_total: '', descripcion: '', descripcion_larga: '' }

function stockLevel(s) {
  if (s === 0) return { cls: 'p-err',  label: 'Sin stock'  }
  if (s <= 5)  return { cls: 'p-warn', label: 'Stock bajo' }
  return             { cls: 'p-ok',   label: 'Stock OK'   }
}

// Mapea categoría a categoria_id según seed
const CAT_IDS = { Alimento: 1, Accesorio: 2, Higiene: 3 }

export default function AdminProductosPage({ showToast }) {
  const [productos,   setProductos]   = useState([])
  const [loading,     setLoading]     = useState(true)
  const [search,      setSearch]      = useState('')
  const [filterCat,   setFilterCat]   = useState('Todos')
  const [modal,       setModal]       = useState(null)
  const [form,        setForm]        = useState(EMPTY_FORM)
  const [editId,      setEditId]      = useState(null)
  const [deleteId,    setDeleteId]    = useState(null)
  const [formErrors,  setFormErrors]  = useState({})
  const [submitting,  setSubmitting]  = useState(false)

  const cargarProductos = () => {
    setLoading(true)
    apiGetProductos()
      .then(res => { if (res.success) setProductos(res.data) })
      .finally(() => setLoading(false))
  }

  useEffect(() => { cargarProductos() }, [])

  const filtered = productos.filter(p =>
    (filterCat === 'Todos' || p.categoria === filterCat) &&
    p.nombre.toLowerCase().includes(search.toLowerCase())
  )

  const validateForm = () => {
    const e = {}
    if (!form.nombre.trim())                                       e.nombre    = 'Nombre requerido'
    if (!form.precio || isNaN(form.precio) || Number(form.precio) <= 0) e.precio = 'Precio inválido'
    if (form.stock_total === '' || isNaN(form.stock_total) || Number(form.stock_total) < 0) e.stock_total = 'Stock inválido'
    if (!form.descripcion.trim())                                  e.descripcion = 'Descripción requerida'
    return e
  }

  const openCrear = () => { setForm(EMPTY_FORM); setFormErrors({}); setModal('crear') }

  const openEditar = (p) => {
    setForm({
      nombre:           p.nombre,
      categoria:        p.categoria,
      emoji:            p.emoji || '🐾',
      precio:           String(parseFloat(p.precio)),
      stock_total:      String(p.stock_total),
      descripcion:      p.descripcion || '',
      descripcion_larga:p.descripcion_larga || '',
    })
    setEditId(p.id)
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
        nombre:            form.nombre,
        categoria_id:      CAT_IDS[form.categoria] || 1,
        emoji:             form.emoji,
        precio:            Number(form.precio),
        stock_total:       Number(form.stock_total),
        descripcion:       form.descripcion,
        descripcion_larga: form.descripcion_larga,
      }
      const res = modal === 'crear'
        ? await apiCreateProducto(datos)
        : await apiUpdateProducto(editId, datos)

      if (res.success) {
        showToast(modal === 'crear' ? `Producto "${form.nombre}" creado` : 'Producto actualizado', 'ok')
        cargarProductos()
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
      const p   = productos.find(x => x.id === deleteId)
      const res = await apiDeleteProducto(deleteId)
      if (res.success) {
        showToast(`Producto "${p?.nombre}" desactivado.`, 'warn')
        cargarProductos()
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

  const handleUpdateStock = async (id, delta) => {
    try {
      const res = await apiUpdateStock(id, {
        cantidad: delta,
        tipo:     delta > 0 ? 'ingreso' : 'ajuste',
        motivo:   'Ajuste rápido desde admin',
      })
      if (res.success) {
        showToast('Stock actualizado.', 'ok')
        cargarProductos()
      } else {
        showToast(res.message || 'Error al actualizar stock.', 'err')
      }
    } catch {
      showToast('Error de conexión con el servidor.', 'err')
    }
  }

  return (
    <div className="page-anim">
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h1 className="page-title" style={{ marginBottom: 0 }}>Gestión de productos</h1>
          <button className="btn btn-primary" onClick={openCrear}>+ Nuevo producto</button>
        </div>

        {/* KPIs */}
        <div className="adm-kpi-grid" style={{ gridTemplateColumns: 'repeat(4,1fr)', marginBottom: '1.5rem' }}>
          {[
            { label: 'Total productos', value: productos.length,                                   icon: '📦', cls: 'kpi-blue'  },
            { label: 'Alimentos',       value: productos.filter(p => p.categoria === 'Alimento').length, icon: '🦴', cls: 'kpi-green' },
            { label: 'Accesorios',      value: productos.filter(p => p.categoria === 'Accesorio').length, icon: '✨', cls: 'kpi-blue' },
            { label: 'Sin stock',       value: productos.filter(p => p.stock_total === 0).length,  icon: '🚫', cls: 'kpi-err'  },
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
              placeholder="Buscar producto..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          {['Todos', ...CATS].map(c => (
            <button key={c} className={`cat-pill${filterCat === c ? ' pill-active' : ''}`} onClick={() => setFilterCat(c)}>{c}</button>
          ))}
        </div>

        {/* Tabla */}
        <div className="section-card" style={{ padding: 0, overflow: 'hidden' }}>
          {loading ? (
            <div className="empty-state"><div className="empty-icon">⏳</div><p>Cargando productos...</p></div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Producto</th><th>Categoría</th><th>Precio</th>
                    <th>Stock</th><th>Estado</th><th>Ajuste rápido</th><th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(p => {
                    const lvl = stockLevel(p.stock_total)
                    return (
                      <tr key={p.id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <span style={{ fontSize: '1.4rem' }}>{p.emoji}</span>
                            <div>
                              <div style={{ fontWeight: 600, fontSize: 13 }}>{p.nombre}</div>
                              <div style={{ fontSize: 11, color: 'var(--texto-s)' }}>{p.descripcion}</div>
                            </div>
                          </div>
                        </td>
                        <td><span style={{ fontSize: 11, fontWeight: 600, color: 'var(--verde-med)', textTransform: 'uppercase' }}>{p.categoria}</span></td>
                        <td style={{ fontFamily: 'var(--fd)', fontWeight: 700, color: 'var(--verde)', fontSize: 14 }}>${parseFloat(p.precio).toLocaleString('es-CO')}</td>
                        <td style={{ fontWeight: 700, fontSize: 15 }}>{p.stock_total}</td>
                        <td><span className={`pill ${lvl.cls}`}><span className="pill-dot" />{lvl.label}</span></td>
                        <td>
                          <div className="flex-row">
                            <button className="qty-btn" onClick={() => handleUpdateStock(p.id, -1)}>−</button>
                            <span style={{ minWidth: 24, textAlign: 'center', fontWeight: 700 }}>{p.stock_total}</span>
                            <button className="qty-btn" onClick={() => handleUpdateStock(p.id, +1)}>+</button>
                          </div>
                        </td>
                        <td>
                          <div className="flex-row">
                            <button className="btn btn-secondary btn-sm" onClick={() => openEditar(p)}>Editar</button>
                            <button className="btn btn-danger btn-sm" onClick={() => openDelete(p.id)}>Eliminar</button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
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
                <span className="adm-modal-title">{modal === 'crear' ? 'Nuevo producto' : 'Editar producto'}</span>
                <button className="adm-modal-close" onClick={() => setModal(null)}>✕</button>
              </div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Nombre del producto</label>
                  <input className={`form-input${formErrors.nombre ? ' input-error' : ''}`}
                    value={form.nombre} onChange={e => setForm(p => ({ ...p, nombre: e.target.value }))} />
                  {formErrors.nombre && <p className="form-error">{formErrors.nombre}</p>}
                </div>
                <div className="form-group">
                  <label className="form-label">Emoji</label>
                  <input className="form-input" maxLength={2}
                    value={form.emoji} onChange={e => setForm(p => ({ ...p, emoji: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Categoría</label>
                  <div className="select-wrapper">
                    <select className="form-select" value={form.categoria} onChange={e => setForm(p => ({ ...p, categoria: e.target.value }))}>
                      {CATS.map(c => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Precio (COP)</label>
                  <input className={`form-input${formErrors.precio ? ' input-error' : ''}`}
                    type="number" min="0" value={form.precio} onChange={e => setForm(p => ({ ...p, precio: e.target.value }))} />
                  {formErrors.precio && <p className="form-error">{formErrors.precio}</p>}
                </div>
                <div className="form-group">
                  <label className="form-label">Stock inicial</label>
                  <input className={`form-input${formErrors.stock_total ? ' input-error' : ''}`}
                    type="number" min="0" value={form.stock_total} onChange={e => setForm(p => ({ ...p, stock_total: e.target.value }))} />
                  {formErrors.stock_total && <p className="form-error">{formErrors.stock_total}</p>}
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Descripción corta</label>
                <input className={`form-input${formErrors.descripcion ? ' input-error' : ''}`}
                  placeholder="4 kg · Perros adultos..." value={form.descripcion} onChange={e => setForm(p => ({ ...p, descripcion: e.target.value }))} />
                {formErrors.descripcion && <p className="form-error">{formErrors.descripcion}</p>}
              </div>
              <div className="form-group">
                <label className="form-label">Descripción detallada (opcional)</label>
                <textarea className="form-input" rows={3} style={{ resize: 'vertical' }}
                  value={form.descripcion_larga} onChange={e => setForm(p => ({ ...p, descripcion_larga: e.target.value }))} />
              </div>
              <div className="flex-row flex-end mt-2">
                <button className="btn btn-secondary" onClick={() => setModal(null)}>Cancelar</button>
                <button className="btn btn-primary" onClick={handleSave} disabled={submitting}>
                  {submitting ? '⏳ Guardando...' : modal === 'crear' ? 'Crear producto' : 'Guardar cambios'}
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
                <span className="adm-modal-title">Eliminar producto</span>
                <button className="adm-modal-close" onClick={() => setModal(null)}>✕</button>
              </div>
              <p style={{ fontSize: 14, color: 'var(--texto-s)', marginBottom: '1.5rem' }}>
                ¿Deseas desactivar <strong>{productos.find(p => p.id === deleteId)?.nombre}</strong>? Ya no aparecerá en el catálogo.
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