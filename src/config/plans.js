// Single source of truth for plan limits and feature access.
export const PLAN_LIMITS = {
  free: {
    maxRequests: 1,
    allowCompetitors: false,
    allowAnomaly: false,
    features: [],
  },
  starter: {
    maxRequests: 10,
    allowCompetitors: true,
    allowAnomaly: false,
    features: ["competitors"],
  },
  pro: {
    maxRequests: 9999,
    allowCompetitors: true,
    allowAnomaly: true,
    features: ["competitors", "anomaly", "charts"],
  },
  enterprise: {
    maxRequests: 999999,
    allowCompetitors: true,
    allowAnomaly: true,
    features: ["competitors", "anomaly", "charts", "export"],
  },
};

const PLAN_ORDER = ["free", "starter", "pro", "enterprise"];

// Map whatever is stored on the user row to a known plan name.
// Legacy values like "premium" / "paid" are treated as "pro".
export function normalizePlan(value) {
  const plan = String(value ?? "").toLowerCase().trim();
  if (PLAN_LIMITS[plan]) return plan;
  if (/\b(premium|paid)\b/.test(plan)) return "pro";
  return "free";
}

export function getPlanConfig(plan) {
  return PLAN_LIMITS[normalizePlan(plan)];
}

// True when `plan` is the same as, or higher than, `required`.
export function hasPlan(plan, required) {
  return (
    PLAN_ORDER.indexOf(normalizePlan(plan)) >=
    PLAN_ORDER.indexOf(normalizePlan(required))
  );
}
