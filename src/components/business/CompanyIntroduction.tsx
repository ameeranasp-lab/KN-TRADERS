import { Localized } from '../../lib/siteLanguage';
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { materialGuides } from '../../data/materialGuides';

/** Shared useful business content in the interactive page and generated HTML. */
export default function CompanyIntroduction() {
  return <Localized>{<>
    <section id="about-company" className="company-introduction border-y border-border">
      <div className="container mx-auto px-5 md:px-8 grid lg:grid-cols-[1fr_1.2fr] gap-8 lg:gap-16">
        <div><p className="business-eyebrow">PATTAMBI · PALAKKAD · KERALA</p><h2 className="text-3xl md:text-5xl leading-tight">Different requirements.<br />One place to begin.</h2></div>
        <div className="space-y-4 text-muted-foreground leading-relaxed"><p>KN TRADERS brings together scrap trading, logistics and real estate under one business identity.</p><p>Metal and industrial scrap trading remains our core business. We welcome enquiries across India for material assessment, buying rates and bulk lots. For transport and property requirements, speak with us about scope, availability and arrangements.</p><div className="flex flex-wrap gap-5"><Link className="business-text-link" to="/bulk-industrial-scrap">Industrial scrap enquiries<ArrowRight size={16} aria-hidden /></Link><Link className="business-text-link" to="/about">About KN TRADERS<ArrowRight size={16} aria-hidden /></Link></div></div>
      </div>
      <div className="container mx-auto px-5 md:px-8"><ol className="brand-process-strip" aria-label="Working with KN TRADERS">{[
        { title: 'Share the requirement', detail: 'Material, route or property; location and timing.' },
        { title: 'Discuss the details', detail: 'Review scope, availability and questions with the team.' },
        { title: 'Confirm the next step', detail: 'Agree terms before proceeding. An enquiry alone is not a booking.' },
      ].map((step, i) => <li key={step.title}><span>0{i + 1}</span><div><h3>{step.title}</h3><p>{step.detail}</p></div></li>)}</ol></div>
    </section>
    <section className="brand-material-guides"><div className="container mx-auto px-5 md:px-8"><p className="business-eyebrow">MATERIAL KNOWLEDGE</p><h2 className="text-3xl md:text-4xl mb-4">Prepare a better scrap enquiry.</h2><p className="text-muted-foreground max-w-2xl mb-5">Understand materials and grades before discussing a lot. Rates are indicative; assessment, weighing and commercial terms are confirmed separately.</p><Link to="/rates" className="business-material-rates">View material rates &amp; calculator<ArrowRight size={18} aria-hidden /></Link><div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">{materialGuides.map(guide => <Link key={guide.href} to={guide.href} className="business-guide-link">{guide.name}<ArrowRight size={18} aria-hidden /></Link>)}</div><Link to="/blog/industrial-scrap-collection-kerala-factories" className="business-text-link mt-5">Preparing factory scrap for assessment<ArrowRight size={16} aria-hidden /></Link></div></section>
  </>}</Localized>;
}

