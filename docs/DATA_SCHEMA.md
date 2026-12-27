# Схема данных и форматы

## 1. `data/core.json`

Загружается один раз при запуске и полностью кэшируется Service Worker.

```json
{
  "schema_version": 1,
  "generated_at": "2026-12-27T12:00:00Z",
  "lessons": [
    {
      "id": 1,
      "name": "Урок 1",
      "title": "Базовая форма глагола",
      "source": "4.53",
      "about_html_key": "lesson1_about",
      "exercise_count": 2358,
      "alt_count": 202,
      "word_count": 94,
      "available_times": ["Future", "Past", "Present"],
      "available_forms": ["Negative", "Positive", "Question"],
      "vocabulary": [
        {
          "id": "1",
          "title": "Новые слова",
          "groups": [
            {
              "name": "Местоимения",
              "words": [
                { "e": "I", "r": "я" },
                { "e": "you", "r": "ты, вы" }
              ]
            }
          ]
        }
      ],
      "word_bank": {
        "groups": [["study", "studies", "studied"]],
        "items": [{ "k": "be", "v": ["am", "is", "are", "was", "were"] }]
      }
    }
  ],
  "html_docs": {
    "lesson1_about": "<h3>Настоящее время.</h3>...",
    "help_verb": "<table class=\"main\">...</table>",
    "help_verb_tobe": "...",
    "help_verb_wouldlike": "...",
    "help": "...",
    "exam_help": "..."
  },
  "reference": {
    "verbs": [
      { "base": "study", "s": "studies", "past": "studied", "v3": "", "ing": "studying", "rus": "изучать" }
    ],
    "verb_like": [
      { "base": "like", "s": "likes", "past": "liked", "rus": "нравиться", "tenses": { "Future": {}, "Present": {}, "Past": {} } }
    ],
    "modal_verbs": [
      { "base": "can", "form1": "can", "rus": "мочь", "present": { "I": "могу" } }
    ],
    "adjectives": [
      { "name": "Good", "abs": ["good", "хороший"], "cmp": ["better", "лучше"], "sup": ["best", "лучший"] }
    ],
    "lesson13_adjectives": [
      { "name": "cold", "eng": "cold", "rus": "холодно" }
    ],
    "pronouns": [
      { "name": "I", "qty": "Singular", "nom": ["I", "я"], "gen": ["me", "меня"], "dat": ["me", "мне"] }
    ],
    "synonyms": [
      { "key": "artist", "values": ["painter"] }
    ],
    "day_phrases": [
      { "eng": "Break a leg", "rus": "Дословно: сломай ногу. Пожелание удачи перед выходом на сцену" }
    ],
    "quotes": [
      { "eng": "The limits of my language are the limits of my world", "rus": "Границы моего языка — это границы моего мира" }
    ]
  }
}
```

### Допустимые значения `source`
- `"4.53"` — уроки `1–16` (APK «Полиглот 4.53»)
- `"3.23"` — уроки `17–20` (недостающие темы из «Полиглот 16 Базовый 3.23»)
- `"IELTS"` — уроки `21–22` (мостики к IELTS; в v2 также `23–34`)

---

## 2. `data/exercises.json`

Компактный формат кортежей для быстрого старта и малого размера кэша:

```json
{
  "schema_version": 1,
  "lessons": {
    "1": [
      ["will you study?", "Ты будешь учиться?", { "t": "Future", "f": "Question", "v": "study", "h": "help_verb" }],
      ["I will start.", "Я начну.", { "a": ["I will begin."], "t": "Future", "f": "Positive", "v": "start", "h": "help_verb" }],
      ["I {will} study.", "Я учусь.", { "t": "Present", "f": "Positive", "v": "study", "h": "help_verb" }]
    ],
    "17": [
      ["I always enjoy myself here.", "Я всегда хорошо провожу здесь время.", { "t": "Present", "f": "Positive", "h": "lesson17_hint_reflexive" }]
    ]
  }
}
```

### Расшифровка кортежа `[eng_raw, rus, meta?]`
- `[0]` `eng_raw` (`string`) — эталонный английский шаблон в DSL «Полиглот» (см. раздел 3).
- `[1]` `rus` (`string`) — русское задание для перевода.
- `[2]` `meta` (`object`, опционально):
  - `a` (`string[]`) — альтернативные допустимые ответы (`<alt>` в APK).
  - `t` (`"Future" | "Present" | "Past"`) — время (для фильтра и подсветки `.current`).
  - `f` (`"Question" | "Positive" | "Negative"`) — форма предложения.
  - `v` (`string`) — базовый глагол для подстановки в подсказку.
  - `m` (`string`) — модальный глагол (`can`, `must`, `should`).
  - `j` (`string`) — имя прилагательного из `reference.adjectives`.
  - `j13` (`string`) — прилагательное из `reference.lesson13_adjectives` или таблицы внешности L13.
  - `h` (`string`) — ключ HTML-шаблона подсказки в `core.json -> html_docs`.

