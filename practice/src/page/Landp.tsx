import { useEffect, useMemo, useState } from "react";
import Carousel from "@/components/Carousel";
import { Link } from "react-router-dom";
import {
  Star,
  Quote,
  UtensilsCrossed,
  Users,
  Clock3,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  CalendarCheck2,
} from "lucide-react";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

type PublishedFeedback = {
  _id: string;
  rating: number;
  message: string;
  isPublished: boolean;
  createdAt: string;
  user?: {
    name?: string;
    email?: string;
  };
};

const galleryImages = [
  {
    id: 1,
    src: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
    title: "Elegant Dining Space",
    desc: "A refined ambience designed for elevated dining and memorable evenings.",
  },
  {
    id: 2,
    src: "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1200&q=80",
    title: "Comfortable Table Setup",
    desc: "Warm lighting, curated seating, and an inviting atmosphere for every guest.",
  },
  {
    id: 3,
    src: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1200&q=80",
    title: "Perfect Family Seating",
    desc: "Spacious, stylish, and ideal for celebrations, families, and group dining.",
  },
];

const defaultAvatars = [
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80",
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=300&q=80",
  "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=300&q=80",
];

const Landp = () => {
  const [publishedFeedbacks, setPublishedFeedbacks] = useState<PublishedFeedback[]>([]);
  const [loadingFeedback, setLoadingFeedback] = useState(true);

  const fetchPublishedFeedback = async () => {
    try {
      setLoadingFeedback(true);

      const response = await fetch(`${API_BASE}/api/feedback`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch feedback");
      }

      setPublishedFeedbacks(data.feedbacks || []);
    } catch (error) {
      console.error("Failed to fetch published feedback:", error);
      setPublishedFeedbacks([]);
    } finally {
      setLoadingFeedback(false);
    }
  };

  useEffect(() => {
    fetchPublishedFeedback();
  }, []);

  const averageRating = useMemo(() => {
    if (!publishedFeedbacks.length) return "0.0";
    const total = publishedFeedbacks.reduce((sum, item) => sum + item.rating, 0);
    return (total / publishedFeedbacks.length).toFixed(1);
  }, [publishedFeedbacks]);

  const ratingBreakdown = useMemo(() => {
    const total = publishedFeedbacks.length || 1;

    const five = publishedFeedbacks.filter((f) => f.rating === 5).length;
    const four = publishedFeedbacks.filter((f) => f.rating === 4).length;
    const three = publishedFeedbacks.filter((f) => f.rating === 3).length;
    const two = publishedFeedbacks.filter((f) => f.rating === 2).length;
    const one = publishedFeedbacks.filter((f) => f.rating === 1).length;

    return [
      { label: "5 Stars", value: Math.round((five / total) * 100) },
      { label: "4 Stars", value: Math.round((four / total) * 100) },
      { label: "3 Stars", value: Math.round((three / total) * 100) },
      { label: "2 Stars", value: Math.round((two / total) * 100) },
      { label: "1 Star", value: Math.round((one / total) * 100) },
    ];
  }, [publishedFeedbacks]);

  return (
    <div className="w-full overflow-x-hidden bg-white text-slate-900">
      <Navbar />

      <main>
        {/* Hero / Carousel */}
        <section className="relative bg-gradient-to-b from-orange-50 via-white to-white">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(251,146,60,0.14),transparent_30%),radial-gradient(circle_at_left,rgba(249,115,22,0.10),transparent_25%)]" />
          <div className="relative container mx-auto px-4 pb-8 pt-6 md:px-6 md:pb-14">
            <div className="overflow-hidden rounded-[2rem] border border-orange-100 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
              <Carousel />
            </div>

            <div className="mx-auto -mt-8 grid max-w-5xl gap-4 px-2 md:grid-cols-3">
              <div className="rounded-2xl border border-white/70 bg-white/90 p-5 shadow-lg backdrop-blur">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
                  <CalendarCheck2 className="h-6 w-6" />
                </div>
                <h3 className="text-base font-semibold">Fast Table Booking</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Reserve tables in seconds with a smooth and modern booking experience.
                </p>
              </div>

              <div className="rounded-2xl border border-white/70 bg-white/90 p-5 shadow-lg backdrop-blur">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
                  <UtensilsCrossed className="h-6 w-6" />
                </div>
                <h3 className="text-base font-semibold">Smart Order Handling</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Manage menus, orders, and delivery flow from one clean dashboard.
                </p>
              </div>

              <div className="rounded-2xl border border-white/70 bg-white/90 p-5 shadow-lg backdrop-blur">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <h3 className="text-base font-semibold">Reliable Customer Experience</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Designed for premium service, trust, and seamless restaurant operations.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* About Section */}
        <section className="py-16 md:py-24">
          <div className="container mx-auto max-w-6xl px-4 md:px-6">
            <div className="grid items-center gap-10 lg:grid-cols-2">
              <div>
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-4 py-2 text-sm font-medium text-orange-700">
                  <Sparkles className="h-4 w-4" />
                  Premium restaurant experience
                </div>

                <h2 className="max-w-xl text-3xl font-bold leading-tight text-slate-900 sm:text-4xl md:text-5xl">
                  About Our Platform
                </h2>

                <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600">
                  A modern restaurant solution built to simplify reservations, order
                  management, deliveries, and customer experiences — all in one powerful,
                  elegant platform.
                </p>

                <div className="mt-8 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                    <h3 className="font-semibold text-slate-900">All-in-one management</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      Centralize daily restaurant operations with a polished workflow.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                    <h3 className="font-semibold text-slate-900">Elegant customer journey</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      From booking to feedback, every touchpoint feels more premium.
                    </p>
                  </div>
                </div>

                <div className="mt-8">
                  <Link
                    to="/about"
                    className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                  >
                    Read More
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              <div className="relative">
                <div className="absolute -left-6 -top-6 h-24 w-24 rounded-full bg-orange-100 blur-2xl" />
                <div className="absolute -bottom-8 right-0 h-28 w-28 rounded-full bg-amber-100 blur-2xl" />

                <div className="relative grid gap-5 sm:grid-cols-2">
                  <div className="overflow-hidden rounded-[1.75rem] shadow-xl sm:mt-10">
                    <img
                      src={galleryImages[0].src}
                      alt={galleryImages[0].title}
                      className="h-full min-h-[260px] w-full object-cover"
                    />
                  </div>

                  <div className="space-y-5">
                    <div className="overflow-hidden rounded-[1.75rem] shadow-xl">
                      <img
                        src={galleryImages[1].src}
                        alt={galleryImages[1].title}
                        className="h-[180px] w-full object-cover"
                      />
                    </div>

                    <div className="rounded-[1.75rem] bg-gradient-to-br from-slate-900 to-slate-800 p-6 text-white shadow-xl">
                      <p className="text-sm uppercase tracking-[0.25em] text-orange-300">
                        Why choose us
                      </p>
                      <h3 className="mt-3 text-2xl font-bold leading-snug">
                        Smart dining with luxury-inspired presentation
                      </h3>
                      <p className="mt-3 text-sm leading-7 text-slate-300">
                        Clean experience, intuitive flow, and better visual storytelling for
                        your restaurant brand.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Gallery / Features */}
        <section className="bg-gradient-to-b from-orange-50 via-white to-white py-16 md:py-24">
          <div className="container mx-auto px-4 md:px-6">
            <div className="mx-auto mb-14 max-w-3xl text-center">
              <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-orange-500">
                Premium Atmosphere
              </p>
              <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">
                Experience Beautiful Dining Spaces
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-base leading-8 text-slate-600">
                Showcase your restaurant with rich visuals, inviting layouts, and a design
                language that feels premium from the first glance.
              </p>
            </div>

            <div className="grid gap-7 lg:grid-cols-3">
              {galleryImages.map((item) => (
                <div
                  key={item.id}
                  className="group overflow-hidden rounded-[1.75rem] border border-orange-100 bg-white shadow-[0_18px_40px_rgba(15,23,42,0.07)] transition duration-300 hover:-translate-y-2 hover:shadow-[0_24px_60px_rgba(15,23,42,0.12)]"
                >
                  <div className="overflow-hidden">
                    <img
                      src={item.src}
                      alt={item.title}
                      className="h-80 w-full object-cover transition duration-700 group-hover:scale-110"
                    />
                  </div>

                  <div className="p-6">
                    <h3 className="text-xl font-semibold text-slate-900">{item.title}</h3>
                    <p className="mt-3 text-sm leading-7 text-slate-600">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-14 grid gap-5 md:grid-cols-3">
              <div className="rounded-[1.5rem] border border-slate-200 bg-white p-7 shadow-sm transition hover:shadow-lg">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
                  <UtensilsCrossed className="h-7 w-7" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900">Premium Dining</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  Elegant setups and refined visual presentation that instantly elevate the
                  feel of your restaurant.
                </p>
              </div>

              <div className="rounded-[1.5rem] border border-slate-200 bg-white p-7 shadow-sm transition hover:shadow-lg">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
                  <Users className="h-7 w-7" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900">Perfect for Groups</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  Designed to communicate comfort and flexibility for couples, families,
                  and larger gatherings.
                </p>
              </div>

              <div className="rounded-[1.5rem] border border-slate-200 bg-white p-7 shadow-sm transition hover:shadow-lg">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
                  <Clock3 className="h-7 w-7" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900">Quick Reservations</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  A smoother booking journey helps your customers reserve faster and with
                  more confidence.
                </p>
              </div>
            </div>
          </div>
        </section>

       {/* Compact Ratings Section */}
<section className="bg-gradient-to-r from-orange-50 via-white to-orange-50 py-10 md:py-14">
  <div className="container mx-auto max-w-5xl px-4 md:px-6">
    
    <div className="rounded-2xl border border-orange-100 bg-white p-6 shadow-md md:p-8">
      
      <div className="grid items-center gap-6 md:grid-cols-2">
        
        {/* LEFT SIDE */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-orange-500">
            Customer Ratings
          </p>

          <h3 className="mt-2 text-3xl font-bold text-slate-900 md:text-4xl">
            {publishedFeedbacks.length ? `${averageRating}/5` : "0.0/5"}
          </h3>

          {/* Stars */}
          <div className="mt-2 flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`h-5 w-5 ${
                  star <= Math.round(Number(averageRating))
                    ? "fill-yellow-400 text-yellow-400"
                    : "text-gray-300"
                }`}
              />
            ))}
          </div>

          <p className="mt-2 text-sm text-slate-500">
            Based on {publishedFeedbacks.length} review
            {publishedFeedbacks.length !== 1 ? "s" : ""}
          </p>
        </div>

        {/* RIGHT SIDE */}
        <div className="space-y-3">
          {ratingBreakdown.map((item, index) => (
            <div key={index}>
              <div className="mb-1 flex justify-between text-xs text-slate-600">
                <span>{item.label}</span>
                <span>{item.value}%</span>
              </div>

              <div className="h-2 rounded-full bg-gray-200">
                <div
                  className="h-2 rounded-full bg-gradient-to-r from-orange-400 to-yellow-400"
                  style={{ width: `${item.value}%` }}
                />
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  </div>
</section>

       {/* What Our Clients Say - WHITE PREMIUM */}
<section className="bg-white py-16 md:py-24">
  <div className="container mx-auto px-4 md:px-6">
    
    {/* Heading */}
    <div className="mx-auto mb-12 max-w-3xl text-center">
      <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl md:text-5xl">
        What Our Clients Say
      </h2>
      <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600">
        Real feedback from our customers with a clean and modern experience.
      </p>
    </div>

    {/* Cards */}
    {loadingFeedback ? (
      <div className="text-center text-slate-500">Loading reviews...</div>
    ) : publishedFeedbacks.length > 0 ? (
      <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-3">
        {publishedFeedbacks.slice(0, 6).map((item, index) => (
          
          <div
            key={item._id}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-md transition hover:-translate-y-1 hover:shadow-xl"
          >
            
            {/* Top */}
            <div className="mb-4 flex items-start justify-between">
              <Quote className="h-7 w-7 text-orange-500" />

              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`h-4 w-4 ${
                      star <= item.rating
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-300"
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Message */}
            <p className="mb-6 text-sm leading-7 text-slate-600">
              {item.message}
            </p>

            {/* Bottom */}
            <div className="flex items-center gap-3 border-t pt-4">
              <img
                src={defaultAvatars[index % defaultAvatars.length]}
                alt={item.user?.name || "Customer"}
                className="h-10 w-10 rounded-full object-cover"
              />
              <div>
                <h4 className="font-semibold text-slate-900">
                  {item.user?.name || "Customer"}
                </h4>
                <p className="text-xs text-slate-500">
                  {new Date(item.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>

          </div>
        ))}
      </div>
    ) : (
      <div className="text-center text-slate-500">
        No reviews available yet.
      </div>
    )}
  </div>
</section>
      </main>

      <Footer />
    </div>
  );
};

export default Landp;