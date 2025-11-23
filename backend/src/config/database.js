// =============================================
// Configuración de Base de Datos SQL Server
// =============================================

const sql = require('mssql');
require('dotenv').config();

// Configuración de la conexión
const config = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_SERVER,
  database: process.env.DB_DATABASE,
  port: parseInt(process.env.DB_PORT),
  options: {
    encrypt: false, // Para Azure, usar true
    trustServerCertificate: true, // Para desarrollo local
    enableArithAbort: true,
    connectionTimeout: parseInt(process.env.DB_CONNECTION_TIMEOUT) || 30000,
    requestTimeout: parseInt(process.env.DB_REQUEST_TIMEOUT) || 30000,
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
  },
};

// Pool de conexiones (singleton)
let poolPromise;

/**
 * Obtener el pool de conexiones
 * @returns {Promise<sql.ConnectionPool>}
 */
const getPool = async () => {
  if (!poolPromise) {
    poolPromise = new sql.ConnectionPool(config)
      .connect()
      .then((pool) => {
        console.log('✅ Conectado a SQL Server');
        return pool;
      })
      .catch((err) => {
        console.error('❌ Error al conectar a SQL Server:', err.message);
        poolPromise = null; // Reset para permitir reintentos
        throw err;
      });
  }
  return poolPromise;
};

/**
 * Ejecutar un Stored Procedure
 * @param {string} procedureName - Nombre del SP
 * @param {Object} params - Parámetros del SP
 * @returns {Promise<Object>}
 */
const executeStoredProcedure = async (procedureName, params = {}) => {
  try {
    const pool = await getPool();
    const request = pool.request();

    // Agregar parámetros al request
    Object.entries(params).forEach(([key, value]) => {
      // Determinar el tipo de dato
      if (value === null || value === undefined) {
        request.input(key, sql.NVarChar, value);
      } else if (typeof value === 'number') {
        if (Number.isInteger(value)) {
          request.input(key, sql.Int, value);
        } else {
          request.input(key, sql.Float, value);
        }
      } else if (typeof value === 'boolean') {
        request.input(key, sql.Bit, value);
      } else if (value instanceof Date) {
        request.input(key, sql.DateTime, value);
      } else {
        // String o texto largo
        if (value.length > 4000) {
          request.input(key, sql.NVarChar(sql.MAX), value);
        } else {
          request.input(key, sql.NVarChar, value);
        }
      }
    });

    // Ejecutar el SP
    const result = await request.execute(procedureName);
    return result;
  } catch (error) {
    console.error(`Error ejecutando SP ${procedureName}:`, error.message);
    throw error;
  }
};

/**
 * Ejecutar una consulta SQL directa (usar solo cuando sea necesario)
 * @param {string} query - Consulta SQL
 * @param {Object} params - Parámetros de la consulta
 * @returns {Promise<Object>}
 */
const executeQuery = async (query, params = {}) => {
  try {
    const pool = await getPool();
    const request = pool.request();

    // Agregar parámetros
    Object.entries(params).forEach(([key, value]) => {
      request.input(key, value);
    });

    const result = await request.query(query);
    return result;
  } catch (error) {
    console.error('Error ejecutando query:', error.message);
    throw error;
  }
};

/**
 * Cerrar el pool de conexiones (útil para testing)
 */
const closePool = async () => {
  if (poolPromise) {
    const pool = await poolPromise;
    await pool.close();
    poolPromise = null;
    console.log('🔌 Pool de conexiones cerrado');
  }
};

// Manejo de cierre de la aplicación
process.on('SIGINT', async () => {
  await closePool();
  process.exit(0);
});

module.exports = {
  sql,
  getPool,
  executeStoredProcedure,
  executeQuery,
  closePool,
};