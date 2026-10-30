import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { businessPaths, businessPreviewPages, businessServices, businessWhatsApp, type BusinessPath } from '../src/lib/businessPreview';

const escape = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export function businessPreviewHead(path: BusinessPath) {
  const page = businessPreviewPages[path];
  const url = `https://kntraders.com${path}`;
  return `<title>${escape(page.title)}</title><meta name="description" content="${escape(page.description)}"><meta name="robots" content="noindex, follow"><link rel="canonical" href="${url}"><meta property="og:title" content="${escape(page.title)}"><meta property="og:description" content="${escape(page.description)}"><meta property="og:url" content="${url}"><meta property="og:type" content="website"><meta name="twitter:card" content="summary_large_image">`;
}
export function businessPreviewContent(path: BusinessPath) {
  const page = businessPreviewPages[path];
  const service = path === '/logistics' ? 'Logistics' : path === '/real-estate' ? 'Real Estate' : 'Scrap Trading';
  return renderToStaticMarkup(<main><a href="/services">KN TRADERS</a><p>Business expansion preview</p><h1>{page.heading}</h1><p>{page.description}</p><h2>Our businesses</h2><ul>{businessServices.map(s => <li key={s.name}><a href={s.path}>{s.name}</a>{s.primary && ' — Primary Business'}<p>{s.description}</p></li>)}</ul><h2>Discuss your enquiry</h2><p>KN TRADERS is based in Pattambi, Palakkad, Kerala. Share your requirements directly. Service scope, availability and commercial terms are confirmed with the team.</p>{path === '/logistics' && <p>Share your name, phone number, optional email, origin, destination, goods description, approximate weight or dimensions, preferred date and notes.</p>}{path === '/real-estate' && <p>Share your name, phone number, optional email, nature of enquiry, preferred location, property type, optional budget or asking price, and additional details. This is not a property listing.</p>}<a href="tel:+919497871067">Call +91 9497871067</a><a href={businessWhatsApp(service)}>Enquire on WhatsApp</a><p>Work: info@kntraders.com · Support: kntraders1975@gmail.com</p><p>WhatsApp sharing prepares a message; review it and tap Send in WhatsApp. Where secure online submission is enabled, a stored reference is shown only after the server confirms receipt.</p></main>);
}
export function businessPreviewAssets(template: string) {
  return businessPaths.map(path => ({ fileName: `${path.slice(1)}/index.html`, source: template.replace(/<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->/, `<!-- SEO:START -->${businessPreviewHead(path)}<!-- SEO:END -->`).replace('<div id="root"></div>', `<div id="root">${businessPreviewContent(path)}</div>`) }));
}