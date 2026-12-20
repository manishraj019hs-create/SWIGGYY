import type { SmartSearchIntent, SwiggyMenuCatalogItem } from "./types";

const STOP_WORDS = new Set([
  "find",
  "show",
  "me",
  "get",
  "for",
  "with",
  "something",
  "meals",
  "meal",
  "food",
  "suitable",
  "tonight",
  "tonights",
  "today",
  "campus",
  "drop",
  "under",
  "below",
  "less",
  "than",
  "rs",
  "inr",
  "rupees",
  "vegetarian",
  "veg",
  "nonveg",
  "non-veg",
  "non",
  "affordable",
  "cheap",
  "budget",
  "dinner",
  "lunch",
  "snack",
  "snacks",
]);

const CUISINE_KEYWORDS = [
  "biryani",
  "north indian",
  "south indian",
  "chinese",
  "mughlai",
  "street food",
  "bakery",
  "chai",
];

/**
 * Deterministic lightweight natural-language food search parser.
 * Zero paid AI dependencies. Extracts budget, dietary preference, cuisine,
 * and dish keywords from student prompts like:
 * - "Find vegetarian dinner under ₹150"
 * - "Show affordable biryani"
 * - "Find something with paneer under ₹120"
 */
export function parseSmartStudentQuery(rawQuery: string): SmartSearchIntent {
  const normalized = rawQuery.trim().toLowerCase();

  // Extract budget: "under ₹150", "below 120", "<= 99", "₹150"
  let maxBudget: number | null = null;
  const budgetMatch = normalized.match(
    /(?:under|below|within|max|<=|rs\.?|₹)\s*₹?\s*(\d{2,4})/i
  );
  if (budgetMatch) {
    maxBudget = Number.parseInt(budgetMatch[1], 10);
  } else if (/\b(affordable|cheap|budget)\b/.test(normalized)) {
    maxBudget = 150;
  }

  const isNonVegHint = /\b(non[-\s]?veg|chicken|mutton|egg)\b/.test(normalized);
  const isVegOnly =
    !isNonVegHint && /\b(vegetarian|pure veg|veg)\b/.test(normalized);

  const cuisineKeywords = CUISINE_KEYWORDS.filter((c) =>
    normalized.includes(c)
  );

  // Extract meaningful dish keywords
  const tokens = normalized
    .replace(/[₹,?!.'"]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !/^\d+$/.test(t) && !STOP_WORDS.has(t));

  // If query mentions "dinner" or "campus drop" with no specific dish word, broaden nicely
  const dishKeywords =
    tokens.length > 0
      ? tokens
      : /\b(dinner|meal|meals|campus drop)\b/.test(normalized)
      ? ["thali", "bowl", "biryani", "rice", "dosa", "roll"]
      : [];

  const parts: string[] = [];
  if (isVegOnly) parts.push("Veg Only");
  if (isNonVegHint) parts.push("Non-Veg");
  if (maxBudget !== null) parts.push(`≤ ₹${maxBudget}`);
  if (dishKeywords.length > 0) {
    parts.push(dishKeywords.slice(0, 3).join(", "));
  }

  return {
    rawQuery,
    maxBudget,
    isVegOnly,
    isNonVegHint,
    dishKeywords,
    cuisineKeywords,
    summaryLabel: parts.length > 0 ? parts.join(" • ") : "All Campus Meals",
  };
}

/**
 * Deterministically filters catalog items against parsed student intent.
 * Checks budget against estimated CampusDrop payable (or actual menu price when live).
 */
export function filterCatalogWithSmartIntent(
  items: SwiggyMenuCatalogItem[],
  intent: SmartSearchIntent,
  pooledDeliveryFee = 12,
  packagingFee = 5
): {
  items: SwiggyMenuCatalogItem[];
  intent: SmartSearchIntent;
} {
  const filtered = items.filter((item) => {
    if (intent.isVegOnly && !item.isVeg) return false;
    if (intent.isNonVegHint && item.isVeg) return false;

    if (intent.maxBudget !== null) {
      const priceToCheck =
        item.source === "LIVE_SWIGGY_MCP"
          ? item.regularPrice
          : item.dropPrice + pooledDeliveryFee + packagingFee;
      // Allow matching either final payable OR item dropPrice cleanly if tight
      if (
        priceToCheck > intent.maxBudget &&
        item.dropPrice > intent.maxBudget
      ) {
        return false;
      }
    }

    if (intent.dishKeywords.length > 0) {
      const haystack =
        `${item.name} ${item.description} ${item.category} ${item.restaurant.name} ${item.restaurant.cuisine}`.toLowerCase();
      const matchedAny = intent.dishKeywords.some((kw) =>
        haystack.includes(kw)
      );
      if (!matchedAny) return false;
    }

    return true;
  });

  return { items: filtered, intent };
}
