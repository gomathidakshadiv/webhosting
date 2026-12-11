const crypto = require("crypto");
const { Pool } = require("pg");
const { createStore, SEED_DATA } = require("./db");
const { HttpError } = require("../middleware/validate");

function mapSessionRow(row) {
  return {
    id: row.id,
    day: row.day,
    time: row.time,
    duration: row.duration,
    title: row.title,
    style: row.style,
    level: row.level,
    teacher: row.teacher,
    room: row.room,
    capacity: row.capacity,
    spots: row.spots
  };
}

function mapBookingRow(row) {
  return {
    id: row.id,
    sessionId: row.session_id,
    selection: row.selection,
    name: row.name,
    email: row.email,
    level: row.level,
    mat: row.mat,
    notes: row.notes,
    status: row.status,
    createdAt: row.created_at,
    cancelledAt: row.cancelled_at || undefined
  };
}

/**
 * Create a PostgreSQL-backed repository for Supabase.
 */
function createPostgresRepository(databaseUrl) {
  const pool = new Pool({
    connectionString: databaseUrl,
    ssl: { rejectUnauthorized: false },
    max: 10,
    idleTimeoutMillis: 20000,
    connectionTimeoutMillis: 10000,
    keepAlive: true
  });

  pool.on("error", (err) => {
    console.error("[Postgres Pool Error]", err.message);
  });

  let seededPromise = null;

  async function ensureSeeded() {
    if (seededPromise) return seededPromise;
    seededPromise = (async () => {
      const client = await pool.connect();
      try {
        const { rows } = await client.query("select count(*)::int as cnt from public.schedule_sessions");
        if (rows[0].cnt > 0) return;

        for (let i = 0; i < SEED_DATA.classes.length; i += 1) {
          const c = SEED_DATA.classes[i];
          await client.query(
            `insert into public.studio_classes (id, title, category, badge, duration, level, temp, description, image, sort_order)
             values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) on conflict (id) do nothing`,
            [c.id, c.title, c.category, c.badge, c.duration, c.level, c.temp, c.description, c.image, i + 1]
          );
        }

        for (let i = 0; i < SEED_DATA.teachers.length; i += 1) {
          const t = SEED_DATA.teachers[i];
          await client.query(
            `insert into public.teachers (id, name, role, bio, image, sort_order)
             values ($1,$2,$3,$4,$5,$6) on conflict (id) do nothing`,
            [t.id, t.name, t.role, t.bio, t.image, i + 1]
          );
        }

        for (let i = 0; i < SEED_DATA.memberships.length; i += 1) {
          const m = SEED_DATA.memberships[i];
          await client.query(
            `insert into public.memberships (id, label, name, price, period, featured, sort_order)
             values ($1,$2,$3,$4,$5,$6,$7) on conflict (id) do nothing`,
            [m.id, m.label, m.name, m.price, m.period, m.featured, i + 1]
          );
        }

        for (let i = 0; i < SEED_DATA.schedule.length; i += 1) {
          const s = SEED_DATA.schedule[i];
          await client.query(
            `insert into public.schedule_sessions (id, day, time, duration, title, style, level, teacher, room, capacity, spots, sort_order)
             values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) on conflict (id) do nothing`,
            [s.id, s.day, s.time, s.duration, s.title, s.style, s.level, s.teacher, s.room, s.capacity, s.spots, i + 1]
          );
        }
      } finally {
        client.release();
      }
    })();
    return seededPromise;
  }

  return {
    mode: "postgres",

    async getClasses(category) {
      await ensureSeeded();
      if (category && category !== "all") {
        const { rows } = await pool.query(
          "select id, title, category, badge, duration, level, temp, description, image from public.studio_classes where category = $1 order by sort_order asc",
          [category]
        );
        return rows;
      }
      const { rows } = await pool.query(
        "select id, title, category, badge, duration, level, temp, description, image from public.studio_classes order by sort_order asc"
      );
      return rows;
    },

    async getTeachers() {
      await ensureSeeded();
      const { rows } = await pool.query(
        "select id, name, role, bio, image from public.teachers order by sort_order asc"
      );
      return rows;
    },

    async getMemberships() {
      await ensureSeeded();
      const { rows } = await pool.query(
        "select id, label, name, price, period, featured from public.memberships order by sort_order asc"
      );
      return rows;
    },

    async getSummary() {
      await ensureSeeded();
      const { rows } = await pool.query(`
        select
          (select count(*)::int from public.schedule_sessions) as weekly_sessions_count,
          (select coalesce(sum(spots), 0)::int from public.schedule_sessions) as total_spots_available,
          (select count(*)::int from public.bookings where status = 'confirmed') as active_bookings_count,
          (select count(*)::int from public.newsletter_subscribers) as newsletter_subscribers_count
      `);
      const r = rows[0];
      return {
        studio: "Prana & Earth Yoga Sanctuary",
        weeklySessionsCount: r.weekly_sessions_count,
        totalSpotsAvailable: r.total_spots_available,
        activeBookingsCount: r.active_bookings_count,
        newsletterSubscribersCount: r.newsletter_subscribers_count
      };
    },

    async getSchedule({ day, style } = {}) {
      await ensureSeeded();
      const conditions = [];
      const params = [];
      if (day && day !== "all") {
        params.push(String(day).toLowerCase());
        conditions.push(`lower(day) = $${params.length}`);
      }
      if (style && style !== "all") {
        params.push(style);
        conditions.push(`style = $${params.length}`);
      }
      const where = conditions.length ? `where ${conditions.join(" and ")}` : "";
      const { rows } = await pool.query(
        `select id, day, time, duration, title, style, level, teacher, room, capacity, spots
         from public.schedule_sessions ${where} order by sort_order asc`,
        params
      );
      return rows.map(mapSessionRow);
    },

    async getSessionById(id) {
      await ensureSeeded();
      const { rows } = await pool.query(
        `select id, day, time, duration, title, style, level, teacher, room, capacity, spots
         from public.schedule_sessions where id = $1`,
        [id]
      );
      return rows[0] ? mapSessionRow(rows[0]) : null;
    },

    async listBookings(emailFilter) {
      await ensureSeeded();
      if (emailFilter) {
        const { rows } = await pool.query(
          "select * from public.bookings where lower(email) = $1 order by created_at desc",
          [emailFilter.toLowerCase()]
        );
        return rows.map(mapBookingRow);
      }
      const { rows } = await pool.query("select * from public.bookings order by created_at desc");
      return rows.map(mapBookingRow);
    },

    async createBooking({ sessionId, selection, name, email, level, mat, notes }) {
      await ensureSeeded();
      const client = await pool.connect();
      try {
        await client.query("begin");
        let updatedSession = null;

        if (sessionId) {
          const { rows: sessionRows } = await client.query(
            "select * from public.schedule_sessions where id = $1 for update",
            [sessionId]
          );
          const session = sessionRows[0];
          if (!session) {
            throw new HttpError(404, `Session '${sessionId}' was not found.`);
          }
          if (session.spots <= 0) {
            throw new HttpError(409, `Sorry, '${session.title}' (${session.day} ${session.time}) is currently full.`);
          }

          const { rows: dupRows } = await client.query(
            "select id from public.bookings where session_id = $1 and lower(email) = $2 and status = 'confirmed' limit 1",
            [sessionId, email.toLowerCase()]
          );
          if (dupRows.length > 0) {
            throw new HttpError(409, "You already have a confirmed reservation for this session.");
          }

          const { rows: updatedRows } = await client.query(
            "update public.schedule_sessions set spots = spots - 1 where id = $1 returning *",
            [sessionId]
          );
          updatedSession = mapSessionRow(updatedRows[0]);
        }

        const bookingId = `bk_${crypto.randomUUID().slice(0, 8)}`;
        const { rows: bookingRows } = await client.query(
          `insert into public.bookings (id, session_id, selection, name, email, level, mat, notes, status)
           values ($1, $2, $3, $4, $5, $6, $7, $8, 'confirmed') returning *`,
          [bookingId, sessionId || null, selection, name, email.toLowerCase(), level, mat, notes]
        );

        await client.query("commit");
        return { booking: mapBookingRow(bookingRows[0]), session: updatedSession };
      } catch (err) {
        await client.query("rollback");
        throw err;
      } finally {
        client.release();
      }
    },

    async cancelBooking(bookingId) {
      await ensureSeeded();
      const client = await pool.connect();
      try {
        await client.query("begin");
        const { rows: bookingRows } = await client.query(
          "select * from public.bookings where id = $1 for update",
          [bookingId]
        );
        const booking = bookingRows[0];
        if (!booking) {
          throw new HttpError(404, `Booking '${bookingId}' not found.`);
        }
        if (booking.status === "cancelled") {
          throw new HttpError(409, "This reservation is already cancelled.");
        }

        const { rows: cancelledRows } = await client.query(
          "update public.bookings set status = 'cancelled', cancelled_at = now() where id = $1 returning *",
          [bookingId]
        );

        let restoredSession = null;
        if (booking.session_id) {
          const { rows: sessionRows } = await client.query(
            "update public.schedule_sessions set spots = least(capacity, spots + 1) where id = $1 returning *",
            [booking.session_id]
          );
          if (sessionRows[0]) {
            restoredSession = mapSessionRow(sessionRows[0]);
          }
        }

        await client.query("commit");
        return { booking: mapBookingRow(cancelledRows[0]), session: restoredSession };
      } catch (err) {
        await client.query("rollback");
        throw err;
      } finally {
        client.release();
      }
    },

    async listNewsletterSubscribers() {
      await ensureSeeded();
      const { rows } = await pool.query(
        "select id, email, subscribed_at as \"subscribedAt\" from public.newsletter_subscribers order by subscribed_at desc"
      );
      return rows;
    },

    async subscribeNewsletter(email) {
      await ensureSeeded();
      const normalized = email.toLowerCase();
      const { rows: existing } = await pool.query(
        "select id, email, subscribed_at as \"subscribedAt\" from public.newsletter_subscribers where email = $1",
        [normalized]
      );
      if (existing.length > 0) {
        return { alreadySubscribed: true, subscriber: existing[0] };
      }
      const id = `sub_${crypto.randomUUID().slice(0, 8)}`;
      const { rows } = await pool.query(
        "insert into public.newsletter_subscribers (id, email) values ($1, $2) returning id, email, subscribed_at as \"subscribedAt\"",
        [id, normalized]
      );
      return { alreadySubscribed: false, subscriber: rows[0] };
    },

    async getBreathLogsSummary() {
      await ensureSeeded();
      const { rows } = await pool.query(
        "select coalesce(sum(cycles), 0)::int as \"totalCycles\", count(*)::int as \"logsCount\" from public.breath_logs"
      );
      return rows[0];
    },

    async logBreathCycles(cycles) {
      await ensureSeeded();
      const id = `br_${crypto.randomUUID().slice(0, 8)}`;
      const { rows: inserted } = await pool.query(
        "insert into public.breath_logs (id, cycles, pattern) values ($1, $2, '4-4-6') returning id, cycles, pattern, logged_at as \"loggedAt\"",
        [id, cycles]
      );
      const { totalCycles } = await this.getBreathLogsSummary();
      return { log: inserted[0], totalCycles };
    },

    async createInquiry({ name, email, message }) {
      await ensureSeeded();
      const id = `inq_${crypto.randomUUID().slice(0, 8)}`;
      const { rows } = await pool.query(
        "insert into public.inquiries (id, name, email, message) values ($1, $2, $3, $4) returning id, name, email, message, created_at as \"createdAt\"",
        [id, name, email.toLowerCase(), message]
      );
      return rows[0];
    },

    async close() {
      await pool.end();
    }
  };
}

