"use client";

import React, { useEffect, useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { CheckCircle, Loader2 } from "lucide-react";
import { API } from "../services/api";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    phone: "",
    password: "",
    otp: "",
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    setOtpSent(false);
    setFormData((prev) => ({ ...prev, otp: "" }));
  }, [formData.phone]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    if (name === "phone") {
      const digits = value.replace(/\D/g, "").slice(0, 10);
      setFormData((prev) => ({ ...prev, phone: digits }));
      return;
    }

    if (name === "otp") {
      const digits = value.replace(/\D/g, "").slice(0, 6);
      setFormData((prev) => ({ ...prev, otp: digits }));
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const sendOtp = async () => {
    if (!/^\d{10}$/.test(formData.phone)) {
      alert("Phone number must be exactly 10 digits");
      return;
    }

    setIsSendingOtp(true);

    try {
      const res = await API.post("/auth/send-otp", {
        phone: formData.phone,
      });

      console.log("send-otp response:", res.data);
      setOtpSent(true);
      alert("OTP sent successfully");
    } catch (error: any) {
      const msg =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to send OTP";

      console.error("SEND OTP ERROR:", error?.response?.data || error);
      alert(msg);
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!/^\d{10}$/.test(formData.phone)) {
      alert("Phone number must be exactly 10 digits");
      return;
    }

    if (!formData.password.trim()) {
      alert("Password is required");
      return;
    }

    if (!otpSent) {
      alert("Please click Send OTP first");
      return;
    }

    if (!/^\d{4,6}$/.test(formData.otp)) {
      alert("Enter a valid OTP");
      return;
    }

    setIsLoading(true);

    try {
      const res = await API.post("/auth/login", {
        phone: formData.phone,
        password: formData.password,
        otp: formData.otp,
      });

      console.log("login response:", res.data);

      if (res.data?.token) {
        // important for dashboard authHeaders()
        localStorage.setItem("token", res.data.token);

        // optional: keep old key if used somewhere else
        localStorage.setItem("userToken", res.data.token);
      }

      if (res.data?.user) {
        localStorage.setItem("userData", JSON.stringify(res.data.user));
      }

      setShowPopup(true);

      const redirectTo =
        typeof (location.state as any)?.from === "string"
          ? (location.state as any).from
          : "/dashboard";

      setTimeout(() => {
        setShowPopup(false);
        navigate(redirectTo, { replace: true });
      }, 1200);
    } catch (error: any) {
      const msg =
        error?.response?.data?.message ||
        error?.message ||
        "Login failed";

      console.error("LOGIN ERROR:", error?.response?.data || error);
      alert(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const phoneValid = /^\d{10}$/.test(formData.phone);
  const otpValid = /^\d{4,6}$/.test(formData.otp);

  return (
    <>
      <div
        className="relative flex min-h-screen items-center justify-center bg-cover bg-center px-4"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1600&q=80')",
        }}
      >
        <div className="absolute inset-0 bg-black/60" />

        <div className="relative z-10 w-full max-w-sm">
          <h1 className="text-center text-3xl font-bold text-white">
            Welcome to
          </h1>
          <h2 className="mb-8 text-center text-4xl font-extrabold text-orange-400">
            Karthik Restaurant 🍽️
          </h2>

          <Card className="bg-white/95 shadow-2xl backdrop-blur">
            <CardHeader>
              <CardTitle className="text-center text-2xl">
                Login Here...
              </CardTitle>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label>Phone Number</Label>
                  <Input
                    name="phone"
                    type="tel"
                    placeholder="Enter 10 digit phone number"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    disabled={isLoading || isSendingOtp || otpSent}
                    maxLength={10}
                  />
                  {otpSent && (
                    <p className="mt-1 text-xs text-green-700">
                      OTP sent. If phone number is wrong, clear and re-enter it.
                    </p>
                  )}
                </div>

                <div>
                  <Label>Password</Label>
                  <Input
                    name="password"
                    type="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    disabled={isLoading}
                  />
                </div>

                <Button
                  type="button"
                  onClick={sendOtp}
                  disabled={isLoading || isSendingOtp || !phoneValid}
                  className="flex w-full items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700"
                >
                  {isSendingOtp ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Sending OTP...
                    </>
                  ) : otpSent ? (
                    "Resend OTP"
                  ) : (
                    "Send OTP"
                  )}
                </Button>

                <div>
                  <Label>OTP</Label>
                  <Input
                    name="otp"
                    type="text"
                    placeholder="Enter OTP"
                    value={formData.otp}
                    onChange={handleChange}
                    required
                    disabled={isLoading}
                    maxLength={6}
                  />
                </div>

                <div className="flex items-center gap-2 text-sm">
                  <Checkbox id="remember" disabled={isLoading} />
                  <label htmlFor="remember">Remember me</label>
                </div>

                <Button
                  type="submit"
                  disabled={isLoading || !phoneValid || !otpValid || !otpSent}
                  className="flex w-full items-center justify-center gap-2 bg-yellow-500 hover:bg-orange-500"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    "Login"
                  )}
                </Button>

                <p className="text-center text-sm">
                  New user?{" "}
                  <Link to="/register" className="text-blue-500 hover:underline">
                    Register
                  </Link>
                </p>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>

      {showPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="rounded-2xl bg-white px-8 py-6 text-center shadow-xl">
            <CheckCircle className="mx-auto mb-3 h-14 w-14 text-green-500" />
            <h2 className="text-xl font-semibold">Login Successful 🎉</h2>
            <p className="mt-1 text-sm text-gray-500">Redirecting...</p>
          </div>
        </div>
      )}
    </>
  );
};

export default Login;