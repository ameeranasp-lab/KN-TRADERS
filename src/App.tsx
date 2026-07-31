import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import AnimatedRoutes from "./components/AnimatedRoutes";
import FloatingWhatsApp from "./components/FloatingWhatsApp";
import MobileNavBar from "./components/MobileNavBar";
import PriceChat from "./components/PriceChat";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner position="top-center" />
        <FloatingWhatsApp />
        <BrowserRouter>
          <div className="pb-16 md:pb-0">
            <AnimatedRoutes />
          </div>
          <PriceChat />
          <MobileNavBar />
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
