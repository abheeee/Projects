import { Response } from "express";
import mongoose from "mongoose";
import Cart from "../models/cart.model";
import { AuthRequest } from "../middleware/auth.middleware";

/* helper: support both decoded shapes */
function getUserId(req: AuthRequest) {
  const u: any = req.user || {};
  return String(u.id || u._id || "");
}

/* ✅ helper: populate only what frontend needs (Cloudinary imageUrl) */
const populateCartFood = (query: any) =>
  query.populate({
    path: "items.food",
    select: "name price imageUrl", // ✅ IMPORTANT
  });

/* ================= GET CART ================= */
export const getCart = async (req: AuthRequest, res: Response) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized (no user in token)" });
    }

    const cart = await populateCartFood(Cart.findOne({ user: userId }));

    return res.json({
      cart: cart || { user: userId, items: [] },
    });
  } catch (error: any) {
    console.error("getCart error:", error);
    return res
      .status(500)
      .json({ message: error.message || "Failed to fetch cart" });
  }
};

/* ================= ADD TO CART ================= */
export const addToCart = async (req: AuthRequest, res: Response) => {
  try {
    const userId = getUserId(req);
    const { foodId, qty = 1 } = req.body;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized (no user in token)" });
    }

    if (!foodId) return res.status(400).json({ message: "foodId is required" });
    if (!mongoose.isValidObjectId(String(foodId))) {
      return res.status(400).json({ message: `Invalid foodId: ${foodId}` });
    }

    const qtyNum = Math.max(1, Number(qty) || 1);

    let cart = await Cart.findOne({ user: userId });
    if (!cart) cart = await Cart.create({ user: userId, items: [] });

    const existing = cart.items.find(
      (i: any) => String(i.food) === String(foodId)
    );

    if (existing) existing.qty += qtyNum;
    else cart.items.push({ food: foodId, qty: qtyNum });

    await cart.save();

    // ✅ return populated (name/price/imageUrl)
    const fresh = await populateCartFood(Cart.findOne({ user: userId }));

    return res.status(200).json({
      message: "Added to cart",
      cart: fresh,
    });
  } catch (error: any) {
    console.error("addToCart error:", error);
    return res
      .status(500)
      .json({ message: error.message || "Failed to add to cart" });
  }
};

/* ================= UPDATE CART ITEM ================= */
export const updateCartItem = async (req: AuthRequest, res: Response) => {
  try {
    const userId = getUserId(req);
    const itemId = String(req.params.itemId || "");
    const { qty } = req.body;

    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const cart = await Cart.findOne({ user: userId });
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    const item = cart.items.id(itemId);
    if (!item) return res.status(404).json({ message: "Item not found" });

    const nextQty = Number(qty);
    if (!nextQty || nextQty < 1) {
      return res.status(400).json({ message: "qty must be >= 1" });
    }

    item.qty = nextQty;
    await cart.save();

    // ✅ return populated (name/price/imageUrl)
    const fresh = await populateCartFood(Cart.findOne({ user: userId }));

    return res.json({ message: "Updated", cart: fresh });
  } catch (error: any) {
    console.error("updateCartItem error:", error);
    return res
      .status(500)
      .json({ message: error.message || "Failed to update cart" });
  }
};

/* ================= REMOVE CART ITEM ================= */
export const removeCartItem = async (req: AuthRequest, res: Response) => {
  try {
    const userId = getUserId(req);
    const itemId = String(req.params.itemId || "");

    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const cart = await Cart.findOne({ user: userId });
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    cart.items.pull({ _id: itemId });
    await cart.save();

    // ✅ return populated (name/price/imageUrl)
    const fresh = await populateCartFood(Cart.findOne({ user: userId }));

    return res.json({ message: "Removed", cart: fresh });
  } catch (error: any) {
    console.error("removeCartItem error:", error);
    return res
      .status(500)
      .json({ message: error.message || "Failed to remove item" });
  }
};

/* ================= CLEAR CART ================= */
export const clearCart = async (req: AuthRequest, res: Response) => {
  try {
    const userId = getUserId(req);
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const cart = await Cart.findOne({ user: userId });
    if (!cart)
      return res.json({
        message: "Cleared",
        cart: { user: userId, items: [] },
      });

    cart.items.splice(0, cart.items.length);
    await cart.save();

    // ✅ optionally return populated (even though empty now)
    const fresh = await populateCartFood(Cart.findOne({ user: userId }));

    return res.json({ message: "Cleared", cart: fresh });
  } catch (error: any) {
    console.error("clearCart error:", error);
    return res
      .status(500)
      .json({ message: error.message || "Failed to clear cart" });
  }
};
