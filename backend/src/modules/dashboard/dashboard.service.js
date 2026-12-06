
import pool from "../../config/db.js";

const num = (value) => Number(value ?? 0);
const round2 = (value) => Math.round(value * 100) / 100;

export async function getSummary(
  userId,
  { month, start, end, daysInMonth },
) {
  // 1. Balance mensual: excluir movimientos eliminados lógicamente.
  const { rows: [totals] } = await pool.query(
    `SELECT
       COALESCE(SUM(amount) FILTER (WHERE type = 'income'), 0) AS total_income,
       COALESCE(SUM(amount) FILTER (WHERE type = 'expense'), 0) AS total_expense,
       COUNT(*) AS transaction_count
     FROM transactions
     WHERE user_id = $1
       AND transaction_date >= $2
       AND transaction_date < $3
       AND deleted_at IS NULL`,
    [userId, start, end],
  );

  // 2. Desglose por categoría:
  //    presupuesto específico del mes o límite predeterminado.
  //    También incluye categorías sin movimientos en el periodo.
  const { rows } = await pool.query(
    `SELECT
       c.id,
       c.name,
       c.type,
       c.color,
       COALESCE(b.amount, c.monthly_limit) AS monthly_limit,
       COALESCE(SUM(t.amount), 0) AS total
     FROM categories c
     LEFT JOIN budgets b
       ON b.user_id = c.user_id
       AND b.category_id = c.id
       AND b.month = $4::date
     LEFT JOIN transactions t
       ON t.category_id = c.id
       AND t.user_id = c.user_id
       AND t.transaction_date >= $2
       AND t.transaction_date < $3
       AND t.deleted_at IS NULL
     WHERE c.user_id = $1
     GROUP BY
       c.id,
       c.name,
       c.type,
       c.color,
       c.monthly_limit,
       b.amount
     ORDER BY total DESC, c.name ASC`,
    [userId, start, end, `${month}-01`],
  );

  // 3. Obtener moneda y presupuesto base del perfil.
  const { rows: [user] } = await pool.query(
    `SELECT currency, base_budget
     FROM users
     WHERE id = $1`,
    [userId],
  );

  const income = num(totals.total_income);
  const expense = num(totals.total_expense);
  const baseBudget = num(user?.base_budget);

  // 4. Calcular porcentajes y alertas de cada categoría.
  const mapCategory = (category, grandTotal) => {
    const total = num(category.total);

    const limit =
      category.monthly_limit === null
        ? null
        : num(category.monthly_limit);

    const usedPct =
      limit === null
        ? null
        : limit > 0
          ? round2((total / limit) * 100)
          : total > 0
            ? 100
            : 0;

    return {
      id: category.id,
      name: category.name,
      color: category.color,
      total,
      percentage: grandTotal
        ? round2((total / grandTotal) * 100)
        : 0,
      monthlyLimit: limit,
      budgetUsedPercentage: usedPct,
      overBudget: limit !== null && total > limit,
    };
  };

  const expenseCategories = rows
    .filter((category) => category.type === "expense")
    .map((category) => mapCategory(category, expense));

  const incomeCategories = rows
    .filter((category) => category.type === "income")
    .map((category) => mapCategory(category, income));

  // 5. Identificar la categoría con mayor gasto real.
  const topExpenseCategory = expenseCategories.find(
    (category) => category.total > 0,
  )?.name ?? null;

  // 6. Respuesta del dashboard.
  return {
    period: {
      month,
      from: start,
      to: end,
    },

    currency: user?.currency?.trim() ?? "COP",

    balance: {
      income,
      expense,
      net: round2(income - expense),
    },

    kpis: {
      savingsRate: income
        ? round2(((income - expense) / income) * 100)
        : 0,

      averageDailyExpense: round2(expense / daysInMonth),

      transactionCount: Number(totals.transaction_count),

      baseBudget,

      baseBudgetUsedPercentage: baseBudget
        ? round2((expense / baseBudget) * 100)
        : null,

      categoriesOverBudget: expenseCategories.filter(
        (category) => category.overBudget,
      ).length,

      topExpenseCategory,
    },

    categories: {
      expense: expenseCategories,
      income: incomeCategories,
    },
  };
}
