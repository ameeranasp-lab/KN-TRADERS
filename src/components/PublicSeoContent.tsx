import React from 'react';

/** The same helpful service overview is available in HTML and the interactive app. */
export default function PublicSeoContent() {
  return <section className="container mx-auto px-4 py-10 max-w-4xl space-y-5" aria-label="Scrap buying information">
    <h2 className="text-2xl font-bold">Metal and industrial scrap trading across India</h2>
    <p>KN TRADERS accepts scrap enquiries from across India, with its business based in Pattambi, Palakkad, Kerala. Contact our team about copper, aluminium, brass, iron, steel and industrial scrap. Share the material type, estimated quantity and location for an assessment.</p>
    <h3 className="text-xl font-semibold">How to request a quote</h3>
    <ol className="list-decimal pl-6 space-y-2"><li>Separate materials by type and share clear photos where available.</li><li>Check the <a className="underline" href="/rates">scrap buying rates</a> and contact the team to confirm your material grade and quantity.</li><li><a className="underline" href="/contact">Discuss your scrap lot</a> with our team. Confirm the buying quote, weighing arrangements and transport before agreeing to a sale.</li></ol>
    <h3 className="text-xl font-semibold">How are scrap prices determined?</h3>
    <p>Scrap prices depend on the metal, grade, recoverable content, weight and current buyer demand. Clean copper, mixed aluminium and iron scrap are assessed separately; attachments, contamination and loading requirements can change the quote. Our listed rates are buying references, not a national exchange benchmark. For machinery or bulk lots, share dimensions, approximate weight and loading access with the team.</p>
    <p>Call <a className="underline" href="tel:+919497871067">+91 9497871067</a> or <a className="underline" href="https://wa.me/919497871067">message KN TRADERS on WhatsApp</a> to confirm acceptance and pickup availability for your location.</p>
    <nav aria-label="Business information" className="flex flex-wrap gap-5"><a className="underline" href="/about">About KN TRADERS</a><a className="underline" href="/contact">Contact our team</a><a className="underline" href="/blog">Scrap selling guides</a></nav>
  </section>;
}
