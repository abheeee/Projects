import { Router } from "express";
import { protect } from "../middleware/auth.middleware";
import {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} from "../controller/cart.controller";

const router = Router();

// ✅ block all cart APIs if not logged in
router.get("/", protect, getCart);
router.post("/add", protect, addToCart);
router.patch("/item/:itemId", protect, updateCartItem);
router.delete("/item/:itemId", protect, removeCartItem);
router.delete("/clear", protect, clearCart);


export default router;
