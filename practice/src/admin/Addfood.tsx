"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "@/components/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast, Toaster } from "react-hot-toast";
import {
  Upload,
  ArrowLeft,
  Loader2,
  Image as ImageIcon,
  Menu,
} from "lucide-react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

/* ================= API BASE ================= */
const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

/* ================= TYPES ================= */
type CategoryFromApi = {
  _id?: string;
  id?: string;
  name: string;
};

type Category = {
  id: string;
  name: string;
};

const mapCategory = (c: CategoryFromApi): Category => ({
  id: (c._id || c.id || "").toString(),
  name: c.name,
});

function extractCategoryList(payload: any): CategoryFromApi[] {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.categories)) return payload.categories;
  return [];
}

async function apiFetch<T>(path: string, options: RequestInit = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      ...(options.body instanceof FormData
        ? {}
        : options.body
        ? { "Content-Type": "application/json" }
        : {}),
      ...(options.headers || {}),
    },
  });

  const text = await res.text();
  let data: any = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { message: text };
  }

  if (!res.ok) {
    throw new Error(data?.message || "Request failed");
  }

  return data as T;
}

type CreateFoodResponse =
  | { success: true; data: { imageUrl?: string } }
  | { success?: boolean; data?: any; message?: string };

const AddFoodPage: React.FC = () => {
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(false);

  const [foodName, setFoodName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [foodType, setFoodType] = useState<"veg" | "nonveg">("veg");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState<File | null>(null);

  const [preview, setPreview] = useState<string | null>(null);
  const [cloudImageUrl, setCloudImageUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const imageError = useMemo(() => {
    if (!image) return null;
    const maxMB = 3;
    const okTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!okTypes.includes(image.type)) return "Only JPG, PNG or WEBP allowed";
    if (image.size > maxMB * 1024 * 1024) return `Image must be <= ${maxMB}MB`;
    return null;
  }, [image]);

  const priceError = useMemo(() => {
    if (!price) return null;
    const p = Number(price);
    if (Number.isNaN(p)) return "Price must be a number";
    if (p <= 0) return "Price must be greater than 0";
    return null;
  }, [price]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setCloudImageUrl(null);
    if (preview) URL.revokeObjectURL(preview);

    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const resetForm = () => {
    setFoodName("");
    setCategoryId("");
    setFoodType("veg");
    setPrice("");
    setDescription("");
    setImage(null);

    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);

    setCloudImageUrl(null);
  };

  const loadCategories = async () => {
    try {
      setLoadingCategories(true);
      const payload = await apiFetch<any>("/api/categories/admin", {
        method: "GET",
      });

      const list = extractCategoryList(payload).map(mapCategory);
      setCategories(list);
    } catch (err: any) {
      toast.error(err.message || "Failed to load categories");
    } finally {
      setLoadingCategories(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleSubmit = async () => {
    if (!foodName.trim() || !categoryId || !price || !image) {
      toast.error("Please fill all fields");
      return;
    }
    if (priceError) return toast.error(priceError);
    if (imageError) return toast.error(imageError);

    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("name", foodName.trim());
      formData.append("categoryId", categoryId);
      formData.append("type", foodType);
      formData.append("price", price);
      formData.append("description", description);
      formData.append("image", image);

      const resp = await apiFetch<CreateFoodResponse>("/api/foods/create", {
        method: "POST",
        body: formData,
      });

      const uploadedUrl = (resp as any)?.data?.imageUrl;
      if (uploadedUrl) setCloudImageUrl(uploadedUrl);

      toast.success("Food added successfully");
      resetForm();
      navigate("/admin/admin-manage-menu");
    } catch (err: any) {
      toast.error(err.message || "Failed to add food");
    } finally {
      setIsSubmitting(false);
    }
  };

  const disabled = isSubmitting || loadingCategories;

  return (
    <div className="flex min-h-screen bg-zinc-50">
      <Toaster position="top-right" />

      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 min-w-0">
        <div className="sticky top-0 z-30 border-b border-zinc-200 bg-white">
          <div className="p-4 md:p-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-3">
              <Button
                variant="outline"
                size="icon"
                className="md:hidden rounded-xl"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu className="h-4 w-4" />
              </Button>

              <div>
                <h1 className="text-2xl font-bold text-zinc-900">Add New Food</h1>
                <p className="text-sm text-zinc-500">
                  Create a new menu item with image, type and category.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                onClick={() => navigate("/admin/admin-manage-menu")}
                className="rounded-xl"
              >
                <ArrowLeft size={16} className="mr-2" />
                Back to Menu
              </Button>

              <Button
                variant="outline"
                onClick={loadCategories}
                disabled={disabled}
                className="rounded-xl"
              >
                {loadingCategories ? "Loading..." : "Reload Categories"}
              </Button>
            </div>
          </div>
        </div>

        <div className="p-4 md:p-6">
          <div className="max-w-5xl">
            <Card className="rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
              <CardHeader className="bg-white border-b border-zinc-100">
                <CardTitle className="text-lg">Food Details</CardTitle>
              </CardHeader>

              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                  <div className="md:col-span-3 space-y-4">
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-zinc-700">
                        Food Name
                      </label>
                      <Input
                        placeholder="Eg: Paneer Tikka"
                        value={foodName}
                        onChange={(e) => setFoodName(e.target.value)}
                        disabled={disabled}
                        className="h-11 rounded-xl"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-sm font-medium text-zinc-700">
                        Category
                      </label>
                      <Select
                        value={categoryId}
                        onValueChange={setCategoryId}
                        disabled={disabled}
                      >
                        <SelectTrigger className="w-full h-11 rounded-xl">
                          <SelectValue
                            placeholder={
                              loadingCategories
                                ? "Loading categories..."
                                : "Select category"
                            }
                          />
                        </SelectTrigger>

                        <SelectContent className="z-50 bg-white border shadow-xl">
                          {categories.length === 0 ? (
                            <div className="px-3 py-2 text-sm text-zinc-500">
                              No categories found
                            </div>
                          ) : (
                            categories.map((cat) => (
                              <SelectItem key={cat.id} value={cat.id}>
                                {cat.name}
                              </SelectItem>
                            ))
                          )}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-sm font-medium text-zinc-700">
                        Food Type
                      </label>
                      <Select
                        value={foodType}
                        onValueChange={(v) => setFoodType(v as "veg" | "nonveg")}
                        disabled={disabled}
                      >
                        <SelectTrigger className="w-full h-11 rounded-xl">
                          <SelectValue />
                        </SelectTrigger>

                        <SelectContent className="z-50 bg-white border shadow-xl">
                          <SelectItem value="veg">Veg</SelectItem>
                          <SelectItem value="nonveg">Non-Veg</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-sm font-medium text-zinc-700">
                          Price (₹)
                        </label>
                        <Input
                          type="number"
                          placeholder="Eg: 199"
                          value={price}
                          onChange={(e) => setPrice(e.target.value)}
                          disabled={disabled}
                          min={0}
                          className="h-11 rounded-xl"
                        />
                        {priceError && (
                          <p className="text-xs text-red-600">{priceError}</p>
                        )}
                      </div>

                      <div className="space-y-1">
                        <label className="text-sm font-medium text-zinc-700">
                          Description
                        </label>
                        <Input
                          placeholder="Short food description"
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          disabled={disabled}
                          className="h-11 rounded-xl"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-zinc-700">
                        Image
                      </label>

                      <label
                        className={[
                          "cursor-pointer flex items-center justify-between gap-3",
                          "rounded-xl border border-zinc-200 bg-white px-4 py-3",
                          "transition hover:bg-zinc-50",
                          disabled ? "opacity-60 pointer-events-none" : "",
                        ].join(" ")}
                      >
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg border border-zinc-200 bg-zinc-50 flex items-center justify-center">
                            <Upload size={18} className="text-zinc-700" />
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-zinc-900">
                              {image ? "Change Image" : "Upload Image"}
                            </div>
                            <div className="text-xs text-zinc-500">
                              JPG / PNG / WEBP • up to 3MB
                            </div>
                          </div>
                        </div>

                        <div className="text-xs font-medium text-zinc-700 bg-zinc-100 px-3 py-1 rounded-full border border-zinc-200">
                          Browse
                        </div>

                        <input
                          type="file"
                          hidden
                          accept="image/*"
                          onChange={handleImageChange}
                          disabled={disabled}
                        />
                      </label>

                      {imageError && (
                        <p className="text-xs text-red-600">{imageError}</p>
                      )}
                    </div>

                    <Button
                      onClick={handleSubmit}
                      className="w-full h-11 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white"
                      disabled={disabled}
                    >
                      {isSubmitting ? (
                        <span className="flex items-center gap-2">
                          <Loader2 className="animate-spin" size={18} />
                          Adding...
                        </span>
                      ) : (
                        "Add Food"
                      )}
                    </Button>
                  </div>

                  <div className="md:col-span-2">
                    <div className="sticky top-6 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
                      <div className="text-sm font-semibold text-zinc-900">Preview</div>
                      <div className="text-xs text-zinc-500 mb-3">
                        Food card preview
                      </div>

                      <div className="rounded-xl border border-zinc-200 bg-zinc-50 overflow-hidden">
                        {preview ? (
                          <img
                            src={preview}
                            alt="Preview"
                            className="w-full h-48 object-cover"
                          />
                        ) : (
                          <div className="h-48 flex items-center justify-center text-zinc-400">
                            <div className="flex flex-col items-center gap-2">
                              <ImageIcon size={18} />
                              <span className="text-xs">No image selected</span>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="mt-3 space-y-1">
                        <div className="text-sm font-semibold text-zinc-900 line-clamp-1">
                          {foodName.trim() || "Food name"}
                        </div>
                        <div className="text-xs text-zinc-500 line-clamp-2">
                          {description.trim() || "Description will appear here"}
                        </div>

                        <div className="flex items-center justify-between pt-2">
                          <span className="text-sm font-bold text-zinc-900">
                            ₹ {price ? Number(price || 0).toLocaleString("en-IN") : "0"}
                          </span>
                          <span
                            className={[
                              "text-xs font-semibold px-2 py-1 rounded-full border",
                              foodType === "veg"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-red-50 text-red-700 border-red-200",
                            ].join(" ")}
                          >
                            {foodType === "veg" ? "Veg" : "Non-Veg"}
                          </span>
                        </div>
                      </div>

                      {cloudImageUrl && (
                        <div className="mt-4 rounded-xl border border-zinc-200 bg-zinc-50 p-3">
                          <div className="text-xs font-semibold text-zinc-700">
                            Uploaded Image
                          </div>
                          <img
                            src={cloudImageUrl}
                            alt="Cloudinary"
                            className="mt-2 w-full h-28 rounded-lg object-cover border border-zinc-200 bg-white"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddFoodPage;