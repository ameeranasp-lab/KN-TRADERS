import { useRateCatalog, RateControls, CatalogPagination } from "@/components/scrap/RateControls";
import { normalizeCategory, seriesKey, weekTrend } from "@/lib/scrapUx";
import { useRateHistory } from "@/hooks/useRateHistory";
import { QuantityInput, MaterialLabel, WeeklyTrend, useScrapExperience } from "@/components/scrap/ScrapExperience";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ShieldCheck } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useFeature } from "@/hooks/useSiteSettings";
import RateHistoryChart from "@/components/RateHistoryChart";
import { canEstimateRate } from '@/lib/rateFreshness';
import RateFreshnessDetails, { RateFreshnessPolicy } from './scrap/RateFreshnessDetails';

// Animation variants
const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] as const }
  }
};

const staggerChildren = {
  hidden: { opacity: 1 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 }
  }
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { 
    opacity: 1, 
    scale: 1,
    transition: { duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] as const }
  }
};

export default function ScrapRates() {
  const { openQuote, t, language, rates, ratesLoading, ratesError, refreshRates } = useScrapExperience();
  const { history, isLoading: historyLoading, isTruncated } = useRateHistory();
  const trendFor = (rate: typeof rates[0]) => historyLoading || isTruncated ? null : weekTrend(history.find(h => seriesKey(h.material, h.unit,h.grade,h.rateId) === seriesKey(rate.material, rate.unit,rate.grade,rate.id)), rate);
  
  const showRates = useFeature("showRates");
  const showChart = useFeature("rateHistoryChart");
  const cinematic = useFeature("cinematicAnimations");


  const catalog = useRateCatalog(rates);
  const filteredRates = catalog.matches;


  if (!showRates) return null;

  return (
    <section id="scrap-rates" className="relative py-10 md:py-16 overflow-hidden bg-background">
      {/* Cinematic background aurora */}
      {cinematic && <div className="aurora-bg" aria-hidden />}
      <div className="container mx-auto px-4 relative">
        <motion.div 
          className="text-center mb-8 md:mb-12"
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
        >
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3 mb-3 md:mb-4">
            <h2 className="text-2xl sm:text-3xl font-bold gradient-text">Scrap Rate Guide</h2>
          </div>
          <p className="text-sm sm:text-base text-muted-foreground mb-2 px-4">
            Indicative buying rates — confirm your final quote with our team
          </p>
          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground/70 mb-4 md:mb-6">
            <Badge variant="secondary" className="text-xs bg-success/10 text-success border border-success/20">
              <ShieldCheck className="w-3 h-3 mr-1" />
              Confirm Current Quote
            </Badge>
          </div>
          
        </motion.div>
        <RateFreshnessPolicy language={language} />
        <RateControls catalog={catalog} />
        {ratesLoading && <p role="status" className="py-6 text-center text-muted-foreground">Loading current rates…</p>}
        {ratesError && <div role="alert" className="my-4 p-4 rounded-lg border border-border bg-accent/30"><p className="text-sm">{ratesError}</p><Button variant="outline" className="mt-3" onClick={() => void refreshRates()}>Retry rates</Button></div>}
        {/* Rates Grid - Mobile optimized */}
        <motion.div 
          className="grid grid-cols-1 min-[380px]:grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-6"
          variants={staggerChildren}
          initial="hidden"
          animate="visible"
        >
          <AnimatePresence mode="popLayout">
            {catalog.visible.map((item, index) => (
              <motion.div
                key={item.id}
                layout
                variants={scaleIn}
                initial="hidden"
                animate="visible"
                exit={{ opacity: 0, scale: 0.8 }}
                whileTap={{ scale: 0.97 }}
                transition={{ delay: index * 0.02 }}
              >
                <Card className="shadow-soft hover:shadow-medium transition-shadow group cursor-pointer h-full">
                  <CardHeader className="pb-2 p-3 md:p-6 md:pb-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant="secondary" className="text-[10px] md:text-xs px-1.5 md:px-2">
                        {normalizeCategory(item.category)}
                      </Badge>
                      {trendFor(item) && <WeeklyTrend trend={trendFor(item)} unit={item.unit} />}
                    </div>
                    <CardTitle className="text-sm md:text-lg leading-tight"><MaterialLabel material={item.material} grade={item.grade} /></CardTitle>
                  </CardHeader>
                  <CardContent className="p-3 pt-0 md:p-6 md:pt-0">
                    <div className="flex items-end justify-between mb-1.5 md:mb-2">
                      <div>
                        <motion.div 
                          className="text-lg md:text-2xl font-bold text-foreground"
                          key={item.rate}
                          initial={{ scale: 1.1, opacity: 0.7 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.3 }}
                        >
                          {canEstimateRate(item) ? item.rate.toLocaleString('en-IN', {style:'currency',currency:'INR'}) : t.requestCurrentQuote}
                        </motion.div>
                        <div className="text-xs md:text-sm text-muted-foreground">per {item.unit}</div>
                      </div>
                    </div>
                    <p className="text-[10px] md:text-sm text-muted-foreground mb-2 md:mb-4 line-clamp-2">
                      {item.description}
                    </p>
                    <RateFreshnessDetails rate={item} language={language} />
                    <QuantityInput rate={item} />
                    <motion.div whileTap={{ scale: 0.95 }}>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="w-full min-h-11 h-auto py-2 mt-3 whitespace-normal text-xs md:text-sm group-hover:bg-primary group-hover:text-primary-foreground transition-colors"
                        onClick={() => openQuote(item)}
                      >
                        <span lang={language}>{t.sell}</span>
                      </Button>
                    </motion.div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        <CatalogPagination catalog={catalog} />

        {!ratesLoading && !ratesError && filteredRates.length === 0 && (
          <motion.div 
            className="text-center py-8 md:py-12"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <p className="text-muted-foreground text-sm md:text-base">No materials found matching your search.</p>
          </motion.div>
        )}

        {/* Rate History Chart */}
        {showChart && (
          <div className="mt-8 md:mt-12">
            <RateHistoryChart 
              availableMaterials={rates.map(r => ({ id:r.id,grade:r.grade,material: r.material, unit: r.unit }))}
            />
          </div>
        )}
      </div>
    </section>
  );
}

