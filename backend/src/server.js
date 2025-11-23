// =============================================
// Servidor Principal - Sistema DICRI
// =============================================

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
require('dotenv').config();

// Importar middleware
const { errorHandler, notFound } = require('./middleware/errorHandler');

// Importar rutas
const authRoutes = require('./routes/auth.routes');
const usuariosRoutes = require('./routes/usuarios.routes');
const expedientesRoutes = require('./routes/expedientes.routes');
const indiciosRoutes = require('./routes/indicios.routes');
const revisionesRoutes = require('./routes/revisiones.routes');
const reportesRoutes = require('./routes/reportes.routes');

// Crear aplicación Express
const app = express();
const PORT = process.env.PORT || 5000;

// =============================================
// MIDDLEWARES GLOBALES
// =============================================

// Seguridad
app.use(helmet());

// CORS
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true,
  })
);

// Parser de JSON
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Compresión de respuestas
app.use(compression());

// Logger (solo en desarrollo)
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// =============================================
// RUTAS
// =============================================

// Ruta de health check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'API DICRI funcionando correctamente',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
  });
});

// Rutas de la API
app.use('/api/auth', authRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/expedientes', expedientesRoutes);
app.use('/api', indiciosRoutes);
app.use('/api/revisiones', revisionesRoutes);
app.use('/api/reportes', reportesRoutes);

// Ruta raíz
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'API Sistema DICRI - Ministerio Público Guatemala',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      auth: '/api/auth',
      usuarios: '/api/usuarios',
      expedientes: '/api/expedientes',
      indicios: '/api/expedientes/:id/indicios',
      revisiones: '/api/revisiones',
      reportes: '/api/reportes',
    },
  });
});

// =============================================
// MANEJO DE ERRORES
// =============================================

app.use(notFound);
app.use(errorHandler);

// =============================================
// INICIAR SERVIDOR (Solo si NO es test)
// =============================================

// ← CAMBIO AQUÍ: Condicionar el inicio del servidor
if (process.env.NODE_ENV !== 'test') {
  const server = app.listen(PORT, () => {
    console.log('='.repeat(50));
    console.log('🚀 Sistema DICRI - Backend API');
    console.log('='.repeat(50));
    console.log(`📍 Servidor: http://localhost:${PORT}`);
    console.log(`🌍 Entorno: ${process.env.NODE_ENV || 'development'}`);
    console.log(`📊 Base de Datos: ${process.env.DB_DATABASE}`);
    console.log('='.repeat(50));
  });

  // Manejo de cierre graceful
  process.on('SIGTERM', () => {
    console.log('⚠️  SIGTERM recibido. Cerrando servidor...');
    server.close(() => {
      console.log('✅ Servidor cerrado correctamente');
      process.exit(0);
    });
  });
}

// Exportar app para tests
module.exports = app;