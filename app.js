// ============================================================================
// Prana & Earth Yoga Sanctuary — Interactive Features
// ============================================================================

const SCHEDULE_DATA = [
  { id: "mon-1", day: "Mon", time: "7:00 AM", duration: "60 min", title: "Sunrise Vinyasa Flow", style: "flow", level: "All Levels", teacher: "Gomathi Nair", room: "Sun Room", spots: 5 },
  { id: "mon-2", day: "Mon", time: "12:15 PM", duration: "45 min", title: "Morning Pranayama & Meditation", style: "breath", level: "All Levels", teacher: "Gomathi Nair", room: "Cedar Room", spots: 8 },
  { id: "mon-3", day: "Mon", time: "6:00 PM", duration: "75 min", title: "Candlelit Yin & Sound Bath", style: "restorative", level: "Gentle", teacher: "Elena Vance", room: "Sun Room", spots: 4 },

  { id: "tue-1", day: "Tue", time: "7:30 AM", duration: "60 min", title: "Grounded Hatha & Alignment", style: "flow", level: "Beginner Friendly", teacher: "Arjun Dev", room: "Sun Room", spots: 6 },
  { id: "tue-2", day: "Tue", time: "5:45 PM", duration: "60 min", title: "Sunrise Vinyasa Flow", style: "flow", level: "All Levels", teacher: "Gomathi Nair", room: "Sun Room", spots: 3 },
  { id: "tue-3", day: "Tue", time: "7:15 PM", duration: "75 min", title: "Candlelit Yin & Sound Bath", style: "restorative", level: "Gentle", teacher: "Elena Vance", room: "Cedar Room", spots: 7 },

  { id: "wed-1", day: "Wed", time: "6:45 AM", duration: "45 min", title: "Morning Pranayama & Meditation", style: "breath", level: "All Levels", teacher: "Gomathi Nair", room: "Cedar Room", spots: 9 },
  { id: "wed-2", day: "Wed", time: "9:30 AM", duration: "60 min", title: "Grounded Hatha & Alignment", style: "flow", level: "Beginner Friendly", teacher: "Arjun Dev", room: "Sun Room", spots: 5 },
  { id: "wed-3", day: "Wed", time: "6:30 PM", duration: "75 min", title: "Candlelit Yin & Sound Bath", style: "restorative", level: "Gentle", teacher: "Elena Vance", room: "Sun Room", spots: 2 },

  { id: "thu-1", day: "Thu", time: "7:00 AM", duration: "60 min", title: "Sunrise Vinyasa Flow", style: "flow", level: "All Levels", teacher: "Gomathi Nair", room: "Sun Room", spots: 6 },
  { id: "thu-2", day: "Thu", time: "5:30 PM", duration: "60 min", title: "Grounded Hatha & Alignment", style: "flow", level: "Beginner Friendly", teacher: "Arjun Dev", room: "Cedar Room", spots: 4 },
  { id: "thu-3", day: "Thu", time: "7:15 PM", duration: "75 min", title: "Candlelit Yin & Sound Bath", style: "restorative", level: "Gentle", teacher: "Elena Vance", room: "Sun Room", spots: 5 },

  { id: "fri-1", day: "Fri", time: "7:30 AM", duration: "60 min", title: "Sunrise Vinyasa Flow", style: "flow", level: "All Levels", teacher: "Gomathi Nair", room: "Sun Room", spots: 7 },
  { id: "fri-2", day: "Fri", time: "12:30 PM", duration: "45 min", title: "Morning Pranayama & Meditation", style: "breath", level: "All Levels", teacher: "Elena Vance", room: "Cedar Room", spots: 10 },
  { id: "fri-3", day: "Fri", time: "6:00 PM", duration: "75 min", title: "Candlelit Yin & Sound Bath", style: "restorative", level: "Gentle", teacher: "Elena Vance", room: "Sun Room", spots: 3 },

  { id: "sat-1", day: "Sat", time: "8:30 AM", duration: "60 min", title: "Sunrise Vinyasa Flow", style: "flow", level: "All Levels", teacher: "Gomathi Nair", room: "Sun Room", spots: 4 },
  { id: "sat-2", day: "Sat", time: "10:30 AM", duration: "60 min", title: "Grounded Hatha & Alignment", style: "flow", level: "Beginner Friendly", teacher: "Arjun Dev", room: "Sun Room", spots: 5 },

  { id: "sun-1", day: "Sun", time: "9:00 AM", duration: "45 min", title: "Morning Pranayama & Meditation", style: "breath", level: "All Levels", teacher: "Gomathi Nair", room: "Cedar Room", spots: 8 },
  { id: "sun-2", day: "Sun", time: "5:00 PM", duration: "75 min", title: "Candlelit Yin & Sound Bath", style: "restorative", level: "Gentle", teacher: "Elena Vance", room: "Sun Room", spots: 3 }
];

