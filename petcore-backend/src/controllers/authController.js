const bcrypt  = require('bcryptjs')
const jwt     = require('jsonwebtoken')
const crypto  = require('crypto')
const pool    = require('../config/db')
const { enviarVerificacion, enviarRecuperacion } = require('../utils/email')
require('dotenv').config()

const generarToken = (usuario) => {
  return jwt.sign(
    { id: usuario.id, email: usuario.email, rol: usuario.rol },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
  )
}

// ── POST /api/auth/register ───────────────────────────────────────────────────
const register = async (req, res) => {
  try {
    const { nombre, apellido, email, password } = req.body

    // Verificar correo duplicado
    const { rows: existe } = await pool.query(
      'SELECT id FROM usuarios WHERE email = $1', [email]
    )
    if (existe.length) {
      return res.status(400).json({ success: false, message: 'El correo ya está registrado.' })
    }

    // Hashear contraseña
    const salt         = await bcrypt.genSalt(10)
    const passwordHash = await bcrypt.hash(password, salt)

    // Generar token de verificación (expira en 24h)
    const tokenVerificacion = crypto.randomBytes(32).toString('hex')
    const expira            = new Date(Date.now() + 24 * 60 * 60 * 1000)

    // Insertar usuario inactivo hasta verificar email
    const { rows } = await pool.query(
      `INSERT INTO usuarios
         (nombre, apellido, email, password, rol, activo, email_verificado,
          token_verificacion, token_expira_en)
       VALUES ($1,$2,$3,$4,'cliente', FALSE, FALSE, $5, $6)
       RETURNING id, nombre, apellido, email, rol`,
      [nombre, apellido, email, passwordHash, tokenVerificacion, expira]
    )

    const usuario = rows[0]

    // Enviar correo de verificación
    await enviarVerificacion(email, nombre, tokenVerificacion)

    res.status(201).json({
      success: true,
      message: `Cuenta creada. Revisa tu correo ${email} para verificar tu cuenta antes de iniciar sesión.`,
    })
  } catch (err) {
    console.error('Error en register:', err.message)
    res.status(500).json({ success: false, message: 'Error interno del servidor.' })
  }
}

// ── GET /api/auth/verificar-email?token=xxx ───────────────────────────────────
const verificarEmail = async (req, res) => {
  try {
    const { token } = req.query

    if (!token) {
      return res.status(400).json({ success: false, message: 'Token no proporcionado.' })
    }

    const { rows } = await pool.query(
      `SELECT id, nombre, token_expira_en
       FROM usuarios
       WHERE token_verificacion = $1 AND email_verificado = FALSE`,
      [token]
    )

    if (!rows.length) {
      return res.status(400).json({
        success: false,
        message: 'Token inválido o la cuenta ya fue verificada.',
      })
    }

    if (new Date() > new Date(rows[0].token_expira_en)) {
      return res.status(400).json({
        success: false,
        message: 'El enlace de verificación ha expirado. Regístrate nuevamente.',
      })
    }

    // Activar cuenta
    await pool.query(
      `UPDATE usuarios
       SET activo = TRUE, email_verificado = TRUE,
           token_verificacion = NULL, token_expira_en = NULL
       WHERE id = $1`,
      [rows[0].id]
    )

    res.json({
      success: true,
      message: '¡Cuenta verificada correctamente! Ya puedes iniciar sesión.',
    })
  } catch (err) {
    console.error('Error en verificarEmail:', err.message)
    res.status(500).json({ success: false, message: 'Error interno del servidor.' })
  }
}

