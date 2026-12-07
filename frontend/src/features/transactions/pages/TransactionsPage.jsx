
import { useState } from "react";

import SiteHeader from "../../../shared/components/SiteHeader.jsx";
import { useConfirm } from "../../../shared/hooks/useConfirm.js";
import { useTransactions } from "../hooks/useTransactions";
import TransactionTable from "../components/TransactionTable";
import TransactionModal from "../components/TransactionModal";

const INITIAL_FILTERS = {
  startDate: "",
  endDate: "",
  type: "",
  categoryId: "",
  search: "",
};

// Formato de moneda colombiana.
const formatMoney = (value) =>
  new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

export default function TransactionsPage() {
  const { confirm, ConfirmDialogElement } = useConfirm();

  const {
    transactions,
    categories,
    filters,
    summary,
    loading,
    saving,
    error,
    applyFilters,
    clearFilters,
    addTransaction,
    editTransaction,
    removeTransaction,
  } = useTransactions();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);

  const [filterForm, setFilterForm] = useState(() => ({
    ...INITIAL_FILTERS,
    categoryId: filters.categoryId,
  }));
  const [filterError, setFilterError] = useState("");

  // Actualizar los campos del formulario.
  const handleFilterChange = (event) => {
    const { name, value } = event.target;

    setFilterForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Aplicar filtros mediante la API.
  const handleFilterSubmit = (event) => {
    event.preventDefault();
    setFilterError("");

    if (
      filterForm.startDate &&
      filterForm.endDate &&
      filterForm.startDate > filterForm.endDate
    ) {
      setFilterError(
        "La fecha inicial no puede ser posterior a la fecha final.",
      );
      return;
    }

    applyFilters(filterForm);
  };

  // Limpiar todos los filtros.
  const handleClearFilters = () => {
    setFilterForm({ ...INITIAL_FILTERS });
    setFilterError("");
    clearFilters();
  };

  // Abrir modal para crear.
  const openCreate = () => {
    setEditingTx(null);
    setIsModalOpen(true);
  };

  // Abrir modal para editar.
  const openEdit = (tx) => {
    setEditingTx(tx);
    setIsModalOpen(true);
  };

  // Cerrar modal.
  const closeModal = () => {
    if (saving) return;

    setIsModalOpen(false);
    setEditingTx(null);
  };

  // Guardar o actualizar movimiento.
  const handleFormSubmit = async (payload) => {
    const ok = editingTx?.id
      ? await editTransaction(editingTx.id, payload)
      : await addTransaction(payload);

    if (ok) {
      setIsModalOpen(false);
      setEditingTx(null);
    }

    return ok;
  };

  // Eliminar movimiento.
  const handleDelete = async (id) => {
    await confirm({
      title: "Eliminar movimiento",
      message:
        "¿Seguro que deseas eliminar este movimiento? Esta operación no se puede deshacer.",
      onConfirm: async () => {
        await removeTransaction(id);
      },
    });
  };

  // Detectar si existen filtros aplicados.
  const hasActiveFilters = Object.values(filters).some(
    (value) => String(value).trim() !== "",
  );

  return (
    <>
      {/* NAVEGACIÓN PRINCIPAL */}
      <SiteHeader variant="app" />

      <section className="section fp-page-section">
        <div className="container">

          {/* ENCABEZADO */}
          <div className="level fp-page-header mb-5">
            <div className="level-left">
              <div>
                <h1 className="title is-3 mb-1">
                  Mis movimientos
                </h1>

                <p className="subtitle is-6 has-text-grey">
                  Consulta y administra tus ingresos y gastos.
                </p>
              </div>
            </div>

            <div className="level-right">
              <button
                type="button"
                className="button is-primary"
                onClick={openCreate}
              >
                <span className="icon">
                  <i className="fas fa-plus" />
                </span>
                <span>Nuevo movimiento</span>
              </button>
            </div>
          </div>

          {/* PANEL DE FILTROS */}
          <div className="box mb-5">
            <div className="mb-4">
              <h2 className="title is-5 mb-1">
                <span className="icon has-text-primary">
                  <i className="fas fa-filter" />
                </span>
                Filtrar movimientos
              </h2>

              <p className="is-size-7 has-text-grey">
                Busca operaciones por fecha, tipo, categoría o descripción.
              </p>
            </div>

            <form className="fp-filter-form" onSubmit={handleFilterSubmit}>
              <div className="columns is-multiline">

                {/* FECHA INICIAL */}
                <div className="column is-12-mobile is-6-tablet is-3-desktop">
                  <div className="field">
                    <label className="label" htmlFor="startDate">
                      Fecha inicial
                    </label>

                    <div className="control">
                      <input
                        id="startDate"
                        name="startDate"
                        type="date"
                        className="input"
                        value={filterForm.startDate}
                        onChange={handleFilterChange}
                        max={filterForm.endDate || undefined}
                      />
                    </div>
                  </div>
                </div>

                {/* FECHA FINAL */}
                <div className="column is-12-mobile is-6-tablet is-3-desktop">
                  <div className="field">
                    <label className="label" htmlFor="endDate">
                      Fecha final
                    </label>

                    <div className="control">
                      <input
                        id="endDate"
                        name="endDate"
                        type="date"
                        className="input"
                        value={filterForm.endDate}
                        onChange={handleFilterChange}
                        min={filterForm.startDate || undefined}
                      />
                    </div>
                  </div>
                </div>

                {/* TIPO DE MOVIMIENTO */}
                <div className="column is-12-mobile is-6-tablet is-3-desktop">
                  <div className="field">
                    <label className="label" htmlFor="type">
                      Tipo de movimiento
                    </label>

                    <div className="control">
                      <div className="select is-fullwidth">
                        <select
                          id="type"
                          name="type"
                          value={filterForm.type}
                          onChange={handleFilterChange}
                        >
                          <option value="">Todos los tipos</option>
                          <option value="income">Ingresos</option>
                          <option value="expense">Gastos</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* CATEGORÍA */}
                <div className="column is-12-mobile is-6-tablet is-3-desktop">
                  <div className="field">
                    <label className="label" htmlFor="categoryId">
                      Categoría
                    </label>

                    <div className="control">
                      <div className="select is-fullwidth">
                        <select
                          id="categoryId"
                          name="categoryId"
                          value={filterForm.categoryId}
                          onChange={handleFilterChange}
                        >
                          <option value="">
                            Todas las categorías
                          </option>

                          {categories.map((category) => (
                            <option
                              key={category.id}
                              value={category.id}
                            >
                              {category.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* BÚSQUEDA POR DESCRIPCIÓN */}
                <div className="column is-12">
                  <div className="field">
                    <label className="label" htmlFor="search">
                      Buscar por descripción
                    </label>

                    <div className="control has-icons-left">
                      <input
                        id="search"
                        name="search"
                        type="search"
                        className="input"
                        placeholder="Ejemplo: mercado, transporte, salario..."
                        value={filterForm.search}
                        onChange={handleFilterChange}
                        maxLength={255}
                      />

                      <span className="icon is-left">
                        <i className="fas fa-search" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* VALIDACIÓN DE FECHAS */}
              {filterError && (
                <div className="notification is-danger is-light py-3">
                  {filterError}
                </div>
              )}

              {/* BOTONES */}
              <div className="field is-grouped is-grouped-right is-grouped-multiline fp-filter-actions mb-0">
                <div className="control">
                  <button
                    type="button"
                    className="button is-light"
                    onClick={handleClearFilters}
                  >
                    <span className="icon">
                      <i className="fas fa-eraser" />
                    </span>

                    <span>Limpiar filtros</span>
                  </button>
                </div>

                <div className="control">
                  <button
                    type="submit"
                    className="button is-primary"
                    disabled={loading}
                  >
                    <span className="icon">
                      <i className="fas fa-filter" />
                    </span>

                    <span>Aplicar filtros</span>
                  </button>
                </div>
              </div>
            </form>
          </div>

          {/* ERRORES DE LA API */}
          {error && (
            <div className="notification is-danger is-light mb-4">
              {error}
            </div>
          )}

          {/* RESUMEN DE MOVIMIENTOS */}
          {!loading && (
            <div className="columns is-multiline mb-3">

              <div className="column is-6-mobile is-3-desktop">
                <div className="box">
                  <p className="heading">
                    Movimientos encontrados
                  </p>

                  <p className="title is-4">
                    {summary.count}
                  </p>
                </div>
              </div>

              <div className="column is-6-mobile is-3-desktop">
                <div className="box">
                  <p className="heading">
                    Ingresos
                  </p>

                  <p className="title is-5 has-text-success">
                    {formatMoney(summary.income)}
                  </p>
                </div>
              </div>

              <div className="column is-6-mobile is-3-desktop">
                <div className="box">
                  <p className="heading">
                    Gastos
                  </p>

                  <p className="title is-5 has-text-danger">
                    {formatMoney(summary.expenses)}
                  </p>
                </div>
              </div>

              <div className="column is-6-mobile is-3-desktop">
                <div className="box">
                  <p className="heading">
                    Balance
                  </p>

                  <p
                    className={`title is-5 ${
                      summary.balance >= 0
                        ? "has-text-success"
                        : "has-text-danger"
                    }`}
                  >
                    {formatMoney(summary.balance)}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TABLA DE TRANSACCIONES */}
          {loading ? (
            <div className="box has-text-centered py-6">
              <span className="icon is-large has-text-primary">
                <i className="fas fa-spinner fa-pulse fa-2x" />
              </span>

              <p className="has-text-grey mt-3">
                Cargando movimientos...
              </p>
            </div>
          ) : (
            <TransactionTable
              transactions={transactions}
              categories={categories}
              hasActiveFilters={hasActiveFilters}
              onEdit={openEdit}
              onDelete={handleDelete}
            />
          )}

          {/* MODAL CRUD */}
          <TransactionModal
            isOpen={isModalOpen}
            transaction={editingTx}
            categories={categories}
            saving={saving}
            onClose={closeModal}
            onSubmit={handleFormSubmit}
          />
          {ConfirmDialogElement}
        </div>
      </section>
    </>
  );
}
