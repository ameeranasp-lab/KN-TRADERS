import { Loader2 } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

interface RouteLoaderProps {
  label?: string;
}

const RouteLoader = ({ label = "Loading…" }: RouteLoaderProps) => {
  const reduce = useReducedMotion();

  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 8 }}
        animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
        transition={{ duration: reduce ? 0 : 0.25 }}
        className="flex flex-col items-center gap-3 text-muted-foreground"
        role="status"
        aria-live="polite"
        aria-busy="true"
      >
        <div className="relative">
          {!reduce && (
            <div
              aria-hidden="true"
              className="absolute inset-0 rounded-full bg-primary/20 blur-xl animate-pulse"
            />
          )}
          <Loader2
            aria-hidden="true"
            className={`relative h-10 w-10 text-primary ${reduce ? "opacity-80" : "animate-spin"}`}
          />
        </div>
        <p className="text-sm font-medium gradient-text">{label}</p>
        <span className="sr-only">{label}</span>
      </motion.div>
    </div>
  );
};

export default RouteLoader;
