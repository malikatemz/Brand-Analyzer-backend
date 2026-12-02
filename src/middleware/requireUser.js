import supabase from "../services/supabase.js";
import { verifyWhopUser } from "./whopAuth.js";
import { normalizePlan } from "../config/plans.js";

// Identity comes from a verified Whop bearer token. In non-production only,
// DEV_WHOP_USER_ID can stand in when no Authorization header is sent.
async function resolveWhopUserId(req) {
  if (req.headers.authorization) {
    const { whopUserId } = await verifyWhopUser(req);
    return whopUserId;
  }
  if (process.env.NODE_ENV !== "production" && process.env.DEV_WHOP_USER_ID) {
    return process.env.DEV_WHOP_USER_ID;
  }
  return null;
}

async function findUser(whopUserId) {
  const { data } = await supabase
    .from("users")
    .select("*")
    .eq("whop_user_id", whopUserId)
    .maybeSingle();
  return data;
}

export default async function requireUser(req, res, next) {
  try {
    let whopUserId;
    try {
      whopUserId = await resolveWhopUserId(req);
    } catch {
      return res.status(401).json({ error: "Invalid or missing token" });
    }

    if (!whopUserId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    let user = await findUser(whopUserId);

    if (!user) {
      const { data: created } = await supabase
        .from("users")
        .insert({ whop_user_id: whopUserId, whop_plan: "free" })
        .select()
        .single();
      // If a parallel request created the row first, read it back.
      user = created ?? (await findUser(whopUserId));
    }

    if (!user) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    // Plan is kept in the database (updated by the Whop webhook).
    req.user = { ...user, plan: normalizePlan(user.plan ?? user.whop_plan) };
    next();
  } catch (err) {
    console.error("requireUser failed:", err);
    res.status(500).json({ error: "Authentication failed" });
  }
}
