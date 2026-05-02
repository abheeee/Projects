import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import User from "../models/user.model";
import { AuthRequest } from "../middleware/auth.middleware";

const phoneRegex = /^\d{10}$/;

const normalizePhone = (p: any) =>
  String(p || "")
    .replace(/\D/g, "")
    .slice(-10);

const otpStore = new Map<string, { otp: string; expiresAt: number }>();

const signToken = (id: string) => {
  return jwt.sign({ id }, process.env.JWT_SECRET as string, {
    expiresIn: "1d",
  });
};

const generateOtp = () => String(Math.floor(100000 + Math.random() * 900000));

/* ======================= REGISTER ======================= */
export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, password, phone, address } = req.body;

    console.log("REGISTER BODY:", req.body);

    if (
      !name ||
      !email ||
      !password ||
      !phone ||
      !address?.city ||
      !address?.state
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const phoneStr = normalizePhone(phone);
    if (!phoneRegex.test(phoneStr)) {
      return res.status(400).json({
        success: false,
        message: "Phone number must be exactly 10 digits",
      });
    }

    const emailStr = String(email).trim().toLowerCase();

    const existingEmail = await User.findOne({ email: emailStr });
    if (existingEmail) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    const existingPhone = await User.findOne({ phone: phoneStr });
    if (existingPhone) {
      return res.status(409).json({
        success: false,
        message: "Phone already registered",
      });
    }

    console.log("CREATING USER...");

    const user = await User.create({
      name: String(name).trim(),
      email: emailStr,
      phone: phoneStr,
      address: {
        city: String(address.city).trim(),
        state: String(address.state).trim(),
      },
      password: String(password),
    });

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
      },
    });
  } catch (error: any) {
    console.error("REGISTER ERROR FULL:", error);
    console.error("REGISTER ERROR MESSAGE:", error?.message);
    console.error("REGISTER ERROR NAME:", error?.name);
    console.error("REGISTER ERROR STACK:", error?.stack);

    if (error?.code === 11000) {
      const key = Object.keys(error.keyPattern || {})[0];
      const msg =
        key === "phone"
          ? "Phone already registered"
          : "Email already registered";

      return res.status(409).json({
        success: false,
        message: msg,
      });
    }

    if (error instanceof mongoose.Error.ValidationError) {
      const firstKey = Object.keys(error.errors)[0];
      const msg = error.errors[firstKey]?.message || "Validation error";

      return res.status(400).json({
        success: false,
        message: msg,
      });
    }

    return res.status(500).json({
      success: false,
      message: error?.message || "Registration failed",
    });
  }
};

/* ======================= SEND OTP ======================= */
export const sendOtp = async (req: Request, res: Response) => {
  try {
    const { phone } = req.body;

    const phoneStr = normalizePhone(phone);
    if (!phoneRegex.test(phoneStr)) {
      return res.status(400).json({
        success: false,
        message: "Phone number must be exactly 10 digits",
      });
    }

    const user = await User.findOne({ phone: phoneStr });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "This phone is not registered. Please register first.",
      });
    }

    const otp = generateOtp();
    const expiresAt = Date.now() + 2 * 60 * 1000;

    otpStore.set(phoneStr, { otp, expiresAt });

    console.log("DEV OTP for", phoneStr, "=>", otp);

    return res.status(200).json({
      success: true,
      message: "OTP sent successfully",
    });
  } catch (e) {
    console.log("SEND OTP ERROR:", e);
    return res.status(500).json({
      success: false,
      message: "Failed to send OTP",
    });
  }
};

/* ======================= LOGIN WITH OTP ONLY ======================= */
export const loginWithOtp = async (req: Request, res: Response) => {
  try {
    const { phone, otp } = req.body;

    const phoneStr = normalizePhone(phone);
    const otpStr = String(otp || "").trim();

    if (!phoneRegex.test(phoneStr)) {
      return res.status(400).json({
        success: false,
        message: "Phone number must be exactly 10 digits",
      });
    }

    const record = otpStore.get(phoneStr);
    if (!record) {
      return res.status(400).json({
        success: false,
        message: "OTP not requested",
      });
    }

    if (Date.now() > record.expiresAt) {
      otpStore.delete(phoneStr);
      return res.status(400).json({
        success: false,
        message: "OTP expired",
      });
    }

    if (otpStr !== record.otp) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP",
      });
    }

    otpStore.delete(phoneStr);

    const user = await User.findOne({ phone: phoneStr });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const token = signToken(String(user._id));

    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
      },
    });
  } catch (e) {
    console.log("LOGIN OTP ERROR:", e);
    return res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
};

/* ======================= LOGIN (phone + password + otp) ======================= */
export const login = async (req: Request, res: Response) => {
  try {
    const { phone, password, otp } = req.body;

    if (!phone || !password || !otp) {
      return res.status(400).json({
        success: false,
        message: "Phone, password and OTP are required",
      });
    }

    const phoneStr = normalizePhone(phone);

    if (!phoneRegex.test(phoneStr)) {
      return res.status(400).json({
        success: false,
        message: "Phone number must be exactly 10 digits",
      });
    }

    const user = await User.findOne({ phone: phoneStr });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found. Please register first.",
      });
    }

    const isPasswordMatch = await user.comparePassword(String(password));

    console.log("LOGIN PHONE:", phoneStr);
    console.log("PASSWORD MATCH:", isPasswordMatch);

    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid password",
      });
    }

    const record = otpStore.get(phoneStr);

    if (!record) {
      return res.status(400).json({
        success: false,
        message: "OTP not requested",
      });
    }

    if (Date.now() > record.expiresAt) {
      otpStore.delete(phoneStr);
      return res.status(400).json({
        success: false,
        message: "OTP expired",
      });
    }

    if (String(otp).trim() !== record.otp) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP",
      });
    }

    otpStore.delete(phoneStr);

    const token = signToken(String(user._id));

    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
      },
    });
  } catch (e) {
    console.log("LOGIN ERROR:", e);
    return res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
};

/* ======================= PROFILE ======================= */
export const getProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as AuthRequest).userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const user = await User.findById(userId).select("-password");
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (e) {
    console.log("GET PROFILE ERROR:", e);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

/* ======================= LOGOUT ======================= */
export const logout = async (_req: Request, res: Response) => {
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });

  return res.status(200).json({
    success: true,
    message: "Logged out",
  });
};