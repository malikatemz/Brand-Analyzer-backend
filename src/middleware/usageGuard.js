import supabase from "../services/supabase.js";
import { getPlanConfig } from "../config/plans.js";

export async function usageGuard(req, res, next) {
  try {
    const user = req.user;

    // 1️⃣ Resolve the limit: a row in the `plans` table overrides the static default
    const planName = user.plan;
    const { data: planRow } = await supabase
      .from("plans")
      .select("*")
      .eq("name", planName)
      .maybeSingle();

    const limit =
      planRow?.max_requests_per_month ?? getPlanConfig(planName).maxRequests;

    // 2️⃣ Count this month’s usage
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const { count, error: usageErr } = await supabase
      .from("usage_logs")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("endpoint", "analyze")
      .gte("created_at", startOfMonth.toISOString());

    if (usageErr) {
      return res.status(500).json({ error: "Usage check failed" });
    }

    // 3️⃣ Enforce limit
    if (count >= limit) {
      return res.status(429).json({
        error: "Usage limit exceeded",
        plan: planName,
        limit,
      });
    }

    // 4️⃣ Attach plan info for later use
    req.plan = { name: planName, max_requests_per_month: limit };

    next();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Usage guard failed" });
  }
}
