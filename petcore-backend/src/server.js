const express = require('express')
const cors    = require('cors')
require('dotenv').config()

const authRoutes        = require('./routes/authRoutes')
const usuariosRoutes    = require('./routes/usuariosRoutes')
const productosRoutes   = require('./routes/productosRoutes')
const pedidosRoutes     = require('./routes/pedidosRoutes')
const direccionesRoutes = require('./routes/direccionesRoutes')
const reportesRoutes = require('./routes/reportesRoutes')

const app  = express()
const PORT = process.env.PORT || 4000

app.use(cors({
  origin:      process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.use('/api/auth',        authRoutes)
app.use('/api/usuarios',    usuariosRoutes)
app.use('/api/productos',   productosRoutes)
app.use('/api/pedidos',     pedidosRoutes)
app.use('/api/direcciones', direccionesRoutes)
app.use('/api/reportes', reportesRoutes)
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: '🐾 PetCore API funcionando', timestamp: new Date() })
})

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Ruta no encontrada' })
})

app.use((err, req, res, next) => {
  console.error('Error:', err.message)
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Error interno del servidor',
  })
})

app.listen(PORT, () => {
  console.log(`🚀 PetCore API corriendo en http://localhost:${PORT}`)
  console.log(`📋 Entorno: ${process.env.NODE_ENV || 'development'}`)
})
