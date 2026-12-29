import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  parsePattern,
  normalizeTokens,
  checkAnswer,
  computeWordDiff,
  buildTileBank,
  renderHintHtml,
  getFirstLetterHint,
  formatTimeLabel,
  formatFormLabel,
} from "../js/engine.js";

import {
  SUPPORTED_LANGS,
  normalizeLang,
  t,
} from "../js/i18n.js";

import {
  createDefaultState,
  computeLessonStats,
  recordAnswer,
  resetLessonProgress,
  recordVocabReview,
  recordVocabReviewByKey,
  makeVocabKey,
  addVocabPack,
  updateVocabPack,
  deleteVocabPack,
  addExercisePack,
  updateExercisePack,
  deleteExercisePack,
  getCustomLessons,
  addCustomLesson,
  deleteCustomLesson,
  getGlobalStats,
  getLessonActiveSources,
  setLessonActiveSources,
  getLessonCustomSummary,
  exportBackupPayload,
  validateBackupPayload,
} from "../js/storage.js";

import {
  checkDslBalanced,
  parseVocabText,
  parseExercisesText,
  validateSingleExercise,
  serializeVocabPackJson,
  serializeVocabPackCsv,
  serializeExercisePackJson,
  serializeExercisePackCsv,
  SAMPLE_VOCAB_TEXT,
  SAMPLE_EXERCISES_TEXT,
  sanitizeLessonHtml,
  parseFullLessonJson,
  serializeFullLessonJson,
  SAMPLE_LESSON_JSON,
  getPackSamples,
} from "../js/packs.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const core = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "core.json"), "utf-8"));
const exercises = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "exercises.json"), "utf-8"));

function seededRng(seed = 42) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

test("parsePattern handles distractors, groups, options, and underscore omissions", () => {
  const p1 = parsePattern("I {will} study.");
  assert.deepEqual(p1.distractors, ["will"]);
  assert.deepEqual(p1.defaultTiles, ["I", "study"]);
  assert.equal(p1.canonicalAnswer, "I study.");

  const p2 = parsePattern("we [were not] here {in} yesterday.");
  assert.deepEqual(p2.distractors, ["in"]);
  assert.deepEqual(p2.defaultTiles, ["we", "were not", "here", "yesterday"]);

  const p3 = parsePattern("he hasn't answered (yet, _).");
  assert.equal(checkAnswer("He hasn't answered yet.", [p3.raw]).ok, true);
  assert.equal(checkAnswer("He hasn't answered.", [p3.raw]).ok, true);
  assert.equal(checkAnswer("He has not answered", [p3.raw]).ok, true);
});

test("parsePattern handles nested [...] inside (...) and (...) inside [...]", () => {
  const pNested1 = parsePattern("would you like to (see, watch) ([the film], a film, the movie, a movie)?");
  assert.equal(checkAnswer("would you like to see the film", [pNested1.raw]).ok, true);
  assert.equal(checkAnswer("would you like to watch a film", [pNested1.raw]).ok, true);
  assert.equal(checkAnswer("would you like to see the movie", [pNested1.raw]).ok, true);
  assert.equal(checkAnswer("would you like to watch a movie", [pNested1.raw]).ok, true);
  assert.equal(checkAnswer("would you like to read a book", [pNested1.raw]).ok, false);

  const pNested2 = parsePattern("he [won't be] sleeping [in (_, the) bed] [at 9] tomorrow.");
  assert.equal(checkAnswer("he won't be sleeping in bed at 9 tomorrow", [pNested2.raw]).ok, true);
  assert.equal(checkAnswer("he will not be sleeping in the bed at 9 tomorrow", [pNested2.raw]).ok, true);
  assert.equal(checkAnswer(["he", "won't be", "sleeping", "in bed", "at 9", "tomorrow"], [pNested2.raw]).ok, true);

  const pNested3 = parsePattern("we [won't be] telling [(the, _) news] (_, at, in) this time tomorrow.");
  assert.equal(checkAnswer("we will not be telling the news at this time tomorrow", [pNested3.raw]).ok, true);
  assert.equal(checkAnswer("we won't be telling news this time tomorrow", [pNested3.raw]).ok, true);
  assert.equal(checkAnswer("we won't be telling the news in this time tomorrow", [pNested3.raw]).ok, true);
});

