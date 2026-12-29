/**
 * Persistent state management for Polyglot + IELTS PWA.
 * Storage key: `polyglot_pwa_state_v1`
 */

export const STORAGE_KEY = "polyglot_pwa_state_v1";
export const BACKUP_APP_ID = "polyglot-ielts-pwa";
export const SCHEMA_VERSION = 1;
export const APPROX_STORAGE_QUOTA_BYTES = 5 * 1024 * 1024; // ~5 MB typical localStorage limit
export const STANDALONE_PACK_KEY = "standalone";

const MAX_HISTORY = 100;
const MAX_MISTAKES = 150;
const MAX_EXAMS = 30;

const SRS_INTERVALS_MS = {
  0: 0,
  1: 12 * 3600 * 1000,         // +12 hours
  2: 2 * 24 * 3600 * 1000,     // +2 days
  3: 7 * 24 * 3600 * 1000,     // +7 days
  4: 21 * 24 * 3600 * 1000,    // +21 days (mastered repeat)
};

export function createDefaultSettings() {
  return {
    lang: "ru",                  // "ru" | "uk"
    theme: "system",             // "system" | "light" | "dark"
    default_mode: "tiles",       // "tiles" | "keyboard"
    auto_check: false,
    auto_next: false,
    show_grammar_tags: true,
    accept_contractions: true,
    tts_enabled: true,
    tts_auto: false,
    tts_lang: "en-GB",           // "en-GB" | "en-US" | "auto"
    tts_rate: 1.0,               // 0.75 | 1.0 | 1.15
  };
}

export function createDefaultActiveSources() {
  return {
    exercises: { builtin: true, pack_ids: [] },
    vocab: { builtin: true, pack_ids: [] },
  };
}

export function createDefaultState() {
  return {
    schema_version: SCHEMA_VERSION,
    active_tab: "lessons",
    last_lesson_id: null,
    streak: {
      count: 0,
      last_date: null,
    },
    daily: {
      date: todayIsoDate(),
      count: 0,
    },
    settings: createDefaultSettings(),
    lessons: {},
    custom_data: {
      lessons: [],
      vocab_packs: {},
      exercise_packs: {},
    },
    vocab_srs: {},
    exam_history: [],
  };
}

