import { matchesMetal, type MetalPage } from '../data/metalRates';
import MetalLinks from '../components/MetalLinks';
import { materialFamily } from '../lib/materialGrouping';
import type { ScrapRate } from '../data/scrapRates';

function scoped(rows: ScrapRate[], page?: MetalPage) {
  return page ? rows.filter(row => matchesMetal(page, materialFamily(row), row.grade ?? '')) : rows;
}
import MaterialShortlist, { SaveMaterialButton, useMaterialShortlist } from '../components/scrap/MaterialShortlist';
import { Localized } from '../lib/siteLanguage';
import MaterialPhotoAssistant from '@/components/MaterialPhotoAssistant';
import { groupMaterialRates } from '@/lib/materialGrouping';
import MaterialPriceGraph from '@/components/MaterialPriceGraph';
import ScrapRateGuidance from '@/components/ScrapRateGuidance';
import { Activity, RefreshCw, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import BrandMark from '@/components/BrandMark';
import RateComparisonChart from '@/components/RateComparisonChart';
import RateHistoryChart from '@/components/RateHistoryChart';
import { RateControls, useRateCatalog } from '@/components/scrap/RateControls';
import {
  LanguageToggle,
  MaterialLabel,
  WeeklyTrend,
  useScrapExperience,
} from '@/components/scrap/ScrapExperience';
import { useRateHistory } from '@/hooks/useRateHistory';
import { useFeature } from '@/hooks/useSiteSettings';
import { canDisplayRecordedRate, canEstimateRate } from '@/lib/rateFreshness';
import { normalizeCategory, seriesKey, weekTrend } from '@/lib/scrapUx';
import { allMaterialListings } from '@/lib/materialListings';
import { publishedBenchmark } from '@/lib/publishedBenchmark';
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

function PublishedRates({ page }: { page?: MetalPage }) {
  const { language, t, rates: feed, ratesLoading, ratesError } = useScrapExperience();
  const rates = scoped(feed, page);
  const { history, isLoading: historyLoading, isTruncated } = useRateHistory();
  const showChart = useFeature('rateHistoryChart');
  const allListings = allMaterialListings(feed);
  const listings = scoped(allListings, page);
  const shortlist = useMaterialShortlist();
  const catalog = useRateCatalog(listings);
  const now = Date.now();
  const families = groupMaterialRates(catalog.matches);

  return <Localized>{(
    <>
      <section className="rates-desk__catalog" aria-labelledby="listed-rates">
        <div className="rates-desk__catalog-heading">
          <h2 id="listed-rates">{page ? page.name + ' grades and rates' : 'All materials & scrap rates'}</h2>
          <LanguageToggle />
        </div>
        <MaterialPhotoAssistant />
        <MaterialShortlist rates={allListings} shortlist={shortlist} />
        <Link to="/materials" className="mb-4 inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-4">Explore material grades</Link>
        {listings.length > 0 && <RateControls catalog={{ ...catalog, visible: catalog.matches }} compact />}
        {ratesError && (
          <p className="rates-desk__notice" role="alert">
            Published prices could not be verified. You can still request a quotation for any listed material.
          </p>
        )}
        {ratesLoading && rates.length === 0 && <p className="rates-desk__notice" role="status">Loading published rates…</p>}
        {!ratesLoading && !ratesError && rates.length === 0 && (
          <p className="rates-desk__notice" role="status">Current prices require team confirmation. All materials remain available for quotation requests.</p>
        )}
        {catalog.matches.length === 0 && (
          <p className="rates-desk__notice" role="status">No materials match your filters.</p>
        )}
        <p className="mb-4 text-sm text-muted-foreground">Prices appear when published by KN TRADERS. Choose Pickup to send your material details for assessment.</p>
        {showChart && <RateComparisonChart rates={catalog.matches} />}
        {catalog.matches.length > 0 && (
          <div className="rates-desk__list-shell">
            <nav className="mb-6 flex flex-wrap gap-2" aria-label="Jump to material family">{families.map(family => <a className="rounded-full border px-3 py-2 text-sm" href={`#${family.id}`} key={family.id}>{page?.name ?? family.name} ({family.rates.length})</a>)}</nav>
            {families.map(family => <section className="mb-8 scroll-mt-20" key={family.id} aria-labelledby={family.id}>
            <h3 className="mb-3 rounded-lg bg-primary/10 px-4 py-3 text-xl font-semibold" id={family.id}>{page?.name ?? family.name} <span className="text-sm font-normal">· {family.rates.length} listings</span></h3>
            <ul className="rates-desk__list" aria-label={`${page?.name ?? family.name} buying rates`}>
              {family.rates.map(rate => {
                const current = canEstimateRate(rate, now);
                const benchmark = publishedBenchmark(rate, now);
                const recorded = !current && canDisplayRecordedRate(rate, now);
                const key = seriesKey(rate.material, rate.unit, rate.grade, rate.id);
                const source = historyLoading || isTruncated
                  ? undefined
                  : history.find(series => seriesKey(series.material, series.unit, series.grade, series.rateId) === key);
                const trend = weekTrend(source, rate, now);
                return (
                  <li className="rates-desk__rate" key={rate.id}>
                    <div className="rates-desk__identity">
                      <p className="rates-desk__category">{normalizeCategory(rate.category)}</p>
                      <h4><MaterialLabel material={rate.material} grade={rate.grade} /></h4>
                    </div>
                    <div className="rates-desk__price">
                      {current || recorded ? (
                        <p className="rates-desk__amount">
                          {money.format(rate.rate)} <small><span aria-hidden="true">/ </span><span className="sr-only">per </span>{rate.unit}</small>
                        </p>
                      ) : (
                        <p className="rates-desk__unavailable" lang={language}>{rate.id.startsWith('catalogue-') && language === 'en' ? 'Request current quote' : t.requestCurrentQuote}</p>
                      )}
                      {canDisplayRecordedRate(rate, now) && <p className="mt-2 text-xs text-muted-foreground">{recorded ? 'Recorded' : 'Updated'} <time dateTime={rate.lastUpdated} title={publicationDate.format(new Date(rate.lastUpdated!)) + ' IST'}>{new Date(rate.lastUpdated!).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric' })}</time></p>}
                      {benchmark && <details className="mt-2 text-xs text-muted-foreground"><summary className="cursor-pointer py-2">{benchmark.premiumPercent}% above observed reference</summary><p><a className="underline" href={benchmark.url} target="_blank" rel="noopener noreferrer">{benchmark.source} · {benchmark.city}</a> {money.format(benchmark.rate)}/{rate.unit}, observed {publicationDate.format(new Date(benchmark.observedAt))} IST. Final quotation and collection terms require confirmation.</p></details>}
                      {trend && <WeeklyTrend trend={trend} unit={rate.unit} />}
                    </div>
                    <div className="rates-desk__quantity flex flex-wrap gap-2">
                      <SaveMaterialButton rate={rate} shortlist={shortlist} />
                      <Link className="rates-desk__pickup-action" aria-label={`Request pickup for ${rate.material}${rate.grade ? ' · ' + rate.grade : ''}`} to="/booking" state={{ quoteMaterial: rate.material + (rate.grade ? ' · ' + rate.grade : '') }}>
                        <Truck size={18} aria-hidden="true" />
                        <span>Pickup</span>
                      </Link>
                    </div>
                    {showChart && <MaterialPriceGraph material={rate.material + (rate.grade ? ' · ' + rate.grade : '')} unit={rate.unit} points={source?.data ?? []} loading={historyLoading} incomplete={isTruncated} />}
                  </li>
                );
              })}
            </ul>
            </section>)}
          </div>
        )}
        {rates.length > 0 && <p className="mt-4 text-xs text-muted-foreground">Recorded prices are indicative. Confirm the current rate, grade, weight and collection arrangements with our team.</p>}
      </section>
      {showChart && rates.length > 0 && (
        <details className="rates-desk__history"><summary className="cursor-pointer min-h-11 py-3 font-semibold">View price history · 7 / 30 days</summary><RateHistoryChart availableMaterials={rates} /></details>
      )}
    </>
  )}</Localized>;
}

export default function RatesPage({ page }: { page?: MetalPage }) {
  const { rates: feed, ratesLoading, ratesError, refreshRates } = useScrapExperience();
  const rates = scoped(feed, page);
  const showRates = useFeature('showRates');
  const now = Date.now();
  const currentRates = rates.filter(rate => canEstimateRate(rate, now));
  const latest = rates.filter(rate => canDisplayRecordedRate(rate, now)).reduce((timestamp, rate) => Math.max(timestamp, Date.parse(rate.lastUpdated ?? '')), 0);
  const status = currentRates.length
    ? `${currentRates.length} current ${currentRates.length === 1 ? 'rate' : 'rates'}`
    : ratesLoading ? 'Loading rates' : ratesError ? 'Rates unavailable' : rates.length ? `${rates.length} recorded prices` : 'No published rates';

  return <Localized>{(
    <div className="rates-desk">
      <a className="corporate-skip" href="#rates-main">Skip to content</a>
      <header className="quiet-public-header border-b"><div className="rates-desk__frame flex items-center justify-between gap-4 py-4"><Link to="/" aria-label="KN TRADERS home"><BrandMark className="kn-brand-header" /></Link><Link to="/booking" className="rates-desk__pickup"><Truck size={18} aria-hidden="true" /><span>Pickup</span></Link></div></header>
      <main id="rates-main" tabIndex={-1}>
        <section className="rates-desk__masthead" aria-labelledby="rates-title">
          <div className="rates-desk__frame rates-desk__hero">
            <div>
              <h1 id="rates-title">{page?.label ?? 'Scrap rates'}</h1>
              <p>{page?.description ?? "Browse material families and their grades. Request a pickup anywhere in India—we coordinate with the nearest available team after reviewing your material and location."}</p>
            </div>
            {showRates && (
              <div className="rates-desk__publication">
                <div role="status">
                  <p className="rates-desk__publication-status" data-current={currentRates.length > 0}>
                    <Activity size={17} aria-hidden="true" />
                    {status}
                  </p>
                  {latest > 0 && (
                    <p className="rates-desk__publication-date">Latest recorded update <time dateTime={new Date(latest).toISOString()}>{publicationDate.format(latest)} IST</time></p>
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
          <MetalLinks page={page} />
          {showRates ? <PublishedRates page={page} /> : (
            <section className="rates-desk__notice rates-desk__catalog" aria-labelledby="rates-paused">
              <h2 id="rates-paused">Rates are temporarily unavailable</h2>
              <p>You can still send a pickup request with your material, weight and location.</p>
            </section>
          )}
          <ScrapRateGuidance />
        </div>
      </main>
    </div>
  )}</Localized>;
}

