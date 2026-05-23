// ── Usuarios de prueba ────────────────────────────────────────────────────────
export const MOCK_USERS = [
  { id: 1, email: 'laura@petcore.co',  password: '1234', role: 'cliente',  name: 'Laura Torres' },
  { id: 2, email: 'carlos@petcore.co', password: '1234', role: 'empleado', name: 'Carlos Ruiz'  },
  { id: 3, email: 'ana@petcore.co',    password: '1234', role: 'admin',    name: 'Ana García'   },
]

// ── Productos ─────────────────────────────────────────────────────────────────
export const MOCK_PRODUCTS = [
  {
    id: 1, name: 'Royal Canin Adulto', cat: 'Alimento', emoji: '🦴',
    price: 85000, stock: 24,
    desc: '4 kg · Perros adultos todas razas',
    detail: 'Fórmula completa para perros adultos de todas las razas. Proteínas de alta calidad, vitaminas E y C, y nutrientes para la salud articular y digestiva.',
    rating: 4.8, reviews: 142,
    tags: ['Perro', 'Adulto', 'Premium'],
  },
  {
    id: 2, name: 'Fancy Feast Gato', cat: 'Alimento', emoji: '🐱',
    price: 32000, stock: 3,
    desc: 'Pack ×12 latas · Atún y pollo',
    detail: 'Paté premium de atún y pollo para gatos adultos. Sin conservantes artificiales. Alto contenido en proteína animal. Latas de 85g.',
    rating: 4.5, reviews: 89,
    tags: ['Gato', 'Adulto', 'Húmedo'],
  },
  {
    id: 3, name: 'Hills Cachorro', cat: 'Alimento', emoji: '🐶',
    price: 120000, stock: 0,
    desc: '6 kg · Fórmula con DHA',
    detail: 'Alimento para cachorros de todas las razas enriquecido con DHA para el desarrollo cerebral y visual. Antioxidantes para el sistema inmune.',
    rating: 4.9, reviews: 203,
    tags: ['Perro', 'Cachorro', 'Premium'],
  },
  {
    id: 4, name: 'Collar LED recargable', cat: 'Accesorio', emoji: '✨',
    price: 48000, stock: 15,
    desc: 'Tallas S-XL · USB recargable',
    detail: 'Collar LED de alta visibilidad recargable por USB. Autonomía 10 horas. Resistente al agua IPX4. Disponible en tallas S, M, L, XL.',
    rating: 4.6, reviews: 67,
    tags: ['Perro', 'Seguridad', 'Nocturno'],
  },
  {
    id: 5, name: 'Casa para Gato', cat: 'Accesorio', emoji: '🏠',
    price: 95000, stock: 7,
    desc: 'Acrílica con rascador integrado',
    detail: 'Casa modular en acrílico con rascador de sisal integrado. Fácil limpieza, ventilación natural, base antideslizante. 45×35×40 cm. Hasta 6 kg.',
    rating: 4.3, reviews: 51,
    tags: ['Gato', 'Descanso', 'Interior'],
  },
  {
    id: 6, name: 'Correa retráctil 5 m', cat: 'Accesorio', emoji: '🔗',
    price: 35000, stock: 20,
    desc: 'Hasta 25 kg · Freno automático',
    detail: 'Correa de fibra resistente con freno automático y bloqueo de posición. 5 metros. Mango ergonómico antideslizante. Hasta 25 kg.',
    rating: 4.4, reviews: 78,
    tags: ['Perro', 'Paseo', 'Seguridad'],
  },
  {
    id: 7, name: 'Shampoo antipulgas', cat: 'Higiene', emoji: '🧴',
    price: 28000, stock: 12,
    desc: '400 ml · Extracto de neem',
    detail: 'Shampoo con extracto de neem y aceite de árbol de té. Repele pulgas, garrapatas y ácaros. Sin sulfatos ni parabenos. 400 ml.',
    rating: 4.7, reviews: 115,
    tags: ['Perro', 'Gato', 'Antiparasitario'],
  },
  {
    id: 8, name: 'Kit dental mascotas', cat: 'Higiene', emoji: '🦷',
    price: 22000, stock: 5,
    desc: 'Cepillo + pasta sin flúor',
    detail: 'Kit de higiene dental veterinaria. Cepillo doble, dedal de silicona y pasta dental sabor pollo sin flúor. Previene sarro y enfermedad periodontal.',
    rating: 4.2, reviews: 43,
    tags: ['Perro', 'Gato', 'Dental'],
  },
  {
    id: 9, name: 'Comedero automático', cat: 'Accesorio', emoji: '🍽️',
    price: 145000, stock: 8,
    desc: '3 L · Programable hasta 4 tomas',
    detail: 'Comedero automático con pantalla LCD y 4 programaciones diarias. Capacidad 3 L. Voz grabable. Para perros y gatos pequeños a medianos.',
    rating: 4.6, reviews: 92,
    tags: ['Perro', 'Gato', 'Automático'],
  },
  {
    id: 10, name: 'Arena aglutinante 10 kg', cat: 'Higiene', emoji: '🪣',
    price: 52000, stock: 18,
    desc: '10 kg · Sin fragancia · Antibacterial',
    detail: 'Arena sanitaria aglutinante de alta absorción antibacteriana. Sin fragancia artificial. Grumos compactos. Bajo nivel de polvo. 10 kg.',
    rating: 4.5, reviews: 134,
    tags: ['Gato', 'Sanitario', 'Higiene'],
  },
  {
    id: 11, name: 'Juguete láser automático', cat: 'Accesorio', emoji: '🔴',
    price: 38000, stock: 10,
    desc: 'Rotación 360° · 5 velocidades',
    detail: 'Juguete láser automático con rotación 360° y 5 velocidades. Temporizador de apagado a los 15 min. Láser clase III seguro.',
    rating: 4.1, reviews: 56,
    tags: ['Gato', 'Juguete', 'Interactivo'],
  },
  {
    id: 12, name: 'Antiparasitario pipeta', cat: 'Higiene', emoji: '💊',
    price: 42000, stock: 30,
    desc: 'Perros 10–25 kg · 3 pipetas',
    detail: 'Antiparasitario externo de amplio espectro contra pulgas, garrapatas, piojos y mosquitos. 3 pipetas de aplicación mensual. Perros 10–25 kg.',
    rating: 4.8, reviews: 187,
    tags: ['Perro', 'Antiparasitario', 'Mensual'],
  },
]

