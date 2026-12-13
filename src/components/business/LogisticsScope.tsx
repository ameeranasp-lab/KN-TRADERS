import { Localized } from '../../lib/siteLanguage';
import React from 'react';

/** Shared factual copy for customers and crawlable initial HTML. */
export default function LogisticsScope() {
  return <Localized>{<section id="logistics-scope" className="border-y border-border bg-secondary/40"><div className="container mx-auto px-5 md:px-8">
    <p className="business-eyebrow">ALL INDIA · FROM PATTAMBI, KERALA</p>
    <h2 className="text-3xl md:text-4xl font-bold mb-5">One clear brief. Every part of the journey.</h2>
    <p className="text-muted-foreground max-w-3xl mb-8">KN TRADERS coordinates transport requirements across India. Our Pattambi team reviews your consignment and discusses suitable transport arrangements; specific vehicles and collection dates require confirmation.</p>
    <div className="grid md:grid-cols-3 gap-6">{[
      ['The right load arrangement','Discuss full-load or part-load preferences. Suitability depends on weight, dimensions, cargo compatibility, route and availability—not weight alone.'],
      ['The right vehicle preference','Open-body, covered goods vehicles or flatbed preferences help explain your needs. Vehicle inventory, payload and equipment must be confirmed for each request.'],
      ['Clear transport charges','Distance, vehicle choice, cargo size and weight, packing, loading, unloading, waiting time and site access affect the price. Confirm what is included and agree any extra charges before proceeding.'],
    ].map(([title,text])=><article key={title}><h3 className="font-semibold text-xl mb-3">{title}</h3><p className="text-sm text-muted-foreground leading-relaxed">{text}</p></article>)}</div>
    <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-10 border-t border-border pt-8">{[
      ['Request','Send the complete collection and delivery addresses, PINs, cargo and timing.'],
      ['Review','Discuss packaging, access, handling and shipment-specific invoices or permits.'],
      ['Agree','Confirm vehicle arrangements, commercial terms and responsibilities with the team.'],
      ['Collection to delivery','Agree collection, dispatch communication and recipient arrangements. This is not live GPS tracking.'],
    ].map(([title,text],i)=><li key={title}><p className="text-primary text-sm mb-3">0{i+1}</p><h3 className="font-semibold mb-2">{title}</h3><p className="text-sm text-muted-foreground">{text}</p></li>)}</ol>
  </div></section>}</Localized>;
}

