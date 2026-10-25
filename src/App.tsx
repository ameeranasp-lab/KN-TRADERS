import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, useLocation } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { FestivalProvider } from "@/hooks/useFestival";
import { SiteSettingsProvider, useFeature } from "@/hooks/useSiteSettings";
import AnimatedRoutes from "./components/AnimatedRoutes";
import FestivalBanner from "./components/FestivalBanner";
import FestivalOverlay from "./components/FestivalOverlay";
import FloatingWhatsApp from "./components/FloatingWhatsApp";
import MobileNavBar from "./components/MobileNavBar";
import PriceChat from "./components/PriceChat";

import RouteSeo from "./components/RouteSeo";
import SteelFX from "./components/SteelFX";
import BusinessBoundary from "./components/business/BusinessBoundary";

const queryClient = new QueryClient();

/** Customer-facing widgets that admins can switch off from /admin */
const GatedWidgets = () => (
  <>
    {useFeature("priceChat") && <PriceChat />}
  </>
);

const GatedWhatsApp = () => {
  const location = useLocation();
  return useFeature("whatsappButton") && !location.pathname.startsWith('/admin') ? <FloatingWhatsApp /> : null;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <SiteSettingsProvider>
        <FestivalProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner position="top-center" />
            <FestivalOverlay />
            <BrowserRouter>
              <BusinessBoundary>
              <RouteSeo />
              <SteelFX />
              <GatedWhatsApp />
              <FestivalBanner />
              <div className="pb-16 md:pb-0">
                <AnimatedRoutes />
              </div>
              <GatedWidgets />
              <MobileNavBar />
              </BusinessBoundary>
            </BrowserRouter>
          </TooltipProvider>
        </FestivalProvider>
      </SiteSettingsProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;

