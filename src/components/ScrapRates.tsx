import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, TrendingUp, TrendingDown, Minus, ArrowRight } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

interface ScrapRate {
  id: string;
  category: string;
  material: string;
  rate: number;
  unit: string;
  trend: "up" | "down" | "stable";
  description: string;
}

const scrapRates: ScrapRate[] = [
  // Metal
  { id: "1", category: "Metal", material: "Aluminium", rate: 160, unit: "kg", trend: "up", description: "Cans, foils, utensils" },
  { id: "2", category: "Metal", material: "Copper", rate: 480, unit: "kg", trend: "up", description: "Wires, pipes, coins" },
  { id: "3", category: "Metal", material: "Brass", rate: 320, unit: "kg", trend: "stable", description: "Taps, decorative items" },
  { id: "4", category: "Metal", material: "Steel", rate: 35, unit: "kg", trend: "down", description: "Appliances, furniture" },
  { id: "5", category: "Metal", material: "Iron", rate: 22, unit: "kg", trend: "stable", description: "Cast iron, gates, grills" },
  // Industrial
  { id: "6", category: "Industrial", material: "MS Scrap", rate: 28, unit: "kg", trend: "stable", description: "Mild steel sheets, bars, angles" },
  { id: "7", category: "Industrial", material: "Transformers", rate: 45, unit: "kg", trend: "up", description: "Electrical transformers, cores" },
  { id: "8", category: "Industrial", material: "Machinery Scrap", rate: 32, unit: "kg", trend: "stable", description: "Old machines, parts, motors" },
  { id: "9", category: "Industrial", material: "Industrial Cables", rate: 180, unit: "kg", trend: "up", description: "Power cables, armoured cables" },
  { id: "10", category: "Industrial", material: "Motors", rate: 55, unit: "kg", trend: "up", description: "Electric motors, pumps" },
  { id: "11", category: "Industrial", material: "Radiators", rate: 85, unit: "kg", trend: "stable", description: "AC radiators, auto radiators" },
  { id: "12", category: "Industrial", material: "Lead Batteries", rate: 65, unit: "kg", trend: "up", description: "UPS batteries, auto batteries" },
  // Paper
  { id: "13", category: "Paper", material: "Newspaper", rate: 12, unit: "kg", trend: "stable", description: "Old newspapers, magazines" },
  { id: "14", category: "Paper", material: "Cardboard", rate: 8, unit: "kg", trend: "up", description: "Boxes, packaging" },
  { id: "15", category: "Paper", material: "Books", rate: 10, unit: "kg", trend: "stable", description: "Old books, notebooks" },
  { id: "16", category: "Paper", material: "Office Paper", rate: 14, unit: "kg", trend: "up", description: "A4 sheets, documents" },
  // Plastic
  { id: "17", category: "Plastic", material: "PET Bottles", rate: 18, unit: "kg", trend: "up", description: "Water bottles, containers" },
  { id: "18", category: "Plastic", material: "HDPE", rate: 22, unit: "kg", trend: "stable", description: "Drums, pipes, containers" },
  { id: "19", category: "Plastic", material: "PVC", rate: 15, unit: "kg", trend: "stable", description: "Pipes, cables, profiles" },
  // Electronics
  { id: "20", category: "Electronics", material: "Mobile Phones", rate: 150, unit: "piece", trend: "up", description: "Old smartphones, tablets" },
  { id: "21", category: "Electronics", material: "Laptops", rate: 800, unit: "piece", trend: "up", description: "Old laptops, notebooks" },
  { id: "22", category: "Electronics", material: "Computer Scrap", rate: 40, unit: "kg", trend: "stable", description: "CPUs, monitors, keyboards" },
  { id: "23", category: "Electronics", material: "PCB Boards", rate: 120, unit: "kg", trend: "up", description: "Circuit boards, motherboards" },
];

export default function ScrapRates() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const navigate = useNavigate();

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

  const categories = ["All", ...Array.from(new Set(scrapRates.map(item => item.category)))];

  const filteredRates = scrapRates.filter(item => {
    const matchesSearch = item.material.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "up": return <TrendingUp className="w-4 h-4 text-primary" />;
      case "down": return <TrendingDown className="w-4 h-4 text-destructive" />;
      default: return <Minus className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case "up": return "text-primary";
      case "down": return "text-destructive";
      default: return "text-foreground";
    }
  };

  return (
    <section className="py-16 md:py-24 bg-card/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12 md:mb-16">
          <h2 className="text-2xl md:text-4xl font-bold mb-4 text-foreground animate-fade-in">
            Today's Scrap Rates
          </h2>
          <p className="text-muted-foreground mb-10 max-w-lg mx-auto animate-fade-in" style={{ animationDelay: '0.1s' }}>
            Live rates updated daily. Get the best value for your scrap materials.
          </p>
          
          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row gap-4 max-w-3xl mx-auto mb-10 animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search materials..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-11 bg-card border-border focus:border-primary h-12"
              />
            </div>
            <div className="flex flex-wrap gap-2 justify-center">
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(category)}
                  className="h-12"
                >
                  {category}
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* Rates Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
          {filteredRates.map((item, index) => (
            <Card 
              key={item.id} 
              className="bg-card border-border hover:border-primary/50 transition-all duration-300 group animate-scale-in"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <Badge variant="secondary" className="text-xs bg-muted text-muted-foreground">
                    {item.category}
                  </Badge>
                  {getTrendIcon(item.trend)}
                </div>
                <CardTitle className="text-lg text-foreground">{item.material}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-end justify-between mb-3">
                  <div>
                    <div className={`text-3xl font-bold ${getTrendColor(item.trend)}`}>
                      ₹{item.rate}
                    </div>
                    <div className="text-sm text-muted-foreground">per {item.unit}</div>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-4 line-clamp-1">
                  {item.description}
                </p>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary"
                  onClick={() => handleSellNow(item)}
                >
                  Sell Now
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredRates.length === 0 && (
          <div className="text-center py-16">
            <p className="text-muted-foreground">No materials found matching your search.</p>
          </div>
        )}
      </div>
    </section>
  );
}
