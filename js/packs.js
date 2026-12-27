/**
 * Custom Vocabulary & Exercise Pack parser, validator, and serializer.
 * Pure ES6 module (zero DOM/storage dependencies) — works in browser & `node --test`.
 */

import { parsePattern } from "./engine.js";

const TIME_MAP = {
  future: "Future",
  fut: "Future",
  буд: "Future",
  будущее: "Future",
  present: "Present",
  pres: "Present",
  наст: "Present",
  настоящее: "Present",
  past: "Past",
  прош: "Past",
  прошедшее: "Past",
};

const FORM_MAP = {
  positive: "Positive",
  pos: "Positive",
  affirmative: "Positive",
  утв: "Positive",
  утверждение: "Positive",
  negative: "Negative",
  neg: "Negative",
  отр: "Negative",
  отрицание: "Negative",
  question: "Question",
  q: "Question",
  вопр: "Question",
  вопрос: "Question",
};

/**
 * Check balanced [], (), {} brackets in a DSL string.
 * Returns null if valid, or a Russian error message.
 */
export function checkDslBalanced(text) {
  const pairs = { "[": "]", "(": ")", "{": "}" };
  const closing = new Set(Object.values(pairs));
  const stack = [];
  for (const ch of String(text || "")) {
    if (pairs[ch]) {
      stack.push(pairs[ch]);
    } else if (closing.has(ch)) {
      if (stack.length === 0 || stack[stack.length - 1] !== ch) {
        return `лишняя закрывающая скобка «${ch}»`;
      }
      stack.pop();
    }
  }
  if (stack.length > 0) {
    return `не закрыта скобка (ожидается «${stack[stack.length - 1]}»)`;
  }
  return null;
}

function normalizeTime(raw) {
  if (!raw) return "";
  return TIME_MAP[String(raw).trim().toLowerCase()] || "";
}

function normalizeForm(raw) {
  if (!raw) return "";
  return FORM_MAP[String(raw).trim().toLowerCase()] || "";
}

/**
 * Strip surrounding CSV quotes if present.
 */
function unquote(str) {
  const s = String(str ?? "").trim();
  if (s.length >= 2 && s[0] === '"' && s[s.length - 1] === '"') {
    return s.slice(1, -1).replace(/""/g, '"').trim();
  }
  return s;
}

/**
 * Split a CSV/TSV/TXT line smartly.
 * Priority: semicolon `;` -> tab `\t` -> vertical bar `|` -> em/en dash `—`/`–` -> ` - `.
 */
function splitLineColumns(line) {
  if (line.includes(";")) {
    return line.split(";").map(unquote);
  }
  if (line.includes("\t")) {
    return line.split("\t").map(unquote);
  }
  if (line.includes("|")) {
    return line.split("|").map(unquote);
  }
  if (line.includes(" — ")) {
    return line.split(" — ").map(unquote);
  }
  if (line.includes(" – ")) {
    return line.split(" – ").map(unquote);
  }
  if (line.includes(" - ")) {
    return line.split(" - ").map(unquote);
  }
  return [unquote(line)];
}

function looksLikeVocabHeader(col0, col1) {
  const a = col0.toLowerCase();
  const b = col1.toLowerCase();
  return (
    ["eng", "english", "word", "слово", "английский", "en"].includes(a) &&
    ["rus", "russian", "translation", "перевод", "русский", "ru"].includes(b)
  );
}

function looksLikeExerciseHeader(col0, col1) {
  const a = col0.toLowerCase();
  const b = col1.toLowerCase();
  return (
    ["eng", "eng_raw", "english", "sentence", "phrase", "предложение", "фраза", "en"].includes(a) &&
    ["rus", "russian", "translation", "перевод", "русский", "ru"].includes(b)
  );
}

/**
 * Parse a vocabulary pack from raw text (JSON or TXT/CSV/TSV).
 *
 * Returns:
 *   { ok: boolean, name?: string, words: { e: string, r: string, group?: string }[], skipped: { line: number, text: string, reason: string }[], error?: string }
 */
