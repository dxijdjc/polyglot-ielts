/**
 * Web Speech API wrapper for offline English TTS (en-GB / en-US / auto).
 * Handles delayed voice loading in Android Chrome and fails silently if unsupported.
 */

let cachedVoices = [];
let initialized = false;

function hasSpeech() {
  return (
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof SpeechSynthesisUtterance !== "undefined"
  );
}

function refreshVoices() {
  if (!hasSpeech()) return;
  try {
    const v = window.speechSynthesis.getVoices();
    if (Array.isArray(v) && v.length > 0) {
      cachedVoices = v;
    }
  } catch {
    // ignore
  }
}

export function initTts() {
  if (initialized || !hasSpeech()) return;
  initialized = true;
  refreshVoices();
  if (typeof window.speechSynthesis.addEventListener === "function") {
    window.speechSynthesis.addEventListener("voiceschanged", refreshVoices);
  } else {
    window.speechSynthesis.onvoiceschanged = refreshVoices;
  }
}

export function isTtsAvailable() {
  return hasSpeech();
}

export function stopSpeaking() {
  if (!hasSpeech()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}

function pickVoice(preferredLang) {
  refreshVoices();
  if (!cachedVoices.length) return null;
  const target = (preferredLang || "en-GB").toLowerCase();

  if (target === "auto") {
    return (
      cachedVoices.find((v) => v.lang?.toLowerCase().startsWith("en-gb")) ||
      cachedVoices.find((v) => v.lang?.toLowerCase().startsWith("en-us")) ||
      cachedVoices.find((v) => v.lang?.toLowerCase().startsWith("en")) ||
      null
    );
  }

  // Exact prefix match first (e.g. en-GB -> en_GB or en-GB)
  const normTarget = target.replace("_", "-");
  const exact = cachedVoices.find((v) => v.lang?.toLowerCase().replace("_", "-") === normTarget);
  if (exact) return exact;

  const prefix = cachedVoices.find((v) =>
    v.lang?.toLowerCase().replace("_", "-").startsWith(normTarget)
  );
  if (prefix) return prefix;

  // Fallback to any English voice
  return cachedVoices.find((v) => v.lang?.toLowerCase().startsWith("en")) || null;
}

/**
 * Speak an English phrase with configured accent and speed.
 * Returns true if utterance was queued, false if unavailable/disabled.
 */
export function speak(text, { lang = "en-GB", rate = 1.0 } = {}) {
  if (!hasSpeech() || !text) return false;
  const clean = String(text).replace(/[{}[\]]/g, "").replace(/\s+/g, " ").trim();
  if (!clean) return false;

  try {
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(clean);
    const voice = pickVoice(lang);
    if (voice) {
      utt.voice = voice;
      utt.lang = voice.lang;
    } else {
      utt.lang = lang === "auto" ? "en-GB" : lang;
    }
    const numRate = Number(rate);
    utt.rate = Number.isFinite(numRate) ? Math.max(0.5, Math.min(2.0, numRate)) : 1.0;
    utt.pitch = 1.0;
    window.speechSynthesis.speak(utt);
    return true;
  } catch {
    return false;
  }
}
