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
      [categoryId, userId],
    );

    if (!categoria.rows.length) {
      return res.status(400).json({
        message: "La categoría no existe o no pertenece al usuario",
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
        date,
      ],
    );

    return res.status(201).json({
      message: "Transacción registrada correctamente",
      transaction: result.rows[0],
    });
  } catch (error) {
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
      Math.max(1, parseInt(req.query.limit, 10) || 20),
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
      [userId, limit, offset],
    );

    const count = await pool.query(
      `SELECT COUNT(*)
       FROM transactions
       WHERE user_id = $1 AND deleted_at IS NULL`,
      [userId],
    );

    const total = Number(count.rows[0].count);

    return res.json({
      transactions: result.rows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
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
        message: "Identificador de transacción inválido",
      });
    }

    const actual = await pool.query(
      `SELECT *
       FROM transactions
       WHERE id = $1
         AND user_id = $2
         AND deleted_at IS NULL`,
      [id, userId],
    );

    if (!actual.rows.length) {
      return res.status(404).json({
        message: "Transacción no encontrada",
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
      [nuevaCategoria, userId],
    );

    if (!categoria.rows.length) {
      return res.status(400).json({
        message: "La categoría no existe o no pertenece al usuario",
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
        userId,
      ],
    );

    if (!result.rows.length) {
      return res.status(404).json({
        message: "Transacción no encontrada",
      });
    }

    return res.json({
      message: "Transacción actualizada correctamente",
      transaction: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
};

// ELIMINAR (BAJA LÓGICA)
export const deleteTransaction = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Identificador inválido",
      });
    }

    const result = await pool.query(
      `UPDATE transactions
       SET deleted_at = NOW()
       WHERE id = $1
         AND user_id = $2
         AND deleted_at IS NULL
       RETURNING id`,
      [id, req.user.id],
    );

    if (!result.rows.length) {
      return res.status(404).json({
        message: "Transacción no encontrada",
      });
    }

    return res.json({
      message: "Transacción eliminada correctamente",
    });
  } catch (error) {
    next(error);
  }
};
