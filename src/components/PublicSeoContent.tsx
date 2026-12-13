import { Localized } from '../lib/siteLanguage';
import React from 'react';
import { ArrowRight, Layers3, MessageSquare, Scale, Phone } from 'lucide-react';
import { materialGuides } from '../data/materialGuides';

const steps = [
  { icon: Scale, title: 'Check the buying rates', text: 'Explore buying rates for copper, aluminium, brass, iron and steel. Check the material grade and unit.', href: '/rates', link: 'Explore scrap rates' },
  { icon: Layers3, title: 'Share your materials', text: 'Tell us the metal type, approximate weight and pickup location. Clear photos help us assess your lot.', href: '/booking', link: 'Request a pickup' },
  { icon: MessageSquare, title: 'Agree on the details', text: 'Confirm the buying price, weighing arrangements, loading access and transport before agreeing to a sale.', href: '/contact', link: 'Discuss your scrap' },
];

/** Shared by the crawlable HTML and interactive homepage. */
export default function PublicSeoContent() {
  return <Localized>{(
    <section className="py-8 md:py-16 bg-background" aria-labelledby="scrap-trading-heading">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-6 md:mb-12">
          <span className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-accent-foreground mb-4">
            <Layers3 className="h-4 w-4" aria-hidden="true" /> Metal &amp; Industrial Scrap
          </span>
          <h2 id="scrap-trading-heading" className="text-xl sm:text-2xl md:text-3xl font-bold mb-3 md:mb-4 text-foreground">
            Scrap trading. <span className="text-primary">Across India.</span>
          </h2>
          <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
            From sorted metals to bulk industrial lots, talk to KN TRADERS about your next sale.
            As a metal scrap dealer based in Pattambi, Kerala, we welcome enquiries from across India.
          </p>
        </div>

        <ol className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 list-none">
          {steps.map(({ icon: Icon, title, text, href, link }, index) => (
            <li key={title} className="card-gradient rounded-xl border border-border/50 p-5 md:p-6 shadow-soft flex flex-col">
              <div className="flex items-center justify-between mb-5">
                <span className="inline-flex items-center justify-center h-11 w-11 rounded-xl bg-accent text-primary">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-sm font-semibold text-muted-foreground" aria-hidden="true">0{index + 1}</span>
              </div>
              <h3 className="text-base md:text-lg font-bold text-foreground mb-2">{title}</h3>
              <p className="text-sm md:text-base text-muted-foreground leading-relaxed mb-5">{text}</p>
              <a href={href} className="mt-auto inline-flex items-center gap-2 self-start text-sm font-semibold text-accent-foreground py-2 hover:underline underline-offset-4 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                {link}<ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ol>

        <div className="mt-6 md:mt-8 rounded-xl bg-accent/30 border border-primary/10 p-5 md:p-8 grid md:grid-cols-2 gap-6 md:gap-10 items-center">
          <div>
            <h3 className="text-base md:text-lg font-bold text-foreground mb-2">What shapes your scrap price?</h3>
            <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
              Metal grade, recoverable content, weight and buyer demand all matter. Contamination,
              attachments and loading requirements can also affect the final price. Our listed buying rates
              are references; confirm the final price with our team.
            </p>
          </div>
          <div className="md:border-l md:border-border md:pl-8">
            <h3 className="text-base md:text-lg font-bold text-foreground mb-2">Have a scrap lot to discuss?</h3>
            <p className="text-sm md:text-base text-muted-foreground leading-relaxed mb-4">
              Share the details. We’ll help confirm material acceptance and transport availability.
            </p>
            <a href="https://wa.me/919497871067" className="inline-flex items-center justify-center gap-2 rounded-md hero-gradient text-primary-foreground px-5 py-3 text-sm font-semibold shadow-soft hover:shadow-medium transition-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
              Talk to KN TRADERS<ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a href="tel:+919497871067" className="flex items-center gap-2 text-sm text-accent-foreground font-medium mt-4 py-1 hover:underline underline-offset-4 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <Phone className="h-4 w-4" aria-hidden="true" /> +91 9497871067
            </a>
          </div>
        </div>
        <div className="mt-6 grid md:grid-cols-2 gap-4 md:gap-6">
          <div className="rounded-xl border border-border/50 p-5 md:p-6">
            <h3 className="text-base md:text-lg font-bold mb-2">Materials we assess</h3>
            <p className="text-sm md:text-base text-muted-foreground leading-relaxed">Copper wire and pipe, aluminium sections, brass, iron, mild steel, structural steel and suitable factory or machinery scrap. Check with our team before including regulated or potentially hazardous materials.</p>
            <div className="flex flex-wrap gap-4 mt-3 text-sm font-semibold text-accent-foreground">
              {materialGuides.map(guide => <a key={guide.href} className="py-2 hover:underline" href={guide.href}>{guide.name} guide</a>)}
              <a className="py-2 hover:underline" href="/blog/industrial-scrap-collection-kerala-factories">Industrial scrap guide</a>
            </div>
          </div>
          <div className="rounded-xl border border-border/50 p-5 md:p-6">
            <h3 className="text-base md:text-lg font-bold mb-2">Nationwide enquiries. Confirmed arrangements.</h3>
            <p className="text-sm md:text-base text-muted-foreground leading-relaxed">We welcome individuals, businesses, factories and bulk sellers. Acceptance depends on the material, quantity, condition and location. Nationwide enquiries do not guarantee pickup at every address; collection, pricing and payment must be agreed before a sale.</p>
          </div>
        </div>
        <nav aria-label="Business information" className="flex flex-wrap justify-center gap-x-6 gap-y-2 mt-6 text-sm font-medium text-muted-foreground">
          {[['/bulk-industrial-scrap', 'Bulk industrial scrap buying'], ['/about', 'About KN TRADERS'], ['/contact', 'Contact our team'], ['/blog', 'Scrap selling guides']].map(([href, label]) => (
            <a key={href} href={href} className="py-2 hover:text-accent-foreground hover:underline underline-offset-4 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{label}</a>
          ))}
        </nav>
      </div>
    </section>
  )}</Localized>;
}

