const bcrypt = require('bcryptjs');
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'petcore_db',
  user: process.env.DB_USER || 'petcore_user',
  password: process.env.DB_PASSWORD || 'petcore_pass',
});

bcrypt.genSalt(10).then(salt =>
  bcrypt.hash('sapoperro12160294', salt).then(hash =>
    pool.query(
      `INSERT INTO usuarios (nombre, apellido, email, password, rol, activo, email_verificado)
       VALUES ('PetCore', 'Admin', 'contactopetcore@gmail.com', $1, 'admin', TRUE, TRUE)
       ON CONFLICT (email) DO UPDATE SET password = $1, activo = TRUE, email_verificado = TRUE`,
      [hash]
    ).then(() => { console.log('✅ Admin creado/actualizado'); pool.end(); })
  )
);