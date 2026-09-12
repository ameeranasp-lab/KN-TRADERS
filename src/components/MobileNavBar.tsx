import { Home, Calendar, TrendingUp, Phone, Clock } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";

const navItems = [
  { icon: Home, label: "Home", path: "/" },
  { icon: TrendingUp, label: "Rates", path: "/rates" },
  { icon: Calendar, label: "Sell", path: "/booking" },
  { icon: Clock, label: "Orders", path: "/order-history" },
  { icon: Phone, label: "Contact", path: "/contact" },
];

export default function MobileNavBar() {
  const navigate = useNavigate();
  const location = useLocation();

  if (location.pathname.startsWith('/admin')) return null;

  return (
    <motion.nav 
      className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-background/95 backdrop-blur-lg border-t border-border shadow-lg safe-area-bottom"
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      <div className="flex justify-around items-center h-16 px-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          const isSell = item.label === "Sell";
          
          return (
            <motion.button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center justify-center gap-0.5 min-w-[60px] py-2 px-3 rounded-xl transition-colors relative ${
                isSell 
                  ? "text-primary-foreground" 
                  : isActive 
                    ? "text-primary" 
                    : "text-muted-foreground"
              }`}
              whileTap={{ scale: 0.9 }}
            >
              {isSell ? (
                <motion.div 
                  className="absolute -top-6 bg-primary rounded-full p-3 shadow-lg"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  animate={{ 
                    boxShadow: [
                      "0 0 0 0 rgba(59, 130, 246, 0.4)",
                      "0 0 0 8px rgba(59, 130, 246, 0)",
                    ]
                  }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  <Icon className="w-6 h-6" />
                </motion.div>
              ) : (
                <>
                  <Icon className={`w-5 h-5 ${isActive ? "stroke-[2.5px]" : ""}`} />
                  <span className="text-[10px] font-medium">{item.label}</span>
                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute -bottom-1 w-1 h-1 bg-primary rounded-full"
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    />
                  )}
                </>
              )}
              {isSell && (
                <span className="text-[10px] font-semibold text-primary mt-4">Sell</span>
              )}
            </motion.button>
          );
        })}
      </div>
    </motion.nav>
  );
}
