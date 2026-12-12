import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { businessPreviewPages, isBusinessPath } from '../lib/businessPreview';
import { blogArticles } from '../data/blogArticles';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { getPageSeo, getUtilityPageSeo, normalizePath, canonicalFor, schemaFor, safeJson } from '../lib/seo';

export default function RouteSeo() {
  const { pathname } = useLocation();
  const path = normalizePath(pathname);
  const page = getPageSeo(path);
  const utility = getUtilityPageSeo(path);
  const preview = isBusinessPath(path) ? businessPreviewPages[path] : undefined;
  const article = blogArticles.find(a => `/blog/${a.slug}` === path);
  useDocumentMeta({
    title: page?.title ?? utility?.title ?? preview?.title ?? 'KN TRADERS',
    description: page?.description ?? utility?.description ?? preview?.description ?? 'KN TRADERS customer and account services.',
    canonicalUrl: page || preview ? canonicalFor(path) : undefined,
    noindex: import.meta.env.VITE_SEO_NOINDEX === 'true' || !page,
    ogType: article ? 'article' : 'website',
    author: article?.author,
    publishedTime: article?.publishedDate,
    modifiedTime: article?.modifiedDate,
  });
  useEffect(() => {
    document.head.querySelectorAll('script[data-seo="page"]').forEach(node => node.remove());
    const schema = import.meta.env.VITE_SEO_NOINDEX === 'true' ? null : schemaFor(path);
    if (!schema) return;
    const script = document.createElement('script');
    script.type = 'application/ld+json'; script.dataset.seo = 'page'; script.textContent = safeJson(schema);
    document.head.appendChild(script);
    return () => script.remove();
  }, [path]);
  return null;
}

