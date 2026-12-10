const express = require("express");
const crypto = require("crypto");
const { isValidEmail, cleanString, HttpError } = require("../middleware/validate");

function createBookingsRouter(store) {
  const router = express.Router();

  // List bookings (optionally filtered by email)
  router.get("/", (req, res) => {
    const emailFilter = cleanString(req.query.email || "", 120).toLowerCase();
    const data = store.read();
    const bookings = emailFilter
      ? data.bookings.filter((b) => b.email.toLowerCase() === emailFilter)
      : data.bookings;
    res.json({ ok: true, count: bookings.length, bookings });
  });

  // Create a class or pass reservation
  router.post("/", (req, res, next) => {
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

      let createdBooking = null;
      let updatedSession = null;

      store.update((data) => {
        if (sessionId) {
          const session = data.schedule.find((s) => s.id === sessionId);
          if (!session) {
            throw new HttpError(404, `Session '${sessionId}' was not found.`);
          }
          if (session.spots <= 0) {
            throw new HttpError(409, `Sorry, '${session.title}' (${session.day} ${session.time}) is currently full.`);
          }
          const duplicate = data.bookings.find(
            (b) => b.sessionId === sessionId && b.email === email && b.status === "confirmed"
          );
          if (duplicate) {
            throw new HttpError(409, "You already have a confirmed reservation for this session.");
          }

          session.spots -= 1;
          updatedSession = { ...session };
        }

        createdBooking = {
          id: `bk_${crypto.randomUUID().slice(0, 8)}`,
          sessionId,
          selection,
          name,
          email,
          level,
          mat,
          notes,
          status: "confirmed",
          createdAt: new Date().toISOString()
        };

        data.bookings.unshift(createdBooking);
        return data;
      });

      return res.status(201).json({
        ok: true,
        message: "Reservation confirmed.",
        booking: createdBooking,
        session: updatedSession
      });
    } catch (err) {
      return next(err);
    }
  });

  // Cancel a reservation and restore spot if tied to a schedule session
  router.delete("/:id", (req, res, next) => {
    try {
      const bookingId = cleanString(req.params.id, 60);
      let cancelledBooking = null;
      let restoredSession = null;

      store.update((data) => {
        const booking = data.bookings.find((b) => b.id === bookingId);
        if (!booking) {
          throw new HttpError(404, `Booking '${bookingId}' not found.`);
        }
        if (booking.status === "cancelled") {
          throw new HttpError(409, "This reservation is already cancelled.");
        }

        booking.status = "cancelled";
        booking.cancelledAt = new Date().toISOString();
        cancelledBooking = { ...booking };

        if (booking.sessionId) {
          const session = data.schedule.find((s) => s.id === booking.sessionId);
          if (session && session.spots < (session.capacity || 14)) {
            session.spots += 1;
            restoredSession = { ...session };
          }
        }
        return data;
      });

      return res.json({
        ok: true,
        message: "Reservation cancelled.",
        booking: cancelledBooking,
        session: restoredSession
      });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}

module.exports = { createBookingsRouter };
