import React from 'react';
import { ArrowRight, Scale } from 'lucide-react';
import { materialGuides } from '../data/materialGuides';

const questions = [
  {
    question: 'What is the scrap rate per kg today?',
    answer: 'There is no single rate for all scrap. Use the listed price for your material as a reference, check its unit and update time, then confirm a current quote. Grade, condition, quantity and location affect the amount a buyer can offer.',
  },
  {
    question: 'How do I compare a price per kg with a price per tonne?',
    answer: 'One metric tonne is 1,000 kg. Divide a per-tonne quote by 1,000 to compare it with a per-kg quote. Check that both quotes cover the same material grade, accepted weight, loading, transport and payment terms.',
  },
  {
    question: 'Are Kerala scrap rates the same across India?',
    answer: 'No. A quote in Kerala can differ from a quote elsewhere because of the buyer, material grade, quantity, loading requirements and transport distance. KN TRADERS is based in Pattambi, Kerala, and reviews enquiries from sellers across India.',
  },
  {
    question: 'How is the final amount for my scrap calculated?',
    answer: 'The starting calculation is accepted net weight multiplied by the agreed rate for that grade. Confirm any deductions, loading or transport charges and applicable taxes before the sale. A photo-based estimate can change after inspection and weighing.',
  },
];

/** The same useful content is present in initial HTML and the interactive rates page. */
export default function RatesGuideContent() {
  return (
    <section className="py-8" aria-labelledby="rates-guide-heading">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="text-center mb-8">
          <h2 id="rates-guide-heading" className="text-2xl md:text-3xl font-bold text-orange-800 mb-4">Understanding metal scrap buying rates</h2>
          <p className="text-sm md:text-base text-orange-700 max-w-3xl mx-auto leading-relaxed">
            Compare the right material, grade and unit before you sell. Explore the guides below,
            then share your scrap details with KN TRADERS for a quote for your location.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {materialGuides.map(guide => (
            <article key={guide.href} className="bg-white/90 backdrop-blur-sm rounded-xl border border-orange-200 shadow-soft p-6 flex flex-col">
              <h3 className="text-lg font-bold text-orange-800 mb-2">{guide.name}</h3>
              <p className="text-sm text-orange-700/80 leading-relaxed mb-4">{guide.description}</p>
              <a href={guide.href} className="mt-auto inline-flex items-center gap-2 self-start text-sm font-semibold text-orange-800 py-2 hover:underline underline-offset-4 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500">
                {guide.name} price guide <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
        <div className="mt-8 rounded-xl bg-gradient-to-r from-orange-50 to-white border border-orange-200 shadow-soft p-6">
          <h3 className="text-lg font-semibold text-orange-800 mb-3 flex items-center gap-2"><Scale className="h-5 w-5 shrink-0" aria-hidden="true" /> Get a quote for your scrap lot</h3>
          <p className="text-sm text-orange-700 leading-relaxed mb-4">Send the material type, estimated weight, clear photos and your city or pincode. For machinery or factory scrap, include dimensions and loading access. Our team confirms acceptance, price and transport arrangements before a sale.</p>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-orange-800">
            <a href="/contact" className="py-2 hover:underline">Discuss your scrap with KN TRADERS</a>
            <a href="/bulk-industrial-scrap" className="py-2 hover:underline">Bulk industrial scrap buying</a>
            <a href="/blog/industrial-scrap-collection-kerala-factories" className="py-2 hover:underline">Bulk industrial scrap guide</a>
          </div>
        </div>
        <section className="mt-8 bg-white/90 rounded-xl border border-orange-200 shadow-soft p-6" aria-labelledby="rates-questions-heading">
          <h2 id="rates-questions-heading" className="text-xl font-bold text-orange-800 mb-2">Scrap price questions</h2>
          <dl className="divide-y divide-orange-100">
            {questions.map(({ question, answer }) => (
              <div key={question} className="py-4">
                <dt className="font-semibold text-orange-800 mb-2">{question}</dt>
                <dd className="text-sm text-orange-700/90 leading-relaxed">{answer}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </section>
  );
}