export function todayIsoDate(now = new Date()) {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function generateId(prefix) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function isValidMistakeKey(k) {
  if (Number.isInteger(k) && k >= 0) return true;
  if (typeof k === "string" && /^[a-zA-Z0-9_-]+:\d+$/.test(k)) return true;
  return false;
}

function getStorage(customStorage) {
  if (customStorage) return customStorage;
  try {
    return typeof localStorage !== "undefined" ? localStorage : null;
  } catch {
    return null;
  }
}

export async function requestPersistentStorage() {
  try {
    if (typeof navigator !== "undefined" && navigator.storage && navigator.storage.persist) {
      return await navigator.storage.persist();
    }
  } catch {
    // ignore
  }
  return false;
}

export async function isStoragePersisted() {
  try {
    if (typeof navigator !== "undefined" && navigator.storage && navigator.storage.persisted) {
      return await navigator.storage.persisted();
    }
  } catch {
    // ignore
  }
  return false;
}

/**
 * Estimate byte size of state JSON (UTF-8 approximate).
 */
export function getStorageUsageBytes(state) {
  try {
    const str = JSON.stringify(state);
    if (typeof TextEncoder !== "undefined") {
      return new TextEncoder().encode(str).length;
    }
    return str.length * 2;
  } catch {
    return 0;
  }
}

function hydrateActiveSources(raw) {
  const def = createDefaultActiveSources();
  if (!raw || typeof raw !== "object") return def;
  for (const kind of ["exercises", "vocab"]) {
    const src = raw[kind];
    if (src && typeof src === "object") {
      def[kind] = {
        builtin: src.builtin !== false,
        pack_ids: Array.isArray(src.pack_ids)
          ? [...new Set(src.pack_ids.filter((id) => typeof id === "string" && id.trim().length > 0))]
          : [],
      };
    }
  }
  return def;
}

function hydrateCustomData(raw) {
  const out = { lessons: [], vocab_packs: {}, exercise_packs: {} };
  if (!raw || typeof raw !== "object") return out;

  if (Array.isArray(raw.lessons)) {
    out.lessons = raw.lessons
      .filter((l) => l && typeof l === "object" && typeof l.id === "string" && typeof l.title === "string" && Array.isArray(l.exercises))
      .map((l) => ({
        id: l.id,
        name: String(l.name || "Свой урок").trim() || "Свой урок",
        title: String(l.title).trim(),
        source: String(l.source || "AI").trim().slice(0, 12) || "AI",
        is_custom: true,
        created_at: typeof l.created_at === "string" ? l.created_at : new Date().toISOString(),
        about_html: typeof l.about_html === "string" ? l.about_html : "",
        hint_html: typeof l.hint_html === "string" ? l.hint_html : "",
        hints: l.hints && typeof l.hints === "object" && !Array.isArray(l.hints) ? l.hints : {},
        vocabulary: Array.isArray(l.vocabulary) ? l.vocabulary : [],
        word_bank: l.word_bank && typeof l.word_bank === "object" ? l.word_bank : { groups: [], items: [] },
        exercises: l.exercises
          .filter((it) => Array.isArray(it) && typeof it[0] === "string" && typeof it[1] === "string")
          .map((it) => (it[2] && typeof it[2] === "object" ? [it[0], it[1], it[2]] : [it[0], it[1]])),
        exercise_count: Number.isInteger(l.exercise_count) ? l.exercise_count : l.exercises.length,
        word_count: Number.isInteger(l.word_count) ? l.word_count : 0,
        available_times: Array.isArray(l.available_times) ? l.available_times : [],
        available_forms: Array.isArray(l.available_forms) ? l.available_forms : [],
      }));
  }

  if (raw.vocab_packs && typeof raw.vocab_packs === "object" && !Array.isArray(raw.vocab_packs)) {
    for (const [lid, list] of Object.entries(raw.vocab_packs)) {
      if (!Array.isArray(list)) continue;
      const cleanList = list
        .filter((p) => p && typeof p === "object" && typeof p.id === "string" && Array.isArray(p.words))
        .map((p) => ({
          id: p.id,
          name: String(p.name || "Свой словарь").trim() || "Свой словарь",
          created_at: typeof p.created_at === "string" ? p.created_at : new Date().toISOString(),
          words: p.words
            .filter((w) => w && typeof w === "object" && typeof w.e === "string" && typeof w.r === "string")
            .map((w) => (w.group ? { e: w.e, r: w.r, group: String(w.group) } : { e: w.e, r: w.r })),
        }));
      if (cleanList.length > 0) out.vocab_packs[String(lid)] = cleanList;
    }
  }

  if (raw.exercise_packs && typeof raw.exercise_packs === "object" && !Array.isArray(raw.exercise_packs)) {
    for (const [lid, list] of Object.entries(raw.exercise_packs)) {
      if (!Array.isArray(list)) continue;
      const cleanList = list
        .filter((p) => p && typeof p === "object" && typeof p.id === "string" && Array.isArray(p.items))
        .map((p) => ({
          id: p.id,
          name: String(p.name || "Свои упражнения").trim() || "Свои упражнения",
          created_at: typeof p.created_at === "string" ? p.created_at : new Date().toISOString(),
          items: p.items
            .filter((it) => Array.isArray(it) && typeof it[0] === "string" && typeof it[1] === "string")
            .map((it) => (it[2] && typeof it[2] === "object" ? [it[0], it[1], it[2]] : [it[0], it[1]])),
        }));
      if (cleanList.length > 0) out.exercise_packs[String(lid)] = cleanList;
    }
  }

  return out;
}

/**
 * Safely merge parsed state with defaults so missing keys never crash the UI.
 */
function hydrateState(raw) {
  const base = createDefaultState();
  if (!raw || typeof raw !== "object") return base;

  base.active_tab = typeof raw.active_tab === "string" ? raw.active_tab : base.active_tab;
  base.last_lesson_id =
    (typeof raw.last_lesson_id === "number" && Number.isFinite(raw.last_lesson_id)) ||
    (typeof raw.last_lesson_id === "string" && raw.last_lesson_id.trim().length > 0)
      ? raw.last_lesson_id
      : null;

  if (raw.streak && typeof raw.streak === "object") {
    base.streak = {
      count: Number.isInteger(raw.streak.count) && raw.streak.count >= 0 ? raw.streak.count : 0,
      last_date: typeof raw.streak.last_date === "string" ? raw.streak.last_date : null,
    };
  }

  if (raw.daily && typeof raw.daily === "object") {
    base.daily = {
      date: typeof raw.daily.date === "string" ? raw.daily.date : todayIsoDate(),
      count: Number.isInteger(raw.daily.count) && raw.daily.count >= 0 ? raw.daily.count : 0,
    };
  }

  if (raw.settings && typeof raw.settings === "object") {
    base.settings = { ...createDefaultSettings(), ...raw.settings };
    base.settings.lang = base.settings.lang === "uk" ? "uk" : "ru";
  }

  base.custom_data = hydrateCustomData(raw.custom_data);

  if (raw.lessons && typeof raw.lessons === "object") {
    for (const [lid, entry] of Object.entries(raw.lessons)) {
      if (!entry || typeof entry !== "object") continue;
      const history = Array.isArray(entry.history)
        ? entry.history.filter((x) => x === 0 || x === 1).slice(-MAX_HISTORY)
        : [];
      const mistakes = Array.isArray(entry.mistakes)
        ? [...new Set(entry.mistakes.filter(isValidMistakeKey))].slice(-MAX_MISTAKES)
        : [];
      base.lessons[String(lid)] = {
        history,
        total_answered: Number.isInteger(entry.total_answered) && entry.total_answered >= 0 ? entry.total_answered : history.length,
        total_correct: Number.isInteger(entry.total_correct) && entry.total_correct >= 0 ? entry.total_correct : history.reduce((a, b) => a + b, 0),
        mistakes,
        last_idx: isValidMistakeKey(entry.last_idx) ? entry.last_idx : 0,
        updated_at: typeof entry.updated_at === "string" ? entry.updated_at : null,
        active_sources: hydrateActiveSources(entry.active_sources),
      };
    }
  }

  if (raw.vocab_srs && typeof raw.vocab_srs === "object") {
    for (const [k, v] of Object.entries(raw.vocab_srs)) {
      if (!v || typeof v !== "object") continue;
      base.vocab_srs[k] = {
        box: Number.isInteger(v.box) ? Math.max(0, Math.min(3, v.box)) : 0,
        next_review: typeof v.next_review === "number" && Number.isFinite(v.next_review) ? v.next_review : 0,
        correct: Number.isInteger(v.correct) && v.correct >= 0 ? v.correct : 0,
        wrong: Number.isInteger(v.wrong) && v.wrong >= 0 ? v.wrong : 0,
      };
    }
  }

  if (Array.isArray(raw.exam_history)) {
    base.exam_history = raw.exam_history.slice(0, MAX_EXAMS).filter((e) => e && typeof e === "object");
  }

  return base;
}

export function loadState(customStorage) {
  const store = getStorage(customStorage);
  if (!store) return createDefaultState();
  try {
    const raw = store.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    return hydrateState(JSON.parse(raw));
  } catch {
    return createDefaultState();
  }
}

export function saveState(state, customStorage) {
  const store = getStorage(customStorage);
  if (!store) return { ok: false, reason: "no_storage" };
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(state));
    return { ok: true };
  } catch (err) {
    const quotaExceeded = err && (err.name === "QuotaExceededError" || err.code === 22);
    return { ok: false, reason: quotaExceeded ? "quota" : "error" };
  }
}

