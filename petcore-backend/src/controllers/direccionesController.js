const pool = require('../config/db')

// ── GET /api/direcciones — direcciones del usuario autenticado ────────────────
const getDirecciones = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, nombre_referencia, calle, ciudad, departamento,
              codigo_postal, telefono, es_principal
       FROM direcciones
       WHERE usuario_id = $1 AND activo = TRUE
       ORDER BY es_principal DESC, id ASC`,
      [req.usuario.id]
    )
    res.json({ success: true, data: rows })
  } catch (err) {
    console.error('Error en getDirecciones:', err.message)
    res.status(500).json({ success: false, message: 'Error interno del servidor.' })
  }
}

// ── GET /api/direcciones/:id ──────────────────────────────────────────────────
const getDireccionById = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, nombre_referencia, calle, ciudad, departamento,
              codigo_postal, telefono, es_principal
       FROM direcciones
       WHERE id = $1 AND usuario_id = $2 AND activo = TRUE`,
      [req.params.id, req.usuario.id]
    )
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Dirección no encontrada.' })
    }
    res.json({ success: true, data: rows[0] })
  } catch (err) {
    console.error('Error en getDireccionById:', err.message)
    res.status(500).json({ success: false, message: 'Error interno del servidor.' })
  }
}

// ── POST /api/direcciones ─────────────────────────────────────────────────────
const createDireccion = async (req, res) => {
  const client = await pool.connect()
  try {
    const {
      nombre_referencia, calle, ciudad,
      departamento, codigo_postal, telefono, es_principal,
    } = req.body

    await client.query('BEGIN')

    // Si la nueva dirección es principal, desmarcar las demás
    if (es_principal) {
      await client.query(
        'UPDATE direcciones SET es_principal = FALSE WHERE usuario_id = $1',
        [req.usuario.id]
      )
    }

    const { rows } = await client.query(
      `INSERT INTO direcciones
         (usuario_id, nombre_referencia, calle, ciudad, departamento,
          codigo_postal, telefono, es_principal)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
       RETURNING id, nombre_referencia, calle, ciudad, departamento,
                 codigo_postal, telefono, es_principal`,
      [
        req.usuario.id, nombre_referencia, calle, ciudad,
        departamento || null, codigo_postal || null,
        telefono || null, es_principal || false,
      ]
    )

    await client.query('COMMIT')
    res.status(201).json({
      success: true,
      message: 'Dirección registrada correctamente.',
      data: rows[0],
    })
  } catch (err) {
    await client.query('ROLLBACK')
    console.error('Error en createDireccion:', err.message)
    res.status(500).json({ success: false, message: 'Error interno del servidor.' })
  } finally {
    client.release()
  }
}

// ── PUT /api/direcciones/:id ──────────────────────────────────────────────────
const updateDireccion = async (req, res) => {
  const client = await pool.connect()
  try {
    const { id } = req.params
    const {
      nombre_referencia, calle, ciudad,
      departamento, codigo_postal, telefono, es_principal,
    } = req.body

    await client.query('BEGIN')

    // Verificar que la dirección pertenece al usuario
    const { rows: existe } = await client.query(
      'SELECT id FROM direcciones WHERE id = $1 AND usuario_id = $2 AND activo = TRUE',
      [id, req.usuario.id]
    )
    if (!existe.length) {
      await client.query('ROLLBACK')
      return res.status(404).json({ success: false, message: 'Dirección no encontrada.' })
    }

    // Si se marca como principal, desmarcar las demás
    if (es_principal) {
      await client.query(
        'UPDATE direcciones SET es_principal = FALSE WHERE usuario_id = $1',
        [req.usuario.id]
      )
    }

    const campos  = []
    const valores = []
    let idx = 1

    if (nombre_referencia) { campos.push(`nombre_referencia = $${idx++}`); valores.push(nombre_referencia) }
    if (calle)             { campos.push(`calle = $${idx++}`);             valores.push(calle) }
    if (ciudad)            { campos.push(`ciudad = $${idx++}`);            valores.push(ciudad) }
    if (departamento)      { campos.push(`departamento = $${idx++}`);      valores.push(departamento) }
    if (codigo_postal)     { campos.push(`codigo_postal = $${idx++}`);     valores.push(codigo_postal) }
    if (telefono)          { campos.push(`telefono = $${idx++}`);          valores.push(telefono) }
    if (es_principal !== undefined) {
      campos.push(`es_principal = $${idx++}`)
      valores.push(es_principal)
    }

    if (!campos.length) {
      await client.query('ROLLBACK')
      return res.status(400).json({ success: false, message: 'No hay campos para actualizar.' })
    }

    valores.push(id)
    const { rows } = await client.query(
      `UPDATE direcciones SET ${campos.join(', ')}
       WHERE id = $${idx}
       RETURNING id, nombre_referencia, calle, ciudad, departamento,
                 codigo_postal, telefono, es_principal`,
      valores
    )

    await client.query('COMMIT')
    res.json({ success: true, message: 'Dirección actualizada.', data: rows[0] })
  } catch (err) {
    await client.query('ROLLBACK')
    console.error('Error en updateDireccion:', err.message)
    res.status(500).json({ success: false, message: 'Error interno del servidor.' })
  } finally {
    client.release()
  }
}

// ── DELETE /api/direcciones/:id — borrado lógico ──────────────────────────────
const deleteDireccion = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `UPDATE direcciones SET activo = FALSE
       WHERE id = $1 AND usuario_id = $2
       RETURNING id, nombre_referencia`,
      [req.params.id, req.usuario.id]
    )
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Dirección no encontrada.' })
    }
    res.json({
      success: true,
      message: `Dirección "${rows[0].nombre_referencia}" eliminada.`,
    })
  } catch (err) {
    console.error('Error en deleteDireccion:', err.message)
    res.status(500).json({ success: false, message: 'Error interno del servidor.' })
  }
}

// ── PATCH /api/direcciones/:id/principal ──────────────────────────────────────
const setPrincipal = async (req, res) => {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')

    // Desmarcar todas las direcciones del usuario
    await client.query(
      'UPDATE direcciones SET es_principal = FALSE WHERE usuario_id = $1',
      [req.usuario.id]
    )

    // Marcar la seleccionada como principal
    const { rows } = await client.query(
      `UPDATE direcciones SET es_principal = TRUE
       WHERE id = $1 AND usuario_id = $2 AND activo = TRUE
       RETURNING id, nombre_referencia, es_principal`,
      [req.params.id, req.usuario.id]
    )

    if (!rows.length) {
      await client.query('ROLLBACK')
      return res.status(404).json({ success: false, message: 'Dirección no encontrada.' })
    }

    await client.query('COMMIT')
    res.json({
      success: true,
      message: `"${rows[0].nombre_referencia}" establecida como dirección principal.`,
      data: rows[0],
    })
  } catch (err) {
    await client.query('ROLLBACK')
    console.error('Error en setPrincipal:', err.message)
    res.status(500).json({ success: false, message: 'Error interno del servidor.' })
  } finally {
    client.release()
  }
}

module.exports = {
  getDirecciones, getDireccionById,
  createDireccion, updateDireccion,
  deleteDireccion, setPrincipal,
}