test("checkAnswer handles contractions, apostrophes, hyphens, and percent", () => {
  assert.equal(checkAnswer("I don’t know.", ["I do not know."]).ok, true);
  assert.equal(checkAnswer("I do not know", ["I don't know."]).ok, true);
  assert.equal(checkAnswer("He won’t go", ["he will not go."]).ok, true);
  assert.equal(checkAnswer("She can't swim", ["she cannot swim."]).ok, true);
  assert.equal(checkAnswer("She can not swim", ["she cannot swim."]).ok, true);
  assert.equal(checkAnswer("She cannot swim", ["she can't swim."]).ok, true);
  assert.equal(checkAnswer("He's gone", ["he has gone."]).ok, true);
  assert.equal(checkAnswer("He's here", ["he is here."]).ok, true);
  assert.equal(checkAnswer("I'd like tea", ["I would like tea."]).ok, true);
  assert.equal(checkAnswer("I'd seen it", ["I had seen it."]).ok, true);
  assert.equal(checkAnswer("I want a round trip ticket", ["I want a [round-trip ticket]."]).ok, true);
  assert.equal(checkAnswer("Sales increased by 30%", ["Sales increased by 30 percent."]).ok, true);
  assert.equal(checkAnswer("Sales increased by 30 percent", ["Sales increased by 30%."]).ok, true);
  // Strict mode disables contractions equivalence
  assert.equal(checkAnswer("I don't know", ["I do not know."], { acceptContractions: false }).ok, false);
  // Boundary contraction across separate segments
  assert.equal(checkAnswer("I don't go", ["I do not go."]).ok, true);
});

test("normalizeTokens handles punctuation and typographic quotes", () => {
  assert.deepEqual(normalizeTokens("  Hello,   world! It’s a `test`—ok? "), ["hello", "world", "it's", "a", "test", "ok"]);
});

test("computeWordDiff detects same, missing, extra, and replace", () => {
  const diff = computeWordDiff(["i", "goes", "home", "now"], ["i", "go", "to", "home"]);
  const types = diff.map((d) => d.type);
  assert.ok(types.includes("same"));
  assert.ok(types.includes("replace"));
  assert.ok(types.includes("missing"));
  assert.ok(types.includes("extra"));
});

test("buildTileBank guarantees answer tiles and includes DSL distractors", () => {
  const wb = core.lessons[0].word_bank;
  const bank = buildTileBank("I {will} study English.", wb, { rng: seededRng(1) });
  assert.ok(bank.tiles.includes("I"));
  assert.ok(bank.tiles.includes("study"));
  assert.ok(bank.tiles.includes("English"));
  assert.ok(bank.tiles.includes("will"), "explicit {distractor} must be included");
  assert.ok(bank.tiles.length >= 8);
});

