/**
 * Platform content.
 *
 * Course names, the term dates and what each course covers follow tarikhacademy.com
 * and the Tarikh Academy course posters. Lesson-by-lesson titles, summaries, chapters,
 * resources and flashcards are sample content to be replaced by the teachers.
 *
 * Video links and file links are left empty on purpose: paste a YouTube / Vimeo /
 * Google Drive / .mp4 link into `videoUrl` and the player picks it up automatically.
 */

export type CourseStatus = "current" | "upcoming" | "previous";

export type Course = {
  id: string;
  title: string;
  arabic: string;
  era: string;
  blurb: string;
  status: CourseStatus;
  /** What the course covers, as listed on its poster */
  covering: string[];
  /** Course poster (from tarikhacademy.com) */
  poster?: string;
  /** Sign-up / register-interest form */
  enrolUrl?: string;
  /** Small marker colour, kept inside the brand palette */
  hue: string;
};

export const PREVIOUS_COURSES_URL = "https://beacons.ai/tarikhacademy/previouscourses";
export const SITE_URL = "https://tarikhacademy.com";

export let courses: Course[] = [
  {
    id: "campaigns",
    title: "Campaigns of the Messenger ﷺ",
    arabic: "المغازي",
    era: "1–11 AH · 622–632 CE",
    blurb: "A ten-week journey through the battles and important events from the biography of the greatest of creation ﷺ.",
    status: "current",
    covering: ["Badr", "Uhud", "Conquest of Makkah", "Hunayn", "The treaties"],
    poster: "/courses/campaigns.webp",
    enrolUrl: "https://forms.gle/cEPgTJaomsqcp3mDA",
    hue: "#6a1d2c",
  },
  {
    id: "heroes",
    title: "10 Forgotten Muslim Heroes",
    arabic: "أبطال منسيون",
    era: "Coming soon",
    blurb: "Discover the extraordinary lives of overlooked heroes who defended, revived and shaped Islamic history.",
    status: "upcoming",
    covering: ["Sultan Baybars", "Nureddin Zengi", "Ibn Taymiyyah", "And many more"],
    poster: "/courses/heroes.webp",
    enrolUrl: "https://forms.gle/sMEw21mJsp9owwMN8",
    hue: "#a7754d",
  },
  {
    id: "khulafa",
    title: "The Rightly Guided Caliphs",
    arabic: "الخلفاء الراشدون",
    era: "11–40 AH · 632–661 CE",
    blurb: "Abu Bakr, Umar, Uthman and Ali: state-building, conquest and the first civil strife.",
    status: "previous",
    covering: ["Abu Bakr al-Siddiq", "Umar ibn al-Khattab", "Uthman ibn Affan", "Ali ibn Abi Talib"],
    hue: "#8c3445",
  },
  {
    id: "crusades",
    title: "The Crusades",
    arabic: "الحروب الصليبية",
    era: "488–690 AH · 1095–1291 CE",
    blurb: "Two centuries of war for the Levant, from Clermont to the fall of Acre, told from the Muslim sources.",
    status: "previous",
    covering: ["The First Crusade", "The Zengids", "The Third Crusade", "The fall of Acre"],
    hue: "#7d5a3c",
  },
  {
    id: "salahuddin",
    title: "Salahuddin Ayyubi",
    arabic: "صلاح الدين",
    era: "532–589 AH · 1137–1193 CE",
    blurb: "From Tikrit to Hattin: the life of the sultan who returned Jerusalem to the Muslims.",
    status: "previous",
    covering: ["Early life & Egypt", "Uniting Egypt and Syria", "Hattin", "Jerusalem"],
    hue: "#a7754d",
  },
  {
    id: "ottomans",
    title: "Rise of the Ottomans",
    arabic: "الدولة العثمانية",
    era: "c. 699–974 AH · c. 1299–1566 CE",
    blurb: "A frontier principality that became a world empire, from Osman to Suleiman.",
    status: "previous",
    covering: ["Osman & Orhan", "Kosovo & Ankara", "1453", "Suleiman the Magnificent"],
    hue: "#5e4a4b",
  },
];

