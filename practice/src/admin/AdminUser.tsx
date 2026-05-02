"use client";

import React, { useEffect, useMemo, useState } from "react";
import Sidebar from "@/components/Sidebar";
import { Button } from "@/components/ui/button";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  RefreshCcw,
  Users,
  Mail,
  Phone,
  Receipt,
  IndianRupee,
  CalendarDays,
  UtensilsCrossed,
  Armchair,
  LayoutList,
  Trash2,
  Menu,
} from "lucide-react";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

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

type ApiUser = {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  createdAt?: string;
};

type BookingUser =
  | string
  | {
      _id?: string;
      name?: string;
      email?: string;
      phone?: string;
    };

type Booking = {
  _id: string;
  user?: BookingUser;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  guests: number;
  date: string;
  time: string;
  food: FoodItem[];
  bookedTables: BookedTable[];
  subtotal: number;
  tax: number;
  grandTotal: number;
  paymentStatus: string;
  bookingStatus: string;
  razorpayPaymentId?: string;
  razorpayOrderId?: string;
  createdAt: string;
};

type UserSummary = {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  totalBookings: number;
  totalSpent: number;
  latestDate: string;
  bookings: Booking[];
  registeredAt?: string;
};

function money(n: number) {
  return `₹${Number(n || 0).toLocaleString("en-IN")}`;
}

function paymentBadgeClass(status: string) {
  const s = status?.toLowerCase();
  if (s === "paid") return "bg-emerald-50 text-emerald-700 border border-emerald-200";
  if (s === "pending") return "bg-amber-50 text-amber-700 border border-amber-200";
  if (s === "failed") return "bg-red-50 text-red-700 border border-red-200";
  return "bg-zinc-100 text-zinc-700 border border-zinc-200";
}

function bookingBadgeClass(status: string) {
  const s = status?.toLowerCase();
  if (s === "booked") return "bg-blue-50 text-blue-700 border border-blue-200";
  if (s === "completed") return "bg-emerald-50 text-emerald-700 border border-emerald-200";
  if (s === "cancelled") return "bg-red-50 text-red-700 border border-red-200";
  return "bg-zinc-100 text-zinc-700 border border-zinc-200";
}

function getUserIdFromBooking(booking: Booking): string {
  if (booking.user && typeof booking.user === "object" && booking.user._id) {
    return booking.user._id;
  }
  if (typeof booking.user === "string") {
    return booking.user;
  }
  return "";
}