export function parseVocabText(rawText) {
  const text = String(rawText || "").replace(/^\uFEFF/, "").trim();
  if (!text) {
    return { ok: false, words: [], skipped: [], error: "Пустой текст или файл." };
  }

  // Try JSON first if text starts with { or [
  if (text.startsWith("{") || text.startsWith("[")) {
    try {
      const parsed = JSON.parse(text);
      let name;
      let list;
      if (Array.isArray(parsed)) {
        list = parsed;
      } else if (parsed && typeof parsed === "object" && Array.isArray(parsed.words)) {
        name = typeof parsed.name === "string" ? parsed.name.trim() : undefined;
        list = parsed.words;
      } else {
        return {
          ok: false,
          words: [],
          skipped: [],
          error: "JSON словаря должен быть массивом слов или объектом с полем words.",
        };
      }

      const words = [];
      const skipped = [];
      list.forEach((item, idx) => {
        if (!item || typeof item !== "object") {
          skipped.push({ line: idx + 1, text: String(item), reason: "некорректная запись" });
          return;
        }
        const e = String(item.e ?? item.eng ?? item.english ?? item.word ?? "").trim();
        const r = String(item.r ?? item.rus ?? item.russian ?? item.translation ?? "").trim();
        const group = String(item.group ?? item.g ?? "").trim();
        if (!e || !r) {
          skipped.push({ line: idx + 1, text: JSON.stringify(item).slice(0, 60), reason: "нужны оба поля: слово и перевод" });
          return;
        }
        words.push(group ? { e, r, group } : { e, r });
      });

      return { ok: words.length > 0, name, words, skipped, error: words.length === 0 ? "Не найдено ни одного валидного слова." : undefined };
    } catch {
      return { ok: false, words: [], skipped: [], error: "Не удалось разобрать JSON (проверьте запятые и кавычки)." };
    }
  }

  // Line-based TXT/CSV/TSV
  const lines = text.split(/\r?\n/);
  const words = [];
  const skipped = [];

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i].trim();
    if (!rawLine || rawLine.startsWith("#")) continue;

    const cols = splitLineColumns(rawLine);
    if (cols.length < 2) {
      skipped.push({ line: i + 1, text: rawLine.slice(0, 60), reason: "не найден разделитель (;  Tab  —  -)" });
      continue;
    }

    const e = cols[0].trim();
    const r = cols[1].trim();
    const group = (cols[2] || "").trim();

    if (words.length === 0 && looksLikeVocabHeader(e, r)) {
      continue;
    }
    if (!e || !r) {
      skipped.push({ line: i + 1, text: rawLine.slice(0, 60), reason: "пустое слово или перевод" });
      continue;
    }
    words.push(group ? { e, r, group } : { e, r });
  }

  return {
    ok: words.length > 0,
    words,
    skipped,
    error: words.length === 0 ? "Не найдено ни одной валидной пары «слово; перевод»." : undefined,
  };
}

/**
 * Parse an exercise pack from raw text (JSON or TXT/CSV/TSV).
 *
 * Line format:
 *   eng_raw ; rus [; alt1 | alt2] [; time] [; form]
 *
 * Returns:
 *   { ok: boolean, name?: string, items: [string, string, object?][], skipped: { line: number, text: string, reason: string }[], error?: string }
 */