test("renderHintHtml substitutes all template placeholders and highlights .current cell", () => {
  const ref = core.reference;

  // help_verb
  const h1 = renderHintHtml(core.html_docs.help_verb, { t: "Past", f: "Question", v: "study" }, ref);
  assert.ok(!h1.includes("$verb"), "no leftover $verb placeholder");
  assert.ok(h1.includes("cell_31 current"), "Past Question cell must be highlighted");
  assert.ok(h1.includes("studied"), "verb past form must be inserted");

  // help_verb_wouldlike (uses cel_11/12/13)
  const h2 = renderHintHtml(core.html_docs.help_verb_wouldlike, { t: "Future", f: "Negative" }, ref);
  assert.ok(h2.includes("cel_13 current"), "cel_13 must be highlighted");

  // lesson11_hint
  const h3 = renderHintHtml(core.html_docs.lesson11_hint, { t: "Present", f: "Positive", m: "must", v: "go" }, ref);
  assert.ok(!h3.includes("$modal_verb") && !h3.includes("$verb"));
  assert.ok(h3.includes("cell_22 current"));
  assert.ok(h3.includes("must"));

  // lesson12_hint
  const h4 = renderHintHtml(core.html_docs.lesson12_hint, { t: "Present", f: "Positive", v: "study" }, ref);
  assert.ok(!h4.includes("$ving"));
  assert.ok(h4.includes("studying"));

  // lesson14_hint
  const h5 = renderHintHtml(core.html_docs.lesson14_hint, { v: "buy" }, ref);
  assert.ok(!h5.includes("$verb"));
  assert.ok(h5.includes("bought"));
  assert.ok(h5.includes("неправильный глагол"));

  // lesson6_hint_adjective
  const h6 = renderHintHtml(core.html_docs.lesson6_hint_adjective, { j: "Good" }, ref);
  assert.ok(!h6.includes("$EngAdjective") && !h6.includes("$RusAdjective"));
  assert.ok(h6.includes("better") && h6.includes("best"));

  // lesson13_hint_weather
  const h7 = renderHintHtml(core.html_docs.lesson13_hint_weather, { j13: "cloudy" }, ref);
  assert.ok(!h7.includes("$EngAdjective1"));
  assert.ok(h7.includes("cloudy"));

  // lesson13_hint_I_am_big
  const h8 = renderHintHtml(core.html_docs.lesson13_hint_I_am_big, {}, ref, "he isn't angry.");
  assert.ok(!/\$(young|old|angry|big|kind)\b/.test(h8), "no leftover L13 adjective placeholders");
  assert.ok(h8.includes('class="current">angry<'), "angry row should be highlighted");
});

test("getFirstLetterHint masks letters cleanly", () => {
  const hint = getFirstLetterHint("I always enjoy myself.");
  assert.ok(hint.startsWith("I  a"));
  assert.ok(hint.includes("•"));
});

test("storage calculates rolling 100-answer score, mistakes, SRS, and validates backups", () => {
  const st = createDefaultState();
  for (let i = 0; i < 90; i++) recordAnswer(st, 1, i, true);
  let stats = computeLessonStats(st, 1);
  assert.equal(stats.score, 4.5);
  assert.equal(stats.accuracy, 100);
  assert.equal(stats.mastered, true);

  for (let i = 90; i < 100; i++) recordAnswer(st, 1, i, false);
  stats = computeLessonStats(st, 1);
  assert.equal(stats.score, 4.5);
  assert.equal(stats.accuracy, 90);
  assert.equal(stats.mistakeCount, 10);

  // Rolling window eviction: 101st answer pushes out index 0 (which was 1)
  recordAnswer(st, 1, 90, true, { reviewMistakeMode: true });
  stats = computeLessonStats(st, 1);
  assert.equal(stats.windowCount, 100);
  assert.equal(stats.score, 4.5);
  assert.equal(stats.mistakeCount, 9);

  // SRS progression
  const srs1 = recordVocabReview(st, 1, "study", true, 1000);
  assert.equal(srs1.box, 1);
  const srs2 = recordVocabReview(st, 1, "study", false, 2000);
  assert.equal(srs2.box, 0);

  // Backup export & validation
  const backup = exportBackupPayload(st);
  const valid = validateBackupPayload(backup);
  assert.equal(valid.ok, true);
  assert.equal(valid.state.lessons["1"].mistakes.length, 9);

  const badApp = validateBackupPayload({ ...backup, app: "other-app" });
  assert.equal(badApp.ok, false);
  const badHist = validateBackupPayload({
    ...backup,
    state: { ...backup.state, lessons: { "1": { history: [1, 2, 0] } } },
  });
  assert.equal(badHist.ok, false);
});

