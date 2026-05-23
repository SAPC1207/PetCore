const express = require('express')
const { body } = require('express-validator')
const {
  getPedidos,
  getPedidoById,
  createPedido,
  updatePedido,
  confirmarPedido,
  cancelarPedido,
  actualizarEstado,
} = require('../controllers/pedidosController')
const auth     = require('../middleware/auth')
const roles    = require('../middleware/roles')
const validate = require('../utils/validators')

const router = express.Router()

// Todas las rutas requieren autenticación
router.use(auth)

// ── GET /api/pedidos — admin y empleado ven todos, cliente ve los suyos ───────
// Query params opcionales: ?estado=confirmado
router.get('/', roles('admin', 'empleado', 'cliente'), getPedidos)

// ── GET /api/pedidos/:id ──────────────────────────────────────────────────────
router.get('/:id', roles('admin', 'empleado', 'cliente'), getPedidoById)

// ── POST /api/pedidos — solo cliente ─────────────────────────────────────────
router.post('/',
  roles('cliente'),
  [
    body('items')
      .isArray({ min: 1 }).withMessage('El pedido debe tener al menos un producto'),
    body('items.*.producto_id')
      .isInt({ min: 1 }).withMessage('producto_id debe ser un entero válido'),
    body('items.*.cantidad')
      .isInt({ min: 1 }).withMessage('La cantidad debe ser al menos 1'),
    body('direccion_id')
      .optional().isInt().withMessage('direccion_id debe ser un entero'),
  ],
  validate,
  createPedido
)

// ── PUT /api/pedidos/:id — cliente edita dentro de los 15 min ─────────────────
router.put('/:id',
  roles('cliente'),
  [
    body('notas')
      .optional().isString().withMessage('Las notas deben ser texto'),
    body('direccion_id')
      .optional().isInt().withMessage('direccion_id debe ser un entero'),
  ],
  validate,
  updatePedido
)

// ── PATCH /api/pedidos/:id/confirmar — solo cliente ───────────────────────────
router.patch('/:id/confirmar', roles('cliente'), confirmarPedido)

// ── PATCH /api/pedidos/:id/cancelar — cliente, empleado o admin ───────────────
router.patch('/:id/cancelar', roles('cliente', 'empleado', 'admin'), cancelarPedido)

// ── PATCH /api/pedidos/:id/estado — empleado o admin ─────────────────────────
router.patch('/:id/estado',
  roles('empleado', 'admin'),
  [
    body('estado')
      .isIn(['confirmado', 'en_proceso', 'entregado', 'cancelado'])
      .withMessage('Estado inválido. Use: confirmado, en_proceso, entregado o cancelado'),
  ],
  validate,
  actualizarEstado
)

module.exports = router
