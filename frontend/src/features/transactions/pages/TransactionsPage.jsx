import { useState } from "react";
import { useTransactions } from "../hooks/useTransactions";
import TransactionTable from "../components/TransactionTable";
import TransactionModal from "../components/TransactionModal";

export default function TransactionsPage() {
  const {
    transactions,
    categories,
    loading,
    saving,
    error,
    addTransaction,
    editTransaction,
    removeTransaction,
  } = useTransactions();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);

  const openCreate = () => {
    setEditingTx(null);
    setIsModalOpen(true);
  };

  const openEdit = (tx) => {
    setEditingTx(tx);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setIsModalOpen(false);
    setEditingTx(null);
  };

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

  const handleDelete = async (id) => {
    await removeTransaction(id);
  };

  return (
    <section className="section">
      <div className="container">
        <div className="level is-mobile mb-5">
          <div className="level-left">
            <div>
              <h1 className="title is-3 mb-1">Mis movimientos</h1>
              <p className="subtitle is-6 has-text-grey">
                Registra gastos o ingresos/ahorros, edítalos o elimínalos
              </p>
            </div>
          </div>
          <div className="level-right">
            <button
              type="button"
              className="button is-primary"
              onClick={openCreate}
            >
              + Nuevo movimiento
            </button>
          </div>
        </div>

        {error && (
          <div className="notification is-danger is-light mb-4">{error}</div>
        )}

        {loading ? (
          <div className="box has-text-centered py-6">
            Cargando movimientos...
          </div>
        ) : (
          <TransactionTable
            transactions={transactions}
            categories={categories}
            onEdit={openEdit}
            onDelete={handleDelete}
          />
        )}

        <TransactionModal
          isOpen={isModalOpen}
          transaction={editingTx}
          categories={categories}
          saving={saving}
          onClose={closeModal}
          onSubmit={handleFormSubmit}
        />
      </div>
    </section>
  );
}
