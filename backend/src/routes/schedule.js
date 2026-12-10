const express = require("express");
const { HttpError } = require("../middleware/validate");

function createScheduleRouter(store) {
  const router = express.Router();

  router.get("/", (req, res) => {
    const { day, style } = req.query;
    const data = store.read();
    let sessions = data.schedule;

    if (day && day !== "all") {
      sessions = sessions.filter((s) => s.day.toLowerCase() === String(day).toLowerCase());
    }
    if (style && style !== "all") {
      sessions = sessions.filter((s) => s.style === style);
    }

    res.json({ ok: true, count: sessions.length, schedule: sessions });
  });

  router.get("/:id", (req, res, next) => {
    const data = store.read();
    const session = data.schedule.find((s) => s.id === req.params.id);
    if (!session) {
      return next(new HttpError(404, `Schedule session '${req.params.id}' not found.`));
    }
    return res.json({ ok: true, session });
  });

  return router;
}

module.exports = { createScheduleRouter };
