// =============================================
// Controller de Indicios
// =============================================

const { executeStoredProcedure } = require('../config/database');
const { AppError } = require('../middleware/errorHandler');

/**
 * Crear indicio
 * POST /api/expedientes/:expediente_id/indicios
 */
const crearIndicio = async (req, res, next) => {
  try {
    const { expediente_id } = req.params;
    const {
      numero_indicio,
      descripcion,
      color,
      tamanio,
      peso,
      ubicacion,
    } = req.body;
    const { id: tecnico_id } = req.user;

    const result = await executeStoredProcedure('sp_CrearIndicio', {
      expediente_id: parseInt(expediente_id),
      numero_indicio,
      descripcion,
      color: color || null,
      tamanio: tamanio || null,
      peso: peso || null,
      ubicacion,
      tecnico_id,
    });

    res.status(201).json({
      success: true,
      message: 'Indicio creado exitosamente',
      data: result.recordset[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Listar indicios de un expediente
 * GET /api/expedientes/:expediente_id/indicios
 */
const listarIndicios = async (req, res, next) => {
  try {
    const { expediente_id } = req.params;

    const result = await executeStoredProcedure('sp_ListarIndicios', {
      expediente_id: parseInt(expediente_id),
    });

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

/**
 * Obtener indicio por ID
 * GET /api/indicios/:id
 */
const obtenerIndicio = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await executeStoredProcedure('sp_ObtenerIndicio', {
      id: parseInt(id),
    });

    if (!result.recordset || result.recordset.length === 0) {
      throw new AppError('Indicio no encontrado', 404);
    }

    res.json({
      success: true,
      data: result.recordset[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Actualizar indicio
 * PUT /api/indicios/:id
 */
const actualizarIndicio = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { descripcion, color, tamanio, peso, ubicacion } = req.body;
    const { id: tecnico_id } = req.user;

    const result = await executeStoredProcedure('sp_ActualizarIndicio', {
      id: parseInt(id),
      descripcion,
      color: color || null,
      tamanio: tamanio || null,
      peso: peso || null,
      ubicacion,
      tecnico_id,
    });

    if (!result.recordset || result.recordset.length === 0) {
      throw new AppError('Indicio no encontrado o sin permisos', 404);
    }

    res.json({
      success: true,
      message: 'Indicio actualizado exitosamente',
      data: result.recordset[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Eliminar indicio
 * DELETE /api/indicios/:id
 */
const eliminarIndicio = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { id: tecnico_id } = req.user;

    const result = await executeStoredProcedure('sp_EliminarIndicio', {
      id: parseInt(id),
      tecnico_id,
    });

    res.json({
      success: true,
      message: 'Indicio eliminado exitosamente',
      data: result.recordset[0],
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  crearIndicio,
  listarIndicios,
  obtenerIndicio,
  actualizarIndicio,
  eliminarIndicio,
};