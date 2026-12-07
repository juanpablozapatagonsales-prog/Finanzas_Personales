
import { useState } from "react";

const INITIAL_FORM = {
  categoryId: "",
  amount: "",
};

function buildInitialForm(initialData) {
  return {
    categoryId: initialData?.categoryId
      ? String(initialData.categoryId)
      : "",
    amount: initialData?.amount ?? "",
  };
}

export default function BudgetForm({
  initialData = null,
  categories = [],
  month,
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

  // Reiniciar el formulario cuando cambia el presupuesto seleccionado.
  if (initialData !== previousInitialData) {
    setPreviousInitialData(initialData);
    setForm(
      initialData ? buildInitialForm(initialData) : INITIAL_FORM,
    );
    setFormError("");
  }

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setFormError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const amountText = String(form.amount).trim();

    if (
      !/^\d+(?:\.\d{1,2})?$/.test(amountText) ||
      !Number.isFinite(Number(amountText)) ||
      Number(amountText) < 0 ||
      Number(amountText) > 999999999999.99
    ) {
      setFormError(
        "El presupuesto debe ser un monto válido, no negativo y con máximo dos decimales.",
      );
      return;
    }

    const payload = initialData
      ? { amount: Number(amountText) }
      : {
          categoryId: Number(form.categoryId),
          month,
          amount: Number(amountText),
        };

    if (
      !initialData &&
      (!Number.isInteger(payload.categoryId) || payload.categoryId <= 0)
    ) {
      setFormError("Selecciona una categoría de gasto.");
      return;
    }

    const ok = await onSubmit(payload);

    if (!ok) {
      setFormError(
        "No se pudo guardar el presupuesto. Revisa los datos e intenta de nuevo.",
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

      {!initialData ? (
        <div className="field">
          <label className="label" htmlFor="budget-category">
            Categoría de gasto
          </label>

          <div className="control">
            <div className="select is-fullwidth">
              <select
                id="budget-category"
                name="categoryId"
                value={form.categoryId}
                onChange={handleChange}
                disabled={saving}
                required
              >
                <option value="">Selecciona una categoría</option>

                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {categories.length === 0 && (
            <p className="help">
              No hay categorías disponibles para crear un presupuesto.
            </p>
          )}
        </div>
      ) : (
        <div className="field">
          <label className="label">Categoría</label>

          <div className="control">
            <input
              className="input"
              value={initialData.categoryName || ""}
              disabled
              readOnly
            />
          </div>
        </div>
      )}

      <div className="field">
        <label className="label" htmlFor="budget-month">
          Mes del presupuesto
        </label>

        <div className="control">
          <input
            id="budget-month"
            className="input"
            type="month"
            value={initialData?.month || month}
            disabled
            readOnly
          />
        </div>

        <p className="help">
          {initialData
            ? "El mes del presupuesto no se puede modificar."
            : "El presupuesto se creará para el mes seleccionado."}
        </p>
      </div>

      <div className="field">
        <label className="label" htmlFor="budget-amount">
          Monto del presupuesto
        </label>

        <div className="control">
          <input
            id="budget-amount"
            className="input"
            type="number"
            name="amount"
            placeholder="Ej. 600000"
            value={form.amount}
            onChange={handleChange}
            min="0"
            max="999999999999.99"
            step="0.01"
            disabled={saving}
            required
          />
        </div>

        <p className="help">
          Puedes establecer un presupuesto de cero o un monto mayor.
        </p>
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
          disabled={saving || (!initialData && categories.length === 0)}
        >
          {initialData ? "Guardar cambios" : "Crear presupuesto"}
        </button>
      </div>
    </form>
  );
}
