export interface UnitEconomicsInput {
  participatingStudents: number; // Orders count
  averageOrderValue: number; // INR
  baselineDeliveryTrips: number; // Typically equal to orders if unpooled
  riderBatchCapacity: number; // Max orders per rider batch
  compatibleGroupsCount: number; // e.g., distinct restaurant/window groups
  baselineCostPerTrip: number; // INR
  consolidatedCostPerTrip: number; // INR
  additionalHandlingCost: number; // INR (sorting/bagging per batch or total)
  studentDiscountPerOrder: number; // INR total discount visible to student
  platformShareOfDiscountPct: number; // 0-100% funded by platform vs restaurant
  illustrativeCommissionPct: number; // 0-30% illustrative platform commission
}

export interface UnitEconomicsResult {
  grossOrderValue: number;
  consolidatedTrips: number;
  tripsAvoided: number;
  baselineFulfilmentCost: number;
  consolidatedFulfilmentCost: number;
  estimatedOperationalSavings: number;
  studentDiscountExpenditure: number;
  platformFundedDiscounts: number;
  restaurantFundedDiscounts: number;
  illustrativeCommissionRevenue: number;
  netOperationalImpact: number;
  netImpactWithCommission: number;
  estimatedSavingsPerOrder: number;
  breakEvenDiscountPerOrder: number;
  affordabilityImprovementPct: number;
  isOperationallyViable: boolean;
}

/**
 * Transparent Unit Economics Simulator for Swiggy CampusDrop.
 * Never forces positive outcomes: if handling costs or platform-funded discounts
 * exceed delivery consolidation savings, netOperationalImpact reports negative honestly.
 */
export function calculateUnitEconomics(
  input: UnitEconomicsInput
): UnitEconomicsResult {
  const orders = Math.max(0, Math.round(input.participatingStudents));
  const aov = Math.max(0, input.averageOrderValue);
  const capacity = Math.max(1, Math.floor(input.riderBatchCapacity));
  const groups = Math.max(1, Math.floor(input.compatibleGroupsCount));
  const baselineTrips = Math.max(0, Math.round(input.baselineDeliveryTrips));

  const grossOrderValue = orders * aov;

  // Calculate ceiling of orders/capacity per compatible group
  let consolidatedTrips = 0;
  if (orders > 0) {
    const baseGroupSize = Math.floor(orders / groups);
    const remainder = orders % groups;
    for (let g = 0; g < groups; g++) {
      const groupOrders = baseGroupSize + (g < remainder ? 1 : 0);
      if (groupOrders > 0) {
        consolidatedTrips += Math.ceil(groupOrders / capacity);
      }
    }
  }

  const tripsAvoided = Math.max(0, baselineTrips - consolidatedTrips);

  const baselineFulfilmentCost = baselineTrips * input.baselineCostPerTrip;
  const consolidatedFulfilmentCost =
    consolidatedTrips * input.consolidatedCostPerTrip +
    input.additionalHandlingCost;

  const estimatedOperationalSavings =
    baselineFulfilmentCost - consolidatedFulfilmentCost;

  const studentDiscountExpenditure = orders * input.studentDiscountPerOrder;
  const platformPct = Math.max(
    0,
    Math.min(100, input.platformShareOfDiscountPct)
  ) / 100;
  const platformFundedDiscounts = Math.round(
    studentDiscountExpenditure * platformPct
  );
  const restaurantFundedDiscounts =
    studentDiscountExpenditure - platformFundedDiscounts;

  const netOperationalImpact =
    estimatedOperationalSavings - platformFundedDiscounts;

  const illustrativeCommissionRevenue = Math.round(
    grossOrderValue * (Math.max(0, input.illustrativeCommissionPct) / 100)
  );
  const netImpactWithCommission =
    netOperationalImpact + illustrativeCommissionRevenue;

  const estimatedSavingsPerOrder =
    orders > 0 ? Math.round(estimatedOperationalSavings / orders) : 0;

  const breakEvenDiscountPerOrder =
    orders > 0
      ? Math.round(
          estimatedOperationalSavings / Math.max(0.01, orders * platformPct)
        )
      : 0;

  const baselineStudentSpend = orders * (aov + input.baselineCostPerTrip);
  const pooledStudentSpend = Math.max(
    0,
    orders * aov + orders * 12 - studentDiscountExpenditure
  );
  const affordabilityImprovementPct =
    baselineStudentSpend > 0
      ? Math.round(
          ((baselineStudentSpend - pooledStudentSpend) / baselineStudentSpend) *
            100
        )
      : 0;

  return {
    grossOrderValue,
    consolidatedTrips,
    tripsAvoided,
    baselineFulfilmentCost,
    consolidatedFulfilmentCost,
    estimatedOperationalSavings,
    studentDiscountExpenditure,
    platformFundedDiscounts,
    restaurantFundedDiscounts,
    illustrativeCommissionRevenue,
    netOperationalImpact,
    netImpactWithCommission,
    estimatedSavingsPerOrder,
    breakEvenDiscountPerOrder,
    affordabilityImprovementPct,
    isOperationallyViable: netOperationalImpact >= 0,
  };
}
