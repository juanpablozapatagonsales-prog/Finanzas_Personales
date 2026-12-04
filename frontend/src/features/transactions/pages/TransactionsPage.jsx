
import { useState } from "react";

import SiteHeader from "../../../shared/components/SiteHeader.jsx";
import { useTransactions } from "../hooks/useTransactions.js";
import TransactionModal from "../components/TransactionModal.jsx";
import TransactionTable from "../components/TransactionTable.jsx";

export default function TransactionsPage() {
  const {
    transactions,
    pagination,
    loading,
    error,
    formError,
    addTransaction,
    editTransaction,
    removeTransaction,
    clearFormError,
    refreshTransactions,
  } = useTransactions();

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [saving, setSaving] = useState(false);

  const openNewTransaction = () => {
    clearFormError();
    setSelectedTransaction(null);
    setModalOpen(true);
  };

  const openEditTransaction = (transaction) => {
    clearFormError();
    setSelectedTransaction(transaction);
    setModalOpen(true);
  };

  const closeModal = () => {
    clearFormError();
    setModalOpen(false);
    setSelectedTransaction(null);
  };

  const handleSave = async (data) => {
    setSaving(true);

    const success = selectedTransaction
      ? await editTransaction(selectedTransaction.id, data)
      : await addTransaction(data);

    setSaving(false);

    if (success) closeModal();

    return success;
  };

  const handleDelete = async (id) => {
    if (window.confirm("¿Estás seguro de eliminar este movimiento?")) {
      await removeTransaction(id);
    }
  };

  return (
    <>
      <SiteHeader variant="app" />

      <main className="section">
        <div className="container">
          <div className="level">
            <div className="level-left">
              <div>
                <h1 className="title is-3">Mis movimientos</h1>
                <p className="subtitle is-6">
                  Administra tus ingresos y gastos.
                </p>
              </div>
            </div>

            <div className="level-right">
              <button
                className="button is-primary"
                onClick={openNewTransaction}
              >
                + Nuevo movimiento
              </button>
            </div>
          </div>

          {error && (
            <div className="notification is-danger is-light" role="alert">
              {error}
            </div>
          )}

          <div className="box">
            <TransactionTable
              transactions={transactions}
              onEdit={openEditTransaction}
              onDelete={handleDelete}
              loading={loading}
            />
          </div>

          {pagination && (
            <div className="level">
              <div className="level-left">
                <p>
                  Página {pagination.page} de {pagination.totalPages}
                  {" · "}
                  {pagination.total} movimientos
                </p>
              </div>

              <div className="level-right">
                <div className="buttons">
                  <button
                    className="button"
                    disabled={pagination.page <= 1 || loading}
                    onClick={() =>
                      refreshTransactions(pagination.page - 1)
                    }
                  >
                    Anterior
                  </button>

                  <button
                    className="button"
                    disabled={
                      pagination.page >= pagination.totalPages || loading
                    }
                    onClick={() =>
                      refreshTransactions(pagination.page + 1)
                    }
                  >
                    Siguiente
                  </button>
                </div>
              </div>
            </div>
          )}

          <TransactionModal
            isOpen={modalOpen}
            transaction={selectedTransaction}
            onClose={closeModal}
            onSave={handleSave}
            loading={saving}
            error={formError}
          />
        </div>
      </main>
    </>
  );
}
