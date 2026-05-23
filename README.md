# 🐾 PetCore — Sistema de Gestión de Pedidos para Mascotas

> Plataforma web fullstack para la gestión de pedidos de artículos para mascotas (alimentos y accesorios), con roles diferenciados para Cliente, Empleado y Administrador.

---

## 📋 Descripción del Proyecto

PetCore es un sistema de pedidos desarrollado como proyecto académico para la asignatura **Ingeniería de Software II**. La plataforma permite a los clientes explorar un catálogo de productos, armar un carrito de compras y realizar pedidos con un flujo controlado de confirmación. Los empleados gestionan los pedidos y el inventario, mientras que el administrador tiene acceso completo al sistema incluyendo reportes y métricas en tiempo real.

El proyecto fue sometido a un proceso de **reingeniería de software**, transformándolo de un frontend con datos ficticios a un sistema fullstack completamente funcional con base de datos real, autenticación segura y envío de correos electrónicos.

---

## 🎯 Objetivos

- Implementar una arquitectura fullstack con React, Node.js y PostgreSQL
- Gestionar pedidos con reserva lógica de stock y timer de edición de 15 minutos
- Garantizar seguridad mediante JWT, bcrypt y verificación de correo electrónico
- Diferenciar accesos y funcionalidades por rol (Cliente, Empleado, Administrador)
- Exponer una API REST con 22 endpoints organizados por módulo

---

## 🛠️ Tecnologías

| Capa | Tecnología |
|---|---|
| Frontend | React 18 + Vite + JavaScript ES6+ + CSS3 |
| Backend | Node.js + Express.js |
| Base de datos | PostgreSQL 15 |
| Contenedor BD | Docker + Docker Compose |
| Autenticación | JWT + bcrypt |
| Correo electrónico | Nodemailer + Gmail SMTP |

---

## 📁 Estructura del Repositorio

```
PROYECTO - PetCore/
├── petcore/                    ← Frontend React (localhost:5173)
│   ├── src/
│   │   ├── components/
│   │   │   ├── admin/
│   │   │   ├── empleado/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── CatalogoPage.jsx
│   │   │   ├── CrearPedidoPage.jsx
│   │   │   ├── MisPedidosPage.jsx
│   │   │   ├── ConfiguracionPage.jsx
│   │   │   ├── VerificarEmailPage.jsx
│   │   │   └── RecuperarPasswordPage.jsx
│   │   ├── api.js              ← Capa puente Frontend ↔ Backend
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── petcore-backend/            ← Backend Node.js (localhost:4000)
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js
│   │   │   ├── migrate.js
│   │   │   └── seed.js
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   └── utils/
│   │       └── email.js
│   ├── .env.example
│   ├── docker-compose.yml
│   └── package.json
│
└── iniciar-petcore.bat         ← Script de inicio rápido (Windows)
```

---

## ⚙️ Requisitos previos

Antes de instalar el proyecto asegúrate de tener lo siguiente:

- [Node.js](https://nodejs.org) v18 o superior
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (para PostgreSQL)
- Git

---

## 🚀 Instalación y ejecución

### 1. Clonar el repositorio

```bash
git clone https://github.com/tu-usuario/proyecto-petcore.git
```

### 2. Mover las carpetas al Escritorio

El proyecto está diseñado para ejecutarse desde el Escritorio de Windows:

```
D:\Usuario\Desktop\
├── petcore\
├── petcore-backend\
└── iniciar-petcore.bat
```

### 3. Configurar el backend

Entra a la carpeta `petcore-backend` y crea el archivo `.env` basándote en `.env.example`:

```bash
cd petcore-backend
cp .env.example .env
```

Edita el `.env` con tus datos:

```env
PORT=4000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=petcore_db
DB_USER=petcore_user
DB_PASSWORD=petcore_pass
JWT_SECRET=petcore_jwt_secret_cambiar_en_produccion
JWT_EXPIRES_IN=24h
CLIENT_URL=http://localhost:5173
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=tu_correo@gmail.com
EMAIL_PASS=tu_contraseña_de_aplicacion
FRONTEND_URL=http://localhost:5173
```

### 4. Instalar dependencias

```bash
# Backend
cd petcore-backend
npm install

# Frontend
cd ../petcore
npm install
```

### 5. Iniciar la base de datos y cargar datos

Asegúrate de que **Docker Desktop esté abierto** y luego ejecuta:

```bash
cd petcore-backend

# Levantar PostgreSQL
docker-compose up -d postgres

# Crear tablas
npm run db:migrate

# Insertar datos de prueba
npm run db:seed
```

### 6. Iniciar el sistema

**Opción A — Script automático (Windows):**

Doble clic en `iniciar-petcore.bat` desde el Escritorio. Abre automáticamente el backend, el frontend y el navegador.

**Opción B — Manual:**

```bash
# Terminal 1 — Backend
cd petcore-backend
node src/server.js

# Terminal 2 — Frontend
cd petcore
npm run dev
```

### 7. Abrir en el navegador

```
http://localhost:5173
```

---

## 👤 Usuarios de prueba

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | ana@petcore.co | 1234 |
| Empleado | carlos@petcore.co | 1234 |
| Cliente | laura@petcore.co | 1234 |

---

## 🌐 Endpoints API REST

El backend expone **22 endpoints** organizados en 6 módulos:

| Módulo | Base |
|---|---|
| Autenticación | `/api/auth` |
| Usuarios | `/api/usuarios` |
| Productos | `/api/productos` |
| Pedidos | `/api/pedidos` |
| Direcciones | `/api/direcciones` |
| Reportes | `/api/reportes` |

Verificar estado del servidor: `GET http://localhost:4000/api/health`

---

## 🔐 Funcionalidades de seguridad

- Contraseñas hasheadas con **bcrypt**
- Autenticación por **JWT** con expiración de 24 horas
- Verificación de cuenta por **correo electrónico** al registrarse
- Recuperación de contraseña con **enlace temporal de 1 hora**
- Control de acceso por rol en cada endpoint (middleware `auth.js` + `roles.js`)

---

## 📦 Funcionalidades principales

- **Catálogo** — Productos con stock disponible en tiempo real
- **Carrito** — Timer de edición de 15 minutos con bloqueo automático
- **Pedidos** — Reserva lógica de stock (`stock_total` vs `stock_reservado`)
- **Inventario** — Ajuste manual con historial de movimientos
- **Dashboard** — Métricas y reportes calculados con SQL real
- **Email** — Verificación de cuenta y recuperación de contraseña vía Gmail SMTP

---

## 🗄️ Base de datos

El sistema utiliza **7 tablas relacionales** en PostgreSQL:

`usuarios` · `productos` · `categorias` · `pedidos` · `items_pedido` · `direcciones` · `movimientos_inventario`

---

## 📄 Licencia

Proyecto académico desarrollado para **Ingeniería de Software II** — 2025.

---

<p align="center">Hecho con 🐾 por el equipo de PetCore</p>