// ─── Lesson Scoring & Stats ─────────────────────────────────────────────────

export function getLessonEntry(state, lessonId) {
  const key = String(lessonId);
  if (!state.lessons[key]) {
    state.lessons[key] = {
      history: [],
      total_answered: 0,
      total_correct: 0,
      mistakes: [],
      last_idx: 0,
      updated_at: null,
      active_sources: createDefaultActiveSources(),
    };
  } else if (!state.lessons[key].active_sources) {
    state.lessons[key].active_sources = createDefaultActiveSources();
  }
  return state.lessons[key];
}

/**
 * Compute Polyglot 4.53 rolling score (0.0 - 5.0 over window of 100) and accuracy (%).
 */
export function computeLessonStats(state, lessonId) {
  const entry = state.lessons[String(lessonId)];
  if (!entry || entry.history.length === 0) {
    return {
      started: false,
      score: 0,
      scoreText: "0.0",
      accuracy: 0,
      windowCount: 0,
      totalAnswered: entry ? entry.total_answered : 0,
      totalCorrect: entry ? entry.total_correct : 0,
      mistakeCount: entry ? entry.mistakes.length : 0,
      mastered: false,
    };
  }
  const sum = entry.history.reduce((acc, v) => acc + (v === 1 ? 1 : 0), 0);
  const rawScore = (sum / MAX_HISTORY) * 5.0;
  const score = Math.round(rawScore * 100) / 100;
  const accuracy = Math.round((sum / entry.history.length) * 100);
  return {
    started: true,
    score,
    scoreText: score.toFixed(1),
    accuracy,
    windowCount: entry.history.length,
    totalAnswered: entry.total_answered,
    totalCorrect: entry.total_correct,
    mistakeCount: entry.mistakes.length,
    mastered: score >= 4.5,
  };
}

