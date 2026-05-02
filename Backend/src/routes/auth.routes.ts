import { Router } from "express";
import {
  register,
  login,
  getProfile,
  logout,
  sendOtp,
  loginWithOtp,
} from "../controller/auth.controller";
import { protect } from "../middleware/auth.middleware";
import User from "../models/user.model";
import Booking from "../models/booking.model";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/login-otp", loginWithOtp);
router.post("/send-otp", sendOtp);
router.post("/logout", logout);
router.get("/me", protect, getProfile);

router.get("/all-users", protect, async (_req, res) => {
  try {
    const users = await User.find({})
      .select("_id name email phone createdAt")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    console.error("Get all users error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch users",
    });
  }
});

router.delete("/delete/:id", protect, async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    await Booking.deleteMany({ user: id });
    await User.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    console.error("Delete user error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete user",
    });
  }
});

export default router;