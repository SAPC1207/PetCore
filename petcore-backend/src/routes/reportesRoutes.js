const express = require('express')
const { getDashboard, getMetricas } = require('../controllers/reportesController')
const auth  = require('../middleware/auth')
const roles = require('../middleware/roles')

const router = express.Router()

router.use(auth)

// GET /api/reportes/dashboard
router.get('/dashboard', roles('admin', 'empleado'), getDashboard)

// GET /api/reportes/metricas
router.get('/metricas', roles('admin'), getMetricas)

module.exports = router