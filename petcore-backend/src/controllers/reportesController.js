const pool = require('../config/db')

// ── GET /api/reportes/dashboard ───────────────────────────────────────────────
const getDashboard = async (req, res) => {
  try {
    // Ventas de la semana (últimos 7 días)
    const { rows: ventasSemana } = await pool.query(`
      SELECT
        TO_CHAR(DATE_TRUNC('day', creado_en), 'Dy') AS dia,
        COUNT(*)                                     AS pedidos,
        COALESCE(SUM(total), 0)                      AS monto
      FROM pedidos
      WHERE creado_en >= NOW() - INTERVAL '7 days'
        AND estado IN ('confirmado','en_proceso','entregado')
      GROUP BY DATE_TRUNC('day', creado_en), TO_CHAR(DATE_TRUNC('day', creado_en), 'Dy')
      ORDER BY DATE_TRUNC('day', creado_en)
    `)

    // KPIs generales
    const { rows: kpis } = await pool.query(`
      SELECT
        COUNT(*) FILTER (WHERE estado IN ('confirmado','en_proceso','entregado'))          AS pedidos_semana,
        COALESCE(SUM(total) FILTER (WHERE estado IN ('confirmado','en_proceso','entregado')), 0) AS ventas_semana,
        COUNT(*) FILTER (WHERE estado = 'preliminar')                                      AS pedidos_pendientes
      FROM pedidos
      WHERE creado_en >= NOW() - INTERVAL '7 days'
    `)

    // Usuarios activos
    const { rows: usuarios } = await pool.query(`
      SELECT COUNT(*) AS total FROM usuarios WHERE activo = TRUE
    `)

    // Productos con stock bajo
    const { rows: stockBajo } = await pool.query(`
      SELECT id, nombre, emoji, stock_total
      FROM productos
      WHERE activo = TRUE AND stock_total <= 5
      ORDER BY stock_total ASC
    `)

    // Últimos 5 pedidos
    const { rows: ultimosPedidos } = await pool.query(`
      SELECT p.id, p.estado, p.total, p.creado_en,
             u.nombre || ' ' || u.apellido AS cliente
      FROM pedidos p
      JOIN usuarios u ON p.usuario_id = u.id
      ORDER BY p.creado_en DESC
      LIMIT 5
    `)

    res.json({
      success: true,
      data: {
        kpis: {
          pedidos_semana:    parseInt(kpis[0].pedidos_semana),
          ventas_semana:     parseFloat(kpis[0].ventas_semana),
          pedidos_pendientes:parseInt(kpis[0].pedidos_pendientes),
          usuarios_activos:  parseInt(usuarios[0].total),
          stock_bajo:        stockBajo.length,
        },
        ventas_semana:  ventasSemana.map(v => ({
          dia:     v.dia,
          pedidos: parseInt(v.pedidos),
          monto:   parseFloat(v.monto),
        })),
        stock_bajo:     stockBajo,
        ultimos_pedidos:ultimosPedidos.map(p => ({
          ...p,
          total: parseFloat(p.total),
        })),
      },
    })
  } catch (err) {
    console.error('Error en getDashboard:', err.message)
    res.status(500).json({ success: false, message: 'Error interno del servidor.' })
  }
}

