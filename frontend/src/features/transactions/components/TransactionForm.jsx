
import { useState } from "react";

const todayISO = () => new Date().toISOString().slice(0, 10);

const normalizeCategoryType = (type) => {
  const value = String(type || "").toLowerCase();

  if (value === "income" || value === "ingreso") return "ingreso";
  if (value === "expense" || value === "gasto") return "gasto";

  return null;
};

function buildInitialForm(initialData) {
  const rawType = initialData
    ? String(initialData.type || "gasto").toLowerCase()
    : "gasto";

  const normalizedType =
    rawType === "income" || rawType === "ingreso"
      ? "ingreso"
      : "gasto";

  const initialCategoryId =
    initialData?.categoryId ??
    initialData?.category_id ??
    "";

  const rawDate =
    initialData?.date ||
    initialData?.transaction_date ||
    initialData?.created_at ||
    todayISO();

  return {
    type: normalizedType,
    amount: initialData?.amount ?? "",
    categoryId: initialCategoryId,
    date: String(rawDate).slice(0, 10),
    description: initialData?.description || "",
  };
}

export default function TransactionForm({
  initialData = null,
  categories = [],
  saving = false,
  onSubmit,
  onCancel,
}) {
  const [previousInitialData, setPreviousInitialData] =
    useState(initialData);

  const [form, setForm] = useState(() =>
    buildInitialForm(initialData),
  );

  const [formError, setFormError] = useState("");

  // Reiniciar el formulario cuando cambia el movimiento seleccionado.
  if (initialData !== previousInitialData) {
    setPreviousInitialData(initialData);
    setForm(buildInitialForm(initialData));
    setFormError("");
  }

  const filteredCategories = categories.filter((cat) => {
    const categoryType = normalizeCategoryType(cat.type);

    return !categoryType || categoryType === form.type;
  });

  const handleChange = (event) => {
    const { name, value } = event.target;

    if (name === "type") {
      setForm((previous) => ({
        ...previous,
        type: value,
        categoryId: "",
      }));

      setFormError("");
      return;
    }

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setFormError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const numericAmount = Number(form.amount);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setFormError("Escribe un monto mayor que 0.");
      return;
    }

    if (!form.date) {
      setFormError("Selecciona una fecha.");
      return;
    }

    const numericCategoryId = form.categoryId
      ? Number(form.categoryId)
      : null;

    if (
      numericCategoryId !== null &&
      (!Number.isInteger(numericCategoryId) || numericCategoryId <= 0)
    ) {
      setFormError("Selecciona una categoría válida.");
      return;
    }

    const payload = {
      type: form.type,
      amount: numericAmount,
      date: form.date,
      description: form.description.trim(),
      categoryId: numericCategoryId,
    };

    const ok = await onSubmit(payload);

    if (!ok) {
      setFormError(
        "No se pudo guardar el movimiento. Revisa los datos e intenta de nuevo.",
      );
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {formError && (
        <div className="notification is-danger is-light py-2 px-3 mb-4">
          {formError}
        </div>
      )}

      <div className="field">
        <label className="label">Tipo de movimiento</label>

        <div className="control">
          <div className="select is-fullwidth">
            <select
              name="type"
              value={form.type}
              onChange={handleChange}
              disabled={saving}
            >
              <option value="gasto">Gasto</option>
              <option value="ingreso">Ingreso / Ahorro</option>
            </select>
          </div>
        </div>
      </div>

      <div className="columns">
        <div className="column">
          <div className="field">
            <label className="label">Monto</label>

            <div className="control">
              <input
                className="input"
                type="number"
                step="any"
                min="1"
                name="amount"
                placeholder="Ej. 20000"
                value={form.amount}
                onChange={handleChange}
                disabled={saving}
                required
              />
            </div>
          </div>
        </div>

        <div className="column">
          <div className="field">
            <label className="label">Fecha</label>

            <div className="control">
              <input
                className="input"
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
                disabled={saving}
                required
              />
            </div>
          </div>
        </div>
      </div>

      <div className="field">
        <label className="label">Categoría (opcional)</label>

        <div className="control">
          <div className="select is-fullwidth">
            <select
              name="categoryId"
              value={form.categoryId}
              onChange={handleChange}
              disabled={saving}
            >
              <option value="">Sin categoría</option>

              {filteredCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name || cat.title || `Categoría ${cat.id}`}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredCategories.length === 0 && (
          <p className="help">
            Todavía no hay categorías disponibles. Puedes guardar el movimiento
            sin una categoría.
          </p>
        )}
      </div>

      <div className="field">
        <label className="label">
          ¿En qué se gastó o de dónde salió?
        </label>

        <div className="control">
          <input
            className="input"
            type="text"
            name="description"
            placeholder="Ej. Almuerzo, transporte, ahorro..."
            value={form.description}
            onChange={handleChange}
            disabled={saving}
          />
        </div>
      </div>

      <div className="buttons is-right mt-5">
        <button
          type="button"
          className="button is-light"
          onClick={onCancel}
          disabled={saving}
        >
          Cancelar
        </button>

        <button
          type="submit"
          className={`button is-primary ${saving ? "is-loading" : ""}`}
          disabled={saving}
        >
          {initialData ? "Guardar cambios" : "Guardar movimiento"}
        </button>
      </div>
    </form>
  );
}
