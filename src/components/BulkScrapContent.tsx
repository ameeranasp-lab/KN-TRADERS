import React from 'react';
import { ArrowRight, ClipboardList, Scale, Truck } from 'lucide-react';
import { materialGuides } from '../data/materialGuides';

const stages = [
  { icon: ClipboardList, title: 'Describe the lot', text: 'Send a material list, representative photos, estimated quantity and the site location. Mark unknown grades and estimated weights clearly.' },
  { icon: Scale, title: 'Agree on the assessment', text: 'Discuss inspection, accepted grades, weighing arrangements and whether the offer is per kg, per metric tonne or for the whole lot.' },
  { icon: Truck, title: 'Confirm the sale terms', text: 'Agree on loading, transport, deductions, documents and payment timing before authorising removal. An enquiry is not a confirmed purchase.' },
];

/** Shared by the interactive page and its initial, crawlable HTML. */
export default function BulkScrapContent() {
  return <div className="space-y-8">
    <section aria-labelledby="bulk-materials" className="card-gradient rounded-xl border border-border/50 p-5 md:p-8 shadow-soft">
      <h2 id="bulk-materials" className="text-xl md:text-2xl font-bold mb-4">Metal and industrial scrap lots we assess</h2>
      <p className="text-muted-foreground leading-relaxed mb-5">KN TRADERS is based in Pattambi, Palakkad, Kerala. We review bulk metal scrap enquiries from factories, workshops, warehouses and businesses across India. Acceptance and collection availability depend on the material, quantity, condition and location.</p>
      <div className="grid sm:grid-cols-2 gap-5">
        {materialGuides.map(guide => <article key={guide.href} className="rounded-xl bg-accent/30 border border-primary/10 p-5">
          <h3 className="font-bold mb-2">{guide.name}</h3>
          <p className="text-sm text-muted-foreground leading-relaxed mb-3">{guide.description}</p>
          <a className="text-sm font-semibold text-accent-foreground underline underline-offset-4" href={guide.href}>{guide.name} assessment guide</a>
        </article>)}
      </div>
      <p className="text-sm text-muted-foreground leading-relaxed mt-5">For machinery and mixed assemblies, include dimensions, nameplates where available and details of attached components. Identify fluids, batteries or other potentially hazardous contents separately; a metal quotation does not establish acceptance of those contents or include specialist handling.</p>
    </section>

    <section aria-labelledby="bulk-process">
      <h2 id="bulk-process" className="text-xl md:text-2xl font-bold mb-5">How a bulk scrap buying enquiry works</h2>
      <ol className="grid md:grid-cols-3 gap-5 list-none">
        {stages.map(({ icon: Icon, title, text }, index) => <li key={title} className="card-gradient rounded-xl border border-border/50 p-5 shadow-soft">
          <Icon className="h-6 w-6 text-primary mb-4" aria-hidden="true" />
          <h3 className="font-bold mb-2">{index + 1}. {title}</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">{text}</p>
        </li>)}
      </ol>
    </section>

    <section aria-labelledby="bulk-checklist" className="rounded-xl bg-accent/30 border border-primary/10 p-5 md:p-8">
      <h2 id="bulk-checklist" className="text-xl md:text-2xl font-bold mb-4">What to send for a factory scrap quotation</h2>
      <ul className="list-disc pl-5 space-y-3 text-muted-foreground leading-relaxed">
        <li><strong className="text-foreground">Materials:</strong> separate quantities for steel, copper, aluminium, brass and mixed machinery; note known grades and attachments.</li>
        <li><strong className="text-foreground">Quantity:</strong> state kg or metric tonnes and whether each weight is measured or estimated. One metric tonne equals 1,000 kg.</li>
        <li><strong className="text-foreground">Photos:</strong> show the entire lot, representative close-ups, large-item dimensions and loading access.</li>
        <li><strong className="text-foreground">Location:</strong> share the city, state, pincode, vehicle restrictions and available inspection times.</li>
        <li><strong className="text-foreground">Sale scope:</strong> identify excluded items, required removal dates and whether dismantling, lifting or loading is needed.</li>
        <li><strong className="text-foreground">Authority and records:</strong> identify the business contact authorised to discuss the sale. Confirm the inventory, quotation, weighing record, invoice and site-release documents required for your transaction with the team.</li>
      </ul>
      <p className="text-sm text-muted-foreground mt-5">This is an enquiry checklist, not a statement that every document or service applies to every sale. Share sensitive business documents privately after the team confirms what is needed.</p>
    </section>

    <section aria-labelledby="bulk-terms" className="card-gradient rounded-xl border border-border/50 p-5 md:p-8 shadow-soft">
      <h2 id="bulk-terms" className="text-xl md:text-2xl font-bold mb-4">Compare the full offer, not just the headline rate</h2>
      <p className="text-muted-foreground leading-relaxed mb-4">Start with the <a href="/rates" className="text-accent-foreground underline underline-offset-4">listed scrap buying rates</a>, then request a quote for your actual lot. References are not fixed nationwide offers. For mixed material, confirm whether each grade is weighed separately or one price covers the whole lot.</p>
      <dl className="space-y-5">
        <div><dt className="font-semibold mb-1">Weighing and deductions</dt><dd className="text-muted-foreground leading-relaxed">Agree on the weighing location, gross and tare records, packaging, attachments and accepted net material weight. Ask how disputed weights or grades will be resolved before handover.</dd></div>
        <div><dt className="font-semibold mb-1">Loading and transport</dt><dd className="text-muted-foreground leading-relaxed">Confirm who provides labour, lifting equipment and transport, who pays, and the site-access conditions. Do not assume free transport, nationwide collection at every address or dismantling included in the purchase price.</dd></div>
        <div><dt className="font-semibold mb-1">Payment and release</dt><dd className="text-muted-foreground leading-relaxed">Confirm payment method, timing, any applicable taxes and the agreed sale record. A photo assessment is preliminary; the final price and removal arrangements need agreement with the team.</dd></div>
      </dl>
      <p className="mt-5 text-sm text-muted-foreground">Preparing an inventory for the first time? Read our <a href="/blog/industrial-scrap-collection-kerala-factories" className="text-accent-foreground underline underline-offset-4">industrial scrap sale preparation checklist</a>.</p>
    </section>

    <section aria-labelledby="bulk-contact" className="rounded-xl border border-border/50 p-5 md:p-8">
      <h2 id="bulk-contact" className="text-xl md:text-2xl font-bold mb-3">Discuss your bulk scrap lot</h2>
      <p className="text-muted-foreground leading-relaxed mb-5">Send your material list and location first. KN TRADERS will review your enquiry and discuss whether an inspection or further information is needed. Any minimum quantity and collection availability are confirmed for the individual lot.</p>
      <div className="flex flex-wrap gap-4">
        <a href="/enquiry?service=BULK" className="inline-flex items-center gap-2 rounded-md hero-gradient text-primary-foreground px-5 py-3 font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">Request a bulk scrap assessment <ArrowRight className="h-4 w-4" aria-hidden="true" /></a>
        <a href="https://wa.me/919497871067" className="inline-flex items-center text-accent-foreground font-semibold px-2 py-3 underline underline-offset-4">WhatsApp the team</a>
        <a href="tel:+919497871067" className="inline-flex items-center text-accent-foreground font-semibold px-2 py-3 underline underline-offset-4">Call +91 9497871067</a>
      </div>
    </section>
  </div>;
}