export function parseExercisesText(rawText) {
  const text = String(rawText || "").replace(/^\uFEFF/, "").trim();
  if (!text) {
    return { ok: false, items: [], skipped: [], error: "Пустой текст или файл." };
  }

  if (text.startsWith("{") || text.startsWith("[")) {
    try {
      const parsed = JSON.parse(text);
      let name;
      let list;
      if (Array.isArray(parsed)) {
        list = parsed;
      } else if (parsed && typeof parsed === "object" && Array.isArray(parsed.items)) {
        name = typeof parsed.name === "string" ? parsed.name.trim() : undefined;
        list = parsed.items;
      } else if (parsed && typeof parsed === "object" && Array.isArray(parsed.exercises)) {
        name = typeof parsed.name === "string" ? parsed.name.trim() : undefined;
        list = parsed.exercises;
      } else {
        return {
          ok: false,
          items: [],
          skipped: [],
          error: "JSON упражнений должен быть массивом или объектом с полем items.",
        };
      }

      const items = [];
      const skipped = [];
      list.forEach((entry, idx) => {
        let engRaw = "";
        let rus = "";
        let rawMeta = {};

        if (Array.isArray(entry)) {
          engRaw = String(entry[0] ?? "").trim();
          rus = String(entry[1] ?? "").trim();
          if (entry[2] && typeof entry[2] === "object") rawMeta = entry[2];
        } else if (entry && typeof entry === "object") {
          engRaw = String(entry.eng_raw ?? entry.eng ?? entry.english ?? "").trim();
          rus = String(entry.rus ?? entry.russian ?? entry.translation ?? "").trim();
          rawMeta = {
            a: entry.a ?? entry.alts ?? entry.alts_raw,
            t: entry.t ?? entry.time,
            f: entry.f ?? entry.form,
            v: entry.v ?? entry.verb,
            m: entry.m ?? entry.modal,
            h: entry.h ?? entry.hint,
          };
        } else {
          skipped.push({ line: idx + 1, text: String(entry).slice(0, 60), reason: "некорректная запись" });
          return;
        }

        const validated = validateSingleExercise(engRaw, rus, rawMeta);
        if (!validated.ok) {
          skipped.push({ line: idx + 1, text: (engRaw || rus).slice(0, 60), reason: validated.reason });
          return;
        }
        items.push(validated.tuple);
      });

      return {
        ok: items.length > 0,
        name,
        items,
        skipped,
        error: items.length === 0 ? "Не найдено ни одного валидного упражнения." : undefined,
      };
    } catch {
      return { ok: false, items: [], skipped: [], error: "Не удалось разобрать JSON (проверьте запятые и кавычки)." };
    }
  }

  // Line-based TXT/CSV/TSV
  const lines = text.split(/\r?\n/);
  const items = [];
  const skipped = [];

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i].trim();
    if (!rawLine || rawLine.startsWith("#")) continue;

    const cols = splitLineColumns(rawLine);
    if (cols.length < 2) {
      skipped.push({ line: i + 1, text: rawLine.slice(0, 60), reason: "не найден разделитель (;  Tab  —  -)" });
      continue;
    }

    const engRaw = cols[0].trim();
    const rus = cols[1].trim();
    if (items.length === 0 && looksLikeExerciseHeader(engRaw, rus)) {
      continue;
    }

    // Optional columns: [2]=alts (separated by |), [3]=time, [4]=form
    const rawAlts = cols[2]
      ? cols[2]
          .split("|")
          .map((x) => x.trim())
          .filter(Boolean)
      : [];
    const t = normalizeTime(cols[3]);
    const f = normalizeForm(cols[4]);

    // If user put time/form in column 2 when no alts exist (e.g. "I go.;Я иду.;Present;Positive")
    let alts = rawAlts;
    let time = t;
    let form = f;
    if (rawAlts.length === 1 && !time && normalizeTime(rawAlts[0])) {
      time = normalizeTime(rawAlts[0]);
      alts = [];
      if (cols[3] && normalizeForm(cols[3])) form = normalizeForm(cols[3]);
    } else if (rawAlts.length === 1 && !form && normalizeForm(rawAlts[0])) {
      form = normalizeForm(rawAlts[0]);
      alts = [];
    }

    const validated = validateSingleExercise(engRaw, rus, { a: alts, t: time, f: form });
    if (!validated.ok) {
      skipped.push({ line: i + 1, text: rawLine.slice(0, 60), reason: validated.reason });
      continue;
    }
    items.push(validated.tuple);
  }

  return {
    ok: items.length > 0,
    items,
    skipped,
    error: items.length === 0 ? "Не найдено ни одной валидной пары «предложение; перевод»." : undefined,
  };
}

/**
 * Validate a single exercise tuple and return compact [engRaw, rus, meta?].
 */