const MISSING_COURSE: Course = { id: "", title: "Untitled course", arabic: "", era: "", blurb: "", status: "previous", covering: [], hue: "#6a1d2c" };
export const courseById = (id: string) => courses.find((c) => c.id === id) ?? { ...MISSING_COURSE, id };
export let currentCourse = courses.find((c) => c.status === "current") ?? courses[0];
export let upcomingCourses = courses.filter((c) => c.status === "upcoming");
export let previousCourses = courses.filter((c) => c.status === "previous");

/* ------------------------------------------------------------------ */
/* Live lessons                                                        */
/* ------------------------------------------------------------------ */

export const ZOOM_PLACEHOLDER = "https://zoom.us/j/0000000000";

/** All class times are fixed to this time zone, then shown in each student's own time. */
export const ACADEMY_TZ = "Australia/Sydney";
export const ACADEMY_TZ_LABEL = "Sydney time";

/**
 * The current term. Update at the start of every term.
 * Campaigns of the Messenger ﷺ: 6 p.m. Fridays, starting 16 October, ten weeks (Zoom or recordings).
 */
export type Term = {
  name: string;
  courseId: string;
  startDate: string;
  weeks: number;
  topics: string[];
};

export let currentTerm: Term = {
  name: "Term 4, 2026",
  courseId: "campaigns",
  /** First class, as a Sydney calendar date */
  startDate: "2026-10-16",
  weeks: 10,
  /** Weekly topics in order (sample plan built around the poster's list) */
  topics: [
    "Madinah and the First Expeditions",
    "Badr: The Day of Criterion",
    "Uhud: The Hill of the Archers",
    "The Trench and the Confederates",
    "The Treaty of Hudaybiyyah",
    "Khaybar and the Letters to the Kings",
    "Mu'tah: The Three Commanders",
    "The Conquest of Makkah",
    "Hunayn and the Siege of Ta'if",
    "Tabuk and the Final Campaigns",
  ],
};

export const TOPIC_TBA = "Topic announced in class";

export type LiveSlot = {
  id: string;
  courseId: string;
  title: string;
  /** 0 = Sunday … 6 = Saturday, in Sydney time */
  weekday: number;
  /** 24-hour clock, Sydney time */
  hour: number;
  minute: number;
  durationMin: number;
  zoomUrl: string;
  meetingId: string;
  passcode: string;
};

/** The weekly timetable. Upcoming sessions are generated from it. */
export let weeklyTimetable: LiveSlot[] = [
  {
    id: "fri-class",
    courseId: currentTerm.courseId,
    title: TOPIC_TBA,
    weekday: 5,
    hour: 18,
    minute: 0,
    durationMin: 60,
    zoomUrl: ZOOM_PLACEHOLDER,
    meetingId: "000 000 0000",
    passcode: "tarikh",
  },
];

export type LiveSession = LiveSlot & { start: Date; end: Date; week: number };

/** Year/month/day/weekday of `date` as seen in `tz`. */
function partsIn(date: Date, tz: string) {
  const f = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
    weekday: "short",
  });
  const p = Object.fromEntries(f.formatToParts(date).map((x) => [x.type, x.value]));
  const wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday);
  return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour, min: +p.minute, wd };
}

/** The instant when the wall clock in `tz` reads y-m-d h:min (handles daylight saving). */
export function zonedTime(y: number, m: number, d: number, h: number, min: number, tz = ACADEMY_TZ) {
  const guess = Date.UTC(y, m - 1, d, h, min);
  let t = guess;
  for (let i = 0; i < 2; i++) {
    const p = partsIn(new Date(t), tz);
    t += guess - Date.UTC(p.y, p.m - 1, p.d, p.h, p.min);
  }
  return new Date(t);
}

