import {
  parsePattern,
  checkAnswer,
  buildTileBank,
  renderHintHtml,
  getFirstLetterHint,
  formatTimeLabel,
  formatFormLabel,
  shuffle,
} from "./engine.js";

import {
  loadState,
  saveState,
  createDefaultState,
  requestPersistentStorage,
  isStoragePersisted,
  computeLessonStats,
  recordAnswer,
  resetLessonProgress,
  getGlobalStats,
  makeVocabKey,
  recordVocabReviewByKey,
  recordExamResult,
  exportBackupPayload,
  validateBackupPayload,
  APPROX_STORAGE_QUOTA_BYTES,
  STANDALONE_PACK_KEY,
  getStorageUsageBytes,
  getCustomLessons,
  addCustomLesson,
  deleteCustomLesson,
  getLessonVocabPacks,
  getAllVocabPacks,
  findVocabPackById,
  getLessonExercisePacks,
  getLessonActiveSources,
  setLessonActiveSources,
  getLessonCustomSummary,
  addVocabPack,
  updateVocabPack,
  deleteVocabPack,
  addExercisePack,
  updateExercisePack,
  deleteExercisePack,
} from "./storage.js";

import {
  parseVocabText,
  parseExercisesText,
  validateSingleExercise,
  serializeVocabPackJson,
  serializeVocabPackCsv,
  serializeExercisePackJson,
  serializeExercisePackCsv,
  sanitizeLessonHtml,
  parseFullLessonJson,
  serializeFullLessonJson,
  getPackSamples,
} from "./packs.js";

import { t, normalizeLang } from "./i18n.js";

import { initTts, isTtsAvailable, speak, stopSpeaking } from "./tts.js";

// ─── Inline Material SVG Icons ──────────────────────────────────────────────

const ICONS = {
  person: '<svg viewBox="0 0 24 24"><path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/></svg>',
  settings: '<svg viewBox="0 0 24 24"><path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 00.12-.61l-1.92-3.32a.49.49 0 00-.59-.22l-2.39.96a7.02 7.02 0 00-1.62-.94l-.36-2.54a.48.48 0 00-.48-.41h-3.84a.48.48 0 00-.48.41l-.36 2.54a7.1 7.1 0 00-1.62.94l-2.39-.96a.48.48 0 00-.59.22L2.74 8.87a.47.47 0 00.12.61l2.03 1.58c-.05.3-.07.62-.07.94s.02.64.07.94l-2.03 1.58a.49.49 0 00-.12.61l1.92 3.32c.12.22.37.3.59.22l2.39-.96c.5.38 1.04.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.48-.41l.36-2.54c.58-.24 1.12-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32a.49.49 0 00-.12-.61l-2.01-1.58zM12 15.6A3.6 3.6 0 1112 8.4a3.6 3.6 0 010 7.2z"/></svg>',
  help: '<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H8c0-2.21 1.79-4 4-4s4 1.79 4 4c0 .88-.36 1.68-.93 2.25z"/></svg>',
  lessons: '<svg viewBox="0 0 24 24"><path d="M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 4h5v8l-2.5-1.5L6 12V4z"/></svg>',
  exam: '<svg viewBox="0 0 24 24"><path d="M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82zM12 3L1 9l11 6 9-4.91V17h2V9L12 3z"/></svg>',
  vocab: '<svg viewBox="0 0 24 24"><path d="M20 6h-4V4c0-1.11-.89-2-2-2h-4c-1.11 0-2 .89-2 2v2H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-6 0h-4V4h4v2z"/></svg>',
  ref: '<svg viewBox="0 0 24 24"><path d="M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-1 9H9V9h10v2zm-4 4H9v-2h6v2zm4-8H9V5h10v2z"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>',
  chevron: '<svg class="chevron" viewBox="0 0 24 24"><path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>',
  filter: '<svg viewBox="0 0 24 24"><path d="M10 18h4v-2h-4v2zM3 6v2h18V6H3zm3 7h12v-2H6v2z"/></svg>',
  keyboard: '<svg viewBox="0 0 24 24"><path d="M20 5H4c-1.1 0-1.99.9-1.99 2L2 17c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm-9 3h2v2h-2V8zm0 3h2v2h-2v-2zM8 8h2v2H8V8zm0 3h2v2H8v-2zm-1 2H5v-2h2v2zm0-3H5V8h2v2zm9 7H8v-2h8v2zm0-4h-2v-2h2v2zm0-3h-2V8h2v2zm3 3h-2v-2h2v2zm0-3h-2V8h2v2z"/></svg>',
  tiles: '<svg viewBox="0 0 24 24"><path d="M4 11h5V5H4v6zm0 7h5v-6H4v6zm6 0h5v-6h-5v6zm6 0h5v-6h-5v6zm-6-7h5V5h-5v6zm6-6v6h5V5h-5z"/></svg>',
  speaker: '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>',
  lightbulb: '<svg viewBox="0 0 24 24"><path d="M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7z"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>',
  refresh: '<svg viewBox="0 0 24 24"><path d="M17.65 6.35A7.958 7.958 0 0012 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0112 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/></svg>',
  download: '<svg viewBox="0 0 24 24"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>',
  upload: '<svg viewBox="0 0 24 24"><path d="M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>',
  edit: '<svg viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a.996.996 0 000-1.41l-2.34-2.34a.996.996 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>',
  folder: '<svg viewBox="0 0 24 24"><path d="M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>',
};

// ─── App State (Runtime) ────────────────────────────────────────────────────

const app = {
  core: null,
  exercises: null,
  ukData: { core: null, exercises: null, refCache: null },
  state: loadState(),
  swOfflineReady: false,
  swRegistration: null,
  route: { view: "lessons", lessonId: null },
  lessonsFilter: "all", // "all" | "4.53" | "3.23" | "IELTS"
  autoNextTimer: null,
  overlayOpen: false,
  overlayCloseCallback: null,
  // Trainer runtime state
  trainer: null,
  // Exam runtime state
  examConfig: {
    lessonIds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22],
    count: "20", // "10" | "20" | "30" | "per10"
    mode: "mixed", // "tiles" | "keyboard" | "mixed"
  },
  examSession: null, // active or completed exam
  // Vocab runtime state
  vocab: {
    subtab: "cards", // "cards" | "search"
    lessonFilter: "due", // "due" | "all" | "1".."22"
    deck: [],
    deckIdx: 0,
    flipped: false,
    searchQuery: "",
    searchLesson: "all",
  },
  // Reference accordion state
  ref: {
    openId: null,
    verbSearch: "",
    synSearch: "",
    idiomSearch: "",
  },
  // Custom packs modal state
  packModal: null, // { lessonId, tab, draftName, draftText, preview, editingPackId, editingItemIdx }
  lessonModal: null, // { draftText, preview, showPrompt }
  allVocabFlat: [],
};

// ─── DOM Helpers ────────────────────────────────────────────────────────────

const $app = document.getElementById("app");
const $overlay = document.getElementById("overlay-root");
const $toast = document.getElementById("toast-root");
const $backupInput = document.getElementById("backup-file-input");
const $packFileInput = document.getElementById("pack-file-input");
const $lessonFileInput = document.getElementById("lesson-file-input");

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function showToast(msg, duration = 2600) {
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  $toast.appendChild(el);
  setTimeout(() => {
    el.style.opacity = "0";
    el.style.transition = "opacity 0.2s ease";
    setTimeout(() => el.remove(), 220);
  }, duration);
}

function persist() {
  const res = saveState(app.state);
  if (!res.ok && res.reason === "quota") {
    showToast("Память браузера заполнена (~5 МБ). Удалите лишние наборы или сделайте бэкап.", 4500);
  }
  return res.ok;
}

function parseLessonId(raw) {
  const s = String(raw ?? "").trim();
  if (s.startsWith("u_")) return s;
  const n = Number(s);
  return Number.isFinite(n) && n > 0 ? n : s;
}

function getAllLessons() {
  return [...app.core.lessons, ...getCustomLessons(app.state)];
}

function getLessonMeta(id) {
  const key = String(id);
  return getAllLessons().find((l) => String(l.id) === key) || null;
}

function getLang() {
  return normalizeLang(app.state?.settings?.lang);
}

function trStr(key, vars = null) {
  return t(getLang(), key, vars);
}

function applyLangDocumentMeta() {
  const lang = getLang();
  document.documentElement.lang = lang;
  document.title = t(lang, "app_title");
}

async function ensureUkDataLoaded() {
  if (app.ukData.core && app.ukData.exercises) return true;
  try {
    const [cRes, eRes] = await Promise.all([
      fetch("./data/core.uk.json"),
      fetch("./data/exercises.uk.json"),
    ]);
    if (!cRes.ok || !eRes.ok) return false;
    app.ukData.core = await cRes.json();
    app.ukData.exercises = await eRes.json();
    app.ukData.refCache = null;
    return true;
  } catch {
    return false;
  }
}

async function setAppLanguage(nextLang) {
  const target = normalizeLang(nextLang);
  if (target === "uk") {
    const ok = await ensureUkDataLoaded();
    if (!ok) {
      showToast("Не удалось загрузить украинский пакет / Не вдалося завантажити український пакет", 3200);
      return;
    }
  }
  app.state.settings.lang = target;
  persist();
  applyLangDocumentMeta();

  // Refresh in-memory active trainer/exam prompts & vocab deck seamlessly
  if (app.trainer && app.trainer.currentItem && !String(app.trainer.lessonId).startsWith("u_")) {
    const fresh = findExerciseByKey(app.trainer.lessonId, app.trainer.currentKey);
    if (fresh) app.trainer.currentItem = fresh;
  }
  if (app.examSession && !app.examSession.finished) {
    for (const q of app.examSession.questions) {
      if (!String(q.lessonId).startsWith("u_")) {
        const fresh = findExerciseByKey(q.lessonId, q.key);
        if (fresh) q.rus = fresh.rus;
      }
    }
  }
  app.allVocabFlat = buildAllVocabFlat();
  if (app.route.view === "vocab") rebuildVocabDeck();
  render();
  showToast(target === "uk" ? trStr("lang_toast_uk") : trStr("lang_toast_ru"));
}

function getLocalizedLessonName(lesson) {
  if (!lesson) return "";
  if (getLang() === "uk" && !lesson.is_custom) {
    const uk = app.ukData.core?.lessons?.[String(lesson.id)]?.name;
    if (uk) return uk;
  }
  return lesson.name;
}

function getLocalizedLessonTitle(lesson) {
  if (!lesson) return "";
  if (getLang() === "uk" && !lesson.is_custom) {
    const uk = app.ukData.core?.lessons?.[String(lesson.id)]?.title;
    if (uk) return uk;
  }
  return lesson.title;
}

function getLocalizedLessonVocab(lesson) {
  if (!lesson) return [];
  if (getLang() === "uk" && !lesson.is_custom) {
    const uk = app.ukData.core?.lessons?.[String(lesson.id)]?.vocabulary;
    if (Array.isArray(uk) && uk.length > 0) return uk;
  }
  return lesson.vocabulary || [];
}

function getLocalizedHtmlDoc(key) {
  if (getLang() === "uk") {
    const uk = app.ukData.core?.html_docs?.[key];
    if (uk) return uk;
  }
  return app.core.html_docs[key] || "";
}

function getLocalizedReference() {
  const base = app.core.reference;
  if (getLang() !== "uk" || !app.ukData.core?.reference) return base;
  if (app.ukData.refCache) return app.ukData.refCache;

  const uk = app.ukData.core.reference;
  const merged = {
    verbs: base.verbs.map((v) => ({ ...v, rus: uk.verbs?.[v.base] || v.rus })),
    verb_like: base.verb_like.map((v) => ({
      ...v,
      rus: uk.verb_like?.[v.base]?.rus || v.rus,
      tenses: uk.verb_like?.[v.base]?.tenses || v.tenses,
    })),
    modal_verbs: base.modal_verbs.map((m) => ({
      ...m,
      rus: uk.modal_verbs?.[m.base]?.rus || m.rus,
      present: uk.modal_verbs?.[m.base]?.present || m.present,
    })),
    adjectives: base.adjectives.map((a) => {
      const ua = uk.adjectives?.[a.name];
      if (!ua) return a;
      return {
        ...a,
        abs: [a.abs[0], ua.abs || a.abs[1]],
        cmp: [a.cmp[0], ua.cmp || a.cmp[1]],
        sup: [a.sup[0], ua.sup || a.sup[1]],
      };
    }),
    lesson13_adjectives: base.lesson13_adjectives.map((a) => ({
      ...a,
      rus: uk.lesson13_adjectives?.[a.name] || a.rus,
    })),
    pronouns: base.pronouns.map((p) => {
      const up = uk.pronouns?.[p.name];
      if (!up) return p;
      return {
        ...p,
        nom: [p.nom[0], up.nom || p.nom[1]],
        gen: [p.gen[0], up.gen || p.gen[1]],
        dat: [p.dat[0], up.dat || p.dat[1]],
      };
    }),
    synonyms: base.synonyms,
    day_phrases: base.day_phrases.map((d, i) => ({
      ...d,
      rus: uk.day_phrases?.[i] || d.rus,
    })),
    quotes: base.quotes.map((q, i) => ({
      ...q,
      rus: uk.quotes?.[i] || q.rus,
    })),
  };
  app.ukData.refCache = merged;
  return merged;
}

function getBuiltinExercises(id) {
  const key = String(id);
  if (key.startsWith("u_")) {
    const custom = getCustomLessons(app.state).find((l) => String(l.id) === key);
    return custom ? custom.exercises : [];
  }
  const baseList = app.exercises.lessons[key] || [];
  if (getLang() === "uk") {
    const ukArr = app.ukData.exercises?.lessons?.[key];
    if (Array.isArray(ukArr) && ukArr.length === baseList.length) {
      return baseList.map((item, idx) =>
        item[2] ? [item[0], ukArr[idx] || item[1], item[2]] : [item[0], ukArr[idx] || item[1]]
      );
    }
  }
  return baseList;
}

/**
 * Return all ACTIVE exercise items for a lesson (built-in + enabled custom packs).
 * Each item: { key, engRaw, rus, meta, source, sourceName }
 */
function getLessonExercisesWithMeta(id) {
  const active = getLessonActiveSources(app.state, id).exercises;
  const out = [];
  if (active.builtin) {
    const builtin = getBuiltinExercises(id);
    for (let i = 0; i < builtin.length; i++) {
      const [engRaw, rus, meta = {}] = builtin[i];
      out.push({ key: i, engRaw, rus, meta, source: "builtin", sourceName: "Встроенный" });
    }
  }
  const packs = getLessonExercisePacks(app.state, id);
  const enabledSet = new Set(active.pack_ids);
  for (const pack of packs) {
    if (!enabledSet.has(pack.id)) continue;
    for (let i = 0; i < pack.items.length; i++) {
      const [engRaw, rus, meta = {}] = pack.items[i];
      out.push({
        key: `${pack.id}:${i}`,
        engRaw,
        rus,
        meta,
        source: pack.id,
        sourceName: pack.name,
      });
    }
  }
  return out;
}

/**
 * Merge built-in word_bank with active custom vocab packs so tile distractors stay in-topic.
 */
function getLessonWordBank(id) {
  const lesson = getLessonMeta(id);
  const base = lesson?.word_bank || { groups: [], items: [] };
  const activeVocab = getLessonActiveSources(app.state, id).vocab;
  const packs = getLessonVocabPacks(app.state, id).filter((p) => activeVocab.pack_ids.includes(p.id));
  if (packs.length === 0) return base;
  const extraGroup = [];
  for (const p of packs) {
    for (const w of p.words) {
      if (w.e) extraGroup.push(w.e);
    }
  }
  if (extraGroup.length === 0) return base;
  return {
    groups: [...(base.groups || []), extraGroup],
    items: base.items || [],
  };
}

function getLessonAvailableTimes(id) {
  const set = new Set();
  for (const item of getLessonExercisesWithMeta(id)) {
    if (item.meta.t) set.add(item.meta.t);
  }
  return ["Future", "Present", "Past"].filter((t) => set.has(t));
}

function getLessonAvailableForms(id) {
  const set = new Set();
  for (const item of getLessonExercisesWithMeta(id)) {
    if (item.meta.f) set.add(item.meta.f);
  }
  return ["Question", "Positive", "Negative"].filter((f) => set.has(f));
}

function getLessonActiveWordCount(id) {
  const active = getLessonActiveSources(app.state, id).vocab;
  let total = 0;
  if (active.builtin) {
    total += getLessonMeta(id)?.word_count || 0;
  }
  const enabledSet = new Set(active.pack_ids);
  for (const p of getLessonVocabPacks(app.state, id)) {
    if (enabledSet.has(p.id)) total += p.words.length;
  }
  return total;
}

function findExerciseByKey(lessonId, key) {
  return getLessonExercisesWithMeta(lessonId).find((x) => x.key === key) || null;
}

function downloadTextFile(filename, content, mime = "text/plain;charset=utf-8") {
  const blob = new Blob([content], { type: mime });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 100);
}

