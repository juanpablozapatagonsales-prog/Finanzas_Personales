
import pool from '../../config/db.js';

// Convertir los tipos al formato de Neon
const convertirTipo = (type) => {
  if (type === 'ingreso') return 'income';
  if (type === 'gasto') return 'expense';
  return type;
};

// CREAR TRANSACCIÓN
export const createTransaction = async (req, res) => {
  try {
    const { amount, type, description, date, categoryId } = req.body;
    const userId = req.user.id;

    const tipo = convertirTipo(type);

    if (!amount || Number(amount) <= 0 || !Number.isFinite(Number(amount))) {
      return res.status(400).json({ message: 'El monto debe ser positivo' });
    }

    if (!['income', 'expense'].includes(tipo)) {
      return res.status(400).json({ message: 'Tipo inválido: use ingreso o gasto' });
    }

    if (!categoryId || !date) {
      return res.status(400).json({ message: 'Categoría y fecha son obligatorias' });
    }

    const categoria = await pool.query(
      'SELECT id FROM categories WHERE id = $1 AND user_id = $2',
      [categoryId, userId]
    );

    if (!categoria.rows.length) {
      return res.status(400).json({ message: 'Categoría inexistente o no pertenece al usuario' });
    }

    const result = await pool.query(
      `INSERT INTO transactions
       (user_id, category_id, type, amount, description, transaction_date)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [userId, categoryId, tipo, amount, description || null, date]
    );

    res.status(201).json({
      message: 'Transacción registrada',
      transaction: result.rows[0]
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al registrar transacción' });
  }
};

// LISTAR TRANSACCIONES
export const getTransactions = async (req, res) => {
  try {
    const userId = req.user.id;
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
    const offset = (page - 1) * limit;

    const result = await pool.query(
      `SELECT t.*, c.name AS category_name
       FROM transactions t
       JOIN categories c ON c.id = t.category_id
       WHERE t.user_id = $1 AND t.deleted_at IS NULL
       ORDER BY t.transaction_date DESC, t.id DESC
       LIMIT $2 OFFSET $3`,
      [userId, limit, offset]
    );

    const count = await pool.query(
      `SELECT COUNT(*) FROM transactions
       WHERE user_id = $1 AND deleted_at IS NULL`,
      [userId]
    );

    res.json({
      transactions: result.rows,
      pagination: {
        page,
        limit,
        total: Number(count.rows[0].count),
        totalPages: Math.ceil(Number(count.rows[0].count) / limit)
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al listar transacciones' });
  }
};

// ACTUALIZAR TRANSACCIÓN
export const updateTransaction = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { amount, type, description, date, categoryId } = req.body;

    const actual = await pool.query(
      `SELECT * FROM transactions
       WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL`,
      [id, userId]
    );

    if (!actual.rows.length) {
      return res.status(404).json({ message: 'Transacción no encontrada' });
    }

    const actualData = actual.rows[0];
    const nuevoMonto = amount ?? actualData.amount;
    const nuevoTipo = convertirTipo(type ?? actualData.type);
    const nuevaCategoria = categoryId ?? actualData.category_id;
    const nuevaFecha = date ?? actualData.transaction_date;
    const nuevaDescripcion = description ?? actualData.description;

    if (!Number.isFinite(Number(nuevoMonto)) || Number(nuevoMonto) <= 0) {
      return res.status(400).json({ message: 'El monto debe ser positivo' });
    }

    if (!['income', 'expense'].includes(nuevoTipo)) {
      return res.status(400).json({ message: 'Tipo inválido' });
    }

    const categoria = await pool.query(
      'SELECT id FROM categories WHERE id = $1 AND user_id = $2',
      [nuevaCategoria, userId]
    );

    if (!categoria.rows.length) {
      return res.status(400).json({ message: 'Categoría inexistente o no pertenece al usuario' });
    }

    const result = await pool.query(
      `UPDATE transactions
       SET amount = $1, type = $2, description = $3,
           transaction_date = $4, category_id = $5
       WHERE id = $6 AND user_id = $7
       RETURNING *`,
      [nuevoMonto, nuevoTipo, nuevaDescripcion, nuevaFecha,
       nuevaCategoria, id, userId]
    );

    res.json({
      message: 'Transacción actualizada',
      transaction: result.rows[0]
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al actualizar transacción' });
  }
};

// ELIMINAR TRANSACCIÓN (BAJA LÓGICA)
export const deleteTransaction = async (req, res) => {
  try {
    const result = await pool.query(
      `UPDATE transactions
       SET deleted_at = NOW()
       WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL
       RETURNING id`,
      [req.params.id, req.user.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ message: 'Transacción no encontrada' });
    }

    res.json({ message: 'Transacción eliminada correctamente' });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al eliminar transacción' });
  }
};
