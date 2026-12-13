import { Localized } from '../../lib/siteLanguage';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { businessServices } from '@/lib/businessPreview';
import DivisionArtwork, { type ArtworkDivision } from './DivisionArtwork';
import './home-divisions.css';

const artworkByPath: Record<(typeof businessServices)[number]['path'], ArtworkDivision> = {
  '/scrap-trading': 'scrap',
  '/logistics': 'logistics',
  '/real-estate': 'property',
};

export default function HomeDivisions() {
  return <Localized>{(
    <section id="businesses" className="home-divisions" aria-labelledby="home-divisions-title">
      <div className="container mx-auto px-5 md:px-8">
        <h2 id="home-divisions-title">What can we help you with?</h2>
        <div className="home-divisions__grid">
          {businessServices.map(service => {
            const division = artworkByPath[service.path];
            return (
              <article className={`home-division-card home-division-card--${division}`} key={service.path}>
                <div className="home-division-card__visual">
                  <DivisionArtwork division={division} variant="card" className="home-division-card__artwork" />
                </div>
                <div className="home-division-card__body">
                  <h3>{service.name}</h3>
                  <p>{service.description}</p>
                  <Link className="home-division-card__link" to={service.path}>
                    Explore {service.name}
                    <ArrowUpRight size={17} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  )}</Localized>;
}

