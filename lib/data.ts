/**
 * Sample content for the prototype.
 *
 * Everything the pages show comes from this file, so swapping the sample
 * data for a real database later (e.g. Supabase) only means replacing these
 * exports with fetches. Video links and file links are left empty on purpose:
 * paste a YouTube / Vimeo / Google Drive / .mp4 link into `videoUrl` and the
 * player picks it up automatically.
 */

export type Course = {
  id: string;
  title: string;
  arabic: string;
  era: string;
  blurb: string;
  /** Tailwind-safe hex used for small course markers */
  hue: string;
};

export const courses: Course[] = [
  {
    id: "seerah",
    title: "Campaigns of the Messenger ﷺ",
    arabic: "المغازي",
    era: "1–11 AH · 622–632 CE",
    blurb: "From Badr to Tabuk: the expeditions of the Prophet ﷺ, read through the primary sources.",
    hue: "#b07a3c",
  },
  {
    id: "khulafa",
    title: "The Rightly Guided Caliphs",
    arabic: "الخلفاء الراشدون",
    era: "11–40 AH · 632–661 CE",
    blurb: "Abu Bakr, Umar, Uthman and Ali: state-building, conquest and the first civil strife.",
    hue: "#8c3445",
  },
  {
    id: "andalus",
    title: "Al-Andalus: Rise & Fall",
    arabic: "الأندلس",
    era: "92–897 AH · 711–1492 CE",
    blurb: "Eight centuries of Muslim Iberia, from Tariq ibn Ziyad to the surrender of Granada.",
    hue: "#9b4a57",
  },
  {
    id: "ottomans",
    title: "The Ottoman Empire",
    arabic: "الدولة العثمانية",
    era: "c. 699–1342 AH · c. 1299–1924 CE",
    blurb: "A frontier principality that became a world empire, and the end of the caliphate.",
    hue: "#7d6a55",
  },
];

export const courseById = (id: string) => courses.find((c) => c.id === id)!;

/* ------------------------------------------------------------------ */
/* Live lessons                                                        */
/* ------------------------------------------------------------------ */

export const ZOOM_PLACEHOLDER = "https://zoom.us/j/0000000000";

/** All class times are fixed to this time zone, then shown in each student's own time. */
export const ACADEMY_TZ = "Australia/Sydney";
export const ACADEMY_TZ_LABEL = "Sydney time";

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

/**
 * The Friday class teaches a different course each term.
 * Update this at the start of every term; add next week's topic when it's known.
 */
export const currentTerm = {
  name: "Term 1, 2027",
  courseId: "seerah",
  /** Topics for the coming Fridays, in order. Weeks without a topic show "Topic announced in class". */
  upcomingTopics: ["The Battle of Hunayn", "The Siege of Ta'if"],
};

export const TOPIC_TBA = "Topic announced in class";

/** The weekly timetable. Upcoming sessions are generated from it. */
export const weeklyTimetable: LiveSlot[] = [
  {
    id: "fri-class",
    courseId: currentTerm.courseId,
    title: TOPIC_TBA,
    weekday: 5,
    hour: 18,
    minute: 30,
    durationMin: 60,
    zoomUrl: ZOOM_PLACEHOLDER,
    meetingId: "000 000 0000",
    passcode: "tarikh",
  },
];

export type LiveSession = LiveSlot & { start: Date; end: Date };

/** Year/month/day/weekday of `date` as seen in `tz`. */
function partsIn(date: Date, tz: string) {
  const f = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hourCycle: "h23",
    weekday: "short",
  });
  const p = Object.fromEntries(f.formatToParts(date).map((x) => [x.type, x.value]));
  const wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday);
  return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour, min: +p.minute, s: +p.second, wd };
}

/** The instant when the wall clock in `tz` reads y-m-d h:min (handles daylight saving). */
export function zonedTime(y: number, m: number, d: number, h: number, min: number, tz = ACADEMY_TZ) {
  const guess = Date.UTC(y, m - 1, d, h, min);
  let t = guess;
  for (let i = 0; i < 2; i++) {
    const p = partsIn(new Date(t), tz);
    const seen = Date.UTC(p.y, p.m - 1, p.d, p.h, p.min);
    t += guess - seen;
  }
  return new Date(t);
}

