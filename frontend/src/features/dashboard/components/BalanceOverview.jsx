import { formatMoney, formatPercent } from '../../../shared/utils/format.js';

export default function BalanceOverview({ balance, currency }) {
  const { income, expense, net } = balance;
  const max = Math.max(income, expense, 1);

  return (
    <div className="box fp-chart-box">
      <h2 className="title is-5">Balance del mes</h2>
      <p className={`fp-num title is-2 mb-4 ${net >= 0 ? 'fp-income' : 'fp-expense'}`}>
        {formatMoney(net, currency)}
      </p>

      {[
        { label: 'Ingresos', value: income, color: 'var(--fp-income)' },
        { label: 'Gastos', value: expense, color: 'var(--fp-expense)' },
      ].map((row) => (
        <div key={row.label} className="mb-3">
          <div className="is-flex is-justify-content-space-between is-size-7 mb-1">
            <span>{row.label}</span>
            <strong className="fp-num">{formatMoney(row.value, currency)}</strong>
          </div>
          <div
            className="fp-bar"
            role="progressbar"
            aria-label={row.label}
            aria-valuenow={Math.round((row.value / max) * 100)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <span style={{ width: `${(row.value / max) * 100}%`, background: row.color }} />
          </div>
        </div>
      ))}

      <p className="is-size-7 has-text-grey">
        {income > 0
          ? `Estás gastando el ${formatPercent((expense / income) * 100)} de lo que ingresa.`
          : 'Aún no hay ingresos registrados este mes.'}
      </p>
    </div>
  );
}
