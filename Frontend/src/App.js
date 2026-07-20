import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
// import ForgotPassword from "./pages/ForgotPassword";
import Wishlist from "./pages/Wishlist";
import ProductDetails from "./pages/ProductDetails";
import Navbar from "./components/Navbar";
import ChatPage from "./pages/ChatPage";
import MyProfile from "./pages/MyProfile";
import UserProfile from "./pages/UserProfile";
import ConfirmRequest from "./pages/ConfirmRequest";
import ChatBot from "./pages/ChatBot";
import Products from "./pages/Products";
import Requests from "./pages/Requests";
import AddItem from "./pages/AddItem";
import UpdateItem from "./pages/UpdateItem";
import SwapHistory from "./pages/SwapHistory";
import Notifications from "./pages/Notifications";
import ContactUs from "./pages/ContactUs";
import ManageCategories from "./pages/ManageCategories";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

function NavigationWrapper() {
  const location = useLocation();

  const authRoutes = ["/login", "/register", "/forgot-password"];

  // If the current path is in the list, return nothing. Otherwise, render the Navbar.
  if (authRoutes.includes(location.pathname)) {
    return null;
  }

  return <Navbar />;
}

function App() {
  return (
    <Router>
      {/* The wrapper handles the dynamic display logic cleanly */}
      <NavigationWrapper />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/products" element={<Products />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/products/:category" element={<Products />} />
        <Route path="/user-chat/:ownerId?" element={<ChatPage />} />
        <Route path="/my-profile" element={<MyProfile />} />
        <Route path="/user-profile/:userId" element={<UserProfile />} />
        <Route path="/confirm-request" element={<ConfirmRequest />} />
        <Route path="/requests" element={<Requests />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/add-item/:id" element={<AddItem />} />
        <Route path="/add-item" element={<AddItem />} />
        <Route path="/update-item" element={<UpdateItem />} />
        <Route path="/swap-history" element={<SwapHistory />} />
        <Route path="/ChatBot" element={<ChatBot />} />
        <Route path="/products" element={<Products />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/contact-us" element={<ContactUs />} />
        <Route path="/manage-categories" element={<ManageCategories />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

<Route path="/reset-password" element={<ResetPassword />} />
      </Routes>
    </Router>
  );
}

export default App;
