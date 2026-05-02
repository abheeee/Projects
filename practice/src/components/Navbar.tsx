"use client";

import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/components/ui/navigation-menu";
import { Menu, X, Search, User } from "lucide-react";
import restImg from "@/assets/serv.png"; // or relative path

const API_BASE = "";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const [open, setOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const checkAuth = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/auth/me`, {
        credentials: "include",
      });
      setIsLoggedIn(res.ok);
    } catch {
      setIsLoggedIn(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, [location.pathname]);

  return (
    <header className="w-full border-b bg-gradient-to-r from-orange-500 via-orange-400 to-amber-400 text-white shadow-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-6">
        {/* Logo */}
        <div
          className="flex cursor-pointer items-center gap-3"
          onClick={() => navigate("/")}
        >
          <div className="rounded-xl bg-white p-1 shadow-md">
            <img
  src={restImg}
  alt="restaurant logo"
  className="h-12 w-12 rounded-lg object-cover"
/>
          </div>

          <div className="flex flex-col leading-tight">
            <span className="text-lg font-bold tracking-wide">Serve-Sync</span>
            <span className="text-xs text-white/80">Restaurant</span>
          </div>
        </div>

        {/* Desktop Navigation */}
        <NavigationMenu className="hidden md:block">
          <NavigationMenuList className="space-x-8">
            <NavigationMenuItem>
              <NavigationMenuLink asChild>
                <NavLink
                  to="/"
                  className={({ isActive }) =>
                    `font-medium transition ${
                      isActive
                        ? "text-white underline underline-offset-8"
                        : "text-white/90 hover:text-white"
                    }`
                  }
                >
                  Home
                </NavLink>
              </NavigationMenuLink>
            </NavigationMenuItem>

            <NavigationMenuItem>
              <NavigationMenuLink asChild>
                <NavLink
                  to="/dashboard"
                  className={({ isActive }) =>
                    `font-medium transition ${
                      isActive
                        ? "text-white underline underline-offset-8"
                        : "text-white/90 hover:text-white"
                    }`
                  }
                >
                  Dashboard
                </NavLink>
              </NavigationMenuLink>
            </NavigationMenuItem>

            <NavigationMenuItem>
              <NavigationMenuLink asChild>
                <NavLink
                  to="/book-table"
                  className={({ isActive }) =>
                    `font-medium transition ${
                      isActive
                        ? "text-white underline underline-offset-8"
                        : "text-white/90 hover:text-white"
                    }`
                  }
                >
                  Book Table
                </NavLink>
              </NavigationMenuLink>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>

        {/* Desktop Right Side */}
        <div className="hidden items-center gap-4 md:flex">
          {/* Search */}
          <div className="relative">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-white/80"
            />
            <input
              type="text"
              placeholder="Search..."
              className="h-9 w-44 rounded-lg border border-white/30 bg-white/15 pl-9 pr-3 text-sm text-white placeholder:text-white/70 backdrop-blur focus:outline-none focus:ring-2 focus:ring-white/60"
            />
          </div>

          {/* Auth */}
          {isLoggedIn ? (
            <Button
              variant="ghost"
              onClick={() => navigate("/profile")}
              className="flex items-center gap-2 rounded-lg text-white hover:bg-white/20"
            >
              <User size={20} />
              Profile
            </Button>
          ) : (
            <Button
              variant="ghost"
              onClick={() => navigate("/login")}
              className="flex items-center gap-2 rounded-lg text-white hover:bg-white/20"
            >
              <User size={20} />
              Login / Register
            </Button>
          )}
        </div>

        {/* Mobile Button */}
        <button className="text-white md:hidden" onClick={() => setOpen(!open)}>
          {open ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {open && (
        <div className="space-y-4 border-t border-white/30 bg-gradient-to-b from-orange-500 to-amber-400 px-4 py-5 text-white md:hidden">
          <Link
            to="/"
            onClick={() => setOpen(false)}
            className="block font-medium hover:text-white"
          >
            Home
          </Link>

          <Link
            to="/dashboard"
            onClick={() => setOpen(false)}
            className="block font-medium hover:text-white"
          >
            Dashboard
          </Link>

          <Link
            to="/book-table"
            onClick={() => setOpen(false)}
            className="block font-medium hover:text-white"
          >
            Book Table
          </Link>

          {isLoggedIn ? (
            <Button
              className="flex w-full gap-2 bg-white text-orange-600 hover:bg-orange-100"
              onClick={() => {
                navigate("/profile");
                setOpen(false);
              }}
            >
              <User size={18} />
              Profile
            </Button>
          ) : (
            <Button
              variant="outline"
              className="flex w-full gap-2 border-white text-white hover:bg-white/20"
              onClick={() => {
                navigate("/login");
                setOpen(false);
              }}
            >
              <User size={18} />
              Login / Register
            </Button>
          )}
        </div>
      )}
    </header>
  );
}