const BOOKINGS_STORAGE_KEY = "prana_earth_booked_sessions_v1";

function loadBookedIds() {
  try {
    const raw = localStorage.getItem(BOOKINGS_STORAGE_KEY);
    return raw ? new Set(JSON.parse(raw)) : new Set();
  } catch {
    return new Set();
  }
}

function saveBookedIds(bookedSet) {
  try {
    localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify([...bookedSet]));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const bookedSessions = loadBookedIds();
  let activeDay = "Mon";
  let activeStyleFilter = "all";
  let pendingSessionId = null;

  // Footer year
  const yearEl = document.getElementById("current-year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Sticky header shadow
  const header = document.getElementById("site-header");
  window.addEventListener("scroll", () => {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 12);
  });

  // Mobile navigation drawer
  const mobileToggle = document.getElementById("mobile-menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");
  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener("click", () => {
      const isExpanded = mobileToggle.getAttribute("aria-expanded") === "true";
      mobileToggle.setAttribute("aria-expanded", String(!isExpanded));
      mobileDrawer.hidden = isExpanded;
    });

    mobileDrawer.querySelectorAll("a, button").forEach((el) => {
      el.addEventListener("click", () => {
        mobileToggle.setAttribute("aria-expanded", "false");
        mobileDrawer.hidden = true;
      });
    });
  }

  // Toast helper
  const toastEl = document.getElementById("toast");
  let toastTimeout = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toastEl.hidden = true;
    }, 3600);
  }

  // --------------------------------------------------------------------------
  // 1. Signature Class Filter Pills
  // --------------------------------------------------------------------------
  const classPills = document.querySelectorAll("[data-class-filter]");
  const classCards = document.querySelectorAll(".class-card");
  classPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const category = pill.getAttribute("data-class-filter");
      classPills.forEach((p) => {
        p.classList.toggle("active", p === pill);
        p.setAttribute("aria-selected", String(p === pill));
      });
      classCards.forEach((card) => {
        const match = category === "all" || card.getAttribute("data-category") === category;
        card.hidden = !match;
      });
    });
  });

  // --------------------------------------------------------------------------
  // 2. Weekly Schedule Rendering & Filtering
  // --------------------------------------------------------------------------
  const scheduleListEl = document.getElementById("schedule-list");
  const dayTabs = document.querySelectorAll(".day-tab");
  const styleSelect = document.getElementById("schedule-style-filter");

  function renderSchedule() {
    if (!scheduleListEl) return;

    const filtered = SCHEDULE_DATA.filter((item) => {
      const dayMatch = item.day === activeDay;
      const styleMatch = activeStyleFilter === "all" || item.style === activeStyleFilter;
      return dayMatch && styleMatch;
    });

    if (filtered.length === 0) {
      scheduleListEl.innerHTML = `
        <div class="schedule-empty">
          No sessions match this style filter on ${activeDay}. Try selecting “All Class Styles” above.
        </div>
      `;
      return;
    }

    scheduleListEl.innerHTML = filtered
      .map((session) => {
        const isBooked = bookedSessions.has(session.id);
        const remaining = Math.max(0, session.spots - (isBooked ? 1 : 0));
        const lowClass = remaining <= 3 ? "low" : "";
        const label = `${session.title} — ${session.day} ${session.time}`;

        return `
          <article class="schedule-row">
            <div class="schedule-time">
              ${session.time}
              <span class="schedule-duration">${session.duration}</span>
            </div>
            <div>
              <span class="schedule-class-title">${session.title}</span>
              <span class="schedule-level">${session.level}</span>
            </div>
            <div class="schedule-teacher">
              ${session.teacher}
              <span class="schedule-room">${session.room}</span>
            </div>
            <div class="schedule-spots ${lowClass}">
              ${remaining} ${remaining === 1 ? "mat" : "mats"} left
            </div>
            <div>
              <button
                type="button"
                class="btn ${isBooked ? "btn-outline" : "btn-primary"} btn-sm btn-block"
                data-schedule-book="${session.id}"
                data-booking-label="${label}"
                ${isBooked ? "disabled" : ""}
              >
                ${isBooked ? "Reserved ✓" : "Reserve Mat"}
              </button>
            </div>
          </article>
        `;
      })
      .join("");

    scheduleListEl.querySelectorAll("[data-schedule-book]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const sessionId = btn.getAttribute("data-schedule-book");
        const label = btn.getAttribute("data-booking-label");
        openBookingModal(label, sessionId);
      });
    });
  }

  dayTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      activeDay = tab.getAttribute("data-day") || "Mon";
      dayTabs.forEach((t) => {
        t.classList.toggle("active", t === tab);
        t.setAttribute("aria-selected", String(t === tab));
      });
      renderSchedule();
    });
  });

  if (styleSelect) {
    styleSelect.addEventListener("change", () => {
      activeStyleFilter = styleSelect.value;
      renderSchedule();
    });
  }

  renderSchedule();

  // --------------------------------------------------------------------------
  // 3. Interactive 4-4-6 Guided Breathing Pacer
  // --------------------------------------------------------------------------
  const breathToggle = document.getElementById("breath-toggle");
  const breathRing = document.getElementById("breath-ring");
  const breathPhase = document.getElementById("breath-phase");
  const breathTimer = document.getElementById("breath-timer");
  const breathCyclesEl = document.getElementById("breath-cycles");

  const BREATH_PHASES = [
    { name: "Inhale", className: "inhale", seconds: 4 },
    { name: "Hold", className: "hold", seconds: 4 },
    { name: "Exhale", className: "exhale", seconds: 6 }
  ];

  let breathRunning = false;
  let breathInterval = null;
  let phaseIndex = 0;
  let secondsLeft = BREATH_PHASES[0].seconds;
  let completedCycles = 0;

  function setBreathVisual(phaseObj, count) {
    if (!breathRing || !breathPhase || !breathTimer) return;
    breathRing.classList.remove("inhale", "hold", "exhale");
    if (phaseObj) {
      breathRing.classList.add(phaseObj.className);
      breathPhase.textContent = phaseObj.name;
      breathTimer.textContent = `${count}s`;
    } else {
      breathPhase.textContent = "Ready";
      breathTimer.textContent = "4 · 4 · 6";
    }
  }

  function stopBreathPractice() {
    breathRunning = false;
    clearInterval(breathInterval);
    breathInterval = null;
    if (breathToggle) breathToggle.textContent = "Begin Breath Practice";
    setBreathVisual(null, 0);
  }

  if (breathToggle) {
    breathToggle.addEventListener("click", () => {
      if (breathRunning) {
        stopBreathPractice();
        return;
      }

      breathRunning = true;
      phaseIndex = 0;
      secondsLeft = BREATH_PHASES[0].seconds;
      breathToggle.textContent = "Pause Practice";
      setBreathVisual(BREATH_PHASES[0], secondsLeft);

      breathInterval = setInterval(() => {
        secondsLeft -= 1;
        if (secondsLeft <= 0) {
          phaseIndex += 1;
          if (phaseIndex >= BREATH_PHASES.length) {
            phaseIndex = 0;
            completedCycles += 1;
            if (breathCyclesEl) {
              breathCyclesEl.textContent = `Cycles completed: ${completedCycles}`;
            }
          }
          secondsLeft = BREATH_PHASES[phaseIndex].seconds;
        }
        setBreathVisual(BREATH_PHASES[phaseIndex], secondsLeft);
      }, 1000);
    });
  }

  // --------------------------------------------------------------------------
  // 4. FAQ Accordion
  // --------------------------------------------------------------------------
  const faqTriggers = document.querySelectorAll(".faq-trigger");
  faqTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const expanded = trigger.getAttribute("aria-expanded") === "true";
      const panel = trigger.nextElementSibling;
      trigger.setAttribute("aria-expanded", String(!expanded));
      if (panel) panel.hidden = expanded;
    });
  });

  // --------------------------------------------------------------------------
  // 5. Booking Modal & Reservation Handling
  // --------------------------------------------------------------------------
  const modal = document.getElementById("booking-modal");
  const modalClose = document.getElementById("modal-close");
  const bookingFormView = document.getElementById("booking-form-view");
  const bookingSuccessView = document.getElementById("booking-success-view");
  const bookingForm = document.getElementById("booking-form");
  const selectionInput = document.getElementById("booking-selection");
  const confirmationText = document.getElementById("booking-confirmation-text");
  const bookingDoneBtn = document.getElementById("booking-done-btn");

  function openBookingModal(selectionLabel, sessionId = null) {
    if (!modal || !selectionInput) return;
    pendingSessionId = sessionId;
    selectionInput.value = selectionLabel || "14-Day Intro Pass — $29";
    if (bookingFormView) bookingFormView.hidden = false;
    if (bookingSuccessView) bookingSuccessView.hidden = true;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    const nameInput = document.getElementById("booking-name");
    if (nameInput) nameInput.focus();
  }

  function closeBookingModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    pendingSessionId = null;
  }

  document.querySelectorAll("[data-open-booking]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const label = btn.getAttribute("data-open-booking");
      openBookingModal(label, null);
    });
  });

  if (modalClose) modalClose.addEventListener("click", closeBookingModal);
  if (bookingDoneBtn) bookingDoneBtn.addEventListener("click", closeBookingModal);

  if (modal) {
    modal.addEventListener("click", (event) => {
      if (event.target === modal) closeBookingModal();
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal && !modal.hidden) {
      closeBookingModal();
    }
  });

  if (bookingForm) {
    bookingForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const formData = new FormData(bookingForm);
      const guestName = String(formData.get("name") || "").trim();
      const selection = String(formData.get("selection") || "").trim();
      const matChoice = String(formData.get("mat") || "");

      if (pendingSessionId) {
        bookedSessions.add(pendingSessionId);
        saveBookedIds(bookedSessions);
        renderSchedule();
      }

      if (confirmationText) {
        confirmationText.textContent = `Thank you, ${guestName}. We have reserved your spot for “${selection}” (${matChoice.toLowerCase()}).`;
      }

      if (bookingFormView) bookingFormView.hidden = true;
      if (bookingSuccessView) bookingSuccessView.hidden = false;
      bookingForm.reset();
      showToast("Reservation confirmed — see you on the mat.");
    });
  }

  // --------------------------------------------------------------------------
  // 6. Newsletter Form
  // --------------------------------------------------------------------------
  const newsletterForm = document.getElementById("newsletter-form");
  if (newsletterForm) {
    newsletterForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const emailInput = document.getElementById("newsletter-email");
      const email = emailInput ? emailInput.value.trim() : "";
      if (!email) return;
      newsletterForm.reset();
      showToast(`Welcome to Sunday Sanctuary Notes (${email}).`);
    });
  }
});
