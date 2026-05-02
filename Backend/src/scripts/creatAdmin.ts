import path from "path";
import dotenv from "dotenv";
dotenv.config({ path: path.resolve(process.cwd(), ".env") });

import bcrypt from "bcryptjs";
import connectDB from "../config/db";
import Admin from "../models/admin.model";

(async () => {
  try {
    await connectDB();

    const email = "admin@servsync.com";

    await Admin.deleteMany({ email });

    const hashedPassword = await bcrypt.hash("admin123", 10);

    const admin = await Admin.create({
      name: "Servsync Admin",
      email,
      password: hashedPassword,
    });

    console.log("Admin created successfully:", admin);
    process.exit(0);
  } catch (error) {
    console.error("Failed to create admin:", error);
    process.exit(1);
  }
})();