/** Next `count` sessions from the weekly timetable, starting from `now`. */
export function upcomingSessions(now: Date, count = 8): LiveSession[] {
  const out: LiveSession[] = [];
  const today = partsIn(now, ACADEMY_TZ);
  for (let d = -1; d < 7 * (count + 1); d++) {
    // walk calendar days in Sydney (noon avoids DST edge cases)
    const noon = new Date(Date.UTC(today.y, today.m - 1, today.d + d, 12));
    const day = { y: noon.getUTCFullYear(), m: noon.getUTCMonth() + 1, d: noon.getUTCDate(), wd: noon.getUTCDay() };
    for (const slot of weeklyTimetable) {
      if (slot.weekday !== day.wd) continue;
      const start = zonedTime(day.y, day.m, day.d, slot.hour, slot.minute);
      const end = new Date(start.getTime() + slot.durationMin * 60_000);
      if (end > now) out.push({ ...slot, start, end });
    }
    if (out.length >= count) break;
  }
  return out
    .sort((a, b) => +a.start - +b.start)
    .slice(0, count)
    .map((s, i) => ({ ...s, title: currentTerm.upcomingTopics[i] ?? s.title }));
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
  date: string; // ISO date
  durationMin: number;
  summary: string;
  chapters: Chapter[];
  resourceIds: string[];
  deckId?: string;
  /** YouTube, Vimeo, Google Drive or direct .mp4 link. Empty = not uploaded yet. */
  videoUrl: string;
};

