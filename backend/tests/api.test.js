const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const os = require("node:os");
const path = require("node:path");
const { PassThrough } = require("node:stream");
const { createApp } = require("../src/app");

/**
 * Invoke an Express app in-process without opening a TCP socket.
 */
function invokeApp(app, method, urlPath, body = null) {
  return new Promise((resolve, reject) => {
    const socket = new PassThrough();
    const req = new http.IncomingMessage(socket);
    req.method = method;
    req.url = urlPath;
    req.headers = { host: "localhost" };

    if (body !== null) {
      const payload = Buffer.from(JSON.stringify(body), "utf8");
      req.headers["content-type"] = "application/json";
      req.headers["content-length"] = String(payload.length);
      req.push(payload);
    }
    req.push(null);

    const res = new http.ServerResponse(req);
    const chunks = [];
    const origWrite = res.write.bind(res);
    const origEnd = res.end.bind(res);

    res.write = (chunk, encoding, cb) => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
      return origWrite(chunk, encoding, cb);
    };

    res.end = (chunk, encoding, cb) => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
      origEnd(chunk, encoding, cb);
      const rawBody = Buffer.concat(chunks).toString("utf8");
      let json = null;
      try {
        json = JSON.parse(rawBody);
      } catch {
        json = null;
      }
      resolve({ status: res.statusCode, rawBody, json, headers: res.getHeaders() });
    };

    res.on("error", reject);
    app(req, res);
  });
}

function createTestContext() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "prana-earth-test-"));
  const dataFile = path.join(tmpDir, "store.json");
  const { app } = createApp({ dataFile });
  return {
    request: (method, urlPath, body = null) => invokeApp(app, method, urlPath, body),
    cleanup: () => fs.rmSync(tmpDir, { recursive: true, force: true })
  };
}

test("GET /api/health and /api/studio/summary return healthy studio metadata", async () => {
  const ctx = createTestContext();
  try {
    const healthRes = await ctx.request("GET", "/api/health");
    assert.equal(healthRes.status, 200);
    assert.equal(healthRes.json.ok, true);

    const summaryRes = await ctx.request("GET", "/api/studio/summary");
    assert.equal(summaryRes.status, 200);
    assert.equal(summaryRes.json.weeklySessionsCount, 19);
  } finally {
    ctx.cleanup();
  }
});

test("GET /api/schedule filters by day and style", async () => {
  const ctx = createTestContext();
  try {
    const res = await ctx.request("GET", "/api/schedule?day=Mon&style=flow");
    assert.equal(res.status, 200);
    assert.equal(res.json.ok, true);
    assert.equal(res.json.count, 1);
    assert.equal(res.json.schedule[0].id, "mon-1");
  } finally {
    ctx.cleanup();
  }
});

test("POST & DELETE /api/bookings reserves mat, prevents duplicates, and restores spot on cancel", async () => {
  const ctx = createTestContext();
  try {
    const beforeRes = await ctx.request("GET", "/api/schedule/mon-1");
    assert.equal(beforeRes.json.session.spots, 5);

    const createRes = await ctx.request("POST", "/api/bookings", {
      sessionId: "mon-1",
      selection: "Sunrise Vinyasa Flow — Mon 7:00 AM",
      name: "Gomathi Nair",
      email: "gomathi@example.com",
      level: "Intermediate",
      mat: "Provide studio cork mat"
    });
    assert.equal(createRes.status, 201);
    assert.equal(createRes.json.ok, true);
    assert.equal(createRes.json.session.spots, 4);

    const dupRes = await ctx.request("POST", "/api/bookings", {
      sessionId: "mon-1",
      selection: "Sunrise Vinyasa Flow — Mon 7:00 AM",
      name: "Gomathi Nair",
      email: "gomathi@example.com"
    });
    assert.equal(dupRes.status, 409);

    const cancelRes = await ctx.request("DELETE", `/api/bookings/${createRes.json.booking.id}`);
    assert.equal(cancelRes.status, 200);
    assert.equal(cancelRes.json.booking.status, "cancelled");
    assert.equal(cancelRes.json.session.spots, 5);
  } finally {
    ctx.cleanup();
  }
});

test("POST /api/newsletter validates email and handles duplicates gracefully", async () => {
  const ctx = createTestContext();
  try {
    const badRes = await ctx.request("POST", "/api/newsletter", { email: "not-an-email" });
    assert.equal(badRes.status, 400);

    const firstRes = await ctx.request("POST", "/api/newsletter", { email: "maya@example.com" });
    assert.equal(firstRes.status, 201);

    const secondRes = await ctx.request("POST", "/api/newsletter", { email: "maya@example.com" });
    assert.equal(secondRes.status, 200);
    assert.equal(secondRes.json.alreadySubscribed, true);
  } finally {
    ctx.cleanup();
  }
});

test("POST /api/wellness/breath-logs persists completed breathing cycles", async () => {
  const ctx = createTestContext();
  try {
    const res = await ctx.request("POST", "/api/wellness/breath-logs", { cycles: 3 });
    assert.equal(res.status, 201);
    assert.equal(res.json.totalCycles, 3);
  } finally {
    ctx.cleanup();
  }
});

test("GET / serves the Yoga Sanctuary frontend HTML", async () => {
  const ctx = createTestContext();
  try {
    const res = await ctx.request("GET", "/");
    assert.equal(res.status, 200);
    assert.match(res.rawBody, /Prana &amp; Earth/);
  } finally {
    ctx.cleanup();
  }
});
