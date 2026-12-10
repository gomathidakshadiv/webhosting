const express = require("express");
const crypto = require("crypto");
const { isValidEmail, cleanString, HttpError } = require("../middleware/validate");

function createWellnessRouter(store) {
  const router = express.Router();

  // Log completed 4-4-6 breathwork cycles
  router.get("/breath-logs", (_req, res) => {
    const data = store.read();
    const totalCycles = data.breathLogs.reduce((sum, entry) => sum + entry.cycles, 0);
    res.json({ ok: true, totalCycles, logsCount: data.breathLogs.length });
  });

  router.post("/breath-logs", (req, res, next) => {
    try {
      const cycles = Number(req.body.cycles);
      if (!Number.isInteger(cycles) || cycles < 1 || cycles > 100) {
        throw new HttpError(400, "Cycles must be a whole number between 1 and 100.");
      }

      let logEntry = null;
      let totalCycles = 0;

      store.update((data) => {
        logEntry = {
          id: `br_${crypto.randomUUID().slice(0, 8)}`,
          cycles,
          pattern: "4-4-6",
          loggedAt: new Date().toISOString()
        };
        data.breathLogs.unshift(logEntry);
        totalCycles = data.breathLogs.reduce((sum, entry) => sum + entry.cycles, 0);
        return data;
      });

      return res.status(201).json({ ok: true, log: logEntry, totalCycles });
    } catch (err) {
      return next(err);
    }
  });

  // Studio contact inquiries
  router.post("/inquiries", (req, res, next) => {
    try {
      const name = cleanString(req.body.name, 100);
      const email = cleanString(req.body.email, 120).toLowerCase();
      const message = cleanString(req.body.message, 1000);

      if (!name || !isValidEmail(email) || !message) {
        throw new HttpError(400, "Name, valid email, and message are required.");
      }

      let inquiry = null;
      store.update((data) => {
        inquiry = {
          id: `inq_${crypto.randomUUID().slice(0, 8)}`,
          name,
          email,
          message,
          createdAt: new Date().toISOString()
        };
        data.inquiries.unshift(inquiry);
        return data;
      });

      return res.status(201).json({ ok: true, message: "Inquiry received.", inquiry });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}

module.exports = { createWellnessRouter };
