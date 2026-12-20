export const CAMPUS_CONTEXT = {
  campusName: "BIT Mesra, Deoghar Campus",
  shortCampusName: "BIT Deoghar",
  gateName: "Main Gate Pickup Point",
  distanceMeters: 650,
  canteenClosesAt: "7:00 PM",
  defaultWalkingMins: 8,
  minWalkingMins: 5,
  maxWalkingMins: 12,
  batchBaseDeliveryCost: 216, // INR shared across pooled drop participants
  regularIndividualDeliveryFee: 49,
  hostels: [
    "Hostel 1 (Boys)",
    "Hostel 2 (Boys)",
    "Girls Hostel",
    "Academic Annex",
  ] as const,
} as const;

export type HostelName = (typeof CAMPUS_CONTEXT.hostels)[number];

export const ORDER_STAGES = [
  {
    key: "PLACED",
    label: "Order Placed",
    shortLabel: "Placed",
    description: "Independent student order locked into the scheduled campus drop.",
    riderProgress: 10,
  },
  {
    key: "PREPARING",
    label: "Restaurant Prep",
    shortLabel: "Preparing",
    description: "Deoghar partner kitchens preparing items for batch pickup.",
    riderProgress: 28,
  },
  {
    key: "CONSOLIDATED",
    label: "Consolidated",
    shortLabel: "Bundled",
    description: "Multiple student orders bundled into one campus drop bag.",
    riderProgress: 48,
  },
  {
    key: "DISPATCHED",
    label: "Rider Dispatched",
    shortLabel: "En Route",
    description: "Single rider heading toward BIT Mesra Deoghar Main Gate.",
    riderProgress: 76,
  },
  {
    key: "AT_GATE",
    label: "Arrived at Gate",
    shortLabel: "At Gate",
    description: "Rider waiting at Main Gate (650m from hostels). Ready for handoff.",
    riderProgress: 96,
  },
  {
    key: "COLLECTED",
    label: "Collected",
    shortLabel: "Collected",
    description: "Verified & picked up via Self or Buddy Pass.",
    riderProgress: 100,
  },
] as const;

export type OrderStageKey = (typeof ORDER_STAGES)[number]["key"];

export function getStageIndex(status: string): number {
  const idx = ORDER_STAGES.findIndex((s) => s.key === status);
  return idx === -1 ? 0 : idx;
}

export function calculatePooledDeliveryFee(
  participantCount: number,
  regularFee: number = CAMPUS_CONTEXT.regularIndividualDeliveryFee
): number {
  const safeCount = Math.max(1, participantCount);
  const share = Math.round(CAMPUS_CONTEXT.batchBaseDeliveryCost / safeCount);
  return Math.max(9, Math.min(regularFee, share));
}

export interface PricedCartItem {
  menuItemId: string;
  quantity: number;
  dropPrice: number;
  regularPrice: number;
}

export interface OrderPricingBreakdown {
  itemsTotal: number;
  regularItemsTotal: number;
  menuSavings: number;
  regularDelivery: number;
  pooledDelivery: number;
  deliverySavings: number;
  packagingFee: number;
  regularGrandTotal: number;
  finalPayable: number;
  totalSavings: number;
  savingsPercent: number;
}

