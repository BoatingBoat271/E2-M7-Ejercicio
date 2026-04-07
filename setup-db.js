require('dotenv').config();
const { Client } = require('pg');

async function crearBaseSiNoExiste() {
  const client = new Client({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: 'postgres',
  });

  await client.connect();

  try {
    await client.query(`CREATE DATABASE ${process.env.DB_NAME}`);
    console.log(`Base creada: ${process.env.DB_NAME}`);
  } catch (error) {
    if (error.code === '42P04') {
      console.log(`La base ya existe: ${process.env.DB_NAME}`);
    } else {
      throw error;
    }
  } finally {
    await client.end();
  }
}

async function crearTablaYCargarDatos() {
  const client = new Client({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });

  await client.connect();

  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS usuarios (
        id SERIAL PRIMARY KEY,
        nombre VARCHAR(100),
        email VARCHAR(100) UNIQUE NOT NULL
      )
    `);

    await client.query(`
      INSERT INTO usuarios (nombre, email) VALUES
      ('Ana García', 'ana.garcia@example.com'),
      ('Luis Fernández', 'luis.fernandez@example.com'),
      ('Sofía Martínez', 'sofia.martinez@example.com')
      ON CONFLICT (email) DO NOTHING
    `);

    const resultado = await client.query('SELECT COUNT(*)::int AS total FROM usuarios');
    console.log(`Usuarios cargados: ${resultado.rows[0].total}`);
  } finally {
    await client.end();
  }
}

async function main() {
  await crearBaseSiNoExiste();
  await crearTablaYCargarDatos();
}

main().catch((error) => {
  console.error('Error al preparar la base:', error.message);
  process.exit(1);
});
