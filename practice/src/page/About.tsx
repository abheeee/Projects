import { Link } from "react-router-dom";
//  import Header from "@/components/Header";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const About = () => {
  return (
    <>
      {/* Header */}
     
      {/* Navbar */}
      <Navbar />

      {/* About Content */}
      <div className="min-h-screen bg-gray-100 py-12 md:py-20">
        <div className="container mx-auto px-4 md:px-6 max-w-5xl text-center">

          {/* Hero Image */}
          <img
            src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5"
            alt="Karthik Restaurant"
            className="w-full h-64 md:h-80 object-cover rounded-2xl shadow-lg mb-8"
          />

          {/* Heading */}
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 md:mb-6 text-gray-900">
            About Karthik Restaurant
          </h1>

          {/* Description */}
          <p className="text-sm sm:text-base md:text-lg text-gray-700 mb-8 md:mb-12">
            Karthik Restaurant is dedicated to serving delicious, high-quality food
            made with fresh ingredients. We combine traditional flavors with modern
            service to give our customers a memorable dining experience.
          </p>

          {/* Feature Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 md:gap-8">

            <div className="bg-white rounded-xl shadow-md hover:shadow-xl transition text-left overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1544025162-d76694265947"
                alt="Authentic food"
                className="h-40 w-full object-cover"
              />
              <div className="p-6">
                <h3 className="font-semibold text-lg mb-2 text-gray-900">
                  Authentic Taste
                </h3>
                <p className="text-gray-600 text-sm md:text-base">
                  Enjoy dishes prepared with traditional recipes and rich flavors.
                </p>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-md hover:shadow-xl transition text-left overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1600891964599-f61ba0e24092"
                alt="Clean kitchen"
                className="h-40 w-full object-cover"
              />
              <div className="p-6">
                <h3 className="font-semibold text-lg mb-2 text-gray-900">
                  Quality & Hygiene
                </h3>
                <p className="text-gray-600 text-sm md:text-base">
                  Fresh ingredients and strict hygiene standards in every meal.
                </p>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-md hover:shadow-xl transition text-left overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1528605248644-14dd04022da1"
                alt="Happy customers"
                className="h-40 w-full object-cover"
              />
              <div className="p-6">
                <h3 className="font-semibold text-lg mb-2 text-gray-900">
                  Customer Satisfaction
                </h3>
                <p className="text-gray-600 text-sm md:text-base">
                  Friendly service that makes customers feel at home.
                </p>
              </div>
            </div>

          </div>

          {/* Mission Section with Delivery Image */}
          <div className="mt-12 md:mt-16 bg-white p-6 md:p-8 rounded-xl shadow-md grid md:grid-cols-2 gap-6 items-center text-left">
            
            <div>
              <h2 className="text-xl md:text-2xl font-semibold text-gray-900 mb-3">
                Our Mission
              </h2>
              <p className="text-gray-600 text-sm md:text-base">
                At Karthik Restaurant, our mission is to deliver tasty, affordable,
                and wholesome food while offering fast and reliable delivery
                services for our customers.
              </p>
            </div>

            <img
              src="https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56"
              alt="Food delivery"
              className="w-full h-48 object-cover rounded-xl"
            />

          </div>

          {/* Back to Home */}
          <Link
            to="/"
            className="inline-block mt-8 md:mt-10 text-primary font-semibold hover:underline"
          >
            ← Back to Home
          </Link>

        </div>
      </div>

      {/* Footer */}
      <Footer />
    </>
  );
};

export default About;
