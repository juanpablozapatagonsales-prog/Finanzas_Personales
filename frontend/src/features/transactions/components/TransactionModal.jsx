
import TransactionForm from './TransactionForm';

export default function TransactionModal({
  isOpen,
  transaction,
  onClose,
  onSave,
  loading,
  error
}) {
  if (!isOpen) return null;

  return (
    <div className="modal is-active">
      <div
        className="modal-background"
        onClick={onClose}
      />

      <div className="modal-card">
        <header className="modal-card-head">
          <p className="modal-card-title">
            {transaction ? 'Editar movimiento' : 'Nuevo movimiento'}
          </p>

          <button
            className="delete"
            type="button"
            aria-label="Cerrar"
            onClick={onClose}
          />
        </header>

        <section className="modal-card-body">
          <TransactionForm
            transaction={transaction}
            onSave={onSave}
            onCancel={onClose}
            loading={loading}
            error={error}
          />
        </section>
      </div>
    </div>
  );
}
