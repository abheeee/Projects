"use client";

import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import dayjs from "dayjs";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

/* ---------- API ---------- */
const API_BASE = "http://localhost:5000";
const TABLE_TYPES_API = `${API_BASE}/api/table-types`;

/* ================= API ERROR ================= */
class ApiError extends Error {
  status: number;
  payload: any;
  constructor(message: string, status: number, payload: any) {
    super(message);
    this.status = status;
    this.payload = payload;
  }
}

function getToken(): string {
  try {
    const t = localStorage.getItem("token");
    if (t) return t;
  } catch {}
  try {
    const m = document.cookie.match(/(?:^|;\s*)token=([^;]+)/);
    if (m?.[1]) return decodeURIComponent(m[1]);
  } catch {}
  return "";
}

async function apiFetch<T>(path: string, options: RequestInit = {}) {
  const token = getToken();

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
    data = { message: text };
  }

  if (!res.ok)
    throw new ApiError(data?.message || "Request failed", res.status, data);

  return data as T;
}

/* ---------- TYPES ---------- */
type CartFood = {
  _id: string;
  name: string;
  price: number;
  imageUrl?: string;
};

type CartItemFromApi = {
  _id: string;
  food?: CartFood | string;
  foodId?: CartFood | string;
  qty: number;
};

type CartPayload = {
  cart?: {
    items?: CartItemFromApi[];
  };
  items?: CartItemFromApi[];
  data?: {
    items?: CartItemFromApi[];
  };
};

type BookedItem = {
  cartItemId: string;
  foodId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
};

type TableTypeDoc = {
  _id: string;
  name: string;
  quantity: number;
  capacity: number;
  price?: number;
  status: "available" | "unavailable";
  showToCustomer: boolean;
};

type TableType = string;

/* ✅ ONLY Today + Tomorrow */
const generateDates = (days = 2) =>
  Array.from({ length: days }, (_, i) => {
    const date = dayjs().add(i, "day");
    return {
      label: i === 0 ? "Today" : "Tomorrow",
      date: date.format("DD MMM"),
      fullDate: date.format("YYYY-MM-DD"),
    };
  });

const timeSlots = {
  afternoon: ["12:00 PM", "01:00 PM", "02:00 PM", "03:00 PM"],
  evening: ["05:00 PM", "06:00 PM", "07:00 PM", "08:00 PM"],
  night: ["09:00 PM", "10:00 PM", "11:00 PM"],
};

const LAST_ORDER_TIME = "10:30 PM";

async function safeJson(res: Response) {
  const text = await res.text();
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    throw new Error("Server returned invalid JSON");
  }
}

function extractList(payload: any): TableTypeDoc[] {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.data)) return payload.data.data;
  return [];
}

function extractCartItems(payload: CartPayload): CartItemFromApi[] {
  return payload?.cart?.items || payload?.items || payload?.data?.items || [];
}

function toImageUrl(imageUrl?: string) {
  if (!imageUrl) return "/placeholder.png";

  if (imageUrl.includes("res.cloudinary.com")) {
    return imageUrl.replace(
      "/upload/",
      "/upload/w_120,h_120,c_fill,q_auto,f_auto/"
    );
  }

  if (imageUrl.startsWith("http")) return imageUrl;

  return "/placeholder.png";
}

function mapCartItems(items: CartItemFromApi[] = []): BookedItem[] {
  return items.map((ci) => {
    const rawFood = ci.food ?? ci.foodId;
    const foodObj = typeof rawFood === "object" ? rawFood : null;

    return {
      cartItemId: ci._id,
      foodId: foodObj?._id || (typeof rawFood === "string" ? rawFood : ""),
      name: foodObj?.name || "Food",
      price: Number(foodObj?.price ?? 0),
      image: toImageUrl(foodObj?.imageUrl),
      quantity: Number(ci.qty ?? 1),
    };
  });
}

