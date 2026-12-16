import { metalRates } from '../data/metalRates';
import { AnimatePresence } from "framer-motion";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { lazy, Suspense } from "react";
import PageTransition from "./PageTransition";
import RouteLoader from "./RouteLoader";

const Index = lazy(() => import("@/pages/Index"));
const BookingPage = lazy(() => import("@/pages/BookingPage"));
const BookingConfirmation = lazy(() => import("@/pages/BookingConfirmation"));
const BulkScrapPage = lazy(() => import("@/pages/BulkScrapPage"));
const IdentifyScrapPage = lazy(() => import("@/pages/IdentifyScrapPage"));
const MaterialsPage = lazy(() => import("@/pages/MaterialsPage"));
const RatesPage = lazy(() => import("@/pages/RatesPage"));
const AuthPage = lazy(() => import("@/pages/AuthPage"));
const AdminDashboard = lazy(() => import("@/pages/AdminDashboard"));
const OrderHistory = lazy(() => import("@/pages/OrderHistory"));
const ContactUs = lazy(() => import("@/pages/ContactUs"));
const AboutUs = lazy(() => import("@/pages/AboutUs"));
const BlogPage = lazy(() => import("@/pages/BlogPage"));
const BlogArticlePage = lazy(() => import("@/pages/BlogArticlePage"));
const OAuthConsent = lazy(() => import("@/pages/OAuthConsent"));
const ServiceRequestPage = lazy(() => import("@/pages/ServiceRequestPage"));
const RequestTrackingPage = lazy(() => import("@/pages/RequestTrackingPage"));
const PrivacyPage = lazy(() => import("@/pages/PrivacyPage"));
const NotFound = lazy(() => import("@/pages/NotFound"));

const wrap = (node: React.ReactNode) => <PageTransition>{node}</PageTransition>;

const AnimatedRoutes = () => {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait" initial={false}>
      <Suspense fallback={<RouteLoader />} key={location.pathname}>
        <Routes location={location}>
          <Route path="/index.html" element={<Navigate to="/" replace />} />
          <Route path="/scrap-trading" element={wrap(<Index />)} />
          <Route path="/book" element={<Navigate to="/booking" replace />} />
          <Route path="/booking" element={wrap(<BookingPage />)} />
          <Route path="/booking/confirmation" element={wrap(<BookingConfirmation />)} />
          <Route path="/identify-scrap" element={wrap(<IdentifyScrapPage />)} />
          <Route path="/materials" element={wrap(<MaterialsPage />)} />
          {metalRates.map(page => <Route key={page.path} path={page.path} element={wrap(<RatesPage page={page} />)} />)}
          <Route path="/rates" element={wrap(<RatesPage />)} />
          <Route path="/bulk-industrial-scrap" element={wrap(<BulkScrapPage />)} />
          <Route path="/auth" element={wrap(<AuthPage />)} />
          <Route path="/admin" element={wrap(<AdminDashboard />)} />
          <Route path="/admin/pickup/:id" element={<Navigate to="/admin" replace />} />
          <Route path="/order-history" element={wrap(<OrderHistory />)} />
          <Route path="/enquiry" element={wrap(<ServiceRequestPage />)} />
          <Route path="/track-request" element={wrap(<RequestTrackingPage />)} />
          <Route path="/privacy" element={wrap(<PrivacyPage />)} />
          <Route path="/contact" element={wrap(<ContactUs />)} />
          <Route path="/about" element={wrap(<AboutUs />)} />
          <Route path="/blog" element={wrap(<BlogPage />)} />
          <Route path="/blog/:slug" element={wrap(<BlogArticlePage />)} />
          <Route path="/.lovable/oauth/consent" element={wrap(<OAuthConsent />)} />
          <Route path="*" element={wrap(<NotFound />)} />
        </Routes>
      </Suspense>
    </AnimatePresence>
  );
};

export default AnimatedRoutes;