function updateStreakAndDaily(state, now = new Date()) {
  const today = todayIsoDate(now);

  if (!state.daily || state.daily.date !== today) {
    state.daily = { date: today, count: 1 };
  } else {
    state.daily.count += 1;
  }

  const last = state.streak.last_date;
  if (last === today) return;
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (last === todayIsoDate(yesterday)) {
    state.streak.count += 1;
  } else {
    state.streak.count = 1;
  }
  state.streak.last_date = today;
}

/**
 * Record an answer attempt for a lesson exercise.
 * `exerciseKey` can be a built-in integer index (0, 1, ...) or a custom pack key ("ep_xxx:0").
 */
export function recordAnswer(state, lessonId, exerciseKey, isCorrect, { reviewMistakeMode = false, now = new Date() } = {}) {
  const entry = getLessonEntry(state, lessonId);
  entry.history.push(isCorrect ? 1 : 0);
  if (entry.history.length > MAX_HISTORY) {
    entry.history = entry.history.slice(-MAX_HISTORY);
  }
  entry.total_answered += 1;
  if (isCorrect) entry.total_correct += 1;

  if (isValidMistakeKey(exerciseKey)) {
    if (!isCorrect) {
      entry.mistakes = entry.mistakes.filter((i) => i !== exerciseKey);
      entry.mistakes.push(exerciseKey);
      if (entry.mistakes.length > MAX_MISTAKES) {
        entry.mistakes = entry.mistakes.slice(-MAX_MISTAKES);
      }
    } else if (reviewMistakeMode) {
      entry.mistakes = entry.mistakes.filter((i) => i !== exerciseKey);
    } else {
      entry.mistakes = entry.mistakes.filter((i) => i !== exerciseKey);
    }
    entry.last_idx = exerciseKey;
  }

  entry.updated_at = now.toISOString();
  state.last_lesson_id = typeof lessonId === "string" && lessonId.startsWith("u_") ? lessonId : Number(lessonId);
  updateStreakAndDaily(state, now);
  return computeLessonStats(state, lessonId);
}

/**
 * Reset score/history/mistakes for a lesson while preserving custom packs & active source selection.
 */
export function resetLessonProgress(state, lessonId) {
  const key = String(lessonId);
  const existing = state.lessons[key];
  if (existing && existing.active_sources) {
    state.lessons[key] = {
      history: [],
      total_answered: 0,
      total_correct: 0,
      mistakes: [],
      last_idx: 0,
      updated_at: null,
      active_sources: existing.active_sources,
    };
  } else {
    delete state.lessons[key];
  }
  if (String(state.last_lesson_id) === key) {
    state.last_lesson_id = null;
  }
}

export function getTodayCount(state, now = new Date()) {
  const today = todayIsoDate(now);
  if (!state.daily || state.daily.date !== today) return 0;
  return state.daily.count;
}

export function getGlobalStats(state, totalLessonsOrIds = 22) {
  const ids = Array.isArray(totalLessonsOrIds)
    ? totalLessonsOrIds
    : Array.from({ length: totalLessonsOrIds }, (_, i) => i + 1);
  let totalAnswered = 0;
  let totalCorrect = 0;
  let masteredCount = 0;
  let startedCount = 0;
  let mistakesTotal = 0;
  for (const id of ids) {
    const s = computeLessonStats(state, id);
    totalAnswered += s.totalAnswered;
    totalCorrect += s.totalCorrect;
    mistakesTotal += s.mistakeCount;
    if (s.started) startedCount += 1;
    if (s.mastered) masteredCount += 1;
  }
  return {
    totalAnswered,
    totalCorrect,
    accuracy: totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0,
    masteredCount,
    startedCount,
    mistakesTotal,
    todayCount: getTodayCount(state),
    streakCount: state.streak?.count || 0,
  };
}

