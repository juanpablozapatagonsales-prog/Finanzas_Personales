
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
import pool from "../../config/db.js";

const convertirTipo = (type) => {
  if (type === "ingreso") return "income";
  if (type === "gasto") return "expense";
  return type;
};

// CREAR
export const createTransaction = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { amount, type, description, date, categoryId } = req.body;

    const categoria = await pool.query(
      `SELECT id
       FROM categories
       WHERE id = $1 AND user_id = $2`,
      [categoryId, userId]
    );

    if (!categoria.rows.length) {
      return res.status(400).json({
        message: "La categoría no existe o no pertenece al usuario"
      });
    }

    const result = await pool.query(
      `INSERT INTO transactions
       (user_id, category_id, type, amount, description, transaction_date)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        userId,
        categoryId,
        convertirTipo(type),
        amount,
        description || null,
        date
      ]
    );

    return res.status(201).json({
      message: "Transacción registrada correctamente",
      transaction: result.rows[0]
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
    next(error);
  }
};

// LISTAR CON PAGINACIÓN
export const getTransactions = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit, 10) || 20)
    );

    const offset = (page - 1) * limit;

    const result = await pool.query(
      `SELECT
         t.*,
         c.name AS category_name
       FROM transactions t
       INNER JOIN categories c ON c.id = t.category_id
       WHERE t.user_id = $1
         AND t.deleted_at IS NULL
       ORDER BY t.transaction_date DESC, t.id DESC
       LIMIT $2 OFFSET $3`,
      [userId, limit, offset]
    );

    const count = await pool.query(
      `SELECT COUNT(*) 
       FROM transactions
       WHERE user_id = $1 AND deleted_at IS NULL`,
      [userId]
    );

    const total = Number(count.rows[0].count);

    return res.json({
      transactions: result.rows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

// ACTUALIZAR
export const updateTransaction = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Identificador de transacción inválido"
      });
    }

    const actual = await pool.query(
      `SELECT *
       FROM transactions
       WHERE id = $1
         AND user_id = $2
         AND deleted_at IS NULL`,
      [id, userId]
    );

    if (!actual.rows.length) {
      return res.status(404).json({
        message: "Transacción no encontrada"
      });
    }

    const anterior = actual.rows[0];
    const { amount, type, description, date, categoryId } = req.body;

    const nuevoMonto = amount ?? anterior.amount;
    const nuevoTipo = convertirTipo(type ?? anterior.type);
    const nuevaCategoria = categoryId ?? anterior.category_id;
    const nuevaFecha = date ?? anterior.transaction_date;
    const nuevaDescripcion =
      description === undefined ? anterior.description : description;

    const categoria = await pool.query(
      `SELECT id
       FROM categories
       WHERE id = $1 AND user_id = $2`,
      [nuevaCategoria, userId]
    );

    if (!categoria.rows.length) {
      return res.status(400).json({
        message: "La categoría no existe o no pertenece al usuario"
      });
    }

    const result = await pool.query(
      `UPDATE transactions
       SET amount = $1,
           type = $2,
           description = $3,
           transaction_date = $4,
           category_id = $5
       WHERE id = $6
         AND user_id = $7
         AND deleted_at IS NULL
       RETURNING *`,
      [
        nuevoMonto,
        nuevoTipo,
        nuevaDescripcion,
        nuevaFecha,
        nuevaCategoria,
        id,
        userId
      ]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        message: "Transacción no encontrada"
      });
    }

    return res.json({
      message: "Transacción actualizada correctamente",
      transaction: result.rows[0]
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
    next(error);
  }
};

// ELIMINAR (BAJA LÓGICA)
export const deleteTransaction = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Identificador inválido"
      });
    }

    const result = await pool.query(
      `UPDATE transactions
       SET deleted_at = NOW()
       WHERE id = $1
         AND user_id = $2
         AND deleted_at IS NULL
       RETURNING id`,
      [id, req.user.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        message: "Transacción no encontrada"
      });
    }

    return res.json({
      message: "Transacción eliminada correctamente"
    });
  } catch (error) {
    next(error);
  }
};
