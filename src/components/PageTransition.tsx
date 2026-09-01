import { motion, useReducedMotion } from "framer-motion";
import { ReactNode } from "react";
import { useFeature } from "@/hooks/useSiteSettings";

interface PageTransitionProps {
  children: ReactNode;
}

const PageTransition = ({ children }: PageTransitionProps) => {
  const prefersReduced = useReducedMotion();
  const cinematic = useFeature("cinematicAnimations");
  const reduce = prefersReduced || !cinematic;

  if (reduce) {
    return <div>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
};

export default PageTransition;
