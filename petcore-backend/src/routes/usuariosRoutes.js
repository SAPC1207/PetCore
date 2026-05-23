const express  = require('express')
const { body } = require('express-validator')
const {
  getUsuarios, getUsuarioById,
  createUsuario, updateUsuario, deleteUsuario,
} = require('../controllers/usuariosController')
const auth     = require('../middleware/auth')
const roles    = require('../middleware/roles')
const validate = require('../utils/validators')

const router = express.Router()

router.use(auth)

// GET /api/usuarios
router.get('/', roles('admin'), getUsuarios)

// GET /api/usuarios/:id
router.get('/:id', roles('admin','empleado','cliente'), getUsuarioById)

// POST /api/usuarios
router.post('/',
  roles('admin'),
  [
    body('nombre')  .trim().notEmpty().withMessage('El nombre es requerido'),
    body('apellido').trim().notEmpty().withMessage('El apellido es requerido'),
    body('email')   .trim().isEmail() .withMessage('Correo inválido'),
    body('password').isLength({ min: 6 }).withMessage('Mínimo 6 caracteres'),
    body('rol')     .optional().isIn(['cliente','empleado','admin']).withMessage('Rol inválido'),
  ],
  validate,
  createUsuario
)

// PUT /api/usuarios/:id
router.put('/:id',
  roles('admin','empleado','cliente'),
  [
    body('nombre')  .optional().trim().notEmpty().withMessage('El nombre no puede estar vacío'),
    body('apellido').optional().trim().notEmpty().withMessage('El apellido no puede estar vacío'),
    body('email')   .optional().trim().isEmail() .withMessage('Correo inválido'),
    body('password').optional().isLength({ min: 6 }).withMessage('Mínimo 6 caracteres'),
    body('rol')     .optional().isIn(['cliente','empleado','admin']).withMessage('Rol inválido'),
  ],
  validate,
  updateUsuario
)

// DELETE /api/usuarios/:id
router.delete('/:id', roles('admin'), deleteUsuario)

module.exports = router
