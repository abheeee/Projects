"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle } from "lucide-react";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

// Example contact image URL (replace with your own)
const contactImage = "https://images.unsplash.com/photo-1556761175-4b46a572b786?auto=format&fit=crop&w=600&q=80";

const ContactUs = () => {
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);

    setTimeout(() => {
      setIsSubmitted(false);
    }, 3000);
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      <main className="flex-grow flex items-center justify-center px-4 py-12 bg-gray-50">
        <Card className="w-full max-w-5xl shadow-xl">
          <CardHeader>
            <CardTitle className="text-center text-2xl">
              Contact Karthik Restaurant 🍽️
            </CardTitle>
            <p className="text-center text-sm text-muted-foreground">
              We’re here to help with your food & delivery issues
            </p>
          </CardHeader>

          <CardContent>
            <div className="flex flex-col md:flex-row gap-6">
              {/* Left: Contact Image */}
              <div className="md:w-1/2 flex items-center justify-center">
                <img
                  src={contactImage}
                  alt="Contact us"
                  className="rounded-lg object-cover w-full h-full max-h-96"
                />
              </div>

              {/* Right: Form */}
              <div className="md:w-1/2">
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Restaurant (Read-only) */}
                  <div className="space-y-1">
                    <Label>Restaurant</Label>
                    <div className="h-10 flex items-center rounded-md border bg-muted px-3 text-sm">
                      🍽️ Karthik Restaurant
                    </div>
                  </div>

                  {/* Issue Type */}
                  <div className="space-y-1">
                    <Label>Issue Type</Label>
                    <select
                      required
                      className="w-full h-10 rounded-md border px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      <option value="">Select issue</option>
                      <option>Late Delivery</option>
                      <option>Wrong Order</option>
                      <option>Food Quality</option>
                      <option>Payment Issue</option>
                      <option>Other</option>
                    </select>
                  </div>

                  {/* Order ID */}
                  <div className="space-y-1">
                    <Label>Order ID (optional)</Label>
                    <Input placeholder="Enter your order ID" />
                  </div>

                  {/* Message */}
                  <div className="space-y-1">
                    <Label>Message</Label>
                    <Textarea
                      placeholder="Describe your issue in detail..."
                      rows={4}
                      required
                    />
                  </div>

                  {/* Submit Button */}
                  <Button className="w-full bg-yellow-500 hover:bg-orange-500">
                    Submit Request
                  </Button>
                </form>

                {/* Success Message */}
                {isSubmitted && (
                  <div className="mt-5 flex items-center gap-2 rounded-md bg-green-50 border border-green-200 p-3 text-green-700 text-sm">
                    <CheckCircle className="h-5 w-5" />
                    Your message has been sent successfully!
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </main>

      <Footer />
    </div>
  );
};

export default ContactUs;
