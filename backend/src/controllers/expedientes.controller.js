// =============================================
// Controller de Expedientes
// =============================================

const { executeStoredProcedure } = require('../config/database');
const { AppError } = require('../middleware/errorHandler');

/**
 * Crear expediente
 * POST /api/expedientes
 */
const crearExpediente = async (req, res, next) => {
  try {
    const { numero_caso, descripcion, lugar_hechos } = req.body;
    const { id: tecnico_id } = req.user; // Del token JWT

    const result = await executeStoredProcedure('sp_CrearExpediente', {
      numero_caso,
      descripcion,
      lugar_hechos,
      tecnico_id,
    });

    res.status(201).json({
      success: true,
      message: 'Expediente creado exitosamente',
      data: result.recordset[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Listar expedientes con filtros
 * GET /api/expedientes
 */
const listarExpedientes = async (req, res, next) => {
  try {
    const { estado, tecnico_id, fecha_inicio, fecha_fin } = req.query;

    // Si el usuario es técnico, solo ve sus propios expedientes
    let filtroTecnico = tecnico_id;
    if (req.user.rol_nombre === 'TECNICO') {
      filtroTecnico = req.user.id;
    }

    const result = await executeStoredProcedure('sp_ListarExpedientes', {
      estado: estado || null,
      tecnico_id: filtroTecnico ? parseInt(filtroTecnico) : null,
      fecha_inicio: fecha_inicio || null,
      fecha_fin: fecha_fin || null,
    });

    res.json({
      success: true,
      data: result.recordset,
      total: result.recordset.length,
      filtros: {
        estado,
        tecnico_id: filtroTecnico,
        fecha_inicio,
        fecha_fin,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Obtener expediente por ID
 * GET /api/expedientes/:id
 */
const obtenerExpediente = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await executeStoredProcedure('sp_ObtenerExpediente', {
      id: parseInt(id),
    });

    if (!result.recordset || result.recordset.length === 0) {
      throw new AppError('Expediente no encontrado', 404);
    }

    const expediente = result.recordset[0];

    // Verificar permisos: técnico solo puede ver sus propios expedientes
    if (
      req.user.rol_nombre === 'TECNICO' &&
      expediente.tecnico_id !== req.user.id
    ) {
      throw new AppError('No tiene permisos para ver este expediente', 403);
    }

    res.json({
      success: true,
      data: expediente,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Actualizar expediente
 * PUT /api/expedientes/:id
 */
const actualizarExpediente = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { descripcion, lugar_hechos } = req.body;
    const { id: tecnico_id } = req.user;

    const result = await executeStoredProcedure('sp_ActualizarExpediente', {
      id: parseInt(id),
      descripcion,
      lugar_hechos,
      tecnico_id,
    });

    if (!result.recordset || result.recordset.length === 0) {
      throw new AppError('Expediente no encontrado o sin permisos', 404);
    }

    res.json({
      success: true,
      message: 'Expediente actualizado exitosamente',
      data: result.recordset[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Enviar expediente a revisión
 * POST /api/expedientes/:id/enviar-revision
 */
const enviarExpedienteRevision = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { id: tecnico_id } = req.user;

    const result = await executeStoredProcedure('sp_EnviarExpedienteRevision', {
      id: parseInt(id),
      tecnico_id,
    });

    if (!result.recordset || result.recordset.length === 0) {
      throw new AppError('Error al enviar expediente a revisión', 400);
    }

    res.json({
      success: true,
      message: 'Expediente enviado a revisión exitosamente',
      data: result.recordset[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Obtener expedientes pendientes de revisión (para coordinadores)
 * GET /api/expedientes/pendientes
 */
const obtenerExpedientesPendientes = async (req, res, next) => {
  try {
    const result = await executeStoredProcedure('sp_ListarExpedientes', {
      estado: 'PENDIENTE_REVISION',
      tecnico_id: null,
      fecha_inicio: null,
      fecha_fin: null,
    });

    res.json({
      success: true,
      data: result.recordset,
      total: result.recordset.length,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Obtener expedientes del técnico autenticado
 * GET /api/expedientes/mis-expedientes
 */
const obtenerMisExpedientes = async (req, res, next) => {
  try {
    const { estado } = req.query;
    const { id: tecnico_id } = req.user;

    const result = await executeStoredProcedure('sp_ListarExpedientes', {
      estado: estado || null,
      tecnico_id,
      fecha_inicio: null,
      fecha_fin: null,
    });

    res.json({
      success: true,
      data: result.recordset,
      total: result.recordset.length,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  crearExpediente,
  listarExpedientes,
  obtenerExpediente,
  actualizarExpediente,
  enviarExpedienteRevision,
  obtenerExpedientesPendientes,
  obtenerMisExpedientes,
};