---

## 3. Спецификация DSL `eng_raw`

Встречаются ровно `3` вида служебных скобок и `1` спецтокен пропуска:

| Конструкция | Смысл | Пример из APK 4.53 | Поведение в движке |
| --- | --- | --- | --- |
| `{слово}` | Ловушка (distractor), **не** входит в ответ | `we [were not] here {in} yesterday.` | Извлекается в банк лишних плиток; из правильного ответа удаляется |
| `[фраза]` | Несколько слов на одной плитке | `I [will not be] here.` | В банке плиток идёт одним чипом `will not be`; в режиме клавиатуры сравнивается по словам |
| `(a, b, ...)` | Любой из перечисленных вариантов верен | `will you (close, shut) [the door]?` | По умолчанию в банк кладётся первый непустой вариант; проверка засчитывает любой вариант |
| `_` внутри `(...)` | Вариант можно опустить | `he hasn't answered (yet, _).` | Создаёт пустую альтернативу `[]` при проверке |

**Вложенные комбинации (обязательны к поддержке в `engine.js`):**
- `[(the, _) news]` → плитка с `the news` (в проверке также проходит `news`).
- `[in (_, the) bed]` → `in the bed` или `in bed`.
- `([the film], a film, the movie, a movie)` → любой из `4` вариантов.

---

## 4. Состояние пользователя (`localStorage`: `polyglot_pwa_state_v1`)

```json
{
  "schema_version": 1,
  "active_tab": "lessons",
  "last_lesson_id": 3,
  "streak": {
    "count": 4,
    "last_date": "2026-12-27"
  },
  "settings": {
    "theme": "system",
    "default_mode": "tiles",
    "auto_check": false,
    "auto_next": false,
    "show_grammar_tags": true,
    "accept_contractions": true,
    "tts_enabled": true,
    "tts_auto": false,
    "tts_lang": "en-GB",
    "tts_rate": 1.0
  },
  "lessons": {
    "1": {
      "history": [1, 1, 0, 1],
      "total_answered": 42,
      "total_correct": 35,
      "mistakes": [12, 87],
      "last_idx": 14,
      "updated_at": "2026-12-27T13:30:00Z"
    }
  },
  "vocab_srs": {
    "1:study": { "box": 2, "next_review": 1798540000000, "correct": 3, "wrong": 0 }
  },
  "exam_history": [
    {
      "id": "exam_1798370000000",
      "date": "2026-12-27T13:40:00Z",
      "lesson_ids": [1, 2, 3],
      "mode": "mixed",
      "total": 20,
      "correct": 17,
      "score": 4.25,
      "per_lesson": {
        "1": { "total": 7, "correct": 6 },
        "2": { "total": 7, "correct": 6 },
        "3": { "total": 6, "correct": 5 }
      }
    }
  ]
}
```

### Пояснения по ключам
- `lessons[id].history`: массив последних `<= 100` бинарных результатов (`1` / `0`). Оценка вычисляется как `(sum(history) / 100) * 5.0` (как в APK 4.53), а точность — `(sum(history) / history.length) * 100`.
- `lessons[id].mistakes`: дедуплицированный список индексов упражнений с ошибкой (не более `150` записей).
- `vocab_srs`: ключ `"<lessonId>:<englishWord>"`. Интервалы `box`: `0` (сразу/повтор), `1` (`+12 ч`), `2` (`+2 д`), `3` (`+7 д` / `+21 д` при повторном успехе).
- `exam_history`: хранит последние `30` сданных экзаменов.

---

## 5. Формат файла резервной копии (`polyglot-backup-YYYY-MM-DD.json`)

```json
{
  "app": "polyglot-ielts-pwa",
  "schema_version": 1,
  "exported_at": "2026-12-27T13:45:00Z",
  "state": { "...": "полный объект polyglot_pwa_state_v1" }
}
```

При импорте проверяются `app === "polyglot-ielts-pwa"`, `schema_version === 1`, валидность `state.settings`, `state.lessons` (`history` содержит только `0`/`1`), `state.vocab_srs` и `state.exam_history`. Невалидный файл отклоняется с понятным сообщением без изменения текущего прогресса.
