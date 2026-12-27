# Учебная программа (22 урока + задел на v2)

Программа объединяет проверенный фундамент **APK «Полиглот 4.53»**, недостающие темы **«Полиглот 16 Базовый 3.23»** и базовые конструкции для **IELTS**.

---

## 1. Уроки 1–16 — база из APK «Полиглот 4.53»

Фактические счётчики из `/home/alfodr/.gemini/antigravity/scratch/polyglot-lessons/json/lessons.json`:

| № | Тема | Слов | Упражнений | Альт. ответов | С `{...}` | Подсказки |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Базовая форма глагола | 94 | 2 358 | 202 | 588 | `help_verb` |
| 2 | Местоимения. Вопросительные слова | 12 | 655 | 51 | 86 | `help_verb`, `lesson2_hint_who` |
| 3 | Глагол `to be`. Предлоги места. `Like/Want` | 32 | 412 | 8 | 10 | `help_verb`, `help_verb_tobe`, `help_verb_wouldlike` |
| 4 | Притяжательные местоимения | 38 | 624 | 42 | 0 | `help_verb`, `help_verb_tobe` *(+ теория `lesson4_hint_PossesivePronouns`)* |
| 5 | Профессии. Этикет | 27 | 547 | 0 | 185 | `help_verb`, `help_verb_tobe` |
| 6 | Степени сравнения прилагательных. Указательные местоимения | 53 | 575 | 95 | 0 | `lesson6_hint_adjective` |
| 7 | Слова-параметры. Употребление `much` и `many` | 63 | 410 | 55 | 105 | `lesson7_hint_much`, `lesson7_hint_param` |
| 8 | Предлоги и параметры времени | 61 | 454 | 24 | 187 | `lesson8_hint_ago`, `at`, `in`, `on`, `without` |
| 9 | `There is / There are` | 38 | 486 | 170 | 0 | `lesson9_hint_negative`, `positive`, `question` |
| 10 | Предлоги направления и движения | 22 | 440 | 0 | 0 | `lesson10_hint_from`, `into`, `out_of`, `to` |
| 11 | Модальные глаголы `can`, `must`, `should` | 22 | 354 | 96 | 0 | `lesson11_hint` |
| 12 | `Continuous` | 8 | 365 | 0 | 0 | `lesson12_hint` |
| 13 | Описание людей. Погода | 46 | 206 | 0 | 0 | `lesson13_hint_I_am_big`, `I_have_long_hair`, `weather` |
| 14 | `Present Perfect` | 24 | 239 | 166 | 0 | `lesson14_hint` |
| 15 | Повелительное наклонение | 22 | 491 | 31 | 0 | `lesson15_about` |
| 16 | Фразовые глаголы | 129 | 248 | 96 | 0 | `lesson16_hint_break`, `come`, `give`, `go`, `look`, `put`, `take`, `turn` |
| **Итого 1–16** | | **691** | **8 864** | **1 036** | **1 161** | **52 русских HTML (16 `about`, 31 `hint`, 5 `help`)** |

---

## 2. Уроки 17–20 — недостающие темы из «Полиглот 16 Базовый 3.23»

Авторские уроки в `scripts/extra_lessons.py`, оформленные в едином стиле таблиц Axidep.

### Урок 17 — Возвратные местоимения и наречия частотности (`source: "3.23"`)
- **Теория и таблицы:**
  - `myself, yourself, himself, herself, itself, ourselves, yourselves, themselves` (когда субъект и объект совпадают; `by myself` = самостоятельно);
  - `always (100%), usually (80%), often (60%), sometimes (40%), rarely / seldom (15%), hardly ever (5%), never (0%)`;
  - порядок слов: **перед** смысловым глаголом (`I often read`), **после** `to be` и модальных (`She is always late`, `You can never know`).
- **Словарь:** ~`22` слова (возвратные местоимения, наречия частотности, базовые глаголы/выражения повседневных привычек: `enjoy`, `hurt`, `teach`, `prepare`, `introduce`, `blame`, `habit`, `late`, `early`).
- **Упражнения:** ~`65` предложений с вариантами и `{...}` дистракторами (например, проверка позиции `always`/`never` и разницы `me` vs `myself`).
- **Подсказки:** `lesson17_hint_reflexive`, `lesson17_hint_frequency`.
- **Польза для IELTS:** Speaking Part 1 (привычки, распорядок дня) и точность порядка слов.