/** Every class of the current term, in order. */
export function termSessions(): LiveSession[] {
  const [y, m, d] = currentTerm.startDate.split("-").map(Number);
  const out: LiveSession[] = [];
  for (const slot of weeklyTimetable) {
    for (let w = 0; w < currentTerm.weeks; w++) {
      const day = new Date(Date.UTC(y, m - 1, d + w * 7, 12));
      const start = zonedTime(day.getUTCFullYear(), day.getUTCMonth() + 1, day.getUTCDate(), slot.hour, slot.minute);
      out.push({
        ...slot,
        title: currentTerm.topics[w] ?? TOPIC_TBA,
        week: w + 1,
        start,
        end: new Date(+start + slot.durationMin * 60_000),
      });
    }
  }
  return out.sort((a, b) => +a.start - +b.start);
}

/** The term's classes that haven't finished yet. */
export function upcomingSessions(now: Date, count = 10): LiveSession[] {
  return termSessions()
    .filter((s) => s.end > now)
    .slice(0, count);
}

/** Sydney date of a session's start, as "YYYY-MM-DD" (used to match recordings to weeks). */
export function sydneyDate(d: Date) {
  const p = partsIn(d, ACADEMY_TZ);
  return `${p.y}-${String(p.m).padStart(2, "0")}-${String(p.d).padStart(2, "0")}`;
}

/* ------------------------------------------------------------------ */
/* Recordings                                                          */
/* ------------------------------------------------------------------ */

export type Chapter = { t: string; label: string };

export type Recording = {
  id: string;
  courseId: string;
  lesson: number;
  title: string;
  date: string; // ISO date (Sydney)
  durationMin: number;
  summary: string;
  chapters: Chapter[];
  resourceIds: string[];
  deckId?: string;
  /** YouTube, Vimeo, Google Drive or direct .mp4 link. Empty = not uploaded yet. */
  videoUrl: string;
};

const ch = (...rows: [string, string][]) => rows.map(([t, label]) => ({ t, label }));

