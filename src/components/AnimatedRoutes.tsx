import { AnimatePresence } from "framer-motion";
import { Routes, Route, useLocation } from "react-router-dom";
import PageTransition from "./PageTransition";
import Index from "@/pages/Index";
import BookingPage from "@/pages/BookingPage";
import BookingConfirmation from "@/pages/BookingConfirmation";
import RatesPage from "@/pages/RatesPage";
import AuthPage from "@/pages/AuthPage";
import AdminDashboard from "@/pages/AdminDashboard";
import OrderHistory from "@/pages/OrderHistory";
import ContactUs from "@/pages/ContactUs";
import AboutUs from "@/pages/AboutUs";
import BlogPage from "@/pages/BlogPage";
import BlogArticlePage from "@/pages/BlogArticlePage";
import NotFound from "@/pages/NotFound";

const wrap = (node: React.ReactNode) => <PageTransition>{node}</PageTransition>;

const AnimatedRoutes = () => {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait" initial={false}>
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={wrap(<Index />)} />
        <Route path="/booking" element={wrap(<BookingPage />)} />
        <Route path="/booking/confirmation" element={wrap(<BookingConfirmation />)} />
        <Route path="/rates" element={wrap(<RatesPage />)} />
        <Route path="/auth" element={wrap(<AuthPage />)} />
        <Route path="/admin" element={wrap(<AdminDashboard />)} />
        <Route path="/order-history" element={wrap(<OrderHistory />)} />
        <Route path="/contact" element={wrap(<ContactUs />)} />
        <Route path="/about" element={wrap(<AboutUs />)} />
        <Route path="/blog" element={wrap(<BlogPage />)} />
        <Route path="/blog/:slug" element={wrap(<BlogArticlePage />)} />
        <Route path="*" element={wrap(<NotFound />)} />
      </Routes>
    </AnimatePresence>
  );
};

export default AnimatedRoutes;
