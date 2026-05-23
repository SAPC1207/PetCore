const pool = require('../config/db')

// ── GET /api/pedidos — admin y empleado ven todos, cliente ve los suyos ───────
const getPedidos = async (req, res) => {
  try {
    const { rol, id: userId } = req.usuario
    const { estado } = req.query

    let query = `
      SELECT p.id, p.estado, p.subtotal, p.costo_envio, p.total,
             p.creado_en, p.expira_edicion_en, p.confirmado_en, p.cancelado_en,
             p.notas,
             u.nombre || ' ' || u.apellido AS cliente,
             u.email AS cliente_email,
             d.calle || ', ' || d.ciudad AS direccion
      FROM pedidos p
      JOIN usuarios  u ON p.usuario_id   = u.id
      LEFT JOIN direcciones d ON p.direccion_id = d.id
      WHERE 1=1
    `
    const valores = []
    let idx = 1

    // Cliente solo ve sus pedidos
    if (rol === 'cliente') {
      query += ` AND p.usuario_id = $${idx++}`
      valores.push(userId)
    }

    if (estado) {
      query += ` AND p.estado = $${idx++}`
      valores.push(estado)
    }

    query += ' ORDER BY p.creado_en DESC'

    const { rows } = await pool.query(query, valores)
    res.json({ success: true, data: rows })
  } catch (err) {
    console.error('Error en getPedidos:', err.message)
    res.status(500).json({ success: false, message: 'Error interno del servidor.' })
  }
}

// ── GET /api/pedidos/:id ──────────────────────────────────────────────────────
const getPedidoById = async (req, res) => {
  try {
    const { id }              = req.params
    const { rol, id: userId } = req.usuario

    const { rows: pedidos } = await pool.query(
      `SELECT p.*, u.nombre || ' ' || u.apellido AS cliente,
              d.calle || ', ' || d.ciudad AS direccion
       FROM pedidos p
       JOIN usuarios u ON p.usuario_id = u.id
       LEFT JOIN direcciones d ON p.direccion_id = d.id
       WHERE p.id = $1`,
      [id]
    )

    if (!pedidos.length) {
      return res.status(404).json({ success: false, message: 'Pedido no encontrado.' })
    }

    const pedido = pedidos[0]

    // Cliente solo puede ver sus propios pedidos
    if (rol === 'cliente' && pedido.usuario_id !== userId) {
      return res.status(403).json({ success: false, message: 'Acceso denegado.' })
    }

    // Obtener items del pedido
    const { rows: items } = await pool.query(
      `SELECT ip.id, ip.nombre_producto, ip.cantidad, ip.precio_unitario,
              (ip.cantidad * ip.precio_unitario) AS subtotal,
              pr.emoji
       FROM items_pedido ip
       LEFT JOIN productos pr ON ip.producto_id = pr.id
       WHERE ip.pedido_id = $1`,
      [id]
    )

    res.json({ success: true, data: { ...pedido, items } })
  } catch (err) {
    console.error('Error en getPedidoById:', err.message)
    res.status(500).json({ success: false, message: 'Error interno del servidor.' })
  }
}

// ── POST /api/pedidos — cliente ───────────────────────────────────────────────
const createPedido = async (req, res) => {
  const client = await pool.connect()
  try {
    const { items, direccion_id, notas } = req.body
    // items: [{ producto_id, cantidad }]

    await client.query('BEGIN')

    let subtotal = 0

    // Validar stock y calcular subtotal
    for (const item of items) {
      const { rows: prod } = await client.query(
        `SELECT id, nombre, precio, stock_total, stock_reservado
         FROM productos WHERE id = $1 AND activo = TRUE FOR UPDATE`,
        [item.producto_id]
      )

      if (!prod.length) {
        await client.query('ROLLBACK')
        return res.status(404).json({
          success: false,
          message: `Producto con id ${item.producto_id} no encontrado.`,
        })
      }

      const disponible = prod[0].stock_total - prod[0].stock_reservado
      if (disponible < item.cantidad) {
        await client.query('ROLLBACK')
        return res.status(400).json({
          success: false,
          message: `Stock insuficiente para "${prod[0].nombre}". Disponible: ${disponible}.`,
        })
      }

      // Reservar stock lógicamente (RF12)
      await client.query(
        'UPDATE productos SET stock_reservado = stock_reservado + $1 WHERE id = $2',
        [item.cantidad, item.producto_id]
      )

      // Registrar movimiento de reserva
      await client.query(
        `INSERT INTO movimientos_inventario (producto_id, usuario_id, tipo, cantidad, motivo)
         VALUES ($1, $2, 'reserva', $3, 'Reserva por pedido preliminar')`,
        [item.producto_id, req.usuario.id, item.cantidad]
      )

      subtotal += prod[0].precio * item.cantidad
      item._precio = prod[0].precio
      item._nombre = prod[0].nombre
    }

    const costoEnvio = 8000
    const total      = subtotal + costoEnvio

    // Timer de 15 minutos (RF20)
    const expiraEdicion = new Date(Date.now() + 15 * 60 * 1000)

    // Crear pedido preliminar (RF17)
    const { rows: pedido } = await client.query(
      `INSERT INTO pedidos
         (usuario_id, direccion_id, estado, subtotal, costo_envio, total, notas, expira_edicion_en)
       VALUES ($1, $2, 'preliminar', $3, $4, $5, $6, $7)
       RETURNING *`,
      [req.usuario.id, direccion_id || null, subtotal, costoEnvio, total, notas || null, expiraEdicion]
    )

    const pedidoId = pedido[0].id

    // Insertar items del pedido
    for (const item of items) {
      await client.query(
        `INSERT INTO items_pedido (pedido_id, producto_id, nombre_producto, cantidad, precio_unitario)
         VALUES ($1, $2, $3, $4, $5)`,
        [pedidoId, item.producto_id, item._nombre, item.cantidad, item._precio]
      )
    }

    await client.query('COMMIT')

    res.status(201).json({
      success: true,
      message: 'Pedido creado en estado preliminar. Tienes 15 minutos para editarlo.',
      data: { ...pedido[0], expira_edicion_en: expiraEdicion },
    })
  } catch (err) {
    await client.query('ROLLBACK')
    console.error('Error en createPedido:', err.message)
    res.status(500).json({ success: false, message: 'Error interno del servidor.' })
  } finally {
    client.release()
  }
}

