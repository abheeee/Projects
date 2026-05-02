import express from "express";
import {
  submitFeedback,
  getPublishedFeedback,
  getAllFeedbackForAdmin,
  publishFeedback,
  unpublishFeedback,
  deleteFeedback,
} from "../controller/feedback.controller";
import { protect } from "../middleware/auth.middleware";
import { adminAuth } from "../middleware/admin.middleware";

const router = express.Router();

// Customer
router.post("/", protect, submitFeedback);

// Public
router.get("/", getPublishedFeedback);

// Admin
router.get("/admin/all", protect, adminAuth, getAllFeedbackForAdmin);
router.patch("/admin/:id/publish", protect, adminAuth, publishFeedback);
router.patch("/admin/:id/unpublish", protect, adminAuth, unpublishFeedback);
router.delete("/admin/:id", protect, adminAuth, deleteFeedback);

export default router;