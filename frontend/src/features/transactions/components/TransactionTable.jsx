
export default function TransactionTable({
  transactions,
  onEdit,
  onDelete,
  loading
}) {
  if (loading) {
    return (
      <progress className="progress is-primary" max="100">
        Cargando
      </progress>
    );
  }

  if (!transactions.length) {
    return (
      <div className="notification fp-empty-state">
        Todavía no tienes movimientos registrados.
      </div>
    );
  }

  return (
    <div className="table-container">
      <table className="table is-fullwidth is-striped is-hoverable">
        <thead>
          <tr>
            <th>Fecha</th>
            <th>Descripción</th>
            <th>Categoría</th>
            <th>Tipo</th>
            <th>Monto</th>
            <th>Acciones</th>
          </tr>
        </thead>

        <tbody>
          {transactions.map((item) => (
            <tr key={item.id}>
              <td>
                {String(item.transaction_date).slice(0, 10)}
              </td>

              <td>{item.description || 'Sin descripción'}</td>

              <td>{item.category_name}</td>

              <td>
                <span className={`tag ${
                  item.type === 'income'
                    ? 'is-success'
                    : 'is-danger'
                }`}>
                  {item.type === 'income' ? 'Ingreso' : 'Gasto'}
                </span>
              </td>

              <td>
                {Number(item.amount).toLocaleString('es-CO', {
                  style: 'currency',
                  currency: 'COP'
                })}
              </td>

              <td>
                <div className="buttons are-small">
                  <button
                    className="button is-info is-light"
                    onClick={() => onEdit(item)}
                    aria-label={`Editar movimiento ${item.id}`}
                  >
                    Editar
                  </button>

                  <button
                    className="button is-danger is-light"
                    onClick={() => onDelete(item.id)}
                    aria-label={`Eliminar movimiento ${item.id}`}
                  >
                    Eliminar
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
