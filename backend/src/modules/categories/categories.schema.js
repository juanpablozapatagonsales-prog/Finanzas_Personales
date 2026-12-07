
const VALID_TYPES = ["income", "expense", "ingreso", "gasto"];
const MAX_MONTHLY_LIMIT = 999999999999.99;
const MAX_CATEGORY_ID = 2147483647;

const ALLOWED_FIELDS = new Set([
  "name",
  "type",
  "monthlyLimit",
  "color",
]);

function normalizeType(type) {
  return String(type || "").trim().toLowerCase();
}

function validateName(name) {
  if (typeof name !== "string" || !name.trim()) {
    return "El nombre de la categoría es obligatorio.";
  }

  if (name.trim().length > 80) {
    return "El nombre no puede superar los 80 caracteres.";
  }

  return null;
}

function validateType(type) {
  if (
    typeof type !== "string" ||
    !VALID_TYPES.includes(normalizeType(type))
  ) {
    return "El tipo debe ser ingreso o gasto.";
  }

  return null;
}

function validateMonthlyLimit(value) {
  if (value === null || value === "") {
    return null;
  }

  if (
    (typeof value !== "number" && typeof value !== "string") ||
    String(value).trim() === "" ||
    !/^\d+(?:\.\d{1,2})?$/.test(String(value).trim())
  ) {
    return "El límite mensual debe ser un número válido con máximo dos decimales.";
  }

  const amount = Number(value);

  if (!Number.isFinite(amount) || amount < 0) {
    return "El límite mensual no puede ser negativo.";
  }

  if (amount > MAX_MONTHLY_LIMIT) {
    return "El límite mensual supera el máximo permitido.";
  }

  return null;
}

function validateColor(color) {
  if (color === null || color === "") {
    return null;
  }

  if (
    typeof color !== "string" ||
    !/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(
      color.trim(),
    )
  ) {
    return "El color debe ser un código hexadecimal válido, por ejemplo #06B6C4.";
  }

  return null;
}

function validateAllowedFields(data) {
  return Object.keys(data)
    .filter((field) => !ALLOWED_FIELDS.has(field))
    .map((field) => `El campo "${field}" no está permitido.`);
}

export function validateCreateCategory(data) {
  const errors = [];

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return ["Debes enviar un objeto con los datos de la categoría."];
  }

  errors.push(...validateAllowedFields(data));

  const nameError = validateName(data.name);
  if (nameError) errors.push(nameError);

  const typeError = validateType(data.type);
  if (typeError) errors.push(typeError);

  if (data.monthlyLimit !== undefined) {
    const limitError = validateMonthlyLimit(data.monthlyLimit);
    if (limitError) errors.push(limitError);

    if (
      normalizeType(data.type) === "income" ||
      normalizeType(data.type) === "ingreso"
    ) {
      if (data.monthlyLimit !== null && data.monthlyLimit !== "") {
        errors.push("Los presupuestos mensuales solo aplican a categorías de gasto.");
      }
    }
  }

  if (data.color !== undefined) {
    const colorError = validateColor(data.color);
    if (colorError) errors.push(colorError);
  }

  return errors;
}

export function validateUpdateCategory(data) {
  const errors = [];

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return ["Debes enviar los datos que deseas actualizar."];
  }

  errors.push(...validateAllowedFields(data));

  if (Object.keys(data).length === 0) {
    errors.push("Debes proporcionar al menos un campo para actualizar.");
    return errors;
  }

  if (data.name !== undefined) {
    const nameError = validateName(data.name);
    if (nameError) errors.push(nameError);
  }

  if (data.type !== undefined) {
    const typeError = validateType(data.type);
    if (typeError) errors.push(typeError);
  }

  if (data.monthlyLimit !== undefined) {
    const limitError = validateMonthlyLimit(data.monthlyLimit);
    if (limitError) errors.push(limitError);

    const type = normalizeType(data.type);

    if (
      (type === "income" || type === "ingreso") &&
      data.monthlyLimit !== null &&
      data.monthlyLimit !== ""
    ) {
      errors.push("Los presupuestos mensuales solo aplican a categorías de gasto.");
    }
  }

  if (data.color !== undefined) {
    const colorError = validateColor(data.color);
    if (colorError) errors.push(colorError);
  }

  return errors;
}

export function validateReassignCategory(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return ["Debes enviar el identificador de la categoría destino."];
  }

  const errors = Object.keys(data)
    .filter((field) => field !== "targetCategoryId")
    .map((field) => `El campo "${field}" no está permitido.`);

  const targetCategoryId = Number(data.targetCategoryId);

  if (
    !Number.isInteger(targetCategoryId) ||
    targetCategoryId <= 0 ||
    targetCategoryId > MAX_CATEGORY_ID
  ) {
    errors.push("El identificador de la categoría destino no es válido.");
  }

  return errors;
}