function formatBytesKb(bytes) {
  if (bytes < 1024) return `${bytes} Б`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} КБ`;
  return `${(kb / 1024).toFixed(2)} МБ`;
}

function clearAutoNext() {
  if (app.autoNextTimer) {
    clearTimeout(app.autoNextTimer);
    app.autoNextTimer = null;
  }
}

// ─── Theme Management ───────────────────────────────────────────────────────

const darkMedia = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

function applyTheme() {
  const pref = app.state.settings.theme || "system";
  const resolved =
    pref === "system" ? (darkMedia && darkMedia.matches ? "dark" : "light") : pref;
  document.documentElement.setAttribute("data-theme", resolved);
  const metaTheme = document.getElementById("meta-theme-color");
  if (metaTheme) {
    metaTheme.setAttribute("content", resolved === "dark" ? "#0D2B45" : "#01579B");
  }
}

if (darkMedia && typeof darkMedia.addEventListener === "function") {
  darkMedia.addEventListener("change", () => {
    if (app.state.settings.theme === "system") applyTheme();
  });
}

// ─── Routing ────────────────────────────────────────────────────────────────

function parseHash() {
  const raw = (location.hash || "#/lessons").replace(/^#\/?/, "");
  const parts = raw.split("/").filter(Boolean);
  if (parts[0] === "lesson" && parts[1]) {
    const rawId = decodeURIComponent(parts[1]);
    const id = parseLessonId(rawId);
    if (getLessonMeta(id)) {
      return { view: "trainer", lessonId: id };
    }
  }
  if (parts[0] === "exam") return { view: "exam", lessonId: null };
  if (parts[0] === "vocab") return { view: "vocab", lessonId: null };
  if (parts[0] === "ref") return { view: "ref", lessonId: null };
  return { view: "lessons", lessonId: null };
}

function navigate(hash) {
  if (location.hash === hash) {
    onRouteChange();
  } else {
    location.hash = hash;
  }
}

function onRouteChange() {
  clearAutoNext();
  stopSpeaking();
  closeOverlay();
  const next = parseHash();
  app.route = next;

  if (next.view !== "trainer") {
    app.state.active_tab = next.view;
    persist();
  }

  if (next.view === "trainer") {
    if (!app.trainer || app.trainer.lessonId !== next.lessonId) {
      startLessonSession(next.lessonId, { mistakesOnly: false });
    }
  }
  if (next.view === "vocab" && app.vocab.deck.length === 0) {
    rebuildVocabDeck();
  }
  render();
  window.scrollTo({ top: 0 });
}

// ─── Overlay (Modal / Bottom Sheet) ─────────────────────────────────────────

function openOverlay(html, { sheet = false, wide = false, onMount = null, onClose = null } = {}) {
  app.overlayOpen = true;
  app.overlayCloseCallback = onClose;
  $overlay.className = `overlay-root open${sheet ? " sheet-mode" : ""}`;
  $overlay.setAttribute("aria-hidden", "false");
  $overlay.innerHTML = sheet
    ? `<div class="sheet-card" role="dialog" aria-modal="true"><div class="sheet-handle"></div>${html}</div>`
    : `<div class="modal-card${wide ? " modal-card--wide" : ""}" role="dialog" aria-modal="true">${html}</div>`;
  if (onMount) onMount($overlay);
}

function closeOverlay() {
  if (!app.overlayOpen) return;
  app.overlayOpen = false;
  $overlay.className = "overlay-root";
  $overlay.setAttribute("aria-hidden", "true");
  $overlay.innerHTML = "";
  const cb = app.overlayCloseCallback;
  app.overlayCloseCallback = null;
  if (cb) cb();
}

$overlay.addEventListener("click", (e) => {
  if (e.target === $overlay) closeOverlay();
});

// ─── Shared Shell Render ────────────────────────────────────────────────────

function renderMainChrome(subtitle = trStr("app_subtitle_default")) {
  const activeTab = app.route.view;
  const lang = getLang();
  const tabs = [
    { id: "lessons", label: trStr("tab_lessons"), icon: ICONS.lessons },
    { id: "exam", label: trStr("tab_exam"), icon: ICONS.exam },
    { id: "vocab", label: trStr("tab_vocab"), icon: ICONS.vocab },
    { id: "ref", label: trStr("tab_ref"), icon: ICONS.ref },
  ];
  return `
    <header class="top-chrome">
      <div class="appbar">
        <div class="appbar-left">
          <div class="appbar-title-group">
            <h1 class="appbar-title">${esc(trStr("app_name"))}</h1>
            <span class="appbar-subtitle">${esc(subtitle)}</span>
          </div>
        </div>
        <div class="appbar-actions">
          <button class="lang-toggle-btn" data-action="toggle-lang" aria-label="${esc(trStr("lang_toggle_title"))}" title="${esc(trStr("lang_toggle_title"))}">${lang === "uk" ? "УКР" : "RU"}</button>
          <button class="icon-btn" data-action="open-profile" aria-label="${esc(trStr("nav_profile"))}" title="${esc(trStr("nav_profile"))}">${ICONS.person}</button>
          <button class="icon-btn" data-action="open-settings" aria-label="${esc(trStr("nav_settings"))}" title="${esc(trStr("nav_settings"))}">${ICONS.settings}</button>
          <button class="icon-btn" data-action="open-help" aria-label="${esc(trStr("nav_help"))}" title="${esc(trStr("nav_help"))}">${ICONS.help}</button>
        </div>
      </div>
      <nav class="tab-bar" role="tablist">
        <div class="tab-bar-inner">
          ${tabs
            .map(
              (tTab) => `
            <button class="tab-btn${activeTab === tTab.id ? " active" : ""}" role="tab" aria-selected="${activeTab === tTab.id}" data-nav="#/${tTab.id}">
              ${tTab.icon}
              <span>${esc(tTab.label)}</span>
            </button>`
            )
            .join("")}
        </div>
      </nav>
    </header>
  `;
}

// ─── View 1: Lessons List ───────────────────────────────────────────────────

function renderLessonsView() {
  const allLessons = getAllLessons();
  const g = getGlobalStats(app.state, allLessons.map((l) => l.id));
  const f = app.lessonsFilter;
  const counts = {
    all: allLessons.length,
    "4.53": allLessons.filter((l) => !l.is_custom && l.source === "4.53").length,
    "3.23": allLessons.filter((l) => !l.is_custom && l.source === "3.23").length,
    IELTS: allLessons.filter((l) => !l.is_custom && l.source === "IELTS").length,
    custom: allLessons.filter((l) => l.is_custom).length,
  };
  const visible =
    f === "all"
      ? allLessons
      : f === "custom"
      ? allLessons.filter((l) => l.is_custom)
      : allLessons.filter((l) => !l.is_custom && l.source === f);
  const lastLesson = app.state.last_lesson_id ? getLessonMeta(app.state.last_lesson_id) : null;

  const chips = [
    { id: "all", label: trStr("chip_all", { n: counts.all }) },
    { id: "4.53", label: `4.53 (${counts["4.53"]})` },
    { id: "3.23", label: `3.23 (${counts["3.23"]})` },
    { id: "IELTS", label: `IELTS (${counts.IELTS})` },
    { id: "custom", label: trStr("chip_custom", { n: counts.custom }) },
  ];

  const rowsHtml =
    visible.length === 0
      ? `<div class="empty-state text-sm" style="padding:32px 16px;">
          <div style="font-size:16px;font-weight:600;color:var(--color-text);">${esc(trStr("empty_custom_lessons_title"))}</div>
          <div>${esc(trStr("empty_custom_lessons_desc"))}</div>
          <button class="btn btn--primary btn--sm mt-8" data-action="open-create-lesson">${ICONS.plus}<span>${esc(trStr("btn_upload_lesson_json"))}</span></button>
        </div>`
      : visible
          .map((l) => {
            const st = computeLessonStats(app.state, l.id);
            const badgeCls = !st.started ? "unstarted" : st.mastered ? "mastered" : "progress";
            const badgeTxt = !st.started ? "" : st.scoreText;
            const srcTag = l.is_custom
              ? `<span class="source-tag source-tag--custom">${esc(l.source || "AI")}</span>`
              : l.source === "3.23"
              ? '<span class="source-tag source-tag--323">3.23</span>'
              : l.source === "IELTS"
              ? '<span class="source-tag source-tag--ielts">IELTS</span>'
              : "";
            const cs = getLessonCustomSummary(app.state, l.id);
            const customTag = cs.hasCustomSources
              ? `<span class="source-tag source-tag--custom">${
                  cs.activeExercisePackCount + cs.activeVocabPackCount > 0
                    ? esc(trStr("badge_custom_plus", { n: cs.activeExercisePackCount + cs.activeVocabPackCount }))
                    : esc(trStr("badge_custom_short"))
                }</span>`
              : cs.totalPacks > 0
              ? `<span class="source-tag source-tag--custom" style="opacity:0.6;">+${cs.totalPacks}</span>`
              : "";
            const metaLine = st.started
              ? `<div class="lesson-row-meta">${esc(trStr("lesson_accuracy_meta", { acc: st.accuracy, total: st.totalAnswered }))}${
                  st.mistakeCount > 0 ? ` · <span class="err-count">${esc(trStr("lesson_errors_meta", { n: st.mistakeCount }))}</span>` : ""
                }</div>`
              : "";
            return `
              <button class="lesson-row" data-action="open-lesson-sheet" data-lesson-id="${esc(l.id)}">
                <div class="score-badge ${badgeCls}">${badgeTxt}</div>
                <div class="lesson-row-body">
                  <div class="lesson-row-title-line">
                    <span class="lesson-row-name">${esc(getLocalizedLessonName(l))}</span>
                    ${srcTag}
                    ${customTag}
                  </div>
                  <div class="lesson-row-desc">${esc(getLocalizedLessonTitle(l))}</div>
                  ${metaLine}
                </div>
                ${ICONS.chevron}
              </button>
            `;
          })
          .join("");

  const resumeBar = lastLesson
    ? `
      <div class="resume-bar">
        <div class="resume-bar-inner">
          <div class="resume-info">
            <div class="resume-label">${esc(trStr("resume_label"))}</div>
            <div class="resume-title">${esc(getLocalizedLessonName(lastLesson))} — ${esc(getLocalizedLessonTitle(lastLesson))}</div>
          </div>
          <button class="btn btn--primary btn--sm" data-action="resume-lesson" data-lesson-id="${esc(lastLesson.id)}">
            ${ICONS.play}
            <span>${esc(trStr("resume_btn"))}</span>
          </button>
        </div>
      </div>
    `
    : "";

  $app.innerHTML = `
    ${renderMainChrome()}
    <main class="main-container${lastLesson ? " main-container--with-resume" : ""}">
      <div class="summary-strip">
        <div class="summary-stats">
          <span class="summary-stat"><strong>${g.masteredCount} / ${allLessons.length}</strong> ${getLang() === "uk" ? "засвоєно" : "освоено"}</span>
          <span class="summary-stat">${esc(trStr("today_count", { n: g.todayCount }))}</span>
          ${g.streakCount > 0 ? `<span class="summary-stat">${esc(trStr("streak_days", { n: g.streakCount }))}</span>` : ""}
        </div>
        <div class="flex-row" style="gap:6px;flex-wrap:nowrap;">
          <button class="btn btn--secondary btn--sm" style="min-height:30px;padding:0 10px;font-size:12px;" data-action="open-create-lesson">${ICONS.plus}<span>${esc(trStr("btn_new_lesson"))}</span></button>
          <span class="offline-pill${app.swOfflineReady ? "" : " pending"}">${esc(app.swOfflineReady ? trStr("offline_ready") : trStr("offline_caching"))}</span>
        </div>
      </div>
      <div class="chips-row">
        ${chips
          .map(
            (c) =>
              `<button class="chip${f === c.id ? " active" : ""}" data-action="set-lesson-filter" data-filter="${c.id}">${esc(c.label)}</button>`
          )
          .join("")}
      </div>
      <div class="card-surface-group">
        <div class="lesson-list">${rowsHtml}</div>
      </div>
    </main>
    ${resumeBar}
  `;
}

function openLessonSheet(lessonId) {
  const l = getLessonMeta(lessonId);
  if (!l) return;
  const st = computeLessonStats(app.state, l.id);
  const cs = getLessonCustomSummary(app.state, l.id);
  const activeExCount = getLessonExercisesWithMeta(l.id).length;
  const activeWordCount = getLessonActiveWordCount(l.id);
  const badgeCls = !st.started ? "unstarted" : st.mastered ? "mastered" : "progress";
  const srcTag = l.is_custom
    ? `<span class="source-tag source-tag--custom">${esc(l.source || "AI")}</span>`
    : l.source === "3.23"
    ? '<span class="source-tag source-tag--323">3.23</span>'
    : l.source === "IELTS"
    ? '<span class="source-tag source-tag--ielts">IELTS</span>'
    : "";
  const customInfo =
    cs.totalPacks > 0 ? trStr("sheet_sources_counts", { ex: cs.exercisePackCount, vocab: cs.vocabPackCount }) : "";

  const html = `
    <div class="flex-row" style="gap:12px; align-items:center;">
      <div class="score-badge ${badgeCls}">${st.started ? st.scoreText : ""}</div>
      <div style="flex:1; min-width:0;">
        <div class="flex-row" style="gap:6px;">
          <strong style="font-size:18px;">${esc(getLocalizedLessonName(l))}</strong>
          ${srcTag}
          ${cs.hasCustomSources ? `<span class="source-tag source-tag--custom">${esc(trStr("badge_custom_short"))}</span>` : ""}
        </div>
        <div class="text-sm muted">${esc(getLocalizedLessonTitle(l))}</div>
        <div class="text-sm muted mt-8" style="margin-top:3px;">
          ${st.started ? esc(trStr("sheet_stats", { score: st.scoreText, acc: st.accuracy, err: st.mistakeCount })) : esc(trStr("sheet_counts", { ex: activeExCount, words: activeWordCount }))}
        </div>
      </div>
    </div>
    <button class="btn btn--primary btn--block mt-8" data-action="sheet-start" data-lesson-id="${esc(l.id)}">
      ${ICONS.play}
      <span>${esc(st.started ? trStr("sheet_continue") : trStr("sheet_start"))}</span>
    </button>
    <button class="btn btn--secondary btn--block" data-action="sheet-mistakes" data-lesson-id="${esc(l.id)}" ${st.mistakeCount === 0 ? "disabled" : ""}>
      ${ICONS.refresh}
      <span>${esc(trStr("sheet_mistakes", { n: st.mistakeCount }))}</span>
    </button>
    <button class="btn btn--outline btn--block" data-action="sheet-sources" data-lesson-id="${esc(l.id)}">
      ${ICONS.folder}
      <span>${esc(trStr("sheet_sources"))}${esc(customInfo)}</span>
    </button>
    <button class="btn btn--outline btn--block" data-action="sheet-theory" data-lesson-id="${esc(l.id)}">
      ${ICONS.ref}
      <span>${esc(trStr("sheet_theory"))}</span>
    </button>
    <button class="btn btn--outline btn--block" data-action="sheet-vocab" data-lesson-id="${esc(l.id)}">
      ${ICONS.vocab}
      <span>${esc(trStr("sheet_vocab", { n: activeWordCount }))}</span>
    </button>
    ${
      l.is_custom
        ? `<div class="editor-two-col">
            <button class="btn btn--outline btn--sm" data-action="sheet-export-lesson" data-lesson-id="${esc(l.id)}">${ICONS.download}<span>${esc(trStr("sheet_export_json"))}</span></button>
            <button class="btn btn--danger btn--sm" data-action="sheet-delete-lesson" data-lesson-id="${esc(l.id)}">${ICONS.trash}<span>${esc(trStr("sheet_delete_lesson"))}</span></button>
          </div>`
        : ""
    }
    ${
      st.started
        ? `<button class="btn btn--ghost btn--block" style="color:var(--color-error);" data-action="sheet-reset" data-lesson-id="${esc(l.id)}">${esc(trStr("sheet_reset_score"))}</button>`
        : ""
    }
  `;
  openOverlay(html, { sheet: true });
}

// ─── View 2: Lesson Trainer ─────────────────────────────────────────────────

function startLessonSession(lessonId, { mistakesOnly = false, time = "all", form = "all" } = {}) {
  const l = getLessonMeta(lessonId);
  if (!l) return;
  app.trainer = {
    lessonId: l.id,
    mode: app.state.settings.default_mode || "tiles",
    filtersOpen: false,
    filter: {
      mistakesOnly,
      time,
      form,
    },
    currentKey: null,
    currentItem: null,
    recentKeys: [],
    tileBank: [],
    chosenTileIds: [],
    usedTileIds: new Set(),
    kbValue: "",
    kbHintText: "",
    checked: false,
    result: null,
    autoNextLeft: 0,
  };
  pickNextTrainerExercise();
}

function getFilteredExercises(lessonId, filter) {
  const items = getLessonExercisesWithMeta(lessonId);
  const entry = app.state.lessons[String(lessonId)];
  const mistakes = entry ? new Set(entry.mistakes) : new Set();

  const out = [];
  for (const item of items) {
    if (filter.mistakesOnly && !mistakes.has(item.key)) continue;
    if (filter.time !== "all" && item.meta.t !== filter.time) continue;
    if (filter.form !== "all" && item.meta.f !== filter.form) continue;
    out.push(item);
  }
  return out;
}

function pickNextTrainerExercise() {
  clearAutoNext();
  const tr = app.trainer;
  if (!tr) return;
  const lesson = getLessonMeta(tr.lessonId);
  if (!lesson) return;
  const pool = getFilteredExercises(tr.lessonId, tr.filter);

  if (pool.length === 0) {
    tr.currentKey = null;
    tr.currentItem = null;
    tr.checked = false;
    tr.result = null;
    return;
  }

  let chosen = null;
  // In normal mode, ~30% chance to prioritize a mistake matching current time/form/source filters
  if (!tr.filter.mistakesOnly) {
    const entry = app.state.lessons[String(tr.lessonId)];
    if (entry && entry.mistakes.length > 0 && Math.random() < 0.3) {
      const mistakeSet = new Set(entry.mistakes);
      const matchingMistakes = pool.filter((it) => mistakeSet.has(it.key) && it.key !== tr.currentKey);
      if (matchingMistakes.length > 0) {
        chosen = matchingMistakes[Math.floor(Math.random() * matchingMistakes.length)];
      }
    }
  }

  if (!chosen) {
    const recentSet = new Set(tr.recentKeys.slice(-Math.min(12, Math.floor(pool.length / 2))));
    const candidates = pool.filter((it) => it.key !== tr.currentKey && !recentSet.has(it.key));
    const pickFrom = candidates.length > 0 ? candidates : pool.filter((it) => it.key !== tr.currentKey);
    const finalList = pickFrom.length > 0 ? pickFrom : pool;
    chosen = finalList[Math.floor(Math.random() * finalList.length)];
  }

  tr.currentKey = chosen.key;
  tr.currentItem = chosen;
  tr.recentKeys.push(chosen.key);
  if (tr.recentKeys.length > 30) tr.recentKeys.shift();

  const bank = buildTileBank(chosen.engRaw, getLessonWordBank(tr.lessonId));
  tr.tileBank = bank.tiles.map((text, idx) => ({ id: idx, text }));
  tr.defaultTileCount = bank.defaultTiles.length;
  tr.canonicalAnswer = bank.canonicalAnswer;
  tr.chosenTileIds = [];
  tr.usedTileIds = new Set();
  tr.kbValue = "";
  tr.kbHintText = "";
  tr.checked = false;
  tr.result = null;
}

function renderDiffHtml(diff) {
  return diff
    .map((op) => {
      if (op.type === "same") {
        return `<span class="diff-tok same">${esc(op.word)}</span>`;
      }
      if (op.type === "extra") {
        return `<span class="diff-tok extra" title="${esc(trStr("diff_extra"))}">${esc(op.word)}</span>`;
      }
      if (op.type === "missing") {
        return `<span class="diff-tok missing" title="${esc(trStr("diff_missing"))}">+ ${esc(op.word)}</span>`;
      }
      return `<span class="diff-tok replace" title="${esc(trStr("diff_replace"))}"><span class="bad">${esc(op.word)}</span> → <span class="good">${esc(op.expected)}</span></span>`;
    })
    .join("");
}

function renderTrainerView() {
  const tr = app.trainer;
  const lesson = getLessonMeta(tr.lessonId);
  if (!lesson) {
    navigate("#/lessons");
    return;
  }
  const st = computeLessonStats(app.state, lesson.id);
  const lang = getLang();
  const scorePillCls = !st.started ? "" : st.mastered ? " mastered" : " progress";
  const hasFilterActive = tr.filter.mistakesOnly || tr.filter.time !== "all" || tr.filter.form !== "all";
  const modeToggleIcon = tr.mode === "tiles" ? ICONS.keyboard : ICONS.tiles;
  const modeToggleLabel = tr.mode === "tiles" ? trStr("mode_to_kb") : trStr("mode_to_tiles");

  const headerHtml = `
    <header class="top-chrome">
      <div class="appbar appbar--trainer">
        <div class="appbar-left">
          <button class="icon-btn" data-nav="#/lessons" aria-label="${esc(trStr("back_to_lessons"))}">${ICONS.back}</button>
          <div class="appbar-title-group">
            <h1 class="appbar-title">${esc(getLocalizedLessonName(lesson))}</h1>
            <span class="appbar-subtitle">${esc(getLocalizedLessonTitle(lesson))}</span>
          </div>
        </div>
        <div class="appbar-actions">
          <div class="appbar-score-pill${scorePillCls}" title="${esc(trStr("score_pill_title", { acc: st.accuracy }))}">${st.scoreText}</div>
          <button class="icon-btn" data-action="toggle-trainer-filters" aria-label="${esc(trStr("filters_aria"))}">
            ${ICONS.filter}
            ${hasFilterActive ? '<span class="dot-badge"></span>' : ""}
          </button>
          <button class="icon-btn" data-action="open-current-hint" aria-label="${esc(trStr("hint_aria"))}">${ICONS.help}</button>
          <button class="icon-btn" data-action="toggle-trainer-mode" aria-label="${esc(modeToggleLabel)}" title="${esc(modeToggleLabel)}">${modeToggleIcon}</button>
        </div>
      </div>
    </header>
  `;

  // Filters drawer (includes quick source toggle when custom packs exist!)
  const times = getLessonAvailableTimes(lesson.id);
  const forms = getLessonAvailableForms(lesson.id);
  const exPacks = getLessonExercisePacks(app.state, lesson.id);
  const activeExSources = getLessonActiveSources(app.state, lesson.id).exercises;
  const activeSourcesRowHtml =
    exPacks.length > 0
      ? `<div class="filter-group">
          <span class="filter-label">${esc(trStr("filter_sources"))}</span>
          <button class="filter-chip${activeExSources.builtin ? " active" : ""}" data-action="tr-toggle-source" data-source-id="builtin">${esc(trStr("filter_builtin"))}</button>
          ${exPacks
            .map(
              (p) =>
                `<button class="filter-chip${activeExSources.pack_ids.includes(p.id) ? " active" : ""}" data-action="tr-toggle-source" data-source-id="${esc(p.id)}">${esc(p.name)} (${p.items.length})</button>`
            )
            .join("")}
          <button class="filter-chip" data-action="sheet-sources" data-lesson-id="${esc(lesson.id)}">⚙</button>
        </div>`
      : "";

  const filterPanelHtml = tr.filtersOpen
    ? `
      <div class="filter-panel">
        ${activeSourcesRowHtml}
        <div class="filter-group">
          <span class="filter-label">${esc(trStr("filter_mode"))}</span>
          <button class="filter-chip${!tr.filter.mistakesOnly ? " active" : ""}" data-action="set-tr-filter" data-kind="mistakesOnly" data-val="false">${esc(trStr("filter_all_phrases"))}</button>
          <button class="filter-chip${tr.filter.mistakesOnly ? " active" : ""}" data-action="set-tr-filter" data-kind="mistakesOnly" data-val="true">${esc(trStr("filter_mistakes", { n: st.mistakeCount }))}</button>
        </div>
        ${
          times.length > 0
            ? `<div class="filter-group">
                <span class="filter-label">${esc(trStr("filter_time"))}</span>
                <button class="filter-chip${tr.filter.time === "all" ? " active" : ""}" data-action="set-tr-filter" data-kind="time" data-val="all">${esc(trStr("filter_all"))}</button>
                ${times
                  .map(
                    (tm) =>
                      `<button class="filter-chip${tr.filter.time === tm ? " active" : ""}" data-action="set-tr-filter" data-kind="time" data-val="${tm}">${esc(formatTimeLabel(tm, lang))}</button>`
                  )
                  .join("")}
              </div>`
            : ""
        }
        ${
          forms.length > 0
            ? `<div class="filter-group">
                <span class="filter-label">${esc(trStr("filter_form"))}</span>
                <button class="filter-chip${tr.filter.form === "all" ? " active" : ""}" data-action="set-tr-filter" data-kind="form" data-val="all">${esc(trStr("filter_all"))}</button>
                ${forms
                  .map(
                    (fm) =>
                      `<button class="filter-chip${tr.filter.form === fm ? " active" : ""}" data-action="set-tr-filter" data-kind="form" data-val="${fm}">${esc(formatFormLabel(fm, lang))}</button>`
                  )
                  .join("")}
              </div>`
            : ""
        }
      </div>
    `
    : "";

  const currentItem = tr.currentItem;
  if (!currentItem) {
    $app.innerHTML = `
      ${headerHtml}
      <main class="main-container">
        <div class="trainer-wrap">
          ${filterPanelHtml}
          <div class="card empty-state">
            <div style="font-size:18px; font-weight:600; color:var(--color-text);">
              ${esc(tr.filter.mistakesOnly ? trStr("empty_mistakes_done") : trStr("empty_no_exercises"))}
            </div>
            <div class="text-sm">${esc(trStr("empty_reset_hint"))}</div>
            <div class="flex-row" style="justify-content:center;">
              <button class="btn btn--primary" data-action="reset-tr-filters">${esc(trStr("btn_show_all_ex"))}</button>
              <button class="btn btn--outline" data-action="sheet-sources" data-lesson-id="${esc(lesson.id)}">${esc(trStr("btn_lesson_packs"))}</button>
            </div>
          </div>
        </div>
      </main>
    `;
    return;
  }

  const { engRaw, rus, meta = {}, source, sourceName } = currentItem;
  const entry = app.state.lessons[String(lesson.id)];
  const isMistake = entry && entry.mistakes.includes(currentItem.key);
  const showTags = app.state.settings.show_grammar_tags;

  const tagsHtml = `
    <div class="grammar-tags">
      ${source !== "builtin" ? `<span class="source-tag source-tag--custom">${esc(sourceName)}</span>` : ""}
      ${showTags && meta.t ? `<span class="gtag">${esc(formatTimeLabel(meta.t, lang))}</span>` : ""}
      ${showTags && meta.f ? `<span class="gtag">${esc(formatFormLabel(meta.f, lang))}</span>` : ""}
      ${isMistake ? `<span class="gtag gtag--mistake">${esc(trStr("tag_mistake_work"))}</span>` : ""}
    </div>
  `;

  const inputAreaHtml = renderExerciseInputArea({
    mode: tr.mode,
    tileBank: tr.tileBank,
    chosenTileIds: tr.chosenTileIds,
    usedTileIds: tr.usedTileIds,
    kbValue: tr.kbValue,
    kbHintText: tr.kbHintText,
    checked: tr.checked,
    result: tr.result,
    actionScope: "tr",
  });

  const resultHtml = tr.checked && tr.result
    ? renderResultPanel({
        result: tr.result,
        engRaw,
        nextAction: "tr-next",
        hintAction: "open-current-hint",
        isLast: false,
      })
    : "";

  $app.innerHTML = `
    ${headerHtml}
    <main class="main-container">
      <div class="trainer-wrap">
        ${filterPanelHtml}
        <div class="prompt-card">
          <div class="prompt-meta">
            ${tagsHtml}
            ${st.started ? `<span class="text-sm muted">${st.accuracy}%</span>` : ""}
          </div>
          <div class="prompt-rus">${esc(rus)}</div>
        </div>
        ${inputAreaHtml}
        ${resultHtml}
      </div>
    </main>
  `;

  if (tr.mode === "keyboard" && !tr.checked) {
    const inp = document.getElementById("kb-answer-input");
    if (inp) inp.focus();
  }
}

function renderExerciseInputArea({
  mode,
  tileBank,
  chosenTileIds,
  usedTileIds,
  kbValue,
  kbHintText,
  checked,
  result,
  actionScope,
}) {
  if (mode === "tiles") {
    const slotCls = checked ? (result?.ok ? "correct" : "wrong") : chosenTileIds.length > 0 ? "has-tiles" : "";
    const chosenHtml =
      chosenTileIds.length > 0
        ? chosenTileIds
            .map((tid) => {
              const t = tileBank.find((x) => x.id === tid);
              return `<button class="tile tile--chosen" data-action="${actionScope}-remove-tile" data-tile-id="${tid}" ${checked ? "disabled" : ""}>${esc(t.text)}</button>`;
            })
            .join("")
        : `<span class="answer-placeholder">${esc(trStr("tiles_placeholder"))}</span>`;

    const bankHtml = tileBank
      .map(
        (tl) =>
          `<button class="tile${usedTileIds.has(tl.id) ? " used" : ""}" data-action="${actionScope}-add-tile" data-tile-id="${tl.id}" ${checked || usedTileIds.has(tl.id) ? "disabled" : ""}>${esc(tl.text)}</button>`
      )
      .join("");

    const actionsHtml = !checked
      ? `
        <div class="trainer-actions">
          <button class="btn btn--outline" data-action="${actionScope}-undo" ${chosenTileIds.length === 0 ? "disabled" : ""}>${esc(trStr("btn_undo_tile"))}</button>
          <button class="btn btn--secondary" data-action="open-current-hint">${esc(trStr("btn_hint"))}</button>
          <button class="btn btn--primary" data-action="${actionScope}-check" ${chosenTileIds.length === 0 ? "disabled" : ""}>${esc(trStr("btn_check"))}</button>
        </div>
      `
      : "";

    return `
      <div class="answer-slot ${slotCls}">${chosenHtml}</div>
      <div class="tile-bank">${bankHtml}</div>
      ${actionsHtml}
    `;
  }

  // Keyboard mode
  const inpCls = checked ? (result?.ok ? "correct" : "wrong") : "";
  const actionsHtml = !checked
    ? `
      <div class="trainer-actions">
        <button class="btn btn--outline" data-action="${actionScope}-first-letter">${esc(trStr("btn_first_letter"))}</button>
        <button class="btn btn--secondary" data-action="open-current-hint">${esc(trStr("btn_hint"))}</button>
        <button class="btn btn--primary" data-action="${actionScope}-check">${esc(trStr("btn_check"))}</button>
      </div>
    `
    : "";

  return `
    <div class="kb-wrap">
      <input
        type="text"
        id="kb-answer-input"
        class="kb-input ${inpCls}"
        value="${esc(kbValue)}"
        placeholder="${esc(trStr("kb_placeholder"))}"
        autocomplete="off"
        autocorrect="off"
        autocapitalize="off"
        spellcheck="false"
        ${checked ? "disabled" : ""}
        data-scope="${actionScope}"
      />
      ${kbHintText ? `<div class="kb-hint-line">${esc(kbHintText)}</div>` : ""}
    </div>
    ${actionsHtml}
  `;
}

function renderResultPanel({ result, engRaw, nextAction, hintAction, isLast }) {
  const ok = result.ok;
  const primaryAns = ok ? result.matchedCanonical : result.bestCanonical;
  const alts = (result.allCanonicals || []).filter(
    (c) => c.toLowerCase() !== primaryAns.toLowerCase()
  );
  const ttsBtn =
    app.state.settings.tts_enabled && isTtsAvailable()
      ? `<button class="icon-btn ${ok ? "icon-btn--primary" : "icon-btn--dark"}" data-action="speak-text" data-text="${esc(primaryAns)}" aria-label="${esc(trStr("speak_aria"))}">${ICONS.speaker}</button>`
      : "";

  return `
    <div class="result-panel ${ok ? "correct" : "wrong"}">
      <div class="result-header">
        <div class="result-title">
          ${ok ? ICONS.check : ICONS.close}
          <span>${esc(ok ? trStr("result_correct") : trStr("result_wrong"))}</span>
        </div>
        ${ttsBtn}
      </div>
      ${
        !ok && result.diff?.length > 0
          ? `<div class="diff-line">${renderDiffHtml(result.diff)}</div>`
          : ""
      }
      <div class="result-answer">${esc(primaryAns)}</div>
      ${
        alts.length > 0
          ? `<div class="result-alts">${esc(trStr("result_also_ok"))} ${alts.slice(0, 3).map(esc).join(" · ")}</div>`
          : ""
      }
      <div class="result-buttons">
        ${!ok && hintAction ? `<button class="btn btn--outline" data-action="${hintAction}">${esc(trStr("btn_hint"))}</button>` : ""}
        <button class="btn ${ok ? "btn--success" : "btn--primary"} btn--next" data-action="${nextAction}">
          ${esc(isLast ? trStr("result_show_summary") : trStr("result_next"))}
        </button>
      </div>
    </div>
  `;
}

function checkTrainerAnswer() {
  const tr = app.trainer;
  if (!tr || tr.checked || !tr.currentItem) return;

  const { key, engRaw, meta = {} } = tr.currentItem;
  const patterns = [engRaw, ...(meta.a || [])];
  const input =
    tr.mode === "tiles"
      ? tr.chosenTileIds.map((id) => tr.tileBank.find((tl) => tl.id === id)?.text || "")
      : tr.kbValue;

  if (tr.mode === "keyboard" && !String(input).trim()) {
    showToast(trStr("toast_enter_translation"));
    return;
  }

  const res = checkAnswer(input, patterns, {
    acceptContractions: app.state.settings.accept_contractions,
  });
  tr.checked = true;
  tr.result = res;

  recordAnswer(app.state, tr.lessonId, key, res.ok, {
    reviewMistakeMode: tr.filter.mistakesOnly,
  });
  persist();

  if (app.state.settings.tts_enabled && app.state.settings.tts_auto) {
    speak(res.ok ? res.matchedCanonical : res.bestCanonical, {
      lang: app.state.settings.tts_lang,
      rate: app.state.settings.tts_rate,
    });
  }

  renderTrainerView();

  if (res.ok && app.state.settings.auto_next) {
    app.autoNextTimer = setTimeout(() => {
      if (app.route.view === "trainer" && app.trainer?.checked) {
        pickNextTrainerExercise();
        renderTrainerView();
      }
    }, 1100);
  }
}

// ─── View 3: Exam Tab ───────────────────────────────────────────────────────

function renderExamView() {
  const ses = app.examSession;
  if (ses && !ses.finished) {
    renderExamRunner();
    return;
  }
  if (ses && ses.finished) {
    renderExamResults();
    return;
  }

  const cfg = app.examConfig;
  const selectedSet = new Set(cfg.lessonIds);
  const lang = getLang();
  const locale = lang === "uk" ? "uk-UA" : "ru-RU";

  const historyHtml =
    app.state.exam_history.length === 0
      ? `<div class="muted text-sm">${esc(trStr("exam_history_empty"))}</div>`
      : app.state.exam_history
          .slice(0, 10)
          .map((h) => {
            const dt = new Date(h.date);
            const dateStr = dt.toLocaleDateString(locale, { day: "2-digit", month: "2-digit", year: "numeric" });
            const modeLabel = h.mode === "tiles" ? trStr("exam_mode_tiles") : h.mode === "keyboard" ? trStr("exam_mode_kb") : trStr("exam_mode_mixed");
            const badgeCls = h.score >= 4.5 ? "mastered" : "progress";
            return `
              <div class="history-item">
                <div>
                  <div><strong>${h.correct} / ${h.total}</strong> · ${dateStr}</div>
                  <div class="text-sm muted">${esc(trStr("exam_history_meta", { n: h.lesson_ids.length, mode: modeLabel }))}</div>
                </div>
                <div class="score-badge ${badgeCls}" style="width:40px;height:40px;font-size:12.5px;">${Number(h.score).toFixed(1)}</div>
              </div>
            `;
          })
          .join("");

  $app.innerHTML = `
    ${renderMainChrome(trStr("exam_subtitle"))}
    <main class="main-container">
      <div class="section-pad">
        <div class="card">
          <div class="flex-between">
            <h2 class="card-title">${esc(trStr("exam_select_lessons"))}</h2>
            <span class="text-sm muted">${esc(trStr("exam_selected_count", { n: selectedSet.size }))}</span>
          </div>
          <div class="option-row">
            <button class="chip" data-action="exam-preset" data-preset="all">${esc(trStr("exam_preset_all", { n: getAllLessons().length }))}</button>
            <button class="chip" data-action="exam-preset" data-preset="4.53">1–16</button>
            <button class="chip" data-action="exam-preset" data-preset="3.23">17–20</button>
            <button class="chip" data-action="exam-preset" data-preset="IELTS">21–22</button>
            ${getCustomLessons(app.state).length > 0 ? `<button class="chip" data-action="exam-preset" data-preset="custom">${esc(trStr("exam_preset_custom", { n: getCustomLessons(app.state).length }))}</button>` : ""}
            <button class="chip" data-action="exam-preset" data-preset="weak">${esc(trStr("exam_preset_weak"))}</button>
          </div>
          <div class="exam-lesson-grid">
            ${getAllLessons()
              .map((l) => {
                const checked = selectedSet.has(l.id) || [...selectedSet].some((id) => String(id) === String(l.id));
                return `
                  <label class="exam-lesson-check${checked ? " checked" : ""}">
                    <input type="checkbox" data-action="exam-toggle-lesson" data-lesson-id="${esc(l.id)}" ${checked ? "checked" : ""} />
                    <span>${esc(getLocalizedLessonName(l))}${l.is_custom ? " ★" : ""}</span>
                  </label>
                `;
              })
              .join("")}
          </div>
        </div>

        <div class="card">
          <h2 class="card-title">${esc(trStr("exam_question_count"))}</h2>
          <div class="option-row">
            ${[
              { id: "10", label: "10" },
              { id: "20", label: "20" },
              { id: "30", label: "30" },
              { id: "per10", label: trStr("exam_per10") },
            ]
              .map(
                (o) =>
                  `<button class="chip${cfg.count === o.id ? " active" : ""}" data-action="exam-set-count" data-val="${o.id}">${esc(o.label)}</button>`
              )
              .join("")}
          </div>

          <h2 class="card-title mt-8">${esc(trStr("exam_answer_mode"))}</h2>
          <div class="option-row">
            ${[
              { id: "tiles", label: trStr("exam_mode_tiles") },
              { id: "keyboard", label: trStr("exam_mode_kb") },
              { id: "mixed", label: trStr("exam_mode_mixed") },
            ]
              .map(
                (o) =>
                  `<button class="chip${cfg.mode === o.id ? " active" : ""}" data-action="exam-set-mode" data-val="${o.id}">${esc(o.label)}</button>`
              )
              .join("")}
          </div>

          <button class="btn btn--primary btn--block mt-8" data-action="exam-start" ${selectedSet.size === 0 ? "disabled" : ""}>
            ${ICONS.play}
            <span>${esc(trStr("exam_start"))}</span>
          </button>
        </div>

        <div class="card">
          <h2 class="card-title">${esc(trStr("exam_history_title"))}</h2>
          ${historyHtml}
        </div>
      </div>
    </main>
  `;
}

function startExamSession() {
  const cfg = app.examConfig;
  if (cfg.lessonIds.length === 0) {
    showToast(trStr("exam_toast_pick_lesson"));
    return;
  }

  const questions = [];
  if (cfg.count === "per10") {
    for (const lid of cfg.lessonIds) {
      const items = getLessonExercisesWithMeta(lid);
      const picked = shuffle(items).slice(0, Math.min(10, items.length));
      for (const it of picked) questions.push({ lessonId: lid, ...it });
    }
  } else {
    const target = Number(cfg.count) || 20;
    const perLesson = Math.max(1, Math.ceil(target / cfg.lessonIds.length));
    const bucket = [];
    for (const lid of shuffle(cfg.lessonIds)) {
      const items = getLessonExercisesWithMeta(lid);
      const picked = shuffle(items).slice(0, Math.min(perLesson, items.length));
      for (const it of picked) bucket.push({ lessonId: lid, ...it });
    }
    questions.push(...shuffle(bucket).slice(0, target));
  }

  if (questions.length === 0) {
    showToast(trStr("exam_toast_no_active_ex"));
    return;
  }

  const shuffledQ = shuffle(questions);
  app.examSession = {
    lessonIds: cfg.lessonIds.slice(),
    modeConfig: cfg.mode,
    questions: shuffledQ.map((q) => ({
      ...q,
      mode: cfg.mode === "mixed" ? (Math.random() < 0.5 ? "tiles" : "keyboard") : cfg.mode,
    })),
    qIdx: 0,
    answers: [],
    tileBank: [],
    chosenTileIds: [],
    usedTileIds: new Set(),
    kbValue: "",
    kbHintText: "",
    checked: false,
    result: null,
    finished: false,
    summary: null,
  };
  prepareCurrentExamQuestion();
  renderExamView();
}

function prepareCurrentExamQuestion() {
  const ses = app.examSession;
  if (!ses || ses.qIdx >= ses.questions.length) return;
  const q = ses.questions[ses.qIdx];
  const bank = buildTileBank(q.engRaw, getLessonWordBank(q.lessonId));
  ses.tileBank = bank.tiles.map((text, id) => ({ id, text }));
  ses.chosenTileIds = [];
  ses.usedTileIds = new Set();
  ses.kbValue = "";
  ses.kbHintText = "";
  ses.checked = false;
  ses.result = null;
}

function renderExamRunner() {
  const ses = app.examSession;
  const total = ses.questions.length;
  const q = ses.questions[ses.qIdx];
  const lesson = getLessonMeta(q.lessonId);
  const { engRaw, rus } = q;
  const pct = Math.round(((ses.qIdx + (ses.checked ? 1 : 0)) / total) * 100);

  const headerHtml = `
    <header class="top-chrome">
      <div class="appbar appbar--trainer">
        <div class="appbar-left">
          <button class="icon-btn" data-action="exam-abort" aria-label="${esc(trStr("exam_abort_aria"))}">${ICONS.back}</button>
          <div class="appbar-title-group">
            <h1 class="appbar-title">${esc(trStr("exam_header_progress", { cur: ses.qIdx + 1, total }))}</h1>
            <span class="appbar-subtitle">${esc(getLocalizedLessonName(lesson))}</span>
          </div>
        </div>
        <div class="appbar-actions">
          <div class="appbar-score-pill">${esc(trStr("exam_correct_pill", { n: ses.answers.filter((a) => a.ok).length }))}</div>
        </div>
      </div>
    </header>
  `;

  const inputArea = renderExerciseInputArea({
    mode: q.mode,
    tileBank: ses.tileBank,
    chosenTileIds: ses.chosenTileIds,
    usedTileIds: ses.usedTileIds,
    kbValue: ses.kbValue,
    kbHintText: ses.kbHintText,
    checked: ses.checked,
    result: ses.result,
    actionScope: "ex",
  });

  const resultHtml =
    ses.checked && ses.result
      ? renderResultPanel({
          result: ses.result,
          engRaw,
          nextAction: "ex-next",
          hintAction: null,
          isLast: ses.qIdx >= total - 1,
        })
      : "";

  $app.innerHTML = `
    ${headerHtml}
    <main class="main-container">
      <div class="trainer-wrap">
        <div class="exam-progress-bar"><div class="exam-progress-fill" style="width:${pct}%;"></div></div>
        <div class="prompt-card">
          <div class="prompt-meta">
            <div class="grammar-tags">
              <span class="gtag gtag--lesson">${esc(getLocalizedLessonName(lesson))}</span>
              ${q.source !== "builtin" ? `<span class="source-tag source-tag--custom">${esc(q.sourceName)}</span>` : ""}
              ${q.mode === "keyboard" ? `<span class="gtag">${esc(trStr("tag_keyboard"))}</span>` : `<span class="gtag">${esc(trStr("tag_tiles"))}</span>`}
            </div>
          </div>
          <div class="prompt-rus">${esc(rus)}</div>
        </div>
        ${inputArea}
        ${resultHtml}
      </div>
    </main>
  `;

  if (q.mode === "keyboard" && !ses.checked) {
    const inp = document.getElementById("kb-answer-input");
    if (inp) inp.focus();
  }
}

function checkExamAnswer() {
  const ses = app.examSession;
  if (!ses || ses.checked) return;
  const q = ses.questions[ses.qIdx];
  const { engRaw, rus, meta = {}, key } = q;
  const patterns = [engRaw, ...(meta.a || [])];
  const input =
    q.mode === "tiles"
      ? ses.chosenTileIds.map((id) => ses.tileBank.find((tl) => tl.id === id)?.text || "")
      : ses.kbValue;

  if (q.mode === "keyboard" && !String(input).trim()) {
    showToast(trStr("toast_enter_translation"));
    return;
  }

  const res = checkAnswer(input, patterns, {
    acceptContractions: app.state.settings.accept_contractions,
  });
  ses.checked = true;
  ses.result = res;
  ses.answers.push({
    lessonId: q.lessonId,
    key,
    rus,
    ok: res.ok,
    expected: res.ok ? res.matchedCanonical : res.bestCanonical,
    given: Array.isArray(input) ? input.join(" ") : input,
  });

  // Also feed exam answers into lesson stats/mistakes using stable key
  recordAnswer(app.state, q.lessonId, key, res.ok);
  persist();

  if (app.state.settings.tts_enabled && app.state.settings.tts_auto) {
    speak(res.ok ? res.matchedCanonical : res.bestCanonical, {
      lang: app.state.settings.tts_lang,
      rate: app.state.settings.tts_rate,
    });
  }

  renderExamRunner();
}

function finishExam() {
  const ses = app.examSession;
  const total = ses.answers.length;
  const correct = ses.answers.filter((a) => a.ok).length;
  const score = total > 0 ? Math.round((correct / total) * 5 * 100) / 100 : 0;
  const perLesson = {};
  for (const a of ses.answers) {
    if (!perLesson[a.lessonId]) perLesson[a.lessonId] = { total: 0, correct: 0 };
    perLesson[a.lessonId].total += 1;
    if (a.ok) perLesson[a.lessonId].correct += 1;
  }
  const summary = recordExamResult(app.state, {
    lesson_ids: ses.lessonIds,
    mode: ses.modeConfig,
    total,
    correct,
    score,
    per_lesson: perLesson,
  });
  persist();
  ses.finished = true;
  ses.summary = summary;
  renderExamResults();
}

function renderExamResults() {
  const ses = app.examSession;
  const sum = ses.summary;
  const acc = sum.total > 0 ? Math.round((sum.correct / sum.total) * 100) : 0;
  const circleBg = sum.score >= 4.5 ? "var(--badge-mastered)" : sum.score >= 3 ? "var(--badge-progress)" : "var(--color-error)";
  const mistakes = ses.answers.filter((a) => !a.ok);

  $app.innerHTML = `
    ${renderMainChrome(trStr("exam_results_subtitle"))}
    <main class="main-container">
      <div class="section-pad">
        <div class="card">
          <div class="exam-score-hero">
            <div class="exam-score-circle" style="background:${circleBg};">${sum.score.toFixed(1)}</div>
            <div style="font-size:19px;font-weight:700;">${esc(trStr("exam_results_summary", { correct: sum.correct, total: sum.total, acc }))}</div>
            <div class="text-sm muted">${esc(sum.score >= 4.5 ? trStr("exam_msg_great") : sum.score >= 3 ? trStr("exam_msg_good") : trStr("exam_msg_more"))}</div>
          </div>
          <table class="exam-table">
            <thead><tr><th>${esc(trStr("exam_th_lesson"))}</th><th>${esc(trStr("exam_th_correct"))}</th><th>${esc(trStr("exam_th_acc"))}</th></tr></thead>
            <tbody>
              ${Object.entries(sum.per_lesson)
                .map(([lid, v]) => {
                  const l = getLessonMeta(lid);
                  const p = Math.round((v.correct / v.total) * 100);
                  return `<tr><td><a href="#/lesson/${esc(lid)}">${esc(l ? getLocalizedLessonName(l) : `Урок ${lid}`)}</a></td><td>${v.correct} / ${v.total}</td><td>${p}%</td></tr>`;
                })
                .join("")}
            </tbody>
          </table>
          <div class="flex-row mt-8">
            <button class="btn btn--primary" style="flex:1;" data-action="exam-reset">${esc(trStr("exam_new_btn"))}</button>
            <button class="btn btn--outline" data-nav="#/lessons">${esc(trStr("exam_to_lessons_btn"))}</button>
          </div>
        </div>
        ${
          mistakes.length > 0
            ? `<div class="card">
                <h2 class="card-title">${esc(trStr("exam_mistakes_title", { n: mistakes.length }))}</h2>
                ${mistakes
                  .map(
                    (m) => `
                    <div class="history-item" style="flex-direction:column; align-items:flex-start; gap:3px;">
                      <div class="text-sm muted">${esc(getLocalizedLessonName(getLessonMeta(m.lessonId)) || `Урок ${m.lessonId}`)} · ${esc(m.rus)}</div>
                      <div class="text-sm" style="color:var(--color-error); text-decoration:line-through;">${esc(m.given || "—")}</div>
                      <div class="text-sm" style="color:var(--color-success); font-weight:600;">${esc(m.expected)}</div>
                    </div>`
                  )
                  .join("")}
              </div>`
            : ""
        }
      </div>
    </main>
  `;
}

// ─── View 4: Vocabulary Tab (SRS Flashcards + Search) ───────────────────────

function buildAllVocabFlat() {
  const flat = [];
  // 1. Standalone custom flashcard decks
  for (const pack of getLessonVocabPacks(app.state, STANDALONE_PACK_KEY)) {
    for (const w of pack.words) {
      flat.push({
        lessonId: null,
        ownerKey: STANDALONE_PACK_KEY,
        lessonName: pack.name,
        group: w.group ? `${pack.name} · ${w.group}` : pack.name,
        e: w.e,
        r: w.r,
        srsKey: makeVocabKey(STANDALONE_PACK_KEY, w.e, pack.id),
        packId: pack.id,
        packName: pack.name,
      });
    }
  }
  // 2. Lesson built-in + enabled lesson custom packs (including custom lessons)
  for (const lesson of getAllLessons()) {
    const active = getLessonActiveSources(app.state, lesson.id).vocab;
    const locName = getLocalizedLessonName(lesson);
    if (active.builtin) {
      for (const sub of getLocalizedLessonVocab(lesson)) {
        for (const g of sub.groups || []) {
          for (const w of g.words || []) {
            flat.push({
              lessonId: lesson.id,
              ownerKey: String(lesson.id),
              lessonName: locName,
              group: g.name,
              e: w.e,
              r: w.r,
              srsKey: makeVocabKey(lesson.id, w.e),
              packId: null,
              packName: null,
            });
          }
        }
      }
    }
    const enabledSet = new Set(active.pack_ids);
    for (const pack of getLessonVocabPacks(app.state, lesson.id)) {
      if (!enabledSet.has(pack.id)) continue;
      for (const w of pack.words) {
        flat.push({
          lessonId: lesson.id,
          ownerKey: String(lesson.id),
          lessonName: locName,
          group: w.group ? `${pack.name} · ${w.group}` : pack.name,
          e: w.e,
          r: w.r,
          srsKey: makeVocabKey(lesson.id, w.e, pack.id),
          packId: pack.id,
          packName: pack.name,
        });
      }
    }
  }
  return flat;
}

/**
 * Filter vocab entries by selector value ("due", "all", "custom_all", "pack:<id>", or lessonId "1".."22").
 * When selecting a specific `pack:<id>`, pulls directly from the pack even if disabled in its lesson.
 */
function getVocabItemsForFilter(filterVal) {
  if (filterVal === "due") {
    const now = Date.now();
    return app.allVocabFlat.filter((w) => {
      const rec = app.state.vocab_srs[w.srsKey];
      return !rec || rec.next_review <= now;
    });
  }
  if (filterVal === "all") {
    return app.allVocabFlat.slice();
  }
  if (filterVal === "custom_all") {
    const out = [];
    for (const { ownerKey, isStandalone, lessonId, pack } of getAllVocabPacks(app.state)) {
      const les = lessonId ? getLessonMeta(lessonId) : null;
      for (const w of pack.words) {
        out.push({
          lessonId,
          ownerKey,
          lessonName: isStandalone ? pack.name : les ? getLocalizedLessonName(les) : `Урок ${lessonId}`,
          group: w.group ? `${pack.name} · ${w.group}` : pack.name,
          e: w.e,
          r: w.r,
          srsKey: makeVocabKey(ownerKey, w.e, pack.id),
          packId: pack.id,
          packName: pack.name,
        });
      }
    }
    return out;
  }
  if (typeof filterVal === "string" && filterVal.startsWith("pack:")) {
    const packId = filterVal.slice(5);
    const found = findVocabPackById(app.state, packId);
    if (!found) return [];
    const { ownerKey, isStandalone, lessonId, pack } = found;
    const les = lessonId ? getLessonMeta(lessonId) : null;
    return pack.words.map((w) => ({
      lessonId,
      ownerKey,
      lessonName: isStandalone ? pack.name : les ? getLocalizedLessonName(les) : `Урок ${lessonId}`,
      group: w.group ? `${pack.name} · ${w.group}` : pack.name,
      e: w.e,
      r: w.r,
      srsKey: makeVocabKey(ownerKey, w.e, pack.id),
      packId: pack.id,
      packName: pack.name,
    }));
  }
  return app.allVocabFlat.filter((w) => String(w.lessonId) === String(filterVal));
}

function getSrsCounts(lessonFilter) {
  const counts = [0, 0, 0, 0];
  const src =
    lessonFilter === "due" || lessonFilter === "all"
      ? app.allVocabFlat
      : getVocabItemsForFilter(lessonFilter);
  for (const w of src) {
    const rec = app.state.vocab_srs[w.srsKey];
    const box = rec ? rec.box : 0;
    counts[box] += 1;
  }
  return counts;
}

function rebuildVocabDeck() {
  app.allVocabFlat = buildAllVocabFlat();
  // If user had a deleted custom pack selected, fall back safely
  if (
    typeof app.vocab.lessonFilter === "string" &&
    app.vocab.lessonFilter.startsWith("pack:") &&
    !findVocabPackById(app.state, app.vocab.lessonFilter.slice(5))
  ) {
    app.vocab.lessonFilter = "due";
  }
  app.vocab.deck = shuffle(getVocabItemsForFilter(app.vocab.lessonFilter));
  app.vocab.deckIdx = 0;
  app.vocab.flipped = false;
}

function buildVocabFilterOptionsHtml(selectedVal, allPacks, includeDue) {
  const customTotalWords = allPacks.reduce((acc, x) => acc + x.pack.words.length, 0);
  const generalOpts = [
    ...(includeDue ? [`<option value="due"${selectedVal === "due" ? " selected" : ""}>${esc(trStr("vocab_opt_due"))}</option>`] : []),
    `<option value="all"${selectedVal === "all" ? " selected" : ""}>${esc(trStr("vocab_opt_all", { n: app.allVocabFlat.length }))}</option>`,
    ...(allPacks.length > 0
      ? [`<option value="custom_all"${selectedVal === "custom_all" ? " selected" : ""}>${esc(trStr("vocab_opt_custom_all", { n: customTotalWords }))}</option>`]
      : []),
  ].join("");

  const customOpts =
    allPacks.length > 0
      ? `<optgroup label="${esc(trStr("vocab_opt_my_decks"))}">
          ${allPacks
            .map(({ isStandalone, lessonId, pack }) => {
              const val = `pack:${pack.id}`;
              const suffix = isStandalone ? "" : ` · ${trStr("vocab_lesson_short", { id: lessonId })}`;
              return `<option value="${esc(val)}"${selectedVal === val ? " selected" : ""}>★ ${esc(pack.name)} (${pack.words.length})${esc(suffix)}</option>`;
            })
            .join("")}
        </optgroup>`
      : "";

  const lessonOpts = `<optgroup label="${esc(trStr("vocab_opt_lessons"))}">
    ${getAllLessons()
      .map(
        (l) =>
          `<option value="${esc(l.id)}"${String(selectedVal) === String(l.id) ? " selected" : ""}>${esc(getLocalizedLessonName(l))}${l.is_custom ? " ★" : ""} (${getLessonActiveWordCount(l.id)})</option>`
      )
      .join("")}
  </optgroup>`;

  return `<optgroup label="${esc(trStr("vocab_opt_general"))}">${generalOpts}</optgroup>${customOpts}${lessonOpts}`;
}

function renderVocabView() {
  app.allVocabFlat = buildAllVocabFlat();
  const v = app.vocab;
  const allPacks = getAllVocabPacks(app.state);

  const segmented = `
    <div class="segmented">
      <button class="${v.subtab === "cards" ? "active" : ""}" data-action="vocab-subtab" data-tab="cards">${esc(trStr("vocab_tab_cards"))}</button>
      <button class="${v.subtab === "search" ? "active" : ""}" data-action="vocab-subtab" data-tab="search">${esc(trStr("vocab_tab_search", { n: app.allVocabFlat.length }))}</button>
    </div>
  `;

  let bodyHtml = "";
  if (v.subtab === "cards") {
    const counts = getSrsCounts(v.lessonFilter);
    const card = v.deck[v.deckIdx];
    const lessonOptions = buildVocabFilterOptionsHtml(v.lessonFilter, allPacks, true);
    const selectedCustomPack =
      typeof v.lessonFilter === "string" && v.lessonFilter.startsWith("pack:")
        ? findVocabPackById(app.state, v.lessonFilter.slice(5))
        : null;

    const attachedLes = selectedCustomPack && !selectedCustomPack.isStandalone ? getLessonMeta(selectedCustomPack.lessonId) : null;
    const customPackToolbar = selectedCustomPack
      ? `
        <div class="card" style="padding:10px 12px; gap:8px;">
          <div class="flex-between">
            <div style="min-width:0;">
              <div style="font-weight:600;font-size:14px;">★ ${esc(selectedCustomPack.pack.name)}</div>
              <div class="text-sm muted">${esc(selectedCustomPack.isStandalone ? trStr("vocab_standalone_label") : trStr("vocab_attached_info", { name: attachedLes ? getLocalizedLessonName(attachedLes) : `Урок ${selectedCustomPack.lessonId}` }))} · ${esc(trStr("vocab_words_count", { n: selectedCustomPack.pack.words.length }))}</div>
            </div>
          </div>
          <div class="flex-row" style="gap:6px;">
            <button class="btn btn--secondary btn--sm" data-action="vocab-edit-pack" data-owner-key="${esc(selectedCustomPack.ownerKey)}" data-pack-id="${esc(selectedCustomPack.pack.id)}">${ICONS.edit}<span>${esc(trStr("vocab_edit_cards_btn"))}</span></button>
            <button class="btn btn--outline btn--sm" data-action="vocab-export-pack" data-owner-key="${esc(selectedCustomPack.ownerKey)}" data-pack-id="${esc(selectedCustomPack.pack.id)}" data-fmt="csv">${ICONS.download}<span>${esc(trStr("export_csv"))}</span></button>
            <button class="btn btn--outline btn--sm" data-action="vocab-export-pack" data-owner-key="${esc(selectedCustomPack.ownerKey)}" data-pack-id="${esc(selectedCustomPack.pack.id)}" data-fmt="json">${ICONS.download}<span>${esc(trStr("export_json"))}</span></button>
            <button class="btn btn--danger btn--sm" data-action="vocab-delete-pack" data-owner-key="${esc(selectedCustomPack.ownerKey)}" data-pack-id="${esc(selectedCustomPack.pack.id)}">${ICONS.trash}</button>
          </div>
        </div>
      `
      : "";

    const cardHtml = card
      ? `
        <div class="flex-between text-sm muted">
          <span>${esc(trStr("vocab_card_counter", { cur: v.deckIdx + 1, total: v.deck.length }))}</span>
          <span>${esc(card.lessonName)}</span>
        </div>
        <div class="flashcard-scene">
          <div class="flashcard${v.flipped ? " flipped" : ""}" data-action="vocab-flip" role="button" tabindex="0" aria-label="${esc(trStr("vocab_flip_aria"))}">
            <div class="flashcard-face flashcard-front">
              <div class="flashcard-group">${esc(card.group || card.lessonName)}</div>
              <div class="flashcard-word">${esc(card.e)}</div>
              ${
                app.state.settings.tts_enabled && isTtsAvailable()
                  ? `<button class="icon-btn icon-btn--primary" data-action="speak-text" data-text="${esc(card.e)}" aria-label="${esc(trStr("speak_aria"))}">${ICONS.speaker}</button>`
                  : ""
              }
              <div class="flashcard-hint">${esc(trStr("vocab_flip_hint"))}</div>
            </div>
            <div class="flashcard-face flashcard-back">
              <div class="flashcard-group">${esc(card.e)}</div>
              <div class="flashcard-word" style="font-size:24px;">${esc(card.r)}</div>
              <div class="flashcard-hint">${esc(trStr("vocab_rate_hint"))}</div>
            </div>
          </div>
        </div>
        <div class="flashcard-actions">
          <button class="btn btn--danger" data-action="vocab-rate" data-known="false">${esc(trStr("vocab_btn_repeat"))}</button>
          <button class="btn btn--success" data-action="vocab-rate" data-known="true">${esc(trStr("vocab_btn_know"))}</button>
        </div>
      `
      : `
        <div class="card empty-state">
          <div style="font-size:17px;font-weight:600;color:var(--color-text);">${esc(selectedCustomPack && selectedCustomPack.pack.words.length === 0 ? trStr("vocab_empty_pack_title") : trStr("vocab_done_title"))}</div>
          <div class="text-sm">${esc(selectedCustomPack && selectedCustomPack.pack.words.length === 0 ? trStr("vocab_empty_pack_desc") : trStr("vocab_done_desc"))}</div>
          <div class="flex-row" style="justify-content:center;">
            ${
              selectedCustomPack && selectedCustomPack.pack.words.length === 0
                ? `<button class="btn btn--primary" data-action="vocab-edit-pack" data-owner-key="${esc(selectedCustomPack.ownerKey)}" data-pack-id="${esc(selectedCustomPack.pack.id)}">${ICONS.plus}<span>${esc(trStr("vocab_add_cards_btn"))}</span></button>`
                : `<button class="btn btn--primary" data-action="vocab-reshuffle">${esc(trStr("vocab_reshuffle_btn"))}</button>`
            }
          </div>
        </div>
      `;

    bodyHtml = `
      <div class="flex-row" style="flex-wrap:nowrap; align-items:stretch;">
        <select class="select-control" id="vocab-lesson-select" aria-label="${esc(trStr("vocab_select_aria"))}" style="flex:1;min-width:0;">${lessonOptions}</select>
        <button class="btn btn--primary" data-action="vocab-new-pack" title="${esc(trStr("vocab_new_pack_title"))}" style="padding:0 12px;">
          ${ICONS.plus}
          <span>${esc(trStr("vocab_new_pack"))}</span>
        </button>
      </div>
      ${customPackToolbar}
      <div class="srs-counters">
        <div class="srs-box"><div class="srs-box-num">${counts[0]}</div><div class="srs-box-label">${esc(trStr("srs_box_0"))}</div></div>
        <div class="srs-box"><div class="srs-box-num">${counts[1]}</div><div class="srs-box-label">${esc(trStr("srs_box_1"))}</div></div>
        <div class="srs-box"><div class="srs-box-num">${counts[2]}</div><div class="srs-box-label">${esc(trStr("srs_box_2"))}</div></div>
        <div class="srs-box"><div class="srs-box-num">${counts[3]}</div><div class="srs-box-label">${esc(trStr("srs_box_3"))}</div></div>
      </div>
      ${cardHtml}
    `;
  } else {
    const q = v.searchQuery.trim().toLowerCase();
    const lf = v.searchLesson;
    const baseList = getVocabItemsForFilter(lf);
    const matches = baseList.filter((w) => {
      if (!q) return true;
      return w.e.toLowerCase().includes(q) || w.r.toLowerCase().includes(q);
    });
    const shown = matches.slice(0, 120);

    bodyHtml = `
      <div class="flex-row" style="flex-wrap:nowrap;">
        <input type="search" id="vocab-search-input" class="search-input" value="${esc(v.searchQuery)}" placeholder="${esc(trStr("vocab_search_placeholder"))}" />
      </div>
      <div class="flex-row" style="flex-wrap:nowrap; align-items:stretch;">
        <select class="select-control" id="vocab-search-lesson" aria-label="${esc(trStr("vocab_search_filter_aria"))}" style="flex:1;min-width:0;">
          ${buildVocabFilterOptionsHtml(lf, allPacks, false)}
        </select>
        <button class="btn btn--primary" data-action="vocab-new-pack" title="${esc(trStr("vocab_new_pack_title"))}" style="padding:0 12px;">
          ${ICONS.plus}
          <span>${esc(trStr("vocab_new_pack"))}</span>
        </button>
      </div>
      <div class="text-sm muted">${esc(trStr("vocab_found_count", { n: matches.length }))}${matches.length > 120 ? esc(trStr("vocab_found_limit")) : ""}</div>
      <div class="vocab-result-list" id="vocab-search-results">
        ${
          shown.length === 0
            ? `<div class="empty-state text-sm">${esc(trStr("vocab_search_empty"))}</div>`
            : shown
                .map(
                  (w) => `
                  <div class="vocab-row">
                    <div style="min-width:0;flex:1;">
                      <div class="vocab-row-eng">${esc(w.e)}</div>
                      <div class="vocab-row-rus">${esc(w.r)}</div>
                    </div>
                    <span class="vocab-row-tag${w.packId ? " source-tag--custom" : ""}">${w.lessonId ? (String(w.lessonId).startsWith("u_") ? esc(w.lessonName) : esc(trStr("vocab_lesson_short", { id: w.lessonId }))) : esc(w.packName || trStr("vocab_custom_short"))}</span>
                    ${
                      app.state.settings.tts_enabled && isTtsAvailable()
                        ? `<button class="icon-btn icon-btn--primary" data-action="speak-text" data-text="${esc(w.e)}" aria-label="${esc(trStr("speak_aria"))}">${ICONS.speaker}</button>`
                        : ""
                    }
                  </div>`
                )
                .join("")
        }
      </div>
    `;
  }

  $app.innerHTML = `
    ${renderMainChrome(trStr("vocab_subtitle"))}
    <main class="main-container">
      <div class="section-pad">
        ${segmented}
        ${bodyHtml}
      </div>
    </main>
  `;
}

// ─── View 5: Reference Accordion (12 Sections) ──────────────────────────────

function renderRefSectionBody(id) {
  const ref = getLocalizedReference();
  const lang = getLang();
  switch (id) {
    case "verb":
      return `<div class="axidep-html">${renderHintHtml(getLocalizedHtmlDoc("help_verb"), { v: "study" }, ref, "", { lang })}</div>`;
    case "tobe":
      return `<div class="axidep-html">${getLocalizedHtmlDoc("help_verb_tobe")}</div>`;
    case "wouldlike":
      return `<div class="axidep-html">${getLocalizedHtmlDoc("help_verb_wouldlike")}</div>`;
    case "verbs": {
      const q = app.ref.verbSearch.trim().toLowerCase();
      const rows = ref.verbs.filter(
        (v) =>
          !q ||
          v.base.toLowerCase().includes(q) ||
          v.past.toLowerCase().includes(q) ||
          v.v3.toLowerCase().includes(q) ||
          v.rus.toLowerCase().includes(q)
      );
      return `
        <input type="search" class="search-input" id="ref-verb-search" value="${esc(app.ref.verbSearch)}" placeholder="${esc(trStr("ref_search_verb"))}" />
        <div class="ref-table-wrap mt-8">
          <table class="exam-table">
            <thead><tr><th>${esc(trStr("ref_th_base"))}</th><th>${esc(trStr("ref_th_3sg"))}</th><th>${esc(trStr("ref_th_past"))}</th><th>${esc(trStr("ref_th_v3"))}</th><th>${esc(trStr("ref_th_ing"))}</th><th>${esc(trStr("ref_th_trans"))}</th></tr></thead>
            <tbody>
              ${rows
                .map(
                  (v) =>
                    `<tr><td><b>${esc(v.base)}</b></td><td>${esc(v.s)}</td><td>${esc(v.past)}</td><td>${esc(v.v3 || "—")}</td><td>${esc(v.ing)}</td><td class="muted">${esc(v.rus)}</td></tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>
      `;
    }
    case "likewant":
      return `
        <div class="ref-table-wrap">
          <table class="exam-table">
            <thead><tr><th>${esc(trStr("ref_th_verb"))}</th><th>he/she</th><th>Past</th><th>${esc(trStr("ref_th_trans"))}</th></tr></thead>
            <tbody>
              ${ref.verb_like
                .map((v) => `<tr><td><b>${esc(v.base)}</b></td><td>${esc(v.s)}</td><td>${esc(v.past)}</td><td>${esc(v.rus)}</td></tr>`)
                .join("")}
            </tbody>
          </table>
        </div>
        <p class="text-sm muted mt-8">${esc(trStr("ref_like_want_note"))}</p>
      `;
    case "modals":
      return `
        <div class="ref-table-wrap">
          <table class="exam-table">
            <thead><tr><th>${esc(trStr("ref_th_verb"))}</th><th>${esc(trStr("ref_th_meaning"))}</th><th>${esc(trStr("ref_th_example"))}</th></tr></thead>
            <tbody>
              ${ref.modal_verbs
                .map((m) => {
                  const ex =
                    m.base === "can"
                      ? "I can swim. Can you help?"
                      : m.base === "must"
                      ? "You must stay. You mustn't smoke."
                      : "You should rest. Should I call?";
                  return `<tr><td><b>${esc(m.base)}</b></td><td>${esc(m.rus)}</td><td class="muted">${ex}</td></tr>`;
                })
                .join("")}
            </tbody>
          </table>
        </div>
        <div class="axidep-html mt-8">${renderHintHtml(getLocalizedHtmlDoc("lesson11_hint"), { m: "can", v: "go" }, ref, "", { lang })}</div>
      `;
    case "adj":
      return `
        <div class="ref-table-wrap">
          <table class="exam-table">
            <thead><tr><th>${esc(trStr("ref_th_adj_base"))}</th><th>${esc(trStr("ref_th_adj_cmp"))}</th><th>${esc(trStr("ref_th_adj_sup"))}</th></tr></thead>
            <tbody>
              ${ref.adjectives
                .map(
                  (a) =>
                    `<tr><td><b>${esc(a.abs[0])}</b><div class="muted text-sm">${esc(a.abs[1])}</div></td><td><b>${esc(a.cmp[0])}</b><div class="muted text-sm">${esc(a.cmp[1])}</div></td><td><b>the ${esc(a.sup[0])}</b><div class="muted text-sm">${esc(a.sup[1])}</div></td></tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>
        <h4 style="margin:14px 0 6px;">${esc(trStr("ref_weather_title"))}</h4>
        <div class="ref-table-wrap">
          <table class="exam-table">
            <tbody>
              ${ref.lesson13_adjectives.map((a) => `<tr><td><b>${esc(a.eng)}</b></td><td class="muted">${esc(a.rus)}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>
      `;
    case "pronouns":
      return `
        <div class="ref-table-wrap">
          <table class="exam-table">
            <thead><tr><th>${esc(trStr("ref_th_who"))}</th><th>${esc(trStr("ref_th_whom"))}</th><th>${esc(trStr("ref_th_towhom"))}</th></tr></thead>
            <tbody>
              ${ref.pronouns
                .map(
                  (p) =>
                    `<tr><td><b>${esc(p.nom[0])}</b> <span class="muted">${esc(p.nom[1])}</span></td><td><b>${esc(p.gen[0])}</b> <span class="muted">${esc(p.gen[1])}</span></td><td><b>${esc(p.dat[0])}</b> <span class="muted">${esc(p.dat[1])}</span></td></tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>
        <div class="axidep-html mt-8">${getLocalizedHtmlDoc("lesson4_hint_PossesivePronouns")}</div>
        <div class="axidep-html mt-8">${getLocalizedHtmlDoc("lesson17_hint_reflexive")}</div>
      `;
    case "synonyms": {
      const q = app.ref.synSearch.trim().toLowerCase();
      const rows = ref.synonyms.filter(
        (s) =>
          !q ||
          s.key.toLowerCase().includes(q) ||
          s.values.some((v) => v.toLowerCase().includes(q))
      );
      return `
        <input type="search" class="search-input" id="ref-syn-search" value="${esc(app.ref.synSearch)}" placeholder="${esc(trStr("ref_search_syn"))}" />
        <div class="ref-table-wrap mt-8">
          <table class="exam-table">
            <tbody>
              ${rows.map((s) => `<tr><td><b>${esc(s.key)}</b></td><td>${s.values.map(esc).join(", ")}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>
      `;
    }
    case "idioms": {
      const q = app.ref.idiomSearch.trim().toLowerCase();
      const rows = ref.day_phrases.filter(
        (d) => !q || d.eng.toLowerCase().includes(q) || d.rus.toLowerCase().includes(q)
      );
      return `
        <input type="search" class="search-input" id="ref-idiom-search" value="${esc(app.ref.idiomSearch)}" placeholder="${esc(trStr("ref_search_idiom"))}" />
        <div class="mt-8">
          ${rows
            .map(
              (d) => `
              <div class="vocab-row">
                <div style="min-width:0;flex:1;">
                  <div class="vocab-row-eng">${esc(d.eng)}</div>
                  <div class="vocab-row-rus">${esc(d.rus)}</div>
                </div>
                ${
                  app.state.settings.tts_enabled && isTtsAvailable()
                    ? `<button class="icon-btn icon-btn--primary" data-action="speak-text" data-text="${esc(d.eng)}" aria-label="${esc(trStr("speak_aria"))}">${ICONS.speaker}</button>`
                    : ""
                }
              </div>`
            )
            .join("")}
        </div>
      `;
    }
    case "quotes":
      return ref.quotes
        .map(
          (q) => `
          <div class="history-item" style="flex-direction:column; align-items:flex-start; gap:3px;">
            <div style="font-weight:600; font-style:italic;">«${esc(q.eng)}»</div>
            <div class="text-sm muted">${esc(q.rus)}</div>
          </div>`
        )
        .join("");
    case "apphelp":
      return `
        <div class="axidep-html">
          <h3>${esc(trStr("ref_exam_title"))}</h3>
          ${getLocalizedHtmlDoc("exam_help")}
          <h3>${esc(trStr("ref_about_title"))}</h3>
          ${getLocalizedHtmlDoc("help")}
        </div>
      `;
    default:
      return "";
  }
}

function renderRefView() {
  const ref = getLocalizedReference();
  const sections = [
    { id: "verb", title: trStr("ref_s_verb"), count: "" },
    { id: "tobe", title: trStr("ref_s_tobe"), count: "" },
    { id: "wouldlike", title: trStr("ref_s_wouldlike"), count: "" },
    { id: "verbs", title: trStr("ref_s_verbs"), count: `${ref.verbs.length}` },
    { id: "likewant", title: trStr("ref_s_likewant"), count: `${ref.verb_like.length}` },
    { id: "modals", title: trStr("ref_s_modals"), count: `${ref.modal_verbs.length}` },
    { id: "adj", title: trStr("ref_s_adj"), count: `${ref.adjectives.length} + ${ref.lesson13_adjectives.length}` },
    { id: "pronouns", title: trStr("ref_s_pronouns"), count: `${ref.pronouns.length}` },
    { id: "synonyms", title: trStr("ref_s_synonyms"), count: `${ref.synonyms.length}` },
    { id: "idioms", title: trStr("ref_s_idioms"), count: `${ref.day_phrases.length}` },
    { id: "quotes", title: trStr("ref_s_quotes"), count: `${ref.quotes.length}` },
    { id: "apphelp", title: trStr("ref_s_apphelp"), count: "" },
  ];

  $app.innerHTML = `
    ${renderMainChrome(trStr("ref_subtitle"))}
    <main class="main-container main-container--wide">
      <div class="section-pad">
        <div class="accordion">
          ${sections
            .map((s) => {
              const isOpen = app.ref.openId === s.id;
              return `
                <div class="accordion-item${isOpen ? " open" : ""}">
                  <button class="accordion-trigger" data-action="ref-toggle" data-ref-id="${s.id}">
                    <span>${esc(s.title)}</span>
                    ${s.count ? `<span class="acc-count">${s.count}</span>` : ""}
                    ${ICONS.chevron}
                  </button>
                  ${isOpen ? `<div class="accordion-body">${renderRefSectionBody(s.id)}</div>` : ""}
                </div>
              `;
            })
            .join("")}
        </div>
      </div>
    </main>
  `;
}

// ─── Modals: Hint, Theory, Profile/Backup, Settings, Help ───────────────────

function openHtmlModal(title, htmlContent, { wide = true } = {}) {
  openOverlay(
    `
      <div class="modal-header">
        <h2 class="modal-title">${esc(title)}</h2>
        <button class="icon-btn icon-btn--dark" data-action="close-overlay" aria-label="${esc(trStr("close"))}">${ICONS.close}</button>
      </div>
      <div class="modal-body">
        <div class="axidep-html">${htmlContent}</div>
      </div>
      <div class="modal-footer">
        <button class="btn btn--primary btn--sm" data-action="close-overlay">${esc(trStr("understood"))}</button>
      </div>
    `,
    { wide }
  );
}

function openCurrentHintModal() {
  const tr = app.trainer;
  if (!tr || !tr.currentItem) return;
  const lesson = getLessonMeta(tr.lessonId);
  if (!lesson) return;
  const lang = getLang();
  const { engRaw, meta = {} } = tr.currentItem;
  const hintKey = meta.h || "";
  let template = "";
  if (lesson.is_custom) {
    template =
      (hintKey && lesson.hints?.[hintKey]) ||
      lesson.hint_html ||
      lesson.about_html ||
      (hintKey && getLocalizedHtmlDoc(hintKey)) ||
      trStr("hint_missing_custom");
    template = sanitizeLessonHtml(template);
  } else {
    const key = hintKey || lesson.about_html_key || "help_verb";
    template = getLocalizedHtmlDoc(key) || getLocalizedHtmlDoc(lesson.about_html_key) || "";
  }
  const rendered = renderHintHtml(template, meta, getLocalizedReference(), engRaw, { lang });
  openHtmlModal(trStr("hint_modal_title", { name: getLocalizedLessonName(lesson) }), rendered);
}

// ─── Full Custom Lesson Upload Modal (AI JSON) ──────────────────────────────

function openCreateLessonModal(keepDraft = false) {
  if (!keepDraft || !app.lessonModal) {
    app.lessonModal = {
      draftText: "",
      preview: null,
      showPrompt: false,
    };
  }
  const lm = app.lessonModal;
  const samples = getPackSamples(getLang());

  let previewHtml = "";
  if (lm.preview) {
    const pv = lm.preview;
    if (pv.ok) {
      const les = pv.lesson;
      const sampleEx = les.exercises
        .slice(0, 3)
        .map((e) => `<li><b>${esc(e[0])}</b> — ${esc(e[1])}</li>`)
        .join("");
      previewHtml = `
        <div class="preview-box ok">
          <div><strong>${esc(trStr("lm_preview_ready", { title: les.title }))}</strong> <span class="source-tag source-tag--custom">${esc(les.source)}</span></div>
          <div class="text-sm">
            ${esc(
              trStr("lm_preview_stats", {
                ex: les.exercise_count,
                words: les.word_count,
                theory: les.about_html ? trStr("lm_yes") : trStr("lm_no"),
                hint: les.hint_html || Object.keys(les.hints).length > 0 ? trStr("lm_yes") : trStr("lm_no"),
              })
            )}${pv.skipped.length > 0 ? esc(trStr("pm_preview_skipped", { n: pv.skipped.length })) : ""}
          </div>
          <ul style="margin:0;padding-left:18px;font-size:12.5px;">${sampleEx}</ul>
          ${
            pv.skipped.length > 0
              ? `<ul class="preview-skip-list">${pv.skipped
                  .slice(0, 6)
                  .map((s) => `<li>${esc(trStr("pm_preview_line", { line: s.line, reason: s.reason }))}</li>`)
                  .join("")}</ul>`
              : ""
          }
        </div>
      `;
    } else {
      previewHtml = `
        <div class="preview-box err">
          <div><strong>${esc(trStr("pm_preview_err", { err: pv.error || trStr("lm_err_default") }))}</strong></div>
          ${
            pv.skipped?.length > 0
              ? `<ul class="preview-skip-list">${pv.skipped
                  .slice(0, 6)
                  .map((s) => `<li>${esc(trStr("pm_preview_line", { line: s.line, reason: s.reason }))}</li>`)
                  .join("")}</ul>`
              : ""
          }
        </div>
      `;
    }
  }

  const promptBlockHtml = lm.showPrompt
    ? `
      <div class="editor-add-box" style="margin-top:8px;">
        <div class="flex-between">
          <strong class="text-sm">${esc(trStr("lm_prompt_box_title"))}</strong>
          <button class="btn btn--primary btn--sm" data-action="lm-copy-prompt">${esc(trStr("lm_copy_btn"))}</button>
        </div>
        <textarea class="pack-textarea" readonly style="min-height:140px;font-size:11.5px;">${esc(samples.aiPrompt)}</textarea>
      </div>
    `
    : "";

  openOverlay(
    `
      <div class="modal-header">
        <h2 class="modal-title">${esc(trStr("lm_title"))}</h2>
        <button class="icon-btn icon-btn--dark" data-action="close-overlay" aria-label="${esc(trStr("close"))}">${ICONS.close}</button>
      </div>
      <div class="modal-body">
        ${renderStorageMeterHtml()}
        <p class="text-sm muted" style="margin-top:0;">${trStr("lm_desc")}</p>
        <div class="flex-row" style="margin-bottom:8px;">
          <button class="btn btn--secondary btn--sm" data-action="lm-trigger-file">${ICONS.upload}<span>${esc(trStr("lm_btn_pick_file"))}</span></button>
          <button class="btn btn--outline btn--sm" data-action="lm-copy-prompt">${esc(trStr("lm_btn_copy_prompt"))}</button>
          <button class="btn btn--outline btn--sm" data-action="lm-toggle-prompt">${esc(lm.showPrompt ? trStr("lm_btn_hide_prompt") : trStr("lm_btn_show_prompt"))}</button>
          <button class="btn btn--outline btn--sm" data-action="lm-fill-sample">${esc(trStr("lm_btn_sample"))}</button>
        </div>
        ${promptBlockHtml}
        <textarea id="lm-draft-text" class="pack-textarea" style="min-height:170px;" placeholder='{\n  "type": "polyglot-lesson",\n  "title": "...",\n  "exercises": [["...", "..."]]\n}'>${esc(lm.draftText)}</textarea>
        <div class="flex-row mt-8">
          <button class="btn btn--outline btn--sm" data-action="lm-run-preview">${esc(trStr("pm_btn_preview"))}</button>
        </div>
        ${previewHtml}
      </div>
      <div class="modal-footer">
        <button class="btn btn--outline btn--sm" data-action="close-overlay">${esc(trStr("cancel"))}</button>
        <button class="btn btn--primary btn--sm" data-action="lm-save" ${!lm.preview?.ok ? "disabled" : ""}>${esc(trStr("lm_add_lesson_btn"))}</button>
      </div>
    `,
    { wide: true }
  );
}

// ─── Custom Packs & Sources Modals ──────────────────────────────────────────

function renderStorageMeterHtml() {
  const used = getStorageUsageBytes(app.state);
  const pct = Math.min(100, Math.round((used / APPROX_STORAGE_QUOTA_BYTES) * 100));
  return `
    <div class="storage-meter">
      <div class="flex-between text-sm">
        <span class="muted">${esc(trStr("storage_meter_label"))}</span>
        <span><strong>${formatBytesKb(used)}</strong> / ~5 МБ (${pct}%)</span>
      </div>
      <div class="storage-meter-bar">
        <div class="storage-meter-fill${pct >= 80 ? " warn" : ""}" style="width:${Math.max(2, pct)}%;"></div>
      </div>
    </div>
  `;
}

function openLessonSourcesModal(lessonId, tab = "exercises") {
  const l = getLessonMeta(lessonId);
  if (!l) return;
  app.packModal = {
    lessonId: l.id,
    tab,
    draftName: "",
    draftText: "",
    preview: null,
    editingPackId: null,
    editingItemIdx: -1,
  };

  const active = getLessonActiveSources(app.state, l.id);
  const isEx = tab === "exercises";
  const builtinCount = isEx ? getBuiltinExercises(l.id).length : l.word_count;
  const builtinChecked = isEx ? active.exercises.builtin : active.vocab.builtin;
  const packs = isEx ? getLessonExercisePacks(app.state, l.id) : getLessonVocabPacks(app.state, l.id);
  const enabledSet = new Set(isEx ? active.exercises.pack_ids : active.vocab.pack_ids);
  const unitLabel = isEx ? trStr("pm_unit_ex") : trStr("pm_unit_vocab");

  const packsHtml =
    packs.length === 0
      ? `<div class="empty-state text-sm" style="padding:18px 12px;">${trStr("pm_empty_list")}</div>`
      : packs
          .map((p) => {
            const count = isEx ? p.items.length : p.words.length;
            const checked = enabledSet.has(p.id);
            return `
              <div class="source-card${checked ? " active" : ""}">
                <div class="source-card-top">
                  <label class="source-check">
                    <input type="checkbox" data-action="pm-toggle-source" data-source-id="${esc(p.id)}" ${checked ? "checked" : ""} />
                    <div style="min-width:0;flex:1;">
                      <div class="source-name">${esc(p.name)}</div>
                      <div class="source-meta">${count} ${esc(unitLabel)} · ${esc(trStr("pm_custom_pack_tag"))}</div>
                    </div>
                  </label>
                </div>
                <div class="source-card-actions">
                  <button class="btn btn--outline btn--sm" data-action="pm-open-edit" data-pack-id="${esc(p.id)}">${ICONS.edit}<span>${esc(trStr("edit"))}</span></button>
                  <button class="btn btn--outline btn--sm" data-action="pm-export" data-pack-id="${esc(p.id)}" data-fmt="csv">${ICONS.download}<span>${esc(trStr("export_csv"))}</span></button>
                  <button class="btn btn--outline btn--sm" data-action="pm-export" data-pack-id="${esc(p.id)}" data-fmt="json">${ICONS.download}<span>${esc(trStr("export_json"))}</span></button>
                  <button class="btn btn--danger btn--sm" data-action="pm-delete" data-pack-id="${esc(p.id)}">${ICONS.trash}<span>${esc(trStr("delete"))}</span></button>
                </div>
              </div>
            `;
          })
          .join("");

  openOverlay(
    `
      <div class="modal-header">
        <h2 class="modal-title">${esc(trStr("pm_sources_title", { name: getLocalizedLessonName(l) }))}</h2>
        <button class="icon-btn icon-btn--dark" data-action="close-overlay" aria-label="${esc(trStr("close"))}">${ICONS.close}</button>
      </div>
      <div class="modal-body">
        ${renderStorageMeterHtml()}
        <div class="segmented">
          <button class="${isEx ? "active" : ""}" data-action="pm-tab" data-tab="exercises">${esc(trStr("pm_tab_ex"))}</button>
          <button class="${!isEx ? "active" : ""}" data-action="pm-tab" data-tab="vocab">${esc(trStr("pm_tab_vocab"))}</button>
        </div>
        <div class="source-list">
          <div class="source-card${builtinChecked ? " active" : ""}">
            <div class="source-card-top">
              <label class="source-check">
                <input type="checkbox" data-action="pm-toggle-source" data-source-id="builtin" ${builtinChecked ? "checked" : ""} />
                <div style="min-width:0;flex:1;">
                  <div class="source-name">${esc(trStr("pm_builtin_name", { source: l.source }))}</div>
                  <div class="source-meta">${builtinCount} ${esc(unitLabel)}</div>
                </div>
              </label>
            </div>
          </div>
          ${packsHtml}
        </div>
        <button class="btn btn--primary btn--block mt-12" data-action="pm-open-create">
          ${ICONS.plus}
          <span>${esc(isEx ? trStr("pm_btn_add_ex") : trStr("pm_btn_add_vocab"))}</span>
        </button>
      </div>
    `,
    { wide: true }
  );
}

function openCreatePackModal(lessonId, tab, keepDraft = false, { fromVocab = false } = {}) {
  const isStandalone = String(lessonId) === STANDALONE_PACK_KEY;
  const l = isStandalone ? null : getLessonMeta(lessonId);
  if (!isStandalone && !l) return;
  if (!keepDraft || !app.packModal) {
    app.packModal = {
      lessonId: isStandalone ? STANDALONE_PACK_KEY : l.id,
      tab,
      draftName: "",
      draftText: "",
      preview: null,
      editingPackId: null,
      editingItemIdx: -1,
      fromVocab,
    };
  }
  const pm = app.packModal;
  const isEx = tab === "exercises";
  const targetLabel = isStandalone ? trStr("pm_target_standalone") : getLocalizedLessonName(l);
  const formatHint = isEx ? trStr("pm_format_ex") : trStr("pm_format_vocab");

  const ownerSelectHtml =
    pm.fromVocab && !isEx
      ? `
        <label class="text-sm muted" style="display:block;margin:10px 0 4px;">${esc(trStr("pm_save_where_label"))}</label>
        <select id="pm-owner-select" class="select-control">
          <option value="${STANDALONE_PACK_KEY}"${String(pm.lessonId) === STANDALONE_PACK_KEY ? " selected" : ""}>${esc(trStr("pm_save_where_standalone"))}</option>
          ${getAllLessons()
            .map(
              (les) =>
                `<option value="${esc(les.id)}"${String(pm.lessonId) === String(les.id) ? " selected" : ""}>${esc(trStr("vocab_attached_label", { name: getLocalizedLessonName(les) }))}</option>`
            )
            .join("")}
        </select>
      `
      : "";

  let previewHtml = "";
  if (pm.preview) {
    const pv = pm.preview;
    const count = isEx ? pv.items.length : pv.words.length;
    const unit = isEx ? trStr("pm_unit_ex") : trStr("pm_unit_vocab");
    if (pv.ok) {
      const sampleRows = isEx
        ? pv.items.slice(0, 3).map((it) => `<li><b>${esc(it[0])}</b> — ${esc(it[1])}</li>`).join("")
        : pv.words.slice(0, 5).map((w) => `<li><b>${esc(w.e)}</b> — ${esc(w.r)}</li>`).join("");
      previewHtml = `
        <div class="preview-box ok">
          <div><strong>${esc(trStr("pm_preview_ready", { n: count, unit }))}</strong>${
            pv.skipped.length > 0 ? esc(trStr("pm_preview_skipped", { n: pv.skipped.length })) : ""
          }</div>
          <ul style="margin:0;padding-left:18px;font-size:12.5px;">${sampleRows}</ul>
          ${
            pv.skipped.length > 0
              ? `<ul class="preview-skip-list">${pv.skipped
                  .slice(0, 6)
                  .map((s) => `<li>${esc(trStr("pm_preview_line", { line: s.line, reason: s.reason }))}</li>`)
                  .join("")}</ul>`
              : ""
          }
        </div>
      `;
    } else {
      previewHtml = `
        <div class="preview-box err">
          <div><strong>${esc(trStr("pm_preview_err", { err: pv.error || "" }))}</strong></div>
          ${
            pv.skipped.length > 0
              ? `<ul class="preview-skip-list">${pv.skipped
                  .slice(0, 6)
                  .map((s) => `<li>${esc(trStr("pm_preview_line", { line: s.line, reason: s.reason }))}</li>`)
                  .join("")}</ul>`
              : ""
          }
        </div>
      `;
    }
  }

  openOverlay(
    `
      <div class="modal-header">
        <h2 class="modal-title">${esc(isEx ? trStr("pm_new_ex_title", { target: targetLabel }) : trStr("pm_new_vocab_title", { target: targetLabel }))}</h2>
        <button class="icon-btn icon-btn--dark" data-action="pm-back-sources" aria-label="${esc(trStr("back"))}">${ICONS.close}</button>
      </div>
      <div class="modal-body">
        <label class="text-sm muted" style="display:block;margin-bottom:4px;">${esc(trStr("pm_pack_name_label"))}</label>
        <input type="text" id="pm-draft-name" class="search-input" value="${esc(pm.draftName)}" placeholder="${esc(isEx ? trStr("pm_pack_name_ph_ex") : trStr("pm_pack_name_ph_vocab"))}" />
        ${ownerSelectHtml}
        <p class="text-sm muted mt-8" style="margin-bottom:8px;">${formatHint}</p>
        <div class="flex-row" style="margin-bottom:8px;">
          <button class="btn btn--secondary btn--sm" data-action="pm-trigger-file">${ICONS.upload}<span>${esc(trStr("pm_btn_file"))}</span></button>
          <button class="btn btn--outline btn--sm" data-action="pm-fill-sample">${esc(trStr("pm_btn_sample"))}</button>
          ${!isEx ? `<button class="btn btn--outline btn--sm" data-action="pm-create-empty">${ICONS.plus}<span>${esc(trStr("pm_btn_empty"))}</span></button>` : ""}
        </div>
        <textarea id="pm-draft-text" class="pack-textarea" placeholder="${isEx ? "I always check my email.; ..." : "deadline; ..."}">${esc(pm.draftText)}</textarea>
        <div class="flex-row mt-8">
          <button class="btn btn--outline btn--sm" data-action="pm-run-preview">${esc(trStr("pm_btn_preview"))}</button>
        </div>
        ${previewHtml}
      </div>
      <div class="modal-footer">
        <button class="btn btn--outline btn--sm" data-action="pm-back-sources">${esc(trStr("cancel"))}</button>
        <button class="btn btn--primary btn--sm" data-action="pm-save-new" ${!pm.preview?.ok ? "disabled" : ""}>${esc(trStr("save"))}</button>
      </div>
    `,
    { wide: true }
  );
}

function openEditPackModal(lessonId, tab, packId, editingItemIdx = -1, fromVocab = false) {
  const isStandalone = String(lessonId) === STANDALONE_PACK_KEY;
  const l = isStandalone ? null : getLessonMeta(lessonId);
  if (!isStandalone && !l) return;
  const isEx = tab === "exercises";
  const packs = isEx ? getLessonExercisePacks(app.state, lessonId) : getLessonVocabPacks(app.state, lessonId);
  const pack = packs.find((p) => p.id === packId);
  if (!pack) {
    if (fromVocab || isStandalone) closeOverlay();
    else openLessonSourcesModal(lessonId, tab);
    return;
  }

  app.packModal = {
    lessonId: isStandalone ? STANDALONE_PACK_KEY : l.id,
    tab,
    draftName: pack.name,
    draftText: "",
    preview: null,
    editingPackId: pack.id,
    editingItemIdx,
    fromVocab: fromVocab || isStandalone,
  };

  const lang = getLang();
  const list = isEx ? pack.items : pack.words;
  const itemsHtml =
    list.length === 0
      ? `<div class="empty-state text-sm" style="padding:16px;">${esc(trStr("pm_editor_empty"))}</div>`
      : list
          .map((item, idx) => {
            if (idx === editingItemIdx) {
              if (isEx) {
                const [eng, rus, meta = {}] = item;
                return `
                  <div class="editor-item-row editing">
                    <input type="text" id="pe-edit-eng" class="search-input" value="${esc(eng)}" placeholder="${esc(trStr("pm_ph_eng_dsl"))}" />
                    <input type="text" id="pe-edit-rus" class="search-input" value="${esc(rus)}" placeholder="${esc(trStr("pm_ph_trans"))}" />
                    <input type="text" id="pe-edit-alts" class="search-input" value="${esc((meta.a || []).join(" | "))}" placeholder="${esc(trStr("pm_ph_alts"))}" />
                    <div class="editor-two-col">
                      <select id="pe-edit-time" class="select-control">
                        <option value=""${!meta.t ? " selected" : ""}>${esc(trStr("pm_time_any"))}</option>
                        <option value="Future"${meta.t === "Future" ? " selected" : ""}>${esc(formatTimeLabel("Future", lang))}</option>
                        <option value="Present"${meta.t === "Present" ? " selected" : ""}>${esc(formatTimeLabel("Present", lang))}</option>
                        <option value="Past"${meta.t === "Past" ? " selected" : ""}>${esc(formatTimeLabel("Past", lang))}</option>
                      </select>
                      <select id="pe-edit-form" class="select-control">
                        <option value=""${!meta.f ? " selected" : ""}>${esc(trStr("pm_form_any"))}</option>
                        <option value="Positive"${meta.f === "Positive" ? " selected" : ""}>${esc(formatFormLabel("Positive", lang))}</option>
                        <option value="Question"${meta.f === "Question" ? " selected" : ""}>${esc(formatFormLabel("Question", lang))}</option>
                        <option value="Negative"${meta.f === "Negative" ? " selected" : ""}>${esc(formatFormLabel("Negative", lang))}</option>
                      </select>
                    </div>
                    <div class="flex-row">
                      <button class="btn btn--primary btn--sm" data-action="pe-save-item" data-idx="${idx}">${esc(trStr("save"))}</button>
                      <button class="btn btn--outline btn--sm" data-action="pe-cancel-item">${esc(trStr("cancel"))}</button>
                    </div>
                  </div>
                `;
              }
              return `
                <div class="editor-item-row editing">
                  <div class="editor-two-col">
                    <input type="text" id="pe-edit-eng" class="search-input" value="${esc(item.e)}" placeholder="${esc(trStr("pm_ph_eng"))}" />
                    <input type="text" id="pe-edit-rus" class="search-input" value="${esc(item.r)}" placeholder="${esc(trStr("pm_ph_trans"))}" />
                  </div>
                  <input type="text" id="pe-edit-group" class="search-input" value="${esc(item.group || "")}" placeholder="${esc(trStr("pm_ph_group"))}" />
                  <div class="flex-row">
                    <button class="btn btn--primary btn--sm" data-action="pe-save-item" data-idx="${idx}">${esc(trStr("save"))}</button>
                    <button class="btn btn--outline btn--sm" data-action="pe-cancel-item">${esc(trStr("cancel"))}</button>
                  </div>
                </div>
              `;
            }

            if (isEx) {
              const [eng, rus, meta = {}] = item;
              const tags = [meta.t ? formatTimeLabel(meta.t, lang) : "", meta.f ? formatFormLabel(meta.f, lang) : ""].filter(Boolean).join(" · ");
              return `
                <div class="editor-item-row">
                  <div class="editor-item-text">
                    <div class="editor-item-eng">${esc(eng)}</div>
                    <div class="editor-item-rus">${esc(rus)}${tags ? ` · <i>${esc(tags)}</i>` : ""}</div>
                  </div>
                  <button class="icon-btn icon-btn--dark" data-action="pe-edit-item" data-idx="${idx}" aria-label="${esc(trStr("edit"))}">${ICONS.edit}</button>
                  <button class="icon-btn icon-btn--dark" style="color:var(--color-error);" data-action="pe-del-item" data-idx="${idx}" aria-label="${esc(trStr("delete"))}">${ICONS.trash}</button>
                </div>
              `;
            }
            return `
              <div class="editor-item-row">
                <div class="editor-item-text">
                  <div class="editor-item-eng">${esc(item.e)}</div>
                  <div class="editor-item-rus">${esc(item.r)}${item.group ? ` · <i>${esc(item.group)}</i>` : ""}</div>
                </div>
                <button class="icon-btn icon-btn--dark" data-action="pe-edit-item" data-idx="${idx}" aria-label="${esc(trStr("edit"))}">${ICONS.edit}</button>
                <button class="icon-btn icon-btn--dark" style="color:var(--color-error);" data-action="pe-del-item" data-idx="${idx}" aria-label="${esc(trStr("delete"))}">${ICONS.trash}</button>
              </div>
            `;
          })
          .join("");

  openOverlay(
    `
      <div class="modal-header">
        <h2 class="modal-title">${esc(trStr("pm_editor_title", { n: list.length }))}</h2>
        <button class="icon-btn icon-btn--dark" data-action="pm-back-sources" aria-label="${esc(trStr("back"))}">${ICONS.close}</button>
      </div>
      <div class="modal-body">
        <div class="flex-row" style="flex-wrap:nowrap;">
          <input type="text" id="pe-pack-name" class="search-input" value="${esc(pack.name)}" placeholder="${esc(trStr("pm_pack_name_label"))}" />
          <button class="btn btn--secondary btn--sm" data-action="pe-rename">OK</button>
        </div>

        <div class="editor-add-box">
          <div class="text-sm" style="font-weight:600;">${esc(isEx ? trStr("pm_editor_add_ex") : trStr("pm_editor_add_word"))}</div>
          <div class="editor-two-col">
            <input type="text" id="pe-add-eng" class="search-input" placeholder="${esc(isEx ? trStr("pm_ph_eng_dsl") : trStr("pm_ph_eng"))}" />
            <input type="text" id="pe-add-rus" class="search-input" placeholder="${esc(trStr("pm_ph_trans"))}" />
          </div>
          ${
            isEx
              ? `<input type="text" id="pe-add-alts" class="search-input" placeholder="${esc(trStr("pm_ph_alts"))}" />
                 <div class="editor-two-col">
                   <select id="pe-add-time" class="select-control">
                     <option value="">${esc(trStr("pm_time_any"))}</option>
                     <option value="Future">${esc(formatTimeLabel("Future", lang))}</option>
                     <option value="Present">${esc(formatTimeLabel("Present", lang))}</option>
                     <option value="Past">${esc(formatTimeLabel("Past", lang))}</option>
                   </select>
                   <select id="pe-add-form" class="select-control">
                     <option value="">${esc(trStr("pm_form_any"))}</option>
                     <option value="Positive">${esc(formatFormLabel("Positive", lang))}</option>
                     <option value="Question">${esc(formatFormLabel("Question", lang))}</option>
                     <option value="Negative">${esc(formatFormLabel("Negative", lang))}</option>
                   </select>
                 </div>`
              : `<input type="text" id="pe-add-group" class="search-input" placeholder="${esc(trStr("pm_ph_group"))}" />`
          }
          <button class="btn btn--primary btn--sm" data-action="pe-add-item">${ICONS.plus}<span>${esc(trStr("add"))}</span></button>
        </div>

        <div class="editor-item-list">${itemsHtml}</div>
      </div>
      <div class="modal-footer">
        <button class="btn btn--outline btn--sm" data-action="pm-export" data-pack-id="${esc(pack.id)}" data-fmt="csv">${esc(trStr("export_csv"))}</button>
        <button class="btn btn--outline btn--sm" data-action="pm-export" data-pack-id="${esc(pack.id)}" data-fmt="json">${esc(trStr("export_json"))}</button>
        <button class="btn btn--primary btn--sm" data-action="pm-back-sources">${esc(trStr("done"))}</button>
      </div>
    `,
    { wide: true }
  );
}

function refreshAfterSourceChange(lessonId) {
  app.allVocabFlat = buildAllVocabFlat();
  if (app.route.view === "lessons") {
    renderLessonsView();
  } else if (app.route.view === "trainer" && app.trainer && app.trainer.lessonId === lessonId) {
    // Re-pick if current exercise source was disabled
    const activePool = getLessonExercisesWithMeta(lessonId);
    if (!activePool.some((it) => it.key === app.trainer.currentKey)) {
      pickNextTrainerExercise();
    }
    renderTrainerView();
  } else if (app.route.view === "vocab") {
    rebuildVocabDeck();
    renderVocabView();
  }
}

function openLessonTheoryModal(lessonId) {
  const l = getLessonMeta(lessonId);
  if (!l) return;
  const html = l.is_custom
    ? sanitizeLessonHtml(l.about_html) || trStr("theory_missing_custom")
    : getLocalizedHtmlDoc(l.about_html_key) || trStr("theory_missing");
  openHtmlModal(trStr("theory_modal_title", { name: getLocalizedLessonName(l), title: getLocalizedLessonTitle(l) }), html);
}

async function openProfileModal() {
  const allLessons = getAllLessons();
  const g = getGlobalStats(app.state, allLessons.map((l) => l.id));
  const persisted = await isStoragePersisted();
  const daysUnit = getLang() === "uk" ? "дн." : "дн.";
  openOverlay(
    `
      <div class="modal-header">
        <h2 class="modal-title">${esc(trStr("profile_title"))}</h2>
        <button class="icon-btn icon-btn--dark" data-action="close-overlay" aria-label="${esc(trStr("close"))}">${ICONS.close}</button>
      </div>
      <div class="modal-body">
        <div class="stats-grid">
          <div class="stat-tile"><div class="stat-tile-value">${g.masteredCount} / ${allLessons.length}</div><div class="stat-tile-label">${esc(trStr("stat_mastered"))}</div></div>
          <div class="stat-tile"><div class="stat-tile-value">${g.totalAnswered}</div><div class="stat-tile-label">${esc(trStr("stat_total_ans"))}</div></div>
          <div class="stat-tile"><div class="stat-tile-value">${g.accuracy}%</div><div class="stat-tile-label">${esc(trStr("stat_accuracy"))}</div></div>
          <div class="stat-tile"><div class="stat-tile-value">${g.streakCount} ${daysUnit}</div><div class="stat-tile-label">${esc(trStr("stat_streak"))}</div></div>
        </div>
        <div class="setting-row">
          <div>
            <div class="setting-label">${esc(trStr("persist_title"))}</div>
            <div class="setting-desc">navigator.storage.persist()</div>
          </div>
          <span class="offline-pill${persisted ? "" : " pending"}">${esc(persisted ? trStr("persist_yes") : trStr("persist_no"))}</span>
        </div>
        ${renderStorageMeterHtml()}
        <div class="flex-row mt-12" style="flex-direction:column; align-items:stretch;">
          <button class="btn btn--primary btn--block" data-action="export-backup">${ICONS.download}<span>${esc(trStr("btn_export_backup"))}</span></button>
          <button class="btn btn--secondary btn--block" data-action="trigger-import-backup">${ICONS.upload}<span>${esc(trStr("btn_import_backup"))}</span></button>
          <button class="btn btn--danger btn--block mt-8" data-action="reset-all-progress">${ICONS.trash}<span>${esc(trStr("btn_reset_all"))}</span></button>
        </div>
      </div>
    `
  );
}

function openSettingsModal() {
  const s = app.state.settings;
  const lang = getLang();
  const ttsOk = isTtsAvailable();
  const langBtn = (val, label) =>
    `<button class="chip${lang === val ? " active" : ""}" data-action="set-lang" data-val="${val}">${esc(label)}</button>`;
  const themeBtn = (val, label) =>
    `<button class="chip${s.theme === val ? " active" : ""}" data-action="set-setting" data-key="theme" data-val="${val}">${esc(label)}</button>`;
  const modeBtn = (val, label) =>
    `<button class="chip${s.default_mode === val ? " active" : ""}" data-action="set-setting" data-key="default_mode" data-val="${val}">${esc(label)}</button>`;
  const rateBtn = (val, label) =>
    `<button class="chip${Number(s.tts_rate) === Number(val) ? " active" : ""}" data-action="set-setting" data-key="tts_rate" data-val="${val}">${esc(label)}</button>`;
  const ttsLangBtn = (val, label) =>
    `<button class="chip${s.tts_lang === val ? " active" : ""}" data-action="set-setting" data-key="tts_lang" data-val="${val}">${esc(label)}</button>`;

  const toggleRow = (key, title, desc) => `
    <div class="setting-row">
      <div>
        <div class="setting-label">${esc(title)}</div>
        ${desc ? `<div class="setting-desc">${esc(desc)}</div>` : ""}
      </div>
      <label class="switch">
        <input type="checkbox" data-action="toggle-setting" data-key="${key}" ${s[key] ? "checked" : ""} />
        <span class="switch-slider"></span>
      </label>
    </div>
  `;

  openOverlay(`
    <div class="modal-header">
      <h2 class="modal-title">${esc(trStr("settings_title"))}</h2>
      <button class="icon-btn icon-btn--dark" data-action="close-overlay" aria-label="${esc(trStr("close"))}">${ICONS.close}</button>
    </div>
    <div class="modal-body">
      <div class="setting-group-title">${esc(trStr("set_group_lang"))}</div>
      <div class="option-row" style="margin-bottom:8px;">
        ${langBtn("ru", trStr("set_lang_ru"))}
        ${langBtn("uk", trStr("set_lang_uk"))}
      </div>

      <div class="setting-group-title">${esc(trStr("set_group_appearance"))}</div>
      <div class="option-row" style="margin-bottom:8px;">
        ${themeBtn("system", trStr("set_theme_system"))}
        ${themeBtn("light", trStr("set_theme_light"))}
        ${themeBtn("dark", trStr("set_theme_dark"))}
      </div>

      <div class="setting-group-title">${esc(trStr("set_group_trainer"))}</div>
      <div class="setting-row">
        <div>
          <div class="setting-label">${esc(trStr("set_default_mode"))}</div>
        </div>
        <div class="option-row">
          ${modeBtn("tiles", trStr("set_mode_tiles"))}
          ${modeBtn("keyboard", trStr("set_mode_kb"))}
        </div>
      </div>
      ${toggleRow("auto_check", trStr("set_auto_check"), trStr("set_auto_check_desc"))}
      ${toggleRow("auto_next", trStr("set_auto_next"), trStr("set_auto_next_desc"))}
      ${toggleRow("show_grammar_tags", trStr("set_show_tags"), trStr("set_show_tags_desc"))}
      ${toggleRow("accept_contractions", trStr("set_contractions"), trStr("set_contractions_desc"))}

      <div class="setting-group-title">${esc(trStr("set_group_tts"))}</div>
      ${
        ttsOk
          ? `
          ${toggleRow("tts_enabled", trStr("set_tts_on"), trStr("set_tts_on_desc"))}
          ${toggleRow("tts_auto", trStr("set_tts_auto"), trStr("set_tts_auto_desc"))}
          <div class="setting-row">
            <div class="setting-label">${esc(trStr("set_tts_accent"))}</div>
            <div class="option-row">
              ${ttsLangBtn("en-GB", "UK")}
              ${ttsLangBtn("en-US", "US")}
              ${ttsLangBtn("auto", trStr("set_tts_auto_opt"))}
            </div>
          </div>
          <div class="setting-row">
            <div class="setting-label">${esc(trStr("set_tts_rate"))}</div>
            <div class="option-row">
              ${rateBtn(0.75, "0.75×")}
              ${rateBtn(1.0, "1.0×")}
              ${rateBtn(1.15, "1.15×")}
            </div>
          </div>
          <button class="btn btn--secondary btn--block mt-8" data-action="test-tts">${ICONS.speaker}<span>${esc(trStr("set_tts_test"))}</span></button>
          `
          : `<div class="text-sm muted">${esc(trStr("set_tts_unsupported"))}</div>`
      }

      <div class="setting-group-title">${esc(trStr("set_group_pwa"))}</div>
      <button class="btn btn--outline btn--block" data-action="check-sw-update">${ICONS.refresh}<span>${esc(trStr("set_check_sw"))}</span></button>
    </div>
  `);
}

function openHelpModal() {
  openHtmlModal(trStr("help_title"), trStr("help_body"), { wide: false });
}

// ─── Backup Export / Import ─────────────────────────────────────────────────

function doExportBackup() {
  const payload = exportBackupPayload(app.state);
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const dateStr = new Date().toISOString().slice(0, 10);
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `polyglot-backup-${dateStr}.json`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 100);
  showToast(trStr("toast_backup_saved"));
}

$backupInput.addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  e.target.value = "";
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const check = validateBackupPayload(parsed);
    if (!check.ok) {
      showToast(trStr("toast_import_error", { err: check.error }), 4000);
      return;
    }
    const lessonsCount = Object.keys(check.state.lessons).length;
    const confirmed = window.confirm(
      trStr("confirm_import_backup", { lessons: lessonsCount, exams: check.state.exam_history.length })
    );
    if (!confirmed) return;
    app.state = check.state;
    if (app.state.settings.lang === "uk") {
      await ensureUkDataLoaded();
    }
    persist();
    applyTheme();
    applyLangDocumentMeta();
    closeOverlay();
    render();
    showToast(trStr("toast_backup_restored"));
  } catch {
    showToast(trStr("toast_json_read_err"), 3500);
  }
});