export function validateSingleExercise(engRaw, rus, rawMeta = {}) {
  const e = String(engRaw ?? "").trim();
  const r = String(rus ?? "").trim();
  if (!e || !r) {
    return { ok: false, reason: "пустое предложение или перевод" };
  }
  const dslErr = checkDslBalanced(e);
  if (dslErr) {
    return { ok: false, reason: `ошибка разметки: ${dslErr}` };
  }
  const parsed = parsePattern(e);
  if (parsed.defaultTokens.length === 0) {
    return { ok: false, reason: "в шаблоне не осталось слов ответа" };
  }

  const meta = {};
  const altsInput = Array.isArray(rawMeta.a) ? rawMeta.a : [];
  const validAlts = [];
  for (const alt of altsInput) {
    const aStr = String(alt ?? "").trim();
    if (!aStr) continue;
    const aErr = checkDslBalanced(aStr);
    if (aErr) {
      return { ok: false, reason: `ошибка в альтернативе «${aStr}»: ${aErr}` };
    }
    if (parsePattern(aStr).defaultTokens.length > 0) {
      validAlts.push(aStr);
    }
  }
  if (validAlts.length > 0) meta.a = validAlts;

  const t = normalizeTime(rawMeta.t) || (["Future", "Present", "Past"].includes(rawMeta.t) ? rawMeta.t : "");
  const f = normalizeForm(rawMeta.f) || (["Question", "Positive", "Negative"].includes(rawMeta.f) ? rawMeta.f : "");
  if (t) meta.t = t;
  if (f) meta.f = f;
  if (rawMeta.v && String(rawMeta.v).trim()) meta.v = String(rawMeta.v).trim();
  if (rawMeta.m && String(rawMeta.m).trim()) meta.m = String(rawMeta.m).trim();
  if (rawMeta.h && String(rawMeta.h).trim()) meta.h = String(rawMeta.h).trim();

  return {
    ok: true,
    tuple: Object.keys(meta).length > 0 ? [e, r, meta] : [e, r],
  };
}

// ─── Serializers (Export Individual Pack) ───────────────────────────────────

export function serializeVocabPackJson(pack) {
  return JSON.stringify(
    {
      type: "polyglot-vocab-pack",
      schema_version: 1,
      name: pack.name,
      words: pack.words,
    },
    null,
    2
  );
}

export function serializeVocabPackCsv(pack) {
  const lines = pack.words.map((w) => (w.group ? `${w.e}; ${w.r}; ${w.group}` : `${w.e}; ${w.r}`));
  return lines.join("\n");
}

export function serializeExercisePackJson(pack) {
  return JSON.stringify(
    {
      type: "polyglot-exercise-pack",
      schema_version: 1,
      name: pack.name,
      items: pack.items,
    },
    null,
    2
  );
}

export function serializeExercisePackCsv(pack) {
  return pack.items
    .map(([eng, rus, meta = {}]) => {
      const cols = [eng, rus];
      if (meta.a?.length || meta.t || meta.f) {
        cols.push((meta.a || []).join(" | "));
      }
      if (meta.t || meta.f) {
        cols.push(meta.t || "");
      }
      if (meta.f) {
        cols.push(meta.f || "");
      }
      return cols.join("; ");
    })
    .join("\n");
}

export const SAMPLE_VOCAB_TEXT = `# Формат: английское слово; перевод; группа (необязательно)
deadline; крайний срок; Работа
schedule; расписание; Работа
commute; добираться до работы; Повседневное
convenient; удобный; Прилагательные
improve; улучшать; Глаголы`;

export const SAMPLE_EXERCISES_TEXT = `# Формат: английский шаблон; русский перевод; альт1 | альт2; время; форма
# Поддерживаются скобки: {ловушка}  [одна плитка]  (вар1, вар2)
I always {am} check my schedule.; Я всегда проверяю своё расписание.; ; Present; Positive
Did you (finish, complete) the task [on time]?; Ты закончил задачу вовремя?; ; Past; Question
We [won't] miss the deadline.; Мы не пропустим дедлайн.; We will not miss the deadline.; Future; Negative`;

// ─── Full Lesson Import / Export (AI-Generated JSON) ────────────────────────

/**
 * Sanitize untrusted HTML from imported lesson JSON (safe in browser & Node).
 */
