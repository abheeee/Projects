import { Request, Response, NextFunction } from "express";

export const validateFoodBody = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { name, price } = req.body;

  if (!name || typeof name !== "string" || !name.trim()) {
    return res.status(400).json({ message: "Food name is required" });
  }

  const parsedPrice = Number(price);
  if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
    return res.status(400).json({ message: "Valid price is required" });
  }

  // normalize
  req.body.name = name.trim();
  req.body.price = parsedPrice;

  next();
};
