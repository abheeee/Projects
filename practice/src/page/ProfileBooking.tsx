"use client";

import React, { useEffect, useMemo, useState } from "react";
import { toast, Toaster } from "react-hot-toast";
import dayjs from "dayjs";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import {
  CalendarDays,
  Clock,
  Users,
  Utensils,
  XCircle,
  CheckCircle2,
  Hourglass,
  Ticket,
  IndianRupee,
  CreditCard,
  Armchair,
} from "lucide-react";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

async function apiFetch<T>(path: string, options: RequestInit = {}) {
  const token = localStorage.getItem("token");

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      ...(options.body instanceof FormData
        ? {}
        : options.body
        ? { "Content-Type": "application/json" }
        : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  const text = await res.text();
  let data: any = {};

  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = {};
  }

  if (!res.ok) {
    const msg = data?.message || data?.error || `Request failed (${res.status})`;
    throw new Error(msg);
  }

  return data as T;
}

type PaymentStatus = "paid" | "pending" | "failed" | "refunded";
type BookingStatus =
  | "booked"
  | "pending"
  | "confirmed"
  | "cancel_requested"
  | "cancelled"
  | "completed";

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
  capacity?: number;
  totalCapacity?: number;
};

type Booking = {
  _id: string;
  guests: number;
  date?: string;
  time?: string;
  startAt?: string;
  food?: FoodItem[];
  bookedTables?: BookedTable[];
  subtotal?: number;
  tax?: number;
  grandTotal?: number;
  paymentStatus?: PaymentStatus;
  bookingStatus?: BookingStatus;
  razorpayPaymentId?: string;
  razorpayOrderId?: string;
  createdAt?: string;
};

type MyBookingsResponse = {
  success: boolean;
  bookings: Booking[];
};

function toWhen(b: Booking) {
  if (b.startAt) return dayjs(b.startAt);
  const d = b.date || dayjs().format("YYYY-MM-DD");
  const t = b.time || "00:00";
  return dayjs(`${d} ${t}`, "YYYY-MM-DD HH:mm");
}

function bookingStatusBadge(status?: BookingStatus) {
  switch ((status || "").toLowerCase()) {
    case "booked":
    case "confirmed":
      return {
        label: status === "confirmed" ? "Confirmed" : "Booked",
        variant: "default" as const,
        icon: CheckCircle2,
      };

    case "pending":
      return {
        label: "Pending",
        variant: "secondary" as const,
        icon: Hourglass,
      };

    case "cancel_requested":
      return {
        label: "Waiting for admin confirmation",
        variant: "secondary" as const,
        icon: Hourglass,
      };

    case "cancelled":
      return {
        label: "Cancelled",
        variant: "destructive" as const,
        icon: XCircle,
      };

    case "completed":
      return {
        label: "Completed",
        variant: "outline" as const,
        icon: CheckCircle2,
      };

    default:
      return {
        label: "Unknown",
        variant: "outline" as const,
        icon: Ticket,
      };
  }
}

function paymentBadge(status?: PaymentStatus) {
  switch ((status || "").toLowerCase()) {
    case "paid":
      return { label: "Paid", variant: "default" as const };
    case "refunded":
      return { label: "Refunded", variant: "outline" as const };
    case "failed":
      return { label: "Failed", variant: "destructive" as const };
    default:
      return { label: "Unpaid", variant: "secondary" as const };
  }
}

function calcFoodTotals(items?: FoodItem[]) {
  const list = items || [];
  let qty = 0;
  let amount = 0;

  for (const it of list) {
    const price = Number(it.price || 0);
    const q = Number(it.quantity || 0);
    qty += q;
    amount += price * q;
  }

  return { qty, amount };
}

function calcTableTotals(tables?: BookedTable[]) {
  const list = tables || [];
  let qty = 0;
  let amount = 0;

  for (const t of list) {
    const price = Number(t.price || 0);
    const q = Number(t.quantity || 0);
    qty += q;
    amount += price * q;
  }

  return { qty, amount };
}

