const express = require("express");
const cors = require("cors");
const path = require("path");

const { createRepository } = require("./store/repository");
const { createStudioRouter } = require("./routes/studio");
const { createScheduleRouter } = require("./routes/schedule");
const { createBookingsRouter } = require("./routes/bookings");
const { createNewsletterRouter } = require("./routes/newsletter");
const { createWellnessRouter } = require("./routes/wellness");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

function createApp({ dataFile, databaseUrl, staticDir } = {}) {
  const app = express();
  const repo = createRepository({ dataFile, databaseUrl });
  const resolvedStaticDir = staticDir || path.join(__dirname, "..", "..");

  app.use(cors());
  app.use(express.json({ limit: "1mb" }));

  // Health check
  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      service: "prana-earth-yoga-backend",
      storageMode: repo.mode,
      timestamp: new Date().toISOString()
    });
  });

  // API Routes
  app.use("/api/studio", createStudioRouter(repo));
  app.use("/api/schedule", createScheduleRouter(repo));
  app.use("/api/bookings", createBookingsRouter(repo));
  app.use("/api/newsletter", createNewsletterRouter(repo));
  app.use("/api/wellness", createWellnessRouter(repo));

  // Serve Yoga Sanctuary frontend files
  app.use(express.static(resolvedStaticDir));

  // Fallback for root
  app.get("/", (_req, res) => {
    res.sendFile(path.join(resolvedStaticDir, "index.html"));
  });

  app.use(notFoundHandler);
  app.use(errorHandler);

  return { app, repo };
}

module.exports = { createApp };