$packFileInput.addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  e.target.value = "";
  if (!file || !app.packModal) return;
  try {
    const text = await file.text();
    const pm = app.packModal;
    pm.draftText = text;
    const isEx = pm.tab === "exercises";
    const parsed = isEx ? parseExercisesText(text) : parseVocabText(text);
    pm.preview = parsed;
    if (!pm.draftName.trim()) {
      pm.draftName = parsed.name || file.name.replace(/\.[^.]+$/, "");
    }
    openCreatePackModal(pm.lessonId, pm.tab, true);
  } catch {
    showToast(trStr("toast_file_read_err"), 3500);
  }
});

$lessonFileInput.addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  e.target.value = "";
  if (!file) return;
  try {
    const text = await file.text();
    if (!app.lessonModal) app.lessonModal = { draftText: "", preview: null, showPrompt: false };
    app.lessonModal.draftText = text;
    app.lessonModal.preview = parseFullLessonJson(text);
    openCreateLessonModal(true);
  } catch {
    showToast(trStr("toast_json_read_err"), 3500);
  }
});

// ─── Master Render ──────────────────────────────────────────────────────────

function render() {
  switch (app.route.view) {
    case "trainer":
      renderTrainerView();
      break;
    case "exam":
      renderExamView();
      break;
    case "vocab":
      renderVocabView();
      break;
    case "ref":
      renderRefView();
      break;
    case "lessons":
    default:
      renderLessonsView();
      break;
  }
}

