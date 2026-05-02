"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

/* ================= API BASE ================= */
const API_BASE = "http://localhost:5000";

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

/* ================= TOKEN HELPERS ================= */
function getToken(): string {
  try {
    const t =
      localStorage.getItem("token") || localStorage.getItem("userToken");
    if (t) return t;
  } catch {}

  try {
    const m = document.cookie.match(/(?:^|;\s*)token=([^;]+)/);
    if (m?.[1]) return decodeURIComponent(m[1]);
  } catch {}

  return "";
}

function authHeaders(): HeadersInit {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/* ================= FETCH HELPER ================= */
async function apiFetch<T>(path: string, options: RequestInit = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      ...(options.body instanceof FormData
        ? {}
        : options.body
        ? { "Content-Type": "application/json" }
        : {}),
      ...authHeaders(),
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

  if (!res.ok) {
    throw new ApiError(
      data?.message || `Request failed (${res.status})`,
      res.status,
      data
    );
  }

  return data as T;
}

/* ================= AUTH CHECK ================= */
async function checkAuth(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/auth/me`, {
      method: "GET",
      credentials: "include",
      headers: {
        ...authHeaders(),
      },
    });

    if (!res.ok) return false;

    const data = await res.json();
    return !!data?.user;
  } catch {
    return false;
  }
}

/* ================= TYPES ================= */
type CategoryFromApi = {
  _id?: string;
  id?: string;
  name: string;
};

type Category = {
  id: string;
  name: string;
};

type FoodFromApi = {
  _id?: string;
  id?: string;
  name: string;
  description?: string;
  categoryId?: any;
  categoryName?: string;
  price: number;
  foodType?: any;
  imageUrl?: string;
  available?: boolean;
  showToCustomer?: boolean;
};

type MenuItem = {
  id: string;
  name: string;
  type: "Veg" | "Non-Veg";
  categoryName: string;
  price: number;
  image: string;
  description?: string;
};

/* ================= HELPERS ================= */
const mapCategory = (c: CategoryFromApi): Category => ({
  id: (c._id || c.id || "").toString(),
  name: c.name,
});

function extractCategoryList(payload: any): CategoryFromApi[] {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.categories)) return payload.categories;
  return [];
}

function extractFoodList(payload: any): FoodFromApi[] {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.foods)) return payload.foods;
  return [];
}

function toImageUrl(imageUrl?: string) {
  return imageUrl && imageUrl.trim().length > 0 ? imageUrl : "/placeholder.png";
}

function normalizeCategoryId(categoryId: any): string {
  if (!categoryId) return "";
  if (typeof categoryId === "string") return categoryId;
  if (typeof categoryId === "object") {
    return String(categoryId._id || categoryId.id || "");
  }
  return "";
}

function normalizeFoodType(t: any): "Veg" | "Non-Veg" {
  const s = String(t || "").toLowerCase().trim();
  const nonVeg =
    s === "non-veg" || s === "nonveg" || s === "non_veg" || s === "non veg";
  return nonVeg ? "Non-Veg" : "Veg";
}

function mapFoodToMenuItem(f: FoodFromApi, categories: Category[]): MenuItem {
  const id = (f._id || f.id || "").toString();
  const catId = normalizeCategoryId(f.categoryId);

  const categoryName =
    categories.find((c) => c.id === catId)?.name ||
    f.categoryName ||
    (typeof f.categoryId === "object" ? f.categoryId?.name : "") ||
    "Others";

  return {
    id,
    name: f.name || "",
    type: normalizeFoodType(f.foodType),
    categoryName,
    price: Number(f.price ?? 0),
    image: toImageUrl(f.imageUrl),
    description: f.description || "",
  };
}

/* ================= COMPONENT ================= */
export default function Dashboard() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState<Category[]>([]);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [filter, setFilter] = useState<string>("All");
  const [popup, setPopup] = useState("");
  const [loading, setLoading] = useState(false);
  const [addingId, setAddingId] = useState<string | null>(null);

  // null = still checking auth
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);

  const showPopup = (msg: string, ms = 2200) => {
    setPopup(msg);
    window.setTimeout(() => setPopup(""), ms);
  };

  /* ================= INITIAL AUTH CHECK ================= */
  useEffect(() => {
    const initAuth = async () => {
      const ok = await checkAuth();
      setIsLoggedIn(ok);
    };

    initAuth();
  }, []);

  /* ================= LOAD MENU ================= */
  const loadData = async () => {
    try {
      setLoading(true);

      const catPayload = await apiFetch<any>("/api/categories");
      const catList = extractCategoryList(catPayload).map(mapCategory);
      setCategories(catList);

      const foodPayload = await apiFetch<any>("/api/foods");
      const foodList = extractFoodList(foodPayload);

      const visible = foodList.filter((f) => {
        const okAvailable = f.available !== false;
        const okShow = f.showToCustomer !== false;
        return okAvailable && okShow;
      });

      setMenu(visible.map((f) => mapFoodToMenuItem(f, catList)));
    } catch (err: any) {
      showPopup(err?.message || "Failed to load menu", 2500);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  /* ================= FILTERS ================= */
  const filterButtons = useMemo(() => {
    const adminCats = categories.map((c) => c.name);
    return ["All", "Veg", "Non-Veg", ...adminCats];
  }, [categories]);

  const filteredMenu = useMemo(() => {
    if (filter === "All") return menu;

    if (filter === "Veg" || filter === "Non-Veg") {
      return menu.filter((item) => item.type === filter);
    }

    return menu.filter((item) => item.categoryName === filter);
  }, [filter, menu]);

  /* ================= ADD TO CART ================= */
  const handleAdd = async (item: MenuItem) => {
    try {
      setAddingId(item.id);

      // re-check auth before add
      const ok = await checkAuth();
      setIsLoggedIn(ok);

      if (!ok) {
        navigate("/login", { state: { from: "/dashboard" }, replace: true });
        return;
      }

      await apiFetch("/api/cart/add", {
        method: "POST",
        body: JSON.stringify({ foodId: item.id, qty: 1 }),
      });

      setIsLoggedIn(true);
      showPopup("Added to cart ✔", 1800);
    } catch (e: any) {
      if (e instanceof ApiError && e.status === 401) {
        setIsLoggedIn(false);
        navigate("/login", { state: { from: "/dashboard" }, replace: true });
        return;
      }

      showPopup(e?.message || "Failed to add", 2500);
    } finally {
      setAddingId(null);
    }
  };

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-gray-100 py-10">
        <div className="container mx-auto relative px-4">
          {popup && (
            <div className="fixed right-5 top-5 z-50 rounded bg-green-500 px-4 py-2 text-white shadow-lg">
              {popup}
            </div>
          )}

          <h1 className="mb-8 text-center text-3xl font-bold md:text-4xl">
            Our Menu
          </h1>

          <div className="mb-10 flex flex-wrap justify-center gap-3">
            {filterButtons.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
                  filter === cat
                    ? "bg-primary text-white"
                    : "border bg-white hover:bg-gray-50"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {loading ? (
            <p className="text-center text-gray-600">Loading foods...</p>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {filteredMenu.map((item) => (
                <div
                  key={item.id}
                  className="overflow-hidden rounded-xl bg-white shadow-md transition hover:shadow-xl"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-44 w-full object-cover"
                    loading="lazy"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src =
                        "/placeholder.png";
                    }}
                  />

                  <div className="p-4">
                    <h3 className="text-lg font-semibold">{item.name}</h3>

                    <p className="mt-1 text-xs text-gray-500">
                      {item.type} • {item.categoryName}
                    </p>

                    <span className="text-primary mt-3 block text-lg font-bold">
                      ₹{item.price}
                    </span>

                    <button
                      onClick={() => handleAdd(item)}
                      disabled={addingId === item.id || isLoggedIn === null}
                      className={`mt-4 w-full rounded-lg px-4 py-2 font-semibold transition ${
                        addingId === item.id
                          ? "cursor-not-allowed bg-yellow-400 text-white opacity-80"
                          : isLoggedIn === null
                          ? "cursor-not-allowed bg-gray-300 text-white"
                          : "bg-yellow-500 text-white hover:bg-orange-500"
                      }`}
                    >
                      {addingId === item.id
                        ? "Adding..."
                        : isLoggedIn === null
                        ? "Checking..."
                        : isLoggedIn
                        ? "Add"
                        : "Login to Add"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && filteredMenu.length === 0 && (
            <p className="mt-8 text-center text-gray-600">
              No items found for this filter.
            </p>
          )}
        </div>
      </div>

      <Footer />
    </>
  );
}