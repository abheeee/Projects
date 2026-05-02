"use client";

import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "@/components/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  CalendarDays,
  Clock3,
  IndianRupee,
  Receipt,
  Users,
  UtensilsCrossed,
  Armchair,
  LayoutList,
  XCircle,
  Menu,
  RefreshCcw,
} from "lucide-react";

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

function badgeClass(type: "payment" | "booking", status: string) {
  const s = status?.toLowerCase();

  if (type === "payment") {
    if (s === "paid") return "bg-emerald-50 text-emerald-700 border-emerald-200";
    if (s === "pending") return "bg-amber-50 text-amber-700 border-amber-200";
    if (s === "failed") return "bg-red-50 text-red-700 border-red-200";
    return "bg-zinc-100 text-zinc-700 border-zinc-200";
  }

  if (s === "booked") return "bg-blue-50 text-blue-700 border-blue-200";
  if (s === "cancel_requested") return "bg-red-50 text-red-700 border-red-200";
  if (s === "cancelled") return "bg-red-50 text-red-700 border-red-200";
  if (s === "completed") return "bg-emerald-50 text-emerald-700 border-emerald-200";
  return "bg-zinc-100 text-zinc-700 border-zinc-200";
}

const statCardBase = "rounded-2xl border border-zinc-200 bg-white shadow-sm";

