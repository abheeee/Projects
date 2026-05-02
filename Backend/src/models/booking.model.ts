import mongoose, { Schema, Document } from "mongoose";

interface IFoodItem {
  id?: number;
  name: string;
  price: number;
  quantity: number;
}

interface IBookedTable {
  type: string;
  quantity: number;
  price: number;
  capacity?: number;
  totalCapacity?: number;
}

export interface IBooking extends Document {
  user: mongoose.Types.ObjectId;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  guests: number;
  date: string;
  time: string;
  food: IFoodItem[];
  bookedTables: IBookedTable[];
  subtotal: number;
  tax: number;
  grandTotal: number;
  paymentStatus: "pending" | "paid" | "failed" | "refunded";
  bookingStatus:
    | "booked"
    | "pending"
    | "confirmed"
    | "cancel_requested"
    | "cancelled"
    | "completed";
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
}

const FoodItemSchema = new Schema(
  {
    id: { type: Number, required: false },
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true },
  },
  { _id: false }
);

const BookedTableSchema = new Schema(
  {
    type: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true },
    price: { type: Number, required: true },
    capacity: { type: Number },
    totalCapacity: { type: Number },
  },
  { _id: false }
);

const BookingSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    customerName: {
      type: String,
      required: true,
      trim: true,
    },
    customerEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    customerPhone: {
      type: String,
      trim: true,
    },

    guests: { type: Number, required: true },
    date: { type: String, required: true },
    time: { type: String, required: true },

    food: { type: [FoodItemSchema], default: [] },
    bookedTables: { type: [BookedTableSchema], default: [] },

    subtotal: { type: Number, required: true },
    tax: { type: Number, required: true },
    grandTotal: { type: Number, required: true },

    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending",
    },

    bookingStatus: {
      type: String,
      enum: [
        "booked",
        "pending",
        "confirmed",
        "cancel_requested",
        "cancelled",
        "completed",
      ],
      default: "booked",
    },

    razorpayOrderId: { type: String },
    razorpayPaymentId: { type: String },
    razorpaySignature: { type: String },
  },
  { timestamps: true }
);

const Booking =
  (mongoose.models.Booking as mongoose.Model<IBooking>) ||
  mongoose.model<IBooking>("Booking", BookingSchema);

export default Booking;