export default function BookTable() {
  const navigate = useNavigate();
  const dates = generateDates(2);

  const [popup, setPopup] = useState("");

  const [tableLoading, setTableLoading] = useState(false);
  const [tableTypes, setTableTypes] = useState<TableTypeDoc[]>([]);

  const [tableType, setTableType] = useState<TableType>("");
  const [selectedTable, setSelectedTable] = useState(1);

  const [selectedGuest, setSelectedGuest] = useState(2);
  const [selectedDate, setSelectedDate] = useState(dates[0].fullDate);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  const [bookedItems, setBookedItems] = useState<BookedItem[]>([]);

  const showPopupMsg = (msg: string, ms = 2500) => {
    setPopup(msg);
    setTimeout(() => setPopup(""), ms);
  };

  useEffect(() => {
    (async () => {
      try {
        const data = await apiFetch<CartPayload>("/api/cart");
        const items = extractCartItems(data);
        setBookedItems(mapCartItems(items));
      } catch (e: any) {
        if (e instanceof ApiError && e.status === 401) {
          navigate("/login", { state: { from: "/book-table" }, replace: true });
          return;
        }
        showPopupMsg(e.message || "Failed to load cart");
      }
    })();
  }, [navigate]);

  const fetchTableTypes = async () => {
    setTableLoading(true);
    try {
      const token = getToken();
      const res = await fetch(TABLE_TYPES_API, {
        method: "GET",
        credentials: "include",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      const data = await safeJson(res);
      if (!res.ok) {
        if (res.status === 401) {
          navigate("/login", { state: { from: "/book-table" }, replace: true });
          return;
        }
        throw new Error(data?.message || "Failed to load table types");
      }

      const list = extractList(data);

      // ✅ SHOW ONLY AVAILABLE TABLES TO CUSTOMER
      const visible = list.filter(
        (t) => t.status === "available" && t.showToCustomer
      );

      setTableTypes(visible);

      const stillExists = visible.some((t) => t.name === tableType);
      if (!tableType || !stillExists) {
        setTableType(visible[0]?.name || "");
        setSelectedTable(1);
      }
    } catch (e: any) {
      console.error(e);
      setTableTypes([]);
    } finally {
      setTableLoading(false);
    }
  };

  useEffect(() => {
    fetchTableTypes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedTypeDoc = useMemo(() => {
    return tableTypes.find((t) => t.name === tableType) || null;
  }, [tableTypes, tableType]);

  const totalCapacity = useMemo(() => {
    const per = Math.max(1, Number(selectedTypeDoc?.capacity || 1));
    const tables = Math.max(1, Number(selectedTable || 1));
    return per * tables;
  }, [selectedTypeDoc, selectedTable]);

  const guestOptions = useMemo(() => {
    const cap = Math.max(1, totalCapacity);
    return Array.from({ length: cap }, (_, i) => i + 1);
  }, [totalCapacity]);

  useEffect(() => {
    const cap = Math.max(1, totalCapacity);
    if (selectedGuest > cap) setSelectedGuest(cap);
    if (selectedGuest < 1) setSelectedGuest(1);
  }, [totalCapacity, selectedGuest]);

  useEffect(() => {
    if (!selectedTypeDoc) return;
    const max = Math.max(0, Number(selectedTypeDoc.quantity || 0));
    if (max === 0) setSelectedTable(1);
    else if (selectedTable > max) setSelectedTable(1);
  }, [selectedTypeDoc, selectedTable]);

  const updateQuantity = async (cartItemId: string, delta: number) => {
    const current = bookedItems.find((x) => x.cartItemId === cartItemId);
    if (!current) return;

    const nextQty = current.quantity + delta;

    try {
      if (nextQty <= 0) {
        await apiFetch(`/api/cart/item/${cartItemId}`, { method: "DELETE" });
        setBookedItems((prev) =>
          prev.filter((x) => x.cartItemId !== cartItemId)
        );
        return;
      }

      await apiFetch(`/api/cart/item/${cartItemId}`, {
        method: "PATCH",
        body: JSON.stringify({ qty: nextQty }),
      });

      setBookedItems((prev) =>
        prev.map((x) =>
          x.cartItemId === cartItemId ? { ...x, quantity: nextQty } : x
        )
      );
    } catch (e: any) {
      if (e instanceof ApiError && e.status === 401) {
        navigate("/login", { state: { from: "/book-table" }, replace: true });
        return;
      }
      showPopupMsg(e.message || "Failed to update cart");
    }
  };

  const foodTotal = bookedItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const perTablePrice = Number(selectedTypeDoc?.price || 0);
  const tableCharge = selectedTypeDoc ? selectedTable * perTablePrice : 0;
  const totalPrice = foodTotal + tableCharge;

  const getSlotStatus = (time: string) => {
    const slot = dayjs(`${selectedDate} ${time}`, "YYYY-MM-DD hh:mm A");
    const now = dayjs();
    const lastOrder = dayjs(
      `${selectedDate} ${LAST_ORDER_TIME}`,
      "YYYY-MM-DD hh:mm A"
    );

    if (selectedDate === now.format("YYYY-MM-DD") && slot.isBefore(now))
      return "closed";
    if (slot.isAfter(lastOrder)) return "closed";

    return "available";
  };

  const nextAvailableSlot = useMemo(() => {
    for (const slots of Object.values(timeSlots)) {
      for (const t of slots) {
        if (getSlotStatus(t) === "available") return t;
      }
    }
    return null;
  }, [selectedDate]);

  useEffect(() => setSelectedTime(null), [selectedDate]);
  useEffect(() => setSelectedTable(1), [tableType]);

  return (
    <>
      <Navbar />

      {popup && (
        <div className="fixed top-5 right-5 bg-green-600 text-white px-4 py-2 rounded-lg shadow-lg z-50">
          {popup}
        </div>
      )}

      <main className="min-h-screen bg-gradient-to-b from-orange-50 to-white px-3 md:px-6 lg:px-10 py-6">
        <Card className="w-full rounded-3xl border border-orange-100 shadow-xl">
          <CardContent className="p-4 md:p-7 space-y-8">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  Book Your Table
                </h2>
                <p className="text-sm text-gray-500">
                  Choose table, guests, date & time — then proceed to payment.
                </p>
              </div>

              <div className="rounded-2xl bg-white border px-4 py-2 shadow-sm">
                <p className="text-xs text-gray-500">Total</p>
                <p className="text-lg font-bold text-orange-600">
                  ₹{totalPrice}
                </p>
              </div>
            </div>

            <section className="rounded-2xl bg-white border border-gray-100 p-4 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-lg">Selected Food</h3>
                <span className="text-sm text-gray-500">₹{foodTotal}</span>
              </div>

              {bookedItems.length === 0 ? (
                <p className="text-sm text-gray-500">
                  No food added yet. Go to Dashboard and click <b>Add</b>.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {bookedItems.map((item) => (
                    <div
                      key={item.cartItemId}
                      className="flex items-center justify-between gap-2 border rounded-lg px-2.5 py-1.5"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-9 w-9 rounded-md object-cover flex-shrink-0"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src =
                              "/placeholder.png";
                          }}
                        />

                        <div className="min-w-0">
                          <p className="font-semibold text-[13px] leading-4 truncate">
                            {item.name}
                          </p>
                          <p className="text-[10.5px] text-gray-500 leading-4 truncate">
                            ₹{item.price} × {item.quantity} = ₹
                            {item.price * item.quantity}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <button
                          type="button"
                          className="h-7 w-7 rounded-full border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm leading-none"
                          onClick={() => updateQuantity(item.cartItemId, -1)}
                        >
                          −
                        </button>

                        <span className="w-4 text-center text-[13px] font-semibold">
                          {item.quantity}
                        </span>

                        <button
                          type="button"
                          className="h-7 w-7 rounded-full border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm leading-none"
                          onClick={() => updateQuantity(item.cartItemId, 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <section className="rounded-2xl bg-white border border-gray-100 p-4 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-lg">Table</h3>
                  {tableLoading && (
                    <span className="text-xs text-gray-500">Loading...</span>
                  )}
                </div>

                <select
                  className="w-full p-2 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-orange-200"
                  value={tableType}
                  onChange={(e) => setTableType(e.target.value)}
                  disabled={tableLoading || tableTypes.length === 0}
                >
                  {tableTypes.length === 0 ? (
                    <option value="">
                      {tableLoading ? "Loading..." : "No table types available"}
                    </option>
                  ) : (
                    tableTypes.map((t) => (
                      <option key={t._id} value={t.name}>
                        {t.name} ({t.quantity} available, cap {t.capacity})
                      </option>
                    ))
                  )}
                </select>

                <select
                  className="w-full p-2 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-orange-200"
                  value={selectedTable}
                  onChange={(e) => setSelectedTable(Number(e.target.value))}
                  disabled={
                    !selectedTypeDoc || Number(selectedTypeDoc.quantity || 0) < 1
                  }
                >
                  {Array.from(
                    { length: Number(selectedTypeDoc?.quantity || 0) },
                    (_, i) => i + 1
                  ).map((t) => (
                    <option key={t} value={t}>
                      {t} {t === 1 ? "Table" : "Tables"}
                    </option>
                  ))}
                </select>

                {selectedTypeDoc && perTablePrice > 0 && (
                  <p className="text-sm text-orange-600 font-medium">
                    + ₹{perTablePrice} per table
                  </p>
                )}
              </section>

              <section className="rounded-2xl bg-white border border-gray-100 p-4 shadow-sm space-y-3">
                <h3 className="font-semibold text-lg">
                  Guests{" "}
                  {selectedTypeDoc && (
                    <span className="text-sm text-gray-500 font-normal">
                      (Max {totalCapacity})
                    </span>
                  )}
                </h3>

                {selectedTypeDoc && (
                  <p className="text-xs text-gray-500 -mt-2">
                    Capacity: {selectedTypeDoc.capacity} per table ×{" "}
                    {selectedTable} = {totalCapacity}
                  </p>
                )}

                <div className="flex gap-2 overflow-x-auto pb-1">
                  {guestOptions.map((g) => {
                    const isSelected = selectedGuest === g;
                    return (
                      <Button
                        key={g}
                        onClick={() => setSelectedGuest(g)}
                        className={`min-w-[44px] h-10 rounded-full ${
                          isSelected
                            ? "bg-orange-500 text-white shadow-md"
                            : "bg-white border border-gray-200 text-gray-700"
                        }`}
                      >
                        {g}
                      </Button>
                    );
                  })}
                </div>
              </section>

              <section className="rounded-2xl bg-white border border-gray-100 p-4 shadow-sm space-y-3">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <span className="text-xl">📅</span> Select Date
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {dates.map((d) => {
                    const isSelected = selectedDate === d.fullDate;

                    const dayNum = dayjs(d.fullDate).format("DD");
                    const month = dayjs(d.fullDate).format("MMM");
                    const weekDay = dayjs(d.fullDate).format("dddd");

                    return (
                      <button
                        key={d.fullDate}
                        onClick={() => setSelectedDate(d.fullDate)}
                        className={[
                          "group w-full text-left rounded-3xl border transition-all",
                          "p-4 sm:p-5 shadow-sm hover:shadow-md",
                          "focus:outline-none focus:ring-2 focus:ring-orange-200",
                          isSelected
                            ? "bg-gradient-to-r from-orange-500 to-yellow-500 text-white border-orange-200"
                            : "bg-white text-gray-900 border-gray-200 hover:bg-orange-50/40",
                        ].join(" ")}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <div
                              className={[
                                "text-sm font-semibold",
                                isSelected ? "text-white/95" : "text-gray-900",
                              ].join(" ")}
                            >
                              {d.label}
                            </div>
                            <div
                              className={[
                                "text-xs mt-1",
                                isSelected ? "text-white/80" : "text-gray-500",
                              ].join(" ")}
                            >
                              {weekDay}
                            </div>
                          </div>

                          <div
                            className={[
                              "rounded-2xl border overflow-hidden w-20 sm:w-24",
                              "shadow-sm",
                              isSelected
                                ? "border-white/30 bg-white/15"
                                : "border-gray-200 bg-white",
                            ].join(" ")}
                          >
                            <div
                              className={[
                                "px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-center",
                                isSelected
                                  ? "bg-white/20 text-white"
                                  : "bg-orange-50 text-orange-700",
                              ].join(" ")}
                            >
                              {month}
                            </div>
                            <div className="px-3 py-3 text-center">
                              <div
                                className={[
                                  "text-2xl sm:text-3xl font-extrabold leading-none",
                                  isSelected ? "text-white" : "text-gray-900",
                                ].join(" ")}
                              >
                                {dayNum}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div
                          className={[
                            "mt-4 h-10 rounded-2xl flex items-center justify-center text-sm font-semibold",
                            isSelected
                              ? "bg-white/20 text-white"
                              : "bg-gray-50 text-gray-700 group-hover:bg-white",
                          ].join(" ")}
                        >
                          {isSelected ? "Selected" : "Tap to select"}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              <section className="rounded-2xl bg-white border border-gray-100 p-4 shadow-sm space-y-3">
                <h3 className="font-semibold text-lg">Time Slots</h3>
                <div className="space-y-4">
                  {Object.entries(timeSlots).map(([period, slots]) => (
                    <div key={period}>
                      <h4 className="capitalize font-medium text-gray-700 mb-2">
                        {period}
                      </h4>
                      <div className="flex gap-2 overflow-x-auto pb-1">
                        {slots.map((t) => {
                          const status = getSlotStatus(t);
                          const isSelected = selectedTime === t;

                          return (
                            <Button
                              key={t}
                              disabled={status === "closed"}
                              onClick={() => setSelectedTime(t)}
                              className={`min-w-[76px] h-10 rounded-full text-sm ${
                                status === "closed"
                                  ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                                  : isSelected
                                  ? "bg-orange-500 text-white shadow-md"
                                  : t === nextAvailableSlot
                                  ? "bg-yellow-200 text-gray-800"
                                  : "bg-white border border-gray-200 text-gray-700"
                              }`}
                            >
                              {status === "closed" ? "Closed" : t}
                            </Button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <Button
              className="w-full h-12 rounded-2xl bg-gradient-to-r from-orange-500 to-yellow-500 text-white font-semibold hover:from-orange-600 hover:to-yellow-600 transition-all"
              disabled={!selectedTime || !selectedTypeDoc}
              onClick={() =>
                navigate("/payment", {
                  state: {
                    guests: selectedGuest,
                    date: selectedDate,
                    time: selectedTime,
                    food: bookedItems,
                    total: totalPrice,
                    bookedTables: [
                      {
                        type: tableType,
                        quantity: selectedTable,
                        price: perTablePrice,
                        capacity: selectedTypeDoc?.capacity ?? 1,
                        totalCapacity,
                      },
                    ],
                  },
                })
              }
            >
              Proceed to Payment
            </Button>
          </CardContent>
        </Card>
      </main>

      <Footer />
    </>
  );
}