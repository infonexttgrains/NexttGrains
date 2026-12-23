import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useState } from "react";
import Navbar from "./components/Navbar/Navbar";
import Footer from "./components/Footer/Footer";
import AuthModal from "./components/AuthModal/AuthModal";
import { useCart } from "./context/CartContext";

import Home from "./pages/Home/Home";
import Shop from "./pages/Shop/Shop";
import Categories from "./pages/Categories/Categories";
import ProductDetails from "./pages/Shop/ProductDetails";
import OurStoryPage from "./pages/OurStory/OurStoryPage";
import OffersPage from "./pages/Offers/OfferPage";
import Cart from "./pages/Shop/Cart";
import Address from "./pages/Shop/Address";
import Journal from "./pages/Journal/Journal";
import BlogDetails from "./pages/Journal/BlogDetails";
import Contact from "./pages/Contact/Contact";

//Account
import Account from "./pages/Account/Account";
import Orders from "./pages/Account/Orders";
import OrderDetails from "./pages/Account/OrderDetails";
import Wishlist from "./pages/Account/Wishlist";
import SavedAddresses from "./pages/Account/SavedAddresses";

import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";
import AuthCallback from "./pages/Auth/AuthCallback";
import ResetPassword from "./pages/Auth/ResetPassword";
import Payment from "./pages/Shop/Payment";

/* ================= INTEGRATED ADMIN & VENDOR PANELS ================= */
import "@panels/App.css";
import AdminLogin from "@panels/components/Admin/AdminLogin";
import AdminProtectedRoute from "@panels/components/Admin/AdminProtectedRoute";
import AdminSidebar from "@panels/components/Admin/AdminSidebar";
import AdminNavbar from "@panels/components/Admin/AdminNavbar";
import Customers from "@panels/pages/Admin/Customer";
import OrderManagement from "@panels/pages/Admin/OrderManagement";
import CouponManagement from "@panels/pages/Admin/CouponManagement";
import BlogsManagement from "@panels/pages/Admin/BlogsManagement";
import FinanceManagement from "@panels/pages/Admin/FinanceManagement";
import Report from "@panels/pages/Admin/Report";
import ProductManagement from "@panels/pages/Admin/ProductManagement";
import VendorManagement from "@panels/pages/Admin/VendorManagement";
import AdminDashboard from "@panels/pages/Admin/AdminDashboard";
import AdminNotifications from "@panels/pages/Admin/AdminNotifications";
import AdminSettings from "@panels/pages/Admin/AdminSettings";

import VendorSidebar from "@panels/components/Vendor/VendorSidebar";
import VendorProtectedRoute from "@panels/components/Vendor/VendorProtectedRoute";
import VendorLogin from "@panels/components/Vendor/VendorLogin";
import VendorSignup from "@panels/components/Vendor/VendorSignup";
import VendorDashboard from "@panels/pages/Vendor/VendorDashboard";
import Products from "@panels/pages/Vendor/Products";
import AddProducts from "@panels/pages/Vendor/AddProducts";
import ProfileManagement from "@panels/pages/Vendor/ProfileManagement";
import Order from "@panels/pages/Vendor/Order";
import VendorReport from "@panels/pages/Vendor/Report";
import VendorPayouts from "@panels/pages/Vendor/VendorPayouts";
import VendorNotifications from "@panels/pages/Vendor/VendorNotifications";
import VendorSupport from "@panels/pages/Vendor/VendorSupport";

