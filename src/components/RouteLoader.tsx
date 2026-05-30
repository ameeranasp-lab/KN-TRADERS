import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";

interface RouteLoaderProps {
  label?: string;
}

const RouteLoader = ({ label = "Loading…" }: RouteLoaderProps) => (
  <div className="min-h-[60vh] flex items-center justify-center">
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="flex flex-col items-center gap-3 text-muted-foreground"
      role="status"
      aria-live="polite"
    >
      <div className="relative">
        <div className="absolute inset-0 rounded-full bg-primary/20 blur-xl animate-pulse" />
        <Loader2 className="relative h-10 w-10 text-primary animate-spin" />
      </div>
      <p className="text-sm font-medium gradient-text">{label}</p>
    </motion.div>
  </div>
);

export default RouteLoader;
