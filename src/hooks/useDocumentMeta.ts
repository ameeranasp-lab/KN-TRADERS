import { useEffect } from 'react';

interface MetaOptions {
  title: string;
  description: string;
  keywords?: string;
  canonicalUrl?: string;
  ogImage?: string;
  ogType?: string;
  noindex?: boolean;
  author?: string;
  publishedTime?: string;
  modifiedTime?: string;
}

const BASE_URL = 'https://sell-your-scrap.lovable.app';
const DEFAULT_IMAGE = `${BASE_URL}/kn-traders-logo.png`;
const SITE_NAME = 'KN Traders';
const DEFAULT_TITLE = 'KN TRADERS';

export const useDocumentMeta = ({
  title,
  description,
  keywords,
  canonicalUrl,
  ogImage = DEFAULT_IMAGE,
  ogType = 'website',
  noindex = false,
  author = 'KN Traders',
  publishedTime,
  modifiedTime,
}: MetaOptions) => {
  useEffect(() => {
    // Update document title
    document.title = title;

    // Helper to update or create meta tag
    const updateMeta = (selector: string, content: string, attrName: string = 'content') => {
      let meta = document.querySelector(selector) as HTMLMetaElement;
      if (meta) {
        meta.setAttribute(attrName, content);
      } else {
        meta = document.createElement('meta');
        const [attrType, attrValue] = selector.replace(/[\[\]'"]/g, '').split('=');
        const cleanAttrType = attrType.replace('meta', '').trim();
        if (cleanAttrType === 'name') {
          meta.name = attrValue;
        } else if (cleanAttrType === 'property') {
          meta.setAttribute('property', attrValue);
        }
        meta.setAttribute(attrName, content);
        document.head.appendChild(meta);
      }
    };

    // Basic meta tags
    updateMeta('meta[name="description"]', description);
    updateMeta('meta[name="author"]', author);
    
    // Robots
    if (noindex) {
      updateMeta('meta[name="robots"]', 'noindex, nofollow');
    } else {
      updateMeta('meta[name="robots"]', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
    }

    // Keywords
    if (keywords) {
      updateMeta('meta[name="keywords"]', keywords);
    }

    // Open Graph tags
    updateMeta('meta[property="og:title"]', title);
    updateMeta('meta[property="og:description"]', description);
    updateMeta('meta[property="og:type"]', ogType);
    updateMeta('meta[property="og:image"]', ogImage);
    updateMeta('meta[property="og:site_name"]', SITE_NAME);
    
    if (canonicalUrl) {
      updateMeta('meta[property="og:url"]', canonicalUrl);
    }

    // Article specific OG tags
    if (publishedTime) {
      updateMeta('meta[property="article:published_time"]', publishedTime);
    }
    if (modifiedTime) {
      updateMeta('meta[property="article:modified_time"]', modifiedTime);
    }

    // Twitter Card tags
    updateMeta('meta[name="twitter:title"]', title);
    updateMeta('meta[name="twitter:description"]', description);
    updateMeta('meta[name="twitter:image"]', ogImage);
    updateMeta('meta[name="twitter:card"]', 'summary_large_image');

    // Handle canonical URL
    let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
    if (canonicalUrl) {
      if (!canonicalLink) {
        canonicalLink = document.createElement('link');
        canonicalLink.rel = 'canonical';
        document.head.appendChild(canonicalLink);
      }
      canonicalLink.href = canonicalUrl;
    }

    // Update schema.org BreadcrumbList dynamically if exists
    const breadcrumbScript = document.querySelector('script[type="application/ld+json"]:not([data-page])');
    
    // Cleanup function to reset title when component unmounts
    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, [title, description, keywords, canonicalUrl, ogImage, ogType, noindex, author, publishedTime, modifiedTime]);
};

// Helper to inject page-specific JSON-LD
export const usePageSchema = (schema: object) => {
  useEffect(() => {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute('data-page', 'true');
    script.textContent = JSON.stringify(schema);
    document.head.appendChild(script);

    return () => {
      script.remove();
    };
  }, []);
};

export default useDocumentMeta;
