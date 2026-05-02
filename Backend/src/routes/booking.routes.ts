import { Router } from "express";
import {
  getMyBookings,
  getAllBookings,
  updateBookingStatus,
  adminUpdateBookingStatus,
  refundBooking,
} from "../controller/booking.controller";
import { protect } from "../middleware/auth.middleware";

const router = Router();

router.get("/my", protect, getMyBookings);
router.get("/all", protect, getAllBookings);

// customer route
router.put("/:id/status", protect, updateBookingStatus);

// admin routes
router.put("/admin/:id/status", protect, adminUpdateBookingStatus);
router.post("/refund/:bookingId", protect, refundBooking);

export default router;