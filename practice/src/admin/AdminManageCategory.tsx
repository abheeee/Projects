"use client";

import { useEffect, useMemo, useState } from "react";
import Sidebar from "@/components/Sidebar";
import { toast, Toaster } from "react-hot-toast";
import {
  Trash2,
  Save,
  Plus,
  Pencil,
  X,
  Menu,
  RefreshCw,
  Layers,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/* ================= TYPES ================= */
type CategoryFromApi = {
  _id?: string;
  id?: string;
  name: string;
  createdAt?: string;
};

type Category = {
  id: string;
  name: string;
  createdAt?: string;
  isDirty?: boolean;
};

/* ================= HELPERS ================= */
const normalizeName = (name: string) => name.trim().replace(/\s+/g, " ");
const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

async function apiFetch<T>(path: string, options: RequestInit = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.message || "Request failed");
  return data as T;
}

function mapCategory(c: CategoryFromApi): Category {
  const id = (c._id || c.id || "").toString();
  return {
    id,
    name: c.name,
    createdAt: c.createdAt,
    isDirty: false,
  };
}

function extractList(payload: any): CategoryFromApi[] {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.categories)) return payload.categories;
  return [];
}

function extractOne(payload: any): CategoryFromApi | null {
  if (payload?.data && typeof payload.data === "object") return payload.data;
  if (payload && typeof payload === "object") return payload;
  return null;
}

