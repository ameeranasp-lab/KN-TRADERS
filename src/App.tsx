import './components/site-language.css';
import { SiteLanguageProvider } from './lib/siteLanguage';
import SiteLanguageBar from './components/SiteLanguageBar';
import { Toaster } from "@/components/ui/toaster";
import type { ReactNode } from 'react';
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, useLocation } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { FestivalProvider } from "@/hooks/useFestival";
import { SiteSettingsProvider, useFeature, useSiteSettings } from "@/hooks/useSiteSettings";
import AnimatedRoutes from "./components/AnimatedRoutes";
import FestivalBanner from "./components/FestivalBanner";
import { isFestivalGreetingPath } from "@/data/festivalScenes";
import FloatingWhatsApp from "./components/FloatingWhatsApp";
import MobileNavBar from "./components/MobileNavBar";
import { lazy, Suspense } from 'react';
const PriceChat = lazy(() => import("./components/PriceChat"));

import RouteSeo from "./components/RouteSeo";
import { MotionConfig } from "framer-motion";
import BusinessBoundary from "./components/business/BusinessBoundary";

import { ScrapExperienceProvider } from "@/components/scrap/ScrapExperience";
import './components/brand/brand-fonts.css';
import './components/brand/brand-system.css';

const queryClient = new QueryClient();

/** Customer-facing widgets that admins can switch off from /admin */
const GatedWidgets = () => {
  const { pathname } = useLocation();
  const { isLoading } = useSiteSettings();
  const enabled = useFeature("priceChat");
  // Wait for saved settings before rendering, so disabled widgets never flash on load.
  if (isLoading || !enabled || (pathname.startsWith('/rates/') || ['/rates', '/booking'].includes(pathname))) return null;
  return <Suspense fallback={null}><PriceChat /></Suspense>;
};

const GatedWhatsApp = () => {
  const location = useLocation();
  const { isLoading } = useSiteSettings();
  const enabled = useFeature("whatsappButton");
  if (isLoading || !enabled || location.pathname.startsWith('/admin') || (location.pathname.startsWith('/rates/') || ['/rates', '/booking'].includes(location.pathname))) return null;
  return <FloatingWhatsApp />;
};

const GatedFestivalBanner = () => {
  const { pathname } = useLocation();
  return isFestivalGreetingPath(pathname) ? <FestivalBanner /> : null;
};

/** Presentation only; authentication and private-route checks remain in their owners. */
const PublicBrandSurface = ({ children }: { children: ReactNode }) => {
  const { pathname } = useLocation();
  const privateSurface = pathname.startsWith('/admin') || pathname === '/auth' || pathname === '/order-history' || pathname.startsWith('/.lovable/') || pathname === '/booking/confirmation';
  return <div className={privateSurface ? undefined : 'kn-public-site'}>{children}</div>;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <SiteSettingsProvider>
        <FestivalProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner position="top-center" />
            <MotionConfig reducedMotion="user"><BrowserRouter>
              <SiteLanguageProvider><SiteLanguageBar /><PublicBrandSurface>
              <RouteSeo />
              <GatedWhatsApp />
              <GatedFestivalBanner />
              <BusinessBoundary>
              <ScrapExperienceProvider>
              <div className="kn-route-shell">
                <AnimatedRoutes />
              </div>
              <GatedWidgets />
              <MobileNavBar />
              </ScrapExperienceProvider>
              </BusinessBoundary>
              </PublicBrandSurface></SiteLanguageProvider>
            </BrowserRouter></MotionConfig>
          </TooltipProvider>
        </FestivalProvider>
      </SiteSettingsProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;


