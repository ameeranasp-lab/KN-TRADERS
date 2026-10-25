import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { businessPreviewPages, isBusinessPath } from '@/lib/businessPreview';
import { canonicalFor, normalizePath } from '@/lib/seo';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';

export default function BusinessSeo() {
  const path = normalizePath(useLocation().pathname);
  const page = isBusinessPath(path) ? businessPreviewPages[path] : businessPreviewPages['/services'];
  const canonical = canonicalFor(path);
  useDocumentMeta({ title: page.title, description: page.description, canonicalUrl: canonical, noindex: true });
  useEffect(() => {
    // Preview pages keep self-canonicals without changing utility-page defaults.
    document.head.querySelectorAll('script[data-seo="page"]').forEach(node => node.remove());
    const link = document.createElement('link');
    link.rel = 'canonical'; link.href = canonical;
    document.head.appendChild(link);
    return () => link.remove();
  }, [canonical]);
  return null;
}