
import { useEffect, useState } from "react";

const todayISO = () => new Date().toISOString().slice(0, 10);

const INITIAL_FORM = {
  type: "gasto",
  amount: "",
  categoryId: "",
  date: todayISO(),
  description: "",
};

const normalizeCategoryType = (type) => {
  const value = String(type || "").toLowerCase();

  if (value === "income" || value === "ingreso") return "ingreso";
  if (value === "expense" || value === "gasto") return "gasto";

  return null;
import { useEffect, useState } from 'react';
import { getCategories } from '../services/categoriesService.js';

const MAX_AMOUNT = '999999999999.99';

function validateAmount(value) {
  const amountText = String(value).trim();

  if (!amountText) return 'El monto es obligatorio.';
  if (!/^\d+(?:\.\d+)?$/.test(amountText)) {
    return 'Ingresa un monto válido.';
  }

  const amount = Number(amountText);
  if (amount <= 0) return 'El monto debe ser mayor que cero.';
  if (amount > Number(MAX_AMOUNT)) {
    return `El monto no puede superar ${MAX_AMOUNT}.`;
  }
  if ((amountText.split('.')[1] || '').length > 2) {
    return 'El monto puede tener máximo 2 decimales.';
  }

  return '';
}

const initialForm = {
  amount: '',
  type: 'gasto',
  description: '',
  date: new Date().toISOString().slice(0, 10),
  categoryId: ''
};

export default function TransactionForm({
  initialData = null,
  categories = [],
  saving = false,
  onSubmit,
  onCancel,
}) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState("");

  const filteredCategories = categories.filter((cat) => {
    const categoryType = normalizeCategoryType(cat.type);

    return !categoryType || categoryType === form.type;
  });
  loading,
  error
}) {
  const [form, setForm] = useState(initialForm);
  const [amountError, setAmountError] = useState('');
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState('');

  useEffect(() => {
    let active = true;

    getCategories()
      .then((data) => {
        if (!Array.isArray(data.categories)) {
          throw new Error('No se pudo cargar la lista de categorías.');
        }
        if (active) setCategories(data.categories);
      })
      .catch((err) => {
        if (active) {
          setCategoriesError(err.message || 'No se pudieron cargar las categorías.');
        }
      })
      .finally(() => {
        if (active) setCategoriesLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const rawType = initialData
      ? String(initialData.type || "gasto").toLowerCase()
      : "gasto";

    const normalizedType =
      rawType === "income" || rawType === "ingreso"
        ? "ingreso"
        : "gasto";

    const initialCategoryId =
      initialData?.categoryId ?? initialData?.category_id ?? "";

    const rawDate =
      initialData?.date ||
      initialData?.transaction_date ||
      initialData?.created_at ||
      todayISO();

    setForm({
      type: normalizedType,
      amount: initialData?.amount ?? "",
      categoryId: initialCategoryId,
      date: String(rawDate).slice(0, 10),
      description: initialData?.description || "",
    });

    setFormError("");
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "type") {
      setForm((prev) => ({
        ...prev,
        type: value,
        categoryId: "",
      }));

      setFormError("");
      return;
    }

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setFormError("");
    if (name === 'amount') setAmountError(validateAmount(value));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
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
    const validationError = validateAmount(form.amount);
    setAmountError(validationError);
    if (validationError || categories.length === 0) return;

    const success = await onSave({
      ...form,
      amount: Number(form.amount),
      categoryId: Number(form.categoryId)
    });

    const ok = await onSubmit(payload);

    if (!ok) {
      setFormError(
        "No se pudo guardar el movimiento. Revisa los datos e intenta de nuevo."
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
      {error && (
        <div className="notification is-danger is-light" role="alert">
          {error}
        </div>
      )}

      <div className="field">
        <label className="label">Monto</label>
        <input
          className="input"
          type="number"
          name="amount"
          min="0.01"
          max={MAX_AMOUNT}
          step="0.01"
          value={form.amount}
          onChange={handleChange}
        />
        {amountError && <p className="help is-danger">{amountError}</p>}
      </div>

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
      <div className="field">
        <label className="label">Categoría</label>
        {categoriesLoading ? (
          <p className="help">Cargando categorías...</p>
        ) : categoriesError ? (
          <p className="help is-danger" role="alert">{categoriesError}</p>
        ) : categories.length === 0 ? (
          <p className="help">
            No tienes categorías disponibles para registrar movimientos.
          </p>
        ) : (
          <div className="select is-fullwidth">
            <select
              name="categoryId"
              value={form.categoryId}
              onChange={handleChange}
              required
            >
              <option value="">Selecciona una categoría</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name} ({category.type === 'income' ? 'Ingreso' : 'Gasto'})
                </option>
              ))}
            </select>
          </div>
        )}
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
          className={`button is-primary ${loading ? 'is-loading' : ''}`}
          type="submit"
          disabled={
            loading ||
            categoriesLoading ||
            Boolean(categoriesError) ||
            categories.length === 0
          }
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
