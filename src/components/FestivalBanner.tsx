import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useFestival } from "@/hooks/useFestival";
import { useFeature } from "@/hooks/useSiteSettings";

/** Slim celebratory strip shown at the top of the app during a festival */
export default function FestivalBanner() {
  const { festival, dismissed, dismissBanner } = useFestival();
  const festivalEnabled = useFeature("festivalTheme");

  return (
    <AnimatePresence>
      {festival && festivalEnabled && !dismissed && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-30 overflow-hidden accent-gradient text-primary-foreground safe-area-top"
          role="region"
          aria-label={`${festival.name} greeting`}
        >
          <div className="container mx-auto flex items-center justify-center gap-2 px-4 py-2 text-center">
            <motion.span
              className="text-lg"
              animate={{ scale: [1, 1.18, 1], rotate: [0, 8, -8, 0] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
            >
              {festival.emoji}
            </motion.span>
            <p className="text-xs font-medium sm:text-sm">{festival.greeting}</p>
            <button
              type="button"
              onClick={dismissBanner}
              aria-label="Dismiss festival greeting"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-2 opacity-80 transition-opacity hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
