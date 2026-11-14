import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { useFeature } from '@/hooks/useSiteSettings';
import DivisionArtwork, { type ArtworkDivision } from '@/components/business/DivisionArtwork';
import './hero-sculpture.css';

type HeroSculptureProps = {
  division: ArtworkDivision;
  className?: string;
};

/** Decorative material studies with small, optional movement and no data claims. */
export default function HeroSculpture({ division, className = '' }: HeroSculptureProps) {
  const ref = useRef<HTMLDivElement>(null);
  const cinematic = useFeature('cinematicAnimations');
  const reduced = useReducedMotion();
  const enabled = cinematic && reduced === false;
  const [inView, setInView] = useState(false);
  const [visible, setVisible] = useState(false);
  const [finePointer, setFinePointer] = useState(false);
  const targetX = useMotionValue(0);
  const targetY = useMotionValue(0);
  const rotateX = useSpring(targetX, { stiffness: 110, damping: 24, mass: .7 });
  const rotateY = useSpring(targetY, { stiffness: 110, damping: 24, mass: .7 });
  const canTilt = enabled && finePointer && inView && visible;
  const canFloat = enabled && inView && visible;

  useEffect(() => {
    if (!enabled) { setInView(false); return; }
    if (!ref.current || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => {
      setInView(Boolean(entry?.isIntersecting && entry.intersectionRatio >= .15));
    }, { threshold: .15 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    const preference = window.matchMedia('(hover: hover) and (pointer: fine)');
    const updatePointer = () => setFinePointer(preference.matches);
    const updateVisibility = () => setVisible(document.visibilityState !== 'hidden');
    updatePointer();
    updateVisibility();
    preference.addEventListener('change', updatePointer);
    document.addEventListener('visibilitychange', updateVisibility);
    return () => {
      preference.removeEventListener('change', updatePointer);
      document.removeEventListener('visibilitychange', updateVisibility);
    };
  }, [enabled]);

  useEffect(() => {
    if (!canTilt) { targetX.set(0); targetY.set(0); }
  }, [canTilt, targetX, targetY]);

  function resetTilt() { targetX.set(0); targetY.set(0); }
  function followPointer(event: PointerEvent<HTMLDivElement>) {
    if (!canTilt || event.pointerType === 'touch') return;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const horizontal = Math.max(-.5, Math.min(.5, (event.clientX - bounds.left) / bounds.width - .5));
    const vertical = Math.max(-.5, Math.min(.5, (event.clientY - bounds.top) / bounds.height - .5));
    targetX.set(vertical * -8);
    targetY.set(horizontal * 8);
  }

  return <div
    ref={ref}
    className={`brand-sculpture ${className}`.trim()}
    data-motion={enabled ? 'on' : 'off'}
    aria-hidden="true"
    onPointerMove={followPointer}
    onPointerLeave={resetTilt}
    onPointerCancel={resetTilt}
  >
    <motion.div className="brand-sculpture-tilt" style={canTilt ? { rotateX, rotateY } : { rotateX: 0, rotateY: 0 }}>
      <motion.div
        className="brand-sculpture-float"
        initial={false}
        animate={canFloat ? { y: [0, -4, 0, 4, 0] } : { y: 0 }}
        transition={canFloat ? { duration: 8.5, repeat: Infinity, ease: 'easeInOut' } : { duration: 0 }}
      ><DivisionArtwork key={division} division={division} variant="hero" motion={enabled && inView && visible} /></motion.div>
    </motion.div>
  </div>;
}
