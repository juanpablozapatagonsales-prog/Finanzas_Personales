
import pool from "../../config/db.js";
import ApiError from "../../utils/ApiError.js";

// Convertir errores de PostgreSQL en respuestas controladas.
function handleDatabaseError(error) {
  if (error.code === "23505") {
    throw new ApiError(
      409,
      "Ya existe un presupuesto para esta categoría y este mes.",
    );
  }

  if (error.code === "23503") {
    throw new ApiError(
      409,
      "La categoría asociada al presupuesto ya no existe.",
    );
  }

  throw error;
}

// Buscar un presupuesto perteneciente al usuario.
async function findBudgetById(budgetId, userId) {
  const { rows } = await pool.query(
    `SELECT
       b.id,
       b.category_id AS "categoryId",
       c.name AS "categoryName",
       c.color AS "categoryColor",
       b.month,
       TO_CHAR(b.month, 'YYYY-MM') AS "monthLabel",
       b.amount,
       b.created_at,
       b.updated_at
     FROM budgets b
     INNER JOIN categories c
       ON c.id = b.category_id
     WHERE b.id = $1
       AND b.user_id = $2`,
    [budgetId, userId],
  );

  return rows[0] || null;
}

// Listar presupuestos del usuario.
// Se puede filtrar opcionalmente por mes en formato YYYY-MM.
export async function getBudgetsByUser(userId, month = null) {
  const values = [userId];

  let monthCondition = "";

  if (month) {
    values.push(`${month}-01`);
    monthCondition = `AND b.month = $2::date`;
  }

  const { rows } = await pool.query(
    `SELECT
       b.id,
       b.category_id AS "categoryId",
       c.name AS "categoryName",
       c.color AS "categoryColor",
       TO_CHAR(b.month, 'YYYY-MM') AS month,
       b.amount,
       b.created_at,
       b.updated_at
     FROM budgets b
     INNER JOIN categories c
       ON c.id = b.category_id
     WHERE b.user_id = $1
       ${monthCondition}
     ORDER BY b.month DESC, c.name ASC`,
    values,
  );

  return rows;
}

// Crear un presupuesto mensual.
export async function createBudget({
  userId,
  categoryId,
  month,
  amount,
}) {
  // Verificar que la categoría pertenezca al usuario
  // y que sea una categoría de gasto.
  const categoryResult = await pool.query(
    `SELECT id, type
     FROM categories
     WHERE id = $1
       AND user_id = $2`,
    [categoryId, userId],
  );

  if (!categoryResult.rows.length) {
    throw new ApiError(
      400,
      "La categoría no existe o no pertenece al usuario.",
    );
  }

  if (categoryResult.rows[0].type !== "expense") {
    throw new ApiError(
      400,
      "Solo se pueden asignar presupuestos a categorías de gastos.",
    );
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO budgets
        (user_id, category_id, month, amount)
       VALUES ($1, $2, $3::date, $4)
       RETURNING id`,
      [userId, categoryId, `${month}-01`, amount],
    );

    return await findBudgetById(rows[0].id, userId);
  } catch (error) {
    handleDatabaseError(error);
  }
}

// Actualizar el monto de un presupuesto existente.
export async function updateBudget({
  budgetId,
  userId,
  amount,
}) {
  try {
    const { rows } = await pool.query(
      `UPDATE budgets
       SET amount = $1,
           updated_at = NOW()
       WHERE id = $2
         AND user_id = $3
       RETURNING id`,
      [amount, budgetId, userId],
    );

    if (!rows.length) {
      return null;
    }

    return await findBudgetById(budgetId, userId);
  } catch (error) {
    handleDatabaseError(error);
  }
}

// Eliminar un presupuesto perteneciente al usuario.
export async function deleteBudget(budgetId, userId) {
  const { rows } = await pool.query(
    `DELETE FROM budgets
     WHERE id = $1
       AND user_id = $2
     RETURNING id`,
    [budgetId, userId],
  );

  return rows[0] || null;
}
