/**
 * Polyglot + IELTS Core Engine (pure ES6 module, zero DOM/storage dependencies).
 * Works identically in browser and `node --test`.
 */

// ─── Contraction Equivalence Tables ──────────────────────────────────────────

const SINGLE_CONTRACTIONS = {
  "don't": [["do", "not"]],
  "doesn't": [["does", "not"]],
  "didn't": [["did", "not"]],
  "won't": [["will", "not"]],
  "can't": [["can", "not"], ["cannot"]],
  "cannot": [["can", "not"], ["can't"]],
  "couldn't": [["could", "not"]],
  "mustn't": [["must", "not"]],
  "shouldn't": [["should", "not"]],
  "wouldn't": [["would", "not"]],
  "isn't": [["is", "not"]],
  "aren't": [["are", "not"]],
  "wasn't": [["was", "not"]],
  "weren't": [["were", "not"]],
  "haven't": [["have", "not"]],
  "hasn't": [["has", "not"]],
  "hadn't": [["had", "not"]],
  "shan't": [["shall", "not"]],
  "needn't": [["need", "not"]],
  "i'm": [["i", "am"]],
  "you're": [["you", "are"]],
  "we're": [["we", "are"]],
  "they're": [["they", "are"]],
  "he's": [["he", "is"], ["he", "has"]],
  "she's": [["she", "is"], ["she", "has"]],
  "it's": [["it", "is"], ["it", "has"]],
  "that's": [["that", "is"], ["that", "has"]],
  "there's": [["there", "is"], ["there", "has"]],
  "here's": [["here", "is"]],
  "what's": [["what", "is"], ["what", "has"]],
  "who's": [["who", "is"], ["who", "has"]],
  "where's": [["where", "is"], ["where", "has"]],
  "when's": [["when", "is"]],
  "how's": [["how", "is"]],
  "i'll": [["i", "will"]],
  "you'll": [["you", "will"]],
  "we'll": [["we", "will"]],
  "they'll": [["they", "will"]],
  "he'll": [["he", "will"]],
  "she'll": [["she", "will"]],
  "it'll": [["it", "will"]],
  "that'll": [["that", "will"]],
  "there'll": [["there", "will"]],
  "who'll": [["who", "will"]],
  "i've": [["i", "have"]],
  "you've": [["you", "have"]],
  "we've": [["we", "have"]],
  "they've": [["they", "have"]],
  "who've": [["who", "have"]],
  "i'd": [["i", "would"], ["i", "had"]],
  "you'd": [["you", "would"], ["you", "had"]],
  "we'd": [["we", "would"], ["we", "had"]],
  "they'd": [["they", "would"], ["they", "had"]],
  "he'd": [["he", "would"], ["he", "had"]],
  "she'd": [["she", "would"], ["she", "had"]],
  "it'd": [["it", "would"], ["it", "had"]],
  "let's": [["let", "us"]],
};

// Reverse pairs for collapsing "do not" -> "don't"
const PAIR_CONTRACTIONS = {
  "do not": "don't",
  "does not": "doesn't",
  "did not": "didn't",
  "will not": "won't",
  "can not": "can't",
  "could not": "couldn't",
  "must not": "mustn't",
  "should not": "shouldn't",
  "would not": "wouldn't",
  "is not": "isn't",
  "are not": "aren't",
  "was not": "wasn't",
  "were not": "weren't",
  "have not": "haven't",
  "has not": "hasn't",
  "had not": "hadn't",
  "shall not": "shan't",
  "need not": "needn't",
  "i am": "i'm",
  "you are": "you're",
  "we are": "we're",
  "they are": "they're",
  "he is": "he's",
  "he has": "he's",
  "she is": "she's",
  "she has": "she's",
  "it is": "it's",
  "it has": "it's",
  "that is": "that's",
  "that has": "that's",
  "there is": "there's",
  "there has": "there's",
  "here is": "here's",
  "what is": "what's",
  "what has": "what's",
  "who is": "who's",
  "who has": "who's",
  "where is": "where's",
  "where has": "where's",
  "when is": "when's",
  "how is": "how's",
  "i will": "i'll",
  "you will": "you'll",
  "we will": "we'll",
  "they will": "they'll",
  "he will": "he'll",
  "she will": "she'll",
  "it will": "it'll",
  "that will": "that'll",
  "there will": "there'll",
  "who will": "who'll",
  "i have": "i've",
  "you have": "you've",
  "we have": "we've",
  "they have": "they've",
  "who have": "who've",
  "i would": "i'd",
  "i had": "i'd",
  "you would": "you'd",
  "you had": "you'd",
  "we would": "we'd",
  "we had": "we'd",
  "they would": "they'd",
  "they had": "they'd",
  "he would": "he'd",
  "he had": "he'd",
  "she would": "she'd",
  "she had": "she'd",
  "it would": "it'd",
  "it had": "it'd",
  "let us": "let's",
};