// ── PUT /api/pedidos/:id — cliente edita dentro de los 15 min ─────────────────
const updatePedido = async (req, res) => {
  const client = await pool.connect()
  try {
    const { id }    = req.params
    const { notas, direccion_id } = req.body

    await client.query('BEGIN')

    const { rows } = await client.query(
      'SELECT * FROM pedidos WHERE id = $1 FOR UPDATE',
      [id]
    )

    if (!rows.length) {
      await client.query('ROLLBACK')
      return res.status(404).json({ success: false, message: 'Pedido no encontrado.' })
    }

    const pedido = rows[0]

    // Solo el dueño puede editar
    if (pedido.usuario_id !== req.usuario.id) {
      await client.query('ROLLBACK')
      return res.status(403).json({ success: false, message: 'Acceso denegado.' })
    }

    // Solo se puede editar si está en estado preliminar
    if (pedido.estado !== 'preliminar') {
      await client.query('ROLLBACK')
      return res.status(400).json({
        success: false,
        message: 'Solo se pueden editar pedidos en estado preliminar.',
      })
    }

    // Verificar que no haya expirado el timer (RF20)
    if (new Date() > new Date(pedido.expira_edicion_en)) {
      await client.query('ROLLBACK')
      return res.status(400).json({
        success: false,
        message: 'El tiempo de edición ha expirado. El pedido ya no puede modificarse.',
      })
    }

    const campos  = []
    const valores = []
    let idx = 1

    if (notas !== undefined)      { campos.push(`notas = $${idx++}`);       valores.push(notas) }
    if (direccion_id !== undefined){ campos.push(`direccion_id = $${idx++}`);valores.push(direccion_id) }

    if (!campos.length) {
      await client.query('ROLLBACK')
      return res.status(400).json({ success: false, message: 'No hay campos para actualizar.' })
    }

    valores.push(id)
    const { rows: updated } = await client.query(
      `UPDATE pedidos SET ${campos.join(', ')} WHERE id = $${idx} RETURNING *`,
      valores
    )

    await client.query('COMMIT')
    res.json({ success: true, message: 'Pedido actualizado.', data: updated[0] })
  } catch (err) {
    await client.query('ROLLBACK')
    console.error('Error en updatePedido:', err.message)
    res.status(500).json({ success: false, message: 'Error interno del servidor.' })
  } finally {
    client.release()
  }
}