// ─── Event Delegation ───────────────────────────────────────────────────────

document.addEventListener("click", (e) => {
  const navBtn = e.target.closest("[data-nav]");
  if (navBtn) {
    e.preventDefault();
    navigate(navBtn.dataset.nav);
    return;
  }

  const el = e.target.closest("[data-action]");
  if (!el) return;
  const action = el.dataset.action;

  switch (action) {
    case "toggle-lang":
      setAppLanguage(getLang() === "uk" ? "ru" : "uk");
      break;
    case "set-lang":
      setAppLanguage(el.dataset.val).then(() => {
        if (app.overlayOpen) openSettingsModal();
      });
      break;
    case "close-overlay":
      closeOverlay();
      break;
    case "open-profile":
      openProfileModal();
      break;
    case "open-settings":
      openSettingsModal();
      break;
    case "open-help":
      openHelpModal();
      break;
    case "speak-text":
      e.stopPropagation();
      speak(el.dataset.text, {
        lang: app.state.settings.tts_lang,
        rate: app.state.settings.tts_rate,
      });
      break;

    // Lessons tab
    case "set-lesson-filter":
      app.lessonsFilter = el.dataset.filter;
      renderLessonsView();
      break;
    case "open-create-lesson":
      openCreateLessonModal(false);
      break;
    case "open-lesson-sheet":
      openLessonSheet(parseLessonId(el.dataset.lessonId));
      break;
    case "resume-lesson": {
      const lid = parseLessonId(el.dataset.lessonId);
      startLessonSession(lid, { mistakesOnly: false });
      navigate(`#/lesson/${encodeURIComponent(lid)}`);
      break;
    }

    // Lesson Upload Modal (AI JSON)
    case "lm-trigger-file":
      $lessonFileInput.click();
      break;
    case "lm-toggle-prompt":
      if (!app.lessonModal) break;
      {
        const ta = document.getElementById("lm-draft-text");
        if (ta) app.lessonModal.draftText = ta.value;
      }
      app.lessonModal.showPrompt = !app.lessonModal.showPrompt;
      openCreateLessonModal(true);
      break;
    case "lm-copy-prompt": {
      const promptTxt = getPackSamples(getLang()).aiPrompt;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(promptTxt)
          .then(() => showToast(trStr("toast_prompt_copied")))
          .catch(() => {
            if (app.lessonModal) {
              app.lessonModal.showPrompt = true;
              openCreateLessonModal(true);
            }
            showToast(trStr("toast_copy_below"));
          });
      } else {
        if (app.lessonModal) {
          app.lessonModal.showPrompt = true;
          openCreateLessonModal(true);
        }
        showToast(trStr("toast_copy_below"));
      }
      break;
    }
    case "lm-fill-sample": {
      if (!app.lessonModal) break;
      const sampleJson = getPackSamples(getLang()).lessonJson;
      app.lessonModal.draftText = sampleJson;
      app.lessonModal.preview = parseFullLessonJson(sampleJson);
      openCreateLessonModal(true);
      break;
    }
    case "lm-run-preview": {
      if (!app.lessonModal) break;
      const ta = document.getElementById("lm-draft-text");
      if (ta) app.lessonModal.draftText = ta.value;
      app.lessonModal.preview = parseFullLessonJson(app.lessonModal.draftText);
      openCreateLessonModal(true);
      break;
    }
    case "lm-save": {
      if (!app.lessonModal) break;
      const ta = document.getElementById("lm-draft-text");
      if (ta) app.lessonModal.draftText = ta.value;
      const parsed = parseFullLessonJson(app.lessonModal.draftText);
      if (!parsed.ok) {
        app.lessonModal.preview = parsed;
        openCreateLessonModal(true);
        break;
      }
      const created = addCustomLesson(app.state, parsed.lesson, {
        builtinCount: app.core.lessons.length,
      });
      // Auto-include in exam selection list
      if (!app.examConfig.lessonIds.some((id) => String(id) === String(created.id))) {
        app.examConfig.lessonIds.push(created.id);
      }
      if (persist()) {
        showToast(trStr("toast_lesson_added", { name: created.name, title: created.title, n: created.exercise_count }));
      }
      app.allVocabFlat = buildAllVocabFlat();
      closeOverlay();
      app.lessonsFilter = "all";
      renderLessonsView();
      break;
    }

    // Lesson Sheet
    case "sheet-start": {
      const lid = parseLessonId(el.dataset.lessonId);
      closeOverlay();
      startLessonSession(lid, { mistakesOnly: false });
      navigate(`#/lesson/${encodeURIComponent(lid)}`);
      break;
    }
    case "sheet-mistakes": {
      const lid = parseLessonId(el.dataset.lessonId);
      closeOverlay();
      startLessonSession(lid, { mistakesOnly: true });
      navigate(`#/lesson/${encodeURIComponent(lid)}`);
      break;
    }
    case "sheet-sources": {
      const lid = parseLessonId(el.dataset.lessonId);
      openLessonSourcesModal(lid, "exercises");
      break;
    }
    case "sheet-theory":
      openLessonTheoryModal(parseLessonId(el.dataset.lessonId));
      break;
    case "sheet-vocab": {
      const lid = el.dataset.lessonId;
      closeOverlay();
      app.vocab.subtab = "cards";
      app.vocab.lessonFilter = String(lid);
      rebuildVocabDeck();
      navigate("#/vocab");
      break;
    }
    case "sheet-export-lesson": {
      const lid = parseLessonId(el.dataset.lessonId);
      const l = getLessonMeta(lid);
      if (!l || !l.is_custom) break;
      const safeName = l.title.replace(/[^a-zA-Zа-яА-ЯёЁіїєґІЇЄҐ0-9_-]+/g, "_").slice(0, 40) || "lesson";
      downloadTextFile(`polyglot-${safeName}.json`, serializeFullLessonJson(l), "application/json;charset=utf-8");
      showToast(trStr("toast_lesson_exported"));
      break;
    }
    case "sheet-delete-lesson": {
      const lid = parseLessonId(el.dataset.lessonId);
      const l = getLessonMeta(lid);
      if (!l || !l.is_custom) break;
      if (!window.confirm(trStr("confirm_delete_lesson", { name: l.name, title: l.title }))) break;
      deleteCustomLesson(app.state, lid);
      app.examConfig.lessonIds = app.examConfig.lessonIds.filter((id) => String(id) !== String(lid));
      persist();
      app.allVocabFlat = buildAllVocabFlat();
      closeOverlay();
      renderLessonsView();
      showToast(trStr("toast_lesson_deleted", { name: l.name }));
      break;
    }
    case "sheet-reset": {
      const lid = parseLessonId(el.dataset.lessonId);
      if (window.confirm(trStr("confirm_reset_lesson"))) {
        resetLessonProgress(app.state, lid);
        persist();
        closeOverlay();
        renderLessonsView();
        showToast(trStr("toast_lesson_reset"));
      }
      break;
    }

    // Trainer actions
    case "toggle-trainer-filters":
      app.trainer.filtersOpen = !app.trainer.filtersOpen;
      renderTrainerView();
      break;
    case "set-tr-filter": {
      const kind = el.dataset.kind;
      const val = el.dataset.val;
      if (kind === "mistakesOnly") app.trainer.filter.mistakesOnly = val === "true";
      else if (kind === "time") app.trainer.filter.time = val;
      else if (kind === "form") app.trainer.filter.form = val;
      pickNextTrainerExercise();
      renderTrainerView();
      break;
    }
    case "reset-tr-filters":
      app.trainer.filter = { mistakesOnly: false, time: "all", form: "all" };
      pickNextTrainerExercise();
      renderTrainerView();
      break;
    case "toggle-trainer-mode":
      clearAutoNext();
      app.trainer.mode = app.trainer.mode === "tiles" ? "keyboard" : "tiles";
      app.trainer.chosenTileIds = [];
      app.trainer.usedTileIds = new Set();
      app.trainer.kbValue = "";
      app.trainer.kbHintText = "";
      renderTrainerView();
      break;
    case "open-current-hint":
      openCurrentHintModal();
      break;
    case "tr-add-tile": {
      if (app.trainer.checked) break;
      const tid = Number(el.dataset.tileId);
      if (app.trainer.usedTileIds.has(tid)) break;
      app.trainer.usedTileIds.add(tid);
      app.trainer.chosenTileIds.push(tid);
      if (
        app.state.settings.auto_check &&
        app.trainer.chosenTileIds.length === app.trainer.defaultTileCount
      ) {
        checkTrainerAnswer();
      } else {
        renderTrainerView();
      }
      break;
    }
    case "tr-remove-tile": {
      if (app.trainer.checked) break;
      const tid = Number(el.dataset.tileId);
      app.trainer.usedTileIds.delete(tid);
      app.trainer.chosenTileIds = app.trainer.chosenTileIds.filter((x) => x !== tid);
      renderTrainerView();
      break;
    }
    case "tr-undo":
      if (app.trainer.checked || app.trainer.chosenTileIds.length === 0) break;
      app.trainer.usedTileIds.delete(app.trainer.chosenTileIds.pop());
      renderTrainerView();
      break;
    case "tr-toggle-source": {
      const lid = app.trainer.lessonId;
      const srcId = el.dataset.sourceId;
      const active = getLessonActiveSources(app.state, lid).exercises;
      let builtin = active.builtin;
      let packIds = active.pack_ids.slice();
      if (srcId === "builtin") {
        builtin = !builtin;
      } else if (packIds.includes(srcId)) {
        packIds = packIds.filter((id) => id !== srcId);
      } else {
        packIds.push(srcId);
      }
      if (!builtin && packIds.length === 0) {
        showToast(trStr("toast_keep_one_ex_source"));
        break;
      }
      setLessonActiveSources(app.state, lid, "exercises", { builtin, pack_ids: packIds });
      persist();
      pickNextTrainerExercise();
      renderTrainerView();
      break;
    }
    case "tr-first-letter": {
      if (app.trainer.currentItem) {
        app.trainer.kbHintText = getFirstLetterHint(app.trainer.currentItem.engRaw);
        renderTrainerView();
      }
      break;
    }
    case "tr-check":
      checkTrainerAnswer();
      break;
    case "tr-next":
      pickNextTrainerExercise();
      renderTrainerView();
      break;

    // Exam actions
    case "exam-preset": {
      const p = el.dataset.preset;
      const all = getAllLessons();
      if (p === "all") app.examConfig.lessonIds = all.map((l) => l.id);
      else if (p === "custom") app.examConfig.lessonIds = all.filter((l) => l.is_custom).map((l) => l.id);
      else if (p === "weak") {
        const weak = all
          .filter((l) => computeLessonStats(app.state, l.id).score < 4.5)
          .map((l) => l.id);
        app.examConfig.lessonIds = weak;
      } else {
        app.examConfig.lessonIds = all.filter((l) => !l.is_custom && l.source === p).map((l) => l.id);
      }
      renderExamView();
      break;
    }
    case "exam-set-count":
      app.examConfig.count = el.dataset.val;
      renderExamView();
      break;
    case "exam-set-mode":
      app.examConfig.mode = el.dataset.val;
      renderExamView();
      break;
    case "exam-start":
      startExamSession();
      break;
    case "exam-abort":
      if (window.confirm(trStr("exam_confirm_abort"))) {
        app.examSession = null;
        renderExamView();
      }
      break;
    case "exam-reset":
      app.examSession = null;
      renderExamView();
      break;
    case "ex-add-tile": {
      const ses = app.examSession;
      if (!ses || ses.checked) break;
      const tid = Number(el.dataset.tileId);
      if (ses.usedTileIds.has(tid)) break;
      ses.usedTileIds.add(tid);
      ses.chosenTileIds.push(tid);
      renderExamRunner();
      break;
    }
    case "ex-remove-tile": {
      const ses = app.examSession;
      if (!ses || ses.checked) break;
      const tid = Number(el.dataset.tileId);
      ses.usedTileIds.delete(tid);
      ses.chosenTileIds = ses.chosenTileIds.filter((x) => x !== tid);
      renderExamRunner();
      break;
    }
    case "ex-undo": {
      const ses = app.examSession;
      if (!ses || ses.checked || ses.chosenTileIds.length === 0) break;
      ses.usedTileIds.delete(ses.chosenTileIds.pop());
      renderExamRunner();
      break;
    }
    case "ex-first-letter": {
      const ses = app.examSession;
      const q = ses.questions[ses.qIdx];
      ses.kbHintText = getFirstLetterHint(q.engRaw);
      renderExamRunner();
      break;
    }
    case "ex-check":
      checkExamAnswer();
      break;
    case "ex-next": {
      const ses = app.examSession;
      if (ses.qIdx >= ses.questions.length - 1) {
        finishExam();
      } else {
        ses.qIdx += 1;
        prepareCurrentExamQuestion();
        renderExamRunner();
      }
      break;
    }

    // Vocab actions
    case "vocab-subtab":
      app.vocab.subtab = el.dataset.tab;
      if (app.vocab.subtab === "cards" && app.vocab.deck.length === 0) {
        rebuildVocabDeck();
      }
      renderVocabView();
      break;
    case "vocab-flip":
      if (e.target.closest("[data-action='speak-text']")) break;
      app.vocab.flipped = !app.vocab.flipped;
      const fc = document.querySelector(".flashcard");
      if (fc) fc.classList.toggle("flipped", app.vocab.flipped);
      break;
    case "vocab-rate": {
      const known = el.dataset.known === "true";
      const card = app.vocab.deck[app.vocab.deckIdx];
      if (!card) break;
      recordVocabReviewByKey(app.state, card.srsKey, known);
      persist();
      if (!known) {
        app.vocab.deck.splice(Math.min(app.vocab.deck.length, app.vocab.deckIdx + 4), 0, card);
      }
      app.vocab.deckIdx += 1;
      app.vocab.flipped = false;
      renderVocabView();
      break;
    }
    case "vocab-reshuffle":
      rebuildVocabDeck();
      renderVocabView();
      break;

    // Custom Packs & Sources Modal
    case "vocab-new-pack": {
      openCreatePackModal(STANDALONE_PACK_KEY, "vocab", false, { fromVocab: true });
      break;
    }
    case "vocab-edit-pack": {
      openEditPackModal(el.dataset.ownerKey, "vocab", el.dataset.packId, -1, true);
      break;
    }
    case "vocab-export-pack": {
      const ownerKey = el.dataset.ownerKey;
      const packId = el.dataset.packId;
      const fmt = el.dataset.fmt || "json";
      const pack = getLessonVocabPacks(app.state, ownerKey).find((p) => p.id === packId);
      if (!pack) break;
      const safeName = pack.name.replace(/[^a-zA-Zа-яА-ЯёЁіїєґІЇЄҐ0-9_-]+/g, "_").slice(0, 40) || "cards";
      if (fmt === "csv") {
        downloadTextFile(`polyglot-cards-${safeName}.csv`, serializeVocabPackCsv(pack), "text/csv;charset=utf-8");
      } else {
        downloadTextFile(`polyglot-cards-${safeName}.json`, serializeVocabPackJson(pack), "application/json;charset=utf-8");
      }
      showToast(trStr("toast_exported_fmt", { fmt: fmt.toUpperCase() }));
      break;
    }
    case "vocab-delete-pack": {
      const ownerKey = el.dataset.ownerKey;
      const packId = el.dataset.packId;
      const pack = getLessonVocabPacks(app.state, ownerKey).find((p) => p.id === packId);
      if (!pack) break;
      if (!window.confirm(trStr("confirm_delete_vocab_pack", { name: pack.name }))) break;
      deleteVocabPack(app.state, ownerKey, packId);
      persist();
      app.vocab.lessonFilter = "due";
      rebuildVocabDeck();
      renderVocabView();
      showToast(trStr("toast_pack_deleted", { name: pack.name }));
      break;
    }
    case "pm-tab": {
      if (!app.packModal) break;
      openLessonSourcesModal(app.packModal.lessonId, el.dataset.tab);
      break;
    }
    case "pm-open-create": {
      if (!app.packModal) break;
      openCreatePackModal(app.packModal.lessonId, app.packModal.tab, false, { fromVocab: false });
      break;
    }
    case "pm-back-sources": {
      if (!app.packModal) break;
      const { lessonId, tab, fromVocab } = app.packModal;
      refreshAfterSourceChange(lessonId);
      if (fromVocab || String(lessonId) === STANDALONE_PACK_KEY) {
        closeOverlay();
        renderVocabView();
      } else {
        openLessonSourcesModal(lessonId, tab);
      }
      break;
    }
    case "pm-trigger-file":
      $packFileInput.click();
      break;
    case "pm-create-empty": {
      if (!app.packModal) break;
      const pm = app.packModal;
      const nameEl = document.getElementById("pm-draft-name");
      const ownerEl = document.getElementById("pm-owner-select");
      if (nameEl) pm.draftName = nameEl.value;
      if (ownerEl) pm.lessonId = ownerEl.value === STANDALONE_PACK_KEY ? STANDALONE_PACK_KEY : parseLessonId(ownerEl.value);
      const packName = pm.draftName.trim() || trStr("pm_target_standalone");
      const created = addVocabPack(app.state, pm.lessonId, packName, [], { autoEnable: true });
      persist();
      if (pm.fromVocab || String(pm.lessonId) === STANDALONE_PACK_KEY) {
        app.vocab.lessonFilter = `pack:${created.id}`;
      }
      refreshAfterSourceChange(pm.lessonId);
      openEditPackModal(pm.lessonId, "vocab", created.id, -1, pm.fromVocab);
      showToast(trStr("toast_empty_deck_created", { name: packName }));
      break;
    }
    case "pm-fill-sample": {
      if (!app.packModal) break;
      const pm = app.packModal;
      const nameEl = document.getElementById("pm-draft-name");
      if (nameEl) pm.draftName = nameEl.value;
      const isEx = pm.tab === "exercises";
      const samples = getPackSamples(getLang());
      pm.draftText = isEx ? samples.exercisesText : samples.vocabText;
      if (!pm.draftName.trim()) {
        pm.draftName = getLang() === "uk" ? (isEx ? "Приклад: Робота" : "Приклад: Словник") : (isEx ? "Пример: Работа" : "Пример: Словарь");
      }
      pm.preview = isEx ? parseExercisesText(pm.draftText) : parseVocabText(pm.draftText);
      openCreatePackModal(pm.lessonId, pm.tab, true);
      break;
    }
    case "pm-run-preview": {
      if (!app.packModal) break;
      const pm = app.packModal;
      const nameEl = document.getElementById("pm-draft-name");
      const textEl = document.getElementById("pm-draft-text");
      const ownerEl = document.getElementById("pm-owner-select");
      if (nameEl) pm.draftName = nameEl.value;
      if (textEl) pm.draftText = textEl.value;
      if (ownerEl) pm.lessonId = ownerEl.value === STANDALONE_PACK_KEY ? STANDALONE_PACK_KEY : parseLessonId(ownerEl.value);
      pm.preview = pm.tab === "exercises" ? parseExercisesText(pm.draftText) : parseVocabText(pm.draftText);
      if (!pm.draftName.trim() && pm.preview.name) pm.draftName = pm.preview.name;
      openCreatePackModal(pm.lessonId, pm.tab, true);
      break;
    }
    case "pm-save-new": {
      if (!app.packModal) break;
      const pm = app.packModal;
      const nameEl = document.getElementById("pm-draft-name");
      const textEl = document.getElementById("pm-draft-text");
      const ownerEl = document.getElementById("pm-owner-select");
      if (nameEl) pm.draftName = nameEl.value;
      if (textEl) pm.draftText = textEl.value;
      if (ownerEl) pm.lessonId = ownerEl.value === STANDALONE_PACK_KEY ? STANDALONE_PACK_KEY : parseLessonId(ownerEl.value);
      const isEx = pm.tab === "exercises";
      const parsed = isEx ? parseExercisesText(pm.draftText) : parseVocabText(pm.draftText);
      if (!parsed.ok) {
        pm.preview = parsed;
        openCreatePackModal(pm.lessonId, pm.tab, true);
        break;
      }
      const packName = pm.draftName.trim() || trStr("pm_custom_pack_tag");
      let created;
      if (isEx) {
        created = addExercisePack(app.state, pm.lessonId, packName, parsed.items, { autoEnable: true });
      } else {
        created = addVocabPack(app.state, pm.lessonId, packName, parsed.words, { autoEnable: true });
      }
      if (persist()) {
        const count = isEx ? parsed.items.length : parsed.words.length;
        showToast(trStr("toast_saved_pack", { name: packName, n: count }));
      }
      if (!isEx && (pm.fromVocab || String(pm.lessonId) === STANDALONE_PACK_KEY)) {
        app.vocab.subtab = "cards";
        app.vocab.lessonFilter = `pack:${created.id}`;
        rebuildVocabDeck();
        closeOverlay();
        renderVocabView();
      } else {
        refreshAfterSourceChange(pm.lessonId);
        openLessonSourcesModal(pm.lessonId, pm.tab);
      }
      break;
    }
    case "pm-open-edit": {
      if (!app.packModal) break;
      openEditPackModal(app.packModal.lessonId, app.packModal.tab, el.dataset.packId, -1);
      break;
    }
    case "pm-export": {
      if (!app.packModal) break;
      const { lessonId, tab } = app.packModal;
      const packId = el.dataset.packId;
      const fmt = el.dataset.fmt || "json";
      const isEx = tab === "exercises";
      const packs = isEx ? getLessonExercisePacks(app.state, lessonId) : getLessonVocabPacks(app.state, lessonId);
      const pack = packs.find((p) => p.id === packId);
      if (!pack) break;
      const safeName = pack.name.replace(/[^a-zA-Zа-яА-ЯёЁіїєґІЇЄҐ0-9_-]+/g, "_").slice(0, 40) || "pack";
      if (fmt === "csv") {
        const content = isEx ? serializeExercisePackCsv(pack) : serializeVocabPackCsv(pack);
        downloadTextFile(`polyglot-L${lessonId}-${safeName}.csv`, content, "text/csv;charset=utf-8");
      } else {
        const content = isEx ? serializeExercisePackJson(pack) : serializeVocabPackJson(pack);
        downloadTextFile(`polyglot-L${lessonId}-${safeName}.json`, content, "application/json;charset=utf-8");
      }
      showToast(trStr("toast_exported_fmt", { fmt: fmt.toUpperCase() }));
      break;
    }
    case "pm-delete": {
      if (!app.packModal) break;
      const { lessonId, tab } = app.packModal;
      const packId = el.dataset.packId;
      const isEx = tab === "exercises";
      const packs = isEx ? getLessonExercisePacks(app.state, lessonId) : getLessonVocabPacks(app.state, lessonId);
      const pack = packs.find((p) => p.id === packId);
      if (!pack) break;
      if (!window.confirm(trStr("confirm_delete_pack", { name: pack.name }))) break;
      if (isEx) deleteExercisePack(app.state, lessonId, packId);
      else deleteVocabPack(app.state, lessonId, packId);
      persist();
      refreshAfterSourceChange(lessonId);
      openLessonSourcesModal(lessonId, tab);
      showToast(trStr("toast_pack_deleted", { name: pack.name }));
      break;
    }

    // In-UI Pack Editor
    case "pe-rename": {
      if (!app.packModal?.editingPackId) break;
      const { lessonId, tab, editingPackId } = app.packModal;
      const inp = document.getElementById("pe-pack-name");
      const newName = inp ? inp.value.trim() : "";
      if (!newName) {
        showToast(trStr("toast_enter_pack_name"));
        break;
      }
      if (tab === "exercises") updateExercisePack(app.state, lessonId, editingPackId, { name: newName });
      else updateVocabPack(app.state, lessonId, editingPackId, { name: newName });
      persist();
      refreshAfterSourceChange(lessonId);
      openEditPackModal(lessonId, tab, editingPackId, -1, app.packModal.fromVocab);
      showToast(trStr("toast_name_saved"));
      break;
    }
    case "pe-add-item": {
      if (!app.packModal?.editingPackId) break;
      const { lessonId, tab, editingPackId } = app.packModal;
      const isEx = tab === "exercises";
      const eng = document.getElementById("pe-add-eng")?.value.trim() || "";
      const rus = document.getElementById("pe-add-rus")?.value.trim() || "";
      if (isEx) {
        const altsRaw = document.getElementById("pe-add-alts")?.value || "";
        const alts = altsRaw.split("|").map((x) => x.trim()).filter(Boolean);
        const tm = document.getElementById("pe-add-time")?.value || "";
        const fm = document.getElementById("pe-add-form")?.value || "";
        const v = validateSingleExercise(eng, rus, { a: alts, t: tm, f: fm });
        if (!v.ok) {
          showToast(trStr("pm_preview_err", { err: v.reason }), 3500);
          break;
        }
        const pack = getLessonExercisePacks(app.state, lessonId).find((p) => p.id === editingPackId);
        if (!pack) break;
        updateExercisePack(app.state, lessonId, editingPackId, { items: [...pack.items, v.tuple] });
      } else {
        if (!eng || !rus) {
          showToast(trStr("toast_fill_word_trans"));
          break;
        }
        const group = document.getElementById("pe-add-group")?.value.trim() || "";
        const pack = getLessonVocabPacks(app.state, lessonId).find((p) => p.id === editingPackId);
        if (!pack) break;
        const entry = group ? { e: eng, r: rus, group } : { e: eng, r: rus };
        updateVocabPack(app.state, lessonId, editingPackId, { words: [...pack.words, entry] });
      }
      persist();
      refreshAfterSourceChange(lessonId);
      openEditPackModal(lessonId, tab, editingPackId, -1, app.packModal.fromVocab);
      showToast(trStr("toast_added"));
      break;
    }
    case "pe-edit-item": {
      if (!app.packModal?.editingPackId) break;
      openEditPackModal(app.packModal.lessonId, app.packModal.tab, app.packModal.editingPackId, Number(el.dataset.idx), app.packModal.fromVocab);
      break;
    }
    case "pe-cancel-item": {
      if (!app.packModal?.editingPackId) break;
      openEditPackModal(app.packModal.lessonId, app.packModal.tab, app.packModal.editingPackId, -1, app.packModal.fromVocab);
      break;
    }
    case "pe-save-item": {
      if (!app.packModal?.editingPackId) break;
      const { lessonId, tab, editingPackId } = app.packModal;
      const idx = Number(el.dataset.idx);
      const isEx = tab === "exercises";
      const eng = document.getElementById("pe-edit-eng")?.value.trim() || "";
      const rus = document.getElementById("pe-edit-rus")?.value.trim() || "";
      if (isEx) {
        const altsRaw = document.getElementById("pe-edit-alts")?.value || "";
        const alts = altsRaw.split("|").map((x) => x.trim()).filter(Boolean);
        const tm = document.getElementById("pe-edit-time")?.value || "";
        const fm = document.getElementById("pe-edit-form")?.value || "";
        const v = validateSingleExercise(eng, rus, { a: alts, t: tm, f: fm });
        if (!v.ok) {
          showToast(trStr("pm_preview_err", { err: v.reason }), 3500);
          break;
        }
        const pack = getLessonExercisePacks(app.state, lessonId).find((p) => p.id === editingPackId);
        if (!pack || !pack.items[idx]) break;
        const copy = pack.items.slice();
        copy[idx] = v.tuple;
        updateExercisePack(app.state, lessonId, editingPackId, { items: copy });
      } else {
        if (!eng || !rus) {
          showToast(trStr("toast_fill_word_trans"));
          break;
        }
        const group = document.getElementById("pe-edit-group")?.value.trim() || "";
        const pack = getLessonVocabPacks(app.state, lessonId).find((p) => p.id === editingPackId);
        if (!pack || !pack.words[idx]) break;
        const copy = pack.words.slice();
        copy[idx] = group ? { e: eng, r: rus, group } : { e: eng, r: rus };
        updateVocabPack(app.state, lessonId, editingPackId, { words: copy });
      }
      persist();
      refreshAfterSourceChange(lessonId);
      openEditPackModal(lessonId, tab, editingPackId, -1, app.packModal.fromVocab);
      showToast(trStr("toast_changes_saved"));
      break;
    }
    case "pe-del-item": {
      if (!app.packModal?.editingPackId) break;
      const { lessonId, tab, editingPackId } = app.packModal;
      const idx = Number(el.dataset.idx);
      const isEx = tab === "exercises";
      if (isEx) {
        const pack = getLessonExercisePacks(app.state, lessonId).find((p) => p.id === editingPackId);
        if (!pack) break;
        const copy = pack.items.filter((_, i) => i !== idx);
        updateExercisePack(app.state, lessonId, editingPackId, { items: copy });
      } else {
        const pack = getLessonVocabPacks(app.state, lessonId).find((p) => p.id === editingPackId);
        if (!pack) break;
        const copy = pack.words.filter((_, i) => i !== idx);
        updateVocabPack(app.state, lessonId, editingPackId, { words: copy });
      }
      persist();
      refreshAfterSourceChange(lessonId);
      openEditPackModal(lessonId, tab, editingPackId, -1, app.packModal.fromVocab);
      break;
    }

    // Reference accordion
    case "ref-toggle": {
      const id = el.dataset.refId;
      app.ref.openId = app.ref.openId === id ? null : id;
      renderRefView();
      break;
    }

    // Settings & Profile
    case "set-setting": {
      const k = el.dataset.key;
      const val = k === "tts_rate" ? Number(el.dataset.val) : el.dataset.val;
      app.state.settings[k] = val;
      persist();
      if (k === "theme") applyTheme();
      openSettingsModal();
      break;
    }
    case "test-tts":
      speak("Welcome to Polyglot. Let's practice English together.", {
        lang: app.state.settings.tts_lang,
        rate: app.state.settings.tts_rate,
      });
      break;
    case "check-sw-update":
      if (app.swRegistration) {
        app.swRegistration
          .update()
          .then(() => showToast(trStr("toast_sw_updated")))
          .catch(() => showToast(trStr("toast_sw_offline")));
      } else {
        showToast(trStr("toast_sw_inactive"));
      }
      break;
    case "export-backup":
      doExportBackup();
      break;
    case "trigger-import-backup":
      $backupInput.click();
      break;
    case "reset-all-progress": {
      if (!window.confirm(trStr("confirm_reset_all_1"))) break;
      if (!window.confirm(trStr("confirm_reset_all_2"))) break;
      const keepSettings = { ...app.state.settings };
      app.state = createDefaultState();
      app.state.settings = keepSettings;
      persist();
      closeOverlay();
      render();
      showToast(trStr("toast_all_reset"));
      break;
    }
  }
});

