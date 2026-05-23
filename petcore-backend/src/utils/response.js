// ── Formato estándar de respuestas JSON ───────────────────────────────────────

const success = (res, data = null, message = 'OK', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  })
}

const created = (res, data = null, message = 'Recurso creado correctamente.') => {
  return success(res, data, message, 201)
}

const error = (res, message = 'Error interno del servidor.', statusCode = 500) => {
  return res.status(statusCode).json({
    success: false,
    message,
    data: null,
  })
}

const notFound = (res, message = 'Recurso no encontrado.') => {
  return error(res, message, 404)
}

const forbidden = (res, message = 'Acceso denegado.') => {
  return error(res, message, 403)
}

const unauthorized = (res, message = 'No autenticado.') => {
  return error(res, message, 401)
}

const badRequest = (res, message = 'Solicitud inválida.') => {
  return error(res, message, 400)
}

module.exports = { success, created, error, notFound, forbidden, unauthorized, badRequest }
