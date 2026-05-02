import mongoose, { Schema, Document } from "mongoose";

export interface IFood extends Document {
  name: string;
  description?: string;
  categoryId?: mongoose.Types.ObjectId;
  categoryName?: string;

  price: number;
  foodType?: "veg" | "non-veg";

  // ✅ Cloudinary image URL
  imageUrl?: string;

  // ✅ Cloudinary public_id (recommended for delete/update)
  imagePublicId?: string;

  available: boolean;
  showToCustomer: boolean;

  createdAt: Date;
  updatedAt: Date;
}

const FoodSchema = new Schema<IFood>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },

    categoryId: { type: Schema.Types.ObjectId, ref: "Category" },
    categoryName: { type: String, trim: true },

    price: { type: Number, required: true, min: 0 },
    foodType: { type: String, enum: ["veg", "non-veg"], default: "veg" },

    // ✅ Cloudinary URL stored here
    imageUrl: { type: String, trim: true },

    // ✅ store Cloudinary public_id
    imagePublicId: { type: String, trim: true },

    available: { type: Boolean, default: true },
    showToCustomer: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model<IFood>("Food", FoodSchema);
