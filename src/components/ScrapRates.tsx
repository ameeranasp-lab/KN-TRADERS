import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, TrendingUp, TrendingDown, Minus, Sparkles, RefreshCw } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useScrapRates } from "@/hooks/useScrapRates";
import RateHistoryChart from "@/components/RateHistoryChart";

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
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const navigate = useNavigate();
  
  const { rates, isLoading, isAutoUpdating, lastUpdated, updateRatesWithAI, getTimeAgo } = useScrapRates();

  const handleSellNow = (item: typeof rates[0]) => {
    navigate("/booking", { 
      state: { 
        preselectedItem: {
          category: item.material,
          rate: item.rate,
          unit: item.unit
        }
      }
    });
  };

  const categories = ["All", ...Array.from(new Set(rates.map(item => item.category)))];

  const filteredRates = rates.filter(item => {
    const matchesSearch = item.material.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "up": return <TrendingUp className="w-4 h-4 text-green-500" />;
      case "down": return <TrendingDown className="w-4 h-4 text-red-500" />;
      default: return <Minus className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case "up": return "text-green-600";
      case "down": return "text-red-500";
      default: return "text-muted-foreground";
    }
  };

  return (
    <section className="py-16 bg-background">
      <div className="container mx-auto px-4">
        <motion.div 
          className="text-center mb-12"
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
        >
          <div className="flex items-center justify-center gap-2 mb-4">
            <h2 className="text-3xl font-bold">Today's Scrap Rates</h2>
            <motion.button
              onClick={updateRatesWithAI}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-full bg-gradient-to-r from-primary/10 to-primary/20 text-primary hover:from-primary/20 hover:to-primary/30 transition-all disabled:opacity-50"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {isLoading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              {isLoading ? 'Updating...' : 'AI Update'}
            </motion.button>
          </div>
          <p className="text-muted-foreground mb-2">
            Premium rates auto-updated with AI market analysis. Get the best value for your scrap materials.
          </p>
          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground/70 mb-6">
            {isAutoUpdating && (
              <motion.span 
                className="flex items-center gap-1 text-primary"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <RefreshCw className="w-3 h-3 animate-spin" />
                Auto-updating...
              </motion.span>
            )}
            {lastUpdated && !isAutoUpdating && (
              <span>Last AI update: {getTimeAgo(lastUpdated)}</span>
            )}
            <Badge variant="secondary" className="text-xs bg-green-100 text-green-700">
              <motion.span
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1.5"
              />
              Live
            </Badge>
          </div>
          
          {/* Search and Filter */}
          <motion.div 
            className="flex flex-col sm:flex-row gap-4 max-w-2xl mx-auto mb-8"
            variants={fadeInUp}
          >
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search materials..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex flex-wrap gap-2 justify-center">
              {categories.map((category) => (
                <motion.div 
                  key={category}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button
                    variant={selectedCategory === category ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedCategory(category)}
                  >
                    {category}
                  </Button>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </motion.div>

        {/* Rates Grid */}
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          variants={staggerChildren}
          initial="hidden"
          animate="visible"
        >
          <AnimatePresence mode="popLayout">
            {filteredRates.map((item, index) => (
              <motion.div
                key={item.id}
                layout
                variants={scaleIn}
                initial="hidden"
                animate="visible"
                exit={{ opacity: 0, scale: 0.8 }}
                whileHover={{ scale: 1.03, y: -5 }}
                whileTap={{ scale: 0.97 }}
                transition={{ delay: index * 0.02 }}
              >
                <Card className="shadow-soft hover:shadow-medium transition-shadow group cursor-pointer h-full">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <Badge variant="secondary" className="text-xs">
                        {item.category}
                      </Badge>
                      <motion.div
                        animate={item.trend === "up" ? { y: [0, -3, 0] } : item.trend === "down" ? { y: [0, 3, 0] } : {}}
                        transition={{ repeat: Infinity, duration: 1.5 }}
                      >
                        {getTrendIcon(item.trend)}
                      </motion.div>
                    </div>
                    <CardTitle className="text-lg">{item.material}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-end justify-between mb-2">
                      <div>
                        <motion.div 
                          className={`text-2xl font-bold ${getTrendColor(item.trend)}`}
                          key={item.rate}
                          initial={{ scale: 1.1, opacity: 0.7 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.3 }}
                        >
                          ₹{item.rate}
                        </motion.div>
                        <div className="text-sm text-muted-foreground">per {item.unit}</div>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mb-4">
                      {item.description}
                    </p>
                    <motion.div whileTap={{ scale: 0.95 }}>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors"
                        onClick={() => handleSellNow(item)}
                      >
                        Sell Now
                      </Button>
                    </motion.div>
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
            <p className="text-muted-foreground">No materials found matching your search.</p>
          </motion.div>
        )}

        {/* Rate History Chart */}
        <div className="mt-12">
          <RateHistoryChart 
            availableMaterials={rates.map(r => ({ material: r.material, unit: r.unit }))} 
          />
        </div>
      </div>
    </section>
  );
}
