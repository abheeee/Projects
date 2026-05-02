"use client";

import React, { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";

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

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import {
  Menu,
  RefreshCcw,
  IndianRupee,
  Receipt,
  CalendarDays,
  CreditCard,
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

type PaymentBooking = {
  _id: string;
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
  paymentStatus: "pending" | "paid" | "failed";
  bookingStatus: "booked" | "cancelled" | "completed";
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  createdAt: string;
};

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

function money(n: number) {
  return `₹${Number(n || 0).toLocaleString("en-IN")}`;
}

const statusColor = (status: string) => {
  switch (status?.toLowerCase()) {
    case "paid":
      return "bg-emerald-50 text-emerald-700 border border-emerald-200";
    case "pending":
      return "bg-amber-50 text-amber-700 border border-amber-200";
    case "failed":
      return "bg-red-50 text-red-700 border border-red-200";
    default:
      return "bg-zinc-100 text-zinc-700 border border-zinc-200";
  }
};

const statCardBase = "rounded-2xl border border-zinc-200 shadow-sm";

const AdminPayment: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [payments, setPayments] = useState<PaymentBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPayment, setSelectedPayment] = useState<PaymentBooking | null>(
    null
  );
  const [openBill, setOpenBill] = useState(false);

  const fetchPayments = async () => {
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
        setPayments(data.bookings || []);
      } else {
        console.error("Failed to fetch payments:", data);
      }
    } catch (error) {
      console.error("fetchPayments error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const stats = {
    totalPayments: payments.length,
    paidPayments: payments.filter((p) => p.paymentStatus?.toLowerCase() === "paid")
      .length,
    pendingPayments: payments.filter(
      (p) => p.paymentStatus?.toLowerCase() === "pending"
    ).length,
    totalRevenue: payments.reduce(
      (sum, payment) => sum + Number(payment.grandTotal || 0),
      0
    ),
  };

  return (
    <div className="flex min-h-screen bg-zinc-50">
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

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
                <h1 className="text-2xl font-bold text-zinc-900">
                  Payment & Confirmation
                </h1>
                <p className="text-sm text-zinc-500 mt-1">
                  View all customer payments and bill details.
                </p>
              </div>
            </div>

            <Button
              variant="outline"
              onClick={fetchPayments}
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
            <Card className={statCardBase}>
              <CardContent className="p-4">
                <div className="text-xs text-zinc-500">Total Payments</div>
                <div className="text-2xl font-bold text-zinc-900 flex items-center gap-2">
                  <Receipt size={18} className="text-zinc-500" />
                  {stats.totalPayments}
                </div>
              </CardContent>
            </Card>

            <Card className={statCardBase}>
              <CardContent className="p-4">
                <div className="text-xs text-zinc-500">Paid</div>
                <div className="text-2xl font-bold text-zinc-900 flex items-center gap-2">
                  <IndianRupee size={18} className="text-zinc-500" />
                  {stats.paidPayments}
                </div>
              </CardContent>
            </Card>

            <Card className={statCardBase}>
              <CardContent className="p-4">
                <div className="text-xs text-zinc-500">Pending</div>
                <div className="text-2xl font-bold text-zinc-900 flex items-center gap-2">
                  <CreditCard size={18} className="text-zinc-500" />
                  {stats.pendingPayments}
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

          <Card className="rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
            <CardHeader className="bg-white border-b border-zinc-100">
              <CardTitle>
                Customer Payments{" "}
                <span className="text-zinc-500 font-normal">
                  ({payments.length})
                </span>
              </CardTitle>
            </CardHeader>

            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-zinc-50">
                    <TableRow>
                      <TableHead>Customer</TableHead>
                      <TableHead>Booking ID</TableHead>
                      <TableHead>Payment ID</TableHead>
                      <TableHead>Total Bill</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Bill</TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell
                          colSpan={7}
                          className="text-center text-zinc-500 py-6"
                        >
                          Loading payments...
                        </TableCell>
                      </TableRow>
                    ) : payments.length > 0 ? (
                      payments.map((payment, idx) => (
                        <TableRow
                          key={payment._id}
                          className={idx % 2 === 0 ? "bg-white" : "bg-zinc-50/50"}
                        >
                          <TableCell className="font-medium">
                            <div>{payment.customerName}</div>
                            <div className="text-xs text-zinc-500">
                              {payment.customerEmail}
                            </div>
                          </TableCell>

                          <TableCell>{payment._id}</TableCell>

                          <TableCell>{payment.razorpayPaymentId || "-"}</TableCell>

                          <TableCell className="font-semibold">
                            {money(payment.grandTotal)}
                          </TableCell>

                          <TableCell>
                            <Badge className={statusColor(payment.paymentStatus)}>
                              {payment.paymentStatus}
                            </Badge>
                          </TableCell>

                          <TableCell>
                            <div className="inline-flex items-center gap-1">
                              <CalendarDays size={14} className="text-zinc-400" />
                              <span>{payment.date}</span>
                            </div>
                            <div className="text-xs text-zinc-500 ml-5">
                              {payment.time}
                            </div>
                          </TableCell>

                          <TableCell>
                            <Button
                              size="sm"
                              onClick={() => {
                                setSelectedPayment(payment);
                                setOpenBill(true);
                              }}
                              className="rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white"
                            >
                              View Bill
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell
                          colSpan={7}
                          className="text-center text-zinc-500 py-6"
                        >
                          No payments found
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          <Dialog open={openBill} onOpenChange={setOpenBill}>
            <DialogContent className="max-w-2xl bg-white rounded-2xl">
              <DialogHeader>
                <DialogTitle>Customer Bill Details</DialogTitle>
              </DialogHeader>

              {selectedPayment && (
                <div className="space-y-5">
                  <div className="rounded-xl border border-zinc-200 p-4 bg-zinc-50">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="font-semibold text-zinc-700">Customer</p>
                        <p>{selectedPayment.customerName}</p>
                      </div>
                      <div>
                        <p className="font-semibold text-zinc-700">Email</p>
                        <p>{selectedPayment.customerEmail}</p>
                      </div>
                      <div>
                        <p className="font-semibold text-zinc-700">Phone</p>
                        <p>{selectedPayment.customerPhone || "-"}</p>
                      </div>
                      <div>
                        <p className="font-semibold text-zinc-700">Guests</p>
                        <p>{selectedPayment.guests}</p>
                      </div>
                      <div>
                        <p className="font-semibold text-zinc-700">Date</p>
                        <p>{selectedPayment.date}</p>
                      </div>
                      <div>
                        <p className="font-semibold text-zinc-700">Time</p>
                        <p>{selectedPayment.time}</p>
                      </div>
                      <div>
                        <p className="font-semibold text-zinc-700">Payment ID</p>
                        <p>{selectedPayment.razorpayPaymentId || "-"}</p>
                      </div>
                      <div>
                        <p className="font-semibold text-zinc-700">Order ID</p>
                        <p>{selectedPayment.razorpayOrderId || "-"}</p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2 text-zinc-900">Booked Tables</h3>
                    <div className="space-y-2">
                      {selectedPayment.bookedTables?.length > 0 ? (
                        selectedPayment.bookedTables.map((table, index) => (
                          <div
                            key={index}
                            className="flex justify-between rounded-lg border border-zinc-200 px-3 py-2"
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
                        <p className="text-sm text-zinc-500">No table booking</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2 text-zinc-900">Food Items</h3>
                    <div className="space-y-2">
                      {selectedPayment.food?.length > 0 ? (
                        selectedPayment.food.map((food, index) => (
                          <div
                            key={index}
                            className="flex justify-between rounded-lg border border-zinc-200 px-3 py-2"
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
                        <p className="text-sm text-zinc-500">No food selected</p>
                      )}
                    </div>
                  </div>

                  <div className="rounded-xl border border-zinc-200 p-4 bg-zinc-50">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span>{money(selectedPayment.subtotal)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>GST</span>
                        <span>{money(selectedPayment.tax)}</span>
                      </div>
                      <div className="flex justify-between text-lg font-bold text-zinc-900 border-t pt-2">
                        <span>Total Payable</span>
                        <span>{money(selectedPayment.grandTotal)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Button
                      onClick={() => setOpenBill(false)}
                      className="rounded-xl"
                    >
                      Close
                    </Button>
                  </div>
                </div>
              )}
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  );
};

export default AdminPayment;