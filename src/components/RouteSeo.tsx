import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { blogArticles } from '../data/blogArticles';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { getPageSeo, normalizePath, canonicalFor, schemaFor, safeJson } from '../lib/seo';

export default function RouteSeo() {
  const { pathname } = useLocation();
  const path = normalizePath(pathname);
  const page = getPageSeo(path);
  const article = blogArticles.find(a => `/blog/${a.slug}` === path);
  useDocumentMeta({
    title: page?.title ?? 'KN TRADERS',
    description: page?.description ?? 'KN TRADERS customer and account services.',
    canonicalUrl: page ? canonicalFor(path) : undefined,
    noindex: !page,
    ogType: article ? 'article' : 'website',
    author: article?.author,
    publishedTime: article?.publishedDate,
  });
  useEffect(() => {
    document.head.querySelectorAll('script[data-seo="page"]').forEach(node => node.remove());
    const schema = schemaFor(path);
    if (!schema) return;
    const script = document.createElement('script');
    script.type = 'application/ld+json'; script.dataset.seo = 'page'; script.textContent = safeJson(schema);
    document.head.appendChild(script);
    return () => script.remove();
  }, [path]);
  return null;
}
