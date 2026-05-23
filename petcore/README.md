# 🐾 PetCore — Frontend React

Sistema de pedidos de artículos para mascotas.
Tecnologías: **React 18 · Vite · HTML5 · CSS3 · JavaScript ES6+**

---

## Requisitos previos

- Node.js 18 o superior → https://nodejs.org
- npm 9 o superior (viene incluido con Node.js)

---

## Instalación y ejecución

```bash
# 1. Entra a la carpeta del proyecto
cd petcore

# 2. Instala las dependencias
npm install

# 3. Inicia el servidor de desarrollo
npm run dev

# 4. Abre el navegador en:
#    http://localhost:5173
```

---

## Estructura del proyecto

```
petcore/
├── index.html               ← Entrada HTML5
├── package.json             ← Dependencias y scripts
├── vite.config.js           ← Configuración de Vite
├── README.md                ← Este archivo
└── src/
    ├── main.jsx             ← Punto de entrada React
    ├── App.jsx              ← Componente raíz y estado global
    ├── index.css            ← Todos los estilos CSS
    ├── data.js              ← Datos ficticios de prueba
    ├── useToast.js          ← Hook de notificaciones
    └── components/
        ├── Toast.jsx
        ├── LoginPage.jsx
        ├── Navbar.jsx
        ├── HomePage.jsx
        ├── CatalogoPage.jsx
        ├── ProductDetailPage.jsx
        ├── CrearPedidoPage.jsx
        ├── MisPedidosPage.jsx
        └── ContactoPage.jsx
```

---

## Cuentas de prueba

| Nombre        | Correo               | Contraseña | Rol      |
|---------------|----------------------|------------|----------|
| Laura Torres  | laura@petcore.co     | 1234       | cliente  |
| Carlos Ruiz   | carlos@petcore.co    | 1234       | empleado |
| Ana García    | ana@petcore.co       | 1234       | admin    |

---

## Módulos disponibles — Rol Cliente

| Módulo        | Descripción |
|---------------|-------------|
| Inicio        | Slider de productos + panel de marca |
| Catálogo      | Búsqueda, filtros, ordenamiento y detalle de producto |
| Crear pedido  | Carrito con control de cantidades + dirección + timer 15 min |
| Mis pedidos   | Historial expandible con detalle por pedido |
| Contacto      | Información y formulario de contacto |