export let recordings: Recording[] = [
  // Current term: Campaigns of the Messenger ﷺ (weeks 1–8 so far)
  {
    id: "campaigns-01", courseId: "campaigns", lesson: 1, date: "2026-10-16", durationMin: 62,
    title: "Madinah and the First Expeditions",
    summary: "The new state in Madinah, the first patrols and why the Quraysh caravans mattered. Setting the scene for ten weeks of campaigns.",
    chapters: ch(["00:00", "Welcome & course overview"], ["08:30", "Madinah after the Hijrah"], ["24:10", "The early patrols"], ["44:00", "Reading the sources: Ibn Ishaq & al-Waqidi"]),
    resourceIds: ["r-campaigns-timeline", "r-campaigns-map"], deckId: "campaigns", videoUrl: "",
  },
  {
    id: "campaigns-02", courseId: "campaigns", lesson: 2, date: "2026-10-23", durationMin: 72,
    title: "Badr: The Day of Criterion",
    summary: "Why the caravan of Abu Sufyan became a battle, the night before Badr, and how roughly 313 Muslims faced an army three times their size in Ramadan 2 AH.",
    chapters: ch(["00:00", "Recap"], ["06:40", "The caravan of Abu Sufyan"], ["21:15", "The wells of Badr"], ["38:02", "The battle on 17 Ramadan"], ["61:30", "Captives & consequences"]),
    resourceIds: ["r-badr-map", "r-campaigns-timeline"], deckId: "campaigns", videoUrl: "",
  },
  {
    id: "campaigns-03", courseId: "campaigns", lesson: 3, date: "2026-10-30", durationMin: 68,
    title: "Uhud: The Hill of the Archers",
    summary: "The Quraysh return for revenge in 3 AH. We trace the battle minute by minute and ask what the sources say about the archers leaving their post.",
    chapters: ch(["00:00", "The march to Uhud"], ["19:20", "The archers' hill"], ["41:10", "The turn of the battle"], ["55:00", "Surah Al 'Imran on Uhud"]),
    resourceIds: ["r-uhud-reading"], deckId: "campaigns", videoUrl: "",
  },
  {
    id: "campaigns-04", courseId: "campaigns", lesson: 4, date: "2026-11-06", durationMin: 74,
    title: "The Trench and the Confederates",
    summary: "Salman al-Farisi's trench, the siege of Madinah in 5 AH, and how the confederate alliance fell apart.",
    chapters: ch(["00:00", "Building the coalition"], ["18:30", "Digging the trench"], ["40:00", "The siege"], ["62:10", "Banu Qurayzah"]),
    resourceIds: ["r-campaigns-map"], deckId: "campaigns", videoUrl: "",
  },
  {
    id: "campaigns-05", courseId: "campaigns", lesson: 5, date: "2026-11-13", durationMin: 65,
    title: "The Treaty of Hudaybiyyah",
    summary: "The terms of the 6 AH truce, why many Companions found it hard, and why the Qur'an calls it a clear victory.",
    chapters: ch(["00:00", "Setting out for Umrah"], ["15:40", "Negotiations"], ["37:20", "The terms"], ["52:00", "Surat al-Fath"]),
    resourceIds: ["r-hudaybiyyah-source"], deckId: "campaigns", videoUrl: "",
  },
  {
    id: "campaigns-06", courseId: "campaigns", lesson: 6, date: "2026-11-20", durationMin: 66,
    title: "Khaybar and the Letters to the Kings",
    summary: "The fortresses of Khaybar in 7 AH, the banner given to Ali, and the letters sent to Heraclius, Khosrow and the Negus.",
    chapters: ch(["00:00", "After Hudaybiyyah"], ["14:00", "The fortresses of Khaybar"], ["36:30", "The letters to the kings"]),
    resourceIds: ["r-letters-source"], deckId: "campaigns", videoUrl: "",
  },
  {
    id: "campaigns-07", courseId: "campaigns", lesson: 7, date: "2026-11-27", durationMin: 63,
    title: "Mu'tah: The Three Commanders",
    summary: "Zayd ibn Harithah, Ja'far ibn Abi Talib and Abdullah ibn Rawahah, and how Khalid ibn al-Walid brought the army home in 8 AH.",
    chapters: ch(["00:00", "Why Mu'tah?"], ["17:45", "The three commanders"], ["39:00", "Khalid's withdrawal"]),
    resourceIds: ["r-campaigns-map"], deckId: "campaigns", videoUrl: "",
  },
  {
    id: "campaigns-08", courseId: "campaigns", lesson: 8, date: "2026-12-04", durationMin: 77,
    title: "The Conquest of Makkah",
    summary: "The treaty is broken, 10,000 march in Ramadan 8 AH, and the city opens almost without a fight.",
    chapters: ch(["00:00", "The broken treaty"], ["16:20", "The march in Ramadan"], ["38:40", "Entering Makkah"], ["58:10", "“Go, you are free”"]),
    resourceIds: ["r-campaigns-map", "r-campaigns-timeline"], deckId: "campaigns", videoUrl: "",
  },
  // Previous courses (open to all students)
  {
    id: "khulafa-01", courseId: "khulafa", lesson: 1, date: "2026-03-06", durationMin: 70,
    title: "Saqifah and the Caliphate of Abu Bakr",
    summary: "The succession after the Prophet ﷺ, the Ridda wars and the first compilation of the Qur'an.",
    chapters: ch(["00:00", "The passing of the Prophet ﷺ"], ["14:10", "Saqifah Bani Sa'idah"], ["33:00", "The Ridda wars"], ["55:30", "Compiling the Qur'an"]),
    resourceIds: ["r-khulafa-chart"], deckId: "khulafa", videoUrl: "",
  },
  {
    id: "khulafa-02", courseId: "khulafa", lesson: 2, date: "2026-03-13", durationMin: 77,
    title: "Umar: Yarmouk and Qadisiyyah",
    summary: "Two empires shaken in the same decade, and how Umar governed the new lands.",
    chapters: ch(["00:00", "Umar's appointment"], ["12:45", "Yarmouk, 636 CE"], ["36:20", "Al-Qadisiyyah"], ["58:00", "The diwan & the Hijri calendar"]),
    resourceIds: ["r-khulafa-chart", "r-conquests-map"], deckId: "khulafa", videoUrl: "",
  },
  {
    id: "khulafa-03", courseId: "khulafa", lesson: 3, date: "2026-03-20", durationMin: 66,
    title: "Uthman: The Mushaf and the Gathering Storm",
    summary: "Standardising the mushaf, naval expansion, and the unrest that ended in the martyrdom of Uthman in 35 AH.",
    chapters: ch(["00:00", "The shura of six"], ["17:30", "The Uthmani mushaf"], ["39:15", "Growing unrest"]),
    resourceIds: ["r-khulafa-chart"], deckId: "khulafa", videoUrl: "",
  },
  {
    id: "crusades-01", courseId: "crusades", lesson: 1, date: "2026-05-01", durationMin: 71,
    title: "Clermont to Jerusalem: The First Crusade",
    summary: "Pope Urban II's call in 1095, a divided Muslim world, and the fall of Jerusalem in 1099.",
    chapters: ch(["00:00", "The world in 1095"], ["18:00", "The march east"], ["40:30", "Antioch & Jerusalem"]),
    resourceIds: ["r-crusades-map"], deckId: "crusades", videoUrl: "",
  },
  {
    id: "crusades-02", courseId: "crusades", lesson: 2, date: "2026-05-08", durationMin: 69,
    title: "The Zengids and the Recovery of Edessa",
    summary: "Imad al-Din Zengi takes Edessa in 1144, and Nur al-Din turns the counter-crusade into a cause.",
    chapters: ch(["00:00", "Imad al-Din Zengi"], ["22:15", "Edessa, 1144"], ["44:00", "Nur al-Din"]),
    resourceIds: ["r-crusades-map"], deckId: "crusades", videoUrl: "",
  },
  {
    id: "salahuddin-01", courseId: "salahuddin", lesson: 1, date: "2026-07-03", durationMin: 73,
    title: "From Tikrit to Cairo",
    summary: "Salahuddin's Kurdish family, his uncle Shirkuh, and how he became vizier of Egypt and ended the Fatimid caliphate.",
    chapters: ch(["00:00", "Tikrit, 1137"], ["19:30", "Shirkuh's Egyptian campaigns"], ["45:00", "The end of the Fatimids"]),
    resourceIds: ["r-salahuddin-timeline"], deckId: "salahuddin", videoUrl: "",
  },
  {
    id: "salahuddin-02", courseId: "salahuddin", lesson: 2, date: "2026-07-10", durationMin: 80,
    title: "Hattin and the Return of Jerusalem",
    summary: "The Horns of Hattin in July 1187 and the peaceful surrender of Jerusalem three months later.",
    chapters: ch(["00:00", "The road to Hattin"], ["24:40", "4 July 1187"], ["51:20", "Jerusalem, 27 Rajab 583"]),
    resourceIds: ["r-salahuddin-timeline", "r-hattin-map"], deckId: "salahuddin", videoUrl: "",
  },
  {
    id: "ottomans-01", courseId: "ottomans", lesson: 1, date: "2026-08-28", durationMin: 84,
    title: "Osman's Dream: A Frontier Beylik",
    summary: "Anatolia after the Seljuks, and the origins of the House of Osman around 1299.",
    chapters: ch(["00:00", "The Seljuk collapse"], ["24:10", "Osman and Orhan"], ["55:30", "Bursa as capital"]),
    resourceIds: ["r-ottoman-sultans"], deckId: "ottomans", videoUrl: "",
  },
  {
    id: "ottomans-02", courseId: "ottomans", lesson: 2, date: "2026-09-04", durationMin: 88,
    title: "1453: The Conquest of Constantinople",
    summary: "Mehmed II, the walls of Theodosius, the ships over land, and the city that became Istanbul.",
    chapters: ch(["00:00", "Mehmed II"], ["21:00", "The siege"], ["49:30", "29 May 1453"]),
    resourceIds: ["r-ottoman-sultans"], deckId: "ottomans", videoUrl: "",
  },
];

