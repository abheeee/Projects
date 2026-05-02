import "dotenv/config";

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";

import cartRoutes from "./routes/cart.routes";
import connectDB from "./config/db";
import categoryRoutes from "./routes/category.routes";
import authRoutes from "./routes/auth.routes";
import foodRoutes from "./routes/food.routes";
import tablecRoutes from "./routes/tablec.routes";
import bookingRoutes from "./routes/booking.routes";
import paymentRoutes from "./routes/payment.routes";
import feedbackRoutes from "./routes/feedback.routes";
import adminRoutes from "./routes/admin.routes";

const app = express();

app.use(
  cors({
    origin: ["http://localhost:5173", "http://localhost:5174"],
    credentials: true,
  })
);

app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, _res, next) => {
  console.log("REQUEST:", req.method, req.originalUrl);
  next();
});

app.get("/api/ping", (_req, res) => {
  return res.status(200).json({
    success: true,
    message: "pong",
  });
});

app.get("/api/debug/cookies", (req, res) => {
  return res.status(200).json({
    success: true,
    cookies: req.cookies,
    authHeader: req.headers.authorization || null,
  });
});

connectDB();

app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/foods", foodRoutes);
app.use("/api/table-types", tablecRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/feedback", feedbackRoutes);

app.get("/", (_req, res) => {
  res.send("API running");
});

app.use((err: any, _req: any, res: any, _next: any) => {
  console.error("GLOBAL ERROR:", err);
  return res.status(err.status || 500).json({
    success: false,
    message: err.message || "Server error",
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on ${PORT}`);
});