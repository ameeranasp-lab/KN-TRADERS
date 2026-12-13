import { Localized } from '../lib/siteLanguage';
import React from 'react';
import { materialFamilies } from '../data/materialDirectory';

/** Shared with prerendered HTML so customers and crawlers receive the same directory. */
export default function MaterialsContent() {
  return <Localized>{<section aria-labelledby="material-directory-heading" className="space-y-8">
    <div className="max-w-3xl space-y-3">
      <h2 id="material-directory-heading" className="text-2xl font-semibold">Find your material and grade</h2>
      <p className="text-muted-foreground">Explore metal, equipment and component grades before requesting a quotation from KN TRADERS in Pattambi, Kerala. Share the grade, approximate quantity and your collection location.</p>
      <p className="text-sm text-muted-foreground">Buying prices, acceptance, preparation and collection arrangements require team confirmation. Battery and electronic equipment requests need an assessment of condition and handling before movement.</p>
      <a className="inline-flex min-h-11 items-center text-primary underline underline-offset-4" href="/rates">Compare published scrap rates</a>
    </div>
    <nav className="flex flex-wrap gap-2" aria-label="Material families">{materialFamilies.map(family => <a className="rounded-md border px-3 py-2 text-sm min-h-11" key={family.material} href={`#material-${family.material.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}>{family.material}</a>)}</nav>
    <div className="grid gap-6 md:grid-cols-2">{materialFamilies.map(family => <article id={`material-${family.material.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`} key={family.material} className="scroll-mt-24 rounded-xl border bg-card p-5 space-y-4">
      <h3 className="text-xl font-semibold">{family.material}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">{family.description}</p>
      <ul className="divide-y">{family.grades.map(({ grade, units }) => <li key={grade} className="py-3 flex flex-wrap items-start justify-between gap-2"><span className="text-sm font-medium">{grade}</span><span className="text-xs text-muted-foreground">{units.map(unit => `per ${unit}`).join(' / ')}</span></li>)}</ul>
      <a className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-4" href={`/booking?material=${encodeURIComponent(family.material)}`}>Request a {family.material} assessment</a>
    </article>)}</div>
  </section>}</Localized>;
}
