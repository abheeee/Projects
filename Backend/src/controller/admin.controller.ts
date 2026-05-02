import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import Admin from "../models/admin.model";

export const adminLogin = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "").trim();

    console.log("LOGIN EMAIL:", email);
    console.log("DB NAME:", mongoose.connection.name);
    console.log("COLLECTION NAME:", Admin.collection.name);

    const admin = await Admin.findOne({ email });
    console.log("FOUND ADMIN:", admin);

    if (!email || !password) {
      res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
      return;
    }

    if (!admin) {
      res.status(401).json({
        success: false,
        message: "Admin not found",
      });
      return;
    }

    const isMatch = await bcrypt.compare(password, admin.password);

    if (!isMatch) {
      res.status(401).json({
        success: false,
        message: "Invalid password",
      });
      return;
    }

    const token = jwt.sign(
      {
        id: String(admin._id),
        email: admin.email,
        role: "admin",
      },
      process.env.JWT_SECRET as string,
      { expiresIn: "7d" }
    );

    res.cookie("adminToken", token, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      success: true,
      message: "Admin login successful",
      token,
      admin: {
        _id: admin._id,
        name: admin.name,
        email: admin.email,
        role: "admin",
      },
    });
  } catch (error: any) {
    console.error("ADMIN LOGIN ERROR:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Server error",
    });
  }
};

export const adminLogout = async (
  _req: Request,
  res: Response
): Promise<void> => {
  res.clearCookie("adminToken", {
    httpOnly: true,
    sameSite: "lax",
    secure: false,
  });

  res.status(200).json({
    success: true,
    message: "Admin logged out successfully",
  });
};