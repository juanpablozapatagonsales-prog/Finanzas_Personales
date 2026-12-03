import { formatMoney, formatPercent } from '../../../shared/utils/format.js';

const FALLBACK = ['#d4573a', '#f5b324', '#343a46', '#6a4c93', '#2a9d6f', '#4d7ea8'];

export default function DonutChart({ items, total, currency }) {
  const colored = items.map((c, i) => ({ ...c, color: c.color || FALLBACK[i % FALLBACK.length] }));
  let acc = 0;
  const stops = colored.map((c) => { const from = acc; acc += c.percentage; return `${c.color} ${from}% ${acc}%`; });
  const bg = colored.length ? `conic-gradient(${stops.join(',')})` : 'var(--fp-border)';

  return (
    <div className="box">
      <h2 className="title is-5">Distribución de gastos</h2>
      <div className="is-flex is-align-items-center is-flex-wrap-wrap" style={{ gap: '1.5rem' }}>
        <div className="fp-donut" style={{ background: bg }} role="img" aria-label="Gráfico de gastos por categoría">
          <div className="fp-donut-center">
            <span className="is-size-7 fp-muted">Total</span>
            <strong className="fp-num">{formatMoney(total, currency)}</strong>
          </div>
        </div>
        <ul style={{ flex: 1, minWidth: 180 }}>
          {colored.length === 0 && <li className="fp-muted">Sin gastos este mes.</li>}
          {colored.map((c) => (
            <li key={c.id} className="is-flex is-justify-content-space-between is-size-7 mb-2">
              <span><span aria-hidden="true" style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 3, background: c.color, marginRight: 8 }} />{c.name}</span>
              <strong className="fp-num">{formatPercent(c.percentage)}</strong>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
