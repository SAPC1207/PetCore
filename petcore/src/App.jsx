import { useState, useEffect, useCallback } from 'react'

// ── Componentes compartidos ───────────────────────────────────────────────────
import LoginPage             from './components/LoginPage.jsx'
import Navbar                from './components/Navbar.jsx'
import Toast                 from './components/Toast.jsx'
import useToast              from './useToast.js'

// ── Páginas especiales (sin login) ────────────────────────────────────────────
import VerificarEmailPage    from './components/VerificarEmailPage.jsx'
import RecuperarPasswordPage from './components/RecuperarPasswordPage.jsx'

// ── Páginas comunes ───────────────────────────────────────────────────────────
import HomePage              from './components/HomePage.jsx'
import ContactoPage          from './components/ContactoPage.jsx'

// ── Páginas Cliente ───────────────────────────────────────────────────────────
import CatalogoPage          from './components/CatalogoPage.jsx'
import CrearPedidoPage       from './components/CrearPedidoPage.jsx'
import MisPedidosPage        from './components/MisPedidosPage.jsx'
import ConfiguracionPage     from './components/ConfiguracionPage.jsx'

// ── Páginas Empleado ──────────────────────────────────────────────────────────
import EmpleadoPedidosPage    from './components/empleado/EmpleadoPedidosPage.jsx'
import EmpleadoInventarioPage from './components/empleado/EmpleadoInventarioPage.jsx'

// ── Páginas Admin ─────────────────────────────────────────────────────────────
import AdminDashboardPage  from './components/admin/AdminDashboardPage.jsx'
import AdminUsuariosPage   from './components/admin/AdminUsuariosPage.jsx'
import AdminProductosPage  from './components/admin/AdminProductosPage.jsx'
import AdminPedidosPage    from './components/admin/AdminPedidosPage.jsx'
import AdminReportesPage   from './components/admin/AdminReportesPage.jsx'

// ─────────────────────────────────────────────────────────────────────────────
const TIMER_TOTAL = 15 * 60

function loadCart() {
  try { return JSON.parse(localStorage.getItem('petcore_cart') || '[]') }
  catch { return [] }
}
function saveCart(cart) {
  localStorage.setItem('petcore_cart', JSON.stringify(cart))
}

