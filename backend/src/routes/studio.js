const express = require("express");

function createStudioRouter(repo) {
  const router = express.Router();

  router.get("/classes", async (req, res, next) => {
    try {
      const classes = await repo.getClasses(req.query.category);
      res.json({ ok: true, count: classes.length, classes });
    } catch (err) {
      next(err);
    }
  });

  router.get("/teachers", async (_req, res, next) => {
    try {
      const teachers = await repo.getTeachers();
      res.json({ ok: true, count: teachers.length, teachers });
    } catch (err) {
      next(err);
    }
  });

  router.get("/memberships", async (_req, res, next) => {
    try {
      const memberships = await repo.getMemberships();
      res.json({ ok: true, count: memberships.length, memberships });
    } catch (err) {
      next(err);
    }
  });

  router.get("/summary", async (_req, res, next) => {
    try {
      const summary = await repo.getSummary();
      res.json({ ok: true, ...summary });
    } catch (err) {
      next(err);
    }
  });

  return router;
}

module.exports = { createStudioRouter };
