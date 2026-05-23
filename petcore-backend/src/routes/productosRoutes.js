const express = require('express')
const { body } = require('express-validator')
const {
  getProductos,
  getProductoById,
  createProducto,
  updateProducto,
  deleteProducto,
  updateStock,
} = require('../controllers/productosController')
const auth     = require('../middleware/auth')
const roles    = require('../middleware/roles')
const validate = require('../utils/validators')

const router = express.Router()

// ── GET /api/productos — público ──────────────────────────────────────────────
// Query params opcionales: ?cat=Alimento&q=royal&orden=precio-asc
router.get('/', getProductos)

// ── GET /api/productos/:id — público ─────────────────────────────────────────
router.get('/:id', getProductoById)

// ── POST /api/productos — solo admin ─────────────────────────────────────────
router.post('/',
  auth, roles('admin'),
  [
    body('nombre')      .trim().notEmpty().withMessage('El nombre es requerido'),
    body('precio')      .isFloat({ min: 0 }).withMessage('El precio debe ser un número positivo'),
    body('stock_total') .optional().isInt({ min: 0 }).withMessage('El stock debe ser un entero >= 0'),
    body('categoria_id').optional().isInt().withMessage('categoria_id debe ser un entero'),
  ],
  validate,
  createProducto
)

// ── PUT /api/productos/:id — solo admin ───────────────────────────────────────
router.put('/:id',
  auth, roles('admin'),
  [
    body('precio')      .optional().isFloat({ min: 0 }).withMessage('El precio debe ser un número positivo'),
    body('stock_total') .optional().isInt({ min: 0 }).withMessage('El stock debe ser un entero >= 0'),
    body('categoria_id').optional().isInt().withMessage('categoria_id debe ser un entero'),
  ],
  validate,
  updateProducto
)

// ── DELETE /api/productos/:id — solo admin ────────────────────────────────────
router.delete('/:id', auth, roles('admin'), deleteProducto)

// ── PATCH /api/productos/:id/stock — admin o empleado ────────────────────────
router.patch('/:id/stock',
  auth, roles('admin', 'empleado'),
  [
    body('cantidad').isInt().withMessage('La cantidad debe ser un entero'),
    body('tipo')    .optional().isIn(['ingreso','ajuste'])
                    .withMessage('Tipo inválido. Use: ingreso o ajuste'),
  ],
  validate,
  updateStock
)

module.exports = router
