import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";

const ProfilePersonalDetails: React.FC = () => {
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    name: "Abhishek",
    phone: "7022565570",
    email: "abhisheksalian15@gmail.com",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = () => {
    setIsEditing(false);
    console.log("Updated data:", formData);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ✅ Full-width Navbar */}
      <Navbar />

      {/* ✅ Page Container */}
      <main className="max-w-7xl mx-auto px-6 pt-6">
        {/* Back Button */}
        <button
          onClick={() => navigate("/profile")}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900 transition"
        >
          ← Back to Profile
        </button>

        {/* Card Center */}
        <div className="flex justify-center">
          <div className="w-full max-w-xl bg-white p-6 rounded-xl shadow-md">
            <h2 className="text-2xl font-semibold mb-6">
              Personal Details
            </h2>

            {/* Full Name */}
            <div className="mb-5">
              <label className="block text-sm font-medium mb-1">
                Full Name
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                disabled={!isEditing}
                className={`w-full px-4 py-2 border rounded-md ${
                  isEditing
                    ? "border-gray-300 bg-white"
                    : "bg-gray-100 cursor-not-allowed"
                }`}
              />
            </div>

            {/* Mobile Number */}
            <div className="mb-5">
              <label className="block text-sm font-medium mb-1">
                Mobile Number
              </label>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                disabled={!isEditing}
                className={`w-full px-4 py-2 border rounded-md ${
                  isEditing
                    ? "border-gray-300 bg-white"
                    : "bg-gray-100 cursor-not-allowed"
                }`}
              />
            </div>

            {/* Email */}
            <div className="mb-8">
              <label className="block text-sm font-medium mb-1">
                Email
              </label>
              <input
                type="email"
                value={formData.email}
                disabled
                className="w-full px-4 py-2 border rounded-md bg-gray-100 cursor-not-allowed"
              />
              <p className="text-xs text-gray-500 mt-1">
                Email cannot be changed
              </p>
            </div>

            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="px-6 py-2 border rounded-md hover:bg-gray-100 transition"
              >
                Edit Details
              </button>
            ) : (
              <div className="flex gap-3">
                <button
                  onClick={handleSave}
                  className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
                >
                  Save Changes
                </button>
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-6 py-2 border rounded-md hover:bg-gray-100 transition"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default ProfilePersonalDetails;