export default function AdminManageBooking() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const fetchBookings = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");
      const headers: Record<string, string> = {};

      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const res = await fetch(`${API_BASE}/api/bookings/all`, {
        method: "GET",
        headers,
        credentials: "include",
      });

      const data = await res.json();

      if (data?.success) {
        setBookings(data.bookings || []);
      } else {
        console.error("fetchBookings failed:", data);
      }
    } catch (error) {
      console.error("fetchBookings error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const stats = useMemo(() => {
    const totalBookings = bookings.length;
    const paidBookings = bookings.filter(
      (b) => b.paymentStatus?.toLowerCase() === "paid"
    ).length;
    const totalRevenue = bookings.reduce(
      (sum, b) => sum + Number(b.grandTotal || 0),
      0
    );
    const totalGuests = bookings.reduce(
      (sum, b) => sum + Number(b.guests || 0),
      0
    );
    const cancelRequests = bookings.filter(
      (b) => b.bookingStatus?.toLowerCase() === "cancel_requested"
    ).length;

    return {
      totalBookings,
      paidBookings,
      totalRevenue,
      totalGuests,
      cancelRequests,
    };
  }, [bookings]);

  return (
    <div className="flex min-h-screen bg-zinc-50">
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
                <h1 className="text-2xl font-bold text-zinc-900 flex items-center gap-2">
                  <LayoutList className="text-zinc-700" size={22} />
                  Manage Bookings
                </h1>
                <p className="text-sm text-zinc-500">
                  View all table and food reservations with payment details.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                onClick={fetchBookings}
                disabled={loading}
                className="rounded-xl flex items-center gap-2"
              >
                <RefreshCcw size={16} />
                {loading ? "Refreshing..." : "Refresh"}
              </Button>

              <Button
                variant="outline"
                onClick={() => navigate("/admin/cancel-requests")}
                className="rounded-xl flex items-center gap-2"
              >
                <XCircle size={16} />
                Cancel Requests ({stats.cancelRequests})
              </Button>
            </div>
          </div>
        </div>

        <div className="p-4 md:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className={statCardBase}>
              <CardContent className="p-4">
                <div className="text-xs text-zinc-500">Total Bookings</div>
                <div className="text-2xl font-bold text-zinc-900 flex items-center gap-2">
                  <Receipt size={18} className="text-zinc-500" />
                  {stats.totalBookings}
                </div>
              </CardContent>
            </Card>

            <Card className={statCardBase}>
              <CardContent className="p-4">
                <div className="text-xs text-zinc-500">Paid Bookings</div>
                <div className="text-2xl font-bold text-zinc-900 flex items-center gap-2">
                  <IndianRupee size={18} className="text-zinc-500" />
                  {stats.paidBookings}
                </div>
              </CardContent>
            </Card>

            <Card className={statCardBase}>
              <CardContent className="p-4">
                <div className="text-xs text-zinc-500">Total Guests</div>
                <div className="text-2xl font-bold text-zinc-900 flex items-center gap-2">
                  <Users size={18} className="text-zinc-500" />
                  {stats.totalGuests}
                </div>
              </CardContent>
            </Card>

            <Card className={statCardBase}>
              <CardContent className="p-4">
                <div className="text-xs text-zinc-500">Total Revenue</div>
                <div className="text-2xl font-bold text-zinc-900">
                  {money(stats.totalRevenue)}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="rounded-2xl border border-zinc-200 bg-white shadow-sm overflow-hidden">
            <CardHeader className="bg-white border-b border-zinc-100">
              <CardTitle className="text-lg">
                Reservations{" "}
                <span className="text-zinc-500 font-normal">({bookings.length})</span>
              </CardTitle>
            </CardHeader>

            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-zinc-50">
                    <TableRow>
                      <TableHead>Customer</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>Guests</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Time</TableHead>
                      <TableHead>Tables</TableHead>
                      <TableHead>Food</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Payment</TableHead>
                      <TableHead>Booking</TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={10} className="py-10 text-center text-zinc-500">
                          Loading bookings...
                        </TableCell>
                      </TableRow>
                    ) : bookings.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={10} className="py-10 text-center text-zinc-500">
                          No bookings found.
                        </TableCell>
                      </TableRow>
                    ) : (
                      bookings.map((b, idx) => (
                        <TableRow
                          key={b._id}
                          className={idx % 2 === 0 ? "bg-white" : "bg-zinc-50/50"}
                        >
                          <TableCell>
                            <div className="font-semibold text-zinc-900">
                              {b.customerName}
                            </div>
                            <div className="text-xs text-zinc-500">
                              {b.customerEmail}
                            </div>
                          </TableCell>

                          <TableCell>{b.customerPhone || "-"}</TableCell>

                          <TableCell>
                            <span className="inline-flex items-center gap-1">
                              <Users size={14} className="text-zinc-400" />
                              {b.guests}
                            </span>
                          </TableCell>

                          <TableCell>
                            <span className="inline-flex items-center gap-1">
                              <CalendarDays size={14} className="text-zinc-400" />
                              {b.date}
                            </span>
                          </TableCell>

                          <TableCell>
                            <span className="inline-flex items-center gap-1">
                              <Clock3 size={14} className="text-zinc-400" />
                              {b.time}
                            </span>
                          </TableCell>

                          <TableCell>
                            {b.bookedTables?.length ? (
                              <div className="space-y-1">
                                {b.bookedTables.map((t, i) => (
                                  <div
                                    key={i}
                                    className="text-sm inline-flex items-center gap-1 mr-2"
                                  >
                                    <Armchair size={14} className="text-zinc-500" />
                                    {t.type} x {t.quantity}
                                  </div>
                                ))}
                              </div>
                            ) : (
                              "-"
                            )}
                          </TableCell>

                          <TableCell>
                            {b.food?.length ? (
                              <div className="space-y-1">
                                {b.food.map((f, i) => (
                                  <div
                                    key={i}
                                    className="text-sm inline-flex items-center gap-1 mr-2"
                                  >
                                    <UtensilsCrossed size={14} className="text-zinc-500" />
                                    {f.name} x {f.quantity}
                                  </div>
                                ))}
                              </div>
                            ) : (
                              "No food"
                            )}
                          </TableCell>

                          <TableCell className="font-semibold">
                            {money(b.grandTotal)}
                          </TableCell>

                          <TableCell>
                            <span
                              className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold border ${badgeClass(
                                "payment",
                                b.paymentStatus
                              )}`}
                            >
                              {b.paymentStatus}
                            </span>
                          </TableCell>

                          <TableCell>
                            <span
                              className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold border ${badgeClass(
                                "booking",
                                b.bookingStatus
                              )}`}
                            >
                              {b.bookingStatus}
                            </span>
                          </TableCell>
                        </TableRow>
                      ))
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
}