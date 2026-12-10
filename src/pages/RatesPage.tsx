import { Activity, ArrowRight, RefreshCw, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import CorporateNavigation from '@/components/business/CorporateNavigation';
import RatesGuideContent, { RatesIntroContent } from '@/components/RatesGuideContent';
import RateHistoryChart from '@/components/RateHistoryChart';
import PriceChat from '@/components/PriceChat';
import { RateControls, useRateCatalog } from '@/components/scrap/RateControls';
import { RateFreshnessPolicy } from '@/components/scrap/RateFreshnessDetails';
import {
  LanguageToggle,
  PinEnquiry,
  useScrapExperience,
} from '@/components/scrap/ScrapExperience';
import { useRateHistory } from '@/hooks/useRateHistory';
import { useFeature } from '@/hooks/useSiteSettings';
import { canEstimateRate } from '@/lib/rateFreshness';
import { buildPublicScrapCatalog } from '@/lib/publicScrapCatalog';
import MaterialRateGrid from '@/components/scrap/MaterialRateGrid';
import '@/components/business/business.css';
import './rates-page.css';

const publicationDate = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  dateStyle: 'medium',
  timeStyle: 'short',
});

function PublishedRates() {
  const { language, rates, ratesLoading, ratesError } = useScrapExperience();
  const { history, isLoading: historyLoading, isTruncated } = useRateHistory();
  const showChart = useFeature('rateHistoryChart');
  const catalog = useRateCatalog(buildPublicScrapCatalog(rates), true);

  return (
    <>
      <section className="rates-desk__catalog" aria-labelledby="listed-rates">
        <div className="rates-desk__catalog-heading">
          <h2 id="listed-rates">Scrap materials</h2>
          <LanguageToggle />
        </div>
        <RateControls catalog={catalog} compact />
        {ratesError && (
          <p className="rates-desk__notice" role="alert">{ratesError}</p>
        )}
        {catalog.matches.length === 0 ? (
          <p className="rates-desk__notice" role="status">No materials match your filters.</p>
        ) : (
          <MaterialRateGrid
            materials={catalog.visible}
            history={historyLoading || isTruncated ? [] : history}
            loading={ratesLoading}
          />
        )}
        {rates.length > 0 && <RateFreshnessPolicy language={language} />}
      </section>
      {showChart && rates.length > 0 && (
        <div className="rates-desk__history"><RateHistoryChart availableMaterials={rates} /></div>
      )}
    </>
  );
}

export default function RatesPage() {
  const { rates, ratesLoading, ratesError, refreshRates } = useScrapExperience();
  const showRates = useFeature('showRates');
  const now = Date.now();
  const currentRates = rates.filter(rate => canEstimateRate(rate, now));
  const latest = currentRates.reduce((timestamp, rate) => Math.max(timestamp, Date.parse(rate.lastUpdated ?? '')), 0);
  const status = currentRates.length
    ? `${currentRates.length} current ${currentRates.length === 1 ? 'rate' : 'rates'}`
    : ratesLoading ? 'Loading rates' : ratesError ? 'Rates unavailable' : 'No current rates';

  return (
    <div className="rates-desk">
      <a className="corporate-skip" href="#rates-main">Skip to content</a>
      <CorporateNavigation home />
      <main id="rates-main" tabIndex={-1}>
        <section className="rates-desk__masthead" aria-labelledby="rates-title">
          <div className="rates-desk__frame rates-desk__hero">
            <div>
              <h1 id="rates-title">Scrap rates</h1>
              <p>Browse scrap by material and grade. Enter a quantity to estimate its value at the current buying rate.</p>
              <div className="flex flex-wrap items-center gap-2">
                <Link className="rates-desk__pickup" to="/booking">
                  <Truck size={18} aria-hidden="true" />
                  Request pickup
                  <ArrowRight className="hidden min-[380px]:block" size={17} aria-hidden="true" />
                </Link>
                <PriceChat inline />
              </div>
            </div>
            {showRates && (
              <div className="rates-desk__publication">
                <div role="status">
                  <p className="rates-desk__publication-status" data-current={currentRates.length > 0}>
                    <Activity size={17} aria-hidden="true" />
                    {status}
                  </p>
                  {latest > 0 && (
                    <p className="rates-desk__publication-date">Latest update <time dateTime={new Date(latest).toISOString()}>{publicationDate.format(latest)} IST</time></p>
                  )}
                </div>
                <button type="button" className="rates-desk__refresh" disabled={ratesLoading} onClick={() => void refreshRates()}>
                  <RefreshCw size={15} aria-hidden="true" /> {ratesLoading ? 'Refreshing rates…' : 'Refresh rates'}
                </button>
              </div>
            )}
          </div>
        </section>
        <div className="rates-desk__frame">
          {showRates ? <PublishedRates /> : (
            <section className="rates-desk__notice rates-desk__catalog" aria-labelledby="rates-paused">
              <h2 id="rates-paused">Rates are temporarily unavailable</h2>
              <p>You can still send a pickup request with your material, weight and location.</p>
            </section>
          )}
          <div className="rates-desk__pin"><PinEnquiry /></div>
          <div className="rates-desk__intro"><RatesIntroContent /></div>
        </div>
        <RatesGuideContent />
      </main>
    </div>
  );
}
