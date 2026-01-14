import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, TrendingUp, TrendingDown, Minus, Sparkles, RefreshCw } from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface ScrapRate {
  id: string;
  category: string;
  material: string;
  rate: number;
  unit: string;
  trend: "up" | "down" | "stable";
  description: string;
}

const defaultScrapRates: ScrapRate[] = [
  // Metal - Premium Top Quality Rates
  { id: "1", category: "Metal", material: "Aluminium", rate: 195, unit: "kg", trend: "up", description: "Cans, foils, utensils" },
  { id: "2", category: "Metal", material: "Copper", rate: 720, unit: "kg", trend: "up", description: "Wires, pipes, coins" },
  { id: "3", category: "Metal", material: "Brass", rate: 450, unit: "kg", trend: "up", description: "Taps, decorative items" },
  { id: "4", category: "Metal", material: "Steel", rate: 48, unit: "kg", trend: "up", description: "Appliances, furniture" },
  { id: "5", category: "Metal", material: "Iron", rate: 32, unit: "kg", trend: "up", description: "Cast iron, gates, grills" },
  // Industrial - Premium Top Quality Rates
  { id: "6", category: "Industrial", material: "MS Scrap", rate: 38, unit: "kg", trend: "up", description: "Mild steel sheets, bars, angles" },
  { id: "7", category: "Industrial", material: "Transformers", rate: 65, unit: "kg", trend: "up", description: "Electrical transformers, cores" },
  { id: "8", category: "Industrial", material: "Machinery Scrap", rate: 48, unit: "kg", trend: "up", description: "Old machines, parts, motors" },
  { id: "9", category: "Industrial", material: "Industrial Cables", rate: 280, unit: "kg", trend: "up", description: "Power cables, armoured cables" },
  { id: "10", category: "Industrial", material: "Motors", rate: 85, unit: "kg", trend: "up", description: "Electric motors, pumps" },
  { id: "11", category: "Industrial", material: "Radiators", rate: 125, unit: "kg", trend: "up", description: "AC radiators, auto radiators" },
  { id: "12", category: "Industrial", material: "Lead Batteries", rate: 95, unit: "kg", trend: "up", description: "UPS batteries, auto batteries" },
  // Paper - Premium Top Quality Rates
  { id: "13", category: "Paper", material: "Newspaper", rate: 18, unit: "kg", trend: "up", description: "Old newspapers, magazines" },
  { id: "14", category: "Paper", material: "Cardboard", rate: 14, unit: "kg", trend: "up", description: "Boxes, packaging" },
  { id: "15", category: "Paper", material: "Books", rate: 16, unit: "kg", trend: "up", description: "Old books, notebooks" },
  { id: "16", category: "Paper", material: "Office Paper", rate: 22, unit: "kg", trend: "up", description: "A4 sheets, documents" },
  // Plastic - Premium Top Quality Rates
  { id: "17", category: "Plastic", material: "PET Bottles", rate: 28, unit: "kg", trend: "up", description: "Water bottles, containers" },
  { id: "18", category: "Plastic", material: "HDPE", rate: 35, unit: "kg", trend: "up", description: "Drums, pipes, containers" },
  { id: "19", category: "Plastic", material: "PVC", rate: 25, unit: "kg", trend: "up", description: "Pipes, cables, profiles" },
  // Electronics - Premium Top Quality Rates
  { id: "20", category: "Electronics", material: "Mobile Phones", rate: 250, unit: "piece", trend: "up", description: "Old smartphones, tablets" },
  { id: "21", category: "Electronics", material: "Laptops", rate: 1200, unit: "piece", trend: "up", description: "Old laptops, notebooks" },
  { id: "22", category: "Electronics", material: "Computer Scrap", rate: 65, unit: "kg", trend: "up", description: "CPUs, monitors, keyboards" },
  { id: "23", category: "Electronics", material: "PCB Boards", rate: 180, unit: "kg", trend: "up", description: "Circuit boards, motherboards" },
];

// Animation variants - defined inline with proper types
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
  const [scrapRates, setScrapRates] = useState<ScrapRate[]>(defaultScrapRates);
  const [isUpdatingRates, setIsUpdatingRates] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const navigate = useNavigate();

  // Load cached rates from localStorage on mount
  useEffect(() => {
    const cached = localStorage.getItem('scrapRates');
    const cachedTime = localStorage.getItem('scrapRatesUpdated');
    if (cached && cachedTime) {
      try {
        setScrapRates(JSON.parse(cached));
        setLastUpdated(new Date(cachedTime));
      } catch (e) {
        console.error('Failed to parse cached rates', e);
      }
    }
  }, []);

  const handleSellNow = (item: ScrapRate) => {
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

  const updateRatesWithAI = async () => {
    setIsUpdatingRates(true);
    try {
      const { data, error } = await supabase.functions.invoke('update-scrap-rates', {
        body: { currentRates: scrapRates }
      });

      if (error) {
        console.error('AI rate update error:', error);
        toast.error('Failed to update rates. Please try again.');
        return;
      }

      if (data?.rates) {
        setScrapRates(data.rates);
        setLastUpdated(new Date());
        localStorage.setItem('scrapRates', JSON.stringify(data.rates));
        localStorage.setItem('scrapRatesUpdated', new Date().toISOString());
        toast.success('Rates updated with latest market trends!', {
          description: 'Powered by AI market analysis'
        });
      }
    } catch (err) {
      console.error('Error updating rates:', err);
      toast.error('Failed to update rates');
    } finally {
      setIsUpdatingRates(false);
    }
  };

  const categories = ["All", ...Array.from(new Set(scrapRates.map(item => item.category)))];

  const filteredRates = scrapRates.filter(item => {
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
              disabled={isUpdatingRates}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-full bg-gradient-to-r from-primary/10 to-primary/20 text-primary hover:from-primary/20 hover:to-primary/30 transition-all disabled:opacity-50"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {isUpdatingRates ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              {isUpdatingRates ? 'Updating...' : 'AI Update'}
            </motion.button>
          </div>
          <p className="text-muted-foreground mb-2">
            Live rates updated with AI market analysis. Get the best value for your scrap materials.
          </p>
          {lastUpdated && (
            <p className="text-xs text-muted-foreground/70 mb-6">
              Last AI update: {lastUpdated.toLocaleString()}
            </p>
          )}
          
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
                          whileHover={{ scale: 1.1 }}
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
      </div>
    </section>
  );
}
