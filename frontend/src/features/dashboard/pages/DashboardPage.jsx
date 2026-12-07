
import { useState } from 'react';

import {
  ArrowDownCircle,
  ArrowUpCircle,
  ChevronLeft,
  ChevronRight,
  Percent,
  PiggyBank,
  Plus,
  Receipt,
  TriangleAlert,
  WifiOff,
} from 'lucide-react';

import { useDashboard } from '../hooks/useDashboard.js';
import { useTransactions } from '../../transactions/hooks/useTransactions.js';

import TransactionModal from '../../transactions/components/TransactionModal.jsx';
import TransactionTable from '../../transactions/components/TransactionTable.jsx';

import SiteHeader from '../../../shared/components/SiteHeader.jsx';
import KpiCard from '../components/KpiCard.jsx';
import BalanceOverview from '../components/BalanceOverview.jsx';
import CategoryBreakdown from '../components/CategoryBreakdown.jsx';
import DonutChart from '../components/DonutChart.jsx';

import {
  formatMoney,
  formatPercent,
  monthLabel,
} from '../../../shared/utils/format.js';

export default function DashboardPage() {
  const {
    month,
    data,
    loading,
    error,
    isUnauthorized,
    isCurrentMonth,
    goPrevMonth,
    goNextMonth,
    reload,
  } = useDashboard();

  const {
    transactions,
    categories,
    loading: txLoading,
    saving: txSaving,
    error: txError,
    reload: reloadTransactions,
    addTransaction,
    editTransaction,
    removeTransaction,
  } = useTransactions();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);

  const currency = data?.currency;

  const over =
    data?.categories.expense.filter((category) => category.overBudget) ?? [];

  const noBase =
    data?.kpis.baseBudgetUsedPercentage === null;

  const openCreate = () => {
    setEditingTx(null);
    setIsModalOpen(true);
  };

  const openEdit = (tx) => {
    setEditingTx(tx);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (txSaving) return;

    setIsModalOpen(false);
    setEditingTx(null);
  };

  const handleSaveTx = async (payload) => {
    const ok = editingTx?.id
      ? await editTransaction(editingTx.id, payload)
      : await addTransaction(payload);

    if (ok) {
      setIsModalOpen(false);
      setEditingTx(null);

      await Promise.all([
        reload(),
        reloadTransactions(),
      ]);
    }

    return ok;
  };

  const handleDeleteTx = async (id) => {
    const ok = await removeTransaction(id);

    if (ok) {
      await Promise.all([
        reload(),
        reloadTransactions(),
      ]);
    }
  };

  // Textos con singular y plural correcto.
  const transactionLabel = (count) =>
    `${count} ${count === 1 ? 'movimiento' : 'movimientos'}`;

  const overBudgetLabel = (count) =>
    `${count} ${count === 1 ? 'categoría' : 'categorías'} por encima del límite`;

  return (
    <>
      <SiteHeader variant="app" />

      <main
        className="section fp-page-section"
        style={{ minHeight: '80vh' }}
      >
        <div className="container">
          <div className="level fp-page-header mb-5">
            <div className="level-left">
              <div>
                <h1 className="title is-3 mb-1">
                  Dashboard
                </h1>

                <p className="subtitle is-6">
                  Resumen de tus finanzas
                </p>
              </div>
            </div>

            <div className="level-right">
              <div className="buttons">
                <button
                  type="button"
                  className="button is-primary"
                  onClick={openCreate}
                >
                  <Plus size={16} className="mr-1" />
                  Nueva transacción
                </button>

                <div className="buttons has-addons mb-0">
                  <button
                    type="button"
                    className="button"
                    onClick={goPrevMonth}
                    aria-label="Mes anterior"
                  >
                    <ChevronLeft size={18} />
                  </button>

                  <span
                    className="button is-static"
                    style={{
                      minWidth: '9.5rem',
                      justifyContent: 'center',
                    }}
                  >
                    {monthLabel(month)}
                  </span>

                  <button
                    type="button"
                    className="button"
                    onClick={goNextMonth}
                    disabled={isCurrentMonth}
                    aria-label="Mes siguiente"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {loading && !data && (
            <div
              className="columns is-multiline fp-kpi-columns"
              aria-label="Cargando"
            >
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="column is-full-mobile is-half-tablet is-one-quarter-desktop"
                >
                  <div
                    className="skeleton-block"
                    style={{
                      minHeight: '7.5rem',
                      borderRadius: '1rem',
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          {error && (
            <div
              className="notification is-danger is-light fp-enter"
              role="alert"
            >
              {error.status === 0 ? (
                <WifiOff
                  size={16}
                  style={{ verticalAlign: '-3px' }}
                />
              ) : (
                <TriangleAlert
                  size={16}
                  style={{ verticalAlign: '-3px' }}
                />
              )}{' '}

              {isUnauthorized
                ? 'Tu sesión no es válida. Inicia sesión para ver tu dashboard.'
                : error.message}

              {!isUnauthorized && (
                <button
                  type="button"
                  className="button is-small is-danger is-light ml-3"
                  onClick={reload}
                >
                  Reintentar
                </button>
              )}
            </div>
          )}

          {data && !error && (
            <div className="fp-enter">
              {over.length > 0 && (
                <div
                  className="notification is-warning is-light"
                  role="alert"
                >
                  <TriangleAlert
                    size={16}
                    style={{ verticalAlign: '-3px' }}
                  />{' '}

                  Superaste el presupuesto en:{' '}

                  <strong>
                    {over.map((category) => category.name).join(', ')}
                  </strong>.
                </div>
              )}

              <div className="columns is-multiline fp-kpi-columns">
                <div className="column is-full-mobile is-half-tablet is-one-quarter-desktop">
                  <KpiCard
                    icon={ArrowUpCircle}
                    tone="is-income"
                    label="Ingresos"
                    value={formatMoney(
                      data.balance.income,
                      currency,
                    )}
                  />
                </div>

                <div className="column is-full-mobile is-half-tablet is-one-quarter-desktop">
                  <KpiCard
                    icon={ArrowDownCircle}
                    tone="is-expense"
                    label="Gastos"
                    value={formatMoney(
                      data.balance.expense,
                      currency,
                    )}
                    hint={
                      data.kpis.topExpenseCategory
                        ? `Mayor gasto: ${data.kpis.topExpenseCategory}`
                        : undefined
                    }
                  />
                </div>

                <div className="column is-full-mobile is-half-tablet is-one-quarter-desktop">
                  <KpiCard
                    icon={PiggyBank}
                    label="Tasa de ahorro"
                    value={formatPercent(data.kpis.savingsRate)}
                    hint={`Gasto diario promedio: ${formatMoney(
                      data.kpis.averageDailyExpense,
                      currency,
                    )}`}
                  />
                </div>

                <div className="column is-full-mobile is-half-tablet is-one-quarter-desktop">
                  <KpiCard
                    icon={noBase ? Receipt : Percent}
                    tone="is-orange"
                    label={
                      noBase
                        ? 'Movimientos'
                        : 'Presupuesto base usado'
                    }
                    value={
                      noBase
                        ? data.kpis.transactionCount
                        : formatPercent(
                            data.kpis.baseBudgetUsedPercentage,
                          )
                    }
                    hint={
                      over.length > 0
                        ? overBudgetLabel(over.length)
                        : transactionLabel(
                            data.kpis.transactionCount,
                          )
                    }
                  />
                </div>
              </div>

              <div className="columns is-multiline fp-dashboard-row">
                <div className="column is-full-mobile is-5-desktop">
                  <BalanceOverview
                    balance={data.balance}
                    currency={currency}
                  />
                </div>

                <div className="column is-full-mobile is-7-desktop">
                  <DonutChart
                    items={data.categories.expense}
                    total={data.balance.expense}
                    currency={currency}
                  />
                </div>
              </div>

              <div className="columns is-multiline fp-dashboard-row">
                <div className="column is-full-mobile is-7-desktop">
                  <CategoryBreakdown
                    title="Gastos y presupuestos"
                    items={data.categories.expense}
                    currency={currency}
                  />
                </div>

                <div className="column is-full-mobile is-5-desktop">
                  <CategoryBreakdown
                    title="Ingresos por categoría"
                    items={data.categories.income}
                    currency={currency}
                  />
                </div>
              </div>
            </div>
          )}

          <div className="mt-6">
            <div className="level fp-page-header mb-3">
              <div className="level-left">
                <h2 className="title is-5 mb-0">
                  Movimientos
                </h2>
              </div>

              <div className="level-right">
                <button
                  type="button"
                  className="button is-small is-primary is-light"
                  onClick={openCreate}
                >
                  + Agregar gasto o ahorro
                </button>
              </div>
            </div>

            {txError && (
              <div className="notification is-danger is-light mb-3">
                {txError}
              </div>
            )}

            {txLoading ? (
              <div className="box has-text-centered">
                Cargando movimientos...
              </div>
            ) : (
              <TransactionTable
                transactions={transactions}
                categories={categories}
                onEdit={openEdit}
                onDelete={handleDeleteTx}
              />
            )}
          </div>

          <TransactionModal
            isOpen={isModalOpen}
            transaction={editingTx}
            categories={categories}
            saving={txSaving}
            onClose={closeModal}
            onSubmit={handleSaveTx}
          />
        </div>
      </main>
    </>
  );
}