export default function ProfileBooking() {
  const [loading, setLoading] = useState(true);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [cancellingId, setCancellingId] = useState("");

  async function load() {
    try {
      setLoading(true);
      const data = await apiFetch<MyBookingsResponse>("/api/bookings/my");
      const list = Array.isArray(data?.bookings) ? data.bookings : [];
      setBookings(list);
    } catch (e: any) {
      console.error("load bookings error:", e);
      toast.error(e?.message || "Failed to load bookings");
      setBookings([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function cancelBooking(id: string) {
    const ok = window.confirm("Are you sure you want to cancel this booking?");
    if (!ok) return;

    try {
      setCancellingId(id);

      await apiFetch(`/api/bookings/${id}/status`, {
        method: "PUT",
        body: JSON.stringify({
          bookingStatus: "cancel_requested",
        }),
      });

      toast.success("Cancellation request sent");

      setBookings((prev) =>
        prev.map((b) =>
          b._id === id ? { ...b, bookingStatus: "cancel_requested" } : b
        )
      );
    } catch (e: any) {
      console.error("cancel booking error:", e);
      toast.error(e?.message || "Cancel failed");
    } finally {
      setCancellingId("");
    }
  }

  const now = dayjs();

  const upcoming = useMemo(() => {
    return bookings
      .filter((b) => {
        const when = toWhen(b);
        const st = (b.bookingStatus || "").toLowerCase();
        return when.isAfter(now) && st !== "cancelled" && st !== "completed";
      })
      .sort((a, b) => toWhen(a).valueOf() - toWhen(b).valueOf());
  }, [bookings]);

  const past = useMemo(() => {
    return bookings
      .filter((b) => {
        const when = toWhen(b);
        const st = (b.bookingStatus || "").toLowerCase();
        return when.isBefore(now) || st === "cancelled" || st === "completed";
      })
      .sort((a, b) => toWhen(b).valueOf() - toWhen(a).valueOf());
  }, [bookings]);

  function BookingCard({ b }: { b: Booking }) {
    const when = toWhen(b);
    const st = bookingStatusBadge(b.bookingStatus);
    const pay = paymentBadge(b.paymentStatus);
    const StatusIcon = st.icon;

    const foodTotals = calcFoodTotals(b.food);
    const tableTotals = calcTableTotals(b.bookedTables);

    const total =
      Number(b.grandTotal ?? 0) ||
      Number((b.subtotal ?? 0) + (b.tax ?? 0)) ||
      Number(foodTotals.amount + tableTotals.amount);

    const isCancelRequested = b.bookingStatus === "cancel_requested";
    const isCancelled = b.bookingStatus === "cancelled";
    const isCompleted = b.bookingStatus === "completed";
    const isRefunded = b.paymentStatus === "refunded";
    const isPaid = b.paymentStatus === "paid";

    const canCancel =
      !isCancelRequested &&
      !isCancelled &&
      !isCompleted &&
      (b.bookingStatus === "pending" ||
        b.bookingStatus === "booked" ||
        b.bookingStatus === "confirmed" ||
        !b.bookingStatus);

    return (
      <div className="overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm transition-all hover:shadow-md">
        <div className="border-b border-orange-100 bg-gradient-to-r from-orange-50/70 to-white px-4 py-3">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant={st.variant}
                  className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                >
                  <StatusIcon className="mr-1 h-3.5 w-3.5" />
                  {st.label}
                </Badge>

                <Badge
                  variant={pay.variant}
                  className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                >
                  <CreditCard className="mr-1 h-3.5 w-3.5" />
                  {pay.label}
                </Badge>

                <Badge
                  variant="outline"
                  className="rounded-full border-orange-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold"
                >
                  <Ticket className="mr-1 h-3.5 w-3.5" />
                  #{b._id.slice(-8).toUpperCase()}
                </Badge>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <CalendarDays className="h-3.5 w-3.5" />
                  <span className="font-medium text-foreground">
                    {when.format("DD MMM YYYY")}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  <span className="font-medium text-foreground">
                    {when.format("hh:mm A")}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5" />
                  <span className="font-medium text-foreground">
                    {b.guests} guest{b.guests > 1 ? "s" : ""}
                  </span>
                </div>
              </div>

              {(isCancelRequested || isCancelled || isRefunded) && (
                <div className="rounded-lg border border-orange-100 bg-orange-50/50 px-3 py-2 text-xs text-muted-foreground">
                  {isCancelRequested && (
                    <span>
                      Your cancellation request has been sent. Please wait for
                      admin confirmation.
                    </span>
                  )}
                  {isCancelled && !isRefunded && isPaid && (
                    <span>
                      This booking has been cancelled. Your payment refund will
                      be processed by the admin if applicable.
                    </span>
                  )}
                  {isCancelled && !isRefunded && !isPaid && (
                    <span>This booking has been cancelled.</span>
                  )}
                  {isRefunded && (
                    <span>
                      This booking has been cancelled and your refund has been
                      processed to the original payment method.
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-orange-100 bg-white px-4 py-2 shadow-sm">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Total
              </div>
              <div className="mt-0.5 flex items-center gap-1 text-xl font-bold">
                <IndianRupee className="h-4 w-4" />
                {total}
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-3 p-4">
          <div className="grid gap-3 lg:grid-cols-2">
            <div className="rounded-xl border border-orange-100 bg-orange-50/40 p-3">
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
                <Armchair className="h-4 w-4 text-orange-600" />
                Table Booking
              </div>

              {!b.bookedTables || b.bookedTables.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  No table details found.
                </p>
              ) : (
                <div className="space-y-2">
                  {b.bookedTables.map((table, idx) => (
                    <div
                      key={`${b._id}-table-${idx}`}
                      className="flex items-center justify-between rounded-lg bg-white px-3 py-2"
                    >
                      <div>
                        <div className="text-sm font-medium">
                          {table.type} × {table.quantity}
                        </div>
                        <div className="text-[11px] text-muted-foreground">
                          ₹{table.price} each
                        </div>
                      </div>
                      <div className="text-sm font-semibold">
                        ₹{Number(table.price || 0) * Number(table.quantity || 0)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-orange-100 bg-orange-50/20 p-3">
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
                <Utensils className="h-4 w-4 text-orange-600" />
                Food Pre-order
              </div>

              {!b.food || b.food.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  No food items pre-ordered.
                </p>
              ) : (
                <div className="space-y-2">
                  {b.food.map((it, idx) => {
                    const name = it.name || "Food Item";
                    const price = Number(it.price || 0);
                    const qty = Number(it.quantity || 0);

                    return (
                      <div
                        key={`${b._id}-food-${idx}`}
                        className="flex items-center justify-between rounded-lg bg-white px-3 py-2"
                      >
                        <div>
                          <div className="text-sm font-medium">{name}</div>
                          <div className="text-[11px] text-muted-foreground">
                            ₹{price} × {qty}
                          </div>
                        </div>
                        <div className="text-sm font-semibold">₹{price * qty}</div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-orange-100 bg-white p-3">
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
              <IndianRupee className="h-4 w-4 text-orange-600" />
              Bill Details
            </div>

            <div className="grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-5">
              <div className="rounded-lg bg-orange-50/30 px-3 py-2">
                <div className="text-[11px] text-muted-foreground">Table</div>
                <div className="font-semibold">₹{tableTotals.amount}</div>
              </div>

              <div className="rounded-lg bg-orange-50/30 px-3 py-2">
                <div className="text-[11px] text-muted-foreground">Food</div>
                <div className="font-semibold">₹{foodTotals.amount}</div>
              </div>

              <div className="rounded-lg bg-orange-50/30 px-3 py-2">
                <div className="text-[11px] text-muted-foreground">Subtotal</div>
                <div className="font-semibold">
                  ₹{Number(b.subtotal || foodTotals.amount + tableTotals.amount)}
                </div>
              </div>

              <div className="rounded-lg bg-orange-50/30 px-3 py-2">
                <div className="text-[11px] text-muted-foreground">GST</div>
                <div className="font-semibold">₹{Number(b.tax || 0)}</div>
              </div>

              <div className="rounded-lg bg-orange-100/60 px-3 py-2">
                <div className="text-[11px] text-muted-foreground">Total</div>
                <div className="font-bold">₹{total}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-orange-100 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-[11px] text-muted-foreground">
            {b.createdAt
              ? `Booked on ${dayjs(b.createdAt).format("DD MMM YYYY, hh:mm A")}`
              : "Booking created"}
          </div>

          <Button
            size="sm"
            disabled={!canCancel || cancellingId === b._id}
            onClick={() => canCancel && cancelBooking(b._id)}
            className={`h-8 rounded-lg px-4 text-xs font-semibold ${
              canCancel
                ? "bg-red-600 text-white hover:bg-red-700"
                : "border border-input bg-background text-muted-foreground"
            }`}
          >
            <XCircle className="mr-1.5 h-3.5 w-3.5" />
            {isRefunded
              ? "Refunded"
              : isCancelRequested
              ? "Waiting for admin confirmation"
              : isCancelled
              ? "Cancelled"
              : isCompleted
              ? "Completed"
              : cancellingId === b._id
              ? "Sending request..."
              : "Cancel Booking"}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <>
      <Toaster position="top-right" />

      <div className="flex h-full min-h-0 flex-col">
        <div className="shrink-0 border-b border-orange-100 pb-4">
          <h2 className="text-2xl font-bold tracking-tight">My Bookings</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            View your table reservations, cancellation status, and refund details.
          </p>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto pt-5 pr-2">
          {loading ? (
            <div className="text-sm text-muted-foreground">Loading bookings...</div>
          ) : (
            <div className="grid gap-6">
              <Card className="rounded-2xl border-none bg-transparent shadow-none">
                <CardHeader className="px-0 pb-3">
                  <CardTitle className="flex items-center gap-2 text-lg font-bold">
                    <CalendarDays className="h-5 w-5 text-orange-600" />
                    Upcoming
                    <Badge className="ml-2 rounded-full px-3" variant="secondary">
                      {upcoming.length}
                    </Badge>
                  </CardTitle>
                </CardHeader>

                <CardContent className="space-y-4 px-0">
                  {upcoming.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-orange-200 bg-orange-50/30 p-6 text-sm text-muted-foreground">
                      No upcoming bookings.
                    </div>
                  ) : (
                    upcoming.map((b) => <BookingCard key={b._id} b={b} />)
                  )}
                </CardContent>
              </Card>

              <Card className="rounded-2xl border-none bg-transparent shadow-none">
                <CardHeader className="px-0 pb-3">
                  <CardTitle className="flex items-center gap-2 text-lg font-bold">
                    <CheckCircle2 className="h-5 w-5 text-orange-600" />
                    Past, Cancelled & Refunded
                    <Badge className="ml-2 rounded-full px-3" variant="secondary">
                      {past.length}
                    </Badge>
                  </CardTitle>
                </CardHeader>

                <CardContent className="space-y-4 px-0">
                  {past.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-orange-200 bg-orange-50/30 p-6 text-sm text-muted-foreground">
                      No past bookings yet.
                    </div>
                  ) : (
                    past.map((b) => <BookingCard key={b._id} b={b} />)
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </>
  );
}