/* ------------------------------------------------------------------ */
/* Resources                                                           */
/* ------------------------------------------------------------------ */

export type ResourceType = "PDF" | "Slides" | "Map" | "Source" | "Audio";

export type Resource = {
  id: string;
  courseId: string;
  title: string;
  type: ResourceType;
  description: string;
  size: string;
  added: string;
  url: string;
};

export let resources: Resource[] = [
  { id: "r-campaigns-timeline", courseId: "campaigns", title: "Timeline of the Madinan Campaigns", type: "PDF", description: "Every major expedition from 1–11 AH on one page, with Hijri and CE dates.", size: "1.2 MB", added: "2026-10-16", url: "" },
  { id: "r-campaigns-map", courseId: "campaigns", title: "Map: Arabia in the Prophetic Era", type: "Map", description: "Madinah, Makkah and every campaign site covered this term.", size: "4.6 MB", added: "2026-10-16", url: "" },
  { id: "r-badr-map", courseId: "campaigns", title: "Map: The Wells of Badr", type: "Map", description: "Positions of both armies on 17 Ramadan 2 AH.", size: "3.4 MB", added: "2026-10-23", url: "" },
  { id: "r-uhud-reading", courseId: "campaigns", title: "Uhud in Ibn Ishaq & al-Waqidi", type: "Source", description: "Translated extracts from two early sources, side by side, with discussion questions.", size: "640 KB", added: "2026-10-30", url: "" },
  { id: "r-hudaybiyyah-source", courseId: "campaigns", title: "The Text of the Treaty of Hudaybiyyah", type: "Source", description: "The terms of the treaty as narrated in Sahih al-Bukhari, annotated.", size: "410 KB", added: "2026-11-13", url: "" },
  { id: "r-letters-source", courseId: "campaigns", title: "The Letters to the Kings", type: "Source", description: "The letters to Heraclius, Khosrow and the Negus, with their replies.", size: "520 KB", added: "2026-11-20", url: "" },
  { id: "r-khulafa-chart", courseId: "khulafa", title: "The Four Caliphs at a Glance", type: "Slides", description: "Reigns, capitals, key events and governors in a single deck.", size: "5.8 MB", added: "2026-03-06", url: "" },
  { id: "r-conquests-map", courseId: "khulafa", title: "Map: Expansion under the Rashidun", type: "Map", description: "Syria, Iraq, Egypt and Persia, showing the major battles from 633–651 CE.", size: "4.1 MB", added: "2026-03-13", url: "" },
  { id: "r-crusades-map", courseId: "crusades", title: "Map: The Crusader States, 1099–1291", type: "Map", description: "Edessa, Antioch, Tripoli and Jerusalem, and how the frontier moved.", size: "5.2 MB", added: "2026-05-01", url: "" },
  { id: "r-salahuddin-timeline", courseId: "salahuddin", title: "Salahuddin: A Life in Dates", type: "PDF", description: "From Tikrit in 1137 to Damascus in 1193, with Hijri dates.", size: "780 KB", added: "2026-07-03", url: "" },
  { id: "r-hattin-map", courseId: "salahuddin", title: "Map: The Horns of Hattin", type: "Map", description: "The Crusader march from Saffuriyya and the battlefield on 4 July 1187.", size: "3.1 MB", added: "2026-07-10", url: "" },
  { id: "r-salahuddin-audio", courseId: "salahuddin", title: "Audio Summary: Salahuddin in 15 Minutes", type: "Audio", description: "A revision summary to listen to on the go.", size: "14 MB", added: "2026-07-10", url: "" },
  { id: "r-ottoman-sultans", courseId: "ottomans", title: "The Ottoman Sultans: Family Tree", type: "PDF", description: "From Osman I to Suleiman I, with the dates they reigned.", size: "900 KB", added: "2026-08-28", url: "" },
];