// ─── Custom Packs & Active Sources ──────────────────────────────────────────

function ensureCustomData(state) {
  if (!state.custom_data || typeof state.custom_data !== "object") {
    state.custom_data = { lessons: [], vocab_packs: {}, exercise_packs: {} };
  }
  if (!Array.isArray(state.custom_data.lessons)) state.custom_data.lessons = [];
  if (!state.custom_data.vocab_packs) state.custom_data.vocab_packs = {};
  if (!state.custom_data.exercise_packs) state.custom_data.exercise_packs = {};
  return state.custom_data;
}

export function getCustomLessons(state) {
  return ensureCustomData(state).lessons;
}

export function addCustomLesson(state, lessonData, { builtinCount = 22 } = {}) {
  const cd = ensureCustomData(state);
  const nextNum = builtinCount + cd.lessons.length + 1;
  const id = generateId("u");
  const wordCount = Number.isInteger(lessonData.word_count)
    ? lessonData.word_count
    : (lessonData.vocabulary || []).reduce(
        (sum, sub) => sum + (sub.groups || []).reduce((gs, g) => gs + (g.words || []).length, 0),
        0
      );
  const lesson = {
    id,
    name: String(lessonData.name || "").trim() || `Урок ${nextNum}`,
    title: String(lessonData.title || "Новый урок").trim(),
    source: String(lessonData.source || "AI").trim().slice(0, 12) || "AI",
    is_custom: true,
    created_at: new Date().toISOString(),
    about_html: typeof lessonData.about_html === "string" ? lessonData.about_html : "",
    hint_html: typeof lessonData.hint_html === "string" ? lessonData.hint_html : "",
    hints: lessonData.hints && typeof lessonData.hints === "object" ? lessonData.hints : {},
    vocabulary: Array.isArray(lessonData.vocabulary) ? lessonData.vocabulary : [],
    word_bank: lessonData.word_bank && typeof lessonData.word_bank === "object" ? lessonData.word_bank : { groups: [], items: [] },
    exercises: Array.isArray(lessonData.exercises) ? lessonData.exercises : [],
    exercise_count: Array.isArray(lessonData.exercises) ? lessonData.exercises.length : 0,
    word_count: wordCount,
    available_times: Array.isArray(lessonData.available_times) ? lessonData.available_times : [],
    available_forms: Array.isArray(lessonData.available_forms) ? lessonData.available_forms : [],
  };
  cd.lessons.push(lesson);
  return lesson;
}

export function deleteCustomLesson(state, lessonId) {
  const cd = ensureCustomData(state);
  const lid = String(lessonId);
  cd.lessons = cd.lessons.filter((l) => String(l.id) !== lid);

  // Remove associated packs
  const vpList = cd.vocab_packs[lid] || [];
  for (const vp of vpList) {
    const vpPrefix = `vp:${vp.id}:`;
    for (const k of Object.keys(state.vocab_srs)) {
      if (k.startsWith(vpPrefix)) delete state.vocab_srs[k];
    }
  }
  delete cd.vocab_packs[lid];
  delete cd.exercise_packs[lid];

  // Remove built-in SRS entries for this lesson
  const srsPrefix = `${lid}:`;
  for (const k of Object.keys(state.vocab_srs)) {
    if (k.startsWith(srsPrefix)) delete state.vocab_srs[k];
  }

  // Remove progress entry
  delete state.lessons[lid];
  if (String(state.last_lesson_id) === lid) {
    state.last_lesson_id = null;
  }
}

export function getLessonVocabPacks(state, lessonId) {
  const cd = ensureCustomData(state);
  return cd.vocab_packs[String(lessonId)] || [];
}

/**
 * List all custom vocab packs across standalone decks and lessons 1..22.
 * Each item: { ownerKey, isStandalone, lessonId: number|null, pack }
 */
export function getAllVocabPacks(state) {
  const cd = ensureCustomData(state);
  const out = [];
  for (const [ownerKey, list] of Object.entries(cd.vocab_packs)) {
    const isStandalone = ownerKey === STANDALONE_PACK_KEY;
    const lessonId = isStandalone ? null : Number(ownerKey);
    for (const pack of list) {
      out.push({ ownerKey, isStandalone, lessonId, pack });
    }
  }
  out.sort((a, b) => {
    if (a.isStandalone !== b.isStandalone) return a.isStandalone ? -1 : 1;
    if ((a.lessonId || 0) !== (b.lessonId || 0)) return (a.lessonId || 0) - (b.lessonId || 0);
    return a.pack.name.localeCompare(b.pack.name, "ru");
  });
  return out;
}