### Урок 18 — Порядковые числительные, путешествия и телефон (`source: "3.23"`)
- **Теория и таблицы:**
  - порядковые числительные: `first (1st), second (2nd), third (3rd), fourth (4th)... twelfth, twentieth, twenty-first, thirtieth`;
  - даты (`on the 5th of May` / `May 5th`), этажи (`on the second floor`);
  - базовые фразы для путешествий (`boarding pass`, `gate`, `reservation`, `luggage`, `delay`, `round-trip ticket`) и телефона (`hold on`, `leave a message`, `wrong number`, `call back`, `speaking`).
- **Словарь:** ~`30` слов.
- **Упражнения:** ~`65` предложений (`Present`/`Past`/`Future`, вопросы, утверждения, отрицания).
- **Подсказки:** `lesson18_hint_ordinals`, `lesson18_hint_travel_phone`.
- **Польза для IELTS:** Listening Section 1 (даты, бронирование, номера, этажи, аэропорт) и Speaking.

### Урок 19 — Союз «чтобы» и вопросы к подлежащему (`source: "3.23"`)
- **Теория и таблицы:**
  - цель действия: `to + V`, формальный вариант `in order to + V`, с другим подлежащим `so that + S + can/will/could + V`, а также конструкция `want/ask/tell someone to do`;
  - контраст **вопроса к подлежащему** (`Who called you?` — **без** `do/does/did`, `What happened?`) и **вопроса к дополнению** (`Who did you call?`).
- **Словарь:** ~`18` слов (`in order to`, `so that`, `purpose`, `happen`, `break`, `invite`, `recommend`, `prepare`, `exam`, `result`, `decision`, `reason`).
- **Упражнения:** ~`65` предложений с ловушками `{did}`, `{do}`, `{does}`, `{for}` (частые ошибки русскоязычных: *for to do*, *who did call*).
- **Подсказки:** `lesson19_hint_purpose`, `lesson19_hint_subject_q`.
- **Польза для IELTS:** точные вопросы и объяснение целей/причин в Writing Task 2 и Speaking.

### Урок 20 — Условные предложения (0 и 1 тип) и базовый пассив (`source: "3.23"`)
- **Теория и таблицы:**
  - **Zero Conditional** (факты, законы): `If + Present Simple, Present Simple`;
  - **First Conditional** (реальное будущее): `If + Present Simple, will + V` (важное правило: **без** `will` в части `if`!);
  - **Simple Passive** (базовый страдательный залог): `am/is/are + V3`, `was/were + V3`, `will be + V3`, указание автора действия через `by`.
- **Словарь:** ~`20` слов (`build/built`, `produce`, `deliver`, `cancel`, `invite`, `publish`, `repair`, `discover`, `policy`, `tax`, `freeze`, `boil`, `heat`, `unless`).
- **Упражнения:** ~`70` предложений с ловушками `{will}` после `if` и контрастом Active vs Passive.
- **Подсказки:** `lesson20_hint_conditionals`, `lesson20_hint_passive`.
- **Польза для IELTS:** основа Task 1 (описание процессов в пассиве) и Task 2 (причинно-следственные аргументы).

---

## 3. Уроки 21–22 — мостики к IELTS (`source: "IELTS"`)

### Урок 21 — `Relative Clauses` и союзы уступки / контраста (`source: "IELTS"`)
- **Теория и таблицы:**
  - определительные придаточные: `who` (люди), `which` (предметы/идеи), `that` (люди/предметы в defining clauses), `whose` (принадлежность), `where` (место); разница defining / non-defining (с запятыми);
  - уступка и противопоставление: `although / even though + S + V`, `despite / in spite of + noun / V-ing`, `whereas / while` (сопоставление двух фактов), `however` (с точкой/точкой с запятой и запятой).
