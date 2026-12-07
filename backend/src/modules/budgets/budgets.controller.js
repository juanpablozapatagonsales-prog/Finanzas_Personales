
import ApiError from "../../utils/ApiError.js";

import {
  getBudgetsByUser,
  createBudget as createBudgetRecord,
  updateBudget as updateBudgetRecord,
  deleteBudget as deleteBudgetRecord,
} from "./budgets.service.js";

const MAX_ID = 2147483647;

function parseBudgetId(value) {
  const id = Number(value);

  if (
    !Number.isInteger(id) ||
    id <= 0 ||
    id > MAX_ID
  ) {
    return null;
  }

  return id;
}

// GET: consultar presupuestos del usuario.
export const getBudgets = async (req, res, next) => {
  try {
    const month = req.query.month?.trim() || null;

    if (month && !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
      throw new ApiError(
        400,
        "El mes debe tener el formato YYYY-MM.",
      );
    }

    const budgets = await getBudgetsByUser(
      req.user.id,
      month,
    );

    return res.json({ budgets });
  } catch (error) {
    next(error);
  }
};

// POST: crear un presupuesto mensual.
export const createBudget = async (req, res, next) => {
  try {
    const budget = await createBudgetRecord({
      userId: req.user.id,
      categoryId: Number(req.body.categoryId),
      month: req.body.month,
      amount: req.body.amount,
    });

    return res.status(201).json({
      message: "Presupuesto creado correctamente.",
      budget,
    });
  } catch (error) {
    next(error);
  }
};

// PUT: actualizar el monto del presupuesto.
export const updateBudget = async (req, res, next) => {
  try {
    const budgetId = parseBudgetId(req.params.id);

    if (!budgetId) {
      throw new ApiError(
        400,
        "El identificador del presupuesto no es válido.",
      );
    }

    const budget = await updateBudgetRecord({
      budgetId,
      userId: req.user.id,
      amount: req.body.amount,
    });

    if (!budget) {
      throw new ApiError(
        404,
        "Presupuesto no encontrado.",
      );
    }

    return res.json({
      message: "Presupuesto actualizado correctamente.",
      budget,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE: eliminar un presupuesto.
export const deleteBudget = async (req, res, next) => {
  try {
    const budgetId = parseBudgetId(req.params.id);

    if (!budgetId) {
      throw new ApiError(
        400,
        "El identificador del presupuesto no es válido.",
      );
    }

    const deleted = await deleteBudgetRecord(
      budgetId,
      req.user.id,
    );

    if (!deleted) {
      throw new ApiError(
        404,
        "Presupuesto no encontrado.",
      );
    }

    return res.json({
      message: "Presupuesto eliminado correctamente.",
    });
  } catch (error) {
    next(error);
  }
};
