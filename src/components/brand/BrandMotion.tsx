import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useFeature } from '@/hooks/useSiteSettings';
import './brand-motion.css';

type BrandRevealProps = {
  children: ReactNode;
  as?: 'div' | 'section' | 'article';
  className?: string;
  id?: string;
  delay?: number;
  distance?: number;
  'aria-label'?: string;
  'aria-labelledby'?: string;
};

/**
 * A brief, once-only entrance that never hides readable content.
 * Native document scrolling, focus and layout remain untouched.
 */
export function BrandReveal({
  children,
  as = 'div',
  className = '',
  delay = 0,
  distance = 14,
  ...attributes
}: BrandRevealProps) {
  const cinematic = useFeature('cinematicAnimations');
  const reduced = useReducedMotion();
  // Unsupported browsers and non-layout renderers retain a fully static section.
  const enabled = cinematic && reduced === false && typeof IntersectionObserver === 'function';
  const Element = as === 'section' ? motion.section : as === 'article' ? motion.article : motion.div;

  return <Element
    {...attributes}
    className={`brand-reveal ${className}`.trim()}
    data-brand-motion={enabled ? 'on' : 'off'}
    initial={false}
    animate={enabled ? undefined : { y: 0 }}
    whileInView={enabled ? { y: [Math.min(24, Math.max(0, distance)), 0] } : undefined}
    viewport={{ once: true, amount: .12, margin: '0px 0px -24px 0px' }}
    transition={enabled ? { duration: .78, delay: Math.min(.5, Math.max(0, delay)), ease: [.22, 1, .36, 1] } : { duration: 0 }}
  >{children}</Element>;
}

export default BrandReveal;
