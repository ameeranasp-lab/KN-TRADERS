import { lazy, Suspense, useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { isBusinessPath } from '@/lib/businessPreview';
import { normalizePath } from '@/lib/seo';
const BusinessExperience = lazy(() => import('./BusinessExperience'));

export default function BusinessBoundary({ children }: { children: ReactNode }) {
  const { pathname, hash } = useLocation();
  const business = normalizePath(pathname) === '/' || isBusinessPath(normalizePath(pathname));
  useEffect(() => {
    if (!business) return;
    let frame = 0;
    let attempts = 0;
    const scroll = () => {
      const target = hash ? document.getElementById(hash.slice(1)) : document.querySelector('.business-preview');
      if (target) {
        if (hash) target.scrollIntoView();
        else window.scrollTo(0, 0);
      } else if (attempts++ < 120) frame = requestAnimationFrame(scroll);
    };
    frame = requestAnimationFrame(scroll);
    return () => cancelAnimationFrame(frame);
  }, [business, pathname, hash]);
  if (!business) return <>{children}</>;
  return <Suspense fallback={<div role="status" className="min-h-screen flex items-center justify-center bg-background text-foreground">Loading KN TRADERS…</div>}><BusinessExperience /></Suspense>;
}