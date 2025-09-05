import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Package, Plus } from "lucide-react";

interface ScrapItem {
  id: string;
  material: string;
  category: string;
  quantity: string;
  estimatedValue: number;
}

interface ScrapItemsListProps {
  scrapItems: ScrapItem[];
  onAddItem: () => void;
  onUpdateItem: (id: string, field: keyof ScrapItem, value: string) => void;
  onRemoveItem: (id: string) => void;
}

const scrapMaterials = [
  { category: "Metal", materials: ["Aluminium", "Copper", "Brass", "Steel", "Iron"] },
  { category: "Paper", materials: ["Newspaper", "Cardboard", "Books", "Magazines"] },
  { category: "Plastic", materials: ["PET Bottles", "Containers", "Bags", "Electronics Cases"] },
  { category: "Electronics", materials: ["Mobile Phones", "Laptops", "TVs", "Cables"] }
];

export default function ScrapItemsList({ 
  scrapItems, 
  onAddItem, 
  onUpdateItem, 
  onRemoveItem 
}: ScrapItemsListProps) {
  const totalEstimatedValue = scrapItems.reduce((total, item) => total + item.estimatedValue, 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="flex items-center gap-2">
          <Package className="w-4 h-4" />
          Scrap Materials
        </Label>
        <Button variant="outline" size="sm" onClick={onAddItem}>
          <Plus className="w-4 h-4 mr-2" />
          Add Item
        </Button>
      </div>

      {scrapItems.length === 0 ? (
        <div className="text-center py-8 bg-accent/30 rounded-lg border-2 border-dashed border-border">
          <Package className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
          <p className="text-muted-foreground mb-4">No items added yet</p>
          <Button variant="outline" onClick={onAddItem}>
            <Plus className="w-4 h-4 mr-2" />
            Add First Item
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {scrapItems.map((item) => (
            <div key={item.id} className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 border rounded-lg bg-card">
              <Select
                value={item.category}
                onValueChange={(value) => onUpdateItem(item.id, "category", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  {scrapMaterials.map((cat) => (
                    <SelectItem key={cat.category} value={cat.category}>
                      {cat.category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select
                value={item.material}
                onValueChange={(value) => onUpdateItem(item.id, "material", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Material" />
                </SelectTrigger>
                <SelectContent>
                  {scrapMaterials
                    .find(cat => cat.category === item.category)
                    ?.materials.map((material) => (
                      <SelectItem key={material} value={material}>
                        {material}
                      </SelectItem>
                    )) || []}
                </SelectContent>
              </Select>
              <Input
                placeholder="Quantity (kg/pieces)"
                value={item.quantity}
                onChange={(e) => onUpdateItem(item.id, "quantity", e.target.value)}
              />
              <Button
                variant="destructive"
                size="sm"
                onClick={() => onRemoveItem(item.id)}
              >
                Remove
              </Button>
            </div>
          ))}
          
          {totalEstimatedValue > 0 && (
            <div className="text-right">
              <Badge variant="secondary" className="text-lg px-4 py-2">
                Estimated Value: ₹{totalEstimatedValue}
              </Badge>
            </div>
          )}
        </div>
      )}
    </div>
  );
}