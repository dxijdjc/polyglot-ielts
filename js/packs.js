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