/* ================= COMPONENT ================= */
export default function AdminManageCategory() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");

  const editingCategory = useMemo(
    () => categories.find((c) => c.id === editingId) || null,
    [categories, editingId]
  );

  const loadCategories = async () => {
    try {
      setLoading(true);

      const payload = await apiFetch<any>("/api/categories/admin", {
        method: "GET",
      });

      const list = extractList(payload).map(mapCategory);
      setCategories(list);
    } catch (err: any) {
      toast.error(err.message || "Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const addCategory = async () => {
    const newName = normalizeName(name);
    if (!newName) return toast.error("Enter category name");

    const existsLocal = categories.some(
      (c) => c.name.toLowerCase() === newName.toLowerCase()
    );
    if (existsLocal) return toast.error("Category already exists");

    try {
      setLoading(true);

      const payload = await apiFetch<any>("/api/categories", {
        method: "POST",
        body: JSON.stringify({ name: newName }),
      });

      const created = extractOne(payload);
      if (!created) throw new Error("Invalid API response");

      setCategories((prev) => [mapCategory(created), ...prev]);
      setName("");
      toast.success("Category added successfully");
    } catch (err: any) {
      toast.error(err.message || "Failed to add category");
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (cat: Category) => {
    setEditingId(cat.id);
    setEditingName(cat.name);
    setCategories((prev) =>
      prev.map((c) => (c.id === cat.id ? { ...c, isDirty: false } : c))
    );
  };

  const cancelEdit = () => {
    const id = editingId;
    setEditingId(null);
    setEditingName("");

    if (id) {
      setCategories((prev) =>
        prev.map((c) => (c.id === id ? { ...c, isDirty: false } : c))
      );
    }
  };

  const updateEditingName = (value: string) => {
    setEditingName(value);
    const id = editingId;
    if (!id) return;

    setCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, isDirty: true } : c))
    );
  };

  const saveEdit = async (id: string) => {
    const newName = normalizeName(editingName);
    if (!newName) return toast.error("Category name required");

    const existsLocal = categories.some(
      (c) => c.id !== id && c.name.toLowerCase() === newName.toLowerCase()
    );
    if (existsLocal) return toast.error("Category already exists");

    try {
      setLoading(true);

      const payload = await apiFetch<any>(`/api/categories/${id}`, {
        method: "PUT",
        body: JSON.stringify({ name: newName }),
      });

      const updated = extractOne(payload);
      if (!updated) throw new Error("Invalid API response");

      setCategories((prev) =>
        prev.map((c) =>
          c.id === id ? { ...c, name: updated.name, isDirty: false } : c
        )
      );

      toast.success("Category updated successfully");
      setEditingId(null);
      setEditingName("");
    } catch (err: any) {
      toast.error(err.message || "Failed to update category");
    } finally {
      setLoading(false);
    }
  };

  const deleteCategory = async (id: string) => {
    if (!confirm("Are you sure you want to delete this category?")) return;

    try {
      setLoading(true);

      await apiFetch<any>(`/api/categories/${id}`, { method: "DELETE" });

      setCategories((prev) => prev.filter((c) => c.id !== id));
      if (editingId === id) cancelEdit();

      toast.success("Category deleted successfully");
    } catch (err: any) {
      toast.error(err.message || "Failed to delete category");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50">
      <Toaster position="top-right" />

      <div className="flex">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <main className="flex-1 min-w-0">
          <div className="sticky top-0 z-30 border-b border-zinc-200 bg-white">
            <div className="p-4 md:p-6 flex items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <Button
                  variant="outline"
                  size="icon"
                  className="md:hidden rounded-xl"
                  onClick={() => setSidebarOpen(true)}
                  aria-label="Open sidebar"
                >
                  <Menu className="h-4 w-4" />
                </Button>

                <div>
                  <div className="flex items-center gap-2">
                    <Layers className="text-zinc-700" size={20} />
                    <h1 className="text-2xl font-bold text-zinc-900">
                      Category Management
                    </h1>
                  </div>
                  <p className="text-sm text-zinc-500 mt-1">
                    Add, rename, and organize your menu categories.
                  </p>
                </div>
              </div>

              <Button
                variant="outline"
                onClick={loadCategories}
                disabled={loading}
                className="rounded-xl"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
                Refresh
              </Button>
            </div>
          </div>

          <div className="p-4 md:p-6 space-y-4">
            <Card className="rounded-2xl border border-zinc-200 bg-white shadow-sm">
              <CardHeader className="pb-2 border-b border-zinc-100">
                <CardTitle className="text-lg">Add Category</CardTitle>
              </CardHeader>

              <CardContent className="pt-4 flex flex-col md:flex-row gap-3 md:items-center">
                <Input
                  placeholder="Enter category name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") addCategory();
                  }}
                  disabled={loading}
                  className="h-11 rounded-xl"
                />

                <Button
                  onClick={addCategory}
                  disabled={loading}
                  className="h-11 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white flex items-center gap-2"
                >
                  <Plus size={18} />
                  {loading ? "Please wait..." : "Add"}
                </Button>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border border-zinc-200 bg-white shadow-sm overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between bg-white border-b border-zinc-100">
                <CardTitle className="text-lg">
                  Manage Categories{" "}
                  <span className="text-zinc-500 font-normal">
                    ({categories.length})
                  </span>
                </CardTitle>
              </CardHeader>

              <CardContent className="space-y-3 p-4">
                {loading && categories.length === 0 ? (
                  <div className="py-10 text-center text-sm text-zinc-500">
                    Loading...
                  </div>
                ) : categories.length === 0 ? (
                  <div className="py-10 text-center text-sm text-zinc-500">
                    No categories added
                  </div>
                ) : (
                  categories.map((cat) => {
                    const isEditing = editingId === cat.id;

                    return (
                      <div
                        key={cat.id}
                        className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 rounded-2xl border border-zinc-200 bg-white p-4"
                      >
                        <div className="flex-1 min-w-0">
                          {isEditing ? (
                            <Input
                              value={editingName}
                              onChange={(e) => updateEditingName(e.target.value)}
                              disabled={loading}
                              className="h-11 rounded-xl"
                            />
                          ) : (
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-zinc-900 truncate">
                                {cat.name}
                              </span>
                              <span className="text-xs px-2 py-0.5 rounded-full border border-zinc-200 bg-zinc-50 text-zinc-600">
                                Category
                              </span>
                            </div>
                          )}

                          {cat.createdAt && (
                            <div className="text-xs text-zinc-500 mt-1">
                              Created: {new Date(cat.createdAt).toLocaleDateString()}
                            </div>
                          )}
                        </div>

                        <div className="flex gap-2 justify-end">
                          {isEditing ? (
                            <>
                              <Button
                                disabled={loading || !editingCategory?.isDirty}
                                onClick={() => saveEdit(cat.id)}
                                className={`h-10 rounded-xl text-white ${
                                  editingCategory?.isDirty
                                    ? "bg-zinc-900 hover:bg-zinc-800"
                                    : "bg-zinc-300 cursor-not-allowed"
                                }`}
                              >
                                <Save size={16} className="mr-1" />
                                Save
                              </Button>

                              <Button
                                onClick={cancelEdit}
                                disabled={loading}
                                variant="outline"
                                className="h-10 rounded-xl"
                              >
                                <X size={16} className="mr-1" />
                                Cancel
                              </Button>
                            </>
                          ) : (
                            <>
                              <Button
                                onClick={() => startEdit(cat)}
                                disabled={loading}
                                variant="outline"
                                className="h-10 rounded-xl"
                              >
                                <Pencil size={16} className="mr-1" />
                                Edit
                              </Button>

                              <Button
                                onClick={() => deleteCategory(cat.id)}
                                disabled={loading}
                                className="h-10 rounded-xl bg-red-600 hover:bg-red-700 text-white"
                              >
                                <Trash2 size={16} className="mr-1" />
                                Delete
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}