// Change events (checkboxes, selects, switches)
document.addEventListener("change", (e) => {
  const el = e.target;
  if (el.dataset.action === "pm-toggle-source" && app.packModal) {
    const { lessonId, tab } = app.packModal;
    const srcId = el.dataset.sourceId;
    const active = getLessonActiveSources(app.state, lessonId)[tab];
    let builtin = active.builtin;
    let packIds = active.pack_ids.slice();
    if (srcId === "builtin") {
      builtin = el.checked;
    } else if (el.checked) {
      if (!packIds.includes(srcId)) packIds.push(srcId);
    } else {
      packIds = packIds.filter((id) => id !== srcId);
    }
    if (!builtin && packIds.length === 0) {
      el.checked = true;
      showToast(
        tab === "exercises" ? trStr("toast_keep_one_ex_source") : trStr("toast_keep_one_vocab_source")
      );
      return;
    }
    setLessonActiveSources(app.state, lessonId, tab, { builtin, pack_ids: packIds });
    persist();
    refreshAfterSourceChange(lessonId);
    openLessonSourcesModal(lessonId, tab);
    return;
  }
  if (el.dataset.action === "toggle-setting") {
    app.state.settings[el.dataset.key] = el.checked;
    persist();
    return;
  }
  if (el.dataset.action === "exam-toggle-lesson") {
    const lid = parseLessonId(el.dataset.lessonId);
    const exists = app.examConfig.lessonIds.some((id) => String(id) === String(lid));
    if (el.checked && !exists) {
      app.examConfig.lessonIds.push(lid);
    } else if (!el.checked && exists) {
      app.examConfig.lessonIds = app.examConfig.lessonIds.filter((id) => String(id) !== String(lid));
    }
    renderExamView();
    return;
  }
  if (el.id === "pm-owner-select" && app.packModal) {
    app.packModal.lessonId = el.value === STANDALONE_PACK_KEY ? STANDALONE_PACK_KEY : parseLessonId(el.value);
    return;
  }
  if (el.id === "vocab-lesson-select") {
    app.vocab.lessonFilter = el.value;
    rebuildVocabDeck();
    renderVocabView();
    return;
  }
  if (el.id === "vocab-search-lesson") {
    app.vocab.searchLesson = el.value;
    renderVocabView();
  }
});