export function findVocabPackById(state, packId) {
  const all = getAllVocabPacks(state);
  return all.find((x) => x.pack.id === packId) || null;
}

export function getLessonExercisePacks(state, lessonId) {
  const cd = ensureCustomData(state);
  return cd.exercise_packs[String(lessonId)] || [];
}

export function getLessonActiveSources(state, lessonId) {
  const entry = state.lessons[String(lessonId)];
  const raw = hydrateActiveSources(entry?.active_sources);
  const validVp = new Set(getLessonVocabPacks(state, lessonId).map((p) => p.id));
  const validEp = new Set(getLessonExercisePacks(state, lessonId).map((p) => p.id));
  return {
    exercises: {
      builtin: raw.exercises.builtin,
      pack_ids: raw.exercises.pack_ids.filter((id) => validEp.has(id)),
    },
    vocab: {
      builtin: raw.vocab.builtin,
      pack_ids: raw.vocab.pack_ids.filter((id) => validVp.has(id)),
    },
  };
}

export function setLessonActiveSources(state, lessonId, kind, { builtin, pack_ids }) {
  const entry = getLessonEntry(state, lessonId);
  if (!entry.active_sources) entry.active_sources = createDefaultActiveSources();
  const validIds =
    kind === "vocab"
      ? new Set(getLessonVocabPacks(state, lessonId).map((p) => p.id))
      : new Set(getLessonExercisePacks(state, lessonId).map((p) => p.id));
  entry.active_sources[kind] = {
    builtin: Boolean(builtin),
    pack_ids: [...new Set((pack_ids || []).filter((id) => validIds.has(id)))],
  };
  return entry.active_sources[kind];
}

export function getLessonCustomSummary(state, lessonId) {
  const vp = getLessonVocabPacks(state, lessonId);
  const ep = getLessonExercisePacks(state, lessonId);
  const active = getLessonActiveSources(state, lessonId);
  const exercisesCustomized = !active.exercises.builtin || active.exercises.pack_ids.length > 0;
  const vocabCustomized = !active.vocab.builtin || active.vocab.pack_ids.length > 0;
  return {
    vocabPackCount: vp.length,
    exercisePackCount: ep.length,
    activeVocabPackCount: active.vocab.pack_ids.length,
    activeExercisePackCount: active.exercises.pack_ids.length,
    totalPacks: vp.length + ep.length,
    exercisesCustomized,
    vocabCustomized,
    hasCustomSources: exercisesCustomized || vocabCustomized,
  };
}

export function addVocabPack(state, lessonId, name, words, { autoEnable = true } = {}) {
  const cd = ensureCustomData(state);
  const lid = String(lessonId);
  if (!cd.vocab_packs[lid]) cd.vocab_packs[lid] = [];
  const pack = {
    id: generateId("vp"),
    name: String(name || "Свой словарь").trim() || "Свой словарь",
    created_at: new Date().toISOString(),
    words: words.map((w) => (w.group ? { e: w.e, r: w.r, group: w.group } : { e: w.e, r: w.r })),
  };
  cd.vocab_packs[lid].push(pack);
  if (autoEnable && lid !== STANDALONE_PACK_KEY) {
    const active = getLessonActiveSources(state, lessonId);
    setLessonActiveSources(state, lessonId, "vocab", {
      builtin: active.vocab.builtin,
      pack_ids: [...active.vocab.pack_ids, pack.id],
    });
  }
  return pack;
}

export function updateVocabPack(state, lessonId, packId, { name, words }) {
  const list = getLessonVocabPacks(state, lessonId);
  const pack = list.find((p) => p.id === packId);
  if (!pack) return null;
  if (name !== undefined) {
    pack.name = String(name).trim() || pack.name;
  }
  if (Array.isArray(words)) {
    pack.words = words.map((w) => (w.group ? { e: w.e, r: w.r, group: w.group } : { e: w.e, r: w.r }));
  }
  return pack;
}

