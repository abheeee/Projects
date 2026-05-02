import { Request, Response } from "express";
import mongoose from "mongoose";
import Booking from "../models/booking.model";
import { AuthRequest } from "../middleware/auth.middleware";
import razorpay from "../utills/razorpay";

export const getMyBookings = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const email = req.user?.email?.trim().toLowerCase();

    const query: any = {
      user: new mongoose.Types.ObjectId(req.userId),
    };

    if (email) {
      query.$or = [
        { user: new mongoose.Types.ObjectId(req.userId) },
        { customerEmail: email },
      ];
      delete query.user;
    }

    const bookings = await Booking.find(query).sort({ createdAt: -1 });

    console.log("req.userId:", req.userId);
    console.log("req.user email:", email);
    console.log("my bookings count:", bookings.length);
    console.log("my bookings:", bookings);

    return res.status(200).json({
      success: true,
      bookings,
    });
  } catch (error: any) {
    console.error("getMyBookings error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch my bookings",
    });
  }
};

export const getAllBookings = async (_req: Request, res: Response) => {
  try {
    const bookings = await Booking.find()
      .populate("user", "name email phone")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      bookings,
    });
  } catch (error: any) {
    console.error("getAllBookings error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch bookings",
    });
  }
};

// customer-side update: only cancel request allowed
export const updateBookingStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { bookingStatus, paymentStatus } = req.body;

    if (!req.userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const booking = await Booking.findById(id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    if (String(booking.user) !== String(req.userId)) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to update this booking",
      });
    }

    if (bookingStatus) {
      const allowedUserStatuses = ["cancel_requested"];

      if (!allowedUserStatuses.includes(bookingStatus)) {
        return res.status(403).json({
          success: false,
          message: "You are not allowed to set this booking status",
        });
      }

      if (
        booking.bookingStatus === "cancelled" ||
        booking.bookingStatus === "completed"
      ) {
        return res.status(400).json({
          success: false,
          message: "This booking cannot be updated",
        });
      }

      booking.bookingStatus = bookingStatus;
    }

    if (paymentStatus) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to update payment status",
      });
    }

    await booking.save();

    return res.status(200).json({
      success: true,
      message:
        booking.bookingStatus === "cancel_requested"
          ? "Cancellation request sent successfully"
          : "Booking updated successfully",
      booking,
    });
  } catch (error: any) {
    console.error("updateBookingStatus error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update booking",
    });
  }
};

// admin-side update: can approve/reject/manage statuses
export const adminUpdateBookingStatus = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const { id } = req.params;
    const { bookingStatus, paymentStatus } = req.body;

    if (!req.userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const booking = await Booking.findById(id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    const allowedAdminStatuses = [
      "booked",
      "pending",
      "confirmed",
      "cancel_requested",
      "cancelled",
      "completed",
    ];

    const allowedPaymentStatuses = [
      "pending",
      "paid",
      "failed",
      "refunded",
    ];

    if (bookingStatus) {
      if (!allowedAdminStatuses.includes(bookingStatus)) {
        return res.status(400).json({
          success: false,
          message: "Invalid booking status",
        });
      }

      booking.bookingStatus = bookingStatus;
    }

    if (paymentStatus) {
      if (!allowedPaymentStatuses.includes(paymentStatus)) {
        return res.status(400).json({
          success: false,
          message: "Invalid payment status",
        });
      }

      booking.paymentStatus = paymentStatus;
    }

    await booking.save();

    return res.status(200).json({
      success: true,
      message: "Booking status updated successfully",
      booking,
    });
  } catch (error: any) {
    console.error("adminUpdateBookingStatus error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update booking status",
    });
  }
};

export const refundBooking = async (req: Request, res: Response) => {
  try {
    const { bookingId } = req.params;

    const booking = await Booking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    if (!booking.razorpayPaymentId) {
      return res.status(400).json({
        success: false,
        message: "No Razorpay payment found for this booking",
      });
    }

    if (booking.paymentStatus === "refunded") {
      return res.status(400).json({
        success: false,
        message: "Payment already refunded",
      });
    }

    if (booking.paymentStatus !== "paid") {
      return res.status(400).json({
        success: false,
        message: "Only paid bookings can be refunded",
      });
    }

    const refund = await razorpay.payments.refund(
      booking.razorpayPaymentId,
      {}
    );

    booking.paymentStatus = "refunded";
    booking.bookingStatus = "cancelled";

    await booking.save();

    return res.status(200).json({
      success: true,
      message: "Refund processed successfully",
      refund,
      booking,
    });
  } catch (error: any) {
    console.error("refundBooking error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Refund failed",
    });
  }
};