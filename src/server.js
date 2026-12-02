import "dotenv/config";
import express from "express";
import cors from "cors";

import analyzeRoute from "./routes/analyze.js";
import debugAnalyticsRoutes from "./routes/debugAnalytics.js";
import competitorsRoute from "./routes/competitors.js";
import exportRoute from "./routes/exports.js";
import publicRoutes from "./routes/public.js";
import demoRoutes from "./routes/demo.js";
import historyRoutes from "./routes/history.js";
import whopWebhook from "./webhooks/whopWebhook.js";
import "./services/supabase.js";

const app = express();

const PORT = process.env.PORT || 4000;

const allowedOrigins = [
  "http://localhost:3000",
  "https://brandanalyzer.lovable.app",
];

app.use(
  cors({
    origin: (origin, callback) => {
      // allow requests with no origin (e.g. mobile apps, curl)
      if (!origin) return callback(null, true);
      if (allowedOrigins.indexOf(origin) !== -1) return callback(null, true);
      return callback(new Error("CORS not allowed"));
    },
    credentials: true,
  })
);

app.use(express.json());

// Health endpoints
app.get("/", (req, res) => {
  res.json({ status: "ok", service: "Brand Analyzer API" });
});

app.get("/health", (req, res) => {
  res.json({ status: "healthy" });
});

// Routes
app.use("/analyze", analyzeRoute);
app.use("/competitors", competitorsRoute);
app.use("/exports", exportRoute);
app.use("/demo", demoRoutes);
app.use("/history", historyRoutes);
app.use("/debug/analytics", debugAnalyticsRoutes);
// Public /:username catch-all must come last so it does not shadow the routes above
app.use("/", publicRoutes);

// Webhooks (use raw JSON parser for webhook endpoint)
app.use("/webhooks/whop", express.json(), whopWebhook);

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`API running on http://localhost:${PORT}`);
});