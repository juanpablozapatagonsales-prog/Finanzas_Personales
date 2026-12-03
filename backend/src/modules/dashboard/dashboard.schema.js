import ApiError from '../../utils/ApiError.js';

// Valida ?month=YYYY-MM (opcional; por defecto el mes actual)
export function parseMonthQuery(query) {
  const now = new Date();
  const month = query.month ?? `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    throw new ApiError(400, 'El parámetro "month" debe tener formato YYYY-MM');
  }
  const [y, m] = month.split('-').map(Number);
  const pad = (n) => String(n).padStart(2, '0');
  const next = m === 12 ? { y: y + 1, m: 1 } : { y, m: m + 1 };

  return {
    month,
    start: `${y}-${pad(m)}-01`,
    end: `${next.y}-${pad(next.m)}-01`,
    daysInMonth: new Date(y, m, 0).getDate(),
  };
}
