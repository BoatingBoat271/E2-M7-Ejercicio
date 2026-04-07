const db = require('./db');

async function verificar() {
  const errores = [];

  try {
    await db.query('SELECT 1');
    console.log('OK: Conexion a la base de datos');
  } catch (error) {
    console.error('ERROR: No hay conexion con la base de datos');
    console.error(error.message);
    process.exit(1);
  }

  try {
    const tabla = await db.query(
      `SELECT EXISTS (
        SELECT 1
        FROM information_schema.tables
        WHERE table_schema = 'public'
          AND table_name = 'usuarios'
      ) AS existe`
    );

    if (!tabla.rows[0].existe) {
      errores.push('La tabla usuarios no existe');
    } else {
      console.log('OK: Tabla usuarios existe');
    }
  } catch (error) {
    errores.push(`No se pudo verificar la tabla usuarios: ${error.message}`);
  }

  try {
    const columnas = await db.query(
      `SELECT column_name
       FROM information_schema.columns
       WHERE table_schema = 'public'
         AND table_name = 'usuarios'`
    );

    const nombres = columnas.rows.map((col) => col.column_name);
    const requeridas = ['id', 'nombre', 'email'];

    for (const columna of requeridas) {
      if (!nombres.includes(columna)) {
        errores.push(`Falta la columna requerida: ${columna}`);
      }
    }

    if (requeridas.every((columna) => nombres.includes(columna))) {
      console.log('OK: Estructura minima de usuarios valida');
    }
  } catch (error) {
    errores.push(`No se pudo verificar columnas: ${error.message}`);
  }

  try {
    const total = await db.query('SELECT COUNT(*)::int AS cantidad FROM usuarios');
    const cantidad = total.rows[0].cantidad;

    if (cantidad < 3) {
      errores.push(`Hay ${cantidad} usuarios; se esperan al menos 3 de ejemplo`);
    } else {
      console.log(`OK: Cantidad de usuarios cargados: ${cantidad}`);
    }

    const ejemplos = [
      'ana.garcia@example.com',
      'luis.fernandez@example.com',
      'sofia.martinez@example.com',
    ];

    const validacionEjemplos = await db.query(
      `SELECT email FROM usuarios WHERE email = ANY($1::text[])`,
      [ejemplos]
    );

    const encontrados = new Set(validacionEjemplos.rows.map((fila) => fila.email));
    for (const email of ejemplos) {
      if (!encontrados.has(email)) {
        errores.push(`Falta usuario de ejemplo: ${email}`);
      }
    }

    if (ejemplos.every((email) => encontrados.has(email))) {
      console.log('OK: Usuarios de ejemplo presentes');
    }
  } catch (error) {
    errores.push(`No se pudo verificar datos de usuarios: ${error.message}`);
  }

  if (errores.length > 0) {
    console.error('\nResultado: verificacion fallida');
    for (const error of errores) {
      console.error(`- ${error}`);
    }
    process.exit(1);
  }

  console.log('\nResultado: verificacion completada sin errores');
  process.exit(0);
}

verificar();