// Input events (keyboard answer, live search)
document.addEventListener("input", (e) => {
  const el = e.target;
  if (el.id === "lm-draft-text" && app.lessonModal) {
    app.lessonModal.draftText = el.value;
    return;
  }
  if (el.id === "pm-draft-name" && app.packModal) {
    app.packModal.draftName = el.value;
    return;
  }
  if (el.id === "pm-draft-text" && app.packModal) {
    app.packModal.draftText = el.value;
    return;
  }
  if (el.id === "kb-answer-input") {
    if (el.dataset.scope === "tr" && app.trainer) {
      app.trainer.kbValue = el.value;
    } else if (el.dataset.scope === "ex" && app.examSession) {
      app.examSession.kbValue = el.value;
    }
    return;
  }
  if (el.id === "vocab-search-input") {
    app.vocab.searchQuery = el.value;
    const pos = el.selectionStart;
    renderVocabView();
    const inp = document.getElementById("vocab-search-input");
    if (inp) {
      inp.focus();
      try { inp.setSelectionRange(pos, pos); } catch { /* ignore */ }
    }
    return;
  }
  if (el.id === "ref-verb-search") {
    app.ref.verbSearch = el.value;
    const pos = el.selectionStart;
    renderRefView();
    const inp = document.getElementById("ref-verb-search");
    if (inp) { inp.focus(); try { inp.setSelectionRange(pos, pos); } catch {} }
    return;
  }
  if (el.id === "ref-syn-search") {
    app.ref.synSearch = el.value;
    const pos = el.selectionStart;
    renderRefView();
    const inp = document.getElementById("ref-syn-search");
    if (inp) { inp.focus(); try { inp.setSelectionRange(pos, pos); } catch {} }
    return;
  }
  if (el.id === "ref-idiom-search") {
    app.ref.idiomSearch = el.value;
    const pos = el.selectionStart;
    renderRefView();
    const inp = document.getElementById("ref-idiom-search");
    if (inp) { inp.focus(); try { inp.setSelectionRange(pos, pos); } catch {} }
  }
});

