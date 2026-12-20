export const CAMPUS_CONTEXT = {
  campusName: "BIT Mesra, Deoghar Campus",
  shortCampusName: "BIT Deoghar",
  gateName: "BIT Main Gate Pickup Hub",
  distanceMeters: 650,
  canteenClosesAt: "7:00 PM",
  defaultWalkingMins: 9,
  defaultPrepBufferMins: 2,
  minWalkingMins: 5,
  maxWalkingMins: 14,
  batchBaseDeliveryCost: 216,
  regularIndividualDeliveryFee: 49,
  hostels: [
    "Hostel 1 (Boys)",
    "Hostel 2 (Boys)",
    "Girls Hostel",
    "Academic Annex",
  ] as const,
} as const;

export type HostelName = (typeof CAMPUS_CONTEXT.hostels)[number];

export const COLLECTIVE_SAVINGS_MILESTONES = [
  { students: 5, potentialSavings: 10, label: "5 Students" },
  { students: 10, potentialSavings: 20, label: "10 Students" },
  { students: 20, potentialSavings: 30, label: "20 Students" },
  { students: 30, potentialSavings: 40, label: "30 Students" },
] as const;

export interface IllustrativeOffer {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  badge: string;
  discountFlat: number;
  minCartValue: number;
  eligibility: string;
  accentBg: string;
  accentText: string;
  isIllustrative: true;
}

export const ILLUSTRATIVE_OFFERS: IllustrativeOffer[] = [
  {
    id: "offer-under99",
    code: "CAMPUS99",
    title: "Dinner Under ₹99",
    subtitle: "Extra ₹15 off budget bowls & late-evening combos",
    badge: "ILLUSTRATIVE",
    discountFlat: 15,
    minCartValue: 75,
    eligibility: "Demo promo • Orders above ₹75",
    accentBg: "#FF5937",
    accentText: "#FFFFFF",
    isIllustrative: true,
  },
  {
    id: "offer-exam",
    code: "EXAMFUEL",
    title: "Exam Night Specials",
    subtitle: "₹20 off late-night coffee, momos & study snacks",
    badge: "ILLUSTRATIVE",
    discountFlat: 20,
    minCartValue: 120,
    eligibility: "Demo promo • 9 PM & 10:30 PM drops",
    accentBg: "#231937",
    accentText: "#FFCD40",
    isIllustrative: true,
  },
  {
    id: "offer-feast",
    code: "HOSTELFEAST",
    title: "Hostel Feast Bundle",
    subtitle: "₹35 off when building a 2+ dish hostel tray",
    badge: "ILLUSTRATIVE",
    discountFlat: 35,
    minCartValue: 220,
    eligibility: "Demo promo • Orders above ₹220",
    accentBg: "#FFCD40",
    accentText: "#231937",
    isIllustrative: true,
  },
  {
    id: "offer-first",
    code: "FIRSTDROP",
    title: "First CampusDrop",
    subtitle: "Zero pooled delivery fee on your first campus drop",
    badge: "ILLUSTRATIVE",
    discountFlat: 12,
    minCartValue: 60,
    eligibility: "Demo promo • First student drop",
    accentBg: "#BDEB87",
    accentText: "#231937",
    isIllustrative: true,
  },
  {
    id: "offer-biryani",
    code: "BIRYANIWKND",
    title: "Weekend Biryani",
    subtitle: "₹25 off handi biryani & tandoor combos",
    badge: "ILLUSTRATIVE",
    discountFlat: 25,
    minCartValue: 160,
    eligibility: "Demo promo • Orders above ₹160",
    accentBg: "#E9DDF8",
    accentText: "#231937",
    isIllustrative: true,
  },
  {
    id: "offer-collective",
    code: "POOLTOGETHER",
    title: "Collective Savings",
    subtitle: "₹30 bonus off when 20+ BIT students join a drop",
    badge: "ILLUSTRATIVE",
    discountFlat: 30,
    minCartValue: 180,
    eligibility: "Demo promo • Active 18+ student batch",
    accentBg: "#20172E",
    accentText: "#BDEB87",
    isIllustrative: true,
  },
];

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
  taxes: number;
  offerDiscount: number;
  regularGrandTotal: number;
  finalPayable: number;
  totalSavings: number;
  savingsPercent: number;
}

