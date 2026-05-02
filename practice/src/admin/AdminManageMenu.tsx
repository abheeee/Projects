"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "@/components/Sidebar";
import { toast, Toaster } from "react-hot-toast";
import {
  Trash2,
  Save,
  Plus,
  Image as ImageIcon,
  RefreshCcw,
  Pencil,
  ChevronLeft,
  ChevronRight,
  Utensils,
  BadgeCheck,
  BadgeX,
  LayoutList,
  Menu,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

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

  if (!res.ok) throw new Error(data?.message || "Request failed");
  return data as T;
}

type CategoryFromApi = { _id?: string; id?: string; name: string };
type Category = { id: string; name: string };

type FoodFromApi = {
  _id?: string;
  id?: string;
  name: string;
  description?: string;
  categoryId?: string;
  categoryName?: string;
  price: number;
  foodType?: "veg" | "non-veg";
  imageUrl?: string;
  available: boolean;
};

type FoodItem = {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  categoryName?: string;
  price: number;
  foodType: "veg" | "nonveg";
  available: boolean;
  imageUrl?: string;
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

function extractFoodList(payload: any): FoodFromApi[] {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.foods)) return payload.foods;
  return [];
}

function mapFood(f: FoodFromApi): FoodItem {
  const id = (f._id || f.id || "").toString();
  return {
    id,
    name: f.name || "",
    description: f.description || "",
    categoryId: (f.categoryId || "").toString(),
    categoryName: f.categoryName || "",
    price: Number(f.price ?? 0),
    foodType: f.foodType === "non-veg" ? "nonveg" : "veg",
    available: !!f.available,
    imageUrl: f.imageUrl,
  };
}