export const recordings: Recording[] = [
  {
    id: "seerah-01",
    courseId: "seerah",
    lesson: 1,
    title: "Badr: The Day of Criterion",
    date: "2026-10-05",
    durationMin: 72,
    summary:
      "Why the caravan of Abu Sufyan became a battle, the night before Badr, and how roughly 313 Muslims faced an army three times their size in Ramadan 2 AH.",
    chapters: [
      { t: "00:00", label: "Opening & recap" },
      { t: "06:40", label: "Madinah after the Hijrah" },
      { t: "21:15", label: "The caravan of Abu Sufyan" },
      { t: "38:02", label: "The battle on 17 Ramadan" },
      { t: "61:30", label: "Captives, consequences, Q&A" },
    ],
    resourceIds: ["r-badr-map", "r-seerah-timeline"],
    deckId: "seerah",
    videoUrl: "",
  },
  {
    id: "seerah-02",
    courseId: "seerah",
    lesson: 2,
    title: "Uhud: Lessons from the Hill of the Archers",
    date: "2026-10-12",
    durationMin: 68,
    summary:
      "The Quraysh return for revenge in 3 AH. We trace the battle minute by minute and ask what the sources say about the archers leaving their post.",
    chapters: [
      { t: "00:00", label: "Recap of Badr" },
      { t: "09:20", label: "The march to Uhud" },
      { t: "27:45", label: "The archers' hill" },
      { t: "49:10", label: "Aftermath & Qur'anic commentary" },
    ],
    resourceIds: ["r-uhud-reading", "r-seerah-timeline"],
    deckId: "seerah",
    videoUrl: "",
  },
  {
    id: "seerah-03",
    courseId: "seerah",
    lesson: 3,
    title: "The Trench and the Confederates",
    date: "2026-10-19",
    durationMin: 74,
    summary:
      "Salman al-Farisi's trench, the siege of Madinah in 5 AH, and how the confederate alliance fell apart.",
    chapters: [
      { t: "00:00", label: "Building the coalition" },
      { t: "18:30", label: "Digging the trench" },
      { t: "40:00", label: "The siege" },
      { t: "62:10", label: "Banu Qurayzah" },
    ],
    resourceIds: ["r-seerah-timeline"],
    deckId: "seerah",
    videoUrl: "",
  },
  {
    id: "seerah-04",
    courseId: "seerah",
    lesson: 4,
    title: "Hudaybiyyah: The Treaty That Was a Victory",
    date: "2026-10-26",
    durationMin: 65,
    summary:
      "The terms of the 6 AH truce, why many Companions found it hard, and why the Qur'an calls it a clear victory.",
    chapters: [
      { t: "00:00", label: "Setting out for Umrah" },
      { t: "15:40", label: "Negotiations" },
      { t: "37:20", label: "The terms" },
      { t: "52:00", label: "Surat al-Fath" },
    ],
    resourceIds: ["r-hudaybiyyah-source"],
    deckId: "seerah",
    videoUrl: "",
  },
  {
    id: "khulafa-01",
    courseId: "khulafa",
    lesson: 1,
    title: "Saqifah and the Caliphate of Abu Bakr",
    date: "2026-10-07",
    durationMin: 70,
    summary:
      "The succession after the Prophet ﷺ, the Ridda wars and the first compilation of the Qur'an.",
    chapters: [
      { t: "00:00", label: "The passing of the Prophet ﷺ" },
      { t: "14:10", label: "Saqifah Bani Sa'idah" },
      { t: "33:00", label: "The Ridda wars" },
      { t: "55:30", label: "Compiling the Qur'an" },
    ],
    resourceIds: ["r-khulafa-chart"],
    deckId: "khulafa",
    videoUrl: "",
  },
  {
    id: "khulafa-02",
    courseId: "khulafa",
    lesson: 2,
    title: "Umar: Yarmouk and Qadisiyyah",
    date: "2026-10-14",
    durationMin: 77,
    summary:
      "Two empires fall in the same decade. The battles of Yarmouk and al-Qadisiyyah and how Umar governed new lands.",
    chapters: [
      { t: "00:00", label: "Umar's appointment" },
      { t: "12:45", label: "Yarmouk, 636 CE" },
      { t: "36:20", label: "Al-Qadisiyyah" },
      { t: "58:00", label: "The diwan & the Hijri calendar" },
    ],
    resourceIds: ["r-khulafa-chart", "r-conquests-map"],
    deckId: "khulafa",
    videoUrl: "",
  },
  {
    id: "khulafa-03",
    courseId: "khulafa",
    lesson: 3,
    title: "Uthman: The Mushaf and the Gathering Storm",
    date: "2026-10-21",
    durationMin: 66,
    summary:
      "Standardising the mushaf, naval expansion, and the unrest that ended in the martyrdom of Uthman in 35 AH.",
    chapters: [
      { t: "00:00", label: "The shura of six" },
      { t: "17:30", label: "The Uthmani mushaf" },
      { t: "39:15", label: "Growing unrest" },
    ],
    resourceIds: ["r-khulafa-chart"],
    deckId: "khulafa",
    videoUrl: "",
  },
  {
    id: "andalus-01",
    courseId: "andalus",
    lesson: 1,
    title: "711: Tariq ibn Ziyad Crosses the Strait",
    date: "2026-10-09",
    durationMin: 61,
    summary:
      "Visigothic Iberia, the crossing at Jabal Tariq, and how the peninsula changed hands within a few years.",
    chapters: [
      { t: "00:00", label: "Visigothic Spain" },
      { t: "16:00", label: "The crossing" },
      { t: "35:40", label: "Guadalete" },
    ],
    resourceIds: ["r-andalus-map"],
    deckId: "andalus",
    videoUrl: "",
  },
  {
    id: "andalus-02",
    courseId: "andalus",
    lesson: 2,
    title: "The Falcon of Quraysh: Abd al-Rahman I",
    date: "2026-10-16",
    durationMin: 63,
    summary:
      "The last Umayyad prince escapes the Abbasids and founds the Emirate of Córdoba in 756 CE.",
    chapters: [
      { t: "00:00", label: "The Abbasid revolution" },
      { t: "19:20", label: "Escape to the West" },
      { t: "41:00", label: "The Great Mosque of Córdoba" },
    ],
    resourceIds: ["r-andalus-map"],
    deckId: "andalus",
    videoUrl: "",
  },
  {
    id: "ottomans-01",
    courseId: "ottomans",
    lesson: 1,
    title: "Osman's Dream: A Frontier Beylik",
    date: "2026-10-11",
    durationMin: 84,
    summary: "Anatolia after the Seljuks, and the origins of the House of Osman around 1299.",
    chapters: [
      { t: "00:00", label: "The Seljuk collapse" },
      { t: "24:10", label: "Osman and Orhan" },
      { t: "55:30", label: "Bursa as capital" },
    ],
    resourceIds: ["r-ottoman-sultans"],
    deckId: "ottomans",
    videoUrl: "",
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

export const resources: Resource[] = [
  {
    id: "r-seerah-timeline",
    courseId: "seerah",
    title: "Timeline of the Madinan Campaigns",
    type: "PDF",
    description: "Every major expedition from 1–11 AH on one page, with Hijri and CE dates.",
    size: "1.2 MB",
    added: "2026-10-05",
    url: "",
  },
  {
    id: "r-badr-map",
    courseId: "seerah",
    title: "Map: The Wells of Badr",
    type: "Map",
    description: "Positions of both armies on 17 Ramadan 2 AH.",
    size: "3.4 MB",
    added: "2026-10-05",
    url: "",
  },
  {
    id: "r-uhud-reading",
    courseId: "seerah",
    title: "Uhud in Ibn Ishaq & al-Waqidi",
    type: "Source",
    description: "Translated extracts from two early sources, side by side, with discussion questions.",
    size: "640 KB",
    added: "2026-10-12",
    url: "",
  },
  {
    id: "r-hudaybiyyah-source",
    courseId: "seerah",
    title: "The Text of the Treaty of Hudaybiyyah",
    type: "Source",
    description: "The terms of the treaty as narrated in Sahih al-Bukhari, annotated.",
    size: "410 KB",
    added: "2026-10-26",
    url: "",
  },
  {
    id: "r-khulafa-chart",
    courseId: "khulafa",
    title: "The Four Caliphs at a Glance",
    type: "Slides",
    description: "Reigns, capitals, key events and governors in a single deck.",
    size: "5.8 MB",
    added: "2026-10-07",
    url: "",
  },
  {
    id: "r-conquests-map",
    courseId: "khulafa",
    title: "Map: Expansion under the Rashidun",
    type: "Map",
    description: "Syria, Iraq, Egypt and Persia, showing the major battles from 633–651 CE.",
    size: "4.1 MB",
    added: "2026-10-14",
    url: "",
  },
  {
    id: "r-andalus-map",
    courseId: "andalus",
    title: "Map: Al-Andalus, 711–1492",
    type: "Map",
    description: "The shifting frontier across eight centuries, in five snapshots.",
    size: "6.0 MB",
    added: "2026-10-09",
    url: "",
  },
  {
    id: "r-andalus-audio",
    courseId: "andalus",
    title: "Audio Summary: The Taifa Period",
    type: "Audio",
    description: "A 15-minute revision summary to listen to on the go.",
    size: "14 MB",
    added: "2026-10-16",
    url: "",
  },
  {
    id: "r-ottoman-sultans",
    courseId: "ottomans",
    title: "The Ottoman Sultans: Family Tree",
    type: "PDF",
    description: "All 36 sultans from Osman I to Mehmed VI, with the dates they reigned.",
    size: "900 KB",
    added: "2026-10-11",
    url: "",
  },
];

/* ------------------------------------------------------------------ */
/* Revision: flashcards                                                */
/* ------------------------------------------------------------------ */

export type Flashcard = { id: string; front: string; back: string; detail?: string };
export type Deck = { id: string; courseId: string; title: string; cards: Flashcard[] };

export const decks: Deck[] = [
  {
    id: "seerah",
    courseId: "seerah",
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
    id: "andalus",
    courseId: "andalus",
    title: "Al-Andalus",
    cards: [
      { id: "a1", front: "Who led the Muslim crossing into Iberia in 711 CE?", back: "Tariq ibn Ziyad", detail: "Gibraltar comes from 'Jabal Tariq', the Mountain of Tariq." },
      { id: "a2", front: "Who founded the Umayyad emirate of Córdoba in 756 CE?", back: "Abd al-Rahman I", detail: "Known as 'Saqr Quraysh', the Falcon of Quraysh." },
      { id: "a3", front: "Who declared Córdoba a caliphate in 929 CE?", back: "Abd al-Rahman III", detail: "Al-Andalus reached its political height under him." },
      { id: "a4", front: "Which dynasty built most of the Alhambra?", back: "The Nasrids of Granada" },
      { id: "a5", front: "In which year did Granada surrender?", back: "1492 CE (897 AH)", detail: "Muhammad XII (Boabdil) surrendered it to Ferdinand and Isabella." },
    ],
  },
  {
    id: "ottomans",
    courseId: "ottomans",
    title: "The Ottoman Empire",
    cards: [
      { id: "o1", front: "Who founded the Ottoman state?", back: "Osman I", detail: "Traditionally dated to around 1299 CE." },
      { id: "o2", front: "Who conquered Constantinople, and in which year?", back: "Mehmed II, in 1453 CE", detail: "He was 21 years old." },
      { id: "o3", front: "Which sultan is known as 'the Magnificent' (or 'the Lawgiver')?", back: "Suleiman I", detail: "Reigned 1520–1566 CE." },
      { id: "o4", front: "In which year was the Ottoman caliphate abolished?", back: "1924 CE" },
    ],
  },
];

export const deckById = (id: string) => decks.find((d) => d.id === id);
