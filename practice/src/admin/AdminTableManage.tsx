"use client";

import React, { useEffect, useMemo, useState } from "react";
import Sidebar from "@/components/Sidebar";
import { toast, Toaster } from "react-hot-toast";
import {
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  RefreshCw,
  Menu,
  LayoutList,
  Armchair,
  BadgeCheck,
  BadgeX,
  Eye,
  EyeOff,
  IndianRupee,
  Users,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";

/* ================= TYPES ================= */
type TableTypeItem = {
  _id: string;
  name: string;
  quantity: number;
  capacity: number;
  price?: number;
  status: "available" | "unavailable";
  showToCustomer: boolean;
};

/* ================= CONFIG ================= */
const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

const API = {
  list: `${API_BASE}/api/table-types`,
  create: `${API_BASE}/api/table-types`,
  update: (id: string) => `${API_BASE}/api/table-types/${id}`,
  remove: (id: string) => `${API_BASE}/api/table-types/${id}`,
};

function normalizeName(name: string) {
  return name.trim().replace(/\s+/g, " ");
}

async function safeJson(res: Response) {
  const text = await res.text();
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    throw new Error("Server returned invalid JSON");
  }
}

function extractList(payload: any): TableTypeItem[] {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
}

function throwIfAuth(res: Response) {
  if (res.status === 401) throw new Error("Please login again.");
  if (res.status === 403) throw new Error("Admin access only.");
}

function toNumberOrUndefined(v: string) {
  const trimmed = v.trim();
  if (!trimmed) return undefined;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : undefined;
}

function money(n?: number) {
  return `₹ ${Number(n || 0).toLocaleString("en-IN")}`;
}

function getStatusLabel(status: "available" | "unavailable") {
  return status === "available" ? "Available" : "Unavailable";
}

