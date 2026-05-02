import { Request, Response } from "express";
import Food from "../models/food.model";
import cloudinary from "../config/cloudinary"; // ✅ make sure this path is correct

type MulterRequest = Request & { file?: Express.Multer.File };

/* ✅ CREATE FOOD */
export const createFood = async (req: Request, res: Response) => {
  try {
    const r = req as MulterRequest;

    if (!r.file) {
      return res.status(400).json({ message: "Image is required" });
    }

    const { name, categoryId, type, price, description } = req.body;

    if (!name || !price) {
      return res.status(400).json({ message: "Name and price are required" });
    }

    // ✅ Cloudinary URL + public id
    const imageUrl = r.file.path;
    const imagePublicId = r.file.filename;

    const payload: any = {
      name: String(name).trim(),
      categoryId,
      description,
      foodType: type === "nonveg" ? "non-veg" : type || "veg",
      price: Number(price),
      imageUrl,
      imagePublicId,
      available: true,
      showToCustomer: true,
    };

    const food = await Food.create(payload);

    return res.status(201).json({ success: true, data: food });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Error creating food",
    });
  }
};

/* ✅ GET ALL FOODS (ADMIN) */
export const getFoodsAdmin = async (req: Request, res: Response) => {
  try {
    const foods = await Food.find().sort({ createdAt: -1 });
    return res.json({ success: true, data: foods });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Error fetching foods",
    });
  }
};

/* ✅ GET FOODS (CUSTOMER): ONLY visible + available */
export const getFoodsCustomer = async (req: Request, res: Response) => {
  try {
    const foods = await Food.find({
      showToCustomer: true,
      available: true,
    }).sort({ createdAt: -1 });

    return res.json({ success: true, data: foods });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Error fetching foods",
    });
  }
};

/* ✅ UPDATE FOOD */
export const updateFood = async (req: Request, res: Response) => {
  try {
    const r = req as MulterRequest;

    const updateData: any = { ...req.body };

    // ✅ map frontend "type" to model "foodType"
    if (updateData.type) {
      updateData.foodType =
        updateData.type === "nonveg" ? "non-veg" : updateData.type;
      delete updateData.type;
    }

    // ✅ price should be number
    if (updateData.price !== undefined) {
      updateData.price = Number(updateData.price);
    }

    // ✅ if uploading a NEW image, delete OLD cloudinary image first
    if (r.file) {
      const existing = await Food.findById(req.params.id).select(
        "imagePublicId"
      );

      if (!existing) {
        return res
          .status(404)
          .json({ success: false, message: "Food not found" });
      }

      if (existing.imagePublicId) {
        // best-effort delete (don't fail update if cloudinary delete fails)
        try {
          await cloudinary.uploader.destroy(existing.imagePublicId);
        } catch (e) {
          // ignore
        }
      }

      updateData.imageUrl = r.file.path; // ✅ new Cloudinary URL
      updateData.imagePublicId = r.file.filename; // ✅ new public id
    }

    const updated = await Food.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
    });

    if (!updated) {
      return res.status(404).json({ success: false, message: "Food not found" });
    }

    return res.json({ success: true, data: updated });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Error updating food",
    });
  }
};

/* ✅ DELETE FOOD */
export const deleteFood = async (req: Request, res: Response) => {
  try {
    // ✅ get food first to know cloudinary public id
    const existing = await Food.findById(req.params.id).select("imagePublicId");

    if (!existing) {
      return res.status(404).json({ success: false, message: "Food not found" });
    }

    // ✅ delete from cloudinary first (best-effort)
    if (existing.imagePublicId) {
      try {
        await cloudinary.uploader.destroy(existing.imagePublicId);
      } catch (e) {
        // ignore cloudinary delete failure
      }
    }

    // ✅ delete from DB
    await Food.findByIdAndDelete(req.params.id);

    return res.json({ success: true, message: "Food deleted" });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Error deleting food",
    });
  }
};

/* ✅ TOGGLE AVAILABLE / SHOW TO CUSTOMER */
export const toggleFoodFlags = async (req: Request, res: Response) => {
  try {
    const { available, showToCustomer } = req.body;

    const updated = await Food.findByIdAndUpdate(
      req.params.id,
      {
        ...(typeof available === "boolean" ? { available } : {}),
        ...(typeof showToCustomer === "boolean" ? { showToCustomer } : {}),
      },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: "Food not found" });
    }

    return res.json({ success: true, data: updated });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Error updating food status",
    });
  }
};
