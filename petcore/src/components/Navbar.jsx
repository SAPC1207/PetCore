// Pestañas de navegación por rol
const NAV_LINKS = {
  cliente:  ['Inicio', 'Catálogo', 'Crear pedido', 'Mis pedidos', 'Contacto', 'Configuración'],
  empleado: ['Inicio', 'Pedidos', 'Inventario', 'Contacto'],
  admin:    ['Inicio', 'Dashboard', 'Pedidos', 'Inventario', 'Productos', 'Usuarios', 'Reportes'],
}

export default function Navbar({ user, activePage, onNav, onLogout, cartCount }) {
  const links    = NAV_LINKS[user.role] || []
  const initials = user.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()

  return (
    <nav className="navbar">

      {/* Logo */}
      <div className="nav-logo" onClick={() => onNav('Inicio')}>
        <div className="nav-paw">🐾</div>
        PetCore
      </div>

      {/* Links — cambian según el rol */}
      <div className="nav-links">
        {links.map(link => (
          <button
            key={link}
            className={`nav-link${activePage === link ? ' nav-active' : ''}`}
            onClick={() => onNav(link)}
          >
            {link}
          </button>
        ))}
      </div>

      {/* Derecha */}
      <div className="nav-right">

        {/* Botón carrito — solo rol cliente */}
        {user.role === 'cliente' && (
          <button className="nav-cart-btn" onClick={() => onNav('Crear pedido')}>
            🛒 Carrito
            <span className="cart-badge">{cartCount}</span>
          </button>
        )}

        {/* Info del usuario */}
        <div className="nav-user">
          <div className={`nav-avatar av-${user.role}`}>{initials}</div>
          <span>{user.name}</span>
          <span className={`role-badge badge-${user.role}`}>{user.role}</span>
        </div>

        {/* Cerrar sesión */}
        <button className="btn-logout" onClick={onLogout}>Salir</button>

      </div>
    </nav>
  )
}
