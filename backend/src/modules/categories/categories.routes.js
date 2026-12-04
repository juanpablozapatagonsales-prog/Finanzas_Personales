import { Router } from "express";
import authJwt from "../../middlewares/authJwt.js";
import { getCategories } from "./categories.controller.js";

const router = Router();

router.get("/", authJwt, getCategories);

export default router;
