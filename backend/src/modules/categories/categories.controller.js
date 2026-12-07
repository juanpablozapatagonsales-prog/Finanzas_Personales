
import {
  getCategoriesByUser,
  createCategory as createCategoryRecord,
  updateCategory as updateCategoryRecord,
  deleteCategory as deleteCategoryRecord,
  reassignCategoryTransactions as reassignCategoryTransactionsRecord,
} from "./categories.service.js";

const MAX_CATEGORY_ID = 2147483647;

function parseCategoryId(value) {
  const id = Number(value);

  if (
    !Number.isInteger(id) ||
    id <= 0 ||
    id > MAX_CATEGORY_ID
  ) {
    return null;
  }

  return id;
}

// GET: listar categorías del usuario.
export const getCategories = async (req, res, next) => {
  try {
    const categories = await getCategoriesByUser(req.user.id);

    return res.json({ categories });
  } catch (error) {
    next(error);
  }
};

// POST: crear categoría.
export const createCategory = async (req, res, next) => {
  try {
    const category = await createCategoryRecord({
      userId: req.user.id,
      name: req.body.name,
      type: req.body.type,
      monthlyLimit: req.body.monthlyLimit,
      color: req.body.color,
    });

    return res.status(201).json({
      message: "Categoría creada correctamente.",
      category,
    });
  } catch (error) {
    next(error);
  }
};

// PUT: actualizar categoría.
export const updateCategory = async (req, res, next) => {
  try {
    const categoryId = parseCategoryId(req.params.id);

    if (!categoryId) {
      return res.status(400).json({
        message: "El identificador de categoría no es válido.",
      });
    }

    const category = await updateCategoryRecord({
      categoryId,
      userId: req.user.id,
      data: req.body,
    });

    if (!category) {
      return res.status(404).json({
        message: "Categoría no encontrada.",
      });
    }

    return res.json({
      message: "Categoría actualizada correctamente.",
      category,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE: eliminar categoría.
export const deleteCategory = async (req, res, next) => {
  try {
    const categoryId = parseCategoryId(req.params.id);

    if (!categoryId) {
      return res.status(400).json({
        message: "El identificador de categoría no es válido.",
      });
    }

    const result = await deleteCategoryRecord(
      categoryId,
      req.user.id,
    );

    if (!result) {
      return res.status(404).json({
        message: "Categoría no encontrada.",
      });
    }

    if (result.transactionsCount > 0) {
      return res.status(409).json({
        message: `Esta categoría tiene ${result.transactionsCount} movimientos asociados.`,
        transactionsCount: result.transactionsCount,
      });
    }

    if (!result.deleted) {
      return res.status(404).json({
        message: "Categoría no encontrada.",
      });
    }

    return res.json({
      message: "Categoría eliminada correctamente.",
    });
  } catch (error) {
    next(error);
  }
};

// PATCH: mover los movimientos de una categoría a otra del mismo usuario.
export const reassignCategoryTransactions = async (req, res, next) => {
  try {
    const categoryId = parseCategoryId(req.params.id);
    const targetCategoryId = Number(req.body.targetCategoryId);

    if (!categoryId) {
      return res.status(400).json({
        message: "El identificador de categoría no es válido.",
      });
    }

    if (categoryId === targetCategoryId) {
      return res.status(400).json({
        message: "La categoría destino debe ser diferente.",
      });
    }

    const movedCount = await reassignCategoryTransactionsRecord({
      categoryId,
      targetCategoryId,
      userId: req.user.id,
    });

    return res.json({
      message: "Movimientos reasignados correctamente.",
      movedCount,
    });
  } catch (error) {
    next(error);
  }
};
