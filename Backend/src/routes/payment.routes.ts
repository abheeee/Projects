import { Router, Response } from "express";
import crypto from "crypto";
import Razorpay from "razorpay";
import Booking from "../models/booking.model";
import User from "../models/user.model";
import { protect, AuthRequest } from "../middleware/auth.middleware";

const router = Router();

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID as string,
  key_secret: process.env.RAZORPAY_KEY_SECRET as string,
});

// 1) Create Razorpay order
router.post("/create-order", protect, async (req: AuthRequest, res: Response) => {
  try {
    const { amount, receipt, notes } = req.body as {
      amount: number;
      receipt?: string;
      notes?: Record<string, any>;
    };

    if (!amount || amount < 100) {
      return res.status(400).json({
        success: false,
        message: "Invalid amount",
      });
    }

    const order = await razorpay.orders.create({
      amount: Math.round(amount),
      currency: "INR",
      receipt: receipt || `rcpt_${Date.now()}`,
      notes: notes || {},
    });

    return res.status(200).json({
      success: true,
      keyId: process.env.RAZORPAY_KEY_ID,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
    });
  } catch (error: any) {
    console.error("create-order error:", error);
    return res.status(500).json({
      success: false,
      message: error?.message || "Failed to create order",
    });
  }
});

// 2) Verify payment and save booking
router.post("/verify", protect, async (req: AuthRequest, res: Response) => {
  try {
    const {
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature,
      guests,
      date,
      time,
      food,
      bookedTables,
      subtotal,
      tax,
      grandTotal,
    } = req.body;

    if (!req.userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    if (!razorpay_payment_id || !razorpay_order_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: "Missing payment fields",
      });
    }

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET as string)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature",
      });
    }

    const user = await User.findById(req.userId).select("name email phone");
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // ✅ sanitize food safely
    const safeFood = Array.isArray(food)
      ? food.map((item: any) => ({
          id:
            item?.id !== undefined && item?.id !== null
              ? Number(item.id)
              : undefined,
          name: String(item?.name || ""),
          price: Number(item?.price || 0),
          quantity: Number(item?.quantity || 0),
        }))
      : [];

    // ✅ sanitize booked tables safely
    const safeBookedTables = Array.isArray(bookedTables)
      ? bookedTables.map((table: any) => ({
          type: String(table?.type || ""),
          quantity: Number(table?.quantity || 0),
          price: Number(table?.price || 0),
          capacity:
            table?.capacity !== undefined && table?.capacity !== null
              ? Number(table.capacity)
              : undefined,
          totalCapacity:
            table?.totalCapacity !== undefined && table?.totalCapacity !== null
              ? Number(table.totalCapacity)
              : undefined,
        }))
      : [];

    // ✅ debug logs
    console.log("Saving booking for user:", {
      userId: user._id,
      email: user.email,
      name: user.name,
    });

    console.log("Booking payload:", {
      guests,
      date,
      time,
      safeFood,
      safeBookedTables,
      subtotal,
      tax,
      grandTotal,
      razorpay_order_id,
      razorpay_payment_id,
    });

    const booking = await Booking.create({
      user: user._id,
      customerName: user.name,
      customerEmail: user.email,
      customerPhone: user.phone || "",

      guests: Number(guests || 0),
      date: String(date || ""),
      time: String(time || ""),
      food: safeFood,
      bookedTables: safeBookedTables,

      subtotal: Number(subtotal || 0),
      tax: Number(tax || 0),
      grandTotal: Number(grandTotal || 0),

      paymentStatus: "paid",
      bookingStatus: "booked",

      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
    });

    console.log("Saved booking:", booking);

    return res.status(200).json({
      success: true,
      message: "Payment verified and booking saved successfully",
      booking,
    });
  } catch (error: any) {
    console.error("verify payment error:", error);
    return res.status(500).json({
      success: false,
      message: error?.message || "Payment verification failed",
    });
  }
});

export default router;