/* ------------------------------------------------------------------ */
/* Revision: flashcards                                                */
/* ------------------------------------------------------------------ */

export type Flashcard = { id: string; front: string; back: string; detail?: string };
export type Deck = { id: string; courseId: string; title: string; cards: Flashcard[] };

export let decks: Deck[] = [
  {
    id: "campaigns",
    courseId: "campaigns",
    title: "Campaigns of the Messenger ﷺ",
    cards: [
      { id: "s1", front: "In which year was the Battle of Badr?", back: "2 AH (624 CE)", detail: "17 Ramadan. Roughly 313 Muslims faced around 1,000 of the Quraysh." },
      { id: "s2", front: "Which battle took place at the foot of a mountain north of Madinah in 3 AH?", back: "The Battle of Uhud", detail: "The archers placed on the small hill (Jabal al-Rumah) left their post." },
      { id: "s3", front: "Who suggested digging a trench to defend Madinah?", back: "Salman al-Farisi", detail: "Battle of the Trench (al-Khandaq / al-Ahzab), 5 AH." },
      { id: "s4", front: "How long was the truce agreed at Hudaybiyyah meant to last?", back: "Ten years", detail: "Signed in 6 AH (628 CE). Quraysh broke it, which led to the Conquest of Makkah." },
      { id: "s5", front: "To whom did the Prophet ﷺ give the banner at Khaybar?", back: "Ali ibn Abi Talib", detail: "Khaybar, 7 AH (628 CE)." },
      { id: "s6", front: "Name the three commanders appointed for the expedition to Mu'tah.", back: "Zayd ibn Harithah, Ja'far ibn Abi Talib, Abdullah ibn Rawahah", detail: "All three were martyred; Khalid ibn al-Walid then led the army's withdrawal. 8 AH." },
      { id: "s7", front: "In which month and year was Makkah conquered?", back: "Ramadan, 8 AH (630 CE)", detail: "The Muslim army numbered around 10,000." },
      { id: "s8", front: "Which two tribes did the Muslims face at Hunayn?", back: "Hawazin and Thaqif", detail: "Shawwal 8 AH, shortly after the Conquest of Makkah." },
      { id: "s9", front: "What was the last expedition led by the Prophet ﷺ?", back: "Tabuk (9 AH)", detail: "Marched against the Byzantines; no battle took place." },
    ],
  },
  {
    id: "khulafa",
    courseId: "khulafa",
    title: "The Rightly Guided Caliphs",
    cards: [
      { id: "k1", front: "Who was the first caliph?", back: "Abu Bakr al-Siddiq", detail: "Ruled 632–634 CE (11–13 AH)." },
      { id: "k2", front: "What were the wars fought against tribes that broke away after the Prophet's ﷺ death called?", back: "The Ridda wars", detail: "Fought under Abu Bakr, 632–633 CE." },
      { id: "k3", front: "Which caliph introduced the Hijri calendar?", back: "Umar ibn al-Khattab", detail: "Year 1 was set as the year of the Hijrah." },
      { id: "k4", front: "In which battle was the Byzantine army defeated in 636 CE?", back: "Yarmouk", detail: "Khalid ibn al-Walid played the leading role." },
      { id: "k5", front: "Who commanded the Muslims at al-Qadisiyyah?", back: "Sa'd ibn Abi Waqqas", detail: "A decisive victory over the Sasanian Persians." },
      { id: "k6", front: "Which caliph had standardised copies of the mushaf sent to the provinces?", back: "Uthman ibn Affan", detail: "Ruled 644–656 CE." },
      { id: "k7", front: "Where did Ali ibn Abi Talib move the capital?", back: "Kufa, in Iraq", detail: "Ruled 656–661 CE." },
    ],
  },
  {
    id: "crusades",
    courseId: "crusades",
    title: "The Crusades",
    cards: [
      { id: "c1", front: "Which pope called the First Crusade, and where?", back: "Pope Urban II, at Clermont (1095)" },
      { id: "c2", front: "In which year did the Crusaders capture Jerusalem?", back: "1099 CE (492 AH)" },
      { id: "c3", front: "Who recaptured Edessa from the Crusaders in 1144?", back: "Imad al-Din Zengi", detail: "Its fall prompted the Second Crusade." },
      { id: "c4", front: "Which city did the Second Crusade fail to take in 1148?", back: "Damascus" },
      { id: "c5", front: "Which English king led the Third Crusade?", back: "Richard I (the Lionheart)", detail: "It ended with the Treaty of Jaffa (Ramla) in 1192." },
      { id: "c6", front: "Which was the last major Crusader city to fall, and to whom?", back: "Acre, 1291, to the Mamluks", detail: "Taken by the Mamluk sultan al-Ashraf Khalil." },
    ],
  },
  {
    id: "salahuddin",
    courseId: "salahuddin",
    title: "Salahuddin Ayyubi",
    cards: [
      { id: "y1", front: "Where was Salahuddin born?", back: "Tikrit, in Iraq (c. 1137 CE)", detail: "His family were Kurds of the Rawadiyya tribe." },
      { id: "y2", front: "Which uncle took Salahuddin to Egypt?", back: "Asad al-Din Shirkuh" },
      { id: "y3", front: "Which caliphate did Salahuddin bring to an end in 1171?", back: "The Fatimid caliphate of Egypt", detail: "The khutbah was restored in the name of the Abbasid caliph." },
      { id: "y4", front: "When was the Battle of Hattin?", back: "4 July 1187 CE (583 AH)" },
      { id: "y5", front: "On which Islamic date did Jerusalem return to the Muslims?", back: "27 Rajab 583 AH (2 October 1187)", detail: "The anniversary of the Isra' and Mi'raj." },
      { id: "y6", front: "Where and when did Salahuddin die?", back: "Damascus, 1193 CE (589 AH)" },
    ],
  },
  {
    id: "ottomans",
    courseId: "ottomans",
    title: "Rise of the Ottomans",
    cards: [
      { id: "o1", front: "Who founded the Ottoman state?", back: "Osman I", detail: "Traditionally dated to around 1299 CE." },
      { id: "o2", front: "Which city became the first major Ottoman capital?", back: "Bursa (1326)", detail: "Taken under Orhan." },
      { id: "o3", front: "Who conquered Constantinople, and in which year?", back: "Mehmed II, in 1453 CE", detail: "He was 21 years old." },
      { id: "o4", front: "Which sultan is known as 'the Magnificent' (or 'the Lawgiver')?", back: "Suleiman I", detail: "Reigned 1520–1566 CE." },
    ],
  },
];

