const fs = require("fs");
const path = require("path");

const DEFAULT_DATA_FILE = path.join(__dirname, "..", "..", "data", "store.json");

const SEED_DATA = {
  classes: [
    {
      id: "sunrise-vinyasa",
      title: "Sunrise Vinyasa Flow",
      category: "flow",
      badge: "Dynamic Flow",
      duration: "60 min",
      level: "All Levels",
      temp: "Gentle Warmth 25°C",
      description:
        "Fluid, breath-synchronized sequences that awaken the spine, build core warmth, and invite creative transitions with accessible modifications.",
      image: "assets/class-vinyasa.jpg"
    },
    {
      id: "grounded-hatha",
      title: "Grounded Hatha & Alignment",
      category: "flow",
      badge: "Foundations",
      duration: "60 min",
      level: "Beginner Friendly",
      temp: "Unheated",
      description:
        "Unhurried standing and seated postures held for 5–8 breaths to cultivate balance, joint stability, and deeper body awareness.",
      image: "assets/class-hatha.jpg"
    },
    {
      id: "candlelit-yin",
      title: "Candlelit Yin & Sound Bath",
      category: "restorative",
      badge: "Restorative",
      duration: "75 min",
      level: "Gentle",
      temp: "Bolsters & Sound",
      description:
        "Long-held floor postures supported by organic bolsters and wool blankets, closed with resonant Himalayan singing bowls.",
      image: "assets/class-yin.jpg"
    },
    {
      id: "morning-pranayama",
      title: "Morning Pranayama & Meditation",
      category: "breath",
      badge: "Breath & Stillness",
      duration: "45 min",
      level: "All Levels",
      temp: "Seated Practice",
      description:
        "Classical breathing techniques including Nadi Shodhana and gentle breath retention paired with guided mindfulness to clear mental fog.",
      image: "assets/hero-studio.jpg"
    }
  ],
  teachers: [
    {
      id: "gomathi-nair",
      name: "Gomathi Nair",
      role: "Founder · Vinyasa & Pranayama",
      bio: "Trained in Mysore and somatic anatomy, Gomathi blends lyrical, breath-paced sequencing with quiet meditative clarity.",
      image: "assets/instructor-1.jpg"
    },
    {
      id: "arjun-dev",
      name: "Arjun Dev",
      role: "Hatha Alignment & Mobility",
      bio: "Specializing in functional joint longevity and beginner foundations, Arjun makes nuanced alignment intuitive and welcoming.",
      image: "assets/instructor-2.jpg"
    },
    {
      id: "elena-vance",
      name: "Elena Vance",
      role: "Yin Yoga & Sound Healing",
      bio: "Elena weaves fascia-releasing Yin holds with live acoustic overtones to guide busy minds toward deep restorative sleep.",
      image: "assets/instructor-3.jpg"
    }
  ],
  memberships: [
    {
      id: "intro-14-day",
      label: "New to the Studio",
      name: "14-Day Intro Sanctuary",
      price: 29,
      period: "/ 2 weeks",
      featured: false
    },
    {
      id: "unlimited-monthly",
      label: "Dedicated Practice",
      name: "Unlimited Monthly",
      price: 135,
      period: "/ month",
      featured: true
    },
    {
      id: "five-class-pack",
      label: "Flexible Rhythm",
      name: "5-Class Flex Pack",
      price: 85,
      period: "/ 5 classes ($17 each)",
      featured: false
    }
  ],
  schedule: [
    { id: "mon-1", day: "Mon", time: "7:00 AM", duration: "60 min", title: "Sunrise Vinyasa Flow", style: "flow", level: "All Levels", teacher: "Gomathi Nair", room: "Sun Room", capacity: 14, spots: 5 },
    { id: "mon-2", day: "Mon", time: "12:15 PM", duration: "45 min", title: "Morning Pranayama & Meditation", style: "breath", level: "All Levels", teacher: "Gomathi Nair", room: "Cedar Room", capacity: 14, spots: 8 },
    { id: "mon-3", day: "Mon", time: "6:00 PM", duration: "75 min", title: "Candlelit Yin & Sound Bath", style: "restorative", level: "Gentle", teacher: "Elena Vance", room: "Sun Room", capacity: 14, spots: 4 },

    { id: "tue-1", day: "Tue", time: "7:30 AM", duration: "60 min", title: "Grounded Hatha & Alignment", style: "flow", level: "Beginner Friendly", teacher: "Arjun Dev", room: "Sun Room", capacity: 14, spots: 6 },
    { id: "tue-2", day: "Tue", time: "5:45 PM", duration: "60 min", title: "Sunrise Vinyasa Flow", style: "flow", level: "All Levels", teacher: "Gomathi Nair", room: "Sun Room", capacity: 14, spots: 3 },
    { id: "tue-3", day: "Tue", time: "7:15 PM", duration: "75 min", title: "Candlelit Yin & Sound Bath", style: "restorative", level: "Gentle", teacher: "Elena Vance", room: "Cedar Room", capacity: 14, spots: 7 },

    { id: "wed-1", day: "Wed", time: "6:45 AM", duration: "45 min", title: "Morning Pranayama & Meditation", style: "breath", level: "All Levels", teacher: "Gomathi Nair", room: "Cedar Room", capacity: 14, spots: 9 },
    { id: "wed-2", day: "Wed", time: "9:30 AM", duration: "60 min", title: "Grounded Hatha & Alignment", style: "flow", level: "Beginner Friendly", teacher: "Arjun Dev", room: "Sun Room", capacity: 14, spots: 5 },
    { id: "wed-3", day: "Wed", time: "6:30 PM", duration: "75 min", title: "Candlelit Yin & Sound Bath", style: "restorative", level: "Gentle", teacher: "Elena Vance", room: "Sun Room", capacity: 14, spots: 2 },

    { id: "thu-1", day: "Thu", time: "7:00 AM", duration: "60 min", title: "Sunrise Vinyasa Flow", style: "flow", level: "All Levels", teacher: "Gomathi Nair", room: "Sun Room", capacity: 14, spots: 6 },
    { id: "thu-2", day: "Thu", time: "5:30 PM", duration: "60 min", title: "Grounded Hatha & Alignment", style: "flow", level: "Beginner Friendly", teacher: "Arjun Dev", room: "Cedar Room", capacity: 14, spots: 4 },
    { id: "thu-3", day: "Thu", time: "7:15 PM", duration: "75 min", title: "Candlelit Yin & Sound Bath", style: "restorative", level: "Gentle", teacher: "Elena Vance", room: "Sun Room", capacity: 14, spots: 5 },

    { id: "fri-1", day: "Fri", time: "7:30 AM", duration: "60 min", title: "Sunrise Vinyasa Flow", style: "flow", level: "All Levels", teacher: "Gomathi Nair", room: "Sun Room", capacity: 14, spots: 7 },
    { id: "fri-2", day: "Fri", time: "12:30 PM", duration: "45 min", title: "Morning Pranayama & Meditation", style: "breath", level: "All Levels", teacher: "Elena Vance", room: "Cedar Room", capacity: 14, spots: 10 },
    { id: "fri-3", day: "Fri", time: "6:00 PM", duration: "75 min", title: "Candlelit Yin & Sound Bath", style: "restorative", level: "Gentle", teacher: "Elena Vance", room: "Sun Room", capacity: 14, spots: 3 },

    { id: "sat-1", day: "Sat", time: "8:30 AM", duration: "60 min", title: "Sunrise Vinyasa Flow", style: "flow", level: "All Levels", teacher: "Gomathi Nair", room: "Sun Room", capacity: 14, spots: 4 },
    { id: "sat-2", day: "Sat", time: "10:30 AM", duration: "60 min", title: "Grounded Hatha & Alignment", style: "flow", level: "Beginner Friendly", teacher: "Arjun Dev", room: "Sun Room", capacity: 14, spots: 5 },

    { id: "sun-1", day: "Sun", time: "9:00 AM", duration: "45 min", title: "Morning Pranayama & Meditation", style: "breath", level: "All Levels", teacher: "Gomathi Nair", room: "Cedar Room", capacity: 14, spots: 8 },
    { id: "sun-2", day: "Sun", time: "5:00 PM", duration: "75 min", title: "Candlelit Yin & Sound Bath", style: "restorative", level: "Gentle", teacher: "Elena Vance", room: "Sun Room", capacity: 14, spots: 3 }
  ],
  bookings: [],
  newsletter: [],
  breathLogs: [],
  inquiries: []
};

/**
 * Create a JSON-backed data store for the Yoga Sanctuary backend.
 */
function createStore(dataFile = DEFAULT_DATA_FILE) {
  function cloneSeed() {
    return JSON.parse(JSON.stringify(SEED_DATA));
  }

  function ensureFile() {
    const dir = path.dirname(dataFile);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(dataFile)) {
      fs.writeFileSync(dataFile, JSON.stringify(cloneSeed(), null, 2), "utf8");
    }
  }

  function read() {
    ensureFile();
    const raw = fs.readFileSync(dataFile, "utf8");
    return JSON.parse(raw);
  }

  function write(nextData) {
    ensureFile();
    const tmpFile = `${dataFile}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(nextData, null, 2), "utf8");
    fs.renameSync(tmpFile, dataFile);
  }

  function update(mutator) {
    const current = read();
    const updated = mutator(current) || current;
    write(updated);
    return updated;
  }

  ensureFile();

  return { read, write, update, dataFile };
}

module.exports = { createStore, SEED_DATA };
