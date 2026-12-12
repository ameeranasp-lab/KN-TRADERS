import { useEffect } from 'react';
import { DEFAULT_IMAGE, INDEX_ROBOTS, SITE_NAME } from '../lib/seo';

interface MetaOptions {
  title: string;
  description: string;
  canonicalUrl?: string;
  ogImage?: string;
  ogType?: string;
  noindex?: boolean;
  author?: string;
  publishedTime?: string;
  modifiedTime?: string;
}
export function useDocumentMeta({ title, description, canonicalUrl, ogImage = DEFAULT_IMAGE, ogType = 'website', noindex = false, author = SITE_NAME, publishedTime, modifiedTime }: MetaOptions) {
  useEffect(() => {
    document.title = title;
    const setMeta = (kind: 'name' | 'property', name: string, value?: string) => {
      const matches = Array.from(document.head.querySelectorAll<HTMLMetaElement>(`meta[${kind}="${name}"]`));
      const tag = matches.shift();
      matches.forEach(node => node.remove());
      if (!value) { tag?.remove(); return; }
      const node = tag ?? document.createElement('meta');
      node.setAttribute(kind, name);
      node.content = value;
      if (!tag) document.head.appendChild(node);
    };
    setMeta('name', 'description', description);
    setMeta('name', 'author', author);
    setMeta('name', 'robots', noindex ? 'noindex, follow' : INDEX_ROBOTS);
    // One robots directive avoids conflicting template defaults.
    ['googlebot', 'bingbot', 'keywords'].forEach(name => setMeta('name', name));
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:type', ogType);
    setMeta('property', 'og:image', ogImage);
    setMeta('property', 'og:site_name', SITE_NAME);
    setMeta('property', 'og:url', canonicalUrl);
    setMeta('property', 'article:published_time', publishedTime);
    setMeta('property', 'article:modified_time', modifiedTime);
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'twitter:image', ogImage);
    setMeta('name', 'twitter:card', 'summary_large_image');
    document.head.querySelectorAll('link[rel="canonical"], link[hreflang]').forEach(node => node.remove());
    if (canonicalUrl) {
      const link = document.createElement('link');
      link.rel = 'canonical'; link.href = canonicalUrl; document.head.appendChild(link);
    }
  }, [title, description, canonicalUrl, ogImage, ogType, noindex, author, publishedTime, modifiedTime]);
}
export default useDocumentMeta;

