import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

/* ---------------- TYPES ---------------- */
type OrderItem = {
  id: number;
  name: string;
  price: number;
  quantity: number;
  image: string;
};

type Order = {
  orderId: string;
  items: OrderItem[];
  totalAmount: number;
  status: "Preparing" | "Out for Delivery" | "Delivered";
};

/* ---------------- COMPONENT ---------------- */
const FoodDelivery = () => {
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    // Load orders from localStorage
    const storedOrders = JSON.parse(
      localStorage.getItem("foodOrders") || "[]"
    );
    setOrders(storedOrders);
  }, []);

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-gray-100 py-10">
        <div className="container mx-auto px-4 max-w-4xl">
          <h1 className="text-3xl font-bold text-center mb-8">
            🚚 Food Delivery Status
          </h1>

          {orders.length === 0 && (
            <p className="text-center text-gray-500">
              No food orders yet.
            </p>
          )}

          <div className="space-y-6">
            {orders.map((order) => (
              <div
                key={order.orderId}
                className="bg-white rounded-xl shadow-md p-6"
              >
                {/* Order Header */}
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-semibold">
                    Order ID: {order.orderId}
                  </h2>
                  <span
                    className={`px-4 py-1 rounded-full text-sm font-semibold ${
                      order.status === "Preparing"
                        ? "bg-yellow-100 text-yellow-700"
                        : order.status === "Out for Delivery"
                        ? "bg-blue-100 text-blue-700"
                        : "bg-green-100 text-green-700"
                    }`}
                  >
                    {order.status}
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="flex items-center gap-2 mb-6">
                  <div className={`h-2 flex-1 rounded ${order.status !== "Preparing" ? "bg-green-500" : "bg-yellow-500"}`} />
                  <div className={`h-2 flex-1 rounded ${order.status === "Delivered" ? "bg-green-500" : "bg-gray-300"}`} />
                </div>

                {/* Ordered Items */}
                <div className="space-y-3">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-4 border rounded-lg p-3"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-16 w-16 object-cover rounded"
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold">{item.name}</h3>
                        <p className="text-sm text-gray-500">
                          ₹{item.price} × {item.quantity}
                        </p>
                      </div>
                      <p className="font-bold">
                        ₹{item.price * item.quantity}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Total */}
                <div className="text-right mt-4 font-bold text-lg">
                  Total: ₹{order.totalAmount}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default FoodDelivery;
