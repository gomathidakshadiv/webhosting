const express = require("express");
const { isValidEmail, cleanString, HttpError } = require("../middleware/validate");

function createBookingsRouter(repo) {
  const router = express.Router();

  router.get("/", async (req, res, next) => {
    try {
      const emailFilter = cleanString(req.query.email || "", 120).toLowerCase();
      const bookings = await repo.listBookings(emailFilter);
      res.json({ ok: true, count: bookings.length, bookings });
    } catch (err) {
      next(err);
    }
  });

  router.post("/", async (req, res, next) => {
    try {
      const selection = cleanString(req.body.selection, 160);
      const name = cleanString(req.body.name, 100);
      const email = cleanString(req.body.email, 120).toLowerCase();
      const level = cleanString(req.body.level || "Beginner", 40);
      const mat = cleanString(req.body.mat || "Provide studio cork mat", 80);
      const notes = cleanString(req.body.notes || "", 400);
      const sessionId = req.body.sessionId ? cleanString(req.body.sessionId, 40) : null;

      if (!selection) {
        throw new HttpError(400, "Please select a class or membership pass.");
      }
      if (!name || name.length < 2) {
        throw new HttpError(400, "Please provide your full name (at least 2 characters).");
      }
      if (!isValidEmail(email)) {
        throw new HttpError(400, "Please provide a valid email address.");
      }

      const { booking, session } = await repo.createBooking({
        sessionId,
        selection,
        name,
        email,
        level,
        mat,
        notes
      });

      return res.status(201).json({
        ok: true,
        message: "Reservation confirmed.",
        booking,
        session
      });
    } catch (err) {
      return next(err);
    }
  });

  router.delete("/:id", async (req, res, next) => {
    try {
      const bookingId = cleanString(req.params.id, 60);
      const { booking, session } = await repo.cancelBooking(bookingId);
      return res.json({
        ok: true,
        message: "Reservation cancelled.",
        booking,
        session
      });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}

module.exports = { createBookingsRouter };
