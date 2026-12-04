
export const normalizeTransactionType = (type) => {
  if (typeof type !== "string") return null;

  const value = type.trim().toLowerCase();

  if (value === "ingreso" || value === "income") return "income";
  if (value === "gasto" || value === "expense") return "expense";

  return null;
};

export const isValidPositiveAmount = (amount) => {
  if (amount === null || amount === undefined || amount === "") {
    return false;
  }

  const parsed = Number(amount);
  return Number.isFinite(parsed) && parsed > 0;
};

export const isValidDateString = (dateStr) => {
  if (typeof dateStr !== "string") return false;

  const value = dateStr.trim();

  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const date = new Date(`${value}T00:00:00Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
};

export const validateCreateTransaction = (body = {}) => {
  const errors = [];

  const { amount, type, description, date, categoryId } = body;

  if (!isValidPositiveAmount(amount)) {
    errors.push("El monto (amount) debe ser un número estrictamente mayor que 0");
  }

  const normalizedType = normalizeTransactionType(type);

  if (!normalizedType) {
    errors.push('El tipo (type) debe ser "ingreso", "gasto", "income" o "expense"');
  }

  let parsedCategoryId = null;

  if (
    categoryId !== undefined &&
    categoryId !== null &&
    categoryId !== ""
  ) {
    parsedCategoryId = Number(categoryId);

    if (!Number.isInteger(parsedCategoryId) || parsedCategoryId <= 0) {
      errors.push("La categoría debe ser un entero positivo o estar vacía");
    }
  }

  if (!isValidDateString(date)) {
    errors.push("La fecha (date) es obligatoria y debe tener el formato YYYY-MM-DD");
  }

  if (
    description !== undefined &&
    description !== null &&
    typeof description !== "string"
  ) {
    errors.push("La descripción (description) debe ser un texto");
  }

  return {
    isValid: errors.length === 0,
    errors,
    data: {
      amount: Number(amount),
      type: normalizedType,
      categoryId: parsedCategoryId,
      date: typeof date === "string" ? date.trim() : date,
      description:
        typeof description === "string"
          ? description.trim() || null
          : null,
    },
  };
};

export const validateUpdateTransaction = (body = {}, current = {}) => {
  const errors = [];

  const amount = body.amount ?? current.amount;
  const type = body.type ?? current.type;
  const description =
    body.description !== undefined
      ? body.description
      : current.description;
  const date =
    body.date ??
    body.transaction_date ??
    current.date ??
    current.transaction_date;

  const categoryId =
    body.categoryId !== undefined
      ? body.categoryId
      : body.category_id !== undefined
        ? body.category_id
        : current.categoryId ?? current.category_id ?? null;

  if (!isValidPositiveAmount(amount)) {
    errors.push("El monto debe ser un número mayor que 0");
  }

  const normalizedType = normalizeTransactionType(type);

  if (!normalizedType) {
    errors.push('El tipo debe ser "ingreso" o "gasto"');
  }

  let parsedCategoryId = null;

  if (categoryId !== null && categoryId !== undefined && categoryId !== "") {
    parsedCategoryId = Number(categoryId);

    if (!Number.isInteger(parsedCategoryId) || parsedCategoryId <= 0) {
      errors.push("La categoría debe ser un entero positivo o estar vacía");
    }
  }

  if (!isValidDateString(date)) {
    errors.push("La fecha debe tener el formato YYYY-MM-DD");
  }

  if (
    description !== undefined &&
    description !== null &&
    typeof description !== "string"
  ) {
    errors.push("La descripción debe ser un texto");
  }

  return {
    isValid: errors.length === 0,
    errors,
    data: {
      amount: Number(amount),
      type: normalizedType,
      categoryId: parsedCategoryId,
      date: typeof date === "string" ? date.trim() : date,
      description:
        typeof description === "string"
          ? description.trim() || null
          : null,
    },
  };
};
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
