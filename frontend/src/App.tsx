import { Navigate, Route, Routes, useLocation, useSearchParams } from "react-router-dom";
import { useCallback, useEffect, useState } from "react";
import { Analytics } from "@vercel/analytics/react";
import { AdminCategories } from "./pages/admin/AdminCategories";
import { AdminDashboard } from "./pages/admin/AdminDashboard";
import { AdminLogin } from "./pages/admin/AdminLogin";
import { AdminProductForm } from "./pages/admin/AdminProductForm";
import { AdminProductList } from "./pages/admin/AdminProductList";
import { AdminOrders } from "./pages/admin/AdminOrders";
import { ProtectedRoute } from "./components/admin/ProtectedRoute";
import { CartDrawer } from "./components/CartDrawer";
import { Checkout } from "./pages/Checkout";
import { Moods } from "./pages/Moods";
import { OrderConfirmation } from "./pages/OrderConfirmation";
import { Footer } from "./components/Footer";
import { Navbar } from "./components/Navbar";
import { SignatureSplash } from "./components/SignatureSplash";
import { About } from "./pages/About";
import { Catalogue } from "./pages/Catalogue";
import { Contact } from "./pages/Contact";
import { Home } from "./pages/Home";
import { ProductDetails } from "./pages/ProductDetails";

function ScrollToTop() {
  const { pathname } = useLocation(); // use location hook to get the current pathname provided by react router dom
  useEffect(() => {
    window.scrollTo(0, 0); // it will scroll to the top of the page whenever the pathname changes
  }, [pathname]);
  return null;
}

export default function App() {
  const { pathname } = useLocation();
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return <AdminRoutes />;
  return <Storefront />;
}

function AdminRoutes() {
  return <Routes>
    <Route path="/admin/login" element={<AdminLogin />} />
    <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
    <Route path="/admin/products" element={<ProtectedRoute><AdminProductList key="all" /></ProtectedRoute>} />
    <Route path="/admin/low-stock" element={<ProtectedRoute><AdminProductList key="low" lowStock /></ProtectedRoute>} />
    <Route path="/admin/products/new" element={<ProtectedRoute><AdminProductForm /></ProtectedRoute>} />
    <Route path="/admin/products/:id/edit" element={<ProtectedRoute><AdminProductForm /></ProtectedRoute>} />
    <Route path="/admin/categories" element={<ProtectedRoute><AdminCategories /></ProtectedRoute>} />
    <Route path="/admin/orders" element={<ProtectedRoute><AdminOrders /></ProtectedRoute>} />
    <Route path="*" element={<Navigate to="/admin" replace />} />
  </Routes>;
}

function LegacyCatalogue({ category }: { category: string }) {
  const [params] = useSearchParams();
  const next = new URLSearchParams(params);
  next.set("category", category);
  return <Navigate to={`/catalogue?${next}`} replace />;
}

function Storefront() {
  const [showingSplash, setShowingSplash] = useState(true);
  const finishSplash = useCallback(() => setShowingSplash(false), []);

  return (
    <>
      <SignatureSplash duration={5500} onComplete={finishSplash} />
      <div className="min-h-screen bg-ivory text-charcoal" inert={showingSplash}>
        <ScrollToTop />
        <Navbar />
        <CartDrawer />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/catalogue" element={<Catalogue />} />
          <Route path="/fragrances" element={<LegacyCatalogue category="fragrance" />} />
          <Route path="/candles" element={<LegacyCatalogue category="candle" />} />
          <Route path="/product/:slug" element={<ProductDetails />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/moods" element={<Moods />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order/:id" element={<OrderConfirmation />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Footer />
        <Analytics />
      </div>
    </>
  );
}