// Keyboard shortcuts for desktop
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && app.overlayOpen) {
    closeOverlay();
    return;
  }

  const tag = (e.target.tagName || "").toLowerCase();
  const inField = tag === "input" || tag === "textarea" || tag === "select";

  if (app.route.view === "trainer" && app.trainer) {
    if (e.key === "Enter" && !app.overlayOpen) {
      if (app.trainer.checked) {
        e.preventDefault();
        pickNextTrainerExercise();
        renderTrainerView();
      } else if (
        (app.trainer.mode === "tiles" && app.trainer.chosenTileIds.length > 0) ||
        (app.trainer.mode === "keyboard" && app.trainer.kbValue.trim().length > 0)
      ) {
        e.preventDefault();
        checkTrainerAnswer();
      }
      return;
    }
    if (e.key === "Backspace" && !inField && !app.overlayOpen && app.trainer.mode === "tiles" && !app.trainer.checked) {
      if (app.trainer.chosenTileIds.length > 0) {
        e.preventDefault();
        app.trainer.usedTileIds.delete(app.trainer.chosenTileIds.pop());
        renderTrainerView();
      }
      return;
    }
    if (!inField && (e.key === "h" || e.key === "H" || e.key === "р" || e.key === "Р")) {
      if (app.overlayOpen) closeOverlay();
      else openCurrentHintModal();
      return;
    }
    if (!inField && (e.key === "r" || e.key === "R" || e.key === "к" || e.key === "К")) {
      if (app.trainer.checked && app.trainer.result) {
        speak(app.trainer.result.ok ? app.trainer.result.matchedCanonical : app.trainer.result.bestCanonical, {
          lang: app.state.settings.tts_lang,
          rate: app.state.settings.tts_rate,
        });
      }
    }
  }

  if (app.route.view === "exam" && app.examSession && !app.examSession.finished) {
    if (e.key === "Enter" && !app.overlayOpen) {
      if (app.examSession.checked) {
        e.preventDefault();
        if (app.examSession.qIdx >= app.examSession.questions.length - 1) finishExam();
        else {
          app.examSession.qIdx += 1;
          prepareCurrentExamQuestion();
          renderExamRunner();
        }
      } else {
        const q = app.examSession.questions[app.examSession.qIdx];
        if (
          (q.mode === "tiles" && app.examSession.chosenTileIds.length > 0) ||
          (q.mode === "keyboard" && app.examSession.kbValue.trim().length > 0)
        ) {
          e.preventDefault();
          checkExamAnswer();
        }
      }
    }
  }

  if (app.route.view === "vocab" && app.vocab.subtab === "cards" && !inField && !app.overlayOpen) {
    if (e.code === "Space") {
      e.preventDefault();
      app.vocab.flipped = !app.vocab.flipped;
      const fc = document.querySelector(".flashcard");
      if (fc) fc.classList.toggle("flipped", app.vocab.flipped);
    }
  }
});

