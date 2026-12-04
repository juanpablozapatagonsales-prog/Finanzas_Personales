
import pool from '../../config/db.js';

// Verifica que la categoría exista y pertenezca al usuario autenticado
export const findUserCategory = async (categoryId, userId) => {
  const result = await pool.query(
    `SELECT id, name, type
     FROM categories
     WHERE id = $1 AND user_id = $2`,
    [categoryId, userId]
  );

  return result.rows[0] || null;
};

// Inserta una nueva transacción en la base de datos
export const createTransactionRecord = async ({
  userId,
  categoryId,
  type,
  amount,
  description,
  date
}) => {
  const result = await pool.query(
    `INSERT INTO transactions
      (user_id, category_id, type, amount, description, transaction_date)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [userId, categoryId ?? null, type, amount, description, date]
  );

  return result.rows[0];
};

// Lista transacciones activas del usuario con nombre de categoría
export const listTransactionsByUser = async ({ userId, page, limit }) => {
  const offset = (page - 1) * limit;

  const rowsResult = await pool.query(
    `SELECT t.id,
            t.user_id,
            t.category_id,
            c.name AS category_name,
            c.color AS category_color,
            t.type,
            t.amount,
            t.description,
            t.transaction_date,
            t.created_at
     FROM transactions t
     LEFT JOIN categories c
       ON c.id = t.category_id
      AND c.user_id = t.user_id
     WHERE t.user_id = $1
       AND t.deleted_at IS NULL
     ORDER BY t.transaction_date DESC, t.id DESC
     LIMIT $2 OFFSET $3`,
    [userId, limit, offset]
  );

  const countResult = await pool.query(
    `SELECT COUNT(*)::int AS total
     FROM transactions
     WHERE user_id = $1
       AND deleted_at IS NULL`,
    [userId]
  );

  const total = countResult.rows[0]?.total ?? 0;

  return {
    transactions: rowsResult.rows,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
};

// Busca una transacción activa por id perteneciente al usuario
export const findActiveTransactionById = async (id, userId) => {
  const result = await pool.query(
    `SELECT *
     FROM transactions
     WHERE id = $1
       AND user_id = $2
       AND deleted_at IS NULL`,
    [id, userId]
  );

  return result.rows[0] || null;
};

// Actualiza los datos de una transacción activa del usuario
export const updateTransactionRecord = async ({
  id,
  userId,
  categoryId,
  type,
  amount,
  description,
  date
}) => {
  const result = await pool.query(
    `UPDATE transactions
     SET category_id = $1,
         type = $2,
         amount = $3,
         description = $4,
         transaction_date = $5
     WHERE id = $6
       AND user_id = $7
       AND deleted_at IS NULL
     RETURNING *`,
    [categoryId ?? null, type, amount, description, date, id, userId]
  );

  return result.rows[0] || null;
};

// Aplica baja lógica estableciendo deleted_at = NOW()
export const softDeleteTransactionRecord = async (id, userId) => {
  const result = await pool.query(
    `UPDATE transactions
     SET deleted_at = NOW()
     WHERE id = $1
       AND user_id = $2
       AND deleted_at IS NULL
     RETURNING id, deleted_at`,
    [id, userId]
  );

  return result.rows[0] || null;
};
