import { Localized } from '../../lib/siteLanguage';
import React from 'react';
import type { LogisticsCapabilities } from '../../lib/logisticsCapabilities';

export default function LogisticsEvidence({data,now=Date.now()}:{data:LogisticsCapabilities|null;now?:number}) {
 if(!data)return null;
 const fleet=data.fleet.filter(row=>row.approved===true&&row.photoPermission===true&&Date.parse(row.verifiedAt)<=now);
 const testimonials=data.testimonials.filter(row=>row.approved===true&&row.permission===true&&Date.parse(row.verifiedAt)<=now);
 const metrics=data.metrics.filter(row=>row.approved===true&&Date.parse(row.verifiedAt)<=now&&Date.parse(row.asOf)<=now);
 if(!fleet.length&&!testimonials.length&&!metrics.length)return null;
 return <Localized>{<>
  {!!fleet.length&&<section aria-labelledby="partner-fleet-title" className="border-y border-border bg-secondary/40"><div className="container mx-auto px-5 md:px-8">
   <p className="business-eyebrow">PARTNER VEHICLE OPTIONS</p><h2 id="partner-fleet-title" className="text-3xl md:text-4xl font-bold mb-4">The space behind the journey.</h2>
   <p className="max-w-2xl text-muted-foreground mb-8">Approved partner photographs and specifications. Confirm the actual vehicle, permissible load and cargo fit before a booking.</p>
   <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">{fleet.map(vehicle=><article key={vehicle.id} className="rounded-lg border border-border bg-card overflow-hidden">
    <img src={vehicle.photo} alt={vehicle.photoAlt} width="720" height="480" className="aspect-[3/2] w-full object-cover" loading="lazy"/>
    <div className="p-5 space-y-4"><h3 className="font-semibold text-xl">{vehicle.name}</h3><dl className="space-y-3 text-sm">
     <div><dt className="text-muted-foreground">Internal cargo dimensions (L × W × H)</dt><dd className="font-medium">{vehicle.cargoLengthM} × {vehicle.cargoWidthM} × {vehicle.cargoHeightM} m</dd></div>
     <div><dt className="text-muted-foreground">Declared payload</dt><dd className="font-medium">{vehicle.payloadKg.toLocaleString('en-IN')} kg</dd></div>
     <div><dt className="text-muted-foreground">Usable volume</dt><dd className="font-medium">{vehicle.usableVolumeM3} m³</dd></div>
    </dl><p className="text-xs text-muted-foreground">Specifications: {vehicle.specificationSource}. Verified {new Date(vehicle.verifiedAt).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata'})}.</p></div>
   </article>)}</div>
  </div></section>}
  {!!(testimonials.length||metrics.length)&&<section aria-labelledby="logistics-client-title"><div className="container mx-auto px-5 md:px-8">
   <p className="business-eyebrow">CLIENT EXPERIENCE</p><h2 id="logistics-client-title" className="text-3xl md:text-4xl font-bold mb-8">Work you can hear about.</h2>
   {!!metrics.length&&<dl className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">{metrics.map(metric=><div key={metric.id} className="rounded-lg border border-border p-5"><dd className="text-3xl font-bold mb-2">{metric.value.toLocaleString('en-IN')}</dd><dt className="font-medium">{metric.label}</dt><p className="text-xs text-muted-foreground mt-2">As of {new Date(metric.asOf).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata'})}</p></div>)}</dl>}
   <div className="grid md:grid-cols-2 gap-6">{testimonials.map(review=><figure key={review.id} className="rounded-lg border border-border bg-card p-6"><blockquote className="leading-relaxed mb-5">{review.quote}</blockquote><figcaption className="text-sm font-semibold">{review.attribution}{review.sourceUrl&&<a href={review.sourceUrl} target="_blank" rel="noopener noreferrer" className="block mt-2 text-xs underline text-accent-foreground">View source</a>}</figcaption></figure>)}</div>
  </div></section>}
 </>}</Localized>;
}

