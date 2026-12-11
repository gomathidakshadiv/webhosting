const express = require("express");
const { HttpError } = require("../middleware/validate");

function createScheduleRouter(repo) {
  const router = express.Router();

  router.get("/", async (req, res, next) => {
    try {
      const { day, style } = req.query;
      const sessions = await repo.getSchedule({ day, style });
      res.json({ ok: true, count: sessions.length, schedule: sessions });
    } catch (err) {
      next(err);
    }
  });

  router.get("/:id", async (req, res, next) => {
    try {
      const session = await repo.getSessionById(req.params.id);
      if (!session) {
        return next(new HttpError(404, `Schedule session '${req.params.id}' not found.`));
      }
      return res.json({ ok: true, session });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}

module.exports = { createScheduleRouter };