export function calculateOrderPricing(
  items: PricedCartItem[],
  participantCount: number,
  regularDelivery: number = CAMPUS_CONTEXT.regularIndividualDeliveryFee,
  appliedOfferCode?: string | null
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
  const taxes = items.length === 0 ? 0 : Math.round(itemsTotal * 0.05);
  const deliverySavings =
    items.length === 0 ? 0 : Math.max(0, regularDelivery - pooledDelivery);

  let offerDiscount = 0;
  if (appliedOfferCode && itemsTotal > 0) {
    const matched = ILLUSTRATIVE_OFFERS.find((o) => o.code === appliedOfferCode);
    if (matched && itemsTotal >= matched.minCartValue) {
      offerDiscount = matched.discountFlat;
    }
  }

  const regularGrandTotal =
    items.length === 0
      ? 0
      : regularItemsTotal + regularDelivery + packagingFee + taxes;
  const finalPayable =
    items.length === 0
      ? 0
      : Math.max(
          0,
          itemsTotal + pooledDelivery + packagingFee + taxes - offerDiscount
        );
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
    taxes,
    offerDiscount,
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
  prepBufferMins: number;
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
  walkingDurationMins: number,
  prepBufferMins: number = CAMPUS_CONTEXT.defaultPrepBufferMins
): WalkSyncPlan {
  const safeWalk = Math.max(
    CAMPUS_CONTEXT.minWalkingMins,
    Math.min(CAMPUS_CONTEXT.maxWalkingMins, walkingDurationMins)
  );
  const effectiveEtaMins = Math.max(0, baseEtaMins + riderDelayMins);
  const departureInMins = effectiveEtaMins - safeWalk - prepBufferMins;

  let walkingPaceLabel = "Steady campus pace";
  if (safeWalk <= 6) walkingPaceLabel = "Brisk walk (~6.5 km/h)";
  else if (safeWalk >= 11) walkingPaceLabel = "Relaxed stroll (~3.6 km/h)";

  let urgency: WalkSyncUrgency = "WAIT_IN_HOSTEL";
  let headline = `Leave hostel in ${departureInMins} min`;
  let notificationText = `Stay in your hostel. We will ping you ${safeWalk + prepBufferMins} min before the rider reaches the 650m Main Gate.`;

  if (effectiveEtaMins <= 1) {
    urgency = "RIDER_AT_GATE";
    headline = "Rider at Main Gate now";
    notificationText =
      "Your consolidated drop has reached BIT Deoghar Main Gate. Collect now or use your Buddy Pass.";
  } else if (departureInMins <= 0) {
    urgency = "LEAVE_NOW";
    headline = "Leave hostel now!";
    notificationText = `Start your ${safeWalk}-min (650m) walk now (+${prepBufferMins}m gate buffer) to arrive right with the rider.`;
  } else if (departureInMins <= 3) {
    urgency = "LEAVE_SOON";
    headline = `Get ready — leave in ${departureInMins} min`;
    notificationText = `Rider arrives in ${effectiveEtaMins} min; your 650m walk + ${prepBufferMins}m buffer takes ${safeWalk + prepBufferMins} min.`;
  } else if (riderDelayMins > 0) {
    notificationText = `Delay detected (+${riderDelayMins} min): Departure shifted by ${riderDelayMins} min so you never wait at the Main Gate.`;
  }

  return {
    distanceMeters: CAMPUS_CONTEXT.distanceMeters,
    walkingDurationMins: safeWalk,
    prepBufferMins,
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

/**
 * Formats exact clock times for the hackathon demonstration:
 * Rider ETA 9:00 PM (21:00) - 9m walk - 2m prep buffer = 8:49 PM.
 * With +5m delay: Rider ETA 9:05 PM -> Departure 8:54 PM.
 */
export function calculateWalkSyncClockTimes(
  baseEtaHour24: number,
  baseEtaMin: number,
  walkingMins: number,
  prepBufferMins: number,
  delayMins: number
) {
  const riderTotalMins = baseEtaHour24 * 60 + baseEtaMin + delayMins;
  const departureTotalMins = riderTotalMins - walkingMins - prepBufferMins;

  const formatMins = (total: number) => {
    const wrapped = ((total % 1440) + 1440) % 1440;
    const h24 = Math.floor(wrapped / 60);
    const m = wrapped % 60;
    const suffix = h24 >= 12 ? "PM" : "AM";
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
  };

  return {
    riderEtaClock: formatMins(riderTotalMins),
    departureClock: formatMins(departureTotalMins),
  };
}
