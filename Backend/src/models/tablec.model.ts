import mongoose, { Schema, InferSchemaType, model } from "mongoose";

const tablecSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, unique: true },
    quantity: { type: Number, required: true, min: 1 },
    capacity: { type: Number, required: true, min: 1, default: 1 },
    price: { type: Number, default: 0, min: 0 },

    status: {
      type: String,
      enum: ["available", "unavailable"],
      default: "available",
    },

    showToCustomer: { type: Boolean, default: true },
  },
  { timestamps: true }
);

tablecSchema.pre("save", function () {
  if (this.name) {
    this.name = this.name.trim().replace(/\s+/g, " ");
  }
});

export type TableC = InferSchemaType<typeof tablecSchema>;

export const TableCModel =
  mongoose.models.TableC || model("TableC", tablecSchema);