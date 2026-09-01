import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Search, TrendingUp, TrendingDown, Minus, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import logo from "@/assets/kn-traders-logo-new.png";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { motion, AnimatePresence } from "framer-motion";
import { useScrapRates } from "@/hooks/useScrapRates";
import { useFeature } from "@/hooks/useSiteSettings";
import RateHistoryChart from "@/components/RateHistoryChart";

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
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  useDocumentMeta({
    title: "Today's Scrap Rates in Kerala | Copper ₹600/kg, Aluminium ₹140/kg | Fixed Prices",
    description: "Fixed scrap rates: Copper ₹600/kg, Aluminium ₹140/kg, Brass ₹380/kg, Iron ₹28/kg. Transparent scrap prices in Pattambi, Palakkad. Same price guaranteed across all screens!",
    keywords: "scrap rate today kerala, copper price per kg today, aluminium scrap rate kerala, brass price today, iron scrap rate, newspaper rate per kg, raddi rate today, e-waste price, steel scrap price, metal scrap rates palakkad",
    canonicalUrl: "https://sell-your-scrap.lovable.app/rates"
  });

  const { rates } = useScrapRates();
  const showChart = useFeature("rateHistoryChart");
  const showRates = useFeature("showRates");


  const categories = ["All", ...Array.from(new Set(rates.map(item => item.category)))];

  const filteredRates = rates.filter(rate => {
    const matchesSearch = rate.material.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         rate.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "All" || rate.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "up": return <TrendingUp className="w-4 h-4 text-green-500" />;
      case "down": return <TrendingDown className="w-4 h-4 text-red-500" />;
      default: return <Minus className="w-4 h-4 text-gray-400" />;
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case "up": return "text-green-500";
      case "down": return "text-red-500";
      default: return "text-gray-500";
    }
  };

  return (
    <div className="min-h-screen" style={{
      background: "linear-gradient(135deg, #ff8c00 0%, #ffa500 25%, #ffffff 50%, #ffa500 75%, #ff8c00 100%)"
    }}>
      {/* Header */}
      <motion.header 
        className="bg-white/95 backdrop-blur-sm shadow-lg border-b-4 border-orange-400"
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <motion.div whileTap={{ scale: 0.9 }}>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => navigate('/')}
                  className="text-orange-600 hover:bg-orange-100"
                  aria-label="Go back to home"
                >
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </motion.div>
              <motion.img 
                src={logo} 
                alt="KN Traders - Scrap Buyers in Kerala" 
                className="h-12 w-auto"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.2 }}
              />
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
              >
                <h1 className="text-2xl font-bold text-orange-800">KN TRADERS</h1>
                <p className="text-sm text-orange-600">Fixed Transparent Rates</p>
              </motion.div>
            </div>
          </div>
        </div>
      </motion.header>

      {!showRates ? (
        <section className="py-16">
          <div className="container mx-auto px-4 max-w-2xl">
            <Card className="bg-white/90 border-orange-200 shadow-medium">
              <CardContent className="p-8 text-center space-y-2">
                <ShieldCheck className="w-8 h-8 mx-auto text-orange-500" />
                <h2 className="text-xl font-semibold text-orange-800">Rates are temporarily unavailable</h2>
                <p className="text-sm text-orange-600">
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
            <h2 className="text-3xl font-bold text-orange-800 mb-4">Current Scrap Rates</h2>
            <p className="text-orange-700">Fixed, transparent prices — same on every screen.</p>
            <div className="flex items-center justify-center gap-3 mt-3">
              <Badge className="bg-success text-success-foreground">
                <ShieldCheck className="w-3 h-3 mr-1" />
                Fixed Price Guarantee
              </Badge>
            </div>
          </motion.div>

          {/* Search and Filter */}
          <motion.div 
            className="max-w-4xl mx-auto mb-8"
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
          >
            <Card className="bg-white/80 backdrop-blur-sm border-orange-200 shadow-medium">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-orange-400 w-4 h-4" />
                    <Input
                      placeholder="Search materials..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 border-orange-200 focus:border-orange-400"
                    />
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {categories.map((category) => (
                      <motion.div 
                        key={category}
                        whileTap={{ scale: 0.95 }}
                      >
                        <Button
                          variant={selectedCategory === category ? "default" : "outline"}
                          size="sm"
                          onClick={() => setSelectedCategory(category)}
                          className={selectedCategory === category 
                            ? "bg-orange-500 hover:bg-orange-600" 
                            : "border-orange-300 text-orange-600 hover:bg-orange-50"
                          }
                        >
                          {category}
                        </Button>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Rates Grid */}
          <motion.div 
            className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            variants={staggerChildren}
            initial="hidden"
            animate="visible"
          >
            <AnimatePresence mode="popLayout">
              {filteredRates.map((rate, index) => (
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
                  <Card className="bg-white/90 backdrop-blur-sm border-orange-200 shadow-soft hover:shadow-medium transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-lg text-orange-800">{rate.material}</CardTitle>
                          <Badge variant="secondary" className="mt-1 text-xs bg-orange-100 text-orange-600">
                            {rate.category}
                          </Badge>
                        </div>
                        <motion.div
                          animate={rate.trend === "up" ? { y: [0, -3, 0] } : rate.trend === "down" ? { y: [0, 3, 0] } : {}}
                          transition={{ repeat: Infinity, duration: 1.5 }}
                        >
                          {getTrendIcon(rate.trend)}
                        </motion.div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-baseline justify-between">
                          <div>
                            <motion.span 
                              className="text-2xl font-bold text-orange-800"
                              key={rate.rate}
                              initial={{ scale: 1.2, color: "#22c55e" }}
                              animate={{ scale: 1, color: "#9a3412" }}
                              transition={{ duration: 0.3 }}
                            >
                              ₹{rate.rate}
                            </motion.span>
                            <span className="text-sm text-orange-600 ml-1">per {rate.unit}</span>
                          </div>
                        </div>
                        <p className="text-sm text-orange-700/80">{rate.description}</p>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-gray-500">Fixed price</span>
                          <span className="font-medium text-success">
                            ✓ Guaranteed
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>

          {filteredRates.length === 0 && (
            <motion.div 
              className="text-center py-12"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="bg-white/80 backdrop-blur-sm rounded-lg p-8 max-w-md mx-auto border-orange-200 border shadow-medium">
                <Search className="w-12 h-12 mx-auto mb-4 text-orange-400" />
                <h3 className="text-lg font-semibold text-orange-800 mb-2">No materials found</h3>
                <p className="text-orange-600">Try adjusting your search or filter criteria</p>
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
            <Card className="bg-gradient-to-r from-orange-50 to-white border-orange-200 shadow-soft">
              <CardContent className="p-6 text-center">
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <ShieldCheck className="w-8 h-8 mx-auto mb-3 text-success" />
                </motion.div>
                <h3 className="font-semibold text-orange-800 mb-2">Fixed Price Guarantee</h3>
                <p className="text-sm text-orange-600">
                  These rates are the same on every page — homepage, rates page, and at booking. No surprises, no fluctuations.
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>
      )}

    </div>
  );
}
