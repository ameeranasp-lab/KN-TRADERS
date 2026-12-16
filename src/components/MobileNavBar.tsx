import { Localized } from '../lib/siteLanguage';
import { Home, Calendar, TrendingUp, Phone, Clock } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";

const navItems = [
  { icon: Home, label: "Home", path: "/" },
  { icon: TrendingUp, label: "Rates", path: "/rates" },
  { icon: Calendar, label: "Pickup", path: "/booking" },
  { icon: Clock, label: "Orders", path: "/order-history" },
  { icon: Phone, label: "Contact", path: "/contact" },
];

export default function MobileNavBar() {
  const navigate = useNavigate();
  const location = useLocation();

  if (location.pathname.startsWith('/admin') || (location.pathname.startsWith('/rates/') || ['/rates', '/booking'].includes(location.pathname))) return null;

  return <Localized>{(
    <motion.nav 
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-background/95 backdrop-blur-lg border-t border-border shadow-lg safe-area-bottom"
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      <div className="flex justify-around items-center h-16 px-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          const isPickup = item.path === "/booking";
          
          return (
            <motion.button
              key={item.path}
              type="button"
              aria-current={isActive ? "page" : undefined}
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center justify-center gap-0.5 min-w-0 flex-1 min-h-11 py-2 px-1 mx-0.5 rounded-xl transition-colors relative ${
                isPickup
                  ? "bg-primary text-primary-foreground" 
                  : isActive 
                    ? "text-primary" 
                    : "text-muted-foreground"
              }`}
              whileTap={{ scale: 0.9 }}
            >
              <Icon className={`w-5 h-5 ${isActive ? "stroke-[2.5px]" : ""}`} />
              <span className="text-[10px] font-medium">{item.label}</span>

            </motion.button>
          );
        })}
      </div>
    </motion.nav>
  )}</Localized>;
}

