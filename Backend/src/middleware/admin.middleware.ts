import { Response, NextFunction } from "express";
import { AuthRequest } from "./auth.middleware";

export const adminAuth = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
      return;
    }

    if (req.user.role !== "admin") {
      res.status(403).json({
        success: false,
        message: "Access denied. Admin only.",
      });
      return;
    }

    next();
  } catch (error) {
    console.error("ADMIN AUTH ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Server error in admin auth",
    });
    return;
  }
};