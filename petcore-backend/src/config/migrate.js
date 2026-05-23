const pool = require('./db')

const migrate = async () => {
  const client = await pool.connect()
  try {
    console.log('🔄 Iniciando migración de tablas...')
    await client.query('BEGIN')

    await client.query(`
      CREATE TABLE IF NOT EXISTS categorias (
        id          SERIAL PRIMARY KEY,
        nombre      VARCHAR(50) UNIQUE NOT NULL,
        descripcion TEXT,
        activo      BOOLEAN NOT NULL DEFAULT TRUE
      );
    `)

    await client.query(`
      CREATE TABLE IF NOT EXISTS usuarios (
        id           SERIAL PRIMARY KEY,
        nombre       VARCHAR(100) NOT NULL,
        apellido     VARCHAR(100) NOT NULL,
        email        VARCHAR(150) UNIQUE NOT NULL,
        password     VARCHAR(255) NOT NULL,
        rol          VARCHAR(20) NOT NULL DEFAULT 'cliente'
                     CHECK (rol IN ('cliente','empleado','admin')),
        activo       BOOLEAN NOT NULL DEFAULT TRUE,
        creado_en    TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `)

    await client.query(`
      CREATE TABLE IF NOT EXISTS productos (
        id                SERIAL PRIMARY KEY,
        categoria_id      INTEGER REFERENCES categorias(id) ON DELETE SET NULL,
        nombre            VARCHAR(150) NOT NULL,
        descripcion       TEXT,
        descripcion_larga TEXT,
        emoji             VARCHAR(10),
        precio            NUMERIC(12,2) NOT NULL CHECK (precio >= 0),
        stock_total       INTEGER NOT NULL DEFAULT 0 CHECK (stock_total >= 0),
        stock_reservado   INTEGER NOT NULL DEFAULT 0 CHECK (stock_reservado >= 0),
        rating            NUMERIC(3,1) DEFAULT 4.5,
        reviews           INTEGER DEFAULT 0,
        activo            BOOLEAN NOT NULL DEFAULT TRUE,
        creado_en         TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `)

    await client.query(`
      CREATE TABLE IF NOT EXISTS direcciones (
        id                SERIAL PRIMARY KEY,
        usuario_id        INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
        nombre_referencia VARCHAR(50) NOT NULL,
        calle             VARCHAR(200) NOT NULL,
        ciudad            VARCHAR(100) NOT NULL,
        departamento      VARCHAR(100),
        codigo_postal     VARCHAR(20),
        telefono          VARCHAR(20),
        es_principal      BOOLEAN NOT NULL DEFAULT FALSE,
        activo            BOOLEAN NOT NULL DEFAULT TRUE
      );
    `)

    await client.query(`
      CREATE TABLE IF NOT EXISTS pedidos (
        id                SERIAL PRIMARY KEY,
        usuario_id        INTEGER NOT NULL REFERENCES usuarios(id),
        direccion_id      INTEGER REFERENCES direcciones(id),
        estado            VARCHAR(20) NOT NULL DEFAULT 'preliminar'
                          CHECK (estado IN ('preliminar','confirmado','en_proceso','entregado','cancelado')),
        subtotal          NUMERIC(12,2) NOT NULL DEFAULT 0,
        costo_envio       NUMERIC(12,2) NOT NULL DEFAULT 8000,
        total             NUMERIC(12,2) NOT NULL DEFAULT 0,
        notas             TEXT,
        creado_en         TIMESTAMP NOT NULL DEFAULT NOW(),
        expira_edicion_en TIMESTAMP,
        confirmado_en     TIMESTAMP,
        cancelado_en      TIMESTAMP
      );
    `)

    await client.query(`
      CREATE TABLE IF NOT EXISTS items_pedido (
        id              SERIAL PRIMARY KEY,
        pedido_id       INTEGER NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
        producto_id     INTEGER REFERENCES productos(id) ON DELETE SET NULL,
        nombre_producto VARCHAR(150) NOT NULL,
        cantidad        INTEGER NOT NULL CHECK (cantidad > 0),
        precio_unitario NUMERIC(12,2) NOT NULL
      );
    `)

    await client.query(`
      CREATE TABLE IF NOT EXISTS movimientos_inventario (
        id          SERIAL PRIMARY KEY,
        producto_id INTEGER NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
        usuario_id  INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
        tipo        VARCHAR(20) NOT NULL
                    CHECK (tipo IN ('reserva','liberacion','descuento','ajuste','ingreso')),
        cantidad    INTEGER NOT NULL,
        motivo      VARCHAR(200),
        fecha       TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `)

// Columnas para verificación y recuperación de contraseña
await client.query(`
  ALTER TABLE usuarios
    ADD COLUMN IF NOT EXISTS email_verificado     BOOLEAN DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS token_verificacion   VARCHAR(255),
    ADD COLUMN IF NOT EXISTS token_recuperacion   VARCHAR(255),
    ADD COLUMN IF NOT EXISTS token_expira_en      TIMESTAMP;
`)

    await client.query('COMMIT')
    console.log('✅ Migración completada — todas las tablas creadas correctamente')
  } catch (err) {
    await client.query('ROLLBACK')
    console.error('❌ Error en la migración:', err.message)
    throw err
  } finally {
    client.release()
    await pool.end()
  }
}

migrate()
