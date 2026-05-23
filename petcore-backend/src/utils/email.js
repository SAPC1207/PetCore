const nodemailer = require('nodemailer')
require('dotenv').config()

const transporter = nodemailer.createTransport({
  host:   process.env.EMAIL_HOST,
  port:   parseInt(process.env.EMAIL_PORT),
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
})

// ── Verificar conexión al iniciar ─────────────────────────────────────────────
transporter.verify((err) => {
  if (err) console.error('❌ Error configurando email:', err.message)
  else     console.log('✅ Servicio de email configurado correctamente')
})

// ── Enviar correo de verificación de cuenta ───────────────────────────────────
const enviarVerificacion = async (email, nombre, token) => {
  const url = `${process.env.FRONTEND_URL}/verificar-email?token=${token}`

  await transporter.sendMail({
    from:    process.env.EMAIL_FROM,
    to:      email,
    subject: '🐾 PetCore — Verifica tu cuenta',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 32px; background: #FAF7F2; border-radius: 12px;">
        <div style="text-align: center; margin-bottom: 24px;">
          <h1 style="color: #2D6A4F; font-size: 2rem; margin: 0;">🐾 PetCore</h1>
          <p style="color: #5A7A66; font-size: 13px; text-transform: uppercase; letter-spacing: 2px;">Sistema de pedidos para mascotas</p>
        </div>
        <h2 style="color: #1C2B22;">Hola, ${nombre} 👋</h2>
        <p style="color: #5A7A66; line-height: 1.7;">
          Gracias por registrarte en PetCore. Para activar tu cuenta y comenzar a hacer pedidos,
          haz clic en el siguiente botón:
        </p>
        <div style="text-align: center; margin: 32px 0;">
          <a href="${url}"
             style="background: #2D6A4F; color: white; padding: 14px 32px; border-radius: 8px;
                    text-decoration: none; font-weight: 600; font-size: 15px;">
            Verificar mi cuenta
          </a>
        </div>
        <p style="color: #5A7A66; font-size: 13px;">
          Este enlace expira en <strong>24 horas</strong>. Si no creaste esta cuenta, ignora este correo.
        </p>
        <hr style="border: none; border-top: 1px solid #C8DDD0; margin: 24px 0;" />
        <p style="color: #5A7A66; font-size: 11px; text-align: center;">
          © 2025 PetCore · Bucaramanga, Colombia
        </p>
      </div>
    `,
  })
}

// ── Enviar correo de recuperación de contraseña ───────────────────────────────
const enviarRecuperacion = async (email, nombre, token) => {
  const url = `${process.env.FRONTEND_URL}/recuperar-password?token=${token}`

  await transporter.sendMail({
    from:    process.env.EMAIL_FROM,
    to:      email,
    subject: '🐾 PetCore — Recupera tu contraseña',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 32px; background: #FAF7F2; border-radius: 12px;">
        <div style="text-align: center; margin-bottom: 24px;">
          <h1 style="color: #2D6A4F; font-size: 2rem; margin: 0;">🐾 PetCore</h1>
          <p style="color: #5A7A66; font-size: 13px; text-transform: uppercase; letter-spacing: 2px;">Sistema de pedidos para mascotas</p>
        </div>
        <h2 style="color: #1C2B22;">Hola, ${nombre} 👋</h2>
        <p style="color: #5A7A66; line-height: 1.7;">
          Recibimos una solicitud para restablecer la contraseña de tu cuenta en PetCore.
          Haz clic en el siguiente botón para crear una nueva contraseña:
        </p>
        <div style="text-align: center; margin: 32px 0;">
          <a href="${url}"
             style="background: #E76F51; color: white; padding: 14px 32px; border-radius: 8px;
                    text-decoration: none; font-weight: 600; font-size: 15px;">
            Restablecer contraseña
          </a>
        </div>
        <p style="color: #5A7A66; font-size: 13px;">
          Este enlace expira en <strong>1 hora</strong>. Si no solicitaste esto, ignora este correo — tu contraseña no cambiará.
        </p>
        <hr style="border: none; border-top: 1px solid #C8DDD0; margin: 24px 0;" />
        <p style="color: #5A7A66; font-size: 11px; text-align: center;">
          © 2025 PetCore · Bucaramanga, Colombia
        </p>
      </div>
    `,
  })
}

module.exports = { enviarVerificacion, enviarRecuperacion }