function App() {
const { cartOpen, closeCart} = useCart();   
const [addressOpen, setAddressOpen] = useState(false);

const openAddress = () => {
    closeCart();
    setAddressOpen(true);
};

const closeAddress = () => {
    setAddressOpen(false);
};
           
  return (

    <BrowserRouter>
<AuthModal />
<Cart
    open={cartOpen}
    onClose={closeCart}
    onCheckout={openAddress}
/>
<Address
    open={addressOpen}
    onClose={closeAddress}
/>

      <Routes>

        {/* AUTH */}

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        <Route
          path="/auth/callback"
          element={<AuthCallback />}
        />

        <Route
          path="/reset-password"
          element={<ResetPassword />}
        />

        {/* WEBSITE */}

        <Route
          path="/"
          element={
            <>
              <Navbar />
              <Home />
              <Footer />
            </>
          }
        />

        <Route
          path="/shop"
          element={
            <>
              <Navbar />
              <Shop />
              <Footer />
            </>
          }
        />

        <Route
          path="/categories"
          element={
            <>
              <Navbar />
              <Categories />
              <Footer />
            </>
          }
        />
        <Route

path="/product/:id"

element={<ProductDetails/>}

/>
        <Route
          path="/our-story"
          element={
            <>
              <Navbar />
              <OurStoryPage />
              <Footer />
            </>
          }
        />
<Route
  path="/journal"
  element={
    <>
      <Navbar />
      <Journal />
      <Footer />
    </>
  }
/>

<Route
  path="/journal/:slug"
  element={
    <>
      <Navbar />
      <BlogDetails />
      <Footer />
    </>
  }
/>

        <Route
          path="/offers"
          element={
            <>
              <Navbar />
              <OffersPage />
              <Footer />
            </>
          }
        />

        <Route
          path="/coupons"
          element={
            <>
              <Navbar />
              <OffersPage />
              <Footer />
            </>
          }
        />

        <Route
          path="/notifications"
          element={<Navigate to="/account" replace />}
        />

        <Route
          path="/products"
          element={<Navigate to="/shop" replace />}
        />

        <Route
          path="/cart"
          element={<Navigate to="/shop" replace />}
        />
<Route
  path="/contact"
  element={
    <>
      <Navbar />
      <Contact />
      <Footer />
    </>
  }
/>

<Route
    path="/payment/:status"
    element={<Payment />}
/>

<Route
  path="/account"
  element={
    <>
      <Navbar />
      <Account />
      <Footer />
    </>
  }
/>
<Route
  path="/orders"
  element={
    <>
      <Navbar />
      <Orders />
      <Footer />
    </>
  }
/>

<Route
    path="/orders/:orderId"
    element={<OrderDetails />}
/>
<Route

path="/wishlist"

element={
<>
<Navbar/>
<Wishlist/>
<Footer />
</>
}

/>
<Route
  path="/addresses"
  element={<SavedAddresses />}
/>

{/* ================= ADMIN PANEL ================= */}
<Route path="/admin/login" element={<AdminLogin />} />
<Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
<Route
  path="/admin/dashboard"
  element={
    <AdminProtectedRoute>
      <div className="ngAdminLayout"><AdminSidebar /><div className="ngAdminRight"><AdminNavbar /><div className="ngAdminMainContent"><AdminDashboard /></div></div></div>
    </AdminProtectedRoute>
  }
/>
<Route
  path="/admin/customers"
  element={
    <AdminProtectedRoute>
      <div className="ngAdminLayout"><AdminSidebar /><div className="ngAdminRight"><AdminNavbar /><div className="ngAdminMainContent"><Customers /></div></div></div>
    </AdminProtectedRoute>
  }
/>
<Route
  path="/admin/products"
  element={
    <AdminProtectedRoute>
      <div className="ngAdminLayout"><AdminSidebar /><div className="ngAdminRight"><AdminNavbar /><div className="ngAdminMainContent"><ProductManagement /></div></div></div>
    </AdminProtectedRoute>
  }
/>
<Route
  path="/admin/orders"
  element={
    <AdminProtectedRoute>
      <div className="ngAdminLayout"><AdminSidebar /><div className="ngAdminRight"><AdminNavbar /><div className="ngAdminMainContent"><OrderManagement /></div></div></div>
    </AdminProtectedRoute>
  }
/>
<Route
  path="/admin/coupons"
  element={
    <AdminProtectedRoute>
      <div className="ngAdminLayout"><AdminSidebar /><div className="ngAdminRight"><AdminNavbar /><div className="ngAdminMainContent"><CouponManagement /></div></div></div>
    </AdminProtectedRoute>
  }
/>
<Route
  path="/admin/blogs"
  element={
    <AdminProtectedRoute>
      <div className="ngAdminLayout"><AdminSidebar /><div className="ngAdminRight"><AdminNavbar /><div className="ngAdminMainContent"><BlogsManagement /></div></div></div>
    </AdminProtectedRoute>
  }
/>
<Route
  path="/admin/finance"
  element={
    <AdminProtectedRoute>
      <div className="ngAdminLayout"><AdminSidebar /><div className="ngAdminRight"><AdminNavbar /><div className="ngAdminMainContent"><FinanceManagement /></div></div></div>
    </AdminProtectedRoute>
  }
/>
<Route
  path="/admin/reports"
  element={
    <AdminProtectedRoute>
      <div className="ngAdminLayout"><AdminSidebar /><div className="ngAdminRight"><AdminNavbar /><div className="ngAdminMainContent"><Report /></div></div></div>
    </AdminProtectedRoute>
  }
/>
<Route
  path="/admin/vendors"
  element={
    <AdminProtectedRoute>
      <div className="ngAdminLayout"><AdminSidebar /><div className="ngAdminRight"><AdminNavbar /><div className="ngAdminMainContent"><VendorManagement /></div></div></div>
    </AdminProtectedRoute>
  }
/>
<Route path="/admin/banners" element={<Navigate to="/admin/blogs" replace />} />
<Route path="/admin/cms" element={<Navigate to="/admin/blogs" replace />} />
<Route
  path="/admin/notifications"
  element={
    <AdminProtectedRoute>
      <div className="ngAdminLayout"><AdminSidebar /><div className="ngAdminRight"><AdminNavbar /><div className="ngAdminMainContent"><AdminNotifications /></div></div></div>
    </AdminProtectedRoute>
  }
/>
<Route
  path="/admin/settings"
  element={
    <AdminProtectedRoute>
      <div className="ngAdminLayout"><AdminSidebar /><div className="ngAdminRight"><AdminNavbar /><div className="ngAdminMainContent"><AdminSettings /></div></div></div>
    </AdminProtectedRoute>
  }
/>

{/* ================= VENDOR PANEL ================= */}
<Route path="/vendor/login" element={<VendorLogin />} />
<Route path="/vendor/signup" element={<VendorSignup />} />
<Route path="/vendor" element={<Navigate to="/vendor/dashboard" replace />} />
<Route
  path="/vendor/dashboard"
  element={
    <VendorProtectedRoute>
      <div className="ngVendorLayout"><VendorSidebar /><div className="ngVendorRight"><VendorDashboard /></div></div>
    </VendorProtectedRoute>
  }
/>
<Route
  path="/vendor/products"
  element={
    <VendorProtectedRoute>
      <div className="ngVendorLayout"><VendorSidebar /><div className="ngVendorRight"><Products /></div></div>
    </VendorProtectedRoute>
  }
/>
<Route
  path="/vendor/products/add"
  element={
    <VendorProtectedRoute>
      <div className="ngVendorLayout"><VendorSidebar /><div className="ngVendorRight"><AddProducts /></div></div>
    </VendorProtectedRoute>
  }
/>
<Route
  path="/vendor/products/edit/:id"
  element={
    <VendorProtectedRoute>
      <div className="ngVendorLayout"><VendorSidebar /><div className="ngVendorRight"><AddProducts /></div></div>
    </VendorProtectedRoute>
  }
/>
<Route
  path="/vendor/profile"
  element={
    <VendorProtectedRoute>
      <div className="ngVendorLayout"><VendorSidebar /><div className="ngVendorRight"><ProfileManagement /></div></div>
    </VendorProtectedRoute>
  }
/>
<Route
  path="/vendor/orders"
  element={
    <VendorProtectedRoute>
      <div className="ngVendorLayout"><VendorSidebar /><div className="ngVendorRight"><Order /></div></div>
    </VendorProtectedRoute>
  }
/>
<Route
  path="/vendor/reports"
  element={
    <VendorProtectedRoute>
      <div className="ngVendorLayout"><VendorSidebar /><div className="ngVendorRight"><VendorReport /></div></div>
    </VendorProtectedRoute>
  }
/>
<Route
  path="/vendor/payouts"
  element={
    <VendorProtectedRoute>
      <div className="ngVendorLayout"><VendorSidebar /><div className="ngVendorRight"><VendorPayouts /></div></div>
    </VendorProtectedRoute>
  }
/>
<Route
  path="/vendor/notifications"
  element={
    <VendorProtectedRoute>
      <div className="ngVendorLayout"><VendorSidebar /><div className="ngVendorRight"><VendorNotifications /></div></div>
    </VendorProtectedRoute>
  }
/>
<Route
  path="/vendor/support"
  element={
    <VendorProtectedRoute>
      <div className="ngVendorLayout"><VendorSidebar /><div className="ngVendorRight"><VendorSupport /></div></div>
    </VendorProtectedRoute>
  }
/>
<Route path="/vendor/bank" element={<Navigate to="/vendor/profile" replace />} />

<Route
  path="*"
  element={<Navigate to="/" replace />}
/>

      </Routes>

    </BrowserRouter>

  );

}

export default App;