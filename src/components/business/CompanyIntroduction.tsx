import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ClipboardList, MessageCircle, ShieldCheck } from 'lucide-react';
import { materialGuides } from '../../data/materialGuides';

/** Shared visible content for the corporate homepage and its generated HTML. */
export default function CompanyIntroduction() {
  return <>
    <section id="about-company" className="company-introduction border-y border-border bg-secondary/50">
      <div className="container mx-auto px-5 md:px-8 grid lg:grid-cols-[1fr_1.2fr] gap-10 lg:gap-20">
        <div><p className="business-eyebrow">PATTAMBI · PALAKKAD · KERALA</p><h2 className="text-3xl md:text-5xl font-bold leading-tight">Different requirements.<br />One place to begin.</h2></div>
        <div className="space-y-5 text-muted-foreground leading-relaxed"><p className="text-lg">KN TRADERS brings together scrap trading, logistics and real estate under one business identity.</p><p>Metal and industrial scrap trading remains our core business. As a metal scrap dealer, we welcome enquiries across India for material assessment, buying rates and bulk lots. For transport and property requirements, speak with us about the scope, availability and arrangements.</p><div className="flex flex-wrap gap-5"><Link className="business-text-link" to="/bulk-industrial-scrap">Industrial scrap enquiries <ArrowRight size={16} /></Link><Link className="business-text-link" to="/about">About KN TRADERS <ArrowRight size={16} /></Link></div></div>
      </div>
    </section>
    <section><div className="container mx-auto px-5 md:px-8"><p className="business-eyebrow">A CLEARER FIRST CONVERSATION</p><div className="flex flex-wrap justify-between items-end gap-5 mb-10"><h2 className="text-3xl md:text-5xl font-bold">From requirement<br />to the right next step.</h2><p className="max-w-sm text-muted-foreground">A useful brief helps our team understand what matters before discussing an arrangement.</p></div><ol className="grid md:grid-cols-3 gap-5">{[
      { icon: ClipboardList, title: 'Share your requirement', text: 'Tell us the material, route or property requirement, location and preferred timing.' },
      { icon: MessageCircle, title: 'Discuss the details', text: 'Review scope, availability and questions directly with the team.' },
      { icon: ShieldCheck, title: 'Agree before proceeding', text: 'Confirm the commercial terms and next steps. An enquiry alone is not a booking or agreement.' },
    ].map(({ icon: Icon, title, text }, i) => <li key={title} className="business-process-card"><div className="flex justify-between items-center mb-8"><Icon size={25} aria-hidden="true" /><span className="text-sm text-muted-foreground">0{i + 1}</span></div><h3 className="text-xl font-semibold mb-3">{title}</h3><p className="text-sm text-muted-foreground leading-relaxed">{text}</p></li>)}</ol></div></section>
    <section className="bg-secondary/50 border-y border-border"><div className="container mx-auto px-5 md:px-8"><p className="business-eyebrow">MATERIAL KNOWLEDGE</p><h2 className="text-3xl md:text-4xl font-bold mb-4">Prepare a better scrap enquiry.</h2><p className="text-muted-foreground max-w-2xl mb-5">Understand materials and grades before discussing a lot. Rates are indicative; assessment, weighing and commercial terms are confirmed separately.</p><Link to="/rates" className="business-material-rates">View material rates &amp; calculator <ArrowRight size={18} aria-hidden="true" /></Link><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{materialGuides.map(guide => <Link key={guide.href} to={guide.href} className="business-guide-link">{guide.name}<ArrowRight size={18} aria-hidden="true" /></Link>)}</div><Link to="/blog/industrial-scrap-collection-kerala-factories" className="business-text-link mt-6">Preparing factory scrap for assessment <ArrowRight size={16} /></Link></div></section>
  </>;
}