test("STRESS TEST: every single exercise (~9,259) and every alt answer parses and self-checks in tiles & keyboard modes", () => {
  let totalExercises = 0;
  let totalAlts = 0;
  const failures = [];

  for (const lesson of core.lessons) {
    const lid = String(lesson.id);
    const exList = exercises.lessons[lid] || [];
    for (let i = 0; i < exList.length; i++) {
      const [engRaw, , meta = {}] = exList[i];
      const alts = meta.a || [];
      const allPatterns = [engRaw, ...alts];
      totalExercises++;

      const parsed = parsePattern(engRaw);
      // 1. Tiles mode self-check using defaultTiles
      const tileRes = checkAnswer(parsed.defaultTiles, allPatterns);
      if (!tileRes.ok) {
        failures.push(`L${lid}[${i}] tiles fail: raw="${engRaw}" tiles=${JSON.stringify(parsed.defaultTiles)}`);
      }
      // 2. Keyboard mode self-check using canonicalAnswer
      const kbRes = checkAnswer(parsed.canonicalAnswer, allPatterns);
      if (!kbRes.ok) {
        failures.push(`L${lid}[${i}] keyboard fail: raw="${engRaw}" canon="${parsed.canonicalAnswer}"`);
      }

      // 3. Every alternative answer self-checks
      for (let aIdx = 0; aIdx < alts.length; aIdx++) {
        totalAlts++;
        const altParsed = parsePattern(alts[aIdx]);
        const altTileRes = checkAnswer(altParsed.defaultTiles, allPatterns);
        const altKbRes = checkAnswer(altParsed.canonicalAnswer, allPatterns);
        if (!altTileRes.ok || !altKbRes.ok) {
          failures.push(`L${lid}[${i}] alt[${aIdx}] fail: alt="${alts[aIdx]}"`);
        }
      }

      // 4. Every hint key renders without throwing
      if (meta.h) {
        const tmpl = core.html_docs[meta.h];
        assert.ok(tmpl, `Missing hint template ${meta.h} for L${lid}[${i}]`);
        const rendered = renderHintHtml(tmpl, meta, core.reference, engRaw);
        assert.ok(rendered.length > 0);
      }

      if (failures.length >= 20) break;
    }
    if (failures.length >= 20) break;
  }

  assert.equal(failures.length, 0, `Stress test failures:\n${failures.join("\n")}`);
  assert.equal(totalExercises, 9259, `Expected 9259 total exercises, tested ${totalExercises}`);
  assert.ok(totalAlts >= 1036, `Expected >=1036 alts, tested ${totalAlts}`);
});

test("packs.js parses CSV/TXT/JSON vocab & exercise packs and catches DSL errors", () => {
  // Balanced DSL checks
  assert.equal(checkDslBalanced("I (love, like) [this book] {very}."), null);
  assert.ok(checkDslBalanced("I (love, like [this book]."));
  assert.ok(checkDslBalanced("I {will study."));

  // Sample templates parse cleanly with 0 skipped lines
  const vSample = parseVocabText(SAMPLE_VOCAB_TEXT);
  assert.equal(vSample.ok, true);
  assert.equal(vSample.words.length, 5);
  assert.equal(vSample.skipped.length, 0);

  const eSample = parseExercisesText(SAMPLE_EXERCISES_TEXT);
  assert.equal(eSample.ok, true);
  assert.equal(eSample.items.length, 3);
  assert.equal(eSample.skipped.length, 0);
  assert.equal(eSample.items[0][2].t, "Present");
  assert.equal(eSample.items[0][2].f, "Positive");
  assert.equal(eSample.items[2][2].a[0], "We will not miss the deadline.");

  // Skipped diagnostics
  const vMixed = parseVocabText("english;russian\napple; яблоко\nbadline\ncat - кот\ndog\tсобака");
  assert.equal(vMixed.ok, true);
  assert.equal(vMixed.words.length, 3);
  assert.equal(vMixed.skipped.length, 1);
  assert.equal(vMixed.skipped[0].line, 3);

  const eMixed = parseExercisesText("I {unclosed go.; Я иду.\nHe works.; Он работает.; наст; утв");
  assert.equal(eMixed.ok, true);
  assert.equal(eMixed.items.length, 1);
  assert.equal(eMixed.skipped.length, 1);
  assert.equal(eMixed.items[0][2].t, "Present");
  assert.equal(eMixed.items[0][2].f, "Positive");

  // Validate single exercise helper
  assert.equal(validateSingleExercise("She studies.", "Она учится.", { t: "Present", f: "Positive" }).ok, true);
  assert.equal(validateSingleExercise("She [studies.", "Она учится.").ok, false);

  // Serialization round-trip (JSON + CSV)
  const vPack = { id: "vp_1", name: "Test Vocab", words: vSample.words };
  assert.deepEqual(parseVocabText(serializeVocabPackJson(vPack)).words, vSample.words);
  assert.deepEqual(parseVocabText(serializeVocabPackCsv(vPack)).words, vSample.words);

  const ePack = { id: "ep_1", name: "Test Ex", items: eSample.items };
  assert.deepEqual(parseExercisesText(serializeExercisePackJson(ePack)).items, eSample.items);
  assert.deepEqual(parseExercisesText(serializeExercisePackCsv(ePack)).items, eSample.items);
});

