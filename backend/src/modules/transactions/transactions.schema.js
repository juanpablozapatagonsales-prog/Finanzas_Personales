
const TIPOS_VALIDOS = ["ingreso", "gasto", "income", "expense"];

export function validateCreateTransaction(data) {
  const errors = [];

  if (
    data.amount === undefined ||
    !Number.isFinite(Number(data.amount)) ||
    Number(data.amount) <= 0
  ) {
    errors.push("El monto debe ser un número mayor que cero");
  }

  if (!TIPOS_VALIDOS.includes(data.type)) {
    errors.push("El tipo debe ser ingreso o gasto");
  }

  if (
    !Number.isInteger(Number(data.categoryId)) ||
    Number(data.categoryId) <= 0
  ) {
    errors.push("Debes seleccionar una categoría válida");
  }

  if (
    !data.date ||
    !/^\d{4}-\d{2}-\d{2}$/.test(data.date)
  ) {
    errors.push("Debes proporcionar una fecha válida");
  }

  if (
    data.description !== undefined &&
    data.description !== null &&
    String(data.description).length > 255
  ) {
    errors.push("La descripción no puede superar 255 caracteres");
  }

  return errors;
}

export function validateUpdateTransaction(data) {
  const errors = [];

  if (Object.keys(data).length === 0) {
    errors.push("Debes proporcionar al menos un campo para actualizar");
  }

  if (
    data.amount !== undefined &&
    (!Number.isFinite(Number(data.amount)) || Number(data.amount) <= 0)
  ) {
    errors.push("El monto debe ser mayor que cero");
  }

  if (
    data.type !== undefined &&
    !TIPOS_VALIDOS.includes(data.type)
  ) {
    errors.push("El tipo debe ser ingreso o gasto");
  }

  if (
    data.categoryId !== undefined &&
    (!Number.isInteger(Number(data.categoryId)) ||
      Number(data.categoryId) <= 0)
  ) {
    errors.push("La categoría no es válida");
  }

  if (
    data.date !== undefined &&
    !/^\d{4}-\d{2}-\d{2}$/.test(data.date)
  ) {
    errors.push("La fecha no es válida");
  }

  if (
    data.description !== undefined &&
    data.description !== null &&
    String(data.description).length > 255
  ) {
    errors.push("La descripción no puede superar 255 caracteres");
  }

  return errors;
}
