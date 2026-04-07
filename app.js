const db = require('./db');

async function obtenerUsuarios() {
  try {
    const resultado = await db.query('SELECT * FROM usuarios');
    console.log('Todos los usuarios:');
    console.log(resultado.rows);
  } catch (error) {
    console.error('Error al obtener usuarios:', error.message);
  }
}

async function obtenerUsuarioPorEmail(email) {
  try {
    const consulta = 'SELECT * FROM usuarios WHERE email = $1';
    const valores = [email];

    const resultado = await db.query(consulta, valores);
    console.log(`Resultado para ${email}:`);
    console.log(resultado.rows);
  } catch (error) {
    console.error('Error al buscar usuario por email:', error.message);
  }
}

async function ejecutar() {
  await obtenerUsuarios();
  await obtenerUsuarioPorEmail('ana.garcia@example.com');
  await obtenerUsuarioPorEmail('no-existe@example.com');
}

ejecutar();
