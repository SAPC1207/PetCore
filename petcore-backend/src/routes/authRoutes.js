const express  = require('express')
const { body } = require('express-validator')
const {
  register,
  verificarEmail,
  login,
  me,
  solicitarRecuperacion,
  restablecerPassword,
} = require('../controllers/authController')
const auth     = require('../middleware/auth')
const validate = require('../utils/validators')

const router = express.Router()

// ── POST /api/auth/register ───────────────────────────────────────────────────
router.post('/register',
  [
    body('nombre')  .trim().notEmpty().withMessage('El nombre es requerido'),
    body('apellido').trim().notEmpty().withMessage('El apellido es requerido'),
    body('email')   .trim().isEmail() .withMessage('Ingresa un correo válido'),
    body('password').isLength({ min: 6 }).withMessage('Mínimo 6 caracteres'),
  ],
  validate,
  register
)

// ── GET /api/auth/verificar-email?token=xxx ───────────────────────────────────
router.get('/verificar-email', verificarEmail)

// ── POST /api/auth/login ──────────────────────────────────────────────────────
router.post('/login',
  [
    body('email')   .trim().isEmail() .withMessage('Ingresa un correo válido'),
    body('password').notEmpty().withMessage('La contraseña es requerida'),
  ],
  validate,
  login
)

// ── GET /api/auth/me ──────────────────────────────────────────────────────────
router.get('/me', auth, me)

// ── POST /api/auth/solicitar-recuperacion ─────────────────────────────────────
router.post('/solicitar-recuperacion',
  [
    body('email').trim().isEmail().withMessage('Ingresa un correo válido'),
  ],
  validate,
  solicitarRecuperacion
)

// ── POST /api/auth/restablecer-password ──────────────────────────────────────
router.post('/restablecer-password',
  [
    body('token')   .notEmpty().withMessage('Token requerido'),
    body('password').isLength({ min: 6 }).withMessage('Mínimo 6 caracteres'),
  ],
  validate,
  restablecerPassword
)

module.exports = router
