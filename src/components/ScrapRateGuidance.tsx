import React from 'react';
import { materialGuides } from '../data/materialGuides';

/** Shared visible and prerendered guidance; prices always remain in the approved feed. */
export default function ScrapRateGuidance() {
  return <section className="my-8 rounded-xl border bg-card p-5 md:p-8 space-y-5" aria-labelledby="rate-guide-title">
    <h2 id="rate-guide-title" className="text-xl font-semibold">Understanding scrap rates in Kerala</h2>
    <p className="text-sm text-muted-foreground">KN TRADERS is based in Pattambi, Palakkad. Compare the material, grade and unit above, then check the recorded update date. A New Delhi reference or an older observation is not a confirmed current Kerala buying quotation.</p>
    <div className="grid gap-5 md:grid-cols-2">{materialGuides.map(guide => <article key={guide.href}><h3 className="font-semibold"><a className="underline underline-offset-4" href={guide.href}>{guide.name} price guide</a></h3><p className="mt-2 text-sm text-muted-foreground">{guide.description}</p></article>)}</div>
    <details><summary className="min-h-11 cursor-pointer font-medium">What is the price of 1 kg of scrap?</summary><p className="text-sm text-muted-foreground">There is no single price for all scrap. Copper, aluminium, brass, iron and steel need separate grade assessments. Multiply a current approved per-kg rate by the accepted net kilograms. Per-piece equipment prices cannot be compared directly with per-kg prices.</p></details>
    <details><summary className="min-h-11 cursor-pointer font-medium">Why can a Kerala quote differ from the displayed reference?</summary><p className="text-sm text-muted-foreground">Material condition, recoverable metal, attachments, quantity, loading access and transport affect the quotation. Share your location and lot details for confirmation. Entering a PIN code or sending a request does not guarantee pickup.</p></details>
    <p className="text-sm">For a current buying quotation, <a href="/booking" className="underline underline-offset-4">send your material and pickup details</a> or call our Pattambi team on <a href="tel:+919497871067" className="underline underline-offset-4">+91 9497871067</a>.</p>
  </section>;
}
