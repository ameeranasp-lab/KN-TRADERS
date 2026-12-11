import { Activity, ArrowRight, RefreshCw, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import CorporateNavigation from '@/components/business/CorporateNavigation';
import RatesGuideContent, { RatesIntroContent } from '@/components/RatesGuideContent';
import RateHistoryChart from '@/components/RateHistoryChart';
import { CatalogPagination, RateControls, useRateCatalog } from '@/components/scrap/RateControls';
import RateFreshnessDetails, { RateFreshnessPolicy } from '@/components/scrap/RateFreshnessDetails';
import {
  LanguageToggle,
  MaterialLabel,
  PinEnquiry,
  QuantityInput,
  WeeklyTrend,
  useScrapExperience,
} from '@/components/scrap/ScrapExperience';
import { useRateHistory } from '@/hooks/useRateHistory';
import { useFeature } from '@/hooks/useSiteSettings';
import { rateFreshness, canEstimateRate } from '@/lib/rateFreshness';
import { normalizeCategory, seriesKey, weekTrend, whatsappUrl } from '@/lib/scrapUx';
import '@/components/business/business.css';
import './rates-page.css';

const money = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});
const publicationDate = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  dateStyle: 'medium',
  timeStyle: 'short',
});

function PublishedRates() {
  const { language, t, rates, ratesLoading, ratesError } = useScrapExperience();
  const { history, isLoading: historyLoading, isTruncated } = useRateHistory();
  const showChart = useFeature('rateHistoryChart');
  const catalog = useRateCatalog(rates);
  const now = Date.now();

  return (
    <>
      <section className="rates-desk__catalog" aria-labelledby="listed-rates">
        <div className="rates-desk__catalog-heading">
          <h2 id="listed-rates">Published rates</h2>
          <LanguageToggle />
        </div>
        {rates.length > 0 && <RateControls catalog={catalog} compact />}
        {ratesError && (
          <p className="rates-desk__notice" role="alert">
            {rates.length > 0 ? 'Some material rates could not be verified.' : 'Scrap rates could not be loaded.'}
          </p>
        )}
        {ratesLoading && rates.length === 0 && <p className="rates-desk__notice" role="status">Loading published rates…</p>}
        {!ratesLoading && !ratesError && rates.length === 0 && (
          <p className="rates-desk__notice" role="status">No scrap rates are currently published.</p>
        )}
        {rates.length > 0 && catalog.matches.length === 0 && (
          <p className="rates-desk__notice" role="status">No materials match your filters.</p>
        )}
        {catalog.visible.length > 0 && (
          <div className="rates-desk__list-shell">
            <ul className="rates-desk__list" aria-label="Scrap buying rates">
              {catalog.visible.map(rate => {
                const current = canEstimateRate(rate, now);
                const recorded = rateFreshness(rate, now) === 'expired' && Number.isFinite(rate.rate) && rate.rate > 0;
                const key = seriesKey(rate.material, rate.unit, rate.grade, rate.id);
                const source = historyLoading || isTruncated
                  ? undefined
                  : history.find(series => seriesKey(series.material, series.unit, series.grade, series.rateId) === key);
                const trend = weekTrend(source, rate, now);
                return (
                  <li className="rates-desk__rate" key={rate.id}>
                    <div className="rates-desk__identity">
                      <p className="rates-desk__category">{normalizeCategory(rate.category)}</p>
                      <h3><MaterialLabel material={rate.material} grade={rate.grade} /></h3>
                      {rate.description && <p className="rates-desk__description">{rate.description}</p>}
                      <RateFreshnessDetails rate={rate} language={language} compact />
                    </div>
                    <div className="rates-desk__price">
                      {current || recorded ? (
                        <p className="rates-desk__amount">
                          {money.format(rate.rate)} <small><span aria-hidden="true">/ </span><span className="sr-only">per </span>{rate.unit}</small>
                        </p>
                      ) : (
                        <p className="rates-desk__unavailable" lang={language}>{t.requestCurrentQuote}</p>
                      )}
                      {recorded && <p className="mt-2 text-xs text-muted-foreground">Last recorded price · confirm current rate</p>}
                      {trend && <WeeklyTrend trend={trend} unit={rate.unit} />}
                    </div>
                    <div className="rates-desk__quantity">
                      {current && <QuantityInput rate={rate} />}
                      <a className="inline-flex items-center min-h-11 text-sm font-semibold text-primary underline underline-offset-4" href={whatsappUrl(
                        'Hello KN TRADERS, please confirm your current buying rate for ' +
                        rate.material + (rate.grade ? ' (' + rate.grade + ')' : '') +
                        ' per ' + rate.unit + '. I will share the quantity, condition and collection location.'
                      )} target="_blank" rel="noopener noreferrer">Ask about {rate.material}</a>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        {rates.length > 0 && <RateFreshnessPolicy language={language} />}
        <CatalogPagination catalog={catalog} />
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
              <h1 id="rates-title">Scrap rates per kg</h1>
              <p>Check material grades and published buying rates from KN TRADERS, Pattambi. Estimate your lot and request a quotation for your location.</p>
              <Link className="rates-desk__pickup" to="/booking">
                <Truck size={18} aria-hidden="true" />
                Get a scrap quotation
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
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
          <nav aria-label="Scrap rate tools" className="flex flex-wrap gap-x-6 gap-y-2 py-5 text-sm font-semibold">
            <a className="min-h-11 inline-flex items-center text-primary underline underline-offset-4" href="#listed-rates">Compare materials &amp; estimate value</a>
            <a className="min-h-11 inline-flex items-center text-primary underline underline-offset-4" href="#rates-guide-heading">Understand material grades</a>
            <a className="min-h-11 inline-flex items-center text-primary underline underline-offset-4" href={whatsappUrl('KN TRADERS scrap rates and calculator: https://kntraders.com/rates\nCheck each material’s update date, grade and unit. Final buying rates require confirmation.')} target="_blank" rel="noopener noreferrer">Share rates on WhatsApp</a>
          </nav>
          <div className="rates-desk__pin"><PinEnquiry /></div>
          <div className="rates-desk__intro"><RatesIntroContent /></div>
        </div>
        <RatesGuideContent />
      </main>
    </div>
  );
}
