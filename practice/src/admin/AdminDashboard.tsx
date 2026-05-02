"use client";

import { useEffect, useMemo, useState } from "react";
import Sidebar from "@/components/Sidebar";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  CalendarCheck,
  Clock,
  IndianRupee,
  Utensils,
  Menu,
  Moon,
  Sun,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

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

const StatCard = ({
  title,
  value,
  icon: Icon,
}: {
  title: string;
  value: string | number;
  icon: any;
}) => (
  <Card className="rounded-2xl border border-zinc-200 shadow-sm">
    <CardHeader className="flex flex-row items-center justify-between pb-2">
      <CardTitle className="text-sm font-medium text-zinc-500">{title}</CardTitle>
      <Icon className="h-5 w-5 text-zinc-400" />
    </CardHeader>
    <CardContent>
      <p className="text-3xl font-bold text-zinc-900">{value}</p>
    </CardContent>
  </Card>
);

function bookingStatusClass(status: string) {
  const s = status?.toLowerCase();
  if (s === "booked") return "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (s === "cancel_requested") return "bg-red-50 text-red-700 border-red-200";
  return "bg-amber-50 text-amber-700 border-amber-200";
}

export default function AdminDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");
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

  const latestFiveOrders = useMemo(() => {
    return [...bookings]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, 5);
  }, [bookings]);

  const stats = useMemo(() => {
    const totalBookings = bookings.length;

    const pendingBookings = bookings.filter(
      (b) =>
        b.bookingStatus?.toLowerCase() === "pending" ||
        b.bookingStatus?.toLowerCase() === "cancel_requested"
    ).length;

    const paidBookings = bookings.filter(
      (b) => b.paymentStatus?.toLowerCase() === "paid"
    ).length;

    const foodOrders = bookings.filter((b) => b.food && b.food.length > 0).length;

    return {
      totalBookings,
      pendingBookings,
      paidBookings,
      foodOrders,
    };
  }, [bookings]);

  return (
    <div className={darkMode ? "dark" : ""}>
      <div className="min-h-screen bg-zinc-50 text-zinc-900">
        <div className="min-h-screen md:flex">
          <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

          <div className="flex-1 min-w-0 flex flex-col">
            <div className="md:hidden flex items-center justify-between p-4 border-b border-zinc-200 bg-white sticky top-0 z-20">
              <button onClick={() => setSidebarOpen(true)} type="button">
                <Menu className="h-6 w-6 text-zinc-700" />
              </button>

              <h1 className="text-lg font-bold">Admin Dashboard</h1>

              <Button
                variant="outline"
                size="icon"
                onClick={() => setDarkMode(!darkMode)}
                className="rounded-xl"
              >
                {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </Button>
            </div>

            <div className="hidden md:flex items-center justify-between p-6 border-b border-zinc-200 bg-white sticky top-0 z-20">
              <div>
                <h1 className="text-2xl font-bold">Admin Dashboard</h1>
                <p className="text-sm text-zinc-500 mt-1">
                  Overview of bookings and recent orders.
                </p>
              </div>

              <Button
                variant="outline"
                onClick={() => setDarkMode(!darkMode)}
                className="gap-2 rounded-xl"
              >
                {darkMode ? <Sun size={18} /> : <Moon size={18} />}
                {darkMode ? "Light Mode" : "Dark Mode"}
              </Button>
            </div>

            <div className="flex-1 p-6 space-y-6 overflow-auto">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard title="Total Bookings" value={stats.totalBookings} icon={CalendarCheck} />
                <StatCard title="Pending Bookings" value={stats.pendingBookings} icon={Clock} />
                <StatCard title="Paid Bookings" value={stats.paidBookings} icon={IndianRupee} />
                <StatCard title="Food Orders" value={stats.foodOrders} icon={Utensils} />
              </div>

              <Card className="rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
                <CardHeader className="bg-white border-b border-zinc-100">
                  <CardTitle>Latest 5 Orders</CardTitle>
                </CardHeader>

                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader className="bg-zinc-50">
                        <TableRow>
                          <TableHead>Order ID</TableHead>
                          <TableHead>Customer</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead>Total</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>

                      <TableBody>
                        {loading ? (
                          <TableRow>
                            <TableCell colSpan={5} className="text-center py-6">
                              Loading latest orders...
                            </TableCell>
                          </TableRow>
                        ) : latestFiveOrders.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={5} className="text-center py-6">
                              No orders found
                            </TableCell>
                          </TableRow>
                        ) : (
                          latestFiveOrders.map((order, idx) => (
                            <TableRow
                              key={order._id}
                              className={idx % 2 === 0 ? "bg-white" : "bg-zinc-50/50"}
                            >
                              <TableCell className="font-medium">
                                ORD-{order._id.slice(-6).toUpperCase()}
                              </TableCell>
                              <TableCell>{order.customerName}</TableCell>
                              <TableCell>{order.date}</TableCell>
                              <TableCell>₹{order.grandTotal}</TableCell>
                              <TableCell>
                                <span
                                  className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${bookingStatusClass(
                                    order.bookingStatus
                                  )}`}
                                >
                                  {order.bookingStatus}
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
      </div>
    </div>
  );
}