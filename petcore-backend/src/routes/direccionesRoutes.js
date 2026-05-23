const express = require('express')
const { body } = require('express-validator')
const {
  getDirecciones,
  getDireccionById,
  createDireccion,
  updateDireccion,
  deleteDireccion,
  setPrincipal,
} = require('../controllers/direccionesController')
const auth     = require('../middleware/auth')
const validate = require('../utils/validators')

const router = express.Router()

// Todas las rutas requieren autenticación
router.use(auth)

// ── GET /api/direcciones — direcciones del usuario autenticado ────────────────
router.get('/', getDirecciones)

// ── GET /api/direcciones/:id ──────────────────────────────────────────────────
router.get('/:id', getDireccionById)

// ── POST /api/direcciones ─────────────────────────────────────────────────────
router.post('/',
  [
    body('nombre_referencia')
      .trim().notEmpty().withMessage('El nombre de referencia es requerido'),
    body('calle')
      .trim().notEmpty().withMessage('La dirección completa es requerida'),
    body('ciudad')
      .trim().notEmpty().withMessage('La ciudad es requerida'),
    body('es_principal')
      .optional().isBoolean().withMessage('es_principal debe ser true o false'),
  ],
  validate,
  createDireccion
)

// ── PUT /api/direcciones/:id ──────────────────────────────────────────────────
router.put('/:id',
  [
    body('nombre_referencia')
      .optional().trim().notEmpty().withMessage('El nombre no puede estar vacío'),
    body('calle')
      .optional().trim().notEmpty().withMessage('La dirección no puede estar vacía'),
    body('ciudad')
      .optional().trim().notEmpty().withMessage('La ciudad no puede estar vacía'),
    body('es_principal')
      .optional().isBoolean().withMessage('es_principal debe ser true o false'),
  ],
  validate,
  updateDireccion
)

// ── DELETE /api/direcciones/:id ───────────────────────────────────────────────
router.delete('/:id', deleteDireccion)

// ── PATCH /api/direcciones/:id/principal ──────────────────────────────────────
router.patch('/:id/principal', setPrincipal)

module.exports = router
