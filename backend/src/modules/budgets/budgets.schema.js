
const MAX_AMOUNT = 999999999999.99;

const CREATE_FIELDS = new Set([
  "categoryId",
  "month",
  "amount",
]);

const UPDATE_FIELDS = new Set([
  "amount",
]);

function validateAmount(amount) {
  if (
    (typeof amount !== "number" && typeof amount !== "string") ||
    String(amount).trim() === "" ||
    !/^\d+(?:\.\d{1,2})?$/.test(String(amount).trim())
  ) {
    return "El presupuesto debe ser un número válido con máximo dos decimales.";
  }

  const value = Number(amount);

  if (!Number.isFinite(value) || value < 0) {
    return "El presupuesto no puede ser negativo.";
  }

  if (value > MAX_AMOUNT) {
    return "El presupuesto supera el máximo permitido.";
  }

  return null;
}

function validateMonth(month) {
  if (
    typeof month !== "string" ||
    !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)
  ) {
    return "El mes debe tener el formato YYYY-MM.";
  }

  return null;
}

function validateAllowedFields(data, allowedFields) {
  return Object.keys(data)
    .filter((field) => !allowedFields.has(field))
    .map((field) => `El campo "${field}" no está permitido.`);
}

// Validar creación de presupuesto.
export function validateCreateBudget(data) {
  const errors = [];

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return ["Debes enviar los datos del presupuesto."];
  }

  errors.push(...validateAllowedFields(data, CREATE_FIELDS));

  const categoryId = Number(data.categoryId);

  if (
    data.categoryId === undefined ||
    !Number.isInteger(categoryId) ||
    categoryId <= 0 ||
    categoryId > 2147483647
  ) {
    errors.push("Debes seleccionar una categoría válida.");
  }

  const monthError = validateMonth(data.month);
  if (monthError) errors.push(monthError);

  const amountError = validateAmount(data.amount);
  if (amountError) errors.push(amountError);

  return errors;
}

// Validar actualización de presupuesto.
export function validateUpdateBudget(data) {
  const errors = [];

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return ["Debes enviar los datos que deseas actualizar."];
  }

  errors.push(...validateAllowedFields(data, UPDATE_FIELDS));

  if (Object.keys(data).length === 0) {
    errors.push("Debes proporcionar el nuevo monto del presupuesto.");
    return errors;
  }

  const amountError = validateAmount(data.amount);

  if (amountError) errors.push(amountError);

  return errors;
}