// ── GET /api/reportes/metricas ────────────────────────────────────────────────
const getMetricas = async (req, res) => {
  try {
    // Ventas por mes (últimos 4 meses)
    const { rows: ventasMes } = await pool.query(`
      SELECT
        TO_CHAR(DATE_TRUNC('month', creado_en), 'Mon') AS mes,
        COUNT(*)                                        AS pedidos,
        COALESCE(SUM(total), 0)                         AS monto
      FROM pedidos
      WHERE creado_en >= NOW() - INTERVAL '4 months'
        AND estado IN ('confirmado','en_proceso','entregado')
      GROUP BY DATE_TRUNC('month', creado_en), TO_CHAR(DATE_TRUNC('month', creado_en), 'Mon')
      ORDER BY DATE_TRUNC('month', creado_en)
    `)

    // Ventas por categoría
    const { rows: ventasCat } = await pool.query(`
      SELECT
        c.nombre                   AS categoria,
        COUNT(ip.id)               AS ventas,
        COALESCE(SUM(ip.cantidad * ip.precio_unitario), 0) AS monto
      FROM items_pedido ip
      JOIN productos pr ON ip.producto_id = pr.id
      JOIN categorias c ON pr.categoria_id = c.id
      JOIN pedidos p    ON ip.pedido_id    = p.id
      WHERE p.estado IN ('confirmado','en_proceso','entregado')
      GROUP BY c.nombre
      ORDER BY monto DESC
    `)

    // Top 5 productos más vendidos
    const { rows: topProductos } = await pool.query(`
      SELECT
        pr.nombre,
        pr.emoji,
        c.nombre                   AS categoria,
        SUM(ip.cantidad)           AS ventas,
        SUM(ip.cantidad * ip.precio_unitario) AS ingresos
      FROM items_pedido ip
      JOIN productos  pr ON ip.producto_id  = pr.id
      JOIN categorias c  ON pr.categoria_id = c.id
      JOIN pedidos    p  ON ip.pedido_id    = p.id
      WHERE p.estado IN ('confirmado','en_proceso','entregado')
      GROUP BY pr.id, pr.nombre, pr.emoji, c.nombre
      ORDER BY ventas DESC
      LIMIT 5
    `)

    // Top 4 clientes
    const { rows: topClientes } = await pool.query(`
      SELECT
        u.nombre || ' ' || u.apellido AS nombre,
        COUNT(p.id)                   AS pedidos,
        COALESCE(SUM(p.total), 0)     AS total
      FROM pedidos p
      JOIN usuarios u ON p.usuario_id = u.id
      WHERE p.estado IN ('confirmado','en_proceso','entregado')
        AND u.rol = 'cliente'
      GROUP BY u.id, u.nombre, u.apellido
      ORDER BY total DESC
      LIMIT 4
    `)

    // KPIs generales
    const { rows: kpis } = await pool.query(`
      SELECT
        COUNT(*)                                                        AS total_pedidos,
        COALESCE(SUM(total) FILTER (WHERE estado IN ('confirmado','en_proceso','entregado')), 0) AS total_ingresos,
        COUNT(DISTINCT usuario_id) FILTER (WHERE estado IN ('confirmado','en_proceso','entregado')) AS clientes_activos
      FROM pedidos
    `)

    const totalIngresos = parseFloat(kpis[0].total_ingresos)
    const totalPedidos  = parseInt(kpis[0].total_pedidos)
    const ticketProm    = totalPedidos > 0 ? Math.round(totalIngresos / totalPedidos) : 0

    // Calcular porcentajes por categoría
    const totalMontoCat = ventasCat.reduce((s, c) => s + parseFloat(c.monto), 0)
    const catConPct     = ventasCat.map(c => ({
      categoria: c.categoria,
      ventas:    parseInt(c.ventas),
      monto:     parseFloat(c.monto),
      pct:       totalMontoCat > 0 ? Math.round((parseFloat(c.monto) / totalMontoCat) * 100) : 0,
    }))

    res.json({
      success: true,
      data: {
        kpis: {
          total_ingresos:  totalIngresos,
          total_pedidos:   totalPedidos,
          ticket_promedio: ticketProm,
          clientes_activos:parseInt(kpis[0].clientes_activos),
        },
        ventas_mes:    ventasMes.map(v => ({
          mes:     v.mes,
          pedidos: parseInt(v.pedidos),
          monto:   parseFloat(v.monto),
        })),
        ventas_cat:    catConPct,
        top_productos: topProductos.map(p => ({
          ...p,
          ventas:   parseInt(p.ventas),
          ingresos: parseFloat(p.ingresos),
        })),
        top_clientes:  topClientes.map(c => ({
          ...c,
          pedidos: parseInt(c.pedidos),
          total:   parseFloat(c.total),
        })),
      },
    })
  } catch (err) {
    console.error('Error en getMetricas:', err.message)
    res.status(500).json({ success: false, message: 'Error interno del servidor.' })
  }
}

module.exports = { getDashboard, getMetricas }