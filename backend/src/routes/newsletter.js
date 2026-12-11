const express = require("express");
const { isValidEmail, cleanString, HttpError } = require("../middleware/validate");

function createNewsletterRouter(repo) {
  const router = express.Router();

  router.get("/", async (_req, res, next) => {
    try {
      const subscribers = await repo.listNewsletterSubscribers();
      res.json({ ok: true, count: subscribers.length, subscribers });
    } catch (err) {
      next(err);
    }
  });

  router.post("/", async (req, res, next) => {
    try {
      const email = cleanString(req.body.email, 120).toLowerCase();
      if (!isValidEmail(email)) {
        throw new HttpError(400, "Please enter a valid email address.");
      }

      const { alreadySubscribed, subscriber } = await repo.subscribeNewsletter(email);
      return res.status(alreadySubscribed ? 200 : 201).json({
        ok: true,
        alreadySubscribed,
        message: alreadySubscribed
          ? "You are already subscribed to Sunday Sanctuary Notes."
          : "Welcome to Sunday Sanctuary Notes.",
        subscriber
      });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}

module.exports = { createNewsletterRouter };
