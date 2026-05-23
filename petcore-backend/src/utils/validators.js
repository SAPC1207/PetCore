const { validationResult } = require('express-validator')

// Middleware que recoge los errores de express-validator
// y los devuelve en formato estándar antes de llamar al controlador
const validate = (req, res, next) => {
  const errors = validationResult(req)

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Error de validación.',
      errors: errors.array().map(e => ({
        campo:   e.path,
        mensaje: e.msg,
      })),
    })
  }

  next()
}

module.exports = validate
