"use client";

import React, { useState } from "react";
import { toast, Toaster } from "react-hot-toast";
import {
  Star,
  Send,
  MessageSquareText,
  CheckCircle2,
  BadgeInfo,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

type FeedbackPayload = {
  rating: number;
  message: string;
};

async function submitFeedback(payload: FeedbackPayload) {
  const token = localStorage.getItem("token");

  const res = await fetch(`${API_BASE}/api/feedback`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json();

  if (!res.ok || !data?.success) {
    throw new Error(data?.message || "Failed to submit feedback");
  }

  return data;
}

export default function ProfileFeedback() {
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const activeStars = hovered || rating;
  const messageLength = message.trim().length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!rating) {
      toast.error("Please select a star rating");
      return;
    }

    if (!message.trim()) {
      toast.error("Please write your feedback");
      return;
    }

    try {
      setLoading(true);

      await submitFeedback({
        rating,
        message: message.trim(),
      });

      toast.success("Feedback submitted successfully");
      setRating(0);
      setHovered(0);
      setMessage("");
    } catch (error: any) {
      console.error("feedback submit error:", error);
      toast.error(error?.message || "Failed to submit feedback");
    } finally {
      setLoading(false);
    }
  };

  const ratingLabel =
    rating === 1
      ? "Very Poor"
      : rating === 2
      ? "Poor"
      : rating === 3
      ? "Average"
      : rating === 4
      ? "Good"
      : rating === 5
      ? "Excellent"
      : "Not selected";

  return (
    <>
      <Toaster position="top-right" />

      <div className="flex h-full min-h-0 flex-col">
        <div className="shrink-0 border-b border-orange-100 pb-4">
          <h2 className="text-2xl font-bold tracking-tight">Feedback</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Share your experience and help us improve our service.
          </p>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto pt-5 pr-2">
          <div className="grid gap-6">
            <Card className="rounded-2xl border-none bg-transparent shadow-none">
              <CardHeader className="px-0 pb-3">
                <CardTitle className="flex items-center gap-2 text-lg font-bold">
                  <MessageSquareText className="h-5 w-5 text-orange-600" />
                  Share Your Feedback
                </CardTitle>
              </CardHeader>

              <CardContent className="px-0">
                <div className="overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm transition-all">
                  <div className="border-b border-orange-100 bg-gradient-to-r from-orange-50/80 via-white to-white px-5 py-4">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge
                            variant="outline"
                            className="rounded-full border-orange-200 bg-white px-3 py-1 text-[11px] font-semibold"
                          >
                            <BadgeInfo className="mr-1.5 h-3.5 w-3.5" />
                            Customer Feedback
                          </Badge>

                          <Badge
                            variant={rating ? "default" : "secondary"}
                            className="rounded-full px-3 py-1 text-[11px] font-semibold"
                          >
                            <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                            {rating ? `${rating}/5 Selected` : "Rating Required"}
                          </Badge>
                        </div>

                        <p className="text-xs leading-relaxed text-muted-foreground">
                          Tell us about your booking, food, service, or overall
                          experience.
                        </p>
                      </div>

                      <div className="w-fit rounded-xl border border-orange-100 bg-white px-4 py-2 shadow-sm">
                        <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                          Status
                        </div>
                        <div className="mt-0.5 text-sm font-bold text-foreground">
                          {loading ? "Submitting..." : "Ready to submit"}
                        </div>
                      </div>
                    </div>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-4 p-5">
                    <div className="rounded-xl border border-orange-100 bg-gradient-to-br from-orange-50/50 to-white p-5">
                      <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-foreground">
                        <Star className="h-4 w-4 text-orange-600" />
                        Rate Your Experience
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        {[1, 2, 3, 4, 5].map((star) => {
                          const filled = star <= activeStars;

                          return (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setRating(star)}
                              onMouseEnter={() => setHovered(star)}
                              onMouseLeave={() => setHovered(0)}
                              className={`rounded-2xl border p-3 transition-all duration-200 ${
                                filled
                                  ? "border-yellow-300 bg-yellow-50 shadow-sm"
                                  : "border-orange-100 bg-white hover:border-orange-200 hover:bg-orange-50"
                              }`}
                              aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
                            >
                              <Star
                                className={`h-7 w-7 transition-colors ${
                                  filled
                                    ? "fill-yellow-400 text-yellow-400"
                                    : "text-gray-300"
                                }`}
                              />
                            </button>
                          );
                        })}
                      </div>

                      <div className="mt-4 rounded-xl border border-orange-100 bg-white px-4 py-3">
                        <div className="text-[11px] uppercase tracking-wide text-muted-foreground">
                          Selected Rating
                        </div>
                        <div className="mt-1 text-sm font-semibold text-foreground">
                          {rating
                            ? `${rating}/5 - ${ratingLabel}`
                            : "No rating selected"}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-xl border border-orange-100 bg-white p-5">
                      <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
                        <MessageSquareText className="h-4 w-4 text-orange-600" />
                        Your Feedback
                      </div>

                      <textarea
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        rows={8}
                        placeholder="Write your feedback here..."
                        className="w-full resize-none rounded-xl border border-orange-100 bg-orange-50/20 px-4 py-3 text-sm outline-none transition focus:border-orange-300 focus:bg-white focus:ring-2 focus:ring-orange-100"
                      />

                      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          Your feedback helps us improve future bookings and service
                          quality.
                        </p>

                        <span className="text-[11px] text-muted-foreground">
                          {messageLength} characters
                        </span>
                      </div>
                    </div>

                    <div className="flex justify-end border-t border-orange-100 pt-4">
                      <Button
                        type="submit"
                        disabled={loading}
                        className="h-10 rounded-xl bg-orange-600 px-5 text-sm font-semibold text-white hover:bg-orange-700"
                      >
                        <Send className="mr-2 h-4 w-4" />
                        {loading ? "Submitting..." : "Submit Feedback"}
                      </Button>
                    </div>
                  </form>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}