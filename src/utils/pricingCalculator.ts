// Pricing rates for different scrap materials (per kg/piece)
export const scrapRates = {
  // Metal rates (per kg)
  Metal: {
    Aluminium: 120,
    Copper: 450,
    Brass: 280,
    Steel: 25,
    Iron: 20
  },
  // Paper rates (per kg)
  Paper: {
    Newspaper: 12,
    Cardboard: 8,
    Books: 10,
    Magazines: 6
  },
  // Plastic rates (per kg)
  Plastic: {
    "PET Bottles": 15,
    Containers: 12,
    Bags: 8,
    "Electronics Cases": 18
  },
  // Electronics rates (per piece)
  Electronics: {
    "Mobile Phones": 500,
    Laptops: 2000,
    TVs: 1500,
    Cables: 50
  }
};

// Calculate estimated value for a scrap item
export const calculateItemValue = (category: string, material: string, quantity: string): number => {
  if (!category || !material || !quantity) return 0;
  
  const rate = scrapRates[category as keyof typeof scrapRates]?.[material as keyof typeof scrapRates.Metal];
  if (!rate) return 0;
  
  const numQuantity = parseFloat(quantity);
  if (isNaN(numQuantity) || numQuantity <= 0) return 0;
  
  return Math.round(rate * numQuantity);
};

// Distance-based pickup fee calculation
export const calculatePickupFee = (distance: number): number => {
  if (distance <= 5) return 0; // Free for 5km
  
  const extraDistance = distance - 5;
  const feePerKm = 10; // ₹10 per km beyond 5km
  
  return Math.round(extraDistance * feePerKm);
};

// Estimate distance from address (simplified - in real app would use Maps API)
export const estimateDistance = (address: string): number => {
  if (!address) return 0;
  
  // Simple estimation based on common area patterns
  const lowerAddress = address.toLowerCase();
  
  if (lowerAddress.includes('city center') || lowerAddress.includes('central')) return 2;
  if (lowerAddress.includes('nearby') || lowerAddress.includes('close')) return 3;
  if (lowerAddress.includes('suburb') || lowerAddress.includes('outskirts')) return 8;
  if (lowerAddress.includes('far') || lowerAddress.includes('distant')) return 12;
  
  // Default estimation based on address length (rough approximation)
  return Math.min(15, Math.max(3, address.length / 10));
};