const formatMoney = (value) => {
  const num = Number(value) || 0;
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(num);
};

const formatDate = (item) => {
  const raw = item.date || item.transaction_date || item.created_at;
  if (!raw) return "-";
  return String(raw).slice(0, 10);
};

const getTypeLabel = (type) => {
  const normalized = String(type || "").toLowerCase();
  if (normalized === "income" || normalized === "ingreso") {
    return { text: "Ingreso / Ahorro", tagClass: "is-success is-light" };
  }
  return { text: "Gasto", tagClass: "is-danger is-light" };
};

export default function TransactionTable({
  transactions = [],
  categories = [],
  onEdit,
  onDelete,
}) {
  const getCategoryName = (item) => {
    if (item.category_name) return item.category_name;
    if (item.category?.name) return item.category.name;
    const catId = item.categoryId ?? item.category_id;
    const found = categories.find((c) => String(c.id) === String(catId));
    return found ? found.name || found.title : "-";
  };

  if (!transactions.length) {
    return (
      <div className="box has-text-centered py-6">
        <p className="title is-5 mb-2">Aún no tienes movimientos registrados</p>
        <p className="subtitle is-6 has-text-grey">
          Haz clic en <strong>+ Nuevo movimiento</strong> para registrar tu primer
          gasto o ingreso/ahorro.
        </p>
      <div className="notification fp-empty-state">
        Todavía no tienes movimientos registrados.
      </div>
    );
  }

  return (
    <div className="box p-0">
      <div className="table-container">
        <table className="table is-fullwidth is-striped is-hoverable mb-0">
          <thead>
            <tr>
              <th>Tipo</th>
              <th>Descripción</th>
              <th>Categoría</th>
              <th>Fecha</th>
              <th className="has-text-right">Monto</th>
              <th className="has-text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((tx) => {
              const badge = getTypeLabel(tx.type);
              return (
                <tr key={tx.id}>
                  <td>
                    <span className={`tag ${badge.tagClass}`}>{badge.text}</span>
                  </td>
                  <td>{tx.description || "Sin descripción"}</td>
                  <td>{getCategoryName(tx)}</td>
                  <td>{formatDate(tx)}</td>
                  <td className="has-text-right has-text-weight-semibold">
                    {formatMoney(tx.amount)}
                  </td>
                  <td className="has-text-right">
                    <div className="buttons is-right are-small">
                      <button
                        type="button"
                        className="button is-info is-light"
                        onClick={() => onEdit(tx)}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        className="button is-danger is-light"
                        onClick={() => onDelete(tx.id)}
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}