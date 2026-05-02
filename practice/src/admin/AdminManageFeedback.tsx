"use client";

import React, { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import { toast, Toaster } from "react-hot-toast";
import {
  Star,
  Trash2,
  CheckCircle2,
  EyeOff,
  MessageSquareText,
  RefreshCw,
  Menu,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

type Feedback = {
  _id: string;
  rating: number;
  message: string;
  isPublished: boolean;
  createdAt: string;
  user?: {
    name?: string;
    email?: string;
  };
};

async function apiFetch(path: string, options: RequestInit = {}) {
  const adminToken = localStorage.getItem("adminToken");

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(adminToken ? { Authorization: `Bearer ${adminToken}` } : {}),
      ...(options.headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data?.message || "Request failed");
  }

  return data;
}

const AdminManageFeedback: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [items, setItems] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const loadFeedback = async () => {
    try {
      setLoading(true);
      const data = await apiFetch("/api/feedback/admin/all");
      setItems(data.feedbacks || []);
    } catch (error: any) {
      toast.error(error.message || "Failed to load feedback");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const adminToken = localStorage.getItem("adminToken");

    if (!adminToken) {
      toast.error("Admin token missing. Please login again.");
      setLoading(false);
      return;
    }

    loadFeedback();
  }, []);

  const publishFeedback = async (id: string) => {
    try {
      setActionLoadingId(id);
      await apiFetch(`/api/feedback/admin/${id}/publish`, {
        method: "PATCH",
      });
      toast.success("Feedback published");
      await loadFeedback();
    } catch (error: any) {
      toast.error(error.message || "Failed to publish");
    } finally {
      setActionLoadingId(null);
    }
  };

  const unpublishFeedback = async (id: string) => {
    try {
      setActionLoadingId(id);
      await apiFetch(`/api/feedback/admin/${id}/unpublish`, {
        method: "PATCH",
      });
      toast.success("Feedback unpublished");
      await loadFeedback();
    } catch (error: any) {
      toast.error(error.message || "Failed to unpublish");
    } finally {
      setActionLoadingId(null);
    }
  };

  const deleteFeedback = async (id: string) => {
    const confirmDelete = window.confirm("Delete this feedback?");
    if (!confirmDelete) return;

    try {
      setActionLoadingId(id);
      await apiFetch(`/api/feedback/admin/${id}`, {
        method: "DELETE",
      });
      toast.success("Feedback deleted");
      await loadFeedback();
    } catch (error: any) {
      toast.error(error.message || "Delete failed");
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div className="flex min-h-screen bg-zinc-50">
      <Toaster position="top-right" />

      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <div className="flex-1 min-w-0">
        <div className="sticky top-0 z-30 border-b border-zinc-200 bg-white">
          <div className="p-4 md:p-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-3">
              <Button
                variant="outline"
                size="icon"
                className="md:hidden rounded-xl"
                onClick={() => setIsSidebarOpen(true)}
              >
                <Menu className="h-4 w-4" />
              </Button>

              <div>
                <h1 className="text-2xl font-bold">Manage Feedback</h1>
                <p className="mt-1 text-sm text-zinc-500">
                  Review, publish, unpublish and delete customer feedback.
                </p>
              </div>
            </div>

            <Button variant="outline" onClick={loadFeedback} disabled={loading} className="rounded-xl">
              <RefreshCw className="mr-2 h-4 w-4" />
              {loading ? "Refreshing..." : "Refresh"}
            </Button>
          </div>
        </div>

        <div className="p-4 md:p-6">
          <Card className="rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
            <CardHeader className="bg-white border-b border-zinc-100">
              <CardTitle className="flex items-center gap-2">
                <MessageSquareText className="h-5 w-5 text-zinc-700" />
                Customer Feedback List
              </CardTitle>
            </CardHeader>

            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-zinc-50">
                    <TableRow>
                      <TableHead>Customer</TableHead>
                      <TableHead>Rating</TableHead>
                      <TableHead>Feedback</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell
                          colSpan={6}
                          className="py-6 text-center text-zinc-500"
                        >
                          Loading feedback...
                        </TableCell>
                      </TableRow>
                    ) : items.length > 0 ? (
                      items.map((item, idx) => (
                        <TableRow
                          key={item._id}
                          className={idx % 2 === 0 ? "bg-white" : "bg-zinc-50/50"}
                        >
                          <TableCell>
                            <div className="font-medium">
                              {item.user?.name || "Customer"}
                            </div>
                            <div className="text-xs text-zinc-500">
                              {item.user?.email || "-"}
                            </div>
                          </TableCell>

                          <TableCell>
                            <div className="flex gap-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  className={`h-4 w-4 ${
                                    star <= item.rating
                                      ? "fill-yellow-400 text-yellow-400"
                                      : "text-zinc-300"
                                  }`}
                                />
                              ))}
                            </div>
                          </TableCell>

                          <TableCell className="max-w-md">
                            <p className="line-clamp-3 text-sm text-zinc-700">
                              {item.message}
                            </p>
                          </TableCell>

                          <TableCell>
                            <Badge
                              className={
                                item.isPublished
                                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-50"
                                  : "bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-50"
                              }
                            >
                              {item.isPublished ? "Published" : "Unpublished"}
                            </Badge>
                          </TableCell>

                          <TableCell>
                            <div className="text-sm">
                              {new Date(item.createdAt).toLocaleDateString()}
                            </div>
                            <div className="text-xs text-zinc-500">
                              {new Date(item.createdAt).toLocaleTimeString()}
                            </div>
                          </TableCell>

                          <TableCell>
                            <div className="flex flex-wrap justify-end gap-2">
                              {item.isPublished ? (
                                <Button
                                  size="sm"
                                  onClick={() => unpublishFeedback(item._id)}
                                  disabled={actionLoadingId === item._id}
                                  variant="outline"
                                  className="rounded-xl"
                                >
                                  <EyeOff className="mr-1 h-4 w-4" />
                                  {actionLoadingId === item._id ? "Working..." : "Unpublish"}
                                </Button>
                              ) : (
                                <Button
                                  size="sm"
                                  onClick={() => publishFeedback(item._id)}
                                  disabled={actionLoadingId === item._id}
                                  className="rounded-xl bg-zinc-900 text-white hover:bg-zinc-800"
                                >
                                  <CheckCircle2 className="mr-1 h-4 w-4" />
                                  {actionLoadingId === item._id ? "Working..." : "Publish"}
                                </Button>
                              )}

                              <Button
                                size="sm"
                                onClick={() => deleteFeedback(item._id)}
                                disabled={actionLoadingId === item._id}
                                className="rounded-xl bg-red-600 text-white hover:bg-red-700"
                              >
                                <Trash2 className="mr-1 h-4 w-4" />
                                {actionLoadingId === item._id ? "Working..." : "Delete"}
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell
                          colSpan={6}
                          className="py-6 text-center text-zinc-500"
                        >
                          No feedback submitted yet
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminManageFeedback;