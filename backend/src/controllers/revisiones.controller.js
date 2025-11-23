// =============================================
// Controller de Revisiones
// =============================================

const { executeStoredProcedure } = require('../config/database');
const { AppError } = require('../middleware/errorHandler');

/**
 * Aprobar expediente
 * POST /api/revisiones/:expediente_id/aprobar
 */
const aprobarExpediente = async (req, res, next) => {
  try {
    const { expediente_id } = req.params;
    const { id: coordinador_id } = req.user;

    const result = await executeStoredProcedure('sp_AprobarExpediente', {
      expediente_id: parseInt(expediente_id),
      coordinador_id,
    });

    if (!result.recordset || result.recordset.length === 0) {
      throw new AppError('Error al aprobar el expediente', 400);
    }

    res.json({
      success: true,
      message: 'Expediente aprobado exitosamente',
      data: result.recordset[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Rechazar expediente
 * POST /api/revisiones/:expediente_id/rechazar
 */
const rechazarExpediente = async (req, res, next) => {
  try {
    const { expediente_id } = req.params;
    const { justificacion } = req.body;
    const { id: coordinador_id } = req.user;

    const result = await executeStoredProcedure('sp_RechazarExpediente', {
      expediente_id: parseInt(expediente_id),
      coordinador_id,
      justificacion,
    });

    if (!result.recordset || result.recordset.length === 0) {
      throw new AppError('Error al rechazar el expediente', 400);
    }

    res.json({
      success: true,
      message: 'Expediente rechazado exitosamente',
      data: result.recordset[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Obtener historial de revisiones de un expediente
 * GET /api/revisiones/:expediente_id/historial
 */
const obtenerHistorialRevisiones = async (req, res, next) => {
  try {
    const { expediente_id } = req.params;

    const result = await executeStoredProcedure(
      'sp_ObtenerHistorialRevisiones',
      {
        expediente_id: parseInt(expediente_id),
      }
    );

    res.json({
      success: true,
      data: result.recordset,
      total: result.recordset.length,
      expediente_id: parseInt(expediente_id),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  aprobarExpediente,
  rechazarExpediente,
  obtenerHistorialRevisiones,
};