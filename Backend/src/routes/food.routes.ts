import express from "express";
import {
  createFood,
  getFoodsAdmin,
  getFoodsCustomer,
  updateFood,
  deleteFood,
  toggleFoodFlags,
} from "../controller/food.controller";

import { validateFoodBody } from "../middleware/food.middleware";
import { upload } from "../middleware/upload";

const router = express.Router();

/* ================= CUSTOMER ================= */
// Only foods visible to customers
router.get("/", getFoodsCustomer);

/* ================= ADMIN ================= */

// Get all foods
router.get("/admin", getFoodsAdmin);

// ✅ Create food (same pattern as: router.post("/create", upload.single("image"), createProduct))
router.post(
  "/create",
  upload.single("image"),
  validateFoodBody,
  createFood
);

// ✅ Update food (image optional)
router.put(
  "/:id",
  upload.single("image"),
  validateFoodBody,
  updateFood
);

// Toggle availability / visibility
router.patch("/:id/toggle", toggleFoodFlags);

// Delete food
router.delete("/:id", deleteFood);

export default router;
