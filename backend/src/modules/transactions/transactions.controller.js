
import {
  validateCreateTransaction,
  validateUpdateTransaction
} from './transactions.schema.js';

import {
  findUserCategory,
  createTransactionRecord,
  listTransactionsByUser,
  findActiveTransactionById,
  updateTransactionRecord,
  softDeleteTransactionRecord
} from './transactions.service.js';

// Valida que el parámetro :id de la ruta sea un entero positivo
const parsePositiveId = (rawId) => {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
};

// Valida la categoría únicamente cuando se selecciona una
const validateOptionalCategory = async (categoryId, type, userId) => {
  if (categoryId === null || categoryId === undefined || categoryId === '') {
    return { valid: true };
  }

  const category = await findUserCategory(categoryId, userId);

  if (!category) {
    return {
      valid: false,
      message: 'La categoría no existe o no pertenece al usuario autenticado'
    };
  }

  if (category.type !== type) {
    return {
      valid: false,
      message: 'El tipo de la transacción no coincide con el tipo de la categoría'
    };
  }

  return { valid: true };
};

// POST /api/transactions
export const createTransaction = async (req, res) => {
  try {
    const userId = req.user.id;
    const validation = validateCreateTransaction(req.body);

    if (!validation.isValid) {
      return res.status(400).json({
        message: 'Datos de transacción inválidos',
        errors: validation.errors
      });
    }

    const { amount, type, description, date, categoryId } = validation.data;

    // La categoría es opcional
    const categoryValidation = await validateOptionalCategory(
      categoryId,
      type,
      userId
    );

    if (!categoryValidation.valid) {
      return res.status(400).json({
        message: categoryValidation.message
      });
    }

    const transaction = await createTransactionRecord({
      userId,
      categoryId: categoryId ?? null,
      type,
      amount,
      description,
      date
    });

    return res.status(201).json({
      message: 'Transacción registrada correctamente',
      transaction
    });

  } catch (error) {
    console.error('Error en createTransaction:', error);

    return res.status(500).json({
      message: 'Error interno al registrar la transacción'
    });
  }
};

// GET /api/transactions?page=1&limit=20
export const getTransactions = async (req, res) => {
  try {
    const userId = req.user.id;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));

    const data = await listTransactionsByUser({
      userId,
      page,
      limit
    });

    return res.json(data);

  } catch (error) {
    console.error('Error en getTransactions:', error);

    return res.status(500).json({
      message: 'Error interno al listar las transacciones'
    });
  }
};

// PUT /api/transactions/:id
export const updateTransaction = async (req, res) => {
  try {
    const userId = req.user.id;
    const id = parsePositiveId(req.params.id);

    if (!id) {
      return res.status(400).json({
        message: 'El ID de la transacción debe ser un entero positivo'
      });
    }

    const existing = await findActiveTransactionById(id, userId);

    if (!existing) {
      return res.status(404).json({
        message: 'Transacción no encontrada'
      });
    }

    const validation = validateUpdateTransaction(req.body, existing);

    if (!validation.isValid) {
      return res.status(400).json({
        message: 'Datos de actualización inválidos',
        errors: validation.errors
      });
    }

    const { amount, type, description, date, categoryId } = validation.data;

    // También se permite actualizar sin categoría
    const categoryValidation = await validateOptionalCategory(
      categoryId,
      type,
      userId
    );

    if (!categoryValidation.valid) {
      return res.status(400).json({
        message: categoryValidation.message
      });
    }

    const updated = await updateTransactionRecord({
      id,
      userId,
      categoryId: categoryId ?? null,
      type,
      amount,
      description,
      date
    });

    return res.json({
      message: 'Transacción actualizada correctamente',
      transaction: updated
    });

  } catch (error) {
    console.error('Error en updateTransaction:', error);

    return res.status(500).json({
      message: 'Error interno al actualizar la transacción'
    });
  }
};

// DELETE /api/transactions/:id
export const deleteTransaction = async (req, res) => {
  try {
    const userId = req.user.id;
    const id = parsePositiveId(req.params.id);

    if (!id) {
      return res.status(400).json({
        message: 'El ID de la transacción debe ser un entero positivo'
      });
    }

    const deleted = await softDeleteTransactionRecord(id, userId);

    if (!deleted) {
      return res.status(404).json({
        message: 'Transacción no encontrada'
      });
    }

    return res.json({
      message: 'Transacción eliminada correctamente',
      id: deleted.id
    });

  } catch (error) {
    console.error('Error en deleteTransaction:', error);

    return res.status(500).json({
      message: 'Error interno al eliminar la transacción'
    });
  }
};