// ─────────────────────────────────────────────────────────────────────────────
export default function App() {

  // ── Detectar rutas especiales antes de cualquier estado ───────────────────
const path = window.location.pathname
const search = window.location.search

if (path.includes('verificar-email') || search.includes('verificar-email')) {
  return <VerificarEmailPage />
}

if (path.includes('recuperar-password') || search.includes('recuperar-password')) {
  return <RecuperarPasswordPage />
}

  // ── Estado global ─────────────────────────────────────────────────────────
  const [user,            setUser]           = useState(null)
  const [activePage,      setActivePage]     = useState('Inicio')
  const [cart,            setCartState]      = useState(loadCart)
  const [confirmedOrders, setConfirmedOrders]= useState([])
  const [timerStarted,    setTimerStarted]   = useState(false)
  const [timerSeconds,    setTimerSeconds]   = useState(TIMER_TOTAL)
  const [orderLocked,     setOrderLocked]    = useState(false)
  const { toasts, showToast } = useToast()

  const setCart = useCallback((updater) => {
    setCartState(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      saveCart(next)
      return next
    })
  }, [])

  // ── Timer de edición (15 min) ─────────────────────────────────────────────
  useEffect(() => {
    if (!timerStarted || orderLocked) return
    if (timerSeconds <= 0) {
      setOrderLocked(true)
      showToast('⏰ Tiempo agotado. El pedido quedó registrado automáticamente.', 'warn')
      return
    }
    const t = setInterval(() => setTimerSeconds(s => s - 1), 1000)
    return () => clearInterval(t)
  }, [timerStarted, timerSeconds, orderLocked])

  // ── Auth ──────────────────────────────────────────────────────────────────
  const handleLogin = (u) => {
    setUser(u)
    setActivePage('Inicio')
    showToast(`Bienvenido, ${u.name.split(' ')[0]} 🐾`, 'ok')
  }

  const handleLogout = () => {
    localStorage.removeItem('petcore_token')
    setUser(null)
    setCart([])
    setConfirmedOrders([])
    setTimerStarted(false)
    setTimerSeconds(TIMER_TOTAL)
    setOrderLocked(false)
    setActivePage('Inicio')
  }

  // ── Carrito ───────────────────────────────────────────────────────────────
  const addToCart = useCallback((product) => {
    if (orderLocked) { showToast('El pedido está bloqueado', 'err'); return }
    setCart(prev => {
      if (prev.find(x => x.id === product.id)) return prev
      return [...prev, { ...product, qty: 1 }]
    })
    showToast(`${product.emoji} ${product.name} agregado`, 'ok')
    if (!timerStarted) {
      setTimerStarted(true)
      setTimerSeconds(TIMER_TOTAL)
      setOrderLocked(false)
    }
  }, [orderLocked, timerStarted, setCart])

  const addToCartWithQty = useCallback((product, qty) => {
    if (orderLocked) { showToast('El pedido está bloqueado', 'err'); return }
    setCart(prev => {
      const exists = prev.find(x => x.id === product.id)
      if (exists) {
        return prev.map(x =>
          x.id === product.id
            ? { ...x, qty: Math.min(product.stock, x.qty + qty) }
            : x
        )
      }
      return [...prev, { ...product, qty: Math.min(product.stock, qty) }]
    })
    showToast(`${product.emoji} ${product.name} ×${qty} agregado`, 'ok')
    if (!timerStarted) {
      setTimerStarted(true)
      setTimerSeconds(TIMER_TOTAL)
      setOrderLocked(false)
    }
  }, [orderLocked, timerStarted, setCart])

  const changeQty = useCallback((id, newQty) => {
    if (orderLocked) return
    if (newQty <= 0) {
      setCart(prev => prev.filter(x => x.id !== id))
      showToast('Producto eliminado del carrito', 'warn')
      return
    }
    setCart(prev => prev.map(x =>
      x.id !== id ? x : { ...x, qty: Math.min(x.stock, Math.max(1, newQty)) }
    ))
  }, [orderLocked, setCart])

  const removeFromCart = useCallback((id) => {
    if (orderLocked) return
    setCart(prev => prev.filter(x => x.id !== id))
    showToast('Producto eliminado del carrito', 'warn')
  }, [orderLocked, setCart])

  const confirmOrder = useCallback((address, orderId) => {
    const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0)
    const total    = subtotal + 8000
    const newOrder = {
      id:        orderId || ('#' + Math.floor(1040 + Math.random() * 100)),
      date:      new Date().toLocaleDateString('es-CO'),
      products:  cart.map(i => `${i.emoji} ${i.name} ×${i.qty}`).join(', '),
      total,
      status:    'ok',
      statusTxt: 'Confirmado',
      address,
      items:     cart.map(i => ({ emoji: i.emoji, name: i.name, qty: i.qty, price: i.price })),
    }
    setConfirmedOrders(prev => [newOrder, ...prev])
    setCart([])
    setOrderLocked(true)
    setTimerStarted(false)
    showToast('¡Pedido confirmado exitosamente! 🎉', 'ok')
    setTimeout(() => setActivePage('Mis pedidos'), 2000)
  }, [cart, setCart])

  // ── Render páginas según rol ───────────────────────────────────────────────
  const renderPage = () => {
    if (!user) return null

    // Páginas comunes
    if (activePage === 'Inicio')   return <HomePage user={user} onNav={setActivePage} />
    if (activePage === 'Contacto') return <ContactoPage />

    // ── CLIENTE ──────────────────────────────────────────────────────────────
    if (user.role === 'cliente') {
      switch (activePage) {
        case 'Catálogo':
          return (
            <CatalogoPage
              cart={cart}
              onAdd={addToCart}
              onAddWithQty={addToCartWithQty}
            />
          )
        case 'Crear pedido':
          return (
            <CrearPedidoPage
              cart={cart}
              onRemove={removeFromCart}
              onChangeQty={changeQty}
              onConfirm={confirmOrder}
              timerStarted={timerStarted}
              timerSeconds={timerSeconds}
              orderLocked={orderLocked}
            />
          )
        case 'Mis pedidos':
          return <MisPedidosPage showToast={showToast} />
        case 'Configuración':
          return <ConfiguracionPage user={user} showToast={showToast} />
        default: break
      }
    }

    // ── EMPLEADO ──────────────────────────────────────────────────────────────
    if (user.role === 'empleado') {
      switch (activePage) {
        case 'Pedidos':    return <EmpleadoPedidosPage    showToast={showToast} />
        case 'Inventario': return <EmpleadoInventarioPage showToast={showToast} />
        default: break
      }
    }

    // ── ADMIN ─────────────────────────────────────────────────────────────────
    if (user.role === 'admin') {
      switch (activePage) {
        case 'Dashboard':  return <AdminDashboardPage  onNav={setActivePage} />
        case 'Pedidos':    return <AdminPedidosPage    showToast={showToast} />
        case 'Inventario': return <EmpleadoInventarioPage showToast={showToast} />
        case 'Usuarios':   return <AdminUsuariosPage   showToast={showToast} />
        case 'Productos':  return <AdminProductosPage  showToast={showToast} />
        case 'Reportes':   return <AdminReportesPage   />
        default: break
      }
    }

    // Fallback
    return (
      <div className="page-anim">
        <div className="container">
          <h1 className="page-title">{activePage}</h1>
          <div className="section-card">
            <div className="empty-state">
              <div className="empty-icon">⚙️</div>
              <p>Sección <strong>{activePage}</strong> en construcción.</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ── Sin sesión → Login ────────────────────────────────────────────────────
  if (!user) {
    return (
      <>
        <LoginPage onLogin={handleLogin} />
        <Toast toasts={toasts} />
      </>
    )
  }

  // ── Con sesión → App completa ─────────────────────────────────────────────
  return (
    <>
      <Navbar
        user={user}
        activePage={activePage}
        onNav={setActivePage}
        onLogout={handleLogout}
        cartCount={cart.length}
      />
      {renderPage()}
      <Toast toasts={toasts} />
    </>
  )
}