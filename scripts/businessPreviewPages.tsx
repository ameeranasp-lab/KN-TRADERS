/**
 * Compatibility exports for tools using the former preview generator.
 * Metadata and content now come from the same registry as every public route.
 * Logistics/property publication was requested; staging builds use
 * SEO_DEPLOYMENT_TARGET=preview to prevent indexing across the whole site.
 */
import { headFor, contentFor } from '../build/seoPages';
import { businessPaths, type BusinessPath } from '../src/lib/businessPreview';

export function businessPreviewHead(path: BusinessPath) { return headFor(path); }
export function businessPreviewContent(path: BusinessPath) { return contentFor(path); }
export function businessPreviewAssets(template: string) {
  return businessPaths.map(path => ({
    fileName: path.slice(1) + '/index.html',
    source: template.replace(/<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->/, '<!-- SEO:START -->' + headFor(path) + '<!-- SEO:END -->')
      .replace('<div id="root"></div>', '<div id="root">' + contentFor(path) + '</div>'),
  }));
}
