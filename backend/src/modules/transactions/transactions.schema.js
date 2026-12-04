
const TIPOS_VALIDOS = ["ingreso", "gasto", "income", "expense"];
const MAX_AMOUNT = 999999999999.99;

function validateAmount(amount) {
  if (
    (typeof amount !== "number" && typeof amount !== "string") ||
    String(amount).trim() === "" ||
    !/^\d+(?:\.\d+)?$/.test(String(amount).trim())
  ) {
    return "El monto debe ser un número válido";
  }

  const amountText = String(amount).trim();
  const numericAmount = Number(amountText);

  if (!Number.isFinite(numericAmount)) {
    return "El monto debe ser un número válido";
  }
  if (numericAmount <= 0) {
    return "El monto debe ser mayor que cero";
  }
  if (numericAmount > MAX_AMOUNT) {
    return "El monto no puede superar 999999999999.99";
  }
  if ((amountText.split(".")[1] || "").length > 2) {
    return "El monto puede tener máximo 2 decimales";
  }

  return null;
}

export function validateCreateTransaction(data) {
  const errors = [];

  const amountError = validateAmount(data.amount);
  if (amountError) errors.push(amountError);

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

  if (data.amount !== undefined) {
    const amountError = validateAmount(data.amount);
    if (amountError) errors.push(amountError);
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
