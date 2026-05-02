"use client";

const testimonials = [
  {
    name: "Ravi Kumar",
    role: "Restaurant Owner",
    text: "This platform completely changed how we manage orders. Smooth and fast!",
  },
  {
    name: "Anita Sharma",
    role: "Delivery Manager",
    text: "Delivery tracking is effortless now. Highly recommended.",
  },
  {
    name: "John Peter",
    role: "Cafe Owner",
    text: "The UI is clean and easy to use. My staff learned it quickly.",
  },
];

const Testimonial = () => {
  return (
    <section className="py-12 md:py-20 bg-white">
      <div className="container mx-auto px-4 md:px-6">

        {/* Section Heading */}
        <h2 className="text-2xl sm:text-3xl font-bold text-center text-gray-900 mb-8 md:mb-12">
          What Our Clients Say
        </h2>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 md:gap-8">
          {testimonials.map((item, i) => (
            <div
              key={i}
              className="bg-gray-50 p-6 rounded-xl shadow-md hover:shadow-xl transition-shadow duration-300 text-center sm:text-left"
            >
              <p className="text-gray-700 text-sm md:text-base mb-4">
                “{item.text}”
              </p>

              <h4 className="font-semibold text-gray-900">{item.name}</h4>

              <span className="text-xs md:text-sm text-gray-500">
                {item.role}
              </span>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default Testimonial;
