"use client";

import { Link } from "react-router-dom";
import { Separator } from "@/components/ui/separator";

const Footer = () => {
  return (
    <footer className="w-full bg-black text-gray-300 border-t border-gray-800">
      <div className="container mx-auto px-6 py-6">
        
        {/* Top Section */}
        <div className="grid gap-6 md:grid-cols-4 text-sm">
          
          {/* Brand */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-1">
              Karthik Restaurant
            </h3>
            <p className="text-xs text-gray-400 leading-5">
              Smart restaurant & order management platform for seamless operations.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-semibold text-white mb-2 uppercase tracking-wide">
              Quick Links
            </h4>
            <ul className="space-y-1 text-xs">
              <li>
                <Link to="/" className="hover:text-orange-400 transition">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-orange-400 transition">
                  About
                </Link>
              </li>
              <li>
                <Link to="/book" className="hover:text-orange-400 transition">
                  Book Table
                </Link>
              </li>
              <li>
                <Link to="/delivery" className="hover:text-orange-400 transition">
                  Food Delivery
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-xs font-semibold text-white mb-2 uppercase tracking-wide">
              Support
            </h4>
            <ul className="space-y-1 text-xs">
              <li>
                <Link to="/contact-us" className="hover:text-orange-400 transition">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/page/privacy-policy" className="hover:text-orange-400 transition">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/term" className="hover:text-orange-400 transition">
                  Terms & Conditions
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-xs font-semibold text-white mb-2 uppercase tracking-wide">
              Contact
            </h4>
            <ul className="space-y-1 text-xs text-gray-400">
              <li>📍 Bangalore, India</li>
              <li>📞 +91 98765 43210</li>
              <li>✉️ support@karthikrestaurant.com</li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <Separator className="my-4 bg-gray-800" />

        {/* Bottom */}
        <div className="flex flex-col md:flex-row items-center justify-between text-xs text-gray-500 gap-2">
          <p>
            © {new Date().getFullYear()} Serve-Sync
          </p>
          <p className="text-gray-600">Built with ❤️</p>
        </div>

      </div>
    </footer>
  );
};

export default Footer;