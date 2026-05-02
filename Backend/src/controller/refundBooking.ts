import { Request, Response } from "express";
import Booking from "../models/booking.model";
import razorpay from "../utills/razorpay";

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
        message: "No Razorpay payment found",
      });
    }

    // Razorpay refund
    const refund = await razorpay.payments.refund(
      booking.razorpayPaymentId,
      {}
    );

    booking.paymentStatus = "refunded";
    booking.bookingStatus = "cancelled";

    await booking.save();

    return res.json({
      success: true,
      message: "Refund successful",
      refund,
    });
  } catch (error: any) {
    console.error("refund error:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};