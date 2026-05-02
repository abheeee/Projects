import express from "express";
import {
  createCategory,
  getCategories,
  updateCategory,
  deleteCategory,
} from "../controller/category.controller";

const router = express.Router();

/* ================= CUSTOMER ================= */
// Used by customer dashboard
router.get("/", getCategories);  

/* ================= ADMIN ================= */
// Used by admin pages
router.get("/admin", getCategories);

/* ================= ADMIN CRUD ================= */
router.post("/", createCategory);
router.put("/:id", updateCategory);
router.delete("/:id", deleteCategory);

export default router;
