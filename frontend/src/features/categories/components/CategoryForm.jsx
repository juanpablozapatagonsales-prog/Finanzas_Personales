
import { useState } from "react";

const INITIAL_FORM = {
  name: "",
  type: "expense",
  monthlyLimit: "",
  color: "#06B6C4",
};

function buildInitialForm(initialData) {
  if (!initialData) return INITIAL_FORM;

  return {
    name: initialData.name || "",
    type: initialData.type || "expense",
    monthlyLimit:
      initialData.monthly_limit ??
      initialData.monthlyLimit ??
      "",
    color: initialData.color || "#06B6C4",
  };
}

export default function CategoryForm({
  initialData = null,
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

  // Reiniciar el formulario cuando cambia la categoría seleccionada.
  if (initialData !== previousInitialData) {
    setPreviousInitialData(initialData);
    setForm(buildInitialForm(initialData));
    setFormError("");
  }

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "type" && value === "income"
        ? { monthlyLimit: "" }
        : {}),
    }));

    setFormError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const name = form.name.trim();

    if (!name) {
      setFormError("Escribe el nombre de la categoría.");
      return;
    }

    if (name.length > 80) {
      setFormError("El nombre no puede superar los 80 caracteres.");
      return;
    }

    let monthlyLimit = null;

    if (form.type === "expense" && form.monthlyLimit !== "") {
      monthlyLimit = Number(form.monthlyLimit);

      if (!Number.isFinite(monthlyLimit) || monthlyLimit < 0) {
        setFormError("El límite mensual debe ser un número válido.");
        return;
      }

      if (monthlyLimit > 999999999999.99) {
        setFormError("El límite mensual supera el máximo permitido.");
        return;
      }

      if (
        !/^\d+(?:\.\d{1,2})?$/.test(String(form.monthlyLimit).trim())
      ) {
        setFormError("El límite mensual admite máximo dos decimales.");
        return;
      }
    }

    const payload = {
      name,
      type: form.type,
      monthlyLimit,
      color: form.color || null,
    };

    const ok = await onSubmit(payload);

    if (!ok) {
      setFormError("No se pudo guardar la categoría. Revisa los datos.");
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
        <label className="label" htmlFor="category-name">
          Nombre de la categoría
        </label>

        <div className="control">
          <input
            id="category-name"
            className="input"
            type="text"
            name="name"
            placeholder="Ej. Entretenimiento"
            value={form.name}
            onChange={handleChange}
            maxLength={80}
            disabled={saving}
            required
          />
        </div>
      </div>

      <div className="field">
        <label className="label" htmlFor="category-type">
          Tipo de categoría
        </label>

        <div className="control">
          <div className="select is-fullwidth">
            <select
              id="category-type"
              name="type"
              value={form.type}
              onChange={handleChange}
              disabled={saving}
            >
              <option value="expense">Gasto</option>
              <option value="income">Ingreso</option>
            </select>
          </div>
        </div>
      </div>

      {form.type === "expense" && (
        <div className="field">
          <label className="label" htmlFor="category-limit">
            Límite mensual (opcional)
          </label>

          <div className="control">
            <input
              id="category-limit"
              className="input"
              type="number"
              name="monthlyLimit"
              placeholder="Ej. 300000"
              value={form.monthlyLimit}
              onChange={handleChange}
              min="0"
              max="999999999999.99"
              step="0.01"
              disabled={saving}
            />
          </div>

          <p className="help">
            Este límite permite controlar cuánto gastas en esta categoría.
          </p>
        </div>
      )}

      <div className="field">
        <label className="label" htmlFor="category-color">
          Color de identificación
        </label>

        <div className="control is-flex is-align-items-center">
          <input
            id="category-color"
            type="color"
            name="color"
            value={form.color}
            onChange={handleChange}
            disabled={saving}
            aria-label="Seleccionar color de categoría"
            style={{
              width: "3.5rem",
              height: "2.75rem",
              padding: ".1875rem",
              border: "1px solid var(--bulma-border, #dbdbdb)",
              borderRadius: ".375rem",
              background: "transparent",
              cursor: saving ? "not-allowed" : "pointer",
            }}
          />

          <span className="ml-3 is-size-7 has-text-grey">
            {form.color}
          </span>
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
          {initialData ? "Guardar cambios" : "Crear categoría"}
        </button>
      </div>
    </form>
  );
}
