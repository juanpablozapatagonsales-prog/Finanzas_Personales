// Datos de ejemplo (VITE_USE_MOCK=true) para ver el dashboard sin backend.
export const mockSummary = (month) => ({
  period: { month },
  currency: 'COP',
  balance: { income: 3500000, expense: 2310000, net: 1190000 },
  kpis: {
    savingsRate: 34,
    averageDailyExpense: 74516,
    transactionCount: 27,
    baseBudget: 2500000,
    baseBudgetUsedPercentage: 92.4,
    categoriesOverBudget: 1,
    topExpenseCategory: 'Alimentación',
  },
  categories: {
    expense: [
      { id: 1, name: 'Alimentación', color: '#d1495b', total: 780000, percentage: 33.8, monthlyLimit: 600000, budgetUsedPercentage: 130, overBudget: true },
      { id: 2, name: 'Vivienda', color: '#0b3c49', total: 650000, percentage: 28.1, monthlyLimit: 700000, budgetUsedPercentage: 92.9, overBudget: false },
      { id: 3, name: 'Transporte', color: '#e0a526', total: 340000, percentage: 14.7, monthlyLimit: 400000, budgetUsedPercentage: 85, overBudget: false },
      { id: 4, name: 'Entretenimiento', color: '#6a4c93', total: 290000, percentage: 12.6, monthlyLimit: null, budgetUsedPercentage: null, overBudget: false },
      { id: 5, name: 'Salud', color: '#2a9d6f', total: 250000, percentage: 10.8, monthlyLimit: 300000, budgetUsedPercentage: 83.3, overBudget: false },
    ],
    income: [
      { id: 6, name: 'Salario', color: '#2a9d6f', total: 3200000, percentage: 91.4, monthlyLimit: null, budgetUsedPercentage: null, overBudget: false },
      { id: 7, name: 'Freelance', color: '#e0a526', total: 300000, percentage: 8.6, monthlyLimit: null, budgetUsedPercentage: null, overBudget: false },
    ],
  },
});
