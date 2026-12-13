import { Localized } from '../../lib/siteLanguage';
import { ArrowRight, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useScrapExperience } from '@/components/scrap/ScrapExperience';
import { useFeature } from '@/hooks/useSiteSettings';
import { canDisplayRecordedRate, canEstimateRate } from '@/lib/rateFreshness';
import './home-scrap-rates.css';

const materials = [
  { name: 'Copper', symbol: 'Cu', match: /^copper\b/i },
  { name: 'Aluminium', symbol: 'Al', match: /^alumini?um\b/i },
  { name: 'Brass', symbol: 'CuZn', match: /^brass\b/i },
  { name: 'Iron', symbol: 'Fe', match: /^iron\b/i },
];

const formatRate = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export default function HomeScrapRates() {
  const { rates, ratesLoading, ratesError, refreshRates } = useScrapExperience();
  const showRates = useFeature('showRates');
  if (!showRates) return null;

  const now = Date.now();
  const entries = materials.map(material => {
    const matches = rates.filter(rate => material.match.test(rate.material));
    const currentRates = matches.filter(rate => canEstimateRate(rate, now));
    const price = currentRates.find(rate => rate.material.toLowerCase() === material.name.toLowerCase())
      ?? currentRates[0];
    const recorded = matches.filter(rate => canDisplayRecordedRate(rate, now))
      .sort((a, b) => Date.parse(b.lastUpdated!) - Date.parse(a.lastUpdated!));
    const displayPrice = price ?? recorded.find(rate => rate.material.toLowerCase() === material.name.toLowerCase()) ?? recorded[0];
    return { ...material, price: displayPrice, historical: Boolean(displayPrice && !canEstimateRate(displayPrice, now)), materialDetails: displayPrice ?? matches[0] };
  });
  const hasPrices = entries.some(entry => entry.price);
  const hasHistoricalPrices = entries.some(entry => entry.historical);
  const status = ratesLoading ? 'Indicative buying prices' : hasPrices ? hasHistoricalPrices ? 'Recorded prices' : 'Current rates' : ratesError ? 'Feed unavailable' : 'Awaiting updates';

  return <Localized>{(
    <section id="home-scrap-rates" className="home-scrap-rates" aria-labelledby="home-scrap-rates-title">
      <div className="home-scrap-rates__heading">
        <div>
          <h2 id="home-scrap-rates-title">Scrap rates</h2>
          <p>Indicative buying prices</p>
        </div>
        <span className="home-scrap-rates__status" data-available={hasPrices} role="status">
          {status}
        </span>
      </div>

      <ul className="home-scrap-rates__list" aria-label="Featured materials" aria-busy={ratesLoading}>
        {entries.map(({ name, symbol, price, historical, materialDetails }) => (
          <li className="home-scrap-rates__row" key={name}>
            <span className="home-scrap-rates__symbol" data-metal={symbol} aria-hidden="true">{symbol}</span>
            <div className="home-scrap-rates__material">
              {materialDetails?.material ?? name}
              {materialDetails?.grade && <small>{materialDetails.grade}</small>}
            </div>
            {price ? (
              <span className="home-scrap-rates__amount">
                {formatRate.format(price.rate)} <small aria-label={`per ${price.unit}`}>/ {price.unit}</small>
                {historical && <small className="home-scrap-rates__recorded">Last recorded <time dateTime={price.lastUpdated}>{new Date(price.lastUpdated!).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric' })}</time> · confirm current price</small>}
              </span>
            ) : (
              <span className="home-scrap-rates__pending">
                {ratesLoading ? 'Request quote' : 'No current rate'}
              </span>
            )}
          </li>
        ))}
      </ul>

      <div className="home-scrap-rates__foot">
        <Link className="home-scrap-rates__catalog" to="/rates">
          View all scrap rates <ArrowRight size={16} aria-hidden="true" />
        </Link>
        <Link className="home-scrap-rates__catalog" to="/materials">Materials &amp; grades</Link>
        {ratesError && !hasPrices && !ratesLoading && (
          <button type="button" className="home-scrap-rates__retry" onClick={() => void refreshRates()}>
            <RefreshCw size={14} aria-hidden="true" /> Retry rates
          </button>
        )}
      </div>
    </section>
  )}</Localized>;
}

