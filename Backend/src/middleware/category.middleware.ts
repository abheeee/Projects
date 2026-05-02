import { Request, Response, NextFunction } from "express";
import Category from "../models/category.model";


/* ===============================
   Validate Category Input
================================ */
export const validateCategory = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { name } = req.body;

  if (!name || name.trim() === "") {
    return res.status(400).json({
      success: false,
      message: "Category name is required",
    });
  }

  next();
};

/* ===============================
   Check Duplicate Category
================================ */
export const checkDuplicateCategory = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { name } = req.body;

    const existingCategory = await Category.findOne({
      name: name.trim(),
    });

    if (existingCategory) {
      return res.status(400).json({
        success: false,
        message: "Category already exists",
      });
    }

    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error checking category",
    });
  }
};

/* ===============================
   Validate Category ID
================================ */
export const validateCategoryId = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({
      success: false,
      message: "Category ID is required",
    });
  }

  next();
};
