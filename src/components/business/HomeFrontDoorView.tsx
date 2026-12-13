import { Localized } from '../../lib/siteLanguage';
import React from 'react';
import type { ReactNode } from 'react';
import { Camera, ArrowDown, ArrowRight, Building2, ClipboardList, MapPin, PackageOpen, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { scrapHomepage } from '../../data/companyPresentation';
const shortcutIcons = [PackageOpen, Truck, Building2, ClipboardList];
export default function HomeFrontDoorView({showRates, ratesPanel}: {showRates:boolean;ratesPanel:ReactNode}) {
  return <Localized>{<>
    <section className="home-opening" aria-labelledby="home-title">
      <div className="container mx-auto px-5 md:px-8 home-opening-grid" data-rates={showRates ? 'on' : 'off'}>
        <div className="home-opening-copy">
          <p className="home-opening-location"><MapPin size={15} aria-hidden /> Based in Pattambi, Kerala</p>
          <h1 id="home-title">{showRates ? <>{scrapHomepage.heading}{' '}<span>{scrapHomepage.headingAccent}</span></> : 'Request a scrap pickup.'}</h1>
          <p className="home-opening-description">{showRates ? scrapHomepage.description : 'Share your material and location details so our team can assess your pickup request.'}</p>
          <div className="home-opening-actions">
            <Link className="home-opening-primary" to={scrapHomepage.pickup.href}>
              <Truck size={19} aria-hidden />
              {scrapHomepage.pickup.label}
              <ArrowRight size={18} aria-hidden />
            </Link>
            {showRates && <Link className="home-opening-secondary" to={scrapHomepage.rates.href}>
              {scrapHomepage.rates.label}
              <ArrowRight size={16} aria-hidden />
            </Link>}
          </div>
          <a href="#ai-tools" className="home-opening-businesses" style={{fontWeight:650}}>Use AI: photo, voice or material list <Camera size={18} aria-hidden="true" /></a>
          <a className="home-opening-businesses" href="#businesses">
            Explore all our services <ArrowDown size={15} aria-hidden />
          </a>
        </div>
        {ratesPanel}
      </div>
    </section>
    <div className="container mx-auto px-5 md:px-8">
      <nav aria-label="Quick actions" className="home-quick-actions">
        {scrapHomepage.shortcuts.map(({ label, detail, href }, index) => {
          const Icon = shortcutIcons[index];
          return <Link key={href} to={href} className="home-quick-action">
            <span className="home-quick-icon"><Icon size={21} strokeWidth={1.7} aria-hidden /></span>
            <span><strong>{label}</strong><small>{detail}</small></span>
            <ArrowRight className="home-quick-arrow" size={16} aria-hidden />
          </Link>;
        })}
      </nav>
    </div>
  </>}</Localized>;
}