// ─── Service Worker Registration ────────────────────────────────────────────

function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  const isLocal = location.hostname === "localhost" || location.hostname === "127.0.0.1";
  if (location.protocol !== "https:" && !isLocal) return;

  navigator.serviceWorker
    .register("./sw.js")
    .then((reg) => {
      app.swRegistration = reg;
      if (navigator.serviceWorker.controller || reg.active) {
        app.swOfflineReady = true;
        if (app.route.view === "lessons") renderLessonsView();
      }
      reg.addEventListener("updatefound", () => {
        const sw = reg.installing;
        if (!sw) return;
        sw.addEventListener("statechange", () => {
          if (sw.state === "activated") {
            app.swOfflineReady = true;
            if (app.route.view === "lessons") renderLessonsView();
            showToast(trStr("toast_sw_ready"));
          }
        });
      });
    })
    .catch(() => {
      // silent in restricted contexts
    });
}

// ─── Bootstrap ──────────────────────────────────────────────────────────────

async function boot() {
  applyTheme();
  applyLangDocumentMeta();
  initTts();
  requestPersistentStorage();

  try {
    const tasks = [
      fetch("./data/core.json"),
      fetch("./data/exercises.json"),
    ];
    if (getLang() === "uk") {
      tasks.push(fetch("./data/core.uk.json"), fetch("./data/exercises.uk.json"));
    }
    const [coreRes, exRes, ukCoreRes, ukExRes] = await Promise.all(tasks);
    if (!coreRes.ok || !exRes.ok) throw new Error("Failed to fetch data");
    app.core = await coreRes.json();
    app.exercises = await exRes.json();
    if (ukCoreRes?.ok && ukExRes?.ok) {
      app.ukData.core = await ukCoreRes.json();
      app.ukData.exercises = await ukExRes.json();
    }
    app.examConfig.lessonIds = getAllLessons().map((l) => l.id);
    app.allVocabFlat = buildAllVocabFlat();
  } catch (err) {
    $app.innerHTML = `
      <div class="boot-loader" style="padding:24px;text-align:center;">
        <h2 style="margin:0;color:var(--color-error);">${esc(trStr("boot_error_title"))}</h2>
        <p class="text-sm muted">${esc(trStr("boot_error_desc"))}</p>
        <button class="btn btn--primary" onclick="location.reload()">${esc(trStr("retry"))}</button>
      </div>
    `;
    return;
  }

  window.addEventListener("hashchange", onRouteChange);
  if (!location.hash) {
    const savedTab = app.state.active_tab || "lessons";
    location.replace(`#/${savedTab === "trainer" ? "lessons" : savedTab}`);
  }
  onRouteChange();
  registerServiceWorker();
}

boot();
