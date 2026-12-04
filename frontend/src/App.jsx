
import { useState } from 'react';

import { useTransactions } from './features/transactions/hooks/useTransactions';

import TransactionModal from './features/transactions/components/TransactionModal';

import TransactionTable from './features/transactions/components/TransactionTable';

import { useTheme } from './app/useTheme';

export default function App() {
  const { theme, toggleTheme } = useTheme();

  const {
    transactions,
    loading,
    error,
    addTransaction,
    editTransaction,
    removeTransaction
  } = useTransactions();

  const [isOpen, setIsOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  const openNewModal = () => {
    setSelectedTransaction(null);
    setIsOpen(true);
  };

  const openEditModal = (transaction) => {
    setSelectedTransaction(transaction);
    setIsOpen(true);
  };

  const handleSave = async (data) => {
    const success = selectedTransaction
      ? await editTransaction(selectedTransaction.id, data)
      : await addTransaction(data);

    if (success) {
      setIsOpen(false);
      setSelectedTransaction(null);
    }

    return success;
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Deseas eliminar este movimiento?')) {
      await removeTransaction(id);
    }
  };

  return (
    <main className="section">
      <div className="container">
        <div className="level is-flex-wrap-wrap">
          <div className="level-left">
            <div>
              <h1 className="title">Mis transacciones</h1>
              <p className="subtitle">
                Administración de ingresos y gastos
              </p>
            </div>
          </div>

          <div className="level-right">
            <div className="buttons">
              <button
                className="button"
                onClick={toggleTheme}
              >
                Tema: {theme === 'light' ? 'Claro' : 'Oscuro'}
              </button>

              <button
                className="button is-primary"
                onClick={openNewModal}
              >
                + Nueva transacción
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="notification is-danger is-light">
            {error}
          </div>
        )}

        <div className="box">
          <h2 className="title is-5">Historial de movimientos</h2>

          <TransactionTable
            transactions={transactions}
            loading={loading}
            onEdit={openEditModal}
            onDelete={handleDelete}
          />
        </div>

        <TransactionModal
          isOpen={isOpen}
          transaction={selectedTransaction}
          onClose={() => setIsOpen(false)}
          onSave={handleSave}
          loading={loading}
        />
      </div>
    </main>
  );
}
