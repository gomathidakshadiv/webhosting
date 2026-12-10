const express = require("express");
const cors = require("cors");
const path = require("path");

const { createStore } = require("./store/db");
const { createStudioRouter } = require("./routes/studio");
const { createScheduleRouter } = require("./routes/schedule");
const { createBookingsRouter } = require("./routes/bookings");
const { createNewsletterRouter } = require("./routes/newsletter");
const { createWellnessRouter } = require("./routes/wellness");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

function createApp({ dataFile, staticDir } = {}) {
  const app = express();
  const store = createStore(dataFile);
  const resolvedStaticDir = staticDir || path.join(__dirname, "..", "..");

  app.use(cors());
  app.use(express.json({ limit: "1mb" }));

  // Health check
  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      service: "prana-earth-yoga-backend",
      timestamp: new Date().toISOString()
    });
  });

  // API Routes
  app.use("/api/studio", createStudioRouter(store));
  app.use("/api/schedule", createScheduleRouter(store));
  app.use("/api/bookings", createBookingsRouter(store));
  app.use("/api/newsletter", createNewsletterRouter(store));
  app.use("/api/wellness", createWellnessRouter(store));

  // Serve Yoga Sanctuary frontend files
  app.use(express.static(resolvedStaticDir));

  // Fallback for root
  app.get("/", (_req, res) => {
    res.sendFile(path.join(resolvedStaticDir, "index.html"));
  });

  app.use(notFoundHandler);
  app.use(errorHandler);

  return { app, store };
}

module.exports = { createApp };
