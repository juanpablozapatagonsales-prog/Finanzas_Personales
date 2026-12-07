
import { useMemo, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  CalendarDays,
  Wallet,
} from "lucide-react";

import { useBudgets } from "../hooks/useBudgets.js";
import BudgetForm from "../components/BudgetForm.jsx";

import { useAuth } from "../../auth/hooks/useAuth.js";
import SiteHeader from "../../../shared/components/SiteHeader.jsx";

import {
  formatMoney,
  monthLabel,
} from "../../../shared/utils/format.js";
import { useConfirm } from "../../../shared/hooks/useConfirm.js";

export default function BudgetsPage({ embedded = false }) {
  const {
    budgets,
    categories,
    month,
    setMonth,
    loading,
    saving,
    error,
    success,
    addBudget,
    editBudget,
    removeBudget,
    clearMessages,
  } = useBudgets();

  const { user } = useAuth();
  const { confirm, ConfirmDialogElement } = useConfirm();
  const currency = user?.currency || "COP";

  const PageWrapper = embedded ? "div" : "main";

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);

  const availableCategories = useMemo(() => {
    const assignedCategoryIds = new Set(
      budgets.map((budget) => String(budget.categoryId)),
    );

    return categories.filter(
      (category) => !assignedCategoryIds.has(String(category.id)),
    );
  }, [categories, budgets]);

  const totalBudget = useMemo(
    () =>
      budgets.reduce(
        (total, budget) => total + (Number(budget.amount) || 0),
        0,
      ),
    [budgets],
  );

  const handleMonthChange = (event) => {
    clearMessages();
    setIsModalOpen(false);
    setEditingBudget(null);
    setMonth(event.target.value);
  };

  const openCreate = () => {
    clearMessages();
    setEditingBudget(null);
    setIsModalOpen(true);
  };

  const openEdit = (budget) => {
    clearMessages();
    setEditingBudget(budget);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setIsModalOpen(false);
    setEditingBudget(null);
  };

  const handleSave = async (payload) => {
    const ok = editingBudget?.id
      ? await editBudget(editingBudget.id, payload)
      : await addBudget(payload);

    if (ok) {
      setIsModalOpen(false);
      setEditingBudget(null);
    }

    return ok;
  };

  const handleDelete = async (budget) => {
    await confirm({
      title: "Eliminar presupuesto",
      message: `¿Seguro que deseas eliminar el presupuesto de ${budget.categoryName} para ${monthLabel(month)}?`,
      onConfirm: async () => {
        clearMessages();
        await removeBudget(budget.id);
      },
    });
  };

  return (
    <>
      {!embedded && <SiteHeader variant="app" />}

      <PageWrapper className="section fp-page-section" style={{ minHeight: "80vh" }}>
        <div className="container">
          {/* ENCABEZADO */}
          <div className="level fp-page-header mb-5">
            <div className="level-left">
              <div>
                <h2 className="title is-4 mb-1">
                  Presupuestos mensuales
                </h2>

                <p className="subtitle is-6">
                  Organiza y controla tus límites de gasto.
                </p>
              </div>
            </div>

            <div className="level-right">
              <button
                type="button"
                className="button is-primary"
                onClick={openCreate}
                disabled={
                  saving || availableCategories.length === 0
                }
              >
                <span className="icon">
                  <Plus size={17} />
                </span>
                <span>Nuevo presupuesto</span>
              </button>
            </div>
          </div>

          {/* SELECTOR DE MES */}
          <div className="box mb-5">
            <label className="label" htmlFor="budget-month-filter">
              Consultar presupuestos de
            </label>

            <div className="control is-flex is-align-items-center">
              <span className="icon has-text-primary mr-2">
                <CalendarDays size={19} />
              </span>

              <input
                id="budget-month-filter"
                type="month"
                className="input"
                value={month}
                onChange={handleMonthChange}
                disabled={saving}
                style={{ width: "100%", maxWidth: "15rem" }}
              />
            </div>

            <p className="help">{monthLabel(month)}</p>
          </div>

          {/* RESUMEN */}
          <div className="columns is-multiline mb-3">
            <div className="column is-6-tablet">
              <div className="box">
                <div className="is-flex is-align-items-center">
                  <Wallet
                    size={25}
                    className="has-text-primary mr-3"
                  />

                  <div>
                    <p className="heading">
                      Presupuestos registrados
                    </p>

                    <p className="title is-4 mb-0">
                      {budgets.length}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="column is-6-tablet">
              <div className="box">
                <div className="is-flex is-align-items-center">
                  <CalendarDays
                    size={25}
                    className="has-text-primary mr-3"
                  />

                  <div>
                    <p className="heading">
                      Total presupuestado
                    </p>

                    <p className="title is-4 mb-0">
                      {formatMoney(totalBudget, currency)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* MENSAJES */}
          {error && (
            <div
              className="notification is-danger is-light"
              role="alert"
            >
              <strong>No se pudo completar la operación.</strong>
              <p>{error}</p>
            </div>
          )}

          {success && (
            <div
              className="notification is-success is-light"
              role="status"
            >
              {success}
            </div>
          )}

          {/* CARGA */}
          {loading && (
            <div className="box has-text-centered py-6">
              <p className="has-text-grey">
                Cargando presupuestos...
              </p>
            </div>
          )}

          {/* LISTADO */}
          {!loading && (
            <section>
              <div className="is-flex is-align-items-center mb-4">
                <Wallet
                  size={22}
                  className="has-text-primary mr-2"
                />

                <h3 className="title is-5 mb-0">
                  Presupuestos de {monthLabel(month)}
                </h3>
              </div>

              {budgets.length === 0 ? (
                <div className="box has-text-centered py-6">
                  <Wallet
                    size={36}
                    className="has-text-grey-light mb-3"
                  />

                  <h4 className="title is-5">
                    Sin presupuestos registrados
                  </h4>

                  <p className="has-text-grey mb-4">
                    Todavía no has definido presupuestos para este mes.
                  </p>

                  {availableCategories.length > 0 && (
                    <button
                      type="button"
                      className="button is-primary"
                      onClick={openCreate}
                    >
                      <span className="icon">
                        <Plus size={17} />
                      </span>
                      <span>Crear primer presupuesto</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="columns is-multiline">
                  {budgets.map((budget) => (
                    <div
                      key={budget.id}
                      className="column is-12-mobile is-6-tablet is-4-desktop"
                    >
                      <article className="box">
                        <div className="is-flex is-justify-content-space-between is-align-items-flex-start mb-4">
                          <div className="is-flex is-align-items-center">
                            <span
                              aria-hidden="true"
                              style={{
                                display: "inline-block",
                                width: ".8125rem",
                                height: ".8125rem",
                                borderRadius: ".25rem",
                                backgroundColor:
                                  budget.categoryColor || "#94A3B8",
                                marginRight: 10,
                              }}
                            />

                            <div>
                              <h4 className="title is-6 mb-1">
                                {budget.categoryName}
                              </h4>

                              <p className="is-size-7 has-text-grey">
                                {monthLabel(month)}
                              </p>
                            </div>
                          </div>

                          <span className="tag is-info is-light">
                            Mensual
                          </span>
                        </div>

                        <div
                          className="p-3 mb-4"
                          style={{
                            background: "var(--bulma-background, #f5f5f5)",
                            borderRadius: 8,
                          }}
                        >
                          <p className="is-size-7 has-text-grey mb-1">
                            Monto asignado
                          </p>

                          <p className="title is-4 mb-0">
                            {formatMoney(budget.amount, currency)}
                          </p>
                        </div>

                        <div className="buttons mb-0">
                          <button
                            type="button"
                            className="button is-small is-info is-light"
                            onClick={() => openEdit(budget)}
                            disabled={saving}
                          >
                            <span className="icon">
                              <Pencil size={15} />
                            </span>
                            <span>Editar</span>
                          </button>

                          <button
                            type="button"
                            className="button is-small is-danger is-light"
                            onClick={() => handleDelete(budget)}
                            disabled={saving}
                          >
                            <span className="icon">
                              <Trash2 size={15} />
                            </span>
                            <span>Eliminar</span>
                          </button>
                        </div>
                      </article>
                    </div>
                  ))}
                </div>
              )}

              {availableCategories.length === 0 &&
                budgets.length > 0 && (
                  <p className="help mt-3">
                    Todas las categorías de gasto ya tienen presupuesto para este mes.
                  </p>
                )}
            </section>
          )}
        </div>
      </PageWrapper>

      {/* MODAL */}
      <div
        className={`modal ${isModalOpen ? "is-active" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="budget-modal-title"
      >
        <div className="modal-background" />

        <div className="modal-card">
          <header className="modal-card-head">
            <p
              className="modal-card-title"
              id="budget-modal-title"
            >
              {editingBudget
                ? "Editar presupuesto"
                : "Nuevo presupuesto"}
            </p>

            <button
              type="button"
              className="delete"
              aria-label="Cerrar"
              onClick={closeModal}
              disabled={saving}
            />
          </header>

          <section className="modal-card-body">
            <BudgetForm
              initialData={editingBudget}
              categories={availableCategories}
              month={month}
              saving={saving}
              onSubmit={handleSave}
              onCancel={closeModal}
            />
          </section>
        </div>
      </div>
      {ConfirmDialogElement}
    </>
  );
}