// ── PATCH /api/pedidos/:id/confirmar — cliente ────────────────────────────────
const confirmarPedido = async (req, res) => {
  const client = await pool.connect()
  try {
    const { id } = req.params

    await client.query('BEGIN')

    const { rows } = await client.query(
      'SELECT * FROM pedidos WHERE id = $1 FOR UPDATE',
      [id]
    )

    if (!rows.length) {
      await client.query('ROLLBACK')
      return res.status(404).json({ success: false, message: 'Pedido no encontrado.' })
    }

    const pedido = rows[0]

    if (pedido.usuario_id !== req.usuario.id) {
      await client.query('ROLLBACK')
      return res.status(403).json({ success: false, message: 'Acceso denegado.' })
    }

    if (pedido.estado !== 'preliminar') {
      await client.query('ROLLBACK')
      return res.status(400).json({
        success: false,
        message: 'Solo se pueden confirmar pedidos en estado preliminar.',
      })
    }

    // Obtener items del pedido
    const { rows: items } = await client.query(
      'SELECT * FROM items_pedido WHERE pedido_id = $1',
      [id]
    )

    // Validar stock y descontar de forma real (RF24, RF25)
    for (const item of items) {
      const { rows: prod } = await client.query(
        'SELECT * FROM productos WHERE id = $1 FOR UPDATE',
        [item.producto_id]
      )

      if (!prod.length || (prod[0].stock_total - prod[0].stock_reservado + item.cantidad) < item.cantidad) {
        await client.query('ROLLBACK')
        return res.status(400).json({
          success: false,
          message: `Stock insuficiente para "${item.nombre_producto}".`,
        })
      }

      // Descontar stock real y liberar reserva (RF25)
      await client.query(
        `UPDATE productos
         SET stock_total     = stock_total     - $1,
             stock_reservado = stock_reservado - $1
         WHERE id = $2`,
        [item.cantidad, item.producto_id]
      )

      // Registrar movimiento de descuento real
      await client.query(
        `INSERT INTO movimientos_inventario (producto_id, usuario_id, tipo, cantidad, motivo)
         VALUES ($1, $2, 'descuento', $3, 'Descuento por pedido confirmado')`,
        [item.producto_id, req.usuario.id, item.cantidad]
      )
    }

    // Actualizar estado del pedido (RF22)
    const { rows: updated } = await client.query(
      `UPDATE pedidos
       SET estado = 'confirmado', confirmado_en = NOW()
       WHERE id = $1 RETURNING *`,
      [id]
    )

    await client.query('COMMIT')
    res.json({
      success: true,
      message: 'Pedido confirmado exitosamente.',
      data: updated[0],
    })
  } catch (err) {
    await client.query('ROLLBACK')
    console.error('Error en confirmarPedido:', err.message)
    res.status(500).json({ success: false, message: 'Error interno del servidor.' })
  } finally {
    client.release()
  }
}

// ── PATCH /api/pedidos/:id/cancelar — cliente, empleado o admin ───────────────
const cancelarPedido = async (req, res) => {
  const client = await pool.connect()
  try {
    const { id } = req.params

    await client.query('BEGIN')

    const { rows } = await client.query(
      'SELECT * FROM pedidos WHERE id = $1 FOR UPDATE',
      [id]
    )

    if (!rows.length) {
      await client.query('ROLLBACK')
      return res.status(404).json({ success: false, message: 'Pedido no encontrado.' })
    }

    const pedido = rows[0]

    // Cliente solo puede cancelar sus propios pedidos
    if (req.usuario.rol === 'cliente' && pedido.usuario_id !== req.usuario.id) {
      await client.query('ROLLBACK')
      return res.status(403).json({ success: false, message: 'Acceso denegado.' })
    }

    if (['entregado', 'cancelado'].includes(pedido.estado)) {
      await client.query('ROLLBACK')
      return res.status(400).json({
        success: false,
        message: `No se puede cancelar un pedido en estado "${pedido.estado}".`,
      })
    }

    // Liberar stock reservado si estaba en preliminar
    if (pedido.estado === 'preliminar') {
      const { rows: items } = await client.query(
        'SELECT * FROM items_pedido WHERE pedido_id = $1',
        [id]
      )
      for (const item of items) {
        await client.query(
          'UPDATE productos SET stock_reservado = stock_reservado - $1 WHERE id = $2',
          [item.cantidad, item.producto_id]
        )
        await client.query(
          `INSERT INTO movimientos_inventario (producto_id, usuario_id, tipo, cantidad, motivo)
           VALUES ($1, $2, 'liberacion', $3, 'Liberación por cancelación de pedido')`,
          [item.producto_id, req.usuario.id, item.cantidad]
        )
      }
    }

    const { rows: updated } = await client.query(
      `UPDATE pedidos SET estado = 'cancelado', cancelado_en = NOW()
       WHERE id = $1 RETURNING *`,
      [id]
    )

    await client.query('COMMIT')
    res.json({ success: true, message: 'Pedido cancelado.', data: updated[0] })
  } catch (err) {
    await client.query('ROLLBACK')
    console.error('Error en cancelarPedido:', err.message)
    res.status(500).json({ success: false, message: 'Error interno del servidor.' })
  } finally {
    client.release()
  }
}

// ── PATCH /api/pedidos/:id/estado — empleado o admin ─────────────────────────
const actualizarEstado = async (req, res) => {
  try {
    const { id }     = req.params
    const { estado } = req.body

    const estadosValidos = ['confirmado', 'en_proceso', 'entregado', 'cancelado']
    if (!estadosValidos.includes(estado)) {
      return res.status(400).json({
        success: false,
        message: `Estado inválido. Valores permitidos: ${estadosValidos.join(', ')}.`,
      })
    }

    const { rows } = await pool.query(
      `UPDATE pedidos SET estado = $1 WHERE id = $2 RETURNING *`,
      [estado, id]
    )

    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Pedido no encontrado.' })
    }

    res.json({ success: true, message: `Estado actualizado a "${estado}".`, data: rows[0] })
  } catch (err) {
    console.error('Error en actualizarEstado:', err.message)
    res.status(500).json({ success: false, message: 'Error interno del servidor.' })
  }
}

module.exports = {
  getPedidos, getPedidoById,
  createPedido, updatePedido,
  confirmarPedido, cancelarPedido,
  actualizarEstado,
}
