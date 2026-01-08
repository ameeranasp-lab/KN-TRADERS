import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Search, TrendingUp, Bell, RefreshCw } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "@/hooks/use-toast";
import logo from "@/assets/kn-traders-logo.png";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";

interface ScrapRate {
  id: string;
  material: string;
  category: string;
  rate: number;
  unit: string;
  trend: "up" | "down" | "stable";
  lastUpdated: string;
}

export default function RatesPage() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");

  useDocumentMeta({
    title: "Current Scrap Rates - Metal, Copper, Aluminium Prices | KN Traders",
    description: "Check today's live scrap prices for copper, aluminium, brass, steel, iron, paper, plastic, and electronics. Real-time updated rates from KN Traders, Pattambi.",
    keywords: "scrap rates today, copper price per kg, aluminium scrap rate, brass price kerala, steel scrap rate",
    canonicalUrl: "https://kntraders.lovable.app/rates"
  });
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [rates, setRates] = useState<ScrapRate[]>([
    {
      id: "1",
      material: "Aluminum Cans",
      category: "Metal",
      rate: 120,
      unit: "per kg",
      trend: "up",
      lastUpdated: "2 mins ago"
    },
    {
      id: "2",
      material: "Copper Wire",
      category: "Metal",
      rate: 650,
      unit: "per kg",
      trend: "up",
      lastUpdated: "5 mins ago"
    },
    {
      id: "3",
      material: "Steel",
      category: "Metal",
      rate: 45,
      unit: "per kg",
      trend: "stable",
      lastUpdated: "8 mins ago"
    },
    {
      id: "4",
      material: "Brass",
      category: "Metal",
      rate: 380,
      unit: "per kg",
      trend: "down",
      lastUpdated: "3 mins ago"
    },
    {
      id: "5",
      material: "Iron",
      category: "Metal",
      rate: 28,
      unit: "per kg",
      trend: "stable",
      lastUpdated: "1 min ago"
    },
    {
      id: "6",
      material: "Newspaper",
      category: "Paper",
      rate: 12,
      unit: "per kg",
      trend: "up",
      lastUpdated: "4 mins ago"
    },
    {
      id: "7",
      material: "Cardboard",
      category: "Paper",
      rate: 8,
      unit: "per kg",
      trend: "stable",
      lastUpdated: "6 mins ago"
    },
    {
      id: "8",
      material: "Books",
      category: "Paper",
      rate: 10,
      unit: "per kg",
      trend: "up",
      lastUpdated: "3 mins ago"
    },
    {
      id: "9",
      material: "PET Bottles",
      category: "Plastic",
      rate: 18,
      unit: "per kg",
      trend: "up",
      lastUpdated: "2 mins ago"
    },
    {
      id: "10",
      material: "Plastic Containers",
      category: "Plastic",
      rate: 15,
      unit: "per kg",
      trend: "stable",
      lastUpdated: "7 mins ago"
    },
    {
      id: "11",
      material: "Mobile Phones",
      category: "Electronics",
      rate: 500,
      unit: "per piece",
      trend: "up",
      lastUpdated: "1 min ago"
    },
    {
      id: "12",
      material: "Laptops",
      category: "Electronics",
      rate: 2500,
      unit: "per piece",
      trend: "stable",
      lastUpdated: "5 mins ago"
    }
  ]);

  const categories = ["All", "Metal", "Paper", "Plastic", "Electronics"];

  const filteredRates = rates.filter(rate => {
    const matchesSearch = rate.material.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "All" || rate.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "up":
        return <TrendingUp className="w-4 h-4 text-green-500" />;
      case "down":
        return <TrendingUp className="w-4 h-4 text-red-500 rotate-180" />;
      default:
        return <div className="w-4 h-4 bg-gray-400 rounded-full" />;
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case "up":
        return "text-green-500";
      case "down":
        return "text-red-500";
      default:
        return "text-gray-500";
    }
  };

  const refreshRates = () => {
    // Simulate rate updates
    const updatedRates = rates.map(rate => ({
      ...rate,
      rate: Math.max(1, rate.rate + Math.floor(Math.random() * 10) - 5),
      trend: ["up", "down", "stable"][Math.floor(Math.random() * 3)] as "up" | "down" | "stable",
      lastUpdated: "Just now"
    }));
    
    setRates(updatedRates);
    toast({
      title: "Rates Updated! 🔄",
      description: "Latest scrap rates have been refreshed.",
    });
  };

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.7) { // 30% chance of update
        const randomIndex = Math.floor(Math.random() * rates.length);
        const updatedRates = [...rates];
        updatedRates[randomIndex] = {
          ...updatedRates[randomIndex],
          rate: Math.max(1, updatedRates[randomIndex].rate + Math.floor(Math.random() * 6) - 3),
          lastUpdated: "Just now"
        };
        setRates(updatedRates);
        
        toast({
          title: "Rate Alert! 📊",
          description: `${updatedRates[randomIndex].material} rate updated to ₹${updatedRates[randomIndex].rate}`,
        });
      }
    }, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, [rates]);

  return (
    <div className="min-h-screen" style={{
      background: "linear-gradient(135deg, #ff8c00 0%, #ffa500 25%, #ffffff 50%, #ffa500 75%, #ff8c00 100%)"
    }}>
      {/* Header */}
      <header className="bg-white/95 backdrop-blur-sm shadow-lg border-b-4 border-orange-400">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => navigate('/')}
                className="text-orange-600 hover:bg-orange-100"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <img src={logo} alt="KN Traders Logo" className="h-12 w-auto" />
              <div>
                <h1 className="text-2xl font-bold text-orange-800">KN TRADERS</h1>
                <p className="text-sm text-orange-600">Live Scrap Rates</p>
              </div>
            </div>
            <Button 
              variant="outline" 
              onClick={refreshRates}
              className="border-orange-400 text-orange-600 hover:bg-orange-50"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>
      </header>

      <section className="py-8">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-orange-800 mb-4">Current Scrap Rates</h2>
            <p className="text-orange-700">Real-time updated prices for all scrap materials</p>
            <Badge className="mt-2 bg-green-500 text-white">
              <Bell className="w-3 h-3 mr-1" />
              Live Updates Enabled
            </Badge>
          </div>

          {/* Search and Filter */}
          <div className="max-w-4xl mx-auto mb-8">
            <Card className="bg-white/80 backdrop-blur-sm border-orange-200">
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
                      <Button
                        key={category}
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
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Rates Grid */}
          <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRates.map((rate) => (
              <Card key={rate.id} className="bg-white/90 backdrop-blur-sm border-orange-200 hover:shadow-lg transition-all duration-200 hover:scale-105">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg text-orange-800">{rate.material}</CardTitle>
                      <Badge variant="secondary" className="mt-1 text-xs bg-orange-100 text-orange-600">
                        {rate.category}
                      </Badge>
                    </div>
                    {getTrendIcon(rate.trend)}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-baseline justify-between">
                      <div>
                        <span className="text-2xl font-bold text-orange-800">₹{rate.rate}</span>
                        <span className="text-sm text-orange-600 ml-1">{rate.unit}</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-500">Updated {rate.lastUpdated}</span>
                      <span className={`font-medium ${getTrendColor(rate.trend)}`}>
                        {rate.trend === "up" ? "↗ Rising" : rate.trend === "down" ? "↘ Falling" : "→ Stable"}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredRates.length === 0 && (
            <div className="text-center py-12">
              <div className="bg-white/80 backdrop-blur-sm rounded-lg p-8 max-w-md mx-auto border-orange-200 border">
                <Search className="w-12 h-12 mx-auto mb-4 text-orange-400" />
                <h3 className="text-lg font-semibold text-orange-800 mb-2">No materials found</h3>
                <p className="text-orange-600">Try adjusting your search or filter criteria</p>
              </div>
            </div>
          )}

          {/* Rate Update Notice */}
          <div className="max-w-4xl mx-auto mt-8">
            <Card className="bg-gradient-to-r from-orange-50 to-white border-orange-200">
              <CardContent className="p-6 text-center">
                <Bell className="w-8 h-8 mx-auto mb-3 text-orange-500" />
                <h3 className="font-semibold text-orange-800 mb-2">Real-time Rate Updates</h3>
                <p className="text-sm text-orange-600">
                  Rates are automatically updated every few minutes. You'll receive notifications when prices change significantly.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}