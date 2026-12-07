import { useEffect, useId, useRef, useState } from "react";
import { Trash2 } from "lucide-react";

export default function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmText = "Eliminar",
  cancelText = "Cancelar",
  variant = "danger",
  loading = false,
  onConfirm,
  onCancel,
}) {
  const cancelButtonRef = useRef(null);
  const submittingRef = useRef(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const titleId = useId();
  const messageId = useId();
  const isBusy = loading || isSubmitting;
  const variantClass =
    variant === "danger" || variant === "warning" || variant === "primary"
      ? `is-${variant}`
      : "is-danger";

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
        onCancel?.();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, isBusy, onCancel]);

  const handleConfirm = async () => {
    if (isBusy || submittingRef.current) return;

    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      await onConfirm();
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  if (!isOpen) {
    return null;
  }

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

      <div className="modal-card">
        <header className="modal-card-head">
          <p className="modal-card-title" id={titleId}>
            {title}
          </p>
        </header>

        <section className="modal-card-body" id={messageId}>
          <p>{message}</p>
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
              {cancelText}
            </button>
            <button
              type="button"
              className={`button ${variantClass} ${isBusy ? "is-loading" : ""}`}
              onClick={handleConfirm}
              disabled={isBusy}
              aria-busy={isBusy}
            >
              <span className="icon" aria-hidden="true">
                <Trash2 size={16} />
              </span>
              <span>{confirmText}</span>
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
