import { FIXED_SCRAP_RATES } from "@/hooks/useScrapRates";

// Build rates object from the SINGLE SOURCE OF TRUTH (useScrapRates)
// This guarantees prices are identical across every screen.
type RatesMap = Record<string, Record<string, number>>;

export const scrapRates: RatesMap = FIXED_SCRAP_RATES.reduce((acc, item) => {
  if (!acc[item.category]) acc[item.category] = {};
  acc[item.category][item.material] = item.rate;
  return acc;
}, {} as RatesMap);

// Calculate estimated value for a scrap item
export const calculateItemValue = (category: string, material: string, quantity: string): number => {
  if (!category || !material || !quantity) return 0;

  const rate = scrapRates[category]?.[material];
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
  const lowerAddress = address.toLowerCase();
  if (lowerAddress.includes('city center') || lowerAddress.includes('central')) return 2;
  if (lowerAddress.includes('nearby') || lowerAddress.includes('close')) return 3;
  if (lowerAddress.includes('suburb') || lowerAddress.includes('outskirts')) return 8;
  if (lowerAddress.includes('far') || lowerAddress.includes('distant')) return 12;
  return Math.min(15, Math.max(3, address.length / 10));
};
