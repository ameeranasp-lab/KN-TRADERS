import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { useState } from "react";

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
  { id: "1", category: "Metal", material: "Aluminium", rate: 160, unit: "kg", trend: "up", description: "Cans, foils, utensils" },
  { id: "2", category: "Metal", material: "Copper", rate: 480, unit: "kg", trend: "up", description: "Wires, pipes, coins" },
  { id: "3", category: "Metal", material: "Brass", rate: 320, unit: "kg", trend: "stable", description: "Taps, decorative items" },
  { id: "4", category: "Metal", material: "Steel", rate: 35, unit: "kg", trend: "down", description: "Appliances, furniture" },
  { id: "5", category: "Paper", material: "Newspaper", rate: 12, unit: "kg", trend: "stable", description: "Old newspapers, magazines" },
  { id: "6", category: "Paper", material: "Cardboard", rate: 8, unit: "kg", trend: "up", description: "Boxes, packaging" },
  { id: "7", category: "Plastic", material: "PET Bottles", rate: 18, unit: "kg", trend: "up", description: "Water bottles, containers" },
  { id: "8", category: "Electronics", material: "Mobile Phones", rate: 150, unit: "piece", trend: "up", description: "Old smartphones, tablets" },
];

export default function ScrapRates() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = ["All", ...Array.from(new Set(scrapRates.map(item => item.category)))];

  const filteredRates = scrapRates.filter(item => {
    const matchesSearch = item.material.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "up": return <TrendingUp className="w-4 h-4 text-success" />;
      case "down": return <TrendingDown className="w-4 h-4 text-destructive" />;
      default: return <Minus className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case "up": return "text-success";
      case "down": return "text-destructive";
      default: return "text-muted-foreground";
    }
  };

  return (
    <section className="py-16 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12 animate-fade-in">
          <h2 className="text-3xl font-bold mb-4">Today's Scrap Rates</h2>
          <p className="text-muted-foreground mb-8">
            Live rates updated every hour. Get the best value for your scrap materials.
          </p>
          
          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row gap-4 max-w-2xl mx-auto mb-8">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search materials..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* Rates Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredRates.map((item, index) => (
            <Card 
              key={item.id} 
              className="shadow-soft hover:shadow-medium transition-spring animate-scale-in group cursor-pointer"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <Badge variant="secondary" className="text-xs">
                    {item.category}
                  </Badge>
                  {getTrendIcon(item.trend)}
                </div>
                <CardTitle className="text-lg">{item.material}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-end justify-between mb-2">
                  <div>
                    <div className={`text-2xl font-bold ${getTrendColor(item.trend)}`}>
                      ₹{item.rate}
                    </div>
                    <div className="text-sm text-muted-foreground">per {item.unit}</div>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mb-4">
                  {item.description}
                </p>
                <Button variant="outline" size="sm" className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  Book Now
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredRates.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No materials found matching your search.</p>
          </div>
        )}
      </div>
    </section>
  );
}