import React from 'react';
import { metalRates, type MetalPage } from '../data/metalRates';

export default function MetalLinks({ page }: { page?: MetalPage }) {
  return <>
    <nav aria-label="Scrap rates by metal" className="flex flex-wrap gap-2 py-4">
      {page && <a href="/rates" className="rounded-full border px-4 py-3 font-semibold">All scrap rates</a>}
      {metalRates.filter(item => item !== page).map(item =>
        <a key={item.path} href={item.path} className="rounded-full border px-4 py-3 text-sm font-medium hover:bg-accent">{item.name} rates</a>
      )}
    </nav>
    {page && <section className="max-w-3xl pb-5">
      <h2 className="text-xl font-semibold mb-2">{page.question}</h2>
      <p>{page.answer}</p>
      <p className="mt-3">Based in Pattambi, Kerala, KN TRADERS reviews enquiries across India. Confirm the grade, weight, location and collection terms before relying on an indicative price.</p>
      <a href="/identify-scrap" className="inline-block py-3 font-semibold underline">Check a material from a photo</a>
    </section>}
  </>;
}