test("storage handles custom packs CRUD, active sources, stable mistake keys, SRS isolation & backup round-trip", () => {
  const st = createDefaultState();

  const vp = addVocabPack(st, 1, "Work Words", [{ e: "deadline", r: "дедлайн", group: "Work" }]);
  const ep = addExercisePack(st, 1, "Work Phrases", [
    ["I meet deadlines.", "Я успеваю в сроки."],
    ["She works remotely.", "Она работает удалённо."],
  ]);

  // Auto-enabled in active_sources
  let active = getLessonActiveSources(st, 1);
  assert.equal(active.vocab.builtin, true);
  assert.deepEqual(active.vocab.pack_ids, [vp.id]);
  assert.deepEqual(active.exercises.pack_ids, [ep.id]);

  // Custom summary flag
  const sum = getLessonCustomSummary(st, 1);
  assert.equal(sum.hasCustomSources, true);
  assert.equal(sum.vocabPackCount, 1);
  assert.equal(sum.exercisePackCount, 1);

  // Toggle built-in off (custom only)
  setLessonActiveSources(st, 1, "exercises", { builtin: false, pack_ids: [ep.id] });
  assert.equal(getLessonActiveSources(st, 1).exercises.builtin, false);

  // Mix built-in numeric mistake key and custom pack string mistake key
  recordAnswer(st, 1, 5, false);
  recordAnswer(st, 1, `${ep.id}:1`, false);
  assert.deepEqual(st.lessons["1"].mistakes, [5, `${ep.id}:1`]);

  // Updating exercise pack to remove index 1 cleans orphaned mistake key
  updateExercisePack(st, 1, ep.id, { items: [["I meet deadlines.", "Я успеваю в сроки."]] });
  assert.deepEqual(st.lessons["1"].mistakes, [5]);

  // Custom vocab SRS key doesn't collide with built-in key
  const kBuiltin = makeVocabKey(1, "deadline");
  const kCustom = makeVocabKey(1, "deadline", vp.id);
  assert.notEqual(kBuiltin, kCustom);
  recordVocabReviewByKey(st, kCustom, true, 1000);
  assert.equal(st.vocab_srs[kCustom].box, 1);
  assert.equal(st.vocab_srs[kBuiltin], undefined);

  // Backup round-trip preserves custom_data, active_sources, and string mistake keys
  const backup = exportBackupPayload(st);
  const restored = validateBackupPayload(backup);
  assert.equal(restored.ok, true);
  assert.equal(restored.state.custom_data.vocab_packs["1"][0].name, "Work Words");
  assert.equal(restored.state.custom_data.exercise_packs["1"][0].items.length, 1);
  assert.equal(restored.state.lessons["1"].active_sources.exercises.builtin, false);

  // Resetting lesson score keeps custom packs & active_sources
  resetLessonProgress(st, 1);
  assert.equal(st.lessons["1"].history.length, 0);
  assert.equal(st.custom_data.exercise_packs["1"].length, 1);
  assert.equal(getLessonActiveSources(st, 1).exercises.builtin, false);

  // Deleting the only active pack auto-restores built-in and cleans SRS/mistakes
  updateVocabPack(st, 1, vp.id, { name: "Renamed" });
  assert.equal(st.custom_data.vocab_packs["1"][0].name, "Renamed");
  deleteVocabPack(st, 1, vp.id);
  assert.equal(st.vocab_srs[kCustom], undefined);
  assert.equal(getLessonActiveSources(st, 1).vocab.builtin, true);

  deleteExercisePack(st, 1, ep.id);
  assert.equal(getLessonActiveSources(st, 1).exercises.builtin, true);
});

