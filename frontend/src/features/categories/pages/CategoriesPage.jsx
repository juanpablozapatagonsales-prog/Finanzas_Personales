
import { useMemo, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  ArrowDownCircle,
  ArrowUpCircle,
  Tag,
} from "lucide-react";

import { useCategories } from "../hooks/useCategories.js";
import CategoryForm from "../components/CategoryForm.jsx";
import CategoryReassignmentModal from "../components/CategoryReassignmentModal.jsx";

import { useAuth } from "../../auth/hooks/useAuth.js";
import SiteHeader from "../../../shared/components/SiteHeader.jsx";
import { formatMoney } from "../../../shared/utils/format.js";
import { useConfirm } from "../../../shared/hooks/useConfirm.js";

export default function CategoriesPage({ embedded = false }) {
  const {
    categories,
    loading,
    saving,
    error,
    success,
    addCategory,
    editCategory,
    removeCategory,
    reassignCategoryTransactions,
    loadCategories,
    clearMessages,
  } = useCategories();

  const { user } = useAuth();
  const { confirm, ConfirmDialogElement } = useConfirm();
  const currency = user?.currency || "COP";

  const PageWrapper = embedded ? "div" : "main";

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [search, setSearch] = useState("");
  const [deleteConflict, setDeleteConflict] = useState(null);

  const filteredCategories = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return categories;

    return categories.filter((category) =>
      category.name.toLowerCase().includes(term),
    );
  }, [categories, search]);

  const expenseCategories = filteredCategories.filter(
    (category) => category.type === "expense",
  );

  const incomeCategories = filteredCategories.filter(
    (category) => category.type === "income",
  );

  const totalExpenses = categories.filter(
    (category) => category.type === "expense",
  ).length;

  const totalIncome = categories.filter(
    (category) => category.type === "income",
  ).length;

  const openCreate = () => {
    clearMessages();
    setEditingCategory(null);
    setIsModalOpen(true);
  };

  const openEdit = (category) => {
    clearMessages();
    setEditingCategory(category);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setIsModalOpen(false);
    setEditingCategory(null);
  };

  const handleSave = async (payload) => {
    const ok = editingCategory?.id
      ? await editCategory(editingCategory.id, payload)
      : await addCategory(payload);

    if (ok) {
      setIsModalOpen(false);
      setEditingCategory(null);
    }

    return ok;
  };

  const handleDelete = async (category) => {
    await confirm({
      title: "Eliminar categoría",
      message: `¿Seguro que deseas eliminar la categoría "${category.name}"? Esta operación no se puede deshacer.`,
      onConfirm: async () => {
        clearMessages();
        const result = await removeCategory(category.id);

        if (result?.conflict) {
          setDeleteConflict({
            category,
            transactionsCount: result.transactionsCount,
          });
        }
      },
    });
  };

  const handleReassignAndDelete = async (targetCategoryId) => {
    if (!deleteConflict) return;

    const categoryId = deleteConflict.category.id;
    const reassignment = await reassignCategoryTransactions(
      categoryId,
      targetCategoryId,
    );

    if (!reassignment) {
      setDeleteConflict(null);
      return;
    }

    const deletion = await removeCategory(categoryId);

    if (deletion === true) {
      setDeleteConflict(null);
      await loadCategories();
      return;
    }

    if (deletion?.conflict) {
      setDeleteConflict((current) =>
        current
          ? {
              ...current,
              transactionsCount: deletion.transactionsCount,
            }
          : current,
      );
      return;
    }

    setDeleteConflict(null);
  };

  const reassignmentTargets = deleteConflict
    ? categories.filter(
        (category) =>
          String(category.id) !== String(deleteConflict.category.id) &&
          category.type === deleteConflict.category.type,
      )
    : [];

  const renderCategory = (category) => {
    const monthlyLimit =
      category.monthly_limit ?? category.monthlyLimit;

    const hasLimit =
      category.type === "expense" &&
      monthlyLimit !== null &&
      monthlyLimit !== undefined;

    return (
      <div
        key={category.id}
        className="column is-12-mobile is-6-tablet is-4-desktop"
      >
        <article className="box h-100">
          <div className="is-flex is-justify-content-space-between is-align-items-flex-start mb-4">
            <div className="is-flex is-align-items-center">
              <span
                aria-hidden="true"
                style={{
                  display: "inline-block",
                  width: ".8125rem",
                  height: ".8125rem",
                  borderRadius: ".25rem",
                  backgroundColor: category.color || "#94A3B8",
                  marginRight: 10,
                  flexShrink: 0,
                }}
              />

              <div>
                <h3 className="title is-6 mb-1">
                  {category.name}
                </h3>

                <span className="is-size-7 has-text-grey">
                  ID #{category.id}
                </span>
              </div>
            </div>

            <span
              className={`tag ${
                category.type === "expense"
                  ? "is-danger is-light"
                  : "is-success is-light"
              }`}
            >
              {category.type === "expense" ? "Gasto" : "Ingreso"}
            </span>
          </div>

          <div
            className="mb-4 p-3"
            style={{
              background: "var(--bulma-background, #f5f5f5)",
              borderRadius: 8,
            }}
          >
            <p className="is-size-7 has-text-grey mb-1">
              {category.type === "expense"
                ? "Límite mensual"
                : "Tipo de categoría"}
            </p>

            <p className="title is-5 mb-0">
              {hasLimit
                ? formatMoney(monthlyLimit, currency)
                : category.type === "expense"
                  ? "Sin límite"
                  : "Ingreso"}
            </p>
          </div>

          <div className="buttons mb-0">
            <button
              type="button"
              className="button is-small is-info is-light"
              onClick={() => openEdit(category)}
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
              onClick={() => handleDelete(category)}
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
    );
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
                  Categorías
                </h2>

                <p className="subtitle is-6">
                  Organiza tus ingresos y gastos.
                </p>
              </div>
            </div>

            <div className="level-right">
              <button
                type="button"
                className="button is-primary"
                onClick={openCreate}
                disabled={saving}
              >
                <span className="icon">
                  <Plus size={17} />
                </span>
                <span>Nueva categoría</span>
              </button>
            </div>
          </div>

          {/* RESUMEN */}
          <div className="columns is-multiline mb-3">
            <div className="column is-6-tablet">
              <div className="box">
                <div className="is-flex is-align-items-center">
                  <Tag size={23} className="has-text-primary mr-3" />

                  <div>
                    <p className="heading">Total de categorías</p>
                    <p className="title is-4 mb-0">
                      {categories.length}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="column is-6-tablet">
              <div className="box">
                <div className="is-flex is-align-items-center">
                  <div className="mr-3">
                    <ArrowDownCircle
                      size={23}
                      className="has-text-danger"
                    />
                    <ArrowUpCircle
                      size={23}
                      className="has-text-success ml-1"
                    />
                  </div>

                  <div>
                    <p className="heading">Gastos / Ingresos</p>
                    <p className="title is-4 mb-0">
                      {totalExpenses} / {totalIncome}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* BÚSQUEDA */}
          <div className="box mb-5">
            <div className="field mb-0">
              <label className="label" htmlFor="category-search">
                Buscar categoría
              </label>

              <div className="control has-icons-left">
                <input
                  id="category-search"
                  className="input"
                  type="search"
                  placeholder="Ej. Alimentación, transporte..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />

                <span className="icon is-left">
                  <Search size={17} />
                </span>
              </div>
            </div>
          </div>

          {/* MENSAJES */}
          {error && (
            <div className="notification is-warning is-light is-flex is-align-items-center is-justify-content-space-between" role="alert">
              <p className="mb-0 pr-4">{error}</p>
              <button
                type="button"
                className="delete"
                aria-label="Cerrar aviso"
                onClick={clearMessages}
              />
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
                Cargando categorías...
              </p>
            </div>
          )}

          {/* LISTADO */}
          {!loading && (
            <>
              <section className="mb-6">
                <div className="is-flex is-align-items-center mb-4">
                  <ArrowDownCircle
                    size={22}
                    className="has-text-danger mr-2"
                  />

                  <h3 className="title is-5 mb-0">
                    Categorías de gastos
                  </h3>

                  <span className="tag is-danger is-light ml-3">
                    {expenseCategories.length}
                  </span>
                </div>

                <div className="columns is-multiline">
                  {expenseCategories.map(renderCategory)}
                </div>

                {expenseCategories.length === 0 && (
                  <div className="box has-text-centered py-5">
                    <p className="has-text-grey">
                      {search
                        ? "No se encontraron categorías de gastos."
                        : "Todavía no tienes categorías de gastos."}
                    </p>
                  </div>
                )}
              </section>

              <section className="mb-6">
                <div className="is-flex is-align-items-center mb-4">
                  <ArrowUpCircle
                    size={22}
                    className="has-text-success mr-2"
                  />

                  <h3 className="title is-5 mb-0">
                    Categorías de ingresos
                  </h3>

                  <span className="tag is-success is-light ml-3">
                    {incomeCategories.length}
                  </span>
                </div>

                <div className="columns is-multiline">
                  {incomeCategories.map(renderCategory)}
                </div>

                {incomeCategories.length === 0 && (
                  <div className="box has-text-centered py-5">
                    <p className="has-text-grey">
                      {search
                        ? "No se encontraron categorías de ingresos."
                        : "Todavía no tienes categorías de ingresos."}
                    </p>
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </PageWrapper>

      {/* MODAL */}
      <div
        className={`modal ${isModalOpen ? "is-active" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="category-modal-title"
      >
        <div className="modal-background" />

        <div className="modal-card">
          <header className="modal-card-head">
            <p
              className="modal-card-title"
              id="category-modal-title"
            >
              {editingCategory
                ? "Editar categoría"
                : "Nueva categoría"}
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
            <CategoryForm
              initialData={editingCategory}
              saving={saving}
              onSubmit={handleSave}
              onCancel={closeModal}
            />
          </section>
        </div>
      </div>
      {ConfirmDialogElement}
      {deleteConflict && (
        <CategoryReassignmentModal
          isOpen
          category={deleteConflict.category}
          transactionsCount={deleteConflict.transactionsCount}
          targetCategories={reassignmentTargets}
          loading={saving}
          onCancel={() => setDeleteConflict(null)}
          onReassign={handleReassignAndDelete}
        />
      )}
    </>
  );
}
