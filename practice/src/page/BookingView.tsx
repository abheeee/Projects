"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock } from "lucide-react";

// Sample booking data
const initialBookings = [
  {
    bookingId: "BKG1001",
    table: "Table for 2",
    date: "2026-01-25",
    time: "7:30 PM",
    status: "Confirmed",
    foods: ["Paneer Butter Masala", "Garlic Naan", "Veg Biryani"],
    isPaid: true,
  },
  {
    bookingId: "BKG1002",
    table: "Table for 4",
    date: "2026-01-24",
    time: "6:45 PM",
    status: "Pending",
    foods: ["Chicken Curry", "Rice", "Roti"],
    isPaid: false,
  },
  {
    bookingId: "BKG1003",
    table: "Table for 1",
    date: "2026-01-23",
    time: "8:00 PM",
    status: "Cancelled",
    foods: ["Margherita Pizza", "Coke"],
    isPaid: false,
  },
];

// Status color helper
const statusColor = (status: string) => {
  switch (status) {
    case "Confirmed":
      return "bg-green-100 text-green-800";
    case "Pending":
      return "bg-yellow-100 text-yellow-800";
    case "Cancelled":
      return "bg-red-100 text-red-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};

// Payment color helper
const paymentColor = (isPaid: boolean) =>
  isPaid ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800";

const Bookings = () => {
  const [bookings, setBookings] = useState(initialBookings);

  // Cancel booking handler
  const handleCancel = (bookingId: string) => {
    setBookings((prev) =>
      prev.map((booking) =>
        booking.bookingId === bookingId
          ? { ...booking, status: "Cancelled" }
          : booking
      )
    );
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <Navbar />

      <main className="flex-grow py-12 px-4">
        <div className="max-w-4xl mx-auto space-y-6">
          <h1 className="text-3xl font-bold mb-6 text-center text-gray-800">
            Your Table Bookings
          </h1>

          {bookings.length === 0 ? (
            <div className="text-center text-gray-500">
              You ha
            </div>
          ) : (
            <div className="space-y-6">
              {bookings.map((booking) => (
                <Card
                  key={booking.bookingId}
                  className="shadow-lg hover:shadow-2xl transition-shadow rounded-2xl border border-gray-200 overflow-hidden"
                >
                  {/* Header */}
                  <CardHeader className="bg-gray-50 px-6 py-4 flex justify-between items-center border-b">
                    <h2 className="text-lg font-semibold text-gray-800">
                      {booking.table}
                    </h2>
                    <span
                      className={`px-4 py-1 rounded-full text-sm font-medium ${statusColor(
                        booking.status
                      )}`}
                    >
                      {booking.status}
                    </span>
                  </CardHeader>

                  {/* Content */}
                  <CardContent className="px-6 py-4 space-y-4">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Clock className="h-5 w-5 text-gray-400" />
                      <span className="font-medium">
                        {booking.date} · {booking.time}
                      </span>
                    </div>

                    <p>
                      <span className="font-semibold">Booking ID:</span>{" "}
                      {booking.bookingId}
                    </p>

                    {booking.foods.length > 0 && (
                      <div>
                        <span className="font-semibold">Ordered Food:</span>
                        <ul className="list-disc ml-5 mt-2 space-y-1">
                          {booking.foods.map((food, index) => (
                            <li key={index}>{food}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div>
                      <span className="font-semibold">Payment Status:</span>{" "}
                      <span
                        className={`px-2 py-1 rounded-full text-sm font-medium ${paymentColor(
                          booking.isPaid
                        )}`}
                      >
                        {booking.isPaid ? "Paid" : "Pending"}
                      </span>
                    </div>

                    {/* ❌ Cancel Button */}
                    {booking.status !== "Cancelled" && (
                      <div className="pt-4">
                        <Button
                          variant="destructive"
                          className="w-full sm:w-auto"
                          onClick={() => handleCancel(booking.bookingId)}
                        >
                          Cancel Booking
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Bookings;
