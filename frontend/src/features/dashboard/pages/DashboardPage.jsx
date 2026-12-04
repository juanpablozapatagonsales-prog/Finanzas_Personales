import { ArrowDownCircle, ArrowUpCircle, ChevronLeft, ChevronRight, Percent, PiggyBank, Receipt, TriangleAlert, WifiOff } from 'lucide-react';
import { useDashboard } from '../hooks/useDashboard.js';
import SiteHeader from '../../../shared/components/SiteHeader.jsx';
import KpiCard from '../components/KpiCard.jsx';
import BalanceOverview from '../components/BalanceOverview.jsx';
import CategoryBreakdown from '../components/CategoryBreakdown.jsx';
import DonutChart from '../components/DonutChart.jsx';
import { formatMoney, formatPercent, monthLabel } from '../../../shared/utils/format.js';

export default function DashboardPage() {
  const { month, data, loading, error, isUnauthorized, isCurrentMonth, goPrevMonth, goNextMonth, reload } = useDashboard();
  const currency = data?.currency;
  const over = data?.categories.expense.filter((c) => c.overBudget) ?? [];
  const noBase = data?.kpis.baseBudgetUsedPercentage === null;

  return (
    <>
      <SiteHeader variant="app" />
      <main className="section" style={{ minHeight: '80vh' }}>
        <div className="container">
          <div className="level is-mobile mb-5">
            <div className="level-left">
              <div><h1 className="title is-3 mb-1">Dashboard</h1><p className="subtitle is-6">Resumen de tus finanzas</p></div>
            </div>
            <div className="level-right">
              <div className="buttons has-addons">
                <button className="button" onClick={goPrevMonth} aria-label="Mes anterior"><ChevronLeft size={18} /></button>
                <span className="button is-static" style={{ minWidth: '9.5rem', justifyContent: 'center' }}>{monthLabel(month)}</span>
                <button className="button" onClick={goNextMonth} disabled={isCurrentMonth} aria-label="Mes siguiente"><ChevronRight size={18} /></button>
              </div>
            </div>
          </div>

          {loading && !data && (
            <div className="columns is-multiline" aria-label="Cargando">
              {[1, 2, 3, 4].map((n) => <div key={n} className="column is-6-tablet is-3-desktop"><div className="skeleton-block" style={{ height: 120, borderRadius: 16 }} /></div>)}
            </div>
          )}

          {error && (
            <div className="notification is-danger is-light fp-enter" role="alert">
              {error.status === 0 ? <WifiOff size={16} style={{ verticalAlign: '-3px' }} /> : <TriangleAlert size={16} style={{ verticalAlign: '-3px' }} />}{' '}
              {isUnauthorized ? 'Tu sesión no es válida. Inicia sesión para ver tu dashboard.' : error.message}
              {!isUnauthorized && <button className="button is-small is-danger is-light ml-3" onClick={reload}>Reintentar</button>}
            </div>
          )}

          {data && !error && (
            <div className="fp-enter">
              {over.length > 0 && (
                <div className="notification is-warning is-light" role="alert">
                  <TriangleAlert size={16} style={{ verticalAlign: '-3px' }} /> Superaste el presupuesto en: <strong>{over.map((c) => c.name).join(', ')}</strong>.
                </div>
              )}

              <div className="columns is-multiline">
                <div className="column is-6-tablet is-3-desktop"><KpiCard icon={ArrowUpCircle} tone="is-income" label="Ingresos" value={formatMoney(data.balance.income, currency)} /></div>
                <div className="column is-6-tablet is-3-desktop"><KpiCard icon={ArrowDownCircle} tone="is-expense" label="Gastos" value={formatMoney(data.balance.expense, currency)} hint={data.kpis.topExpenseCategory ? `Mayor gasto: ${data.kpis.topExpenseCategory}` : undefined} /></div>
                <div className="column is-6-tablet is-3-desktop"><KpiCard icon={PiggyBank} label="Tasa de ahorro" value={formatPercent(data.kpis.savingsRate)} hint={`Gasto diario promedio: ${formatMoney(data.kpis.averageDailyExpense, currency)}`} /></div>
                <div className="column is-6-tablet is-3-desktop">
                  <KpiCard icon={noBase ? Receipt : Percent} tone="is-orange" label={noBase ? 'Movimientos' : 'Presupuesto base usado'}
                    value={noBase ? data.kpis.transactionCount : formatPercent(data.kpis.baseBudgetUsedPercentage)}
                    hint={over.length ? `${over.length} categoría(s) por encima del límite` : `${data.kpis.transactionCount} movimientos`} />
                </div>
              </div>

              <div className="columns">
                <div className="column is-5"><BalanceOverview balance={data.balance} currency={currency} /></div>
                <div className="column is-7"><DonutChart items={data.categories.expense} total={data.balance.expense} currency={currency} /></div>
              </div>
              <div className="columns">
                <div className="column is-7"><CategoryBreakdown title="Gastos y presupuestos" items={data.categories.expense} currency={currency} /></div>
                <div className="column is-5"><CategoryBreakdown title="Ingresos por categoría" items={data.categories.income} currency={currency} /></div>
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
