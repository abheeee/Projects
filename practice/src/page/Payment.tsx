"use client";

import { useLocation, useNavigate } from "react-router-dom";
import { useMemo } from "react";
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
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  CalendarDays,
  Clock,
  Users,
  Receipt,
  Armchair,
  IndianRupee,
  ShieldCheck,
} from "lucide-react";

type BookedItem = {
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

function money(n: number) {
  return `₹${Number(n || 0).toLocaleString("en-IN")}`;
}

function loadRazorpayScript() {
  return new Promise<boolean>((resolve) => {
    const existing = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) return resolve(true);

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function Payment() {
  const navigate = useNavigate();
  const { state } = useLocation();

  if (!state) {
    navigate("/");
    return null;
  }

  const { guests, date, time, food, bookedTables } = state as {
    guests: number;
    date: string;
    time: string;
    food: BookedItem[];
    total: number;
    bookedTables: BookedTable[];
  };

  const foodTotal = useMemo(
    () =>
      (food || []).reduce(
        (sum, item) =>
          sum + Number(item.price || 0) * Number(item.quantity || 0),
        0
      ),
    [food]
  );

  const tableTotal = useMemo(
    () =>
      (bookedTables || []).reduce(
        (sum, t) => sum + Number(t.price || 0) * Number(t.quantity || 0),
        0
      ),
    [bookedTables]
  );

  const subtotal = foodTotal + tableTotal;
  const tax = Math.round(subtotal * 0.05);
  const grandTotal = subtotal + tax;

  const totalCapacity = useMemo(() => {
    if (!bookedTables?.length) return 0;
    const first = bookedTables[0];
    if (typeof first?.totalCapacity === "number") return first.totalCapacity;
    const cap = Number(first?.capacity || 0);
    const qty = Number(first?.quantity || 0);
    return cap > 0 ? cap * qty : 0;
  }, [bookedTables]);

  const handlePay = async () => {
    console.log("✅ Pay button clicked");

    const loaded = await loadRazorpayScript();
    if (!loaded) {
      alert("Razorpay SDK failed to load. Check your internet connection.");
      return;
    }

    const token = localStorage.getItem("token");
    const amountPaise = Math.round(Number(grandTotal || 0) * 100);

    try {
      const createOrderHeaders: Record<string, string> = {
        "Content-Type": "application/json",
      };

      if (token) {
        createOrderHeaders.Authorization = `Bearer ${token}`;
      }

      const resp = await fetch(
        "http://localhost:5000/api/payments/create-order",
        {
          method: "POST",
          headers: createOrderHeaders,
          credentials: "include",
          body: JSON.stringify({
            amount: amountPaise,
            receipt: `booking_${Date.now()}`,
            notes: { guests, date, time },
          }),
        }
      );

      const data = await resp.json();

      if (resp.status === 401) {
        alert("Please login first.");
        navigate("/login");
        return;
      }

      if (!data?.success) {
        console.log("❌ create-order failed:", data);
        alert(data?.message || "Order creation failed");
        return;
      }

      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: "Serve-Sync Restaurant",
        description: "Table Booking Payment",
        order_id: data.orderId,

        handler: async function (response: any) {
          console.log("✅ Payment response:", response);

          try {
            const verifyHeaders: Record<string, string> = {
              "Content-Type": "application/json",
            };

            if (token) {
              verifyHeaders.Authorization = `Bearer ${token}`;
            }

            const vr = await fetch(
              "http://localhost:5000/api/payments/verify",
              {
                method: "POST",
                headers: verifyHeaders,
                credentials: "include",
                body: JSON.stringify({
                  razorpay_payment_id: response?.razorpay_payment_id,
                  razorpay_order_id: response?.razorpay_order_id,
                  razorpay_signature: response?.razorpay_signature,
                  guests,
                  date,
                  time,
                  food,
                  bookedTables,
                  subtotal,
                  tax,
                  grandTotal,
                }),
              }
            );

            const vdata = await vr.json();

            if (vr.status === 401) {
              alert("Session expired. Please login again.");
              navigate("/login");
              return;
            }

            if (!vdata?.success) {
              console.log("❌ verify failed:", vdata);
              alert(vdata?.message || "Payment verification failed ❌");
              return;
            }

            alert("Payment Successful ✅");
            navigate("/dashboard");
          } catch (verifyErr: any) {
            console.error("❌ verify error:", verifyErr);
            alert("Payment done, but verification failed.");
          }
        },

        modal: {
          ondismiss: function () {
            console.log("Razorpay popup closed by user");
          },
        },

        theme: {
          color: "#f97316",
        },
      };

      const rzp = new (window as any).Razorpay(options);

      rzp.on("payment.failed", function (resp: any) {
        console.log("payment.failed FULL:", resp);
        alert(
          resp?.error?.description ||
            resp?.error?.reason ||
            "Payment failed ❌"
        );
      });

      rzp.open();
    } catch (err: any) {
      console.error("❌ handlePay error:", err);
      alert(err?.message || "Something went wrong while starting payment");
    }
  };

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-gradient-to-b from-orange-50 via-white to-white">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900">
                Payment & Bill
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                Review booking details and confirm payment.
              </p>
            </div>

            <div className="rounded-2xl border bg-white px-5 py-3 shadow-sm">
              <p className="text-xs text-gray-500">Total Payable</p>
              <p className="text-2xl font-extrabold text-orange-600">
                {money(grandTotal)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 space-y-6">
              <Card className="shadow-sm rounded-3xl border border-orange-100 overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-orange-100 to-yellow-50">
                  <CardTitle className="text-lg font-bold text-orange-700 flex items-center gap-2">
                    <CalendarDays className="h-5 w-5" />
                    Booking Details
                  </CardTitle>
                </CardHeader>

                <CardContent className="p-5 space-y-3 bg-white">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600 inline-flex items-center gap-2">
                      <Users className="h-4 w-4 text-gray-400" /> Guests
                    </span>
                    <span className="font-semibold text-gray-900">{guests}</span>
                  </div>

                  {totalCapacity > 0 && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600 inline-flex items-center gap-2">
                        <Armchair className="h-4 w-4 text-gray-400" /> Capacity
                      </span>
                      <span className="font-semibold text-gray-900">
                        {totalCapacity}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600 inline-flex items-center gap-2">
                      <CalendarDays className="h-4 w-4 text-gray-400" /> Date
                    </span>
                    <span className="font-semibold text-gray-900">{date}</span>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600 inline-flex items-center gap-2">
                      <Clock className="h-4 w-4 text-gray-400" /> Time
                    </span>
                    <span className="font-semibold text-gray-900">{time}</span>
                  </div>

                  <div className="mt-4 rounded-2xl border border-gray-200 bg-gray-50 p-3 text-xs text-gray-600 flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                    Secure checkout • GST included
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-sm rounded-3xl border border-gray-200">
                <CardContent className="p-5 flex flex-col items-center gap-3">
                  <Button
                    className="w-64 h-12 rounded-2xl bg-gradient-to-r from-orange-500 to-yellow-500 text-white font-bold shadow-md hover:from-orange-600 hover:to-yellow-600 transition"
                    onClick={handlePay}
                  >
                    Pay {money(grandTotal)}
                  </Button>

                  <p className="text-xs text-gray-500 text-center max-w-xs">
                    By paying, you agree to our terms & conditions.
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-1 space-y-6">
              {bookedTables && bookedTables.length > 0 && (
                <Card className="shadow-sm rounded-3xl border border-gray-200 overflow-hidden">
                  <CardHeader className="pb-0">
                    <CardTitle className="text-lg font-bold text-orange-700 flex items-center gap-2">
                      <Armchair className="h-5 w-5" />
                      Booked Table(s)
                    </CardTitle>
                  </CardHeader>

                  <CardContent className="p-4">
                    <Table className="rounded-2xl overflow-hidden border">
                      <TableHeader className="bg-orange-50">
                        <TableRow>
                          <TableHead>Type</TableHead>
                          <TableHead>Qty</TableHead>
                          <TableHead className="text-right">Amount</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {bookedTables.map((t, index) => {
                          const rowAmount =
                            Number(t.price || 0) * Number(t.quantity || 0);
                          const isVIP = String(t.type).toUpperCase() === "VIP";

                          return (
                            <TableRow
                              key={index}
                              className={isVIP ? "bg-yellow-50" : ""}
                            >
                              <TableCell
                                className={
                                  isVIP
                                    ? "font-semibold text-orange-700"
                                    : "font-medium text-gray-900"
                                }
                              >
                                {t.type}
                              </TableCell>
                              <TableCell className="text-gray-700">
                                {t.quantity}
                              </TableCell>
                              <TableCell className="text-right font-semibold text-gray-900">
                                {money(rowAmount)}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>

                    {totalCapacity > 0 && (
                      <div className="mt-3 text-xs text-gray-500">
                        Total capacity for selected tables:{" "}
                        <span className="font-semibold text-gray-900">
                          {totalCapacity}
                        </span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              <Card className="shadow-sm rounded-3xl border border-gray-200 overflow-hidden">
                <CardHeader className="pb-0">
                  <CardTitle className="text-lg font-bold text-orange-700 flex items-center gap-2">
                    <Receipt className="h-5 w-5" />
                    Food Items
                  </CardTitle>
                </CardHeader>

                <CardContent className="p-5 space-y-3">
                  {!food || food.length === 0 ? (
                    <p className="text-sm text-gray-500">No food selected.</p>
                  ) : (
                    <div className="space-y-2">
                      {food.map((item) => {
                        const line =
                          Number(item.price || 0) * Number(item.quantity || 0);

                        return (
                          <div
                            key={item.id}
                            className="flex items-center justify-between rounded-2xl border border-gray-100 bg-gray-50 px-3 py-2"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-gray-900 truncate">
                                {item.name}
                              </p>
                              <p className="text-xs text-gray-500">
                                {money(item.price)} × {item.quantity}
                              </p>
                            </div>
                            <p className="text-sm font-bold text-gray-900">
                              {money(line)}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="pt-2 text-sm flex justify-between">
                    <span className="text-gray-600">Food Total</span>
                    <span className="font-bold text-gray-900">
                      {money(foodTotal)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-1">
              <Card className="shadow-sm rounded-3xl border border-gray-200 overflow-hidden">
                <CardHeader className="pb-0">
                  <CardTitle className="text-lg font-bold text-orange-700 flex items-center gap-2">
                    <Receipt className="h-5 w-5" />
                    Bill Details
                  </CardTitle>
                </CardHeader>

                <CardContent className="p-5">
                  <div className="rounded-3xl border border-gray-100 bg-gradient-to-b from-orange-50/70 to-white p-5">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-extrabold text-gray-900">
                          Serve-Sync Restaurant
                        </p>
                        <p className="text-xs text-gray-500">
                          Tax Invoice • {date} • {time}
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-gray-700">
                        <IndianRupee className="inline h-4 w-4 -mt-0.5" /> INR
                      </span>
                    </div>

                    <div className="my-4 border-t border-dashed" />

                    <div className="space-y-2 text-sm">
                      {food?.map((item) => {
                        const line =
                          Number(item.price || 0) * Number(item.quantity || 0);

                        return (
                          <div key={item.id} className="flex justify-between">
                            <span className="text-gray-700">
                              {item.name} × {item.quantity}
                            </span>
                            <span className="font-semibold text-gray-900">
                              {money(line)}
                            </span>
                          </div>
                        );
                      })}

                      {bookedTables?.map((t, i) => {
                        if (!t.price) return null;
                        const amt =
                          Number(t.price || 0) * Number(t.quantity || 0);

                        return (
                          <div key={i} className="flex justify-between">
                            <span className="text-orange-700 font-semibold">
                              {t.type} Table × {t.quantity}
                            </span>
                            <span className="font-semibold text-orange-700">
                              {money(amt)}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="my-4 border-t border-dashed" />

                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Subtotal</span>
                        <span className="font-bold text-gray-900">
                          {money(subtotal)}
                        </span>
                      </div>

                      <div className="flex justify-between">
                        <span className="text-gray-600">GST (5%)</span>
                        <span className="font-semibold text-gray-900">
                          {money(tax)}
                        </span>
                      </div>

                      <div className="pt-2 mt-2 border-t">
                        <div className="flex justify-between items-end">
                          <span className="text-base font-extrabold text-orange-700">
                            Total Payable
                          </span>
                          <span className="text-2xl font-extrabold text-orange-700">
                            {money(grandTotal)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 text-center text-[11px] text-gray-500">
                      Thank you! Please visit again ❤️
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="lg:hidden mt-6">
            <Button
              className="w-full h-12 rounded-2xl bg-gradient-to-r from-orange-500 to-yellow-500 text-white font-bold shadow-md hover:from-orange-600 hover:to-yellow-600 transition"
              onClick={handlePay}
            >
              Pay {money(grandTotal)}
            </Button>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