export function deleteVocabPack(state, lessonId, packId) {
  const cd = ensureCustomData(state);
  const lid = String(lessonId);
  const list = cd.vocab_packs[lid] || [];
  cd.vocab_packs[lid] = list.filter((p) => p.id !== packId);
  if (cd.vocab_packs[lid].length === 0) delete cd.vocab_packs[lid];

  if (lid !== STANDALONE_PACK_KEY) {
    // Remove from active_sources
    const active = getLessonActiveSources(state, lessonId);
    const remaining = active.vocab.pack_ids.filter((id) => id !== packId);
    // Guarantee at least built-in stays enabled if user deleted the only active pack
    const keepBuiltin = remaining.length === 0 ? true : active.vocab.builtin;
    setLessonActiveSources(state, lessonId, "vocab", {
      builtin: keepBuiltin,
      pack_ids: remaining,
    });
  }

  // Clean matching SRS keys
  const prefix = `vp:${packId}:`;
  for (const k of Object.keys(state.vocab_srs)) {
    if (k.startsWith(prefix)) delete state.vocab_srs[k];
  }
}

export function addExercisePack(state, lessonId, name, items, { autoEnable = true } = {}) {
  const cd = ensureCustomData(state);
  const lid = String(lessonId);
  if (!cd.exercise_packs[lid]) cd.exercise_packs[lid] = [];
  const pack = {
    id: generateId("ep"),
    name: String(name || "Свои упражнения").trim() || "Свои упражнения",
    created_at: new Date().toISOString(),
    items: items.map((it) => (it[2] ? [it[0], it[1], it[2]] : [it[0], it[1]])),
  };
  cd.exercise_packs[lid].push(pack);
  if (autoEnable) {
    const active = getLessonActiveSources(state, lessonId);
    setLessonActiveSources(state, lessonId, "exercises", {
      builtin: active.exercises.builtin,
      pack_ids: [...active.exercises.pack_ids, pack.id],
    });
  }
  return pack;
}

export function updateExercisePack(state, lessonId, packId, { name, items }) {
  const list = getLessonExercisePacks(state, lessonId);
  const pack = list.find((p) => p.id === packId);
  if (!pack) return null;
  if (name !== undefined) {
    pack.name = String(name).trim() || pack.name;
  }
  if (Array.isArray(items)) {
    pack.items = items.map((it) => (it[2] ? [it[0], it[1], it[2]] : [it[0], it[1]]));
    // Clean out-of-range mistake indices for this pack
    const entry = state.lessons[String(lessonId)];
    if (entry) {
      const prefix = `${packId}:`;
      entry.mistakes = entry.mistakes.filter((k) => {
        if (typeof k !== "string" || !k.startsWith(prefix)) return true;
        const idx = Number(k.slice(prefix.length));
        return Number.isInteger(idx) && idx >= 0 && idx < pack.items.length;
      });
    }
  }
  return pack;
}

export function deleteExercisePack(state, lessonId, packId) {
  const cd = ensureCustomData(state);
  const lid = String(lessonId);
  const list = cd.exercise_packs[lid] || [];
  cd.exercise_packs[lid] = list.filter((p) => p.id !== packId);
  if (cd.exercise_packs[lid].length === 0) delete cd.exercise_packs[lid];

  // Remove from active_sources
  const active = getLessonActiveSources(state, lessonId);
  const remaining = active.exercises.pack_ids.filter((id) => id !== packId);
  const keepBuiltin = remaining.length === 0 ? true : active.exercises.builtin;
  setLessonActiveSources(state, lessonId, "exercises", {
    builtin: keepBuiltin,
    pack_ids: remaining,
  });

  // Clean matching mistakes
  const entry = state.lessons[lid];
  if (entry) {
    const prefix = `${packId}:`;
    entry.mistakes = entry.mistakes.filter((k) => typeof k !== "string" || !k.startsWith(prefix));
  }
}

// ─── Vocab SRS ──────────────────────────────────────────────────────────────

export function makeVocabKey(lessonId, engWord, packId = null) {
  if (packId) return `vp:${packId}:${engWord}`;
  return `${lessonId}:${engWord}`;
}

