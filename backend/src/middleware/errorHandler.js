const { HttpError } = require("./validate");

function notFoundHandler(req, res, next) {
  if (req.path.startsWith("/api/")) {
    return next(new HttpError(404, `Endpoint not found: ${req.method} ${req.originalUrl}`));
  }
  return res.status(404).send("Not Found");
}

function errorHandler(err, req, res, _next) {
  const status = err.status || 500;
  const payload = {
    ok: false,
    error: err.message || "Internal Server Error"
  };
  if (err.details) {
    payload.details = err.details;
  }
  if (status >= 500) {
    console.error("[API Error]", err);
  }
  res.status(status).json(payload);
}

module.exports = { notFoundHandler, errorHandler };