test("full custom lesson import/export, HTML sanitization, CRUD, and backup round-trip", () => {
  // Sanitizer strips script/style/iframe/inline handlers/javascript URLs
  const dirty = `<h3>Ok</h3><script>alert(1)</script><style>body{}</style><p onclick="evil()">Hi</p><a href="javascript:alert(2)">link</a></br>`;
  const clean = sanitizeLessonHtml(dirty);
  assert.ok(!clean.includes("<script"));
  assert.ok(!clean.includes("<style"));
  assert.ok(!clean.includes("onclick"));
  assert.ok(!clean.includes("javascript:"));
  assert.ok(clean.includes("<br/>"));
  assert.ok(clean.includes("<h3>Ok</h3>"));

  // Sample AI lesson parses cleanly
  const res = parseFullLessonJson(SAMPLE_LESSON_JSON);
  assert.equal(res.ok, true);
  assert.equal(res.skipped.length, 0);
  assert.equal(res.lesson.exercises.length, 6);
  assert.equal(res.lesson.word_count, 5);
  assert.ok(res.lesson.about_html.includes("Second Conditional"));
  assert.ok(res.lesson.hint_html.includes("Past Simple"));

  // Invalid DSL line skipped without failing the whole lesson
  const partial = parseFullLessonJson(JSON.stringify({
    title: "Mixed Lesson",
    about_html: "<script>bad()</script><p>Theory</p>",
    exercises: [
      ["I {would} go.", "Я иду."],
      ["Broken [bracket.", "Сломано."],
    ],
  }));
  assert.equal(partial.ok, true);
  assert.equal(partial.lesson.exercises.length, 1);
  assert.equal(partial.skipped.length, 1);
  assert.ok(!partial.lesson.about_html.includes("<script"));

  // Storage CRUD + global stats + backup round-trip + cleanup on delete
  const st = createDefaultState();
  const created = addCustomLesson(st, res.lesson, { builtinCount: 22 });
  assert.equal(created.name, "Урок 23");
  assert.ok(created.id.startsWith("u_"));
  assert.equal(getCustomLessons(st).length, 1);

  recordAnswer(st, created.id, 0, true);
  recordVocabReviewByKey(st, `${created.id}:if`, true, 1000);
  assert.equal(st.last_lesson_id, created.id);
  const g = getGlobalStats(st, [1, 2, created.id]);
  assert.equal(g.totalAnswered, 1);

  // Round-trip export/import of individual lesson JSON
  const exported = serializeFullLessonJson(created);
  const reParsed = parseFullLessonJson(exported);
  assert.equal(reParsed.ok, true);
  assert.equal(reParsed.lesson.title, created.title);
  assert.equal(reParsed.lesson.exercises.length, 6);

  // Round-trip full backup
  const backup = exportBackupPayload(st);
  const restored = validateBackupPayload(backup);
  assert.equal(restored.ok, true);
  assert.equal(restored.state.custom_data.lessons.length, 1);
  assert.equal(restored.state.custom_data.lessons[0].id, created.id);
  assert.equal(restored.state.last_lesson_id, created.id);

  // Delete cleans lesson, progress, and SRS keys
  deleteCustomLesson(st, created.id);
  assert.equal(getCustomLessons(st).length, 0);
  assert.equal(st.lessons[created.id], undefined);
  assert.equal(st.vocab_srs[`${created.id}:if`], undefined);
  assert.equal(st.last_lesson_id, null);
});

