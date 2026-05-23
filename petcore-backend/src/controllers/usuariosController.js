const bcrypt = require('bcryptjs')
const pool   = require('../config/db')

// GET /api/usuarios
const getUsuarios = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, nombre, apellido, email, rol, activo, creado_en
       FROM usuarios ORDER BY creado_en DESC`
    )
    res.json({ success: true, data: rows })
  } catch (err) {
    console.error('Error en getUsuarios:', err.message)
    res.status(500).json({ success: false, message: 'Error interno del servidor.' })
  }
}

// GET /api/usuarios/:id
const getUsuarioById = async (req, res) => {
  try {
    const { id } = req.params
    if (req.usuario.rol === 'cliente' && req.usuario.id !== parseInt(id)) {
      return res.status(403).json({ success: false, message: 'Acceso denegado.' })
    }
    const { rows } = await pool.query(
      `SELECT id, nombre, apellido, email, rol, activo, creado_en
       FROM usuarios WHERE id = $1`, [id]
    )
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Usuario no encontrado.' })
    }
    res.json({ success: true, data: rows[0] })
  } catch (err) {
    console.error('Error en getUsuarioById:', err.message)
    res.status(500).json({ success: false, message: 'Error interno del servidor.' })
  }
}

// POST /api/usuarios
const createUsuario = async (req, res) => {
  try {
    const { nombre, apellido, email, password, rol = 'cliente' } = req.body

    const { rows: existe } = await pool.query(
      'SELECT id FROM usuarios WHERE email = $1', [email]
    )
    if (existe.length) {
      return res.status(400).json({ success: false, message: 'El correo ya está registrado.' })
    }

    const salt         = await bcrypt.genSalt(10)
    const passwordHash = await bcrypt.hash(password, salt)

    const { rows } = await pool.query(
      `INSERT INTO usuarios (nombre, apellido, email, password, rol)
       VALUES ($1,$2,$3,$4,$5)
       RETURNING id, nombre, apellido, email, rol, activo, creado_en`,
      [nombre, apellido, email, passwordHash, rol]
    )
    res.status(201).json({
      success: true,
      message: 'Usuario creado correctamente.',
      data: rows[0],
    })
  } catch (err) {
    console.error('Error en createUsuario:', err.message)
    res.status(500).json({ success: false, message: 'Error interno del servidor.' })
  }
}

// PUT /api/usuarios/:id
const updateUsuario = async (req, res) => {
  try {
    const { id } = req.params
    const { nombre, apellido, email, password, rol, activo } = req.body

    if (req.usuario.rol === 'cliente') {
      if (req.usuario.id !== parseInt(id)) {
        return res.status(403).json({ success: false, message: 'Acceso denegado.' })
      }
      if (rol) {
        return res.status(403).json({ success: false, message: 'No puedes cambiar tu propio rol.' })
      }
    }

    const { rows: existe } = await pool.query(
      'SELECT id FROM usuarios WHERE id = $1', [id]
    )
    if (!existe.length) {
      return res.status(404).json({ success: false, message: 'Usuario no encontrado.' })
    }

    const campos  = []
    const valores = []
    let idx = 1

    if (nombre)   { campos.push(`nombre = $${idx++}`);   valores.push(nombre) }
    if (apellido) { campos.push(`apellido = $${idx++}`); valores.push(apellido) }
    if (email)    { campos.push(`email = $${idx++}`);    valores.push(email) }
    if (rol && req.usuario.rol === 'admin') {
      campos.push(`rol = $${idx++}`); valores.push(rol)
    }
    if (activo !== undefined && req.usuario.rol === 'admin') {
      campos.push(`activo = $${idx++}`); valores.push(activo)
    }
    if (password) {
      const salt = await bcrypt.genSalt(10)
      const hash = await bcrypt.hash(password, salt)
      campos.push(`password = $${idx++}`)
      valores.push(hash)
    }

    if (!campos.length) {
      return res.status(400).json({ success: false, message: 'No hay campos para actualizar.' })
    }

    valores.push(id)
    const { rows } = await pool.query(
      `UPDATE usuarios SET ${campos.join(', ')} WHERE id = $${idx}
       RETURNING id, nombre, apellido, email, rol, activo, creado_en`,
      valores
    )
    res.json({ success: true, message: 'Usuario actualizado.', data: rows[0] })
  } catch (err) {
    console.error('Error en updateUsuario:', err.message)
    res.status(500).json({ success: false, message: 'Error interno del servidor.' })
  }
}

// DELETE /api/usuarios/:id
const deleteUsuario = async (req, res) => {
  try {
    const { id } = req.params
    if (req.usuario.id === parseInt(id)) {
      return res.status(400).json({ success: false, message: 'No puedes eliminar tu propia cuenta.' })
    }
    const { rows } = await pool.query(
      'DELETE FROM usuarios WHERE id = $1 RETURNING id, nombre, email', [id]
    )
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Usuario no encontrado.' })
    }
    res.json({ success: true, message: `Usuario ${rows[0].nombre} eliminado.` })
  } catch (err) {
    console.error('Error en deleteUsuario:', err.message)
    res.status(500).json({ success: false, message: 'Error interno del servidor.' })
  }
}

module.exports = { getUsuarios, getUsuarioById, createUsuario, updateUsuario, deleteUsuario }
