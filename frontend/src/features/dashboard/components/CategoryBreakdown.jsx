import { AlertTriangle } from 'lucide-react';
import { formatMoney, formatPercent } from '../../../shared/utils/format.js';

const FALLBACK_COLORS = ['#0b3c49', '#e0a526', '#d1495b', '#6a4c93', '#2a9d6f', '#4d7ea8'];

export default function CategoryBreakdown({ title, items, currency }) {
  return (
    <div className="box fp-chart-box">
      <h2 className="title is-5">{title}</h2>

      {items.length === 0 && <p className="has-text-grey">Sin movimientos en este periodo.</p>}

      {items.map((c, i) => {
        const color = c.color || FALLBACK_COLORS[i % FALLBACK_COLORS.length];
        const hasLimit = c.monthlyLimit !== null && c.monthlyLimit !== undefined;
        // Con presupuesto la barra mide el uso del límite; sin él, la participación en el total
        const width = Math.min(hasLimit ? c.budgetUsedPercentage : c.percentage, 100);

        return (
          <div key={c.id} className="mb-4">
            <div className="is-flex is-justify-content-space-between is-align-items-center is-size-7 mb-1 fp-category-line">
              <span>
                <span
                  aria-hidden="true"
                  style={{ display: 'inline-block', width: '.625rem', height: '.625rem', borderRadius: '.1875rem', background: color, marginRight: '.5rem' }}
                />
                {c.name}
              </span>
              <strong className="fp-num">{formatMoney(c.total, currency)}</strong>
            </div>

            <div
              className="fp-bar"
              role="progressbar"
              aria-label={`${c.name}: ${formatPercent(hasLimit ? c.budgetUsedPercentage : c.percentage)}`}
              aria-valuenow={Math.round(width)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <span style={{ width: `${width}%`, background: c.overBudget ? 'var(--fp-expense)' : color }} />
            </div>

            <p className="is-size-7 has-text-grey mt-1">
              {hasLimit
                ? `${formatPercent(c.budgetUsedPercentage)} de ${formatMoney(c.monthlyLimit, currency)}`
                : `${formatPercent(c.percentage)} del total`}
            </p>
            {c.overBudget && (
              <p className="is-size-7 fp-expense mt-1">
                <AlertTriangle size={14} aria-hidden="true" style={{ verticalAlign: '-2px' }} /> Superaste el presupuesto por{' '}
                <strong className="fp-num">{formatMoney(c.total - c.monthlyLimit, currency)}</strong>
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
