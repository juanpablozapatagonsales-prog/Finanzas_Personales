import { useEffect, useId, useRef, useState } from "react";
import { ArrowRightLeft } from "lucide-react";

export default function CategoryReassignmentModal({
  isOpen,
  category,
  transactionsCount,
  targetCategories,
  loading,
  onCancel,
  onReassign,
}) {
  const [targetCategoryId, setTargetCategoryId] = useState("");
  const cancelButtonRef = useRef(null);
  const titleId = useId();
  const messageId = useId();
  const isBusy = Boolean(loading);
  const hasTargets = targetCategories.length > 0;

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousFocus = document.activeElement;
    const wasClipped = document.documentElement.classList.contains("is-clipped");
    cancelButtonRef.current?.focus();
    document.documentElement.classList.add("is-clipped");

    return () => {
      document.documentElement.classList.toggle("is-clipped", wasClipped);

      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus();
      }
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !isBusy) {
        onCancel();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, isBusy, onCancel]);

  if (!isOpen || !category) {
    return null;
  }

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!isBusy && targetCategoryId) {
      onReassign(Number(targetCategoryId));
    }
  };

  return (
    <div
      className="modal is-active fp-confirm-dialog"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={messageId}
    >
      <div
        className="modal-background"
        aria-hidden="true"
        onClick={() => {
          if (!isBusy) onCancel();
        }}
      />

      <form className="modal-card" onSubmit={handleSubmit}>
        <header className="modal-card-head">
          <p className="modal-card-title" id={titleId}>
            Esta categoría tiene {transactionsCount} movimientos
          </p>
        </header>

        <section className="modal-card-body">
          <p id={messageId} className="mb-4">
            Mueve los movimientos a otra categoría del mismo tipo antes de eliminar esta categoría.
          </p>

          <div className="field">
            <label className="label" htmlFor="category-reassign-target">
              Categoría destino
            </label>
            <div className="control">
              <div className="select is-fullwidth">
                <select
                  id="category-reassign-target"
                  value={targetCategoryId}
                  onChange={(event) => setTargetCategoryId(event.target.value)}
                  disabled={!hasTargets || isBusy}
                >
                  <option value="">Selecciona una categoría</option>
                  {targetCategories.map((targetCategory) => (
                    <option key={targetCategory.id} value={targetCategory.id}>
                      {targetCategory.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {!hasTargets && (
              <p className="help">
                No hay otras categorías de este tipo. Crea una categoría del mismo tipo para poder mover los movimientos.
              </p>
            )}
          </div>

          <a href={`#/transacciones?categoryId=${encodeURIComponent(category.id)}`}>
            Ver movimientos
          </a>
        </section>

        <footer className="modal-card-foot">
          <div className="buttons">
            <button
              ref={cancelButtonRef}
              type="button"
              className="button"
              onClick={onCancel}
              disabled={isBusy}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className={`button is-danger ${isBusy ? "is-loading" : ""}`}
              disabled={!hasTargets || !targetCategoryId || isBusy}
              aria-busy={isBusy}
            >
              <span className="icon" aria-hidden="true">
                <ArrowRightLeft size={16} />
              </span>
              <span>Mover movimientos y eliminar</span>
            </button>
          </div>
        </footer>
      </form>
    </div>
  );
}
