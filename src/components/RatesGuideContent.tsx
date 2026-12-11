import React from 'react';
import { ArrowRight, Scale } from 'lucide-react';
import { materialGuides } from '../data/materialGuides';

const questions = [
  {
    question: 'Why does clean copper have a different rate from insulated cable?',
    answer: 'Bare copper can be assessed by its metal grade. Cable includes insulation and may contain aluminium, steel armour or mixed conductors. Its buying rate depends on recoverable metal content, so compare the same grade and preparation before agreeing a price.',
  },
  {
    question: 'How should I compare machinery, motors and radiators?',
    answer: 'These are assemblies containing different proportions of ferrous and non-ferrous metals. Share the equipment type, approximate weight and clear photographs. The team needs to assess construction, attachments and loading access before confirming a buying rate.',
  },
  {
    question: 'Can I use the graph as a guaranteed price for my scrap?',
    answer: 'The graph shows recorded indicative observations for the selected material and unit. Missing observations mean a comparison is unavailable. Your quotation depends on the assessed grade, accepted weight, location and agreed commercial terms.',
  },
  {
    question: 'What is the scrap rate per kg today?',
    answer: 'Published prices vary by material and grade. Check the unit and update time before estimating. Grade, condition, quantity and location affect the final buying price.',
  },
  {
    question: 'How do I compare a price per kg with a price per tonne?',
    answer: 'One metric tonne is 1,000 kg. Divide a per-tonne price by 1,000 to compare it with a per-kg price. Check that both prices cover the same material grade, accepted weight, loading, transport and payment terms.',
  },
  {
    question: 'Are Kerala akri prices the same across India?',
    answer: 'Scrap prices vary with material, grade, quantity, loading and transport. Check whether the listed rate is per kg, per tonne or per piece. KN TRADERS is based in Pattambi, Kerala, and reviews pickup requests from across India.',
  },
  {
    question: 'How is the final amount for my scrap calculated?',
    answer: 'The starting calculation is accepted net weight multiplied by the agreed rate for that grade. Confirm any deductions, loading or transport charges and applicable taxes before the sale. A photo-based estimate can change after inspection and weighing.',
  },
];


/** Shared, visible introduction for customers and the initial crawlable rates HTML. */
export function RatesIntroContent() {
  return <div className="max-w-3xl mx-auto text-center space-y-3">
    <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
      Compare indicative buying rates for iron, steel, copper, aluminium and brass.
      KN TRADERS is based in Pattambi, Kerala, and welcomes scrap enquiries from across India.
    </p>
    <p className="text-sm text-muted-foreground leading-relaxed">
      Check the material, grade, displayed unit and update time. A price per piece cannot be
      compared directly with a price per kg. Inspection, accepted weight, location and agreed
      loading or transport terms determine the final buying price.
    </p>
    <nav aria-label="Scrap price guidance" className="flex flex-wrap justify-center gap-x-6 gap-y-1 text-sm font-semibold text-primary">
      <a href="#rates-guide-heading" className="min-h-11 inline-flex items-center py-2 hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Compare material grades</a>
      <a href="#rates-questions-heading" className="min-h-11 inline-flex items-center py-2 hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">How scrap prices work</a>
    </nav>
  </div>;
}

/** The same useful content is present in initial HTML and the interactive rates page. */
export default function RatesGuideContent() {
  return (
    <section className="py-8" aria-labelledby="rates-guide-heading">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="text-center mb-8">
          <h2 id="rates-guide-heading" className="text-2xl md:text-3xl font-bold text-foreground mb-4">Understanding metal scrap buying rates</h2>
          <p className="text-sm md:text-base text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Compare the right material, grade and unit before you sell. Explore the guides below,
            then share your scrap details when you request a pickup.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {materialGuides.map(guide => (
            <article key={guide.href} className="bg-card backdrop-blur-sm rounded-xl border border-border shadow-soft p-6 flex flex-col">
              <h3 className="text-lg font-bold text-foreground mb-2">{guide.name}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed mb-4">{guide.description}</p>
              <a href={guide.href} className="mt-auto inline-flex items-center gap-2 self-start text-sm font-semibold text-primary py-2 hover:underline underline-offset-4 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                {guide.name} price guide <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
        <div className="mt-8 rounded-xl bg-gradient-to-r from-accent/40 to-background border border-border shadow-soft p-6">
          <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2"><Scale className="h-5 w-5 shrink-0" aria-hidden="true" /> Prepare for scrap pickup</h3>
          <p className="text-sm text-muted-foreground leading-relaxed mb-4">Send the material type, estimated weight, clear photos and your city or pincode. For machinery or factory scrap, include dimensions and loading access. Our team confirms acceptance, price and transport arrangements before a sale.</p>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-primary">
            <a href="/booking" className="py-2 hover:underline">Request pickup</a>
            <a href="/bulk-industrial-scrap" className="py-2 hover:underline">Bulk industrial scrap buying</a>
            <a href="/blog/industrial-scrap-collection-kerala-factories" className="py-2 hover:underline">Bulk industrial scrap guide</a>
          </div>
        </div>
        <section className="mt-8 rounded-xl border border-border bg-card p-6" aria-labelledby="rates-assessment-heading">
          <h2 id="rates-assessment-heading" className="text-xl font-bold text-foreground mb-3">What changes the buying rate?</h2>
          <div className="grid gap-5 md:grid-cols-3 text-sm leading-relaxed">
            <div><h3 className="font-semibold mb-2">Grade and recovery</h3><p className="text-muted-foreground">Keep copper, brass, aluminium and steel separate. Insulation, paint, moisture and attached parts can affect recoverable material and assessment.</p></div>
            <div><h3 className="font-semibold mb-2">Quantity and units</h3><p className="text-muted-foreground">Give an approximate weight and identify whether it is kilograms, tonnes or pieces. Mixed machinery and electronic items need their own assessment.</p></div>
            <div><h3 className="font-semibold mb-2">Location and handling</h3><p className="text-muted-foreground">Share your city, PIN code, vehicle access and loading arrangements. Our Pattambi team reviews enquiries across India and confirms collection feasibility separately.</p></div>
          </div>
          <a href="/booking" className="mt-4 min-h-11 inline-flex items-center text-sm font-semibold text-primary underline underline-offset-4">Request a quotation for your scrap lot</a>
        </section>
        <section className="mt-8 bg-card rounded-xl border border-border shadow-soft p-6" aria-labelledby="rates-questions-heading">
          <h2 id="rates-questions-heading" className="text-xl font-bold text-foreground mb-2">Scrap price questions</h2>
          <dl className="divide-y divide-border">
            {questions.map(({ question, answer }) => (
              <div key={question} className="py-4">
                <dt className="font-semibold text-foreground mb-2">{question}</dt>
                <dd className="text-sm text-muted-foreground leading-relaxed">{answer}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </section>
  );
}
