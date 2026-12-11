const express = require("express");
const { isValidEmail, cleanString, HttpError } = require("../middleware/validate");

function createWellnessRouter(repo) {
  const router = express.Router();

  router.get("/breath-logs", async (_req, res, next) => {
    try {
      const summary = await repo.getBreathLogsSummary();
      res.json({ ok: true, ...summary });
    } catch (err) {
      next(err);
    }
  });

  router.post("/breath-logs", async (req, res, next) => {
    try {
      const cycles = Number(req.body.cycles);
      if (!Number.isInteger(cycles) || cycles < 1 || cycles > 100) {
        throw new HttpError(400, "Cycles must be a whole number between 1 and 100.");
      }

      const { log, totalCycles } = await repo.logBreathCycles(cycles);
      return res.status(201).json({ ok: true, log, totalCycles });
    } catch (err) {
      return next(err);
    }
  });

  router.post("/inquiries", async (req, res, next) => {
    try {
      const name = cleanString(req.body.name, 100);
      const email = cleanString(req.body.email, 120).toLowerCase();
      const message = cleanString(req.body.message, 1000);

      if (!name || !isValidEmail(email) || !message) {
        throw new HttpError(400, "Name, valid email, and message are required.");
      }

      const inquiry = await repo.createInquiry({ name, email, message });
      return res.status(201).json({ ok: true, message: "Inquiry received.", inquiry });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}

module.exports = { createWellnessRouter };
