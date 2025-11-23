// =============================================
// Controller de Reportes
// =============================================

const { executeStoredProcedure } = require('../config/database');
const { AppError } = require('../middleware/errorHandler');

/**
 * Reporte general con filtros
 * GET /api/reportes/general
 */
const reporteGeneral = async (req, res, next) => {
  try {
    const { fecha_inicio, fecha_fin, estado } = req.query;

    const result = await executeStoredProcedure('sp_ReporteGeneral', {
      fecha_inicio: fecha_inicio || null,
      fecha_fin: fecha_fin || null,
      estado: estado || null,
    });

    res.json({
      success: true,
      data: result.recordset,
      total: result.recordset.length,
      filtros: {
        fecha_inicio: fecha_inicio || 'No aplicado',
        fecha_fin: fecha_fin || 'No aplicado',
        estado: estado || 'Todos',
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Estadísticas generales del sistema
 * GET /api/reportes/estadisticas
 */
const obtenerEstadisticas = async (req, res, next) => {
  try {
    const { fecha_inicio, fecha_fin } = req.query;

    const result = await executeStoredProcedure('sp_ObtenerEstadisticas', {
      fecha_inicio: fecha_inicio || null,
      fecha_fin: fecha_fin || null,
    });

    // El SP retorna 3 recordsets (por estado, totales, por técnico)
    res.json({
      success: true,
      data: {
        por_estado: result.recordsets[0] || [],
        totales: result.recordsets[1] ? result.recordsets[1][0] : {},
        por_tecnico: result.recordsets[2] || [],
      },
      filtros: {
        fecha_inicio: fecha_inicio || 'No aplicado',
        fecha_fin: fecha_fin || 'No aplicado',
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Reporte de expedientes por estado
 * GET /api/reportes/por-estado
 */
const reportePorEstado = async (req, res, next) => {
  try {
    const { estado } = req.params;

    if (
      !['EN_REGISTRO', 'PENDIENTE_REVISION', 'APROBADO', 'RECHAZADO'].includes(
        estado
      )
    ) {
      throw new AppError('Estado inválido', 400);
    }

    const result = await executeStoredProcedure('sp_ReporteGeneral', {
      fecha_inicio: null,
      fecha_fin: null,
      estado,
    });

    res.json({
      success: true,
      estado,
      data: result.recordset,
      total: result.recordset.length,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Reporte de productividad por técnico
 * GET /api/reportes/tecnico/:tecnico_id
 */
const reportePorTecnico = async (req, res, next) => {
  try {
    const { tecnico_id } = req.params;
    const { fecha_inicio, fecha_fin } = req.query;

    const result = await executeStoredProcedure('sp_ListarExpedientes', {
      estado: null,
      tecnico_id: parseInt(tecnico_id),
      fecha_inicio: fecha_inicio || null,
      fecha_fin: fecha_fin || null,
    });

    // Calcular estadísticas del técnico
    const expedientes = result.recordset;
    const stats = {
      total: expedientes.length,
      en_registro: expedientes.filter((e) => e.estado === 'EN_REGISTRO').length,
      pendientes: expedientes.filter((e) => e.estado === 'PENDIENTE_REVISION')
        .length,
      aprobados: expedientes.filter((e) => e.estado === 'APROBADO').length,
      rechazados: expedientes.filter((e) => e.estado === 'RECHAZADO').length,
    };

    res.json({
      success: true,
      tecnico_id: parseInt(tecnico_id),
      estadisticas: stats,
      expedientes,
      filtros: {
        fecha_inicio: fecha_inicio || 'No aplicado',
        fecha_fin: fecha_fin || 'No aplicado',
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Resumen ejecutivo (dashboard)
 * GET /api/reportes/dashboard
 */
const dashboard = async (req, res, next) => {
  try {
    // Obtener estadísticas generales
    const stats = await executeStoredProcedure('sp_ObtenerEstadisticas', {
      fecha_inicio: null,
      fecha_fin: null,
    });

    // Obtener expedientes recientes
    const recientes = await executeStoredProcedure('sp_ListarExpedientes', {
      estado: null,
      tecnico_id: null,
      fecha_inicio: null,
      fecha_fin: null,
    });

    res.json({
      success: true,
      data: {
        estadisticas: {
          por_estado: stats.recordsets[0] || [],
          totales: stats.recordsets[1] ? stats.recordsets[1][0] : {},
          por_tecnico: stats.recordsets[2] || [],
        },
        expedientes_recientes: recientes.recordset.slice(0, 10), // Últimos 10
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  reporteGeneral,
  obtenerEstadisticas,
  reportePorEstado,
  reportePorTecnico,
  dashboard,
};