// ── POST /api/auth/login ──────────────────────────────────────────────────────
const login = async (req, res) => {
  try {
    const { email, password, rol } = req.body

    const { rows } = await pool.query(
      `SELECT id, nombre, apellido, email, password, rol, activo, email_verificado
       FROM usuarios WHERE email = $1`,
      [email]
    )

    if (!rows.length) {
      return res.status(401).json({ success: false, message: 'Credenciales incorrectas.' })
    }

    const usuario = rows[0]

    if (!usuario.activo) {
      return res.status(401).json({
        success: false,
        message: 'Usuario inactivo. Contacta al administrador.',
      })
    }

    // Verificar si el email fue verificado
    if (!usuario.email_verificado) {
      return res.status(401).json({
        success: false,
        message: 'Debes verificar tu correo electrónico antes de iniciar sesión. Revisa tu bandeja de entrada.',
      })
    }

    const passwordValida = await bcrypt.compare(password, usuario.password)
    if (!passwordValida) {
      return res.status(401).json({ success: false, message: 'Credenciales incorrectas.' })
    }

    if (rol && usuario.rol !== rol) {
      return res.status(401).json({
        success: false,
        message: 'El rol seleccionado no coincide con tu cuenta.',
      })
    }

    const token = generarToken(usuario)
    delete usuario.password
    delete usuario.email_verificado

    res.json({
      success: true,
      message: 'Inicio de sesión exitoso.',
      data: { usuario, token },
    })
  } catch (err) {
    console.error('Error en login:', err.message)
    res.status(500).json({ success: false, message: 'Error interno del servidor.' })
  }
}

// ── GET /api/auth/me ──────────────────────────────────────────────────────────
const me = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, nombre, apellido, email, rol, activo, creado_en
       FROM usuarios WHERE id = $1`,
      [req.usuario.id]
    )
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Usuario no encontrado.' })
    }
    res.json({ success: true, data: rows[0] })
  } catch (err) {
    console.error('Error en me:', err.message)
    res.status(500).json({ success: false, message: 'Error interno del servidor.' })
  }
}

// ── POST /api/auth/solicitar-recuperacion ─────────────────────────────────────
const solicitarRecuperacion = async (req, res) => {
  try {
    const { email } = req.body

    const { rows } = await pool.query(
      'SELECT id, nombre FROM usuarios WHERE email = $1 AND activo = TRUE',
      [email]
    )

    // Siempre responder igual para no revelar si el correo existe
    if (!rows.length) {
      return res.json({
        success: true,
        message: 'Si el correo existe, recibirás un enlace para restablecer tu contraseña.',
      })
    }

    const usuario = rows[0]

    // Generar token de recuperación (expira en 1h)
    const tokenRecuperacion = crypto.randomBytes(32).toString('hex')
    const expira            = new Date(Date.now() + 60 * 60 * 1000)

    await pool.query(
      `UPDATE usuarios
       SET token_recuperacion = $1, token_expira_en = $2
       WHERE id = $3`,
      [tokenRecuperacion, expira, usuario.id]
    )

    await enviarRecuperacion(email, usuario.nombre, tokenRecuperacion)

    res.json({
      success: true,
      message: 'Si el correo existe, recibirás un enlace para restablecer tu contraseña.',
    })
  } catch (err) {
    console.error('Error en solicitarRecuperacion:', err.message)
    res.status(500).json({ success: false, message: 'Error interno del servidor.' })
  }
}

// ── POST /api/auth/restablecer-password ──────────────────────────────────────
const restablecerPassword = async (req, res) => {
  try {
    const { token, password } = req.body

    if (!token || !password) {
      return res.status(400).json({ success: false, message: 'Token y contraseña son requeridos.' })
    }

    const { rows } = await pool.query(
      `SELECT id, token_expira_en
       FROM usuarios
       WHERE token_recuperacion = $1`,
      [token]
    )

    if (!rows.length) {
      return res.status(400).json({ success: false, message: 'Token inválido.' })
    }

    if (new Date() > new Date(rows[0].token_expira_en)) {
      return res.status(400).json({
        success: false,
        message: 'El enlace ha expirado. Solicita uno nuevo.',
      })
    }

    const salt         = await bcrypt.genSalt(10)
    const passwordHash = await bcrypt.hash(password, salt)

    await pool.query(
      `UPDATE usuarios
       SET password = $1, token_recuperacion = NULL, token_expira_en = NULL
       WHERE id = $2`,
      [passwordHash, rows[0].id]
    )

    res.json({ success: true, message: 'Contraseña restablecida correctamente. Ya puedes iniciar sesión.' })
  } catch (err) {
    console.error('Error en restablecerPassword:', err.message)
    res.status(500).json({ success: false, message: 'Error interno del servidor.' })
  }
}

module.exports = { register, verificarEmail, login, me, solicitarRecuperacion, restablecerPassword }
