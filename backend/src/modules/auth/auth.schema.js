const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRegister({ name, email, password }) {
  const errors = [];
  if (!name || name.trim().length < 2)
    errors.push("El nombre debe tener al menos 2 caracteres");
  if (!email || !EMAIL_REGEX.test(email)) errors.push("El email no es válido");
  if (!password || password.length < 8)
    errors.push("La contraseña debe tener al menos 8 caracteres");
  return errors;
}

export function validateLogin({ email, password }) {
  const errors = [];
  if (!email || !EMAIL_REGEX.test(email)) errors.push("El email no es válido");
  if (!password) errors.push("La contraseña es obligatoria");
  return errors;
}

export function validateProfile({ name, currency, baseBudget }) {
  const errors = [];
  if (name !== undefined && name.trim().length < 2)
    errors.push("El nombre debe tener al menos 2 caracteres");
  if (currency !== undefined && !/^[A-Za-z]{3}$/.test(currency))
    errors.push("La moneda debe tener 3 letras (ej: COP)");
  if (
    baseBudget !== undefined &&
    (Number.isNaN(Number(baseBudget)) || Number(baseBudget) < 0)
  ) {
    errors.push("El presupuesto base debe ser un número mayor o igual a 0");
  }
  return errors;
}