// ── Slides del hero ───────────────────────────────────────────────────────────
export const HERO_SLIDES = [
  {
    tag: 'Nuevo pedido',
    title: 'Royal Canin Adulto\n4 kg — Pack familiar',
    desc: 'Nutrición premium para tu perro adulto. El más pedido esta semana.',
    bg: 'linear-gradient(135deg,#1B4332 0%,#2D6A4F 45%,#52B788 100%)',
  },
  {
    tag: 'Tendencia',
    title: 'Collar LED recargable\nTallas S — XL',
    desc: 'El accesorio más pedido del mes. Visible en la oscuridad.',
    bg: 'linear-gradient(135deg,#1A3A2A 0%,#344E41 45%,#74C69D 100%)',
  },
  {
    tag: 'Últimos pedidos',
    title: 'Kit Dental Mascotas\nCepillo + pasta sin flúor',
    desc: 'Higiene dental veterinaria para tu mascota.',
    bg: 'linear-gradient(135deg,#3D1C02 0%,#7C4A1E 45%,#D4956A 100%)',
  },
  {
    tag: 'Oferta especial',
    title: 'Shampoo Antipulgas\nExtracto de neem natural',
    desc: 'Protección natural contra pulgas y garrapatas.',
    bg: 'linear-gradient(135deg,#0D2137 0%,#1A4A7A 45%,#4D8FCA 100%)',
  },
]

// ── Pedidos históricos del cliente ────────────────────────────────────────────
export const MOCK_MY_ORDERS = [
  {
    id: '#1038', date: '10/04/2025',
    products: '🦴 Royal Canin Adulto ×1, 🧴 Shampoo antipulgas ×2',
    total: 141000, status: 'ok', statusTxt: 'Confirmado',
    address: 'Calle 15 # 23-45, Bucaramanga',
    items: [
      { emoji: '🦴', name: 'Royal Canin Adulto', qty: 1, price: 85000 },
      { emoji: '🧴', name: 'Shampoo antipulgas', qty: 2, price: 28000 },
    ],
  },
  {
    id: '#1031', date: '02/04/2025',
    products: '🐱 Fancy Feast Gato ×3',
    total: 96000, status: 'ok', statusTxt: 'Confirmado',
    address: 'Cra 27 # 51-10, Floridablanca',
    items: [
      { emoji: '🐱', name: 'Fancy Feast Gato', qty: 3, price: 32000 },
    ],
  },
  {
    id: '#1020', date: '22/03/2025',
    products: '✨ Collar LED ×1, 🔗 Correa retráctil ×1',
    total: 91000, status: 'err', statusTxt: 'Cancelado',
    address: 'Calle 15 # 23-45, Bucaramanga',
    items: [
      { emoji: '✨', name: 'Collar LED recargable', qty: 1, price: 48000 },
      { emoji: '🔗', name: 'Correa retráctil 5 m',  qty: 1, price: 35000 },
    ],
  },
]

// ── Direcciones guardadas del usuario ─────────────────────────────────────────
export const MOCK_ADDRESSES = [
  { id: 1, ref: 'Casa',    address: 'Calle 15 # 23-45, Bucaramanga' },
  { id: 2, ref: 'Trabajo', address: 'Cra 27 # 51-10, Floridablanca' },
]
