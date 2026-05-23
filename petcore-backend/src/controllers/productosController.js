const pool = require('../config/db')

// ── GET /api/productos — público ──────────────────────────────────────────────
const getProductos = async (req, res) => {
  try {
    const { cat, q, orden } = req.query

    let query  = `
      SELECT p.id, p.nombre, p.descripcion, p.descripcion_larga,
             p.emoji, p.precio, p.stock_total, p.stock_reservado,
             (p.stock_total - p.stock_reservado) AS stock_disponible,
             p.rating, p.reviews, p.activo,
             c.nombre AS categoria
      FROM productos p
      LEFT JOIN categorias c ON p.categoria_id = c.id
      WHERE p.activo = TRUE
    `
    const valores = []
    let idx = 1

    if (cat) {
      query += ` AND c.nombre ILIKE $${idx++}`
      valores.push(cat)
    }
    if (q) {
      query += ` AND (p.nombre ILIKE $${idx} OR p.descripcion ILIKE $${idx})`
      valores.push(`%${q}%`)
      idx++
    }

    switch (orden) {
      case 'precio-asc':  query += ' ORDER BY p.precio ASC';  break
      case 'precio-desc': query += ' ORDER BY p.precio DESC'; break
      case 'rating':      query += ' ORDER BY p.rating DESC'; break
      case 'stock':       query += ' ORDER BY stock_disponible DESC'; break
      default:            query += ' ORDER BY p.id ASC'
    }

    const { rows } = await pool.query(query, valores)
    res.json({ success: true, data: rows })
  } catch (err) {
    console.error('Error en getProductos:', err.message)
    res.status(500).json({ success: false, message: 'Error interno del servidor.' })
  }
}

// ── GET /api/productos/:id — público ─────────────────────────────────────────
const getProductoById = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT p.id, p.nombre, p.descripcion, p.descripcion_larga,
              p.emoji, p.precio, p.stock_total, p.stock_reservado,
              (p.stock_total - p.stock_reservado) AS stock_disponible,
              p.rating, p.reviews, p.activo,
              c.nombre AS categoria
       FROM productos p
       LEFT JOIN categorias c ON p.categoria_id = c.id
       WHERE p.id = $1`,
      [req.params.id]
    )
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Producto no encontrado.' })
    }
    res.json({ success: true, data: rows[0] })
  } catch (err) {
    console.error('Error en getProductoById:', err.message)
    res.status(500).json({ success: false, message: 'Error interno del servidor.' })
  }
}

// ── POST /api/productos — solo admin ─────────────────────────────────────────
const createProducto = async (req, res) => {
  try {
    const {
      nombre, descripcion, descripcion_larga,
      emoji, precio, stock_total, categoria_id,
    } = req.body

    const { rows } = await pool.query(
      `INSERT INTO productos
         (nombre, descripcion, descripcion_larga, emoji, precio, stock_total, categoria_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       RETURNING *`,
      [nombre, descripcion, descripcion_larga, emoji, precio, stock_total || 0, categoria_id]
    )
    res.status(201).json({
      success: true,
      message: 'Producto creado correctamente.',
      data: rows[0],
    })
  } catch (err) {
    console.error('Error en createProducto:', err.message)
    res.status(500).json({ success: false, message: 'Error interno del servidor.' })
  }
}

// ── PUT /api/productos/:id — solo admin ───────────────────────────────────────
const updateProducto = async (req, res) => {
  try {
    const { id } = req.params
    const { nombre, descripcion, descripcion_larga, emoji, precio, stock_total, categoria_id, activo } = req.body

    const campos  = []
    const valores = []
    let idx = 1

    if (nombre)              { campos.push(`nombre = $${idx++}`);              valores.push(nombre) }
    if (descripcion)         { campos.push(`descripcion = $${idx++}`);         valores.push(descripcion) }
    if (descripcion_larga)   { campos.push(`descripcion_larga = $${idx++}`);   valores.push(descripcion_larga) }
    if (emoji)               { campos.push(`emoji = $${idx++}`);               valores.push(emoji) }
    if (precio !== undefined){ campos.push(`precio = $${idx++}`);              valores.push(precio) }
    if (stock_total !== undefined) { campos.push(`stock_total = $${idx++}`);   valores.push(stock_total) }
    if (categoria_id)        { campos.push(`categoria_id = $${idx++}`);        valores.push(categoria_id) }
    if (activo !== undefined){ campos.push(`activo = $${idx++}`);              valores.push(activo) }

    if (!campos.length) {
      return res.status(400).json({ success: false, message: 'No hay campos para actualizar.' })
    }

    valores.push(id)
    const { rows } = await pool.query(
      `UPDATE productos SET ${campos.join(', ')} WHERE id = $${idx} RETURNING *`,
      valores
    )

    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Producto no encontrado.' })
    }

    res.json({ success: true, message: 'Producto actualizado.', data: rows[0] })
  } catch (err) {
    console.error('Error en updateProducto:', err.message)
    res.status(500).json({ success: false, message: 'Error interno del servidor.' })
  }
}

// ── DELETE /api/productos/:id — solo admin ────────────────────────────────────
const deleteProducto = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `UPDATE productos SET activo = FALSE WHERE id = $1 RETURNING id, nombre`,
      [req.params.id]
    )
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Producto no encontrado.' })
    }
    res.json({ success: true, message: `Producto "${rows[0].nombre}" desactivado.` })
  } catch (err) {
    console.error('Error en deleteProducto:', err.message)
    res.status(500).json({ success: false, message: 'Error interno del servidor.' })
  }
}

// ── PATCH /api/productos/:id/stock — admin o empleado ────────────────────────
const updateStock = async (req, res) => {
  const client = await pool.connect()
  try {
    const { id }     = req.params
    const { cantidad, tipo, motivo } = req.body
    // tipo: 'ingreso' | 'ajuste'

    await client.query('BEGIN')

    const { rows: prod } = await client.query(
      'SELECT id, nombre, stock_total FROM productos WHERE id = $1 FOR UPDATE',
      [id]
    )
    if (!prod.length) {
      await client.query('ROLLBACK')
      return res.status(404).json({ success: false, message: 'Producto no encontrado.' })
    }

    const nuevoStock = prod[0].stock_total + parseInt(cantidad)
    if (nuevoStock < 0) {
      await client.query('ROLLBACK')
      return res.status(400).json({ success: false, message: 'El stock no puede ser negativo.' })
    }

    await client.query(
      'UPDATE productos SET stock_total = $1 WHERE id = $2',
      [nuevoStock, id]
    )

    // Registrar movimiento
    await client.query(
      `INSERT INTO movimientos_inventario (producto_id, usuario_id, tipo, cantidad, motivo)
       VALUES ($1, $2, $3, $4, $5)`,
      [id, req.usuario.id, tipo || 'ajuste', cantidad, motivo || 'Ajuste manual']
    )

    await client.query('COMMIT')
    res.json({
      success: true,
      message: 'Stock actualizado correctamente.',
      data: { id: parseInt(id), stock_total: nuevoStock },
    })
  } catch (err) {
    await client.query('ROLLBACK')
    console.error('Error en updateStock:', err.message)
    res.status(500).json({ success: false, message: 'Error interno del servidor.' })
  } finally {
    client.release()
  }
}

module.exports = {
  getProductos, getProductoById,
  createProducto, updateProducto, deleteProducto,
  updateStock,
}