export function calculateOrderPricing(
  items: PricedCartItem[],
  participantCount: number,
  regularDelivery: number = CAMPUS_CONTEXT.regularIndividualDeliveryFee
): OrderPricingBreakdown {
  const itemsTotal = items.reduce(
    (sum, item) => sum + item.dropPrice * item.quantity,
    0
  );
  const regularItemsTotal = items.reduce(
    (sum, item) => sum + item.regularPrice * item.quantity,
    0
  );
  const menuSavings = Math.max(0, regularItemsTotal - itemsTotal);
  const pooledDelivery =
    items.length === 0
      ? 0
      : calculatePooledDeliveryFee(participantCount, regularDelivery);
  const packagingFee = items.length === 0 ? 0 : 5;
  const deliverySavings =
    items.length === 0 ? 0 : Math.max(0, regularDelivery - pooledDelivery);

  const regularGrandTotal =
    items.length === 0 ? 0 : regularItemsTotal + regularDelivery + packagingFee;
  const finalPayable =
    items.length === 0 ? 0 : itemsTotal + pooledDelivery + packagingFee;
  const totalSavings = Math.max(0, regularGrandTotal - finalPayable);
  const savingsPercent =
    regularGrandTotal > 0
      ? Math.round((totalSavings / regularGrandTotal) * 100)
      : 0;

  return {
    itemsTotal,
    regularItemsTotal,
    menuSavings,
    regularDelivery: items.length === 0 ? 0 : regularDelivery,
    pooledDelivery,
    deliverySavings,
    packagingFee,
    regularGrandTotal,
    finalPayable,
    totalSavings,
    savingsPercent,
  };
}

export type WalkSyncUrgency =
  | "WAIT_IN_HOSTEL"
  | "LEAVE_SOON"
  | "LEAVE_NOW"
  | "RIDER_AT_GATE";

export interface WalkSyncPlan {
  distanceMeters: number;
  walkingDurationMins: number;
  baseEtaMins: number;
  riderDelayMins: number;
  effectiveEtaMins: number;
  departureInMins: number;
  urgency: WalkSyncUrgency;
  headline: string;
  notificationText: string;
  walkingPaceLabel: string;
}

export function calculateWalkSync(
  baseEtaMins: number,
  riderDelayMins: number,
  walkingDurationMins: number
): WalkSyncPlan {
  const safeWalk = Math.max(
    CAMPUS_CONTEXT.minWalkingMins,
    Math.min(CAMPUS_CONTEXT.maxWalkingMins, walkingDurationMins)
  );
  const effectiveEtaMins = Math.max(0, baseEtaMins + riderDelayMins);
  const departureInMins = effectiveEtaMins - safeWalk;

  let walkingPaceLabel = "Steady campus pace";
  if (safeWalk <= 6) walkingPaceLabel = "Brisk walk (~6.5 km/h)";
  else if (safeWalk >= 10) walkingPaceLabel = "Relaxed stroll (~3.9 km/h)";

  let urgency: WalkSyncUrgency = "WAIT_IN_HOSTEL";
  let headline = `Leave hostel in ${departureInMins} min`;
  let notificationText = `Stay comfortable in your room. We'll alert you ${safeWalk} min before the rider reaches the 650m Main Gate.`;

  if (effectiveEtaMins <= 1) {
    urgency = "RIDER_AT_GATE";
    headline = "Rider at Main Gate now";
    notificationText =
      "Your consolidated drop has reached BIT Deoghar Main Gate. Head over or activate your Buddy Pass.";
  } else if (departureInMins <= 0) {
    urgency = "LEAVE_NOW";
    headline = "Leave hostel now!";
    notificationText = `Start your ${safeWalk}-min (650m) walk now to arrive right as the rider pulls up to Main Gate.`;
  } else if (departureInMins <= 3) {
    urgency = "LEAVE_SOON";
    headline = `Get ready — leave in ${departureInMins} min`;
    notificationText = `Slip on your shoes! Rider arrives in ${effectiveEtaMins} min; your 650m walk takes ${safeWalk} min.`;
  } else if (riderDelayMins > 0) {
    notificationText = `Delay detected (+${riderDelayMins} min): Departure shifted so you don't wait outside the Main Gate.`;
  }

  return {
    distanceMeters: CAMPUS_CONTEXT.distanceMeters,
    walkingDurationMins: safeWalk,
    baseEtaMins,
    riderDelayMins,
    effectiveEtaMins,
    departureInMins,
    urgency,
    headline,
    notificationText,
    walkingPaceLabel,
  };
}
