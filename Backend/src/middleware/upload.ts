import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "../config/cloudinary";
import type { UploadApiOptions } from "cloudinary";

const storage = new CloudinaryStorage({
  cloudinary,
  params: async (_req, _file): Promise<UploadApiOptions> => {
    return {
      folder: "restaurant_food",
      allowed_formats: ["jpg", "jpeg", "png", "webp"],
    };
  },
});

export const upload = multer({ storage });
