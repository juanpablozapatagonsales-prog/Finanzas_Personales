export default function KpiCard({ icon: Icon, label, value, hint, tone = '' }) {
  return (
    <div className="box is-hover fp-kpi">
      <div className="is-flex is-justify-content-space-between is-align-items-center mb-3">
        <p className="is-size-7 fp-muted">{label}</p>
        {Icon && <span className={`fp-chip ${tone}`} style={{ width: 40, height: 40 }}><Icon size={19} aria-hidden="true" /></span>}
      </div>
      <p className="fp-kpi-value fp-num">{value}</p>
      {hint && <p className="is-size-7 fp-muted mt-1">{hint}</p>}
    </div>
  );
}
