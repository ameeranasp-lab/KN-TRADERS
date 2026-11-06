import { Toaster } from "@/components/ui/toaster";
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
import PriceChat from "./components/PriceChat";

import RouteSeo from "./components/RouteSeo";
import { MotionConfig } from "framer-motion";
import SteelFX from "./components/SteelFX";
import BusinessBoundary from "./components/business/BusinessBoundary";

import { ScrapExperienceProvider } from "@/components/scrap/ScrapExperience";

const queryClient = new QueryClient();

/** Customer-facing widgets that admins can switch off from /admin */
const GatedWidgets = () => {
  const { isLoading } = useSiteSettings();
  const enabled = useFeature("priceChat");
  // Wait for saved settings before rendering, so disabled widgets never flash on load.
  if (isLoading || !enabled) return null;
  return <PriceChat />;
};

const GatedWhatsApp = () => {
  const location = useLocation();
  const { isLoading } = useSiteSettings();
  const enabled = useFeature("whatsappButton");
  if (isLoading || !enabled || location.pathname.startsWith('/admin')) return null;
  return <FloatingWhatsApp />;
};

const GatedFestivalBanner = () => {
  const { pathname } = useLocation();
  return isFestivalGreetingPath(pathname) ? <FestivalBanner /> : null;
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
              <RouteSeo />
              <GatedWhatsApp />
              <GatedFestivalBanner />
              <BusinessBoundary>
              <ScrapExperienceProvider>
              <SteelFX />
              <div className="kn-route-shell">
                <AnimatedRoutes />
              </div>
              <GatedWidgets />
              <MobileNavBar />
              </ScrapExperienceProvider>
              </BusinessBoundary>
            </BrowserRouter></MotionConfig>
          </TooltipProvider>
        </FestivalProvider>
      </SiteSettingsProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;

