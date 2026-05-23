const BASE_URL = 'http://localhost:4000/api'

const getToken = () => localStorage.getItem('petcore_token')

const headers = () => ({
  'Content-Type': 'application/json',
  ...(getToken() && { Authorization: `Bearer ${getToken()}` }),
})

// ── Auth ──────────────────────────────────────────────────────────────────────
export const apiLogin = (email, password, rol) =>
  fetch(`${BASE_URL}/auth/login`, {
    method:  'POST',
    headers: headers(),
    body:    JSON.stringify({ email, password, rol }),
  }).then(r => r.json())

export const apiRegister = (datos) =>
  fetch(`${BASE_URL}/auth/register`, {
    method:  'POST',
    headers: headers(),
    body:    JSON.stringify(datos),
  }).then(r => r.json())

export const apiGetMe = () =>
  fetch(`${BASE_URL}/auth/me`, {
    headers: headers(),
  }).then(r => r.json())

// ── Usuarios ──────────────────────────────────────────────────────────────────
export const apiGetUsuarios = () =>
  fetch(`${BASE_URL}/usuarios`, {
    headers: headers(),
  }).then(r => r.json())

export const apiCreateUsuario = (datos) =>
  fetch(`${BASE_URL}/usuarios`, {
    method:  'POST',
    headers: headers(),
    body:    JSON.stringify(datos),
  }).then(r => r.json())

export const apiUpdateUsuario = (id, datos) =>
  fetch(`${BASE_URL}/usuarios/${id}`, {
    method:  'PUT',
    headers: headers(),
    body:    JSON.stringify(datos),
  }).then(r => r.json())

export const apiDeleteUsuario = (id) =>
  fetch(`${BASE_URL}/usuarios/${id}`, {
    method:  'DELETE',
    headers: headers(),
  }).then(r => r.json())

// ── Productos ─────────────────────────────────────────────────────────────────
export const apiGetProductos = (params = {}) => {
  const query = new URLSearchParams(params).toString()
  return fetch(`${BASE_URL}/productos?${query}`, {
    headers: headers(),
  }).then(r => r.json())
}

export const apiCreateProducto = (datos) =>
  fetch(`${BASE_URL}/productos`, {
    method:  'POST',
    headers: headers(),
    body:    JSON.stringify(datos),
  }).then(r => r.json())

export const apiUpdateProducto = (id, datos) =>
  fetch(`${BASE_URL}/productos/${id}`, {
    method:  'PUT',
    headers: headers(),
    body:    JSON.stringify(datos),
  }).then(r => r.json())

export const apiDeleteProducto = (id) =>
  fetch(`${BASE_URL}/productos/${id}`, {
    method:  'DELETE',
    headers: headers(),
  }).then(r => r.json())

export const apiUpdateStock = (id, datos) =>
  fetch(`${BASE_URL}/productos/${id}/stock`, {
    method:  'PATCH',
    headers: headers(),
    body:    JSON.stringify(datos),
  }).then(r => r.json())

// ── Pedidos ───────────────────────────────────────────────────────────────────
export const apiGetPedidos = (params = {}) => {
  const query = new URLSearchParams(params).toString()
  return fetch(`${BASE_URL}/pedidos?${query}`, {
    headers: headers(),
  }).then(r => r.json())
}

export const apiCreatePedido = (datos) =>
  fetch(`${BASE_URL}/pedidos`, {
    method:  'POST',
    headers: headers(),
    body:    JSON.stringify(datos),
  }).then(r => r.json())

export const apiConfirmarPedido = (id) =>
  fetch(`${BASE_URL}/pedidos/${id}/confirmar`, {
    method:  'PATCH',
    headers: headers(),
  }).then(r => r.json())

export const apiCancelarPedido = (id) =>
  fetch(`${BASE_URL}/pedidos/${id}/cancelar`, {
    method:  'PATCH',
    headers: headers(),
  }).then(r => r.json())

export const apiActualizarEstadoPedido = (id, estado) =>
  fetch(`${BASE_URL}/pedidos/${id}/estado`, {
    method:  'PATCH',
    headers: headers(),
    body:    JSON.stringify({ estado }),
  }).then(r => r.json())

// ── Direcciones ───────────────────────────────────────────────────────────────
export const apiGetDirecciones = () =>
  fetch(`${BASE_URL}/direcciones`, {
    headers: headers(),
  }).then(r => r.json())

export const apiCreateDireccion = (datos) =>
  fetch(`${BASE_URL}/direcciones`, {
    method:  'POST',
    headers: headers(),
    body:    JSON.stringify(datos),
  }).then(r => r.json())

export const apiDeleteDireccion = (id) =>
  fetch(`${BASE_URL}/direcciones/${id}`, {
    method:  'DELETE',
    headers: headers(),
  }).then(r => r.json())

export const apiSetPrincipal = (id) =>
  fetch(`${BASE_URL}/direcciones/${id}/principal`, {
    method:  'PATCH',
    headers: headers(),
  }).then(r => r.json())

  // ── Reportes ──────────────────────────────────────────────────────────────────
export const apiGetDashboard = () =>
  fetch(`${BASE_URL}/reportes/dashboard`, {
    headers: headers(),
  }).then(r => r.json())

export const apiGetMetricas = () =>
  fetch(`${BASE_URL}/reportes/metricas`, {
    headers: headers(),
  }).then(r => r.json())