/* ================= PAGE ================= */
export default function AdminTableManage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [items, setItems] = useState<TableTypeItem[]>([]);

  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState<number>(1);
  const [capacity, setCapacity] = useState<number>(1);
  const [price, setPrice] = useState<string>("");
  const [status, setStatus] = useState<"available" | "unavailable">("available");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editQuantity, setEditQuantity] = useState<number>(1);
  const [editCapacity, setEditCapacity] = useState<number>(1);
  const [editPrice, setEditPrice] = useState<string>("");
  const [editStatus, setEditStatus] = useState<"available" | "unavailable">(
    "available"
  );

  /* ================= FETCH ================= */
  const fetchItems = async () => {
    setLoading(true);
    try {
      const res = await fetch(API.list, {
        method: "GET",
        credentials: "include",
      });

      throwIfAuth(res);

      const data = await safeJson(res);
      if (!res.ok) throw new Error(data?.message || "Failed to load table types");

      setItems(extractList(data));
    } catch (e: any) {
      toast.error(e?.message || "Error loading table types");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  /* ================= STATS ================= */
  const stats = useMemo(() => {
    const total = items.length;
    const available = items.filter((i) => i.status === "available").length;
    const unavailable = items.filter((i) => i.status === "unavailable").length;
    const shown = items.filter((i) => i.showToCustomer).length;
    const hidden = total - shown;
    return { total, available, unavailable, shown, hidden };
  }, [items]);

  /* ================= ADD ================= */
  const addItem = async () => {
    const cleanName = normalizeName(name);
    if (!cleanName) return toast.error("Table type name required");
    if (!quantity || quantity < 1) return toast.error("Quantity must be at least 1");
    if (!capacity || capacity < 1) return toast.error("Capacity must be at least 1");

    const parsedPrice = toNumberOrUndefined(price);
    if (parsedPrice !== undefined && parsedPrice < 0) {
      return toast.error("Price must be 0 or greater");
    }

    setSaving(true);
    try {
      const payload = {
        name: cleanName,
        quantity,
        capacity,
        ...(parsedPrice !== undefined ? { price: parsedPrice } : {}),
        status,
        showToCustomer: true,
      };

      const res = await fetch(API.create, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      throwIfAuth(res);

      const data = await safeJson(res);
      if (!res.ok) throw new Error(data?.message || "Failed to create");

      toast.success("Added successfully");
      setName("");
      setQuantity(1);
      setCapacity(1);
      setPrice("");
      setStatus("available");
      await fetchItems();
    } catch (e: any) {
      toast.error(e?.message || "Create failed");
    } finally {
      setSaving(false);
    }
  };

  /* ================= EDIT ================= */
  const startEdit = (row: TableTypeItem) => {
    setEditingId(row._id);
    setEditName(row.name);
    setEditQuantity(row.quantity);
    setEditCapacity(row.capacity ?? 1);
    setEditPrice(row.price === undefined || row.price === null ? "" : String(row.price));
    setEditStatus(row.status);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditName("");
    setEditQuantity(1);
    setEditCapacity(1);
    setEditPrice("");
    setEditStatus("available");
  };

  const saveEdit = async (id: string) => {
    const cleanName = normalizeName(editName);
    if (!cleanName) return toast.error("Table type name required");
    if (!editQuantity || editQuantity < 1) return toast.error("Quantity must be at least 1");
    if (!editCapacity || editCapacity < 1) return toast.error("Capacity must be at least 1");

    const parsedPrice = toNumberOrUndefined(editPrice);
    if (parsedPrice !== undefined && parsedPrice < 0) {
      return toast.error("Price must be 0 or greater");
    }

    setSaving(true);
    try {
      const payload = {
        name: cleanName,
        quantity: Number(editQuantity),
        capacity: Number(editCapacity),
        ...(parsedPrice !== undefined ? { price: parsedPrice } : {}),
        status: editStatus,
        showToCustomer:
          items.find((x) => x._id === id)?.showToCustomer ?? true,
      };

      const res = await fetch(API.update(id), {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      throwIfAuth(res);

      const data = await safeJson(res);
      if (!res.ok) throw new Error(data?.message || "Failed to update");

      toast.success("Updated successfully");
      cancelEdit();
      await fetchItems();
    } catch (e: any) {
      toast.error(e?.message || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  /* ================= TOGGLES ================= */
  const toggleField = async (
    id: string,
    field: "status" | "showToCustomer",
    value: "available" | "unavailable" | boolean
  ) => {
    setItems((prev) =>
      prev.map((t) => (t._id === id ? { ...t, [field]: value } : t))
    );

    try {
      const res = await fetch(API.update(id), {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: value }),
      });

      throwIfAuth(res);

      const data = await safeJson(res);
      if (!res.ok) throw new Error(data?.message || "Failed to update");

      if (field === "status") {
        toast.success(
          value === "available"
            ? "Table marked as available"
            : "Table marked as unavailable"
        );
      }
    } catch (e: any) {
      toast.error(e?.message || "Toggle failed");
      await fetchItems();
    }
  };

  /* ================= DELETE ================= */
  const deleteItem = async (id: string) => {
    try {
      const res = await fetch(API.remove(id), {
        method: "DELETE",
        credentials: "include",
      });

      throwIfAuth(res);

      const data = await safeJson(res);
      if (!res.ok) throw new Error(data?.message || "Failed to delete");

      toast.success("Deleted successfully");
      await fetchItems();
    } catch (e: any) {
      toast.error(e?.message || "Delete failed");
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50">
      <Toaster position="top-right" />

      <div className="flex">
        <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

        <main className="flex-1 min-w-0">
          <div className="sticky top-0 z-30 border-b border-zinc-200 bg-white">
            <div className="p-4 md:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="icon"
                  className="md:hidden rounded-xl"
                  onClick={() => setIsSidebarOpen((v) => !v)}
                  aria-label="Toggle sidebar"
                >
                  <Menu className="h-4 w-4" />
                </Button>

                <div>
                  <div className="flex items-center gap-2">
                    <LayoutList className="text-zinc-700" size={20} />
                    <h1 className="text-2xl font-bold text-zinc-900">
                      Manage Table Types
                    </h1>
                    <Badge variant="secondary" className="ml-2">
                      {loading ? "Loading..." : `${items.length} items`}
                    </Badge>
                  </div>
                  <p className="text-sm text-zinc-500 mt-1">
                    Create, edit and maintain table status and customer visibility.
                  </p>
                </div>
              </div>

              <Button
                variant="outline"
                onClick={fetchItems}
                disabled={loading}
                className="rounded-xl"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
                Refresh
              </Button>
            </div>
          </div>

          <div className="p-4 md:p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <Card className="rounded-2xl border border-zinc-200 shadow-sm">
                <CardContent className="p-4">
                  <div className="text-xs text-zinc-500">Total Types</div>
                  <div className="text-2xl font-bold text-zinc-900 flex items-center gap-2">
                    <Armchair size={18} className="text-zinc-500" />
                    {stats.total}
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-2xl border border-zinc-200 shadow-sm">
                <CardContent className="p-4">
                  <div className="text-xs text-zinc-500">Available</div>
                  <div className="text-2xl font-bold text-zinc-900 flex items-center gap-2">
                    <BadgeCheck size={18} className="text-emerald-600" />
                    {stats.available}
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-2xl border border-zinc-200 shadow-sm">
                <CardContent className="p-4">
                  <div className="text-xs text-zinc-500">Unavailable</div>
                  <div className="text-2xl font-bold text-zinc-900 flex items-center gap-2">
                    <BadgeX size={18} className="text-rose-600" />
                    {stats.unavailable}
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-2xl border border-zinc-200 shadow-sm">
                <CardContent className="p-4">
                  <div className="text-xs text-zinc-500">Shown</div>
                  <div className="text-2xl font-bold text-zinc-900 flex items-center gap-2">
                    <Eye size={18} className="text-zinc-500" />
                    {stats.shown}
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-2xl border border-zinc-200 shadow-sm">
                <CardContent className="p-4">
                  <div className="text-xs text-zinc-500">Hidden</div>
                  <div className="text-2xl font-bold text-zinc-900 flex items-center gap-2">
                    <EyeOff size={18} className="text-zinc-500" />
                    {stats.hidden}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="rounded-2xl border border-zinc-200 shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Add Table Type</CardTitle>
              </CardHeader>

              <CardContent className="grid grid-cols-1 md:grid-cols-6 gap-4">
                <Input
                  placeholder="Type Name (VIP / AC...)"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-11 rounded-xl"
                />

                <Input
                  type="number"
                  min={1}
                  placeholder="Quantity"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="h-11 rounded-xl"
                />

                <div className="relative">
                  <Users
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
                  />
                  <Input
                    type="number"
                    min={1}
                    placeholder="Capacity (people)"
                    value={capacity}
                    onChange={(e) => setCapacity(Number(e.target.value))}
                    className="h-11 pl-9 rounded-xl"
                  />
                </div>

                <div className="relative">
                  <IndianRupee
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
                  />
                  <Input
                    type="number"
                    min={0}
                    placeholder="Price (optional)"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="h-11 pl-9 rounded-xl"
                  />
                </div>

                <select
                  value={status}
                  onChange={(e) =>
                    setStatus(e.target.value as "available" | "unavailable")
                  }
                  className="h-11 rounded-xl border border-zinc-200 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-zinc-300"
                >
                  <option value="available">Available</option>
                  <option value="unavailable">Unavailable</option>
                </select>

                <Button
                  onClick={addItem}
                  disabled={saving}
                  className="h-11 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  {saving ? "Saving..." : "Add"}
                </Button>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
              <CardHeader className="bg-white border-b border-zinc-100">
                <CardTitle className="text-lg">
                  Table Types{" "}
                  <span className="text-zinc-500 font-normal">({items.length})</span>
                </CardTitle>
              </CardHeader>

              <CardContent className="pt-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader className="bg-zinc-50">
                      <TableRow>
                        <TableHead className="min-w-[220px]">Name</TableHead>
                        <TableHead className="min-w-[100px]">Qty</TableHead>
                        <TableHead className="min-w-[130px]">Capacity</TableHead>
                        <TableHead className="min-w-[120px]">Price</TableHead>
                        <TableHead className="min-w-[190px]">Status</TableHead>
                        <TableHead className="min-w-[200px]">Show</TableHead>
                        <TableHead className="text-right min-w-[320px]">
                          Actions
                        </TableHead>
                      </TableRow>
                    </TableHeader>

                    <TableBody>
                      {items.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={7}
                            className="py-14 text-center text-sm text-zinc-500"
                          >
                            No table types found.
                          </TableCell>
                        </TableRow>
                      ) : (
                        items.map((row, idx) => {
                          const isEditing = editingId === row._id;

                          return (
                            <TableRow
                              key={row._id}
                              className={idx % 2 === 0 ? "bg-white" : "bg-zinc-50/50"}
                            >
                              <TableCell className="font-medium">
                                {isEditing ? (
                                  <Input
                                    value={editName}
                                    onChange={(e) => setEditName(e.target.value)}
                                    className="h-10 rounded-xl"
                                  />
                                ) : (
                                  <span className="font-semibold text-zinc-900">
                                    {row.name}
                                  </span>
                                )}
                              </TableCell>

                              <TableCell>
                                {isEditing ? (
                                  <Input
                                    type="number"
                                    min={1}
                                    value={editQuantity}
                                    onChange={(e) =>
                                      setEditQuantity(Number(e.target.value))
                                    }
                                    className="h-10 w-28 rounded-xl"
                                  />
                                ) : (
                                  <span className="font-medium text-zinc-900">
                                    {row.quantity}
                                  </span>
                                )}
                              </TableCell>

                              <TableCell>
                                {isEditing ? (
                                  <Input
                                    type="number"
                                    min={1}
                                    value={editCapacity}
                                    onChange={(e) =>
                                      setEditCapacity(Number(e.target.value))
                                    }
                                    className="h-10 w-32 rounded-xl"
                                  />
                                ) : (
                                  <span className="font-medium text-zinc-900">
                                    {row.capacity}
                                  </span>
                                )}
                              </TableCell>

                              <TableCell>
                                {isEditing ? (
                                  <Input
                                    type="number"
                                    min={0}
                                    value={editPrice}
                                    onChange={(e) => setEditPrice(e.target.value)}
                                    placeholder="0"
                                    className="h-10 w-32 rounded-xl"
                                  />
                                ) : (
                                  <span className="font-medium">{money(row.price)}</span>
                                )}
                              </TableCell>

                              <TableCell>
                                {isEditing ? (
                                  <select
                                    value={editStatus}
                                    onChange={(e) =>
                                      setEditStatus(
                                        e.target.value as "available" | "unavailable"
                                      )
                                    }
                                    className="h-10 rounded-xl border border-zinc-200 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-zinc-300"
                                  >
                                    <option value="available">Available</option>
                                    <option value="unavailable">Unavailable</option>
                                  </select>
                                ) : (
                                  <div className="flex items-center gap-3">
                                    <Switch
                                      checked={row.status === "available"}
                                      onCheckedChange={(val) =>
                                        toggleField(
                                          row._id,
                                          "status",
                                          val ? "available" : "unavailable"
                                        )
                                      }
                                    />
                                    <Badge
                                      variant="secondary"
                                      className={
                                        row.status === "available"
                                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                          : "bg-rose-50 text-rose-700 border border-rose-200"
                                      }
                                    >
                                      {getStatusLabel(row.status)}
                                    </Badge>
                                  </div>
                                )}
                              </TableCell>

                              <TableCell>
                                <div className="flex items-center gap-3">
                                  <Switch
                                    checked={row.showToCustomer}
                                    onCheckedChange={(val) =>
                                      toggleField(row._id, "showToCustomer", val)
                                    }
                                  />
                                  <Badge
                                    variant="secondary"
                                    className={
                                      row.showToCustomer
                                        ? "bg-blue-50 text-blue-700 border border-blue-200"
                                        : "bg-zinc-100 text-zinc-700 border border-zinc-200"
                                    }
                                  >
                                    {row.showToCustomer ? "Shown" : "Hidden"}
                                  </Badge>
                                </div>
                              </TableCell>

                              <TableCell className="text-right min-w-[320px]">
                                {isEditing ? (
                                  <div className="flex justify-end gap-2">
                                    <Button
                                      type="button"
                                      size="sm"
                                      onClick={() => saveEdit(row._id)}
                                      disabled={saving}
                                      className="rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white"
                                    >
                                      <Save className="h-4 w-4 mr-1" />
                                      Save
                                    </Button>
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant="outline"
                                      onClick={cancelEdit}
                                      disabled={saving}
                                      className="rounded-xl"
                                    >
                                      <X className="h-4 w-4 mr-1" />
                                      Cancel
                                    </Button>
                                  </div>
                                ) : (
                                  <div className="flex justify-end gap-2">
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant="outline"
                                      onClick={() => startEdit(row)}
                                      className="rounded-xl"
                                    >
                                      <Pencil className="h-4 w-4 mr-1" />
                                      Edit
                                    </Button>

                                    <AlertDialog>
                                      <AlertDialogTrigger asChild>
                                        <Button
                                          type="button"
                                          size="sm"
                                          className="rounded-xl bg-red-600 text-white hover:bg-red-700"
                                        >
                                          <Trash2 className="h-4 w-4 mr-1" />
                                          Delete
                                        </Button>
                                      </AlertDialogTrigger>

                                      <AlertDialogContent className="z-[99999] w-[95vw] max-w-md rounded-2xl border border-zinc-200 bg-white text-zinc-900 shadow-2xl p-6">
                                        <AlertDialogHeader>
                                          <AlertDialogTitle className="text-xl font-semibold">
                                            Delete this table type?
                                          </AlertDialogTitle>
                                          <AlertDialogDescription className="text-zinc-600">
                                            This action cannot be undone.
                                          </AlertDialogDescription>
                                        </AlertDialogHeader>

                                        <AlertDialogFooter className="mt-4 gap-2">
                                          <AlertDialogCancel className="rounded-xl">
                                            Cancel
                                          </AlertDialogCancel>

                                          <AlertDialogAction
                                            className="rounded-xl bg-red-600 text-white hover:bg-red-700"
                                            onClick={() => deleteItem(row._id)}
                                          >
                                            Delete
                                          </AlertDialogAction>
                                        </AlertDialogFooter>
                                      </AlertDialogContent>
                                    </AlertDialog>
                                  </div>
                                )}
                              </TableCell>
                            </TableRow>
                          );
                        })
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}