const AdminUser: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [registeredUsers, setRegisteredUsers] = useState<ApiUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<UserSummary | null>(null);
  const [openDetails, setOpenDetails] = useState(false);
  const [deletingId, setDeletingId] = useState<string>("");

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    const headers: Record<string, string> = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    return headers;
  };

  const fetchAllData = async () => {
    try {
      setLoading(true);

      const headers = getAuthHeaders();

      const [usersRes, bookingsRes] = await Promise.all([
        fetch(`${API_BASE}/api/auth/all-users`, {
          method: "GET",
          headers,
          credentials: "include",
        }),
        fetch(`${API_BASE}/api/bookings/all`, {
          method: "GET",
          headers,
          credentials: "include",
        }),
      ]);

      const usersData = await usersRes.json();
      const bookingsData = await bookingsRes.json();

      if (usersData?.success) {
        setRegisteredUsers(usersData.users || []);
      } else {
        console.error("Failed to fetch users:", usersData);
      }

      if (bookingsData?.success) {
        setBookings(bookingsData.bookings || []);
      } else {
        console.error("Failed to fetch bookings:", bookingsData);
      }
    } catch (error) {
      console.error("fetchAllData error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const deleteUser = async (userId: string) => {
    if (!userId) {
      alert("User id not found. Delete cannot continue.");
      return;
    }

    const ok = confirm(
      "Are you sure you want to delete this user?\n\nThis will also delete all bookings of that user."
    );
    if (!ok) return;

    try {
      setDeletingId(userId);

      const res = await fetch(`${API_BASE}/api/auth/delete/${userId}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
        credentials: "include",
      });

      const data = await res.json();

      if (!data?.success) {
        alert(data?.message || "Failed to delete user");
        return;
      }

      alert("User deleted successfully");
      setOpenDetails(false);
      setSelectedUser(null);
      await fetchAllData();
    } catch (error) {
      console.error("deleteUser error:", error);
      alert("Something went wrong while deleting user");
    } finally {
      setDeletingId("");
    }
  };

  const users = useMemo<UserSummary[]>(() => {
    const map = new Map<string, UserSummary>();

    for (const regUser of registeredUsers) {
      map.set(regUser._id, {
        id: regUser._id,
        customerName: regUser.name || "Unnamed User",
        customerEmail: regUser.email || "-",
        customerPhone: regUser.phone || "-",
        totalBookings: 0,
        totalSpent: 0,
        latestDate: regUser.createdAt || "",
        bookings: [],
        registeredAt: regUser.createdAt,
      });
    }

    for (const booking of bookings) {
      const realUserId = getUserIdFromBooking(booking);
      const key = realUserId || booking.customerEmail || booking._id;

      if (!map.has(key)) {
        map.set(key, {
          id: key,
          customerName: booking.customerName,
          customerEmail: booking.customerEmail,
          customerPhone: booking.customerPhone,
          totalBookings: 0,
          totalSpent: 0,
          latestDate: booking.createdAt || booking.date,
          bookings: [],
          registeredAt: booking.createdAt,
        });
      }

      const user = map.get(key)!;
      user.totalBookings += 1;
      user.totalSpent += Number(booking.grandTotal || 0);
      user.bookings.push(booking);

      const currentLatest = user.latestDate
        ? new Date(user.latestDate).getTime()
        : 0;
      const bookingDate = new Date(booking.createdAt || booking.date).getTime();

      if (bookingDate > currentLatest) {
        user.latestDate = booking.createdAt || booking.date;
      }

      if (!user.customerName && booking.customerName) {
        user.customerName = booking.customerName;
      }
      if (!user.customerEmail && booking.customerEmail) {
        user.customerEmail = booking.customerEmail;
      }
      if ((!user.customerPhone || user.customerPhone === "-") && booking.customerPhone) {
        user.customerPhone = booking.customerPhone;
      }
    }

    return Array.from(map.values()).sort((a, b) => b.totalSpent - a.totalSpent);
  }, [registeredUsers, bookings]);

  const stats = useMemo(() => {
    const totalUsers = users.length;
    const totalOrders = bookings.length;
    const totalRevenue = bookings.reduce(
      (sum, booking) => sum + Number(booking.grandTotal || 0),
      0
    );
    const paidOrders = bookings.filter(
      (booking) => booking.paymentStatus?.toLowerCase() === "paid"
    ).length;

    return {
      totalUsers,
      totalOrders,
      totalRevenue,
      paidOrders,
    };
  }, [users, bookings]);

  return (
    <div className="flex min-h-screen bg-zinc-50">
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
                <h1 className="text-2xl font-bold text-zinc-900 flex items-center gap-2">
                  <LayoutList className="text-zinc-700" size={22} />
                  User Management
                </h1>
                <p className="text-sm text-zinc-500">
                  View registered customers, their orders, spending and booking history.
                </p>
              </div>
            </div>

            <Button
              variant="outline"
              onClick={fetchAllData}
              disabled={loading}
              className="rounded-xl flex items-center gap-2"
            >
              <RefreshCcw size={16} />
              {loading ? "Refreshing..." : "Refresh"}
            </Button>
          </div>
        </div>

        <div className="p-4 md:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="rounded-2xl border border-zinc-200 shadow-sm">
              <CardContent className="p-4">
                <div className="text-xs text-zinc-500">Total Registered Users</div>
                <div className="text-2xl font-bold text-zinc-900 flex items-center gap-2">
                  <Users size={18} className="text-zinc-500" />
                  {stats.totalUsers}
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border border-zinc-200 shadow-sm">
              <CardContent className="p-4">
                <div className="text-xs text-zinc-500">Total Orders</div>
                <div className="text-2xl font-bold text-zinc-900 flex items-center gap-2">
                  <Receipt size={18} className="text-zinc-500" />
                  {stats.totalOrders}
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border border-zinc-200 shadow-sm">
              <CardContent className="p-4">
                <div className="text-xs text-zinc-500">Paid Orders</div>
                <div className="text-2xl font-bold text-zinc-900 flex items-center gap-2">
                  <IndianRupee size={18} className="text-zinc-500" />
                  {stats.paidOrders}
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border border-zinc-200 shadow-sm">
              <CardContent className="p-4">
                <div className="text-xs text-zinc-500">Total Revenue</div>
                <div className="text-2xl font-bold text-zinc-900">
                  {money(stats.totalRevenue)}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
            <CardHeader className="bg-white border-b border-zinc-100">
              <CardTitle className="text-lg">
                Customers{" "}
                <span className="text-zinc-500 font-normal">({users.length})</span>
              </CardTitle>
            </CardHeader>

            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-zinc-50">
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>Total Orders</TableHead>
                      <TableHead>Total Spent</TableHead>
                      <TableHead>Last Activity</TableHead>
                      <TableHead className="min-w-[220px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={6} className="py-10 text-center">
                          Loading users...
                        </TableCell>
                      </TableRow>
                    ) : users.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="py-10 text-center">
                          No users found.
                        </TableCell>
                      </TableRow>
                    ) : (
                      users.map((user, idx) => (
                        <TableRow
                          key={user.id}
                          className={idx % 2 === 0 ? "bg-white" : "bg-zinc-50/50"}
                        >
                          <TableCell>
                            <div className="font-semibold text-zinc-900">
                              {user.customerName}
                            </div>
                            <div className="text-xs text-zinc-500 flex items-center gap-1">
                              <Mail size={12} />
                              {user.customerEmail}
                            </div>
                          </TableCell>

                          <TableCell>
                            <div className="inline-flex items-center gap-1">
                              <Phone size={14} className="text-zinc-400" />
                              {user.customerPhone || "-"}
                            </div>
                          </TableCell>

                          <TableCell>{user.totalBookings}</TableCell>

                          <TableCell className="font-semibold">
                            {money(user.totalSpent)}
                          </TableCell>

                          <TableCell>
                            <div className="inline-flex items-center gap-1">
                              <CalendarDays size={14} className="text-zinc-400" />
                              {user.latestDate
                                ? new Date(user.latestDate).toLocaleString("en-IN")
                                : "-"}
                            </div>
                          </TableCell>

                          <TableCell>
                            <div className="flex items-center gap-2 flex-wrap">
                              <Button
                                size="sm"
                                onClick={() => {
                                  setSelectedUser(user);
                                  setOpenDetails(true);
                                }}
                                className="rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white"
                              >
                                View Details
                              </Button>

                              <Button
                                size="sm"
                                onClick={() => deleteUser(user.id)}
                                disabled={!user.id || deletingId === user.id}
                                className="rounded-xl bg-red-600 hover:bg-red-700 text-white flex items-center gap-1"
                              >
                                <Trash2 size={14} />
                                {deletingId === user.id ? "Deleting..." : "Delete"}
                              </Button>
                            </div>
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

      <Dialog open={openDetails} onOpenChange={setOpenDetails}>
        <DialogContent className="max-w-4xl bg-white max-h-[85vh] overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle>User Details</DialogTitle>
          </DialogHeader>

          {selectedUser && (
            <div className="space-y-5">
              <div className="rounded-xl border border-zinc-200 p-4 bg-zinc-50">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                  <div>
                    <p className="font-semibold text-zinc-700">Customer Name</p>
                    <p>{selectedUser.customerName}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-zinc-700">Email</p>
                    <p>{selectedUser.customerEmail}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-zinc-700">Phone</p>
                    <p>{selectedUser.customerPhone || "-"}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-zinc-700">Total Orders</p>
                    <p>{selectedUser.totalBookings}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-zinc-700">Total Spent</p>
                    <p>{money(selectedUser.totalSpent)}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-zinc-700">Registered / Last Activity</p>
                    <p>
                      {selectedUser.latestDate
                        ? new Date(selectedUser.latestDate).toLocaleString("en-IN")
                        : "-"}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex justify-end">
                  <Button
                    onClick={() => deleteUser(selectedUser.id)}
                    disabled={!selectedUser.id || deletingId === selectedUser.id}
                    className="rounded-xl bg-red-600 hover:bg-red-700 text-white flex items-center gap-2"
                  >
                    <Trash2 size={16} />
                    {deletingId === selectedUser.id ? "Deleting..." : "Delete User"}
                  </Button>
                </div>
              </div>

              {selectedUser.bookings.length === 0 ? (
                <div className="rounded-xl border border-zinc-200 p-6 bg-white text-center text-zinc-500">
                  This customer is registered but has not placed any booking yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {selectedUser.bookings.map((booking) => (
                    <div
                      key={booking._id}
                      className="rounded-xl border border-zinc-200 p-4 bg-white shadow-sm"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 mb-4">
                        <div>
                          <h3 className="font-semibold text-zinc-900">
                            Booking ID: {booking._id}
                          </h3>
                          <p className="text-sm text-zinc-500">
                            {booking.date} • {booking.time}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <Badge className={paymentBadgeClass(booking.paymentStatus)}>
                            {booking.paymentStatus}
                          </Badge>
                          <Badge className={bookingBadgeClass(booking.bookingStatus)}>
                            {booking.bookingStatus}
                          </Badge>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <div>
                          <h4 className="font-semibold mb-2 flex items-center gap-2">
                            <Armchair size={16} className="text-zinc-500" />
                            Booked Tables
                          </h4>
                          <div className="space-y-2">
                            {booking.bookedTables?.length > 0 ? (
                              booking.bookedTables.map((table, index) => (
                                <div
                                  key={index}
                                  className="flex justify-between rounded-lg border border-zinc-200 px-3 py-2 text-sm"
                                >
                                  <span>
                                    {table.type} × {table.quantity}
                                  </span>
                                  <span>
                                    {money(
                                      Number(table.price || 0) *
                                        Number(table.quantity || 0)
                                    )}
                                  </span>
                                </div>
                              ))
                            ) : (
                              <p className="text-sm text-zinc-500">
                                No table booking
                              </p>
                            )}
                          </div>
                        </div>

                        <div>
                          <h4 className="font-semibold mb-2 flex items-center gap-2">
                            <UtensilsCrossed size={16} className="text-zinc-500" />
                            Food Items
                          </h4>
                          <div className="space-y-2">
                            {booking.food?.length > 0 ? (
                              booking.food.map((food, index) => (
                                <div
                                  key={index}
                                  className="flex justify-between rounded-lg border border-zinc-200 px-3 py-2 text-sm"
                                >
                                  <span>
                                    {food.name} × {food.quantity}
                                  </span>
                                  <span>
                                    {money(
                                      Number(food.price || 0) *
                                        Number(food.quantity || 0)
                                    )}
                                  </span>
                                </div>
                              ))
                            ) : (
                              <p className="text-sm text-zinc-500">
                                No food selected
                              </p>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 rounded-xl border border-zinc-200 p-4 bg-zinc-50">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm mb-3">
                          <div>
                            <p className="font-semibold text-zinc-700">
                              Razorpay Payment ID
                            </p>
                            <p>{booking.razorpayPaymentId || "-"}</p>
                          </div>
                          <div>
                            <p className="font-semibold text-zinc-700">
                              Razorpay Order ID
                            </p>
                            <p>{booking.razorpayOrderId || "-"}</p>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span>Subtotal</span>
                            <span>{money(booking.subtotal)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>GST</span>
                            <span>{money(booking.tax)}</span>
                          </div>
                          <div className="flex justify-between text-base font-bold text-zinc-900 border-t pt-2">
                            <span>Total Bill</span>
                            <span>{money(booking.grandTotal)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex justify-end">
                <Button onClick={() => setOpenDetails(false)} className="rounded-xl">
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminUser;