"use client";

import React, { useState } from "react";
import { Outlet, Link, useLocation } from "react-router-dom";
import Navbar from "@/components/Navbar";

const menuItems = [
  { name: "Bookings", icon: "📖", path: "bookings" },
  { name: "FeedBack", icon: "📝", path: "feedback" },
  { name: "Logout", icon: "⚙️", path: "settings" },
];

const SidebarContent = ({ onClick }: { onClick?: () => void }) => {
  const location = useLocation();

  const isActiveItem = (itemPath: string) => {
    return (
      location.pathname === `/profile/${itemPath}` ||
      (itemPath === "bookings" && location.pathname === "/profile")
    );
  };

  return (
    <ul className="space-y-3">
      {menuItems.map((item) => {
        const isActive = isActiveItem(item.path);

        return (
          <li key={item.name}>
            <Link
              to={item.path}
              onClick={onClick}
              className={`group flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 border ${
                isActive
                  ? "bg-gradient-to-r from-orange-500 to-amber-400 text-white border-orange-400 shadow-md"
                  : "bg-white text-gray-700 border-orange-100 hover:bg-orange-50 hover:border-orange-200"
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              <span className={`${isActive ? "font-semibold" : "font-medium"}`}>
                {item.name}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
};

const ProfileSidebar: React.FC = () => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-gradient-to-b from-orange-50 via-amber-50/40 to-white">
        <div className="max-w-7xl mx-auto px-6 py-10">
          <div className="rounded-3xl bg-gradient-to-r from-orange-500 via-orange-400 to-amber-400 shadow-lg px-8 py-8 text-white flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <h1 className="text-4xl font-extrabold tracking-tight">
                My Profile
              </h1>
              <p className="mt-2 text-white/90 text-base">
                Manage your bookings and account details
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                className="md:hidden border border-white/70 bg-white/10 backdrop-blur px-4 py-2 rounded-xl hover:bg-white/20 transition"
                onClick={() => setOpen(true)}
              >
                ☰
              </button>

              <Link
                to="/profilePersonal-details"
                className="bg-white text-orange-600 font-semibold px-5 py-2.5 rounded-xl shadow hover:bg-orange-50 transition inline-block text-center"
              >
                Edit Profile
              </Link>
            </div>
          </div>
        </div>

        <div className="pb-16">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex gap-6 items-stretch">
              <aside className="hidden md:block w-72">
                <div className="bg-white/95 backdrop-blur rounded-3xl shadow-md border border-orange-100 p-6 sticky top-24 self-start h-[calc(100vh-160px)] overflow-auto">
                  <div className="mb-5">
                    <h2 className="text-lg font-bold text-gray-900">
                      My Account
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                      Manage your profile and bookings
                    </p>
                  </div>

                  <SidebarContent />
                </div>
              </aside>

              <main className="flex-1">
                <div className="bg-white rounded-3xl shadow-md border border-orange-100 p-6 h-[calc(100vh-160px)] overflow-hidden">
                  <Outlet />
                </div>
              </main>
            </div>
          </div>
        </div>

        <div
          className={`fixed inset-0 z-50 md:hidden transition-opacity duration-300 ${
            open
              ? "opacity-100 pointer-events-auto"
              : "opacity-0 pointer-events-none"
          }`}
        >
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setOpen(false)}
          />

          <div
            className={`absolute left-0 top-0 h-full w-72 bg-gradient-to-b from-white to-orange-50 p-6 shadow-xl border-r border-orange-100
              transform transition-transform duration-300 ease-out
              ${open ? "translate-x-0" : "-translate-x-full"}`}
          >
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="font-bold text-lg text-gray-900">My Account</h2>
                <p className="text-sm text-gray-500">Profile menu</p>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="text-gray-600 hover:text-orange-600 text-lg"
              >
                ✕
              </button>
            </div>

            <SidebarContent onClick={() => setOpen(false)} />
          </div>
        </div>
      </div>
    </>
  );
};

export default ProfileSidebar;