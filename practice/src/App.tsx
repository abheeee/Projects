import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./page/Login";
import Register from "./page/Register";
import Landp from "./page/Landp";
import AboutPage from "./page/About";
import BookTable from "./page/BookTable";
import Dashboard from "./page/Dashboard";
import FoodDelivery from "./page/FoodDelivery";
import ContactUs from "./page/ContactUs";
import BookingView from "./page/BookingView";
import ProfilePersonalDetails from "./page/ProfilePersonalDetails";
import Payment from "./page/Payment";
import ProfileSidebar from "./page/ProfileSidebar";
import ProfileBooking from "./page/ProfileBooking";
import ProfileFeedback from "./page/Feedback";

import AdminLogin from "./admin/AdminLogin";
import AdminDashboard from "./admin/AdminDashboard";
import AdminPayment from "./admin/AdminPayment";
import AdminManageTO from "./admin/AdminTableManage";
import AdminManageMenu from "./admin/AdminManageMenu";
import AddFoodPage from "./admin/Addfood";
import AdminManageCategory from "./admin/AdminManageCategory";
import AdminManageBooking from "./admin/AdminmanageBooking";
import AdminUser from "./admin/AdminUser";
import AdminCancelRequests from "./admin/AdminCancelRequest";
import AdminManageFeedback from "./admin/AdminManageFeedback";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landp />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/book-table" element={<BookTable />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/fooddelivery" element={<FoodDelivery />} />
      <Route path="/contact-us" element={<ContactUs />} />
      <Route path="/booking-view" element={<BookingView />} />
      <Route path="/profilePersonal-details" element={<ProfilePersonalDetails />} />
      <Route path="/payment" element={<Payment />} />

      <Route path="/profile" element={<ProfileSidebar />}>
        <Route index element={<Navigate to="bookings" replace />} />
        <Route path="bookings" element={<ProfileBooking />} />
        <Route path="feedback" element={<ProfileFeedback />} />
      </Route>

      <Route path="/admin/adminlogin" element={<AdminLogin />} />
      <Route path="/admin/admindashboard" element={<AdminDashboard />} />
      <Route path="/admin/admin-payment" element={<AdminPayment />} />
      <Route path="/admin/admin-manage-menu" element={<AdminManageMenu />} />
      <Route path="/admin/addfood" element={<AddFoodPage />} />
      <Route path="/admin/admintablemanage" element={<AdminManageTO />} />
      <Route path="/admin/admin-manage-category" element={<AdminManageCategory />} />
      <Route path="/admin/admin-manage-booking" element={<AdminManageBooking />} />
      <Route path="/admin/admin-user" element={<AdminUser />} />
      <Route path="/admin/cancel-requests" element={<AdminCancelRequests />} />
      <Route path="/admin/admin-manage-feedback" element={<AdminManageFeedback />} />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;