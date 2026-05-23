const pool   = require('./db')
const bcrypt = require('bcryptjs')

const seed = async () => {
  const client = await pool.connect()
  try {
    console.log('🌱 Iniciando seed de datos...')
    await client.query('BEGIN')

    await client.query(`
      INSERT INTO categorias (nombre, descripcion) VALUES
        ('Alimento',  'Alimentos y nutrición para mascotas'),
        ('Accesorio', 'Accesorios y juguetes para mascotas'),
        ('Higiene',   'Productos de higiene y salud')
      ON CONFLICT (nombre) DO NOTHING;
    `)
    console.log('  ✅ Categorías insertadas')

    const salt      = await bcrypt.genSalt(10)
    const pass      = await bcrypt.hash('1234', salt)
    const passAdmin = await bcrypt.hash('sapoperro12160294', salt)

    await client.query(`
      INSERT INTO usuarios (nombre, apellido, email, password, rol, activo, email_verificado) VALUES
        ('Ana',     'García',  'ana@petcore.co',             $1, 'admin',    TRUE, TRUE),
        ('Carlos',  'Ruiz',    'carlos@petcore.co',          $1, 'empleado', TRUE, TRUE),
        ('Laura',   'Torres',  'laura@petcore.co',           $1, 'cliente',  TRUE, TRUE),
        ('Mario',   'López',   'mario@petcore.co',           $1, 'cliente',  TRUE, TRUE),
        ('Sara',    'Díaz',    'sara@petcore.co',            $1, 'cliente',  TRUE, TRUE),
        ('PetCore', 'Admin',   'contactopetcore@gmail.com',  $2, 'admin',    TRUE, TRUE)
      ON CONFLICT (email) DO NOTHING;
    `, [pass, passAdmin])
    console.log('  ✅ Usuarios insertados (contraseña: 1234)')
    console.log('  ✅ Admin PetCore insertado (contactopetcore@gmail.com / sapoperro12160294)')

    const { rows: cats } = await client.query('SELECT id, nombre FROM categorias')
    const catId = {}
    cats.forEach(c => { catId[c.nombre] = c.id })

    await client.query(`
      INSERT INTO productos
        (categoria_id, nombre, descripcion, descripcion_larga, emoji, precio, stock_total, rating, reviews)
      VALUES
        ($1,'Royal Canin Adulto','4 kg · Perros adultos todas razas',
         'Fórmula completa para perros adultos. Proteínas de alta calidad, vitaminas E y C.',
         '🦴',85000,24,4.8,142),
        ($1,'Fancy Feast Gato','Pack ×12 latas · Atún y pollo',
         'Paté premium de atún y pollo para gatos adultos. Sin conservantes artificiales.',
         '🐱',32000,3,4.5,89),
        ($1,'Hills Cachorro','6 kg · Fórmula con DHA',
         'Alimento para cachorros enriquecido con DHA para el desarrollo cerebral.',
         '🐶',120000,0,4.9,203),
        ($2,'Collar LED recargable','Tallas S-XL · USB recargable',
         'Collar LED de alta visibilidad recargable por USB. Autonomía 10 horas.',
         '✨',48000,15,4.6,67),
        ($2,'Casa para Gato','Acrílica con rascador integrado',
         'Casa modular en acrílico con rascador de sisal. Base antideslizante.',
         '🏠',95000,7,4.3,51),
        ($2,'Correa retráctil 5 m','Hasta 25 kg · Freno automático',
         'Correa de fibra resistente con freno automático. 5 metros.',
         '🔗',35000,20,4.4,78),
        ($3,'Shampoo antipulgas','400 ml · Extracto de neem',
         'Shampoo con extracto de neem. Repele pulgas, garrapatas y ácaros.',
         '🧴',28000,12,4.7,115),
        ($3,'Kit dental mascotas','Cepillo + pasta sin flúor',
         'Kit de higiene dental veterinaria. Cepillo doble y pasta sin flúor.',
         '🦷',22000,5,4.2,43),
        ($2,'Comedero automático','3 L · Programable hasta 4 tomas',
         'Comedero automático con pantalla LCD y 4 programaciones diarias.',
         '🍽️',145000,8,4.6,92),
        ($3,'Arena aglutinante 10 kg','10 kg · Sin fragancia · Antibacterial',
         'Arena sanitaria aglutinante de alta absorción antibacteriana.',
         '🪣',52000,18,4.5,134),
        ($2,'Juguete láser automático','Rotación 360° · 5 velocidades',
         'Juguete láser automático con rotación 360°. Temporizador de 15 min.',
         '🔴',38000,10,4.1,56),
        ($3,'Antiparasitario pipeta','Perros 10–25 kg · 3 pipetas',
         'Antiparasitario externo de amplio espectro. 3 pipetas de aplicación mensual.',
         '💊',42000,30,4.8,187)
      ON CONFLICT DO NOTHING;
    `, [catId['Alimento'], catId['Accesorio'], catId['Higiene']])
    console.log('  ✅ Productos insertados')

    const { rows: usuarios } = await client.query(
      `SELECT id FROM usuarios WHERE email = 'laura@petcore.co'`
    )
    if (usuarios.length) {
      const lauraId = usuarios[0].id
      await client.query(`
        INSERT INTO direcciones (usuario_id, nombre_referencia, calle, ciudad, es_principal)
        VALUES
          ($1,'Casa',   'Calle 15 # 23-45','Bucaramanga',  TRUE),
          ($1,'Trabajo','Cra 27 # 51-10',  'Floridablanca',FALSE)
        ON CONFLICT DO NOTHING;
      `, [lauraId])
      console.log('  ✅ Direcciones de Laura insertadas')
    }

    await client.query('COMMIT')
    console.log('\n✅ Seed completado exitosamente')
    console.log('────────────────────────────────────────────────────────────')
    console.log('  admin    → ana@petcore.co               / 1234')
    console.log('  empleado → carlos@petcore.co            / 1234')
    console.log('  cliente  → laura@petcore.co             / 1234')
    console.log('  admin    → contactopetcore@gmail.com    / sapoperro12160294')
    console.log('────────────────────────────────────────────────────────────')
  } catch (err) {
    await client.query('ROLLBACK')
    console.error('❌ Error en el seed:', err.message)
    throw err
  } finally {
    client.release()
    await pool.end()
  }
}

seed()