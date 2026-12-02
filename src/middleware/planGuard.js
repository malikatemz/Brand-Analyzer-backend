import { hasPlan } from "../config/plans.js";

// planGuard can be used two ways:
// - As middleware factory: `planGuard('pro')` -> returns middleware that requires that plan or higher
// - As direct middleware: `planGuard` -> only checks that requireUser ran
// It never reads identity from request headers; run `requireUser` first.
export function planGuard(requiredPlan) {
  const handler = (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    if (typeof requiredPlan === "string" && !hasPlan(req.user.plan, requiredPlan)) {
      return res
        .status(403)
        .json({ error: `${requiredPlan} plan required`, upgrade: true });
    }

    next();
  };

  // Used directly as middleware: Express calls planGuard(req, res, next).
  if (typeof requiredPlan !== "string") {
    const [req, res, next] = arguments;
    return handler(req, res, next);
  }

  return handler;
}
