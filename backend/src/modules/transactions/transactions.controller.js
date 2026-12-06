
import pool from "../../config/db.js";

const convertirTipo = (type) => {
  if (type === "ingreso") return "income";
  if (type === "gasto") return "expense";
  return type;
};

// Validar formato y existencia de una fecha YYYY-MM-DD
const isValidDate = (value) => {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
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

// LISTAR CON PAGINACIÓN Y FILTROS AVANZADOS
export const getTransactions = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // Paginación
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);

    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit, 10) || 20),
    );

    const offset = (page - 1) * limit;

    // Recibir parámetros de búsqueda
    const {
      startDate: rawStartDate,
      endDate: rawEndDate,
      type: rawType,
      categoryId: rawCategoryId,
      search: rawSearch,
    } = req.query;

    // Validar que los parámetros sean valores individuales
    const parameters = [
      rawStartDate,
      rawEndDate,
      rawType,
      rawCategoryId,
      rawSearch,
    ];

    if (
      parameters.some(
        (parameter) =>
          parameter !== undefined && typeof parameter !== "string",
      )
    ) {
      return res.status(400).json({
        message: "Los parámetros de búsqueda deben ser valores individuales.",
      });
    }

    // Normalizar parámetros
    const startDate = rawStartDate?.trim() || undefined;
    const endDate = rawEndDate?.trim() || undefined;

    const receivedType = rawType?.trim().toLowerCase() || undefined;

    const categoryValue = rawCategoryId?.trim() || undefined;
    const search = rawSearch?.trim() || undefined;

    // Validar fecha inicial
    if (startDate && !isValidDate(startDate)) {
      return res.status(400).json({
        message: "La fecha inicial no es válida. Utiliza YYYY-MM-DD.",
      });
    }

    // Validar fecha final
    if (endDate && !isValidDate(endDate)) {
      return res.status(400).json({
        message: "La fecha final no es válida. Utiliza YYYY-MM-DD.",
      });
    }

    // Comprobar que el rango de fechas sea correcto
    if (startDate && endDate && startDate > endDate) {
      return res.status(400).json({
        message: "La fecha inicial no puede ser posterior a la fecha final.",
      });
    }

    // Validar tipo de movimiento
    let normalizedType;

    if (receivedType) {
      if (!["ingreso", "gasto", "income", "expense"].includes(receivedType)) {
        return res.status(400).json({
          message: "El tipo debe ser ingreso o gasto.",
        });
      }

      normalizedType = convertirTipo(receivedType);
    }

    // Validar categoría
    let categoryId;

    if (categoryValue !== undefined) {
      categoryId = Number(categoryValue);

      if (!Number.isInteger(categoryId) || categoryId <= 0) {
        return res.status(400).json({
          message: "El identificador de categoría no es válido.",
        });
      }
    }

    // Validar texto de búsqueda
    if (search && search.length > 255) {
      return res.status(400).json({
        message: "La búsqueda no puede superar 255 caracteres.",
      });
    }

    // Construir condiciones SQL
    const conditions = [
      "t.user_id = $1",
      "t.deleted_at IS NULL",
    ];

    const values = [userId];

    // FILTRO POR FECHA INICIAL
    if (startDate) {
      values.push(startDate);
      conditions.push(
        `t.transaction_date >= $${values.length}::date`,
      );
    }

    // FILTRO POR FECHA FINAL
    if (endDate) {
      values.push(endDate);
      conditions.push(
        `t.transaction_date <= $${values.length}::date`,
      );
    }

    // FILTRO POR TIPO DE MOVIMIENTO
    if (normalizedType) {
      values.push(normalizedType);
      conditions.push(
        `t.type = $${values.length}`,
      );
    }

    // FILTRO POR CATEGORÍA
    if (categoryId !== undefined) {
      values.push(categoryId);
      conditions.push(
        `t.category_id = $${values.length}`,
      );
    }

    // BÚSQUEDA POR DESCRIPCIÓN
    if (search) {
      values.push(`%${search}%`);
      conditions.push(
        `COALESCE(t.description, '') ILIKE $${values.length}`,
      );
    }

    const whereClause = conditions.join(" AND ");

    // CONSULTAR TRANSACCIONES FILTRADAS
    const result = await pool.query(
      `SELECT
         t.*,
         c.name AS category_name
       FROM transactions t
       INNER JOIN categories c
         ON c.id = t.category_id
       WHERE ${whereClause}
       ORDER BY t.transaction_date DESC, t.id DESC
       LIMIT $${values.length + 1}
       OFFSET $${values.length + 2}`,
      [...values, limit, offset],
    );

    // CONTAR RESULTADOS APLICANDO LOS MISMOS FILTROS
    const count = await pool.query(
      `SELECT COUNT(*) AS total
       FROM transactions t
       WHERE ${whereClause}`,
      values,
    );

    const total = Number(count.rows[0].total);

    // RESPUESTA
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
