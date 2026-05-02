import mongoose, { Schema } from "mongoose";

const CartItemSchema = new Schema(
  {
    food: { type: Schema.Types.ObjectId, ref: "Food", required: true },
    qty: { type: Number, default: 1, min: 1 },
  },
  { _id: true }
);

const CartSchema = new Schema(
  {
    // ✅ IMPORTANT: store as string so token id can be anything
    user: { type: String, required: true, index: true },

    items: { type: [CartItemSchema], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model("Cart", CartSchema);