- **Словарь:** ~`24` академических слова (`although`, `even though`, `despite`, `in spite of`, `whereas`, `however`, `remote work`, `public transport`, `tuition`, `pollution`, `traffic`, `policy`, `employee`, `resident`, `degree`, `research`).
- **Упражнения:** ~`65` предложений на реальных темах IELTS (образование, города, экология, работа, технологии) с ловушками `{but}`, `{of}`, `{which}` vs `{who}`.
- **Подсказки:** `lesson21_hint_relative`, `lesson21_hint_contrast`.
- **Польза для IELTS:** прямой прирост по критерию **Grammatical Range and Accuracy (Band 6.5–7.5)**.

### Урок 22 — Язык графиков (Task 1) и ключевые коллокации (`source: "IELTS"`)
- **Теория и таблицы:**
  - динамика трендов: глаголы + наречия (`increase/rise/grow/decrease/drop/fall` + `sharply, steadily, slightly, dramatically, gradually`), существительные + прилагательные (`a sharp rise`, `a slight drop`), стабильность и колебания (`remain stable`, `fluctuate`);
  - предлоги данных: `increase from X to Y`, `increase by 20%`, `stand at 40%`, `account for 30%`;
  - сравнения: `twice as high as`, `significantly higher than`, `compared with`;
  - базовые коллокации для **Lexical Resource**: `do` (`research, homework, harm, business`), `make` (`a decision, progress, a mistake, an effort`), `have` (`an impact, access, an effect`), `take` (`part, place, action, measures`).
- **Словарь:** ~`28` слов и коллокаций.
- **Упражнения:** ~`65` предложений, имитирующих реальные фразы Task 1 и Speaking Part 3 (с ловушками `{do}` vs `{make}`, `{to}` vs `{by}` vs `{at}`).
- **Подсказки:** `lesson22_hint_trends`, `lesson22_hint_collocations`.
- **Польза для IELTS:** прямое закрытие **Task 1** и **Lexical Resource (collocations)**.

---

## 4. Справочные и дополнительные материалы (из APK 4.53)

| Раздел | Источник | Объём |
| --- | --- | --- |
| Глаголы (Base / 3sg / Past / V3 / `-ing` / перевод) | `verb.xml` | 55 глаголов |
| Особые глаголы `like` / `want` | `verb_like.xml` | 2 глагола |
| Модальные глаголы `can` / `must` / `should` | `modal_verbs.xml` | 3 глагола |
| Прилагательные со степенями сравнения | `adjective.xml` | 27 прилагательных |
| Прилагательные погоды и состояния | `lesson13_test3_adjectives.xml` | 9 прилагательных |
| Личные местоимения (падежи) | `pronoun.xml` | 6 местоимений |
| Синонимы | `synonyms.xml` | 94 группы |
| Фразы дня / идиомы | `dayphrases.xml` | 150 идиом |
| Цитаты об изучении языков | `citates.xml` | 28 цитат |
| Справочные HTML-страницы | `help*.html`, `exam_help.html` | 5 файлов |

**Итого в v1:** **`22` урока**, ~**`833` словаря слов**, ~**`9 259` упражнений**, `1 036+` альтернативных ответов, `150` идиом, `28` цитат.

---

## 5. Задел на v2 — Продвинутый IELTS-блок (Уроки 23–34)

Благодаря модульному конвейеру `scripts/extra_lessons.py` все следующие темы добавляются без изменения движка и интерфейса:

1. `L23` — `Past Perfect` и `Future Perfect` (хронология и прогнозы *by 2035*)
2. `L24` — `Present Perfect Continuous` (длительность до настоящего момента)
3. `L25` — Согласование времён и косвенная речь (`Sequence of Tenses`)
4. `L26` — `Second Conditional` и `I wish / If only`
5. `L27` — `Third Conditional` и `Mixed Conditionals`
6. `L28` — `Continuous Passive` и `Perfect Passive` (процессы и карты Task 1)
7. `L29` — Причастия (`Present / Past / Perfect Participles`)
8. `L30` — Герундий и инфинитив (`Gerund vs Infinitive`)
9. `L31` — Сложное дополнение (`Complex Object`: `make/let/expect/allow/cause`)
10. `L32` — Модальные в прошлом (`must/might/could/should + have V3`)
11. `L33` — Расширенные коллокации (`HAVE / TAKE / GET / GO / MAKE / DO`) и перефразирование
12. `L34` — Академические связки, хеджирование и аргументация для **Writing Task 2**
