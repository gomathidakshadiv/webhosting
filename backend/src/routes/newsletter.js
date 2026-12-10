const express = require("express");
const crypto = require("crypto");
const { isValidEmail, cleanString, HttpError } = require("../middleware/validate");

function createNewsletterRouter(store) {
  const router = express.Router();

  router.get("/", (_req, res) => {
    const data = store.read();
    res.json({ ok: true, count: data.newsletter.length, subscribers: data.newsletter });
  });

  router.post("/", (req, res, next) => {
    try {
      const email = cleanString(req.body.email, 120).toLowerCase();
      if (!isValidEmail(email)) {
        throw new HttpError(400, "Please enter a valid email address.");
      }

      let subscriber = null;
      let alreadySubscribed = false;

      store.update((data) => {
        const existing = data.newsletter.find((item) => item.email === email);
        if (existing) {
          alreadySubscribed = true;
          subscriber = existing;
          return data;
        }
        subscriber = {
          id: `sub_${crypto.randomUUID().slice(0, 8)}`,
          email,
          subscribedAt: new Date().toISOString()
        };
        data.newsletter.unshift(subscriber);
        return data;
      });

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
