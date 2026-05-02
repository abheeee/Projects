"use client";

import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  Home,
  Store,
  Users,
  Settings,
  ChevronDown,
  ChevronUp,
  X,
  CreditCard,
  MessageSquare,
  LogOut,
} from "lucide-react";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const [restaurantOpen, setRestaurantOpen] = useState(true);

  const linkBase =
    "group flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all duration-200";

  const linkActive =
    "bg-zinc-900 text-white shadow-md";

  const linkInactive =
    "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900";

  const subLinkBase =
    "block px-4 py-2.5 rounded-xl text-sm transition-all duration-200";

  const subLinkActive =
    "bg-zinc-900/10 text-zinc-900 font-semibold";

  const subLinkInactive =
    "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900";

  const sectionTitle =
    "px-2 pt-5 pb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-400";

  return (
    <>
      {/* Mobile Overlay */}
      <div
        className={`fixed inset-0 bg-black/40 backdrop-blur-[1px] z-40 md:hidden transition-all duration-300 ${
          isOpen ? "opacity-100 visible" : "opacity-0 invisible"
        }`}
        onClick={onClose}
      />

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-screen w-[270px] bg-white/95 backdrop-blur border-r border-zinc-200 shadow-xl z-50 transform transition-transform duration-300
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
        md:translate-x-0 md:static md:flex md:flex-col`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-zinc-200">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-zinc-900">
              ServeSync
            </h2>
            <p className="text-xs text-zinc-500 mt-1">Restaurant Admin Panel</p>
          </div>

          <button
            className="md:hidden p-2 rounded-lg hover:bg-zinc-100 transition"
            onClick={onClose}
          >
            <X className="w-5 h-5 text-zinc-600" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-4 py-4">
          <ul className="space-y-2">
            {/* Dashboard */}
            <li>
              <NavLink
                to="/admin/adminDashboard"
                className={({ isActive }) =>
                  `${linkBase} ${isActive ? linkActive : linkInactive}`
                }
              >
                <Home className="w-5 h-5" />
                <span>Dashboard</span>
              </NavLink>
            </li>

            {/* Restaurant Section */}
            <li className={sectionTitle}>Restaurant</li>

            <li>
              <button
                onClick={() => setRestaurantOpen(!restaurantOpen)}
                className={`${linkBase} w-full justify-between ${
                  restaurantOpen
                    ? "bg-zinc-100 text-zinc-900"
                    : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Store className="w-5 h-5" />
                  <span>Restaurant</span>
                </div>

                {restaurantOpen ? (
                  <ChevronUp className="w-4 h-4 text-zinc-500" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-zinc-500" />
                )}
              </button>

              {restaurantOpen && (
                <ul className="mt-2 ml-3 space-y-1 border-l border-zinc-200 pl-4">
                  <li>
                    <NavLink
                      to="/admin/AdminTableManage"
                      className={({ isActive }) =>
                        `${subLinkBase} ${
                          isActive ? subLinkActive : subLinkInactive
                        }`
                      }
                    >
                      Manage Tables
                    </NavLink>
                  </li>

                  <li>
                    <NavLink
                      to="/admin/admin-manage-booking"
                      className={({ isActive }) =>
                        `${subLinkBase} ${
                          isActive ? subLinkActive : subLinkInactive
                        }`
                      }
                    >
                      Reservations
                    </NavLink>
                  </li>

                  <li>
                    <NavLink
                      to="/admin/admin-manage-menu"
                      className={({ isActive }) =>
                        `${subLinkBase} ${
                          isActive ? subLinkActive : subLinkInactive
                        }`
                      }
                    >
                      Menu
                    </NavLink>
                  </li>

                  <li>
                    <NavLink
                      to="/admin/admin-manage-category"
                      className={({ isActive }) =>
                        `${subLinkBase} ${
                          isActive ? subLinkActive : subLinkInactive
                        }`
                      }
                    >
                      Categories
                    </NavLink>
                  </li>
                </ul>
              )}
            </li>

            {/* Management Section */}
            <li className={sectionTitle}>Management</li>

            <li>
              <NavLink
                to="/admin/admin-user"
                className={({ isActive }) =>
                  `${linkBase} ${isActive ? linkActive : linkInactive}`
                }
              >
                <Users className="w-5 h-5" />
                <span>Users</span>
              </NavLink>
            </li>

            <li>
              <NavLink
                to="/admin/admin-payment"
                className={({ isActive }) =>
                  `${linkBase} ${isActive ? linkActive : linkInactive}`
                }
              >
                <CreditCard className="w-5 h-5" />
                <span>Payments</span>
              </NavLink>
            </li>

            <li>
              <NavLink
                to="/admin/admin-manage-feedback"
                className={({ isActive }) =>
                  `${linkBase} ${isActive ? linkActive : linkInactive}`
                }
              >
                <MessageSquare className="w-5 h-5" />
                <span>Feedback</span>
              </NavLink>
            </li>
          </ul>
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-200 bg-zinc-50/70">
          <NavLink
            to="/admin/AdminLogin"
            className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-2xl text-sm font-medium bg-red-50 text-red-600 hover:bg-red-100 transition-all duration-200"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </NavLink>

          <p className="mt-4 text-center text-xs text-zinc-400">
            © {new Date().getFullYear()} ServeSync
          </p>
        </div>
      </aside>
    </>
  );
}