export const deckById = (id: string) => decks.find((d) => d.id === id);

/* ------------------------------------------------------------------ */
/* Editable content (admin portal)                                     */
/* ------------------------------------------------------------------ */

/** Everything the admin portal can change. */
export type Content = {
  courses: Course[];
  term: Term;
  timetable: LiveSlot[];
  recordings: Recording[];
  resources: Resource[];
  decks: Deck[];
};

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

export const snapshotContent = (): Content =>
  clone({ courses, term: currentTerm, timetable: weeklyTimetable, recordings, resources, decks });

/** The content shipped with the app, before any admin edits. */
export const defaultContent: Content = snapshotContent();

/** Swap in new content; every page reads these live bindings on its next render. */
export function applyContent(c: Content) {
  courses = clone(c.courses);
  currentTerm = clone(c.term);
  weeklyTimetable = clone(c.timetable).map((s) => ({ ...s, courseId: currentTerm.courseId }));
  recordings = clone(c.recordings);
  resources = clone(c.resources);
  decks = clone(c.decks);
  currentCourse = courses.find((x) => x.status === "current") ?? courses[0];
  upcomingCourses = courses.filter((x) => x.status === "upcoming");
  previousCourses = courses.filter((x) => x.status === "previous");
}

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** "Friday" and "6:00 PM" for a timetable slot (Sydney time). */
export function slotText(slot: LiveSlot = weeklyTimetable[0]) {
  if (!slot) return { day: "", time: "" };
  const h12 = slot.hour % 12 || 12;
  return { day: DAYS[slot.weekday], time: `${h12}:${String(slot.minute).padStart(2, "0")} ${slot.hour < 12 ? "AM" : "PM"}` };
}
