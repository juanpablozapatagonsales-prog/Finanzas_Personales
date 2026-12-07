import { createElement, useCallback, useEffect, useRef, useState } from "react";

import ConfirmDialog from "../components/ConfirmDialog.jsx";

export function useConfirm() {
  const [dialog, setDialog] = useState(null);
  const resolveRef = useRef(null);

  const settle = useCallback((confirmed) => {
    if (!dialog) return;

    setDialog(null);
    dialog.resolve(confirmed);
  }, [dialog]);

  const confirm = useCallback((options) => {
    return new Promise((resolve) => {
      resolveRef.current?.(false);
      resolveRef.current = resolve;
      setDialog({ options, resolve });
    });
  }, []);

  const handleConfirm = useCallback(async () => {
    try {
      await dialog?.options.onConfirm?.();
      settle(true);
    } catch (error) {
      settle(false);
      throw error;
    }
  }, [dialog, settle]);

  const handleCancel = useCallback(() => settle(false), [settle]);

  useEffect(
    () => () => {
      resolveRef.current?.(false);
      resolveRef.current = null;
    },
    [],
  );

  const ConfirmDialogElement = createElement(ConfirmDialog, {
    isOpen: Boolean(dialog),
    title: dialog?.options.title ?? "",
    message: dialog?.options.message ?? "",
    confirmText: dialog?.options.confirmText,
    cancelText: dialog?.options.cancelText,
    variant: dialog?.options.variant,
    loading: dialog?.options.loading,
    onConfirm: handleConfirm,
    onCancel: handleCancel,
  });

  return { confirm, ConfirmDialogElement };
}
