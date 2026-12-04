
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
  transaction,
  onSave,
  onCancel,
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
    if (transaction) {
      setForm({
        amount: transaction.amount,
        type: transaction.type === 'income' ? 'ingreso' : 'gasto',
        description: transaction.description || '',
        date: String(transaction.transaction_date).slice(0, 10),
        categoryId: transaction.category_id
      });
    } else {
      setForm(initialForm);
    }
  }, [transaction]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm({
      ...form,
      [name]: value
    });

    if (name === 'amount') setAmountError(validateAmount(value));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationError = validateAmount(form.amount);
    setAmountError(validationError);
    if (validationError || categories.length === 0) return;

    const success = await onSave({
      ...form,
      amount: Number(form.amount),
      categoryId: Number(form.categoryId)
    });

    if (success && !transaction) {
      setForm(initialForm);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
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
        <label className="label">Tipo</label>
        <div className="select is-fullwidth">
          <select
            name="type"
            value={form.type}
            onChange={handleChange}
          >
            <option value="ingreso">Ingreso</option>
            <option value="gasto">Gasto</option>
          </select>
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
        <label className="label">Fecha</label>
        <input
          className="input"
          type="date"
          name="date"
          value={form.date}
          onChange={handleChange}
          required
        />
      </div>

      <div className="field">
        <label className="label">Descripción</label>
        <textarea
          className="textarea"
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Descripción del movimiento"
        />
      </div>

      <div className="buttons">
        <button
          className={`button is-primary ${loading ? 'is-loading' : ''}`}
          type="submit"
          disabled={
            loading ||
            categoriesLoading ||
            Boolean(categoriesError) ||
            categories.length === 0
          }
        >
          {transaction ? 'Guardar cambios' : 'Registrar movimiento'}
        </button>

        <button
          className="button"
          type="button"
          onClick={onCancel}
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}
