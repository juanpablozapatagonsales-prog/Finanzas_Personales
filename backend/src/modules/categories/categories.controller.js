import { getCategoriesByUser } from "./categories.service.js";

export const getCategories = async (req, res, next) => {
  try {
    const categories = await getCategoriesByUser(req.user.id);
    return res.json({ categories });
  } catch (error) {
    next(error);
  }
};