const Badge = ({
  children,
  tone = "gray",
}: {
  children: React.ReactNode;
  tone?: "gray" | "green" | "red" | "blue" | "amber";
}) => {
  const cls =
    tone === "green"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : tone === "red"
      ? "bg-red-50 text-red-700 border-red-200"
      : tone === "blue"
      ? "bg-blue-50 text-blue-700 border-blue-200"
      : tone === "amber"
      ? "bg-amber-50 text-amber-700 border-amber-200"
      : "bg-zinc-100 text-zinc-700 border-zinc-200";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold ${cls}`}
    >
      {children}
    </span>
  );
};

function money(n: number) {
  return `₹ ${Number(n || 0).toLocaleString("en-IN")}`;
}

const statCardBase = "rounded-2xl border border-zinc-200 shadow-sm";

export default function AdminManageMenu() {
  const navigate = useNavigate();

  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [rowsPerPage, setRowsPerPage] = useState<10 | 20 | 50>(10);
  const [page, setPage] = useState(1);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<FoodItem | null>(null);
  const [editImage, setEditImage] = useState<File | null>(null);
  const [editPreview, setEditPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const loadCategories = async () => {
    const payload = await apiFetch<any>("/api/categories/admin", {
      method: "GET",
    });
    setCategories(extractCategoryList(payload).map(mapCategory));
  };

  const loadFoods = async () => {
    const payload = await apiFetch<any>("/api/foods/admin", { method: "GET" });
    setFoods(extractFoodList(payload).map(mapFood));
  };

  const refreshAll = async () => {
    try {
      setLoading(true);
      await Promise.all([loadCategories(), loadFoods()]);
      toast.success("Refreshed");
    } catch (err: any) {
      toast.error(err.message || "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshAll();
  }, []);

  const totalPages = Math.max(1, Math.ceil(foods.length / rowsPerPage));

  useEffect(() => setPage(1), [rowsPerPage]);
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const pageItems = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return foods.slice(start, start + rowsPerPage);
  }, [foods, page, rowsPerPage]);

  const stats = useMemo(() => {
    const total = foods.length;
    const available = foods.filter((f) => f.available).length;
    const notAvailable = total - available;
    const veg = foods.filter((f) => f.foodType === "veg").length;
    const nonveg = foods.filter((f) => f.foodType !== "veg").length;
    return { total, available, notAvailable, veg, nonveg };
  }, [foods]);

  const openEdit = (food: FoodItem) => {
    setEditing({ ...food });
    setEditImage(null);
    setEditPreview(null);
    setOpen(true);
  };

  const closeEdit = () => {
    setOpen(false);
    setEditing(null);
    setEditImage(null);
    setEditPreview(null);
  };

  const onPickImage = (file?: File) => {
    if (!file) return;
    setEditImage(file);
    setEditPreview(URL.createObjectURL(file));
  };

  const saveEdit = async () => {
    if (!editing) return;

    const price = Number(editing.price);
    if (!editing.name.trim()) return toast.error("Name is required");
    if (!editing.categoryId) return toast.error("Category is required");
    if (Number.isNaN(price) || price <= 0)
      return toast.error("Valid price required");

    try {
      setSaving(true);

      const form = new FormData();
      form.append("name", editing.name.trim());
      form.append("description", editing.description || "");
      form.append("categoryId", editing.categoryId);
      form.append("type", editing.foodType);
      form.append("price", String(price));
      form.append("available", String(editing.available));
      if (editImage) form.append("image", editImage);

      await apiFetch(`/api/foods/${editing.id}`, {
        method: "PUT",
        body: form,
      });

      toast.success("Food updated");
      await loadFoods();
      closeEdit();
    } catch (err: any) {
      toast.error(err.message || "Failed to update food");
    } finally {
      setSaving(false);
    }
  };

  const deleteFood = async (id: string) => {
    if (!confirm("Delete this food?")) return;
    try {
      setLoading(true);
      await apiFetch(`/api/foods/${id}`, { method: "DELETE" });
      toast.success("Food deleted");
      setFoods((prev) => prev.filter((f) => f.id !== id));
    } catch (err: any) {
      toast.error(err.message || "Failed to delete food");
    } finally {
      setLoading(false);
    }
  };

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
                <Menu size={16} />
              </Button>

              <div>
                <h1 className="text-2xl font-bold text-zinc-900 flex items-center gap-2">
                  <LayoutList className="text-zinc-700" size={22} />
                  Menu Management
                </h1>
                <p className="text-sm text-zinc-500">
                  Edit, delete and manage food items.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                onClick={refreshAll}
                disabled={loading}
                className="rounded-xl"
              >
                <RefreshCcw size={16} className="mr-2" />
                {loading ? "Refreshing..." : "Refresh"}
              </Button>

              <Button
                onClick={() => navigate("/admin/addfood")}
                className="rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white"
              >
                <Plus size={18} className="mr-2" />
                Add Food
              </Button>
            </div>
          </div>
        </div>

        <div className="p-4 md:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <Card className={statCardBase}>
              <CardContent className="p-4">
                <div className="text-xs text-zinc-500">Total Items</div>
                <div className="text-2xl font-bold text-zinc-900 flex items-center gap-2">
                  <Utensils size={18} className="text-zinc-500" />
                  {stats.total}
                </div>
              </CardContent>
            </Card>

            <Card className={statCardBase}>
              <CardContent className="p-4">
                <div className="text-xs text-zinc-500">Available</div>
                <div className="text-2xl font-bold text-zinc-900 flex items-center gap-2">
                  <BadgeCheck size={18} className="text-zinc-500" />
                  {stats.available}
                </div>
              </CardContent>
            </Card>

            <Card className={statCardBase}>
              <CardContent className="p-4">
                <div className="text-xs text-zinc-500">Not Available</div>
                <div className="text-2xl font-bold text-zinc-900 flex items-center gap-2">
                  <BadgeX size={18} className="text-zinc-500" />
                  {stats.notAvailable}
                </div>
              </CardContent>
            </Card>

            <Card className={statCardBase}>
              <CardContent className="p-4">
                <div className="text-xs text-zinc-500">Veg</div>
                <div className="text-2xl font-bold text-zinc-900">{stats.veg}</div>
              </CardContent>
            </Card>

            <Card className={statCardBase}>
              <CardContent className="p-4">
                <div className="text-xs text-zinc-500">Non-Veg</div>
                <div className="text-2xl font-bold text-zinc-900">
                  {stats.nonveg}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between bg-white border-b border-zinc-100">
              <CardTitle className="text-lg">
                Foods{" "}
                <span className="text-zinc-500 font-normal">
                  ({foods.length})
                </span>
              </CardTitle>
              <div className="text-sm text-zinc-500">
                Page <span className="font-semibold">{page}</span> of{" "}
                <span className="font-semibold">{totalPages}</span>
              </div>
            </CardHeader>

            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-zinc-50">
                    <TableRow>
                      <TableHead className="w-[70px]">Image</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead className="w-[140px]">Price</TableHead>
                      <TableHead className="w-[200px]">Category</TableHead>
                      <TableHead className="w-[140px]">Type</TableHead>
                      <TableHead className="w-[170px]">Availability</TableHead>
                      <TableHead className="w-[190px] text-right">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {pageItems.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="py-14 text-center">
                          <div className="text-sm font-semibold text-zinc-900">
                            {loading ? "Loading..." : "No foods yet"}
                          </div>
                          <div className="text-sm text-zinc-500 mt-1">
                            Add your first food item using the button above.
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      pageItems.map((f, idx) => {
                        const catName =
                          categories.find((c) => c.id === f.categoryId)?.name ||
                          f.categoryName ||
                          "—";

                        return (
                          <TableRow
                            key={f.id}
                            className={idx % 2 === 0 ? "bg-white" : "bg-zinc-50/50"}
                          >
                            <TableCell>
                              {f.imageUrl ? (
                                <img
                                  src={f.imageUrl}
                                  alt={f.name}
                                  className="h-10 w-10 rounded-lg object-cover border bg-white"
                                  onError={(e) => {
                                    (
                                      e.currentTarget as HTMLImageElement
                                    ).style.display = "none";
                                  }}
                                />
                              ) : (
                                <div className="h-10 w-10 rounded-lg border flex items-center justify-center text-zinc-400 bg-white">
                                  <ImageIcon size={18} />
                                </div>
                              )}
                            </TableCell>

                            <TableCell>
                              <div className="font-semibold text-zinc-900">
                                {f.name}
                              </div>
                              {f.description ? (
                                <div className="text-xs text-zinc-600 line-clamp-1">
                                  {f.description}
                                </div>
                              ) : (
                                <div className="text-xs text-zinc-400">
                                  No description
                                </div>
                              )}
                            </TableCell>

                            <TableCell className="font-medium">
                              {money(f.price)}
                            </TableCell>

                            <TableCell>
                              <Badge tone="blue">{catName}</Badge>
                            </TableCell>

                            <TableCell>
                              {f.foodType === "veg" ? (
                                <Badge tone="green">Veg</Badge>
                              ) : (
                                <Badge tone="red">Non-Veg</Badge>
                              )}
                            </TableCell>

                            <TableCell>
                              {f.available ? (
                                <Badge tone="green">Available</Badge>
                              ) : (
                                <Badge tone="amber">Not Available</Badge>
                              )}
                            </TableCell>

                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                <Button
                                  variant="outline"
                                  onClick={() => openEdit(f)}
                                  disabled={loading}
                                  className="rounded-xl"
                                >
                                  <Pencil size={16} className="mr-2" />
                                  Edit
                                </Button>

                                <Button
                                  onClick={() => deleteFood(f.id)}
                                  disabled={loading}
                                  className="rounded-xl bg-red-600 hover:bg-red-700 text-white"
                                >
                                  <Trash2 size={16} className="mr-2" />
                                  Delete
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>

              <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between p-4 border-t border-zinc-100 bg-white">
                <div className="text-sm text-zinc-600">
                  Showing{" "}
                  <span className="font-semibold">
                    {foods.length === 0 ? 0 : (page - 1) * rowsPerPage + 1}
                  </span>{" "}
                  to{" "}
                  <span className="font-semibold">
                    {Math.min(page * rowsPerPage, foods.length)}
                  </span>{" "}
                  of <span className="font-semibold">{foods.length}</span> foods
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={loading || page === 1}
                    className="rounded-xl"
                  >
                    <ChevronLeft size={16} className="mr-2" />
                    Prev
                  </Button>

                  <span className="text-sm text-zinc-700">
                    Page <span className="font-semibold">{page}</span> /{" "}
                    <span className="font-semibold">{totalPages}</span>
                  </span>

                  <Button
                    variant="outline"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={loading || page === totalPages}
                    className="rounded-xl"
                  >
                    Next
                    <ChevronRight size={16} className="ml-2" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Dialog
            open={open}
            onOpenChange={(v) => (v ? setOpen(true) : closeEdit())}
          >
            <DialogContent className="max-w-2xl z-[9999] bg-white max-h-[85vh] overflow-visible rounded-2xl">
              <DialogHeader>
                <DialogTitle className="text-lg">Edit Food</DialogTitle>
              </DialogHeader>

              {!editing ? (
                <div className="text-sm text-zinc-500">No item selected</div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs font-semibold text-zinc-600 mb-1">
                        Name
                      </p>
                      <input
                        value={editing.name}
                        onChange={(e) =>
                          setEditing((p) =>
                            p ? { ...p, name: e.target.value } : p
                          )
                        }
                        disabled={saving}
                        className="w-full rounded-xl border px-3 py-2 text-sm"
                      />
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-zinc-600 mb-1">
                        Price (₹)
                      </p>
                      <input
                        type="number"
                        min={0}
                        value={editing.price}
                        onChange={(e) =>
                          setEditing((p) =>
                            p
                              ? { ...p, price: Number(e.target.value) }
                              : p
                          )
                        }
                        disabled={saving}
                        className="w-full rounded-xl border px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-zinc-600 mb-1">
                      Description
                    </p>
                    <input
                      value={editing.description}
                      onChange={(e) =>
                        setEditing((p) =>
                          p ? { ...p, description: e.target.value } : p
                        )
                      }
                      disabled={saving}
                      className="w-full rounded-xl border px-3 py-2 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <p className="text-xs font-semibold text-zinc-600 mb-1">
                        Category
                      </p>
                      <Select
                        value={editing.categoryId}
                        onValueChange={(v) =>
                          setEditing((p) =>
                            p ? { ...p, categoryId: v } : p
                          )
                        }
                        disabled={saving}
                      >
                        <SelectTrigger className="rounded-xl">
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent
                          className="bg-white z-[99999]"
                          position="popper"
                        >
                          {categories.map((c) => (
                            <SelectItem key={c.id} value={c.id}>
                              {c.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-zinc-600 mb-1">
                        Food Type
                      </p>
                      <Select
                        value={editing.foodType}
                        onValueChange={(v) =>
                          setEditing((p) =>
                            p
                              ? { ...p, foodType: v as "veg" | "nonveg" }
                              : p
                          )
                        }
                        disabled={saving}
                      >
                        <SelectTrigger className="rounded-xl">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent
                          className="bg-white z-[99999]"
                          position="popper"
                        >
                          <SelectItem value="veg">Veg</SelectItem>
                          <SelectItem value="nonveg">Non-Veg</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-zinc-600 mb-1">
                        Availability
                      </p>
                      <Select
                        value={editing.available ? "available" : "not"}
                        onValueChange={(v) =>
                          setEditing((p) =>
                            p ? { ...p, available: v === "available" } : p
                          )
                        }
                        disabled={saving}
                      >
                        <SelectTrigger className="rounded-xl">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent
                          className="bg-white z-[99999]"
                          position="popper"
                        >
                          <SelectItem value="available">Available</SelectItem>
                          <SelectItem value="not">Not Available</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="rounded-xl border p-4 bg-zinc-50">
                    <p className="text-xs font-semibold text-zinc-600 mb-2">
                      Image
                    </p>

                    <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
                      <div className="flex items-center gap-3">
                        {editPreview ? (
                          <img
                            src={editPreview}
                            alt="New preview"
                            className="w-20 h-20 rounded-xl object-cover border bg-white"
                          />
                        ) : editing.imageUrl ? (
                          <img
                            src={editing.imageUrl}
                            alt="Food"
                            className="w-20 h-20 rounded-xl object-cover border bg-white"
                            onError={(e) => {
                              (
                                e.currentTarget as HTMLImageElement
                              ).style.display = "none";
                            }}
                          />
                        ) : (
                          <div className="w-20 h-20 rounded-xl border bg-white flex items-center justify-center text-zinc-400">
                            <ImageIcon size={18} />
                          </div>
                        )}

                        <label className="cursor-pointer inline-flex items-center gap-2 rounded-xl border bg-white px-3 py-2 text-sm hover:bg-zinc-50">
                          Change Image
                          <input
                            type="file"
                            hidden
                            accept="image/*"
                            onChange={(e) => onPickImage(e.target.files?.[0])}
                            disabled={saving}
                          />
                        </label>
                      </div>

                      <div className="text-xs text-zinc-500">
                        Uploading a new image will replace the old one.
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <DialogFooter className="gap-2">
                <Button variant="outline" onClick={closeEdit} disabled={saving} className="rounded-xl">
                  Cancel
                </Button>

                <Button
                  onClick={saveEdit}
                  disabled={saving || !editing}
                  className="rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white"
                >
                  <Save size={16} className="mr-2" />
                  {saving ? "Saving..." : "Save Changes"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  );
}