test("i18n helpers normalize language, interpolate variables, and localize engine labels/hints", () => {
  assert.deepEqual(SUPPORTED_LANGS, ["ru", "uk"]);
  assert.equal(normalizeLang("uk"), "uk");
  assert.equal(normalizeLang("ru"), "ru");
  assert.equal(normalizeLang("en"), "ru");

  assert.equal(t("ru", "tab_lessons"), "Уроки");
  assert.equal(t("uk", "tab_exam"), "Іспит");
  assert.equal(t("uk", "tab_vocab"), "Словник");
  assert.equal(t("uk", "tab_ref"), "Довідник");
  assert.equal(t("uk", "mastered_ratio", { done: 5, total: 22 }), "5 / 22 засвоєно");

  assert.equal(formatTimeLabel("Future", "uk"), "Майбутнє");
  assert.equal(formatTimeLabel("Present", "uk"), "Теперішнє");
  assert.equal(formatTimeLabel("Past", "uk"), "Минуле");
  assert.equal(formatFormLabel("Question", "uk"), "Питання");
  assert.equal(formatFormLabel("Positive", "uk"), "Ствердження");
  assert.equal(formatFormLabel("Negative", "uk"), "Заперечення");

  const coreUk = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "core.uk.json"), "utf-8"));
  const mergedRefUk = {
    ...core.reference,
    verbs: core.reference.verbs.map((v) => ({ ...v, rus: coreUk.reference.verbs?.[v.base] || v.rus })),
    lesson13_adjectives: core.reference.lesson13_adjectives.map((a) => ({
      ...a,
      rus: coreUk.reference.lesson13_adjectives?.[a.name] || a.rus,
    })),
  };
  const tplUk = coreUk.html_docs["help_verb"];
  assert.ok(tplUk, "Ukrainian hint template help_verb should exist");
  const hintUk = renderHintHtml(
    tplUk,
    { t: "Present", f: "Question", v: "study", h: "help_verb" },
    mergedRefUk,
    "Do you study?",
    { lang: "uk" }
  );
  assert.ok(hintUk.includes("Питання"));
  assert.ok(hintUk.includes("study"));
  assert.ok(hintUk.includes("cell_21 current"));
  assert.ok(!/\$[a-zA-Z0-9_]+/.test(hintUk), "Rendered Ukrainian hint must not leave raw placeholders");

  const tpl14Uk = coreUk.html_docs["lesson14_hint"];
  const hint14Reg = renderHintHtml(tpl14Uk, { t: "Present", f: "Positive", v: "study" }, mergedRefUk, "", { lang: "uk" });
  const hint14Irreg = renderHintHtml(tpl14Uk, { t: "Present", f: "Positive", v: "see" }, mergedRefUk, "", { lang: "uk" });
  assert.ok(hint14Reg.includes("правильне дієслово"));
  assert.ok(hint14Irreg.includes("неправильне дієслово"));
  assert.equal(mergedRefUk.verbs.find((v) => v.base === "study")?.rus, "вивчати");
});

test("packs parser accepts Ukrainian time/form aliases and getPackSamples returns localized samples", () => {
  const ukSamples = getPackSamples("uk");
  assert.ok(ukSamples.vocabText.includes("покращувати"));
  assert.ok(ukSamples.exercisesText.includes("Перевіряю") || ukSamples.exercisesText.includes("перевіряю"));
  assert.ok(ukSamples.aiPrompt.includes("Українською") || ukSamples.aiPrompt.includes("українською"));
  assert.ok(ukSamples.lessonJson.includes("Second Conditional (уявні ситуації)"));

  const exRes = parseExercisesText(ukSamples.exercisesText);
  assert.equal(exRes.ok, true);
  assert.equal(exRes.skipped.length, 0);
  assert.equal(exRes.items.length, 3);
  assert.equal(exRes.items[0][2].t, "Present");
  assert.equal(exRes.items[0][2].f, "Positive");

  const customUk = parseExercisesText(
    "Do you work every day?; Ти працюєш щодня?; ; теп; пит\nHe {will} not come.; Він не прийде.; ; майб; зап\nThey traveled.; Вони подорожували.; ; мин; ств"
  );
  assert.equal(customUk.ok, true);
  assert.equal(customUk.skipped.length, 0);
  assert.deepEqual(
    customUk.items.map((x) => [x[2].t, x[2].f]),
    [
      ["Present", "Question"],
      ["Future", "Negative"],
      ["Past", "Positive"],
    ]
  );

  const vRes = parseVocabText(ukSamples.vocabText);
  assert.equal(vRes.ok, true);
  assert.equal(vRes.words.length, 5);
});