/**
 * Create a local JSON-file-backed repository for offline/dev/test mode.
 */
function createJsonRepository(dataFile) {
  const store = createStore(dataFile);

  return {
    mode: "json",

    async getClasses(category) {
      const data = store.read();
      return category && category !== "all"
        ? data.classes.filter((c) => c.category === category)
        : data.classes;
    },

    async getTeachers() {
      return store.read().teachers;
    },

    async getMemberships() {
      return store.read().memberships;
    },

    async getSummary() {
      const data = store.read();
      return {
        studio: "Prana & Earth Yoga Sanctuary",
        weeklySessionsCount: data.schedule.length,
        totalSpotsAvailable: data.schedule.reduce((sum, s) => sum + s.spots, 0),
        activeBookingsCount: data.bookings.filter((b) => b.status === "confirmed").length,
        newsletterSubscribersCount: data.newsletter.length
      };
    },

    async getSchedule({ day, style } = {}) {
      let sessions = store.read().schedule;
      if (day && day !== "all") {
        sessions = sessions.filter((s) => s.day.toLowerCase() === String(day).toLowerCase());
      }
      if (style && style !== "all") {
        sessions = sessions.filter((s) => s.style === style);
      }
      return sessions;
    },

    async getSessionById(id) {
      return store.read().schedule.find((s) => s.id === id) || null;
    },

    async listBookings(emailFilter) {
      const bookings = store.read().bookings;
      return emailFilter
        ? bookings.filter((b) => b.email.toLowerCase() === emailFilter.toLowerCase())
        : bookings;
    },

    async createBooking({ sessionId, selection, name, email, level, mat, notes }) {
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
            (b) => b.sessionId === sessionId && b.email === email.toLowerCase() && b.status === "confirmed"
          );
          if (duplicate) {
            throw new HttpError(409, "You already have a confirmed reservation for this session.");
          }
          session.spots -= 1;
          updatedSession = { ...session };
        }

        createdBooking = {
          id: `bk_${crypto.randomUUID().slice(0, 8)}`,
          sessionId: sessionId || null,
          selection,
          name,
          email: email.toLowerCase(),
          level,
          mat,
          notes,
          status: "confirmed",
          createdAt: new Date().toISOString()
        };
        data.bookings.unshift(createdBooking);
        return data;
      });

      return { booking: createdBooking, session: updatedSession };
    },

    async cancelBooking(bookingId) {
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

      return { booking: cancelledBooking, session: restoredSession };
    },

    async listNewsletterSubscribers() {
      return store.read().newsletter;
    },

    async subscribeNewsletter(email) {
      const normalized = email.toLowerCase();
      let subscriber = null;
      let alreadySubscribed = false;

      store.update((data) => {
        const existing = data.newsletter.find((item) => item.email === normalized);
        if (existing) {
          alreadySubscribed = true;
          subscriber = existing;
          return data;
        }
        subscriber = {
          id: `sub_${crypto.randomUUID().slice(0, 8)}`,
          email: normalized,
          subscribedAt: new Date().toISOString()
        };
        data.newsletter.unshift(subscriber);
        return data;
      });

      return { alreadySubscribed, subscriber };
    },

    async getBreathLogsSummary() {
      const data = store.read();
      const totalCycles = data.breathLogs.reduce((sum, entry) => sum + entry.cycles, 0);
      return { totalCycles, logsCount: data.breathLogs.length };
    },

    async logBreathCycles(cycles) {
      let logEntry = null;
      let totalCycles = 0;

      store.update((data) => {
        logEntry = {
          id: `br_${crypto.randomUUID().slice(0, 8)}`,
          cycles,
          pattern: "4-4-6",
          loggedAt: new Date().toISOString()
        };
        data.breathLogs.unshift(logEntry);
        totalCycles = data.breathLogs.reduce((sum, entry) => sum + entry.cycles, 0);
        return data;
      });

      return { log: logEntry, totalCycles };
    },

    async createInquiry({ name, email, message }) {
      let inquiry = null;
      store.update((data) => {
        inquiry = {
          id: `inq_${crypto.randomUUID().slice(0, 8)}`,
          name,
          email: email.toLowerCase(),
          message,
          createdAt: new Date().toISOString()
        };
        data.inquiries.unshift(inquiry);
        return data;
      });
      return inquiry;
    },

    async close() {}
  };
}

function createRepository({ dataFile, databaseUrl } = {}) {
  const effectiveUrl = databaseUrl !== undefined ? databaseUrl : process.env.DATABASE_URL;
  if (effectiveUrl && effectiveUrl.trim()) {
    return createPostgresRepository(effectiveUrl.trim());
  }
  return createJsonRepository(dataFile);
}

module.exports = { createRepository };
