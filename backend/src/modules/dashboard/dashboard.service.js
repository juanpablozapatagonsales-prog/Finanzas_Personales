import pool from '../../config/db.js';

const num = (v) => Number(v ?? 0);
const round2 = (v) => Math.round(v * 100) / 100;

export async function getSummary(userId, { month, start, end, daysInMonth }) {
  // 1) Balance consolidado del mes (SUM + FILTER en una sola pasada)
  const { rows: [totals] } = await pool.query(
    `SELECT
       COALESCE(SUM(amount) FILTER (WHERE type = 'income'),  0) AS total_income,
       COALESCE(SUM(amount) FILTER (WHERE type = 'expense'), 0) AS total_expense,
       COUNT(*) AS transaction_count
     FROM transactions
     WHERE user_id = $1 AND transaction_date >= $2 AND transaction_date < $3`,
    [userId, start, end],
  );

  // 2) Desglose por categoría (SUM + GROUP BY) con su límite mensual
  const { rows } = await pool.query(
    `SELECT c.id, c.name, c.type, c.color, c.monthly_limit, SUM(t.amount) AS total
     FROM transactions t
     JOIN categories c ON c.id = t.category_id
     WHERE t.user_id = $1 AND t.transaction_date >= $2 AND t.transaction_date < $3
     GROUP BY c.id, c.name, c.type, c.color, c.monthly_limit
     ORDER BY total DESC`,
    [userId, start, end],
  );

  // 3) Moneda y presupuesto base del perfil
  const { rows: [user] } = await pool.query(
    'SELECT currency, base_budget FROM users WHERE id = $1',
    [userId],
  );

  const income = num(totals.total_income);
  const expense = num(totals.total_expense);
  const baseBudget = num(user?.base_budget);

  const mapCategory = (r, grandTotal) => {
    const total = num(r.total);
    const limit = r.monthly_limit === null ? null : num(r.monthly_limit);
    const usedPct = limit ? round2((total / limit) * 100) : null;
    return {
      id: r.id,
      name: r.name,
      color: r.color,
      total,
      percentage: grandTotal ? round2((total / grandTotal) * 100) : 0,
      monthlyLimit: limit,
      budgetUsedPercentage: usedPct,
      overBudget: limit ? total > limit : false,
    };
  };

  const expenseCategories = rows.filter((r) => r.type === 'expense').map((r) => mapCategory(r, expense));
  const incomeCategories = rows.filter((r) => r.type === 'income').map((r) => mapCategory(r, income));

  return {
    period: { month, from: start, to: end },
    currency: user?.currency?.trim() ?? 'COP',
    balance: { income, expense, net: round2(income - expense) },
    kpis: {
      savingsRate: income ? round2(((income - expense) / income) * 100) : 0,
      averageDailyExpense: round2(expense / daysInMonth),
      transactionCount: Number(totals.transaction_count),
      baseBudget,
      baseBudgetUsedPercentage: baseBudget ? round2((expense / baseBudget) * 100) : null,
      categoriesOverBudget: expenseCategories.filter((c) => c.overBudget).length,
      topExpenseCategory: expenseCategories[0]?.name ?? null,
    },
    categories: { expense: expenseCategories, income: incomeCategories },
  };
}