test("storage preserves settings.lang across defaults and backup round-trip", () => {
  const st = createDefaultState();
  assert.equal(st.settings.lang, "ru");
  st.settings.lang = "uk";
  recordAnswer(st, "1", 0, true);

  const backup = exportBackupPayload(st);
  const restored = validateBackupPayload(backup);
  assert.equal(restored.ok, true);
  assert.equal(restored.state.settings.lang, "uk");
  assert.equal(restored.state.lessons["1"].total_answered, 1);
  assert.deepEqual(restored.state.lessons["1"].history, [1]);
});

test("Ukrainian data overlays (core.uk.json & exercises.uk.json) match baseline structure and counts", () => {
  const coreUk = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "core.uk.json"), "utf-8"));
  const exercisesUk = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "exercises.uk.json"), "utf-8"));

  assert.equal(Object.keys(coreUk.lessons).length, 22);
  let totalUkVocab = 0;
  for (const lesson of core.lessons) {
    const id = String(lesson.id);
    const ukLesson = coreUk.lessons[id];
    assert.ok(ukLesson, `Missing UK lesson ${id}`);
    assert.ok(ukLesson.name && ukLesson.title, `Lesson ${id} missing name/title`);
    assert.equal(ukLesson.vocabulary.length, lesson.vocabulary.length, `Vocab sub-dict count mismatch in lesson ${id}`);
    for (let s = 0; s < lesson.vocabulary.length; s++) {
      const ruSub = lesson.vocabulary[s];
      const ukSub = ukLesson.vocabulary[s];
      assert.equal(ukSub.groups.length, ruSub.groups.length, `Group count mismatch in lesson ${id} sub ${s}`);
      for (let g = 0; g < ruSub.groups.length; g++) {
        const ruWords = ruSub.groups[g].words;
        const ukWords = ukSub.groups[g].words;
        assert.equal(ukWords.length, ruWords.length, `Word count mismatch in lesson ${id} g ${g}`);
        for (let i = 0; i < ruWords.length; i++) {
          assert.equal(ukWords[i].e, ruWords[i].e);
          assert.ok(String(ukWords[i].r || "").trim().length > 0);
          totalUkVocab++;
        }
      }
    }
  }
  assert.equal(totalUkVocab, 836);

  assert.equal(Object.keys(coreUk.html_docs).length, Object.keys(core.html_docs).length);
  for (const [key, ruHtml] of Object.entries(core.html_docs)) {
    const ukHtml = coreUk.html_docs[key];
    assert.ok(ukHtml && ukHtml.trim().length > 0, `Missing UK html doc ${key}`);
    const ruPlaceholders = new Set(ruHtml.match(/\$[a-zA-Z0-9_]+/g) || []);
    const ukPlaceholders = new Set(ukHtml.match(/\$[a-zA-Z0-9_]+/g) || []);
    assert.deepEqual([...ukPlaceholders].sort(), [...ruPlaceholders].sort(), `Placeholder mismatch in ${key}`);
  }

  assert.equal(coreUk.reference.day_phrases.length, core.reference.day_phrases.length);
  assert.equal(coreUk.reference.quotes.length, core.reference.quotes.length);

  let totalUkEx = 0;
  for (const [id, list] of Object.entries(exercises.lessons)) {
    const ukList = exercisesUk.lessons[id];
    assert.ok(Array.isArray(ukList), `Missing UK exercises for lesson ${id}`);
    assert.equal(ukList.length, list.length, `Exercise count mismatch in lesson ${id}`);
    for (let i = 0; i < ukList.length; i++) {
      assert.equal(typeof ukList[i], "string");
      assert.ok(ukList[i].trim().length > 0, `Empty UK exercise at lesson ${id}#${i}`);
      totalUkEx++;
    }
  }
  assert.equal(totalUkEx, 9259);
});
