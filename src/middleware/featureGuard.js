import { getPlanConfig } from "../config/plans.js";

export default function featureGuard(feature) {
  return (req, res, next) => {
    const plan = req.user?.plan;

    if (!plan) {
      return res.status(400).json({ error: "Plan missing" });
    }

    if (!getPlanConfig(plan).features.includes(feature)) {
      return res.status(403).json({
        error: "Feature locked",
        feature,
        plan,
        upgrade: true,
      });
    }

    next();
  };
}
