
import TransactionForm from "./TransactionForm";

export default function TransactionModal({
  isOpen,
  transaction,
  categories = [],
  saving = false,
  onClose,
  onSubmit,
  onSave,
  loading,
  error,
}) {
  const handleSubmit = onSubmit ?? onSave;

  if (!isOpen) return null;

  const isEditing = Boolean(transaction?.id);

  return (
    <div className="modal is-active">
      <div className="modal-background" onClick={onClose} />

      <div className="modal-card">
        <header className="modal-card-head">
          <p className="modal-card-title">
            {isEditing ? "Editar movimiento" : "Nuevo movimiento"}
          </p>

          <button
            type="button"
            className="delete"
            aria-label="close"
            onClick={onClose}
          />
        </header>

        <section className="modal-card-body">
          <TransactionForm
            initialData={transaction}
            categories={categories}
            saving={saving}
            onSubmit={handleSubmit}
            onCancel={onClose}
            loading={loading}
            error={error}
          />
        </section>
      </div>
    </div>
  );
}