// Map percent sign normalization: "30%" -> ["30", "percent"] equivalence handled in normalize
const WORD_SYNONYMS_INLINE = {
  "cannot": "can't",
};

// ─── Normalization ──────────────────────────────────────────────────────────

/**
 * Normalize a string into lowercase word tokens with punctuation removed.
 * Typographic apostrophes become straight "'". Hyphens split words.
 */
export function normalizeTokens(input) {
  if (Array.isArray(input)) {
    return normalizeTokens(input.join(" "));
  }
  if (!input || typeof input !== "string") return [];
  const cleaned = input
    .toLowerCase()
    .replace(/[\u2018\u2019\u201A\u201B`´]/g, "'")
    .replace(/%/g, " percent ")
    .replace(/[-–—]/g, " ")
    .replace(/[.,?!;:"""«»()\[\]{}]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return [];
  return cleaned
    .split(" ")
    .map((tok) => tok.replace(/^'+|'+$/g, ""))
    .filter((tok) => tok.length > 0 && tok !== "_");
}

/**
 * Clean a display tile label by stripping trailing/leading sentence punctuation.
 */
function cleanTileText(text) {
  return text
    .replace(/\s+/g, " ")
    .replace(/^[\s.,?!;:]+|[\s.,?!;:]+$/g, "")
    .trim();
}

/**
 * Canonicalize a token sequence by expanding contractions to full unambiguous forms
 * ONLY for building fallback comparisons; exact matching uses bidirectional expansion.
 */
function expandTokenForms(tokens, acceptContractions) {
  // Returns a single canonical representation for distance/diff calculations
  if (!acceptContractions) return tokens.slice();
  const out = [];
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t === "cannot") {
      out.push("can", "not");
    } else if (SINGLE_CONTRACTIONS[t]) {
      out.push(...SINGLE_CONTRACTIONS[t][0]);
    } else {
      out.push(t);
    }
  }
  return out;
}

/**
 * Compute all valid token-level rewrites at position i of `tokens`
 * returning pairs of [consumedInputLen, emittedCanonicalFormKeys[]].
 * Even simpler: compare a candidate segment token array `seg` against userTokens
 * at offset `ui` with memoized backtracking!
 */
function tokenOptionsEqual(a, b, acceptContractions) {
  // Check whether single token or pair in `a` can match `b`
  // We'll use a general recursive prefix matcher instead.
  if (a === b) return true;
  if (!acceptContractions) return false;
  if (a === "cannot" && b === "can't") return true;
  if (a === "can't" && b === "cannot") return true;
  return false;
}

/**
 * Given a token sequence, returns all possible 1-or-2-token equivalence expansions
 * starting at index `idx`: array of { consume: number, produce: string[] }.
 */
function getEquivExpansions(tokens, idx, acceptContractions) {
  const tok = tokens[idx];
  const res = [{ consume: 1, produce: [tok] }];
  if (!acceptContractions) return res;

  if (SINGLE_CONTRACTIONS[tok]) {
    for (const seq of SINGLE_CONTRACTIONS[tok]) {
      res.push({ consume: 1, produce: seq });
    }
    // Special: cannot <-> can't <-> can not handled by SINGLE_CONTRACTIONS
  }
  if (idx + 1 < tokens.length) {
    const pair = tok + " " + tokens[idx + 1];
    const contracted = PAIR_CONTRACTIONS[pair];
    if (contracted) {
      res.push({ consume: 2, produce: [contracted] });
      if (contracted === "can't") {
        res.push({ consume: 2, produce: ["cannot"] });
      }
    }
  }
  return res;
}

// ─── DSL Parser ─────────────────────────────────────────────────────────────

/**
 * Extract top-level `{distractor}` blocks from raw string.
 */
function extractDistractors(raw) {
  const distractors = [];
  let out = "";
  let i = 0;
  while (i < raw.length) {
    if (raw[i] === "{") {
      let depth = 1;
      let j = i + 1;
      while (j < raw.length && depth > 0) {
        if (raw[j] === "{") depth++;
        else if (raw[j] === "}") depth--;
        j++;
      }
      const inside = raw.slice(i + 1, depth === 0 ? j - 1 : raw.length).trim();
      if (inside) distractors.push(cleanTileText(inside));
      out += " ";
      i = j;
    } else {
      out += raw[i];
      i++;
    }
  }
  return { cleaned: out.replace(/\s+/g, " ").trim(), distractors };
}

/**
 * Find index of matching closing bracket/paren starting from openIdx.
 */
function findMatching(str, openIdx, openCh, closeCh) {
  let depth = 0;
  for (let i = openIdx; i < str.length; i++) {
    if (str[i] === openCh) depth++;
    else if (str[i] === closeCh) {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/**
 * Split a string by top-level commas (ignoring commas inside () or []).
 */
function splitTopLevelCommas(str) {
  const parts = [];
  let cur = "";
  let dp = 0;
  let ds = 0;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (ch === "(") dp++;
    else if (ch === ")") dp = Math.max(0, dp - 1);
    else if (ch === "[") ds++;
    else if (ch === "]") ds = Math.max(0, ds - 1);
    if (ch === "," && dp === 0 && ds === 0) {
      parts.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  if (cur.trim().length > 0) parts.push(cur.trim());
  return parts;
}

/**
 * Parse a DSL fragment (without `{}`) into an AST array of nodes:
 *  - { type: 'text', value: string }
 *  - { type: 'group', nodes: Node[] }        // [...]
 *  - { type: 'choice', options: Node[][] }   // (a, b, _)
 */
function parseNodes(str) {
  const nodes = [];
  let i = 0;
  const n = str.length;

  const pushText = (t) => {
    const trimmed = t.replace(/\s+/g, " ");
    if (!trimmed.trim()) return;
    nodes.push({ type: "text", value: trimmed.trim() });
  };

  let buf = "";
  while (i < n) {
    const ch = str[i];
    if (ch === "[") {
      pushText(buf);
      buf = "";
      const end = findMatching(str, i, "[", "]");
      if (end === -1) {
        buf += ch;
        i++;
        continue;
      }
      const inner = str.slice(i + 1, end);
      nodes.push({ type: "group", nodes: parseNodes(inner) });
      i = end + 1;
    } else if (ch === "(") {
      pushText(buf);
      buf = "";
      const end = findMatching(str, i, "(", ")");
      if (end === -1) {
        buf += ch;
        i++;
        continue;
      }
      const inner = str.slice(i + 1, end);
      const rawOpts = splitTopLevelCommas(inner);
      const options = rawOpts.map((opt) => {
        if (opt.trim() === "_") return [{ type: "empty" }];
        return parseNodes(opt);
      });
      nodes.push({ type: "choice", options });
      i = end + 1;
    } else if (ch === " " || ch === "\t") {
      pushText(buf);
      buf = "";
      i++;
    } else {
      buf += ch;
      i++;
    }
  }
  pushText(buf);
  return nodes;
}

/**
 * Pick the default display text of a node list (for canonical answer & default tiles).
 * Prefers first non-empty option in `(opt1, opt2, _)`.
 */
function renderDefaultNodes(nodes, { forTile = false } = {}) {
  const parts = [];
  for (const node of nodes) {
    if (node.type === "empty") continue;
    if (node.type === "text") {
      parts.push(node.value);
    } else if (node.type === "group") {
      const inner = renderDefaultNodes(node.nodes, { forTile });
      if (inner) parts.push(inner);
    } else if (node.type === "choice") {
      // Pick first non-empty option; if all empty, skip
      let chosen = "";
      for (const opt of node.options) {
        const rendered = renderDefaultNodes(opt, { forTile });
        if (rendered) {
          chosen = rendered;
          break;
        }
      }
      if (chosen) parts.push(chosen);
    }
  }
  let joined = parts.join(" ");
  // Remove spaces before punctuation
  joined = joined.replace(/\s+([.,?!;:])/g, "$1").trim();
  if (forTile) joined = cleanTileText(joined);
  return joined;
}

/**
 * Format canonical English sentence neatly (capitalize first letter if sentence starts lowercase).
 */
function formatCanonical(str) {
  let s = str.replace(/\s+/g, " ").replace(/\s+([.,?!;:])/g, "$1").trim();
  if (!s) return "";
  // Capitalize first letter unless it starts with something special
  s = s[0].toUpperCase() + s.slice(1);
  // Capitalize standalone "i"
  s = s.replace(/\bi\b/g, "I").replace(/\bi'(m|ll|ve|d)\b/g, "I'$1");
  return s;
}

/**
 * Build default tile list from top-level AST nodes.
 * `[...]` stays as a single tile; bare words become individual tiles;
 * trailing punctuation attached to text is stripped cleanly.
 */
function buildDefaultTiles(nodes) {
  const tiles = [];
  for (const node of nodes) {
    if (node.type === "empty") continue;
    if (node.type === "text") {
      // May contain standalone punctuation like "?" or trailing "study?"
      const cleaned = cleanTileText(node.value);
      if (cleaned) tiles.push(cleaned);
    } else if (node.type === "group") {
      const inner = renderDefaultNodes(node.nodes, { forTile: true });
      if (inner) tiles.push(inner);
    } else if (node.type === "choice") {
      // Prefer first non-empty option
      let chosen = "";
      for (const opt of node.options) {
        const rendered = renderDefaultNodes(opt, { forTile: true });
        if (rendered) {
          chosen = rendered;
          break;
        }
      }
      if (chosen) tiles.push(chosen);
    }
  }
  return tiles;
}

/**
 * Expand an AST node list into a finite list of token arrays.
 * Used only inside a single segment (so there is no cross-sentence Cartesian explosion).
 */
function expandNodeOptions(nodes, limit = 64) {
  let acc = [[]];
  for (const node of nodes) {
    if (node.type === "empty") continue;
    let nodeAlts;
    if (node.type === "text") {
      const toks = normalizeTokens(node.value);
      nodeAlts = [toks];
    } else if (node.type === "group") {
      nodeAlts = expandNodeOptions(node.nodes, limit);
    } else if (node.type === "choice") {
      nodeAlts = [];
      for (const opt of node.options) {
        const sub = expandNodeOptions(opt, limit);
        for (const s of sub) nodeAlts.push(s);
      }
    } else {
      nodeAlts = [[]];
    }
    const next = [];
    for (const prefix of acc) {
      for (const alt of nodeAlts) {
        next.push(prefix.concat(alt));
        if (next.length >= limit) break;
      }
      if (next.length >= limit) break;
    }
    acc = next;
  }
  // Deduplicate exact token sequences
  const seen = new Set();
  const deduped = [];
  for (const seq of acc) {
    const key = seq.join(" ");
    if (!seen.has(key)) {
      seen.add(key);
      deduped.push(seq);
    }
  }
  return deduped;
}

/**
 * Convert top-level AST nodes to an array of segments.
 * Each segment is string[][] (list of acceptable token sequences for that slot).
 */
function nodesToSegments(nodes) {
  const segments = [];
  for (const node of nodes) {
    if (node.type === "empty") continue;
    if (node.type === "text") {
      const toks = normalizeTokens(node.value);
      for (const tok of toks) {
        segments.push([[tok]]);
      }
    } else if (node.type === "group") {
      const alts = expandNodeOptions(node.nodes);
      if (alts.length > 0 && !(alts.length === 1 && alts[0].length === 0)) {
        segments.push(alts);
      }
    } else if (node.type === "choice") {
      const alts = [];
      const seen = new Set();
      for (const opt of node.options) {
        const expanded = expandNodeOptions(opt);
        for (const seq of expanded) {
          const k = seq.join(" ");
          if (!seen.has(k)) {
            seen.add(k);
            alts.push(seq);
          }
        }
      }
      if (alts.length > 0) segments.push(alts);
    }
  }
  return segments;
}

/**
 * Parse a Polyglot DSL string into structured representation.
 */
export function parsePattern(raw) {
  if (typeof raw !== "string") {
    return { raw: "", distractors: [], defaultTiles: [], segments: [], canonicalAnswer: "", defaultTokens: [] };
  }
  const { cleaned, distractors } = extractDistractors(raw);
  const ast = parseNodes(cleaned);
  const defaultTiles = buildDefaultTiles(ast);
  const segments = nodesToSegments(ast);
  const canonicalAnswer = formatCanonical(renderDefaultNodes(ast, { forTile: false }));
  const defaultTokens = normalizeTokens(defaultTiles.join(" "));
  return {
    raw,
    distractors,
    defaultTiles,
    segments,
    canonicalAnswer,
    defaultTokens,
  };
}

// ─── Segment Matching (Contraction-Aware, No Cartesian Explosion) ───────────

/**
 * Match a single token stream `userTokens` against `segments` starting at `si`, `ui`.
 * Uses memoization over `(si, ui, carryType)` where carry allows contractions spanning
 * a segment boundary (e.g., `[do] [not]` matching `don't`!).
 *
 * Strategy: match `userTokens` against the remaining segment sequence by lazily
 * advancing a small token buffer representing the current segment choice.
 */
function matchSegments(userTokens, segments, acceptContractions = true) {
  // Fast path: flatten default-order tokens check
  const segCount = segments.length;
  const uLen = userTokens.length;

  // Special case: empty target
  if (segCount === 0) return uLen === 0;

  // Memoize failed states keyed by `${si}|${ui}|${pend.join(",")}`
  const failed = new Set();

  /**
   * Compare `pend` (remaining tokens from current segment option) and subsequent segments
   * against `userTokens[ui..]`.
   */
  function dfs(si, ui, pend) {
    // If pending is empty, either we're done or we need to pick next segment's option
    if (pend.length === 0) {
      if (si === segCount) return ui === uLen;
      const key = `${si}|${ui}|`;
      if (failed.has(key)) return false;
      for (const alt of segments[si]) {
        if (dfs(si + 1, ui, alt)) return true;
      }
      failed.add(key);
      return false;
    }

    const key = `${si}|${ui}|${pend.join(",")}`;
    if (failed.has(key)) return false;

    // If pending has only 1 token and we might need a 2-token contraction across boundary
    // e.g. segment A = ["do"], segment B = ["not"], user = ["don't"]
    if (pend.length === 1 && acceptContractions && si < segCount) {
      const p0 = pend[0];
      // Check if userTokens[ui] is a contraction starting with p0
      if (ui < uLen && SINGLE_CONTRACTIONS[userTokens[ui]]) {
        const expList = SINGLE_CONTRACTIONS[userTokens[ui]];
        const couldBridge = expList.some((seq) => seq.length > 1 && seq[0] === p0);
        if (couldBridge) {
          for (const alt of segments[si]) {
            if (alt.length > 0 && dfs(si + 1, ui, pend.concat(alt))) return true;
          }
        }
      }
    }

    if (ui >= uLen) {
      failed.add(key);
      return false;
    }

    // Try direct token match first (fastest)
    if (pend[0] === userTokens[ui]) {
      if (dfs(si, ui + 1, pend.slice(1))) return true;
    }

    if (acceptContractions) {
      // Compare all equivalent expansions of pend prefix vs userTokens prefix
      const pExps = getEquivExpansions(pend, 0, true);
      const uExps = getEquivExpansions(userTokens, ui, true);
      for (const pe of pExps) {
        for (const ue of uExps) {
          if (pe.consume === 1 && ue.consume === 1 && pe.produce.length === 1 && ue.produce.length === 1) {
            if (pe.produce[0] === ue.produce[0] && dfs(si, ui + 1, pend.slice(1))) {
              return true;
            }
          } else if (pe.produce.length === ue.produce.length) {
            let eq = true;
            for (let k = 0; k < pe.produce.length; k++) {
              if (pe.produce[k] !== ue.produce[k]) {
                eq = false;
                break;
              }
            }
            if (eq && dfs(si, ui + ue.consume, pend.slice(pe.consume))) {
              return true;
            }
          }
        }
      }
    }

    failed.add(key);
    return false;
  }

  return dfs(0, 0, []);
}

// ─── LCS Word-Level Diff ────────────────────────────────────────────────────

/**
 * Compute word-level diff between `userTokens` and `targetTokens` using LCS.
 * Returns array of { type: 'same' | 'missing' | 'extra' | 'replace', word, expected? }.
 */
export function computeWordDiff(userTokens, targetTokens) {
  const m = userTokens.length;
  const n = targetTokens.length;

  // DP table for LCS length
  const dp = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (userTokens[i] === targetTokens[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
      }
    }
  }

  const rawOps = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (userTokens[i] === targetTokens[j]) {
      rawOps.push({ type: "same", word: targetTokens[j] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      rawOps.push({ type: "extra", word: userTokens[i] });
      i++;
    } else {
      rawOps.push({ type: "missing", word: targetTokens[j] });
      j++;
    }
  }
  while (i < m) rawOps.push({ type: "extra", word: userTokens[i++] });
  while (j < n) rawOps.push({ type: "missing", word: targetTokens[j++] });

  // Merge adjacent single extra + missing into a single `replace` op for cleaner UX
  const merged = [];
  for (let k = 0; k < rawOps.length; k++) {
    const cur = rawOps[k];
    const nxt = rawOps[k + 1];
    if (
      nxt &&
      ((cur.type === "extra" && nxt.type === "missing") ||
        (cur.type === "missing" && nxt.type === "extra"))
    ) {
      merged.push({
        type: "replace",
        word: cur.type === "extra" ? cur.word : nxt.word,
        expected: cur.type === "missing" ? cur.word : nxt.word,
      });
      k++;
    } else {
      merged.push(cur);
    }
  }
  return merged;
}

function lcsDistance(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (a[i] === b[j]) dp[i][j] = dp[i + 1][j + 1] + 1;
      else dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
    }
  }
  const lcs = dp[0][0];
  return m + n - 2 * lcs;
}

// ─── Answer Checking ────────────────────────────────────────────────────────

/**
 * Check user input (tile array or keyboard string) against all acceptable DSL patterns.
 *
 * @param {string|string[]} input
 * @param {string[]} rawPatterns - [eng_raw, ...alts_raw]
 * @param {{ acceptContractions?: boolean }} [options]
 */
export function checkAnswer(input, rawPatterns, options = {}) {
  const acceptContractions = options.acceptContractions !== false;
  const userTokens = normalizeTokens(input);
  const patterns = (rawPatterns || []).filter((p) => typeof p === "string" && p.trim().length > 0);
  const parsedList = patterns.map((p) => parsePattern(p));
  const allCanonicals = parsedList.map((p) => p.canonicalAnswer).filter(Boolean);

  for (const parsed of parsedList) {
    if (matchSegments(userTokens, parsed.segments, acceptContractions)) {
      return {
        ok: true,
        matchedCanonical: parsed.canonicalAnswer,
        matchedRaw: parsed.raw,
        userTokens,
        allCanonicals,
        diff: parsed.defaultTokens.map((w) => ({ type: "same", word: w })),
      };
    }
  }

  // Not matched: pick closest canonical answer for LCS diff
  let bestParsed = parsedList[0] || parsePattern("");
  let bestDist = Infinity;
  const normUser = expandTokenForms(userTokens, acceptContractions);

  for (const parsed of parsedList) {
    const normTarget = expandTokenForms(parsed.defaultTokens, acceptContractions);
    const dist = lcsDistance(normUser, normTarget);
    if (dist < bestDist) {
      bestDist = dist;
      bestParsed = parsed;
    }
  }

  return {
    ok: false,
    matchedCanonical: null,
    bestCanonical: bestParsed.canonicalAnswer,
    userTokens,
    allCanonicals,
    diff: computeWordDiff(userTokens, bestParsed.defaultTokens),
  };
}

// ─── Tile Bank Generation ───────────────────────────────────────────────────

/**
 * Fisher-Yates shuffle.
 */
export function shuffle(arr, rng = Math.random) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

const DEFAULT_FALLBACK_WORDS = [
  "do", "does", "did", "will", "not", "is", "are", "was", "were", "the", "a", "in", "on", "at", "to",
];

/**
 * Build a shuffled tile bank for an exercise.
 * Priority: defaultTiles (guaranteed) -> {distractors} -> word_bank.items -> word_bank.groups -> fallback.
 *
 * @param {string} engRaw
 * @param {{ groups?: string[][], items?: { k: string, v: string[] }[] }} wordBank
 * @param {{ rng?: () => number, minTiles?: number, maxExtra?: number, maxTotal?: number }} [options]
 * @returns {{ tiles: string[], defaultTiles: string[], canonicalAnswer: string, distractors: string[] }}
 */
export function buildTileBank(engRaw, wordBank = {}, options = {}) {
  const rng = options.rng || Math.random;
  const minTiles = options.minTiles ?? 8;
  const maxExtra = options.maxExtra ?? 5;
  const parsed = parsePattern(engRaw);
  const answerTiles = parsed.defaultTiles.slice();

  // Track lowercase keys already present in the bank
  const usedLower = new Set(answerTiles.map((t) => t.toLowerCase()));
  const extraTiles = [];

  const targetTotal = Math.max(
    minTiles,
    Math.min(
      Math.max(answerTiles.length + 3, options.maxTotal ?? 14),
      answerTiles.length + maxExtra
    )
  );
  const maxDistractors = Math.max(2, targetTotal - answerTiles.length);

  const tryAdd = (word) => {
    if (extraTiles.length >= maxDistractors) return;
    const cleaned = cleanTileText(String(word || ""));
    if (!cleaned) return;
    const low = cleaned.toLowerCase();
    if (usedLower.has(low)) return;
    usedLower.add(low);
    extraTiles.push(cleaned);
  };

  // 1. Explicit {distractors} from DSL (highest priority)
  for (const d of parsed.distractors) {
    tryAdd(d);
  }

  // Tokens present in answer for lookup
  const answerWords = new Set();
  for (const t of answerTiles) {
    answerWords.add(t.toLowerCase());
    for (const tok of normalizeTokens(t)) answerWords.add(tok);
  }

  // 2. Contrast forms from word_bank.items
  const items = Array.isArray(wordBank.items) ? wordBank.items : [];
  const itemCandidates = [];
  for (const it of items) {
    const k = String(it.k || it.key || "").toLowerCase();
    const vs = it.v || it.values || [];
    if (k && answerWords.has(k)) {
      for (const v of vs) itemCandidates.push(v);
    }
  }
  for (const c of shuffle(itemCandidates, rng)) {
    tryAdd(c);
  }

  // 3. Neighbor forms from word_bank.groups
  const groups = Array.isArray(wordBank.groups) ? wordBank.groups : [];
  const groupCandidates = [];
  for (const g of groups) {
    const lowerSet = new Set(g.map((w) => String(w).toLowerCase()));
    let hit = false;
    for (const aw of answerWords) {
      if (lowerSet.has(aw)) {
        hit = true;
        break;
      }
    }
    if (hit) {
      for (const w of g) groupCandidates.push(w);
    }
  }
  for (const c of shuffle(groupCandidates, rng)) {
    tryAdd(c);
  }

  // 4. General pool from lesson word_bank.groups + fallback words
  if (extraTiles.length < maxDistractors) {
    const pool = [];
    for (const g of groups) {
      for (const w of g) pool.push(w);
    }
    for (const c of shuffle(pool, rng)) {
      tryAdd(c);
      if (extraTiles.length >= maxDistractors) break;
    }
  }
  if (extraTiles.length < maxDistractors) {
    for (const c of shuffle(DEFAULT_FALLBACK_WORDS, rng)) {
      tryAdd(c);
      if (extraTiles.length >= maxDistractors) break;
    }
  }

  // Present answer tiles + distractors shuffled together
  const tiles = shuffle(answerTiles.concat(extraTiles), rng);
  return {
    tiles,
    defaultTiles: answerTiles,
    canonicalAnswer: parsed.canonicalAnswer,
    distractors: parsed.distractors,
  };
}

// ─── Dynamic Hint Rendering ─────────────────────────────────────────────────

const TIME_ROW = { Future: "1", Present: "2", Past: "3" };
const FORM_COL = { Question: "1", Positive: "2", Negative: "3" };

const L13_APPEARANCE_KEYS = [
  "young", "old", "adult", "elderly",
  "big", "small", "fat", "slim", "skinny",
  "tall", "short", "low", "long",
  "heavy", "light", "hungry", "healthy",
  "happy", "angry", "kind",
  "bright", "dark", "dim",
];

function deriveIngForm(base) {
  if (!base) return "";
  if (base.endsWith("ie")) return base.slice(0, -2) + "ying";
  if (base.endsWith("e") && !base.endsWith("ee")) return base.slice(0, -1) + "ing";
  return base + "ing";
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Highlight cell_RC / cel_RC in an HTML hint template by adding class `current`.
 */
function highlightTimeFormCell(html, time, form) {
  const r = TIME_ROW[time];
  const c = FORM_COL[form];
  if (!r || !c) return html;
  const target = new RegExp(`\\b(cell?_${r}${c})\\b`, "g");
  return html.replace(target, "$1 current");
}

/**
 * Render dynamic HTML hint template by substituting `$...` placeholders from reference data
 * and highlighting active `.current` table cell.
 *
 * @param {string} template - sanitized HTML from core.json -> html_docs
 * @param {{ t?: string, f?: string, v?: string, m?: string, j?: string, j13?: string, h?: string }} meta
 * @param {object} reference - core.json -> reference
 * @param {string} [engRaw] - optional exercise text for Lesson 13 appearance detection
 */
export function renderHintHtml(template, meta = {}, reference = {}, engRaw = "", options = {}) {
  const lang = options?.lang === "uk" ? "uk" : "ru";
  if (!template) {
    return lang === "uk"
      ? "<p>Підказка для цього завдання поки недоступна.</p>"
      : "<p>Подсказка для этого задания пока недоступна.</p>";
  }
  let html = template;

  // 1. Highlight time/form grid cell (cell_RC or cel_RC)
  html = highlightTimeFormCell(html, meta.t, meta.f);

  // 2. Verb lookups (help_verb, lesson11_hint, lesson12_hint, lesson14_hint)
  const verbs = reference.verbs || [];
  const verbObj = meta.v
    ? verbs.find((v) => v.base.toLowerCase() === meta.v.toLowerCase())
    : null;

  if (verbObj) {
    const base = escapeHtml(verbObj.base);
    const v1 = escapeHtml(verbObj.s || verbObj.base + "s");
    const v2 = escapeHtml(verbObj.past || verbObj.base + "ed");
    const v3 = escapeHtml(verbObj.v3 || verbObj.past || verbObj.base + "ed");
    const ving = escapeHtml(verbObj.ing || deriveIngForm(verbObj.base));
    const isRegular = !verbObj.v3 && /ed$/i.test(verbObj.past || "");
    const verbForm =
      lang === "uk"
        ? isRegular
          ? "правильне дієслово"
          : "неправильне дієслово"
        : isRegular
        ? "правильный глагол"
        : "неправильный глагол";

    html = html
      .replace(/\$verb_form\b/g, verbForm)
      .replace(/\$verb1\b/g, v1)
      .replace(/\$verb2\b/g, v2)
      .replace(/\$verb3\b/g, v3)
      .replace(/\$ving\b/g, ving)
      .replace(/\$verb\b/g, base);
  } else if (meta.v) {
    const base = escapeHtml(meta.v);
    html = html
      .replace(/\$verb_form\b/g, lang === "uk" ? "дієслово" : "глагол")
      .replace(/\$verb1\b/g, base + "s")
      .replace(/\$verb2\b/g, base + "ed")
      .replace(/\$verb3\b/g, base + "ed")
      .replace(/\$ving\b/g, escapeHtml(deriveIngForm(meta.v)))
      .replace(/\$verb\b/g, base);
  } else {
    // Fallback sensible defaults so no raw $verb leaks
    html = html
      .replace(/\$verb_form\b/g, lang === "uk" ? "дієслово" : "глагол")
      .replace(/\$verb1\b/g, "studies")
      .replace(/\$verb2\b/g, "studied")
      .replace(/\$verb3\b/g, "studied")
      .replace(/\$ving\b/g, "working")
      .replace(/\$verb\b/g, "study");
  }

  // 3. Modal verb (lesson11_hint)
  const modal = escapeHtml(meta.m || "can");
  html = html.replace(/\$modal_verb\b/g, modal);

  // 4. Lesson 6 adjectives ($EngAdjective1..3, $RusAdjective1..3)
  const adjs = reference.adjectives || [];
  const adjObj = meta.j
    ? adjs.find((a) => a.name.toLowerCase() === meta.j.toLowerCase() || a.abs[0].toLowerCase() === meta.j.toLowerCase())
    : null;
  if (adjObj) {
    html = html
      .replace(/\$EngAdjective1\b/g, escapeHtml(adjObj.abs[0]))
      .replace(/\$EngAdjective2\b/g, escapeHtml(adjObj.cmp[0]))
      .replace(/\$EngAdjective3\b/g, escapeHtml(adjObj.sup[0]))
      .replace(/\$RusAdjective1\b/g, escapeHtml(adjObj.abs[1]))
      .replace(/\$RusAdjective2\b/g, escapeHtml(adjObj.cmp[1]))
      .replace(/\$RusAdjective3\b/g, escapeHtml(adjObj.sup[1]));
  } else if (meta.j13) {
    const l13 = (reference.lesson13_adjectives || []).find(
      (a) => a.name.toLowerCase() === meta.j13.toLowerCase()
    );
    const val = escapeHtml(l13 ? l13.eng : meta.j13);
    html = html.replace(/\$EngAdjective1\b/g, val);
  } else {
    html = html
      .replace(/\$EngAdjective1\b/g, "cold")
      .replace(/\$EngAdjective2\b/g, "colder")
      .replace(/\$EngAdjective3\b/g, "coldest")
      .replace(/\$RusAdjective1\b/g, lang === "uk" ? "холодний" : "холодный")
      .replace(/\$RusAdjective2\b/g, lang === "uk" ? "холодніший" : "холоднее")
      .replace(/\$RusAdjective3\b/g, lang === "uk" ? "найхолодніший" : "самый холодный");
  }

  // Also ensure $EngAdjective1 for lesson13_hint_weather when both present
  if (meta.j13 && html.includes("$EngAdjective1")) {
    const l13 = (reference.lesson13_adjectives || []).find(
      (a) => a.name.toLowerCase() === meta.j13.toLowerCase()
    );
    html = html.replace(/\$EngAdjective1\b/g, escapeHtml(l13 ? l13.eng : meta.j13));
  }

  // 5. Lesson 13 appearance table ($young .. $kind)
  const lowerEng = String(engRaw || "").toLowerCase();
  const activeKey = (meta.j13 || "").toLowerCase();
  for (const key of L13_APPEARANCE_KEYS) {
    const re = new RegExp(`\\$${key}\\b`, "g");
    const isHit = activeKey === key || (lowerEng && new RegExp(`\\b${key}\\b`).test(lowerEng));
    html = html.replace(re, isHit ? "current" : "");
  }

  return html;
}

// ─── Helpers ────────────────────────────────────────────────────────────────

/**
 * First-letter hint for keyboard mode (e.g. "I a___ e___ m___ h___").
 */
export function getFirstLetterHint(engRaw) {
  const parsed = parsePattern(engRaw);
  const words = parsed.canonicalAnswer
    .replace(/[.,?!;:]+/g, "")
    .split(/\s+/)
    .filter(Boolean);
  return words
    .map((w) => {
      if (w.length <= 1) return w;
      return w[0] + "•".repeat(Math.min(w.length - 1, 5));
    })
    .join("  ");
}

const TIME_LABELS = {
  ru: { Future: "Будущее", Present: "Настоящее", Past: "Прошедшее" },
  uk: { Future: "Майбутнє", Present: "Теперішнє", Past: "Минуле" },
};

const FORM_LABELS = {
  ru: { Question: "Вопрос", Positive: "Утверждение", Negative: "Отрицание" },
  uk: { Question: "Питання", Positive: "Ствердження", Negative: "Заперечення" },
};

export function formatTimeLabel(t, lang = "ru") {
  const dict = TIME_LABELS[lang === "uk" ? "uk" : "ru"];
  return dict[t] || t || "";
}

export function formatFormLabel(f, lang = "ru") {
  const dict = FORM_LABELS[lang === "uk" ? "uk" : "ru"];
  return dict[f] || f || "";
}
