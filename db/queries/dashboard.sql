-- Consultas analíticas del dashboard (PostgreSQL)
-- $1 = user_id, $2 = inicio del mes (DATE), $3 = inicio del mes siguiente (DATE)

-- 1) Balance mensual consolidado
SELECT
  COALESCE(SUM(amount) FILTER (WHERE type = 'income'),  0) AS total_income,
  COALESCE(SUM(amount) FILTER (WHERE type = 'expense'), 0) AS total_expense,
  COUNT(*) AS transaction_count
FROM transactions
WHERE user_id = $1 AND transaction_date >= $2 AND transaction_date < $3;

-- 2) Distribución por categoría (+ límite mensual para medir uso del presupuesto)
SELECT c.id, c.name, c.type, c.color, c.monthly_limit, SUM(t.amount) AS total
FROM transactions t
JOIN categories c ON c.id = t.category_id
WHERE t.user_id = $1 AND t.transaction_date >= $2 AND t.transaction_date < $3
GROUP BY c.id, c.name, c.type, c.color, c.monthly_limit
ORDER BY total DESC;
