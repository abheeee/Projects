import { Request, Response } from "express";
import Feedback from "../models/feedback.model";
import { AuthRequest } from "../middleware/auth.middleware";

// Customer: submit feedback
export const submitFeedback = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { rating, message } = req.body as {
      rating?: number;
      message?: string;
    };

    if (!req.userId) {
      res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
      return;
    }

    if (!rating || !message?.trim()) {
      res.status(400).json({
        success: false,
        message: "Rating and feedback message are required",
      });
      return;
    }

    const numericRating = Number(rating);

    if (numericRating < 1 || numericRating > 5) {
      res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5",
      });
      return;
    }

    const feedback = await Feedback.create({
      user: req.userId,
      rating: numericRating,
      message: message.trim(),
      isPublished: false,
    });

    res.status(201).json({
      success: true,
      message: "Feedback submitted successfully",
      feedback,
    });
  } catch (error) {
    console.error("submitFeedback error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while submitting feedback",
    });
  }
};

// Public: get published feedback
export const getPublishedFeedback = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    const feedbacks = await Feedback.find({ isPublished: true })
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      feedbacks,
    });
  } catch (error) {
    console.error("getPublishedFeedback error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching feedback",
    });
  }
};

// Admin: get all feedback
export const getAllFeedbackForAdmin = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    const feedbacks = await Feedback.find({})
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: feedbacks.length,
      feedbacks,
    });
  } catch (error) {
    console.error("getAllFeedbackForAdmin error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching all feedback",
    });
  }
};

// Admin: publish feedback
export const publishFeedback = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    const feedback = await Feedback.findById(id);

    if (!feedback) {
      res.status(404).json({
        success: false,
        message: "Feedback not found",
      });
      return;
    }

    feedback.isPublished = true;
    await feedback.save();

    res.status(200).json({
      success: true,
      message: "Feedback published successfully",
      feedback,
    });
  } catch (error) {
    console.error("publishFeedback error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while publishing feedback",
    });
  }
};

// Admin: unpublish feedback
export const unpublishFeedback = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    const feedback = await Feedback.findById(id);

    if (!feedback) {
      res.status(404).json({
        success: false,
        message: "Feedback not found",
      });
      return;
    }

    feedback.isPublished = false;
    await feedback.save();

    res.status(200).json({
      success: true,
      message: "Feedback unpublished successfully",
      feedback,
    });
  } catch (error) {
    console.error("unpublishFeedback error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while unpublishing feedback",
    });
  }
};

// Admin: delete feedback
export const deleteFeedback = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    const feedback = await Feedback.findById(id);

    if (!feedback) {
      res.status(404).json({
        success: false,
        message: "Feedback not found",
      });
      return;
    }

    await Feedback.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Feedback deleted successfully",
    });
  } catch (error) {
    console.error("deleteFeedback error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while deleting feedback",
    });
  }
};