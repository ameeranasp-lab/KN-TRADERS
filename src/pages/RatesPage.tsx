import { PinEnquiry } from "@/components/scrap/ScrapExperience";
import { useRateCatalog, RateControls, CatalogPagination } from "@/components/scrap/RateControls";
import { normalizeCategory, seriesKey, weekTrend, canEstimate } from "@/lib/scrapUx";
import { useRateHistory } from "@/hooks/useRateHistory";
import { QuantityInput, MaterialLabel, LanguageToggle, WeeklyTrend, useScrapExperience } from "@/components/scrap/ScrapExperience";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Search, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import logo from "@/assets/kn-traders-logo-new.png";
import { motion, AnimatePresence } from "framer-motion";
import { useFeature } from "@/hooks/useSiteSettings";
import RateHistoryChart from "@/components/RateHistoryChart";
import RatesGuideContent from "@/components/RatesGuideContent";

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

export default function RatesPage() {
  const navigate = useNavigate();
  const { openQuote, t, language, rates, ratesLoading: isLoading, ratesUpdatedAt: lastUpdated, ratesError, refreshRates } = useScrapExperience();
  const { history, isLoading: historyLoading, isTruncated } = useRateHistory();
  const trendFor = (rate: typeof rates[0]) => historyLoading || isTruncated ? null : weekTrend(history.find(h => seriesKey(h.material, h.unit) === seriesKey(rate.material, rate.unit)), rate);


  const showChart = useFeature("rateHistoryChart");
  const showRates = useFeature("showRates");


  const catalog = useRateCatalog(rates);
  const filteredRates = catalog.matches;


  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <motion.header 
        className="bg-white/95 backdrop-blur-sm shadow-lg border-b-4 border-primary"
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-2 md:gap-4 min-w-0">
              <motion.div whileTap={{ scale: 0.9 }}>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => navigate('/')}
                  className="text-accent-foreground hover:bg-accent"
                  aria-label="Go back to home"
                >
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </motion.div>
              <motion.img 
                src={logo} 
                alt="KN Traders - Scrap Buyers Across India"
                className="h-9 md:h-12 w-auto shrink-0"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.2 }}
              />
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
              >
                <h1 className="text-lg md:text-2xl font-bold text-foreground">KN TRADERS — Scrap Rates India</h1>
                <p className="text-sm text-accent-foreground">Compare material grades &amp; buying rates</p>
              </motion.div>
            </div>
            <div className="self-end sm:self-auto shrink-0"><LanguageToggle /></div>
          </div>
        </div>
      </motion.header>

      <PinEnquiry />
      {!showRates ? (
        <section className="py-16">
          <div className="container mx-auto px-4 max-w-2xl">
            <Card className="bg-white/90 border-border shadow-medium">
              <CardContent className="p-8 text-center space-y-2">
                <ShieldCheck className="w-8 h-8 mx-auto text-primary" />
                <h2 className="text-xl font-semibold text-foreground">Rates are temporarily unavailable</h2>
                <p className="text-sm text-accent-foreground">
                  We're updating our price list. Call or WhatsApp +91 94978 71067 for today's rates.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>
      ) : (
      <section className="py-8">
        <div className="container mx-auto px-4">
          <motion.div 
            className="text-center mb-8"
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
          >
            <h2 className="text-3xl font-bold text-foreground mb-4">Current Scrap Rates</h2>
            <p className="text-muted-foreground">Compare scrap prices per kg or the unit shown for copper, aluminium, brass, iron and steel. Confirm your material grade, quantity and location with our team.</p>
            <p className="text-sm text-muted-foreground mt-2">{isLoading ? "Loading rates…" : lastUpdated ? <>Latest price-list update: <time dateTime={lastUpdated.toISOString()}>{lastUpdated.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST</time></> : "Contact the team to confirm current rates."}</p>
            <div className="flex items-center justify-center gap-3 mt-3">
              <Badge className="bg-success text-success-foreground">
                <ShieldCheck className="w-3 h-3 mr-1" />
                Confirm Your Quote
              </Badge>
            </div>
          </motion.div>

          <div className="max-w-6xl mx-auto"><RateControls catalog={catalog} />{ratesError && <div role="alert" className="my-4 p-4 rounded-lg border bg-background"><p>{ratesError}</p><Button variant="outline" className="mt-3" onClick={() => void refreshRates()}>Retry rates</Button></div>}</div>
          {/* Rates Grid */}
          <motion.div 
            className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            variants={staggerChildren}
            initial="hidden"
            animate="visible"
          >
            <AnimatePresence mode="popLayout">
              {catalog.visible.map((rate, index) => (
                <motion.div
                  key={rate.id}
                  layout
                  variants={scaleIn}
                  initial="hidden"
                  animate="visible"
                  exit={{ opacity: 0, scale: 0.8 }}
                  whileHover={{ scale: 1.03, y: -5 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ delay: index * 0.02 }}
                >
                  <Card className="bg-white/90 backdrop-blur-sm border-border shadow-soft hover:shadow-medium transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-lg text-foreground"><MaterialLabel material={rate.material} /></CardTitle>
                          <Badge variant="secondary" className="mt-1 text-xs bg-accent text-accent-foreground">
                            {normalizeCategory(rate.category)}
                          </Badge>
                        </div>
                        {trendFor(rate) && <WeeklyTrend trend={trendFor(rate)} unit={rate.unit} />}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-baseline justify-between">
                          <div>
                            <motion.span 
                              className="text-lg md:text-2xl font-bold text-foreground"
                              key={rate.rate}
                              initial={{ scale: 1.2 }}
                              animate={{ scale: 1 }}
                              transition={{ duration: 0.3 }}
                            >
                              {canEstimate(rate.rate) ? rate.rate.toLocaleString('en-IN', {style:'currency',currency:'INR'}) : 'Request Current Quote'}
                            </motion.span>
                            <span className="text-sm text-accent-foreground ml-1">per {rate.unit}</span>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground">{rate.description}</p>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-gray-500">Listed rate</span>
                          <span className="font-medium text-success">
                            Confirm with team
                          </span>
                        </div>
                      </div>
                      {rate.lastUpdated && <p className="text-xs text-muted-foreground mt-3">Updated <time dateTime={rate.lastUpdated}>{new Date(rate.lastUpdated).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata'})}</time></p>}
                      <QuantityInput rate={rate} />
                      <Button variant="outline" className="mt-3 min-h-11 w-full h-auto py-2 whitespace-normal" onClick={() => openQuote(rate)} lang={language}>{t.sell}</Button>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>

          <CatalogPagination catalog={catalog} />

        {!isLoading && !ratesError && filteredRates.length === 0 && (
            <motion.div 
              className="text-center py-12"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="bg-white/80 backdrop-blur-sm rounded-lg p-8 max-w-md mx-auto border-border border shadow-medium">
                <Search className="w-12 h-12 mx-auto mb-4 text-primary" />
                <h3 className="text-lg font-semibold text-foreground mb-2">No materials found</h3>
                <p className="text-accent-foreground">Try adjusting your search or filter criteria</p>
              </div>
            </motion.div>
          )}

          {/* Rate History Chart */}
          {showChart && (
            <div className="max-w-6xl mx-auto mt-8">
              <RateHistoryChart 
                availableMaterials={rates.map(r => ({ material: r.material, unit: r.unit }))} 
              />
            </div>
          )}

          {/* Rate Update Notice */}
          <motion.div 
            className="max-w-4xl mx-auto mt-8"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card className="bg-gradient-to-r from-accent/40 to-background border-border shadow-soft">
              <CardContent className="p-6 text-center">
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <ShieldCheck className="w-8 h-8 mx-auto mb-3 text-success" />
                </motion.div>
                <h3 className="font-semibold text-foreground mb-2">Confirm Your Quote</h3>
                <p className="text-sm text-accent-foreground">
                  Quotes depend on the material grade, weight and collection requirements. Confirm the applicable rate with our team before arranging pickup.
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>
      )}

      <RatesGuideContent />
    </div>
  );
}

