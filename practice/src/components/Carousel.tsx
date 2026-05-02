import { Link } from "react-router-dom";
import { useEffect, useState } from "react";

const images = [
  "https://images.unsplash.com/photo-1552566626-52f8b828add9",
  "https://images.unsplash.com/photo-1600891964599-f61ba0e24092",
  "https://images.unsplash.com/photo-1414235077428-338989a2e8c0",
];

const Carousel = () => {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % images.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="py-10 bg-background">
      <div className="container mx-auto px-4">
        <div className="relative h-[45vh] md:h-[60vh] overflow-hidden rounded-2xl shadow-lg">

          {/* Images */}
          {images.map((img, index) => (
            <img
              key={index}
              src={img}
              alt="Restaurant"
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
                index === current ? "opacity-100" : "opacity-0"
              }`}
            />
          ))}

          {/* Overlay */}
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-center px-4">
            <div className="text-white max-w-3xl">
              <h1 className="text-2xl sm:text-3xl md:text-6xl font-bold mb-4">
                Serve-Sync Restaurant & Order Management
              </h1>

              <p className="text-sm sm:text-base md:text-lg mb-6 text-gray-200">
                Manage orders, menus, and customers seamlessly from
                one powerful platform.
              </p>

              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Link
                  to="/about"
                  className="bg-white text-black px-6 py-3 rounded-md font-semibold hover:bg-gray-200 transition"
                >
                  Learn More
                </Link>

                <Link
                  to="/login"
                  className="border border-white px-6 py-3 rounded-md font-semibold hover:bg-white hover:text-black transition"
                >
                  Get Started
                </Link>
              </div>
            </div>
          </div>

          {/* Dots */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
            {images.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrent(index)}
                className={`h-2 w-2 rounded-full ${
                  index === current ? "bg-white" : "bg-white/50"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Carousel;
