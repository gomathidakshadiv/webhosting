const express = require("express");

function createStudioRouter(store) {
  const router = express.Router();

  router.get("/classes", (req, res) => {
    const { category } = req.query;
    const data = store.read();
    let classes = data.classes;
    if (category && category !== "all") {
      classes = classes.filter((c) => c.category === category);
    }
    res.json({ ok: true, count: classes.length, classes });
  });

  router.get("/teachers", (_req, res) => {
    const data = store.read();
    res.json({ ok: true, count: data.teachers.length, teachers: data.teachers });
  });

  router.get("/memberships", (_req, res) => {
    const data = store.read();
    res.json({ ok: true, count: data.memberships.length, memberships: data.memberships });
  });

  router.get("/summary", (_req, res) => {
    const data = store.read();
    const totalSpotsAvailable = data.schedule.reduce((sum, s) => sum + s.spots, 0);
    res.json({
      ok: true,
      studio: "Prana & Earth Yoga Sanctuary",
      weeklySessionsCount: data.schedule.length,
      totalSpotsAvailable,
      activeBookingsCount: data.bookings.filter((b) => b.status === "confirmed").length,
      newsletterSubscribersCount: data.newsletter.length
    });
  });

  return router;
}

module.exports = { createStudioRouter };
