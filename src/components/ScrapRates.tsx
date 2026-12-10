import { useRateCatalog, RateControls, CatalogPagination } from '@/components/scrap/RateControls';
import MaterialRateGrid from '@/components/scrap/MaterialRateGrid';
import { RateFreshnessPolicy } from '@/components/scrap/RateFreshnessDetails';
import { useScrapExperience } from '@/components/scrap/ScrapExperience';
import { Button } from '@/components/ui/button';
import PriceChat from '@/components/PriceChat';
import { useFeature } from '@/hooks/useSiteSettings';
import { useRateHistory } from '@/hooks/useRateHistory';
import RateHistoryChart from '@/components/RateHistoryChart';
import { buildPublicScrapCatalog } from '@/lib/publicScrapCatalog';

function ScrapRateCatalogue() {
  const { language, rates, ratesLoading, ratesError, refreshRates } = useScrapExperience();
  const { history, isLoading: historyLoading, isTruncated } = useRateHistory();
  const showChart = useFeature('rateHistoryChart');
  const catalog = useRateCatalog(buildPublicScrapCatalog(rates));

  return (
    <section id="scrap-rates" className="relative py-10 md:py-16 bg-background" aria-labelledby="scrap-rates-heading">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8 md:mb-12">
          <h2 id="scrap-rates-heading" className="text-2xl sm:text-3xl font-bold">Scrap materials and rates</h2>
          <p className="text-sm sm:text-base text-muted-foreground mt-3">
            Compare buying rates by material and enter a quantity to estimate your scrap value.
          </p>
          <div className="mt-4 empty:hidden"><PriceChat inline /></div>
        </div>
        <RateControls catalog={catalog} />
        {ratesError && (
          <div role="alert" className="my-4 p-4 rounded-lg border border-border bg-accent/30">
            <p className="text-sm">{ratesError}</p>
            <Button variant="outline" className="mt-3" onClick={() => void refreshRates()}>Retry rates</Button>
          </div>
        )}
        {catalog.matches.length === 0 ? (
          <p className="py-8 text-center text-muted-foreground" role="status">No materials match your filters.</p>
        ) : (
          <MaterialRateGrid
            materials={catalog.visible}
            history={historyLoading || isTruncated ? [] : history}
            loading={ratesLoading}
            allowUnpricedPickup
          />
        )}
        <CatalogPagination catalog={catalog} />
        {rates.length > 0 && <RateFreshnessPolicy language={language} />}
        {showChart && rates.length > 0 && (
          <div className="mt-8 md:mt-12"><RateHistoryChart availableMaterials={rates} /></div>
        )}
      </div>
    </section>
  );
}

export default function ScrapRates() {
  return useFeature('showRates') ? <ScrapRateCatalogue /> : null;
}