export function recordVocabReviewByKey(state, srsKey, known, nowMs = Date.now()) {
  const cur = state.vocab_srs[srsKey] || { box: 0, next_review: 0, correct: 0, wrong: 0 };
  if (known) {
    const nextBox = Math.min(3, cur.box + 1);
    const intervalKey = cur.box === 3 ? 4 : nextBox;
    state.vocab_srs[srsKey] = {
      box: nextBox,
      next_review: nowMs + SRS_INTERVALS_MS[intervalKey],
      correct: cur.correct + 1,
      wrong: cur.wrong,
    };
  } else {
    state.vocab_srs[srsKey] = {
      box: 0,
      next_review: nowMs,
      correct: cur.correct,
      wrong: cur.wrong + 1,
    };
  }
  return state.vocab_srs[srsKey];
}

export function recordVocabReview(state, lessonId, engWord, known, nowMs = Date.now()) {
  return recordVocabReviewByKey(state, makeVocabKey(lessonId, engWord), known, nowMs);
}

// ─── Exam History ───────────────────────────────────────────────────────────

export function recordExamResult(state, examResult) {
  const entry = {
    id: examResult.id || `exam_${Date.now()}`,
    date: examResult.date || new Date().toISOString(),
    lesson_ids: examResult.lesson_ids || [],
    mode: examResult.mode || "tiles",
    total: examResult.total || 0,
    correct: examResult.correct || 0,
    score: examResult.score ?? 0,
    per_lesson: examResult.per_lesson || {},
  };
  state.exam_history.unshift(entry);
  if (state.exam_history.length > MAX_EXAMS) {
    state.exam_history = state.exam_history.slice(0, MAX_EXAMS);
  }
  return entry;
}

// ─── Backup Export / Import ─────────────────────────────────────────────────

export function exportBackupPayload(state, now = new Date()) {
  return {
    app: BACKUP_APP_ID,
    schema_version: SCHEMA_VERSION,
    exported_at: now.toISOString(),
    state: JSON.parse(JSON.stringify(state)),
  };
}

/**
 * Validate backup JSON object strictly before allowing import.
 * Returns { ok: true, state } or { ok: false, error: string }.
 */
export function validateBackupPayload(parsed) {
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { ok: false, error: "Файл должен содержать JSON-объект резервной копии." };
  }
  if (parsed.app !== BACKUP_APP_ID) {
    return { ok: false, error: `Неверный идентификатор приложения (ожидается "${BACKUP_APP_ID}").` };
  }
  if (parsed.schema_version !== SCHEMA_VERSION) {
    return { ok: false, error: `Неподдерживаемая версия схемы (${parsed.schema_version}).` };
  }
  const st = parsed.state;
  if (!st || typeof st !== "object" || Array.isArray(st)) {
    return { ok: false, error: "В файле отсутствует корректный раздел state." };
  }
  if (st.settings !== undefined && (typeof st.settings !== "object" || Array.isArray(st.settings))) {
    return { ok: false, error: "Некорректный формат settings в резервной копии." };
  }
  if (st.lessons !== undefined) {
    if (typeof st.lessons !== "object" || st.lessons === null || Array.isArray(st.lessons)) {
      return { ok: false, error: "Некорректный формат lessons в резервной копии." };
    }
    for (const [lid, entry] of Object.entries(st.lessons)) {
      if (!entry || typeof entry !== "object") {
        return { ok: false, error: `Некорректная запись урока ${lid}.` };
      }
      if (entry.history !== undefined) {
        if (!Array.isArray(entry.history) || entry.history.some((x) => x !== 0 && x !== 1)) {
          return { ok: false, error: `Поле history урока ${lid} должно содержать только 0 и 1.` };
        }
      }
      if (entry.mistakes !== undefined) {
        if (!Array.isArray(entry.mistakes) || entry.mistakes.some((k) => !isValidMistakeKey(k))) {
          return { ok: false, error: `Некорректный формат mistakes урока ${lid}.` };
        }
      }
    }
  }
  if (st.custom_data !== undefined) {
    if (typeof st.custom_data !== "object" || st.custom_data === null || Array.isArray(st.custom_data)) {
      return { ok: false, error: "Некорректный формат custom_data в резервной копии." };
    }
  }
  if (st.vocab_srs !== undefined && (typeof st.vocab_srs !== "object" || st.vocab_srs === null || Array.isArray(st.vocab_srs))) {
    return { ok: false, error: "Некорректный формат vocab_srs в резервной копии." };
  }
  if (st.exam_history !== undefined && !Array.isArray(st.exam_history)) {
    return { ok: false, error: "Некорректный формат exam_history в резервной копии." };
  }

  return { ok: true, state: hydrateState(st) };
}
