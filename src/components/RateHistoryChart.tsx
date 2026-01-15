import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { TrendingUp, BarChart3, Calendar } from "lucide-react";
import { useRateHistory } from "@/hooks/useRateHistory";
import { motion } from "framer-motion";
import { format } from "date-fns";

// Chart color palette
const COLORS = [
  "hsl(var(--primary))",
  "hsl(142, 76%, 36%)", // green
  "hsl(38, 92%, 50%)",  // orange
  "hsl(262, 83%, 58%)", // purple
  "hsl(199, 89%, 48%)", // blue
  "hsl(350, 89%, 60%)", // red
];

interface RateHistoryChartProps {
  availableMaterials: { material: string; unit: string }[];
}

export default function RateHistoryChart({ availableMaterials }: RateHistoryChartProps) {
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>([]);
  const { history, isLoading } = useRateHistory();

  // Get unique materials from history
  const materialsWithHistory = history.map(h => h.material);

  // Toggle material selection
  const toggleMaterial = (material: string) => {
    setSelectedMaterials(prev => {
      if (prev.includes(material)) {
        return prev.filter(m => m !== material);
      }
      if (prev.length >= 5) {
        return [...prev.slice(1), material]; // Replace oldest selection
      }
      return [...prev, material];
    });
  };

  // Prepare chart data - combine all selected materials into unified timeline
  const prepareChartData = () => {
    if (selectedMaterials.length === 0) return [];

    // Get all unique timestamps
    const allTimestamps = new Set<string>();
    selectedMaterials.forEach(material => {
      const materialHistory = history.find(h => h.material === material);
      materialHistory?.data.forEach(point => {
        // Round to hour for grouping
        const date = new Date(point.recorded_at);
        date.setMinutes(0, 0, 0);
        allTimestamps.add(date.toISOString());
      });
    });

    // Sort timestamps
    const sortedTimestamps = Array.from(allTimestamps).sort();

    // Build data points
    return sortedTimestamps.map(timestamp => {
      const dataPoint: any = {
        time: timestamp,
        label: format(new Date(timestamp), "MMM dd, HH:mm")
      };

      selectedMaterials.forEach(material => {
        const materialHistory = history.find(h => h.material === material);
        if (materialHistory) {
          // Find closest rate for this timestamp
          const closest = materialHistory.data.reduce((prev, curr) => {
            const prevDate = new Date(prev.recorded_at);
            const currDate = new Date(curr.recorded_at);
            const targetDate = new Date(timestamp);
            return Math.abs(currDate.getTime() - targetDate.getTime()) < Math.abs(prevDate.getTime() - targetDate.getTime())
              ? curr
              : prev;
          });
          dataPoint[material] = closest.rate;
        }
      });

      return dataPoint;
    });
  };

  const chartData = prepareChartData();

  // Calculate trend for selected materials
  const calculateTrend = (material: string) => {
    const materialHistory = history.find(h => h.material === material);
    if (!materialHistory || materialHistory.data.length < 2) return { change: 0, percentage: 0 };
    
    const firstRate = materialHistory.data[0].rate;
    const lastRate = materialHistory.data[materialHistory.data.length - 1].rate;
    const change = lastRate - firstRate;
    const percentage = ((change / firstRate) * 100).toFixed(1);
    
    return { change, percentage: Number(percentage) };
  };

  if (isLoading) {
    return (
      <Card className="shadow-soft">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-primary" />
            Rate History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-center justify-center">
            <div className="animate-pulse text-muted-foreground">Loading history...</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (materialsWithHistory.length === 0) {
    return (
      <Card className="shadow-soft">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-primary" />
            Rate History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex flex-col items-center justify-center text-muted-foreground">
            <Calendar className="w-12 h-12 mb-4 opacity-50" />
            <p>No rate history available yet.</p>
            <p className="text-sm">Rates are recorded automatically every 5 minutes.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="shadow-soft">
        <CardHeader className="pb-2 md:pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 md:gap-4">
            <CardTitle className="flex items-center gap-2 text-base md:text-xl">
              <BarChart3 className="w-4 h-4 md:w-5 md:h-5 text-primary" />
              Price Trends (Last 7 Days)
            </CardTitle>
            <Badge variant="outline" className="text-[10px] md:text-xs w-fit">
              <TrendingUp className="w-3 h-3 mr-1" />
              Select up to 5 materials
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="px-3 md:px-6">
          {/* Material Selection - Horizontal scroll on mobile */}
          <div className="flex gap-2 mb-4 md:mb-6 overflow-x-auto pb-2 hide-scrollbar snap-x snap-mandatory">
            {materialsWithHistory.map((material) => {
              const isSelected = selectedMaterials.includes(material);
              const colorIndex = selectedMaterials.indexOf(material);
              
              return (
                <Button
                  key={material}
                  variant={isSelected ? "default" : "outline"}
                  size="sm"
                  onClick={() => toggleMaterial(material)}
                  className="text-[10px] md:text-xs h-8 md:h-9 px-2 md:px-3 shrink-0 snap-start"
                  style={isSelected ? { backgroundColor: COLORS[colorIndex % COLORS.length] } : {}}
                >
                  {material}
                </Button>
              );
            })}
          </div>

          {/* Trend Badges for selected materials */}
          {selectedMaterials.length > 0 && (
            <div className="flex flex-wrap gap-2 md:gap-3 mb-3 md:mb-4">
              {selectedMaterials.map((material, index) => {
                const trend = calculateTrend(material);
                const isPositive = trend.percentage >= 0;
                
                return (
                  <Badge
                    key={material}
                    variant="secondary"
                    className="text-[10px] md:text-xs"
                    style={{ borderLeftColor: COLORS[index % COLORS.length], borderLeftWidth: 3 }}
                  >
                    {material}: 
                    <span className={isPositive ? "text-green-600 ml-1" : "text-red-500 ml-1"}>
                      {isPositive ? "+" : ""}{trend.percentage}%
                    </span>
                  </Badge>
                );
              })}
            </div>
          )}

          {/* Chart */}
          {selectedMaterials.length > 0 ? (
            <div className="h-56 md:h-80 -ml-2 md:ml-0">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis 
                    dataKey="label" 
                    tick={{ fontSize: 9 }} 
                    tickLine={false}
                    interval="preserveStartEnd"
                  />
                  <YAxis 
                    tick={{ fontSize: 9 }} 
                    tickLine={false}
                    tickFormatter={(value) => `₹${value}`}
                    width={45}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--background))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                      fontSize: '12px'
                    }}
                    formatter={(value: number, name: string) => [`₹${value}`, name]}
                  />
                  <Legend wrapperStyle={{ fontSize: '10px' }} />
                  {selectedMaterials.map((material, index) => (
                    <Line
                      key={material}
                      type="monotone"
                      dataKey={material}
                      stroke={COLORS[index % COLORS.length]}
                      strokeWidth={2}
                      dot={{ r: 2 }}
                      activeDot={{ r: 4 }}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-40 md:h-64 flex items-center justify-center text-muted-foreground border-2 border-dashed rounded-lg">
              <p className="text-xs md:text-base text-center px-4">Select materials above to view price trends</p>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
