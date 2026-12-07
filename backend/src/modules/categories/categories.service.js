
import pool from "../../config/db.js";
import ApiError from "../../utils/ApiError.js";

function normalizeType(type) {
  const value = String(type || "").trim().toLowerCase();

  if (value === "ingreso") return "income";
  if (value === "gasto") return "expense";

  return value;
}

function normalizeMonthlyLimit(type, value) {
  if (type === "income") return null;

  if (value === undefined || value === null || value === "") {
    return null;
  }

  return Number(value);
}

function normalizeColor(color) {
  if (color === undefined || color === null || color === "") {
    return null;
  }

  return String(color).trim() || null;
}

// Convierte errores de PostgreSQL en respuestas controladas de la API.
function handleDatabaseError(error) {
  // Categoría duplicada.
  if (error.code === "23505") {
    throw new ApiError(
      409,
      "Ya existe una categoría con ese nombre y tipo.",
    );
  }

  // Violación de llave foránea o restricción RESTRICT.
  if (["23503", "23001"].includes(error.code)) {
    throw new ApiError(
      409,
      "No se puede eliminar la categoría porque tiene movimientos asociados.",
    );
  }

  throw error;
}

// Listar las categorías del usuario autenticado.
export async function getCategoriesByUser(userId) {
  const { rows } = await pool.query(
    `SELECT id, name, type, monthly_limit, color, created_at
     FROM categories
     WHERE user_id = $1
     ORDER BY type, name`,
    [userId],
  );

  return rows;
}

// Crear una categoría.
export async function createCategory({
  userId,
  name,
  type,
  monthlyLimit,
  color,
}) {
  const normalizedType = normalizeType(type);
  const normalizedLimit = normalizeMonthlyLimit(
    normalizedType,
    monthlyLimit,
  );

  try {
    const { rows } = await pool.query(
      `INSERT INTO categories
        (user_id, name, type, monthly_limit, color)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, type, monthly_limit, color, created_at`,
      [
        userId,
        name.trim(),
        normalizedType,
        normalizedLimit,
        normalizeColor(color),
      ],
    );

    return rows[0];
  } catch (error) {
    handleDatabaseError(error);
  }
}

// Actualizar una categoría perteneciente al usuario.
export async function updateCategory({
  categoryId,
  userId,
  data,
}) {
  const currentResult = await pool.query(
    `SELECT id, name, type, monthly_limit, color
     FROM categories
     WHERE id = $1 AND user_id = $2`,
    [categoryId, userId],
  );

  if (!currentResult.rows.length) {
    return null;
  }

  const current = currentResult.rows[0];

  const nextType = normalizeType(data.type ?? current.type);

  // No permitir cambiar el tipo si existen movimientos asociados.
  if (nextType !== current.type) {
    const linkedTransactions = await pool.query(
      `SELECT EXISTS (
         SELECT 1
         FROM transactions
         WHERE category_id = $1
           AND user_id = $2
           AND deleted_at IS NULL
       ) AS has_transactions`,
      [categoryId, userId],
    );

    if (linkedTransactions.rows[0].has_transactions) {
      throw new ApiError(
        409,
        "No puedes cambiar el tipo de una categoría que ya tiene movimientos asociados.",
      );
    }
  }

  // Los presupuestos mensuales solo aplican a categorías de gasto.
  if (
    nextType === "income" &&
    data.monthlyLimit !== undefined &&
    data.monthlyLimit !== null &&
    data.monthlyLimit !== ""
  ) {
    throw new ApiError(
      400,
      "Los presupuestos mensuales solo aplican a categorías de gasto.",
    );
  }

  const nextName =
    data.name !== undefined ? data.name.trim() : current.name;

  const nextLimit =
    nextType === "income"
      ? null
      : normalizeMonthlyLimit(
          nextType,
          data.monthlyLimit !== undefined
            ? data.monthlyLimit
            : current.monthly_limit,
        );

  const nextColor =
    data.color !== undefined
      ? normalizeColor(data.color)
      : current.color;

  try {
    const { rows } = await pool.query(
      `UPDATE categories
       SET name = $1,
           type = $2,
           monthly_limit = $3,
           color = $4
       WHERE id = $5
         AND user_id = $6
       RETURNING id, name, type, monthly_limit, color, created_at`,
      [
        nextName,
        nextType,
        nextLimit,
        nextColor,
        categoryId,
        userId,
      ],
    );

    return rows[0] || null;
  } catch (error) {
    handleDatabaseError(error);
  }
}

// Eliminar una categoría si no tiene movimientos activos asociados.
export async function deleteCategory(categoryId, userId) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const categoryResult = await client.query(
      `SELECT id
       FROM categories
       WHERE id = $1 AND user_id = $2
       FOR UPDATE`,
      [categoryId, userId],
    );

    if (!categoryResult.rows.length) {
      await client.query("ROLLBACK");
      return null;
    }

    const countResult = await client.query(
      `SELECT COUNT(*)::int AS transactions_count
       FROM transactions
       WHERE category_id = $1
         AND user_id = $2
         AND deleted_at IS NULL`,
      [categoryId, userId],
    );
    const transactionsCount = countResult.rows[0].transactions_count;

    if (transactionsCount > 0) {
      await client.query("COMMIT");
      return { deleted: false, transactionsCount };
    }

    await client.query(
      `DELETE FROM transactions
       WHERE category_id = $1
         AND user_id = $2
         AND deleted_at IS NOT NULL`,
      [categoryId, userId],
    );

    const deleteResult = await client.query(
      `DELETE FROM categories
       WHERE id = $1 AND user_id = $2
       RETURNING id`,
      [categoryId, userId],
    );

    await client.query("COMMIT");
    return {
      deleted: deleteResult.rowCount === 1,
      transactionsCount: 0,
    };
  } catch (error) {
    await client.query("ROLLBACK");
    handleDatabaseError(error);
  } finally {
    client.release();
  }
}

export async function reassignCategoryTransactions({
  categoryId,
  targetCategoryId,
  userId,
}) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const { rows } = await client.query(
      `SELECT id, type
       FROM categories
       WHERE user_id = $1
         AND id = ANY($2::integer[])
       ORDER BY id
       FOR UPDATE`,
      [userId, [categoryId, targetCategoryId]],
    );

    if (rows.length !== 2) {
      throw new ApiError(404, "Categoría origen o destino no encontrada.");
    }

    const sourceCategory = rows.find(
      (category) => category.id === categoryId,
    );
    const targetCategory = rows.find(
      (category) => category.id === targetCategoryId,
    );

    if (!sourceCategory || !targetCategory) {
      throw new ApiError(404, "Categoría origen o destino no encontrada.");
    }

    if (sourceCategory.type !== targetCategory.type) {
      throw new ApiError(
        400,
        "Las categorías deben ser del mismo tipo.",
      );
    }

    const { rowCount } = await client.query(
      `UPDATE transactions
       SET category_id = $1
       WHERE category_id = $2
         AND user_id = $3
         AND deleted_at IS NULL`,
      [targetCategoryId, categoryId, userId],
    );

    await client.query("COMMIT");
    return rowCount;
  } catch (error) {
    await client.query("ROLLBACK");
    handleDatabaseError(error);
  } finally {
    client.release();
  }
}
