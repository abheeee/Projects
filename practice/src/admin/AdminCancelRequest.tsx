"use client";

import { useEffect, useMemo, useState } from "react";
import Sidebar from "@/components/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  CalendarDays,
  Clock3,
  IndianRupee,
  Users,
  UtensilsCrossed,
  Armchair,
  XCircle,
  RefreshCcw,
  Menu,
} from "lucide-react";
import { toast, Toaster } from "react-hot-toast";

type FoodItem = {
  id?: number;
  name: string;
  price: number;
  quantity: number;
};

type BookedTable = {
  type: string;
  quantity: number;
  price: number;
};

type Booking = {
  _id: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  guests: number;
  date: string;
  time: string;
  food: FoodItem[];
  bookedTables: BookedTable[];
  grandTotal: number;
  paymentStatus: string;
  bookingStatus: string;
  razorpayPaymentId?: string;
  createdAt: string;
};

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

function money(n: number) {
  return `₹${Number(n || 0).toLocaleString("en-IN")}`;
}

export default function AdminCancelRequests() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const fetchBookings = async () => {
    try {
      setLoading(true);

      const headers: Record<string, string> = {};
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch(`${API_BASE}/api/bookings/all`, {
        method: "GET",
        headers,
        credentials: "include",
      });

      const data = await res.json();

      if (data?.success) {
        setBookings(data.bookings || []);
      } else {
        toast.error(data?.message || "Failed to fetch bookings");
      }
    } catch (error) {
      console.error("fetchBookings error:", error);
      toast.error("Failed to fetch bookings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const cancelRequests = useMemo(() => {
    return bookings.filter(
      (b) => b.bookingStatus?.toLowerCase() === "cancel_requested"
    );
  }, [bookings]);

  const rejectCancel = async (id: string) => {
    const ok = window.confirm("Reject this cancellation request?");
    if (!ok) return;

    try {
      setActionId(id);

      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch(`${API_BASE}/api/bookings/admin/${id}/status`, {
        method: "PUT",
        headers,
        credentials: "include",
        body: JSON.stringify({
          bookingStatus: "booked",
        }),
      });

      const data = await res.json();

      if (!res.ok || !data?.success) {
        throw new Error(data?.message || "Failed to reject cancellation");
      }

      toast.success("Cancellation request rejected");
      await fetchBookings();
    } catch (error: any) {
      console.error("rejectCancel error:", error);
      toast.error(error?.message || "Failed to reject cancellation");
    } finally {
      setActionId("");
    }
  };

  const refundBooking = async (id: string) => {
    const ok = window.confirm(
      "Are you sure you want to approve this cancellation and initiate refund?"
    );
    if (!ok) return;

    try {
      setActionId(id);

      const res = await fetch(`${API_BASE}/api/bookings/refund/${id}`, {
        method: "POST",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: "include",
      });

      const data = await res.json();

      if (!res.ok || !data?.success) {
        throw new Error(data?.message || "Refund failed");
      }

      toast.success("Cancellation approved and refund initiated");
      await fetchBookings();
    } catch (err: any) {
      console.error("refundBooking error:", err);
      toast.error(err?.message || "Refund failed");
    } finally {
      setActionId("");
    }
  };

  return (
    <div className="flex min-h-screen bg-zinc-50">
      <Toaster position="top-right" />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 min-w-0">
        <div className="sticky top-0 z-30 border-b border-zinc-200 bg-white">
          <div className="flex flex-col gap-3 p-4 md:p-6 md:flex-row md:items-center md:justify-between">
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
                <h1 className="flex items-center gap-2 text-2xl font-bold text-zinc-900">
                  <XCircle className="text-zinc-700" size={22} />
                  Cancel Requests
                </h1>
                <p className="text-sm text-zinc-500">
                  Review and handle customer cancellation requests.
                </p>
              </div>
            </div>

            <Button
              variant="outline"
              onClick={fetchBookings}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl"
            >
              <RefreshCcw size={16} />
              {loading ? "Refreshing..." : "Refresh"}
            </Button>
          </div>
        </div>

        <div className="space-y-5 p-4 md:p-6">
          <Card className="rounded-2xl border border-zinc-200 shadow-sm">
            <CardHeader className="border-b border-zinc-100 bg-white">
              <CardTitle className="flex items-center gap-2 text-lg">
                <XCircle className="text-zinc-700" size={18} />
                Pending Cancel Requests
                <span className="text-sm font-normal text-zinc-500">
                  ({cancelRequests.length})
                </span>
              </CardTitle>
            </CardHeader>

            <CardContent className="p-4">
              {loading ? (
                <div className="py-10 text-center text-sm text-zinc-500">
                  Loading cancel requests...
                </div>
              ) : cancelRequests.length === 0 ? (
                <div className="rounded-xl border border-dashed border-zinc-200 bg-zinc-50 p-8 text-center text-sm text-zinc-500">
                  No cancel requests found.
                </div>
              ) : (
                <div className="space-y-4">
                  {cancelRequests.map((b) => {
                    const isProcessing = actionId === b._id;
                    const isPaid = b.paymentStatus?.toLowerCase() === "paid";
                    const isRefunded =
                      b.paymentStatus?.toLowerCase() === "refunded";

                    return (
                      <div
                        key={b._id}
                        className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm"
                      >
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                          <div className="space-y-3 flex-1">
                            <div>
                              <div className="text-base font-semibold text-zinc-900">
                                {b.customerName}
                              </div>
                              <div className="text-sm text-zinc-500">
                                {b.customerEmail}
                              </div>
                              <div className="text-sm text-zinc-500">
                                {b.customerPhone || "-"}
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-700">
                              <span className="inline-flex items-center gap-1">
                                <Users size={14} className="text-zinc-400" />
                                {b.guests}
                              </span>

                              <span className="inline-flex items-center gap-1">
                                <CalendarDays size={14} className="text-zinc-400" />
                                {b.date}
                              </span>

                              <span className="inline-flex items-center gap-1">
                                <Clock3 size={14} className="text-zinc-400" />
                                {b.time}
                              </span>

                              <span className="inline-flex items-center gap-1 font-semibold">
                                <IndianRupee size={14} className="text-zinc-500" />
                                {money(b.grandTotal)}
                              </span>
                            </div>

                            <div className="flex flex-wrap gap-2">
                              <span className="inline-flex rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">
                                {b.bookingStatus}
                              </span>

                              <span
                                className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${
                                  isPaid
                                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                    : isRefunded
                                    ? "border-blue-200 bg-blue-50 text-blue-700"
                                    : "border-amber-200 bg-amber-50 text-amber-700"
                                }`}
                              >
                                {b.paymentStatus}
                              </span>
                            </div>

                            <div className="grid gap-3 md:grid-cols-2">
                              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
                                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-zinc-900">
                                  <Armchair className="text-zinc-500" size={16} />
                                  Tables
                                </div>
                                {b.bookedTables?.length ? (
                                  <div className="space-y-1 text-sm text-zinc-700">
                                    {b.bookedTables.map((t, i) => (
                                      <div key={i}>
                                        {t.type} × {t.quantity}
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <div className="text-sm text-zinc-500">-</div>
                                )}
                              </div>

                              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
                                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-zinc-900">
                                  <UtensilsCrossed className="text-zinc-500" size={16} />
                                  Food
                                </div>
                                {b.food?.length ? (
                                  <div className="space-y-1 text-sm text-zinc-700">
                                    {b.food.map((f, i) => (
                                      <div key={i}>
                                        {f.name} × {f.quantity}
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <div className="text-sm text-zinc-500">
                                    No food
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex min-w-[240px] flex-col gap-2">
                            <Button
                              onClick={() => refundBooking(b._id)}
                              disabled={isProcessing || !isPaid}
                              className="rounded-xl bg-zinc-900 text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
                              title={
                                !isPaid
                                  ? "Refund is available only for paid bookings"
                                  : ""
                              }
                            >
                              <IndianRupee size={16} className="mr-2" />
                              {isProcessing
                                ? "Processing..."
                                : "Approve"}
                            </Button>

                            <Button
                              variant="outline"
                              onClick={() => rejectCancel(b._id)}
                              disabled={isProcessing}
                              className="flex items-center gap-2 rounded-xl"
                            >
                              <XCircle size={16} />
                              Reject Request
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}