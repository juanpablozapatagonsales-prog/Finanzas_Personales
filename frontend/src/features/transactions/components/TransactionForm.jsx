
import { useEffect, useState } from 'react';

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
  loading
}) {
  const [form, setForm] = useState(initialForm);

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
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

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
      <div className="field">
        <label className="label">Monto</label>
        <input
          className="input"
          type="number"
          name="amount"
          min="0.01"
          step="0.01"
          value={form.amount}
          onChange={handleChange}
          required
        />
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
        <label className="label">Categoría (ID)</label>
        <input
          className="input"
          type="number"
          name="categoryId"
          min="1"
          value={form.categoryId}
          onChange={handleChange}
          required
        />
        <p className="help">
          Introduce el ID de una categoría de tu usuario.
        </p>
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
          disabled={loading}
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