export function sanitizeLessonHtml(raw) {
  if (!raw || typeof raw !== "string") return "";
  let html = raw;
  // Remove comments and dangerous blocks
  html = html.replace(/<!--[\s\S]*?-->/g, "");
  html = html.replace(/<(script|style|iframe|object|embed|svg|form|input|button|textarea|select)\b[^>]*>[\s\S]*?<\/\1>/gi, "");
  html = html.replace(/<(script|style|iframe|object|embed|svg|link|meta|base)\b[^>]*\/?>/gi, "");
  // Remove inline event handlers (on*=...)
  html = html.replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");
  // Neutralize javascript:/vbscript:/data:text/html URLs in href/src
  html = html.replace(/\b(href|src)\s*=\s*(["'])\s*(?:javascript|vbscript|data\s*:\s*text\/html)[^"']*\2/gi, '$1="#"');
  // Normalize legacy </br>
  html = html.replace(/<\/br\s*>/gi, "<br/>");
  return html.trim();
}

function normalizeLessonVocabulary(rawVocab) {
  if (!Array.isArray(rawVocab) || rawVocab.length === 0) return [];

  // Already in native subdictionary format [{ id, title, groups: [{ name, words }] }]
  if (rawVocab[0] && Array.isArray(rawVocab[0].groups)) {
    return rawVocab
      .map((sub, idx) => ({
        id: String(sub.id || idx + 1),
        title: String(sub.title || "Новые слова").trim() || "Новые слова",
        groups: (sub.groups || [])
          .map((g) => ({
            name: String(g.name || "Слова").trim() || "Слова",
            words: (g.words || [])
              .filter((w) => w && typeof w === "object")
              .map((w) => ({
                e: String(w.e ?? w.eng ?? w.english ?? "").trim(),
                r: String(w.r ?? w.rus ?? w.russian ?? "").trim(),
              }))
              .filter((w) => w.e && w.r),
          }))
          .filter((g) => g.words.length > 0),
      }))
      .filter((sub) => sub.groups.length > 0);
  }

  // Flat list [{ e, r, group? }] -> convert to grouped subdictionary
  const byGroup = new Map();
  for (const w of rawVocab) {
    if (!w || typeof w !== "object") continue;
    const e = String(w.e ?? w.eng ?? w.english ?? w.word ?? "").trim();
    const r = String(w.r ?? w.rus ?? w.russian ?? w.translation ?? "").trim();
    if (!e || !r) continue;
    const gName = String(w.group ?? w.g ?? "Новые слова").trim() || "Новые слова";
    if (!byGroup.has(gName)) byGroup.set(gName, []);
    byGroup.get(gName).push({ e, r });
  }
  if (byGroup.size === 0) return [];
  return [
    {
      id: "1",
      title: "Новые слова",
      groups: [...byGroup.entries()].map(([name, words]) => ({ name, words })),
    },
  ];
}

function normalizeLessonWordBank(rawWb) {
  const out = { groups: [], items: [] };
  if (!rawWb || typeof rawWb !== "object") return out;
  if (Array.isArray(rawWb.groups)) {
    out.groups = rawWb.groups
      .filter((g) => Array.isArray(g))
      .map((g) => g.map((x) => String(x || "").trim()).filter(Boolean))
      .filter((g) => g.length > 0);
  }
  if (Array.isArray(rawWb.items)) {
    out.items = rawWb.items
      .filter((it) => it && typeof it === "object")
      .map((it) => ({
        k: String(it.k ?? it.key ?? "").trim(),
        v: Array.isArray(it.v ?? it.values)
          ? (it.v ?? it.values).map((x) => String(x || "").trim()).filter(Boolean)
          : [],
      }))
      .filter((it) => it.k && it.v.length > 0);
  }
  return out;
}

/**
 * Parse and validate a complete custom lesson JSON (e.g. generated by AI).
 * Returns { ok, lesson?, skipped, error? }.
 */
export function parseFullLessonJson(rawText) {
  const text = String(rawText || "").replace(/^\uFEFF/, "").trim();
  if (!text) {
    return { ok: false, skipped: [], error: "Пустой текст или файл." };
  }
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, skipped: [], error: "Не удалось разобрать JSON (проверьте скобки, запятые и кавычки)." };
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { ok: false, skipped: [], error: "Ожидается JSON-объект урока." };
  }

  const title = String(parsed.title || "").trim();
  if (!title) {
    return { ok: false, skipped: [], error: "Отсутствует обязательное поле «title» (тема урока)." };
  }

  const rawExercises = parsed.exercises ?? parsed.items;
  if (!Array.isArray(rawExercises) || rawExercises.length === 0) {
    return { ok: false, skipped: [], error: "Поле «exercises» должно быть непустым массивом упражнений." };
  }

  const exercises = [];
  const skipped = [];
  rawExercises.forEach((entry, idx) => {
    let engRaw = "";
    let rus = "";
    let rawMeta = {};
    if (Array.isArray(entry)) {
      engRaw = String(entry[0] ?? "").trim();
      rus = String(entry[1] ?? "").trim();
      if (entry[2] && typeof entry[2] === "object") rawMeta = entry[2];
    } else if (entry && typeof entry === "object") {
      engRaw = String(entry.eng_raw ?? entry.eng ?? entry.english ?? "").trim();
      rus = String(entry.rus ?? entry.russian ?? entry.translation ?? "").trim();
      rawMeta = {
        a: entry.a ?? entry.alts ?? entry.alts_raw,
        t: entry.t ?? entry.time,
        f: entry.f ?? entry.form,
        v: entry.v ?? entry.verb,
        m: entry.m ?? entry.modal,
        h: entry.h ?? entry.hint,
      };
    } else {
      skipped.push({ line: idx + 1, text: String(entry).slice(0, 60), reason: "некорректная запись" });
      return;
    }

    const v = validateSingleExercise(engRaw, rus, rawMeta);
    if (!v.ok) {
      skipped.push({ line: idx + 1, text: (engRaw || rus).slice(0, 60), reason: v.reason });
      return;
    }
    exercises.push(v.tuple);
  });

  if (exercises.length === 0) {
    return {
      ok: false,
      skipped,
      error: "Не найдено ни одного валидного упражнения.",
    };
  }

  const hints = {};
  if (parsed.hints && typeof parsed.hints === "object" && !Array.isArray(parsed.hints)) {
    for (const [k, v] of Object.entries(parsed.hints)) {
      if (typeof v === "string" && v.trim()) {
        hints[String(k).trim()] = sanitizeLessonHtml(v);
      }
    }
  }
  const hintHtml = typeof parsed.hint_html === "string" ? sanitizeLessonHtml(parsed.hint_html) : "";
  const aboutHtml = typeof parsed.about_html === "string" ? sanitizeLessonHtml(parsed.about_html) : "";
  const vocabulary = normalizeLessonVocabulary(parsed.vocabulary);
  const wordBank = normalizeLessonWordBank(parsed.word_bank);
  const wordCount = vocabulary.reduce(
    (sum, sub) => sum + sub.groups.reduce((gs, g) => gs + g.words.length, 0),
    0
  );

  const timesSet = new Set();
  const formsSet = new Set();
  for (const ex of exercises) {
    if (ex[2]?.t) timesSet.add(ex[2].t);
    if (ex[2]?.f) formsSet.add(ex[2].f);
  }

  const name = typeof parsed.name === "string" ? parsed.name.trim() : "";
  const tag = String(parsed.tag ?? parsed.source ?? "AI").trim().slice(0, 12) || "AI";

  return {
    ok: true,
    skipped,
    lesson: {
      name,
      title,
      source: tag,
      about_html: aboutHtml,
      hint_html: hintHtml,
      hints,
      vocabulary,
      word_bank: wordBank,
      exercises,
      exercise_count: exercises.length,
      word_count: wordCount,
      available_times: ["Future", "Present", "Past"].filter((t) => timesSet.has(t)),
      available_forms: ["Question", "Positive", "Negative"].filter((f) => formsSet.has(f)),
    },
  };
}

export function serializeFullLessonJson(lesson) {
  return JSON.stringify(
    {
      type: "polyglot-lesson",
      schema_version: 1,
      name: lesson.name,
      title: lesson.title,
      source: lesson.source || "AI",
      about_html: lesson.about_html || "",
      hint_html: lesson.hint_html || "",
      hints: lesson.hints || {},
      vocabulary: lesson.vocabulary || [],
      word_bank: lesson.word_bank || { groups: [], items: [] },
      exercises: lesson.exercises || [],
    },
    null,
    2
  );
}

export const AI_LESSON_PROMPT = `Сгенерируй один валидный JSON-файл урока для приложения «Полиглот + IELTS».
Верни ТОЛЬКО чистый JSON (без пояснений и без markdown-комментариев внутри JSON).

Тема урока: [ВСТАВЬТЕ ТЕМУ, например: Second Conditional и I wish]
Количество упражнений: [например: 40]
Количество слов в словаре: [например: 20]

Требуемая схема JSON:
{
  "type": "polyglot-lesson",
  "schema_version": 1,
  "title": "Краткое название темы на русском",
  "source": "AI",
  "about_html": "<h3>Заголовок</h3><p>Понятное объяснение правила на русском.</p><table class=\\"main\\"><tr><th>Случай</th><th>Формула</th><th>Пример</th></tr><tr><td>...</td><td><b>...</b></td><td>... <rus>перевод</rus></td></tr></table>",
  "hint_html": "<h4>Краткая шпаргалка</h4><p>Формула с <red>выделением</red> и примером.</p>",
  "hints": {
    "main_hint": "<h4>Подсказка</h4><p>...</p>"
  },
  "vocabulary": [
    { "e": "wish", "r": "желать, жалеть", "group": "Глаголы" }
  ],
  "word_bank": {
    "groups": [["if", "would", "were", "had"]],
    "items": [{ "k": "would", "v": ["will", "did", "was"] }]
  },
  "exercises": [
    [
      "If I (were, was) {will} rich, I [would buy] a house.",
      "Если бы я был богатым, я бы купил дом.",
      { "t": "Present", "f": "Positive", "a": ["If I were wealthy, I would buy a house."], "h": "main_hint" }
    ]
  ]
}

Правила DSL для поля exercises[i][0]:
- {слово} — слово-ловушка (distractor), НЕ входит в правильный ответ, попадёт в банк лишних плиток.
- [несколько слов] — группировка на одной плитке (например, [would be]).
- (вариант1, вариант2) — допустимые синонимы; _ означает необязательное слово, например (yet, _).
- Все скобки [], (), {} должны быть строго парными!
- Допустимые значения "t": "Future" | "Present" | "Past" (можно опустить).
- Допустимые значения "f": "Question" | "Positive" | "Negative" (можно опустить).
- "a" — массив альтернативных правильных ответов (необязательно).
- В HTML разрешены классы .main и теги <rus>серый перевод</rus>, <red>красный акцент</red>. Не используй <script> или стили.`;

export const SAMPLE_LESSON_JSON = JSON.stringify(
  {
    type: "polyglot-lesson",
    schema_version: 1,
    title: "Second Conditional (воображаемые ситуации)",
    source: "IELTS",
    about_html: `<h3>Second Conditional</h3>
<p>Используется для воображаемых или маловероятных ситуаций в настоящем и будущем.</p>
<table class="main">
  <tr><th>Условие (if-часть)</th><th>Результат</th></tr>
  <tr><td>If + <red>Past Simple</red> (V2 / were)</td><td><red>would + V</red></td></tr>
</table>
<p><b>Правило:</b> после <i>if</i> не ставьте <i>would</i>! С <i>I/he/she</i> в IELTS предпочтительно <b>were</b>: <i>If I <b>were</b> you, I <b>would</b> accept the offer.</i></p>`,
    hint_html: `<h4>Second Conditional — шпаргалка</h4>
<table class="main">
  <tr><td><b>If + Past Simple</b> <rus>(без would!)</rus></td><td><b>would / wouldn't + V</b></td></tr>
</table>
<p>Пример: <i>If I had more time, I would learn Spanish.</i></p>`,
    vocabulary: [
      { e: "if", r: "если (бы)", group: "Союзы" },
      { e: "would", r: "бы (вспомогательный)", group: "Глаголы" },
      { e: "offer", r: "предложение", group: "Существительные" },
      { e: "abroad", r: "за границей / за границу", group: "Наречия" },
      { e: "invest", r: "инвестировать", group: "Глаголы" },
    ],
    word_bank: {
      groups: [
        ["if", "would", "wouldn't", "will", "were", "was", "had"],
      ],
      items: [
        { k: "would", v: ["will", "did", "was"] },
        { k: "were", v: ["am", "is", "will"] },
        { k: "had", v: ["have", "has", "would"] },
      ],
    },
    exercises: [
      ["If I {would} had more time, I would read every day.", "Если бы у меня было больше времени, я бы читал каждый день.", { t: "Present", f: "Positive" }],
      ["If I (were, was) {will} you, I would accept the offer.", "На твоём месте я бы принял предложение.", { t: "Present", f: "Positive" }],
      ["She would move abroad if she {would} found a job.", "Она бы переехала за границу, если бы нашла работу.", { t: "Present", f: "Positive" }],
      ["What would you do if you {would} won a million?", "Что бы ты сделал, если бы выиграл миллион?", { t: "Present", f: "Question" }],
      ["I wouldn't buy that car if I (were, was) you.", "Я бы не покупал ту машину на твоём месте.", { t: "Present", f: "Negative" }],
      ["We would invest more if taxes {would} were lower.", "Мы бы инвестировали больше, если бы налоги были ниже.", { t: "Present", f: "Positive" }],
    ],
  },
  null,
  2
);
