export const MERALCO_RATE = 12.50;

export function calculateCost(wattage, hours) {
  const kwhConsumed = (wattage / 1000) * hours;
  const cost = kwhConsumed * MERALCO_RATE;
  return {
    cost: parseFloat(cost.toFixed(2)),
    kwhConsumed: parseFloat(kwhConsumed.toFixed(4))
  };
}