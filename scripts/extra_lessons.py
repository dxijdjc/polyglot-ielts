#!/usr/bin/env python3
"""Authored lessons 17-22 (missing Polyglot 3.23 basics + IELTS bridges).

Each lesson follows the exact schema used by data/core.json and data/exercises.json.
HTML fragments follow the Axidep 4.53 style (.main, .current, <rus>, <red>).
"""

from __future__ import annotations

EXTRA_HTML_DOCS: dict[str, str] = {
    # ─── L17 ───────────────────────────────────────────────────────────────
    "lesson17_about": """
<h3>Возвратные местоимения и наречия частотности</h3>
<p>В этом уроке вы освоите две важные конструкции разговорного английского и части <b>IELTS Speaking Part 1</b>: возвратные местоимения (<i>myself, yourself…</i>) и точное место наречий частотности (<i>always, usually, often, never…</i>).</p>

<h4>1. Возвратные местоимения</h4>
<p>Используются, когда действие направлено на самого себя (подлежащее и дополнение совпадают). Оборот <red>by myself</red> означает «сам, самостоятельно, без помощи».</p>
<table class="main">
  <tr><th>Личное</th><th>Возвратное</th><th>Пример</th></tr>
  <tr><td>I <rus>я</rus></td><td><b>myself</b></td><td>I taught <b>myself</b> English. <rus>Я сам выучил английский.</rus></td></tr>
  <tr><td>you <rus>ты</rus></td><td><b>yourself</b></td><td>Did you hurt <b>yourself</b>? <rus>Ты поранился?</rus></td></tr>
  <tr><td>he <rus>он</rus></td><td><b>himself</b></td><td>He blamed <b>himself</b>. <rus>Он винил себя.</rus></td></tr>
  <tr><td>she <rus>она</rus></td><td><b>herself</b></td><td>She introduced <b>herself</b>. <rus>Она представилась.</rus></td></tr>
  <tr><td>it <rus>оно/это</rus></td><td><b>itself</b></td><td>The door closed by <b>itself</b>. <rus>Дверь закрылась сама.</rus></td></tr>
  <tr><td>we <rus>мы</rus></td><td><b>ourselves</b></td><td>We enjoyed <b>ourselves</b>. <rus>Мы хорошо провели время.</rus></td></tr>
  <tr><td>you <rus>вы (мн.)</rus></td><td><b>yourselves</b></td><td>Help <b>yourselves</b>! <rus>Угощайтесь!</rus></td></tr>
  <tr><td>they <rus>они</rus></td><td><b>themselves</b></td><td>They prepared <b>themselves</b>. <rus>Они подготовились.</rus></td></tr>
</table>
<p><b>Частая ошибка:</b> не говорите <i>enjoy me</i> или <i>feel myself good</i>! После <i>feel</i>, <i>relax</i>, <i>concentrate</i> возвратное местоимение в английском <b>не ставится</b>.</p>

<h4>2. Наречия частотности и порядок слов</h4>
<table class="main">
  <tr><th>Частота</th><th>Наречие</th><th>Перевод</th></tr>
  <tr><td>100%</td><td><b>always</b></td><td>всегда</td></tr>
  <tr><td>80%</td><td><b>usually</b></td><td>обычно</td></tr>
  <tr><td>60%</td><td><b>often</b></td><td>часто</td></tr>
  <tr><td>40%</td><td><b>sometimes</b></td><td>иногда</td></tr>
  <tr><td>15%</td><td><b>rarely / seldom</b></td><td>редко</td></tr>
  <tr><td>5%</td><td><b>hardly ever</b></td><td>почти никогда</td></tr>
  <tr><td>0%</td><td><b>never</b></td><td>никогда</td></tr>
</table>
<p><b>Золотое правило порядка слов:</b></p>
<ul>
  <li><b>ПЕРЕД</b> смысловым глаголом: I <red>often</red> read in the evening.</li>
  <li><b>ПОСЛЕ</b> глагола <i>to be</i>: She <b>is</b> <red>always</red> on time.</li>
  <li><b>ПОСЛЕ</b> модального или вспомогательного глагола: You <b>can</b> <red>never</red> know.</li>
  <li>После <i>never / hardly ever / rarely</i> <b>не ставим</b> второе отрицание <i>not</i>: I <red>never</red> drink coffee <rus>(а не I don't never)</rus>.</li>
</ul>
""",
    "lesson17_hint_reflexive": """
<h4>Возвратные местоимения</h4>
<table class="main">
  <tr><th>Кто?</th><th>Кого? / Себя</th><th>Самостоятельно</th></tr>
  <tr><td>I</td><td><b>myself</b></td><td>by myself</td></tr>
  <tr><td>you (ед.)</td><td><b>yourself</b></td><td>by yourself</td></tr>
  <tr><td>he</td><td><b>himself</b></td><td>by himself</td></tr>
  <tr><td>she</td><td><b>herself</b></td><td>by herself</td></tr>
  <tr><td>it</td><td><b>itself</b></td><td>by itself</td></tr>
  <tr><td>we</td><td><b>ourselves</b></td><td>by ourselves</td></tr>
  <tr><td>you (мн.)</td><td><b>yourselves</b></td><td>by yourselves</td></tr>
  <tr><td>they</td><td><b>themselves</b></td><td>by themselves</td></tr>
</table>
<p>Устойчивые выражения: <b>enjoy oneself</b> <rus>(хорошо провести время)</rus>, <b>help yourself</b> <rus>(угощайся)</rus>, <b>be proud of oneself</b> <rus>(гордиться собой)</rus>, <b>make oneself at home</b> <rus>(чувствуй себя как дома)</rus>.</p>
""",
    "lesson17_hint_frequency": """
<h4>Порядок слов с наречиями частотности</h4>
<table class="main">
  <tr><th>Тип глагола</th><th>Схема</th><th>Пример</th></tr>
  <tr><td>Смысловой глагол</td><td>S + <red>adv</red> + V</td><td>We <red>usually</red> start at nine.</td></tr>
  <tr><td>Глагол <i>to be</i></td><td>S + am/is/are + <red>adv</red></td><td>He is <red>always</red> late.</td></tr>
  <tr><td>Модальный / do / will</td><td>S + aux + <red>adv</red> + V</td><td>I will <red>never</red> forget this.</td></tr>
  <tr><td>Вопрос</td><td>Aux + S + <red>adv</red> + V?</td><td>Do you <red>often</red> travel?</td></tr>
</table>
<p><b>Шкала:</b> always (100%) → usually (80%) → often (60%) → sometimes (40%) → rarely / seldom (15%) → hardly ever (5%) → never (0%).</p>
<p><b>Важно:</b> с <i>never, rarely, hardly ever</i> не добавляйте <i>don't / doesn't / didn't</i>.</p>
""",
    # ─── L18 ───────────────────────────────────────────────────────────────
    "lesson18_about": """
<h3>Порядковые числительные, путешествия и телефон</h3>
<p>Урок закрывает бытовые темы из базового курса 3.23 и напрямую готовит к <b>IELTS Listening Section 1</b> (даты, этажи, бронирование, рейсы и телефонные звонки).</p>

<h4>1. Порядковые числительные</h4>
<table class="main">
  <tr><th>Число</th><th>Слово</th><th>Сокр.</th><th>Число</th><th>Слово</th><th>Сокр.</th></tr>
  <tr><td>1</td><td><b>first</b></td><td>1st</td><td>12</td><td><b>twelfth</b></td><td>12th</td></tr>
  <tr><td>2</td><td><b>second</b></td><td>2nd</td><td>13</td><td>thirteenth</td><td>13th</td></tr>
  <tr><td>3</td><td><b>third</b></td><td>3rd</td><td>20</td><td><b>twentieth</b></td><td>20th</td></tr>
  <tr><td>4</td><td>fourth</td><td>4th</td><td>21</td><td><b>twenty-first</b></td><td>21st</td></tr>
  <tr><td>5</td><td><b>fifth</b></td><td>5th</td><td>22</td><td>twenty-second</td><td>22nd</td></tr>
  <tr><td>8</td><td>eighth</td><td>8th</td><td>30</td><td><b>thirtieth</b></td><td>30th</td></tr>
  <tr><td>9</td><td><b>ninth</b></td><td>9th</td><td>31</td><td>thirty-first</td><td>31st</td></tr>
</table>
<p>Перед порядковым числительным обычно ставится артикль <red>the</red>: <i>on <b>the second</b> floor</i> (на втором этаже), <i>on <b>the fifth</b> of May</i> (5 мая).</p>
<p>В британском варианте: <red>on the 5th of May</red>; в американском: <red>on May 5th</red>.</p>

<h4>2. Путешествия и телефонный этикет</h4>
<table class="main">
  <tr><th>Ситуация</th><th>Фраза</th><th>Перевод</th></tr>
  <tr><td rowspan="3">Аэропорт / Отель</td><td>boarding pass / gate</td><td>посадочный талон / выход на посадку</td></tr>
  <tr><td>round-trip ticket</td><td>билет туда и обратно</td></tr>
  <tr><td>reservation / luggage / delay</td><td>бронь / багаж / задержка</td></tr>
  <tr><td rowspan="4">Телефон</td><td>Hold on, please.</td><td>Подождите, пожалуйста.</td></tr>
  <tr><td>Leave a message.</td><td>Оставить сообщение.</td></tr>
  <tr><td>Call you back later.</td><td>Перезвонить вам позже.</td></tr>
  <tr><td>Wrong number.</td><td>Вы ошиблись номером.</td></tr>
</table>
""",
    "lesson18_hint_ordinals": """
<h4>Порядковые числительные и даты</h4>
<table class="main">
  <tr><th>Особые формы</th><th>Обратите внимание</th></tr>
  <tr><td>1st — <b>first</b></td><td>21st — twenty-first</td></tr>
  <tr><td>2nd — <b>second</b></td><td>22nd — twenty-second</td></tr>
  <tr><td>3rd — <b>third</b></td><td>23rd — twenty-third</td></tr>
  <tr><td>5th — <b>fifth</b></td><td>12th — <b>twelfth</b> (ve → f)</td></tr>
  <tr><td>8th — <b>eighth</b></td><td>одна буква <i>t</i></td></tr>
  <tr><td>9th — <b>ninth</b></td><td>без буквы <i>e</i></td></tr>
  <tr><td>20th — <b>twentieth</b></td><td>30th — <b>thirtieth</b> (y → ie)</td></tr>
</table>
<p>Предлоги: <b>on</b> the second floor <rus>(на втором этаже)</rus>, <b>on</b> the 5th of May <rus>(5 мая)</rus>, <b>in</b> May <rus>(в мае)</rus>.</p>
""",
    "lesson18_hint_travel_phone": """
<h4>Путешествия и телефон</h4>
<table class="main">
  <tr><th>Английский</th><th>Русский</th></tr>
  <tr><td><b>boarding pass</b></td><td>посадочный талон</td></tr>
  <tr><td><b>gate</b></td><td>выход на посадку</td></tr>
  <tr><td><b>luggage</b> <rus>(неисчисл.!)</rus></td><td>багаж <rus>(не говорим luggages)</rus></td></tr>
  <tr><td><b>delay</b></td><td>задержка (рейса)</td></tr>
  <tr><td><b>reservation</b></td><td>бронирование, бронь</td></tr>
  <tr><td><b>round-trip ticket</b></td><td>билет туда и обратно</td></tr>
  <tr><td><b>hold on</b></td><td>подождите на линии</td></tr>
  <tr><td><b>call back</b></td><td>перезвонить</td></tr>
  <tr><td><b>leave a message</b></td><td>оставить сообщение</td></tr>
  <tr><td><b>wrong number</b></td><td>неправильный номер</td></tr>
  <tr><td><b>This is Anna speaking.</b></td><td>Это Анна (у телефона).</td></tr>
</table>
""",
    # ─── L19 ───────────────────────────────────────────────────────────────
    "lesson19_about": """
<h3>Союз «чтобы» и вопросы к подлежащему</h3>
<p>Две классические ловушки для русскоязычных: дословный перевод «чтобы» через <i>for</i> и лишний вспомогательный глагол <i>do/did</i> в вопросах со словами <i>Who / What</i>.</p>

<h4>1. Как переводить «чтобы»</h4>
<table class="main">
  <tr><th>Случай</th><th>Конструкция</th><th>Пример</th></tr>
  <tr><td>Одно подлежащее (цель)</td><td><red>to + V</red></td><td>I study <b>to pass</b> the exam. <rus>Я учусь, чтобы сдать экзамен.</rus></td></tr>
  <tr><td>Формально (IELTS)</td><td><red>in order to + V</red></td><td>She woke up early <b>in order to</b> catch the train.</td></tr>
  <tr><td>Другое подлежащее</td><td><red>so that + S + can/will/could + V</red></td><td>Speak louder <b>so that</b> everyone <b>can</b> hear you.</td></tr>
  <tr><td>Просьба / желание</td><td><red>want / ask / tell + obj + to + V</red></td><td>I want <b>you to help</b> me. <rus>Я хочу, чтобы ты мне помог.</rus></td></tr>
</table>
<p><b>Нельзя:</b> <i>I came <s>for to</s> learn</i> или <i>I want <s>that you</s> help</i>!</p>

<h4>2. Вопрос к подлежащему vs вопрос к дополнению</h4>
<table class="main">
  <tr><th>Тип вопроса</th><th>Схема</th><th>Пример</th></tr>
  <tr><td>К <b>подлежащему</b> (Кто? Что делает?)</td><td>Who/What + <red>V (без do/does/did!)</red></td><td><b>Who called</b> you? <rus>Кто тебе позвонил?</rus><br/><b>What happened</b>? <rus>Что случилось?</rus></td></tr>
  <tr><td>К <b>дополнению</b> (Кого? Что?)</td><td>Who/What + <red>do/does/did</red> + S + V?</td><td><b>Who did you call</b>? <rus>Кому ты позвонил?</rus><br/><b>What did she buy</b>? <rus>Что она купила?</rus></td></tr>
</table>
""",
    "lesson19_hint_purpose": """
<h4>Союз «чтобы» (Purpose &amp; Requests)</h4>
<table class="main">
  <tr><th>Конструкция</th><th>Когда использовать</th></tr>
  <tr><td><b>to + V</b></td><td>нейтральная цель: <i>I went there to talk.</i></td></tr>
  <tr><td><b>in order to + V</b></td><td>формальная цель (Writing): <i>in order to reduce traffic.</i></td></tr>
  <tr><td><b>so that + S + can/could/will</b></td><td>результат для другого лица / в будущем: <i>so that we can finish.</i></td></tr>
  <tr><td><b>want / ask / tell + someone + to V</b></td><td>«хочу / прошу / говорю, чтобы кто-то сделал»</td></tr>
</table>
<p>Ошибки: <b>не</b> ставьте <i>for</i> перед глаголом (<s>for buy</s> → <b>to buy</b>) и <b>не</b> ставьте <i>that</i> после <i>want</i> (<s>want that he comes</s> → <b>want him to come</b>).</p>
""",
    "lesson19_hint_subject_q": """
<h4>Вопросы к подлежащему vs к дополнению</h4>
<table class="main">
  <tr><th>Время</th><th>Кто/Что (подлежащее)</th><th>Кого/Что (дополнение)</th></tr>
  <tr><td>Present</td><td>Who <red>helps</red> you? <rus>(глагол + -s)</rus></td><td>Who <red>do</red> you help?</td></tr>
  <tr><td>Past</td><td>Who <red>called</red> you? <rus>(V2 без did)</rus></td><td>Who <red>did</red> you call?</td></tr>
  <tr><td>Future</td><td>Who <red>will help</red> us?</td><td>Who <red>will</red> we help?</td></tr>
</table>
<p><b>Проверка:</b> замените <i>Who</i> на <i>He</i>. Если получилось «<b>He</b> called you» → это подлежащее, <i>do/does/did</i> <b>не нужны</b>!</p>
""",
    # ─── L20 ───────────────────────────────────────────────────────────────
    "lesson20_about": """
<h3>Условные предложения (0 и 1 тип) и базовый пассив</h3>
<p>Ключевые грамматические опоры для <b>IELTS Task 1</b> (описание процессов в страдательном залоге) и <b>Task 2</b> (причинно-следственные аргументы).</p>

<h4>1. Zero и First Conditional</h4>
<table class="main">
  <tr><th>Тип</th><th>Условие (if-часть)</th><th>Результат</th><th>Когда используем</th></tr>
  <tr><td><b>Zero (0)</b></td><td>If + <red>Present Simple</red></td><td><red>Present Simple</red></td><td>Факты, законы природы, привычки</td></tr>
  <tr><td><b>First (1)</b></td><td>If + <red>Present Simple</red></td><td><red>will + V</red></td><td>Реальное условие в будущем</td></tr>
</table>
<p><b>Главное правило:</b> после <red>if / unless / when</red> в реальном будущем <b>не ставится will</b>!</p>
<ul>
  <li>Верно: If it <b>rains</b> tomorrow, we <b>will stay</b> home.</li>
  <li>Ошибка: If it <s>will rain</s> tomorrow…</li>
  <li><b>unless</b> = <i>if … not</i> (если не): We will be late <b>unless</b> we leave now.</li>
</ul>

<h4>2. Базовый страдательный залог (Simple Passive)</h4>
<table class="main">
  <tr><th>Время</th><th>Формула</th><th>Пример</th></tr>
  <tr><td>Present Simple</td><td><b>am / is / are + <red>V3</red></b></td><td>These cars <b>are produced</b> in Japan.</td></tr>
  <tr><td>Past Simple</td><td><b>was / were + <red>V3</red></b></td><td>The bridge <b>was built</b> in 1998.</td></tr>
  <tr><td>Future Simple</td><td><b>will be + <red>V3</red></b></td><td>The order <b>will be delivered</b> tomorrow.</td></tr>
</table>
<p>Чтобы указать, <b>кем</b> выполнено действие, используется предлог <red>by</red>: <i>The book was written <b>by</b> a young author.</i></p>
""",
    "lesson20_hint_conditionals": """
<h4>Условные предложения 0 и 1 типа</h4>
<table class="main">
  <tr><th>Тип</th><th>If-часть</th><th>Главная часть</th></tr>
  <tr><td><b>Zero</b> (факты)</td><td>If + Present Simple</td><td>Present Simple</td></tr>
  <tr><td><b>First</b> (будущее)</td><td>If + Present Simple <red>(БЕЗ will!)</red></td><td>will + V</td></tr>
</table>
<p>Примеры: <i>If you heat water, it boils.</i> · <i>If we hurry, we will catch the bus.</i></p>
<p>Части предложения можно менять местами: запятая ставится только если <i>If</i> стоит в начале. Слово <b>unless</b> означает «если не» и уже содержит отрицание.</p>
""",
    "lesson20_hint_passive": """
<h4>Simple Passive (Страдательный залог)</h4>
<table class="main">
  <tr><th>Время</th><th>Утверждение</th><th>Отрицание / Вопрос</th></tr>
  <tr><td>Present</td><td>am / is / are + <red>V3</red></td><td>isn't / aren't + V3 · Is/Are … V3?</td></tr>
  <tr><td>Past</td><td>was / were + <red>V3</red></td><td>wasn't / weren't + V3 · Was/Were … V3?</td></tr>
  <tr><td>Future</td><td>will be + <red>V3</red></td><td>won't be + V3 · Will … be V3?</td></tr>
</table>
<p><b>V3:</b> build → <b>built</b>, write → <b>written</b>, make → <b>made</b>, sell → <b>sold</b>, produce → <b>produced</b>, deliver → <b>delivered</b>, cancel → <b>cancelled</b>, publish → <b>published</b>, repair → <b>repaired</b>, discover → <b>discovered</b>.</p>
<p>Исполнитель действия: предлог <red>by</red>.</p>
""",
    # ─── L21 ───────────────────────────────────────────────────────────────
    "lesson21_about": """
<h3>Relative Clauses и союзы уступки / контраста (IELTS)</h3>
<p>Сложноподчинённые предложения с определительными и уступительными союзами напрямую повышают балл по критерию <b>Grammatical Range and Accuracy (Band 6.5–7.5)</b>.</p>

<h4>1. Определительные придаточные (Relative Clauses)</h4>
<table class="main">
  <tr><th>Союз</th><th>Для чего</th><th>Пример</th></tr>
  <tr><td><b>who</b></td><td>люди</td><td>The teacher <b>who</b> helped me lives abroad.</td></tr>
  <tr><td><b>which</b></td><td>предметы, идеи, явления</td><td>The policy <b>which</b> reduces pollution is popular.</td></tr>
  <tr><td><b>that</b></td><td>люди и предметы <rus>(без запятых!)</rus></td><td>People <b>that</b> work remotely save time.</td></tr>
  <tr><td><b>whose</b></td><td>принадлежность (чей?)</td><td>A student <b>whose</b> notes are clear learns faster.</td></tr>
  <tr><td><b>where</b></td><td>место</td><td>The city <b>where</b> I grew up has grown fast.</td></tr>
</table>
<p><b>Defining</b> (уточняющее, <b>без запятых</b>): определяет, о каком именно предмете речь (можно заменить на <i>that</i>).<br/>
<b>Non-defining</b> (дополнительная деталь, <b>в запятых</b>): <i>London<b>, which</b> is the capital, attracts tourists.</i> (Здесь <i>that</i> <b>запрещён</b>!)</p>

<h4>2. Уступка и контраст</h4>
<table class="main">
  <tr><th>Союз</th><th>После него ставится</th><th>Пример</th></tr>
  <tr><td><b>although / even though</b> <rus>(хотя)</rus></td><td><red>S + V</red> <rus>(без but!)</rus></td><td><b>Although</b> tuition is high, demand is rising.</td></tr>
  <tr><td><b>despite / in spite of</b> <rus>(несмотря на)</rus></td><td><red>noun / V-ing</red> <rus>(не S+V!)</rus></td><td><b>Despite</b> the rain, the event continued.</td></tr>
  <tr><td><b>whereas / while</b> <rus>(в то время как)</rus></td><td>S + V (контраст 2 фактов)</td><td>Trains are fast, <b>whereas</b> buses are cheaper.</td></tr>
  <tr><td><b>however</b> <rus>(однако)</rus></td><td>новое предложение + запятая</td><td>The plan is risky. <b>However,</b> it may work.</td></tr>
</table>
""",
    "lesson21_hint_relative": """
<h4>Relative Clauses</h4>
<table class="main">
  <tr><th>Слово</th><th>Связывает с</th><th>Примечание</th></tr>
  <tr><td><b>who</b></td><td>люди</td><td>можно заменить на <i>that</i> в defining clause</td></tr>
  <tr><td><b>which</b></td><td>вещи / идеи / всё предложение</td><td>единственный вариант после запятой для вещей</td></tr>
  <tr><td><b>that</b></td><td>люди / вещи</td><td><b>не</b> используется после запятой</td></tr>
  <tr><td><b>whose</b></td><td>принадлежность</td><td>всегда перед существительным (<i>whose car</i>)</td></tr>
  <tr><td><b>where</b></td><td>место</td><td>означает «в котором / где»</td></tr>
</table>
""",
    "lesson21_hint_contrast": """
<h4>Союзы уступки и контраста</h4>
<table class="main">
  <tr><th>Союз</th><th>Грамматика</th><th>Ловушка!</th></tr>
  <tr><td><b>although / even though</b></td><td>+ подлежащее + глагол</td><td><b>НЕ</b> добавляйте <i>but</i> во вторую часть!</td></tr>
  <tr><td><b>despite</b></td><td>+ существительное / V-ing</td><td><b>БЕЗ</b> предлога <i>of</i>! (<s>despite of</s>)</td></tr>
  <tr><td><b>in spite of</b></td><td>+ существительное / V-ing</td><td>с предлогом <i>of</i></td></tr>
  <tr><td><b>whereas / while</b></td><td>+ подлежащее + глагол</td><td>сравнивает две разные вещи</td></tr>
  <tr><td><b>however</b></td><td>. However, S + V</td><td>отделяется запятой</td></tr>
</table>
""",
    # ─── L22 ───────────────────────────────────────────────────────────────
    "lesson22_about": """
<h3>Язык графиков (IELTS Task 1) и ключевые коллокации</h3>
<p>Инструментарий для описания графиков в <b>Writing Task 1</b> и естественной академической сочетаемости слов (<b>Lexical Resource</b>).</p>

<h4>1. Описание трендов и предлоги данных</h4>
<table class="main">
  <tr><th>Направление</th><th>Глагол + наречие</th><th>Существительное + прилаг.</th></tr>
  <tr><td>Рост ↑</td><td>increase / rise / grow <b>sharply</b></td><td>a <b>sharp</b> rise / increase</td></tr>
  <tr><td>Плавный рост ↗</td><td>grow / increase <b>steadily / gradually</b></td><td>a <b>steady / gradual</b> growth</td></tr>
  <tr><td>Небольшой рост</td><td>rise <b>slightly</b></td><td>a <b>slight</b> increase</td></tr>
  <tr><td>Падение ↓</td><td>decrease / drop / fall <b>dramatically</b></td><td>a <b>dramatic</b> drop / fall</td></tr>
  <tr><td>Стабильность →</td><td colspan="2"><b>remain stable</b> · <b>fluctuate</b> <rus>(колебаться)</rus></td></tr>
</table>
<table class="main">
  <tr><th>Предлог</th><th>Значение</th><th>Пример</th></tr>
  <tr><td><b>from X to Y</b></td><td>от X до Y</td><td>increased <b>from</b> 20% <b>to</b> 50%</td></tr>
  <tr><td><b>by</b></td><td><b>НА</b> сколько изменилось</td><td>rose <b>by</b> 30%</td></tr>
  <tr><td><b>at</b></td><td>уровень (остановилось НА)</td><td>stood <b>at</b> 40%</td></tr>
  <tr><td><b>account for</b></td><td>составлять долю</td><td>Cars <b>accounted for</b> 30% of trips.</td></tr>
</table>
<p><b>Сравнения:</b> <i>twice as high as</i> (вдвое выше, чем), <i>significantly higher than</i> (значительно выше, чем), <i>compared with</i> (по сравнению с).</p>

<h4>2. Ключевые коллокации: do / make / have / take</h4>
<table class="main">
  <tr><th>Глагол</th><th>Устойчивые сочетания</th></tr>
  <tr><td><b>do</b></td><td>research, homework, harm, business</td></tr>
  <tr><td><b>make</b></td><td>a decision, progress, a mistake, an effort</td></tr>
  <tr><td><b>have</b></td><td>an impact, access, an effect</td></tr>
  <tr><td><b>take</b></td><td>part, place, action, measures</td></tr>
</table>
""",
    "lesson22_hint_trends": """
<h4>Тренды, предлоги и сравнения (Task 1)</h4>
<table class="main">
  <tr><th>Предлог / оборот</th><th>Смысл</th></tr>
  <tr><td>increase <b>from</b> 10% <b>to</b> 30%</td><td>вырос с 10% до 30%</td></tr>
  <tr><td>increase <b>by</b> 20%</td><td>вырос <b>на</b> 20%</td></tr>
  <tr><td>stand <b>at</b> 40%</td><td>находиться на уровне 40%</td></tr>
  <tr><td>account <b>for</b> 25%</td><td>составлять долю в 25%</td></tr>
  <tr><td><b>twice as high as</b></td><td>в два раза выше, чем</td></tr>
  <tr><td><b>significantly higher than</b></td><td>значительно выше, чем</td></tr>
  <tr><td><b>compared with</b></td><td>по сравнению с</td></tr>
</table>
<p><b>Стиль:</b> глагол + наречие (<i>rose sharply</i>) ↔ a + прилагательное + существительное (<i>a sharp rise</i>).</p>
""",
    "lesson22_hint_collocations": """
<h4>Коллокации: do / make / have / take</h4>
<table class="main">
  <tr><th>do</th><th>make</th><th>have</th><th>take</th></tr>
  <tr>
    <td>do <b>research</b><br/>do <b>homework</b><br/>do <b>harm</b><br/>do <b>business</b></td>
    <td>make <b>a decision</b><br/>make <b>progress</b><br/>make <b>a mistake</b><br/>make <b>an effort</b></td>
    <td>have <b>an impact</b><br/>have <b>access</b><br/>have <b>an effect</b></td>
    <td>take <b>part</b><br/>take <b>place</b><br/>take <b>action</b><br/>take <b>measures</b></td>
  </tr>
</table>
<p><b>Частые ошибки IELTS:</b> <s>make research</s> → <b>do research</b>, <s>do a decision</s> → <b>make a decision</b>, <s>do a mistake</s> → <b>make a mistake</b>, <s>make harm</s> → <b>do harm</b>.</p>
""",
}


def _ex(eng: str, rus: str, **meta) -> list:
    if meta:
        return [eng, rus, meta]
    return [eng, rus]


EXTRA_LESSONS: list[dict] = [
    # ═══════════════════════════════════════════════════════════════════════
    # LESSON 17 — Reflexive Pronouns & Adverbs of Frequency (3.23)
    # ═══════════════════════════════════════════════════════════════════════
    {
        "id": 17,
        "name": "Урок 17",
        "title": "Возвратные местоимения и наречия частотности",
        "source": "3.23",
        "about_html_key": "lesson17_about",
        "vocabulary": [
            {
                "id": "17",
                "title": "Новые слова",
                "groups": [
                    {
                        "name": "Возвратные местоимения",
                        "words": [
                            {"e": "myself", "r": "себя, сам (я)"},
                            {"e": "yourself", "r": "себя, сам (ты)"},
                            {"e": "himself", "r": "себя, сам (он)"},
                            {"e": "herself", "r": "себя, сама (она)"},
                            {"e": "itself", "r": "себя, само (оно)"},
                            {"e": "ourselves", "r": "себя, сами (мы)"},
                            {"e": "yourselves", "r": "себя, сами (вы)"},
                            {"e": "themselves", "r": "себя, сами (они)"},
                        ],
                    },
                    {
                        "name": "Наречия частотности",
                        "words": [
                            {"e": "always", "r": "всегда (100%)"},
                            {"e": "usually", "r": "обычно (80%)"},
                            {"e": "often", "r": "часто (60%)"},
                            {"e": "sometimes", "r": "иногда (40%)"},
                            {"e": "rarely", "r": "редко (15%)"},
                            {"e": "seldom", "r": "изредка, редко (15%)"},
                            {"e": "hardly ever", "r": "почти никогда (5%)"},
                            {"e": "never", "r": "никогда (0%)"},
                        ],
                    },
                    {
                        "name": "Глаголы и слова привычек",
                        "words": [
                            {"e": "enjoy", "r": "наслаждаться, хорошо проводить время"},
                            {"e": "hurt", "r": "поранить, причинить боль"},
                            {"e": "teach", "r": "учить, обучать"},
                            {"e": "prepare", "r": "готовить, готовиться"},
                            {"e": "introduce", "r": "представлять, знакомить"},
                            {"e": "blame", "r": "винить"},
                            {"e": "habit", "r": "привычка"},
                            {"e": "late", "r": "поздний, опаздывающий"},
                            {"e": "early", "r": "ранний, рано"},
                        ],
                    },
                ],
            }
        ],
        "word_bank": {
            "groups": [
                ["myself", "yourself", "himself", "herself", "itself", "ourselves", "themselves"],
                ["always", "usually", "often", "sometimes", "rarely", "seldom", "never"],
                ["enjoy", "hurt", "teach", "prepare", "introduce", "blame"],
                ["do", "does", "did", "is", "are", "was", "were", "will"],
            ],
            "items": [
                {"k": "myself", "v": ["me", "my", "yourself", "himself"]},
                {"k": "yourself", "v": ["you", "your", "myself", "yourselves"]},
                {"k": "himself", "v": ["him", "his", "herself", "itself"]},
                {"k": "herself", "v": ["her", "himself", "myself"]},
                {"k": "ourselves", "v": ["us", "our", "themselves", "yourselves"]},
                {"k": "themselves", "v": ["them", "their", "ourselves", "himself"]},
                {"k": "always", "v": ["usually", "often", "never", "is"]},
                {"k": "never", "v": ["always", "rarely", "not", "don't"]},
            ],
        },
        "exercises": [
            # Reflexive pronouns (32)
            _ex("I always enjoy myself here.", "Я всегда хорошо провожу здесь время.", t="Present", f="Positive", h="lesson17_hint_reflexive"),
            _ex("Did you enjoy yourself {you} at the party?", "Ты хорошо провёл время на вечеринке?", t="Past", f="Question", h="lesson17_hint_reflexive"),
            _ex("We enjoyed ourselves {us} yesterday.", "Мы отлично провели время вчера.", t="Past", f="Positive", h="lesson17_hint_reflexive"),
            _ex("They really enjoyed themselves {them} in London.", "Им очень понравилось в Лондоне.", t="Past", f="Positive", h="lesson17_hint_reflexive"),
            _ex("I taught myself {me} English.", "Я сам выучил английский.", t="Past", f="Positive", h="lesson17_hint_reflexive"),
            _ex("She taught herself {her} to drive.", "Она сама научилась водить.", t="Past", f="Positive", h="lesson17_hint_reflexive"),
            _ex("He hurt himself {him} during the game.", "Он поранился во время игры.", t="Past", f="Positive", h="lesson17_hint_reflexive"),
            _ex("Did she hurt herself {her}?", "Она поранилась?", t="Past", f="Question", h="lesson17_hint_reflexive"),
            _ex("Be careful not to hurt yourself {you}.", "Осторожно, не поранься.", t="Present", f="Positive", h="lesson17_hint_reflexive"),
            _ex("Don't blame yourself {you} for this mistake.", "Не вини себя за эту ошибку.", t="Present", f="Negative", h="lesson17_hint_reflexive"),
            _ex("He always blames himself {him}.", "Он всегда винит себя.", t="Present", f="Positive", h="lesson17_hint_reflexive"),
            _ex("They shouldn't blame themselves {them}.", "Им не следует винить себя.", t="Present", f="Negative", h="lesson17_hint_reflexive"),
            _ex("She introduced herself {her} to the team.", "Она представилась команде.", t="Past", f="Positive", h="lesson17_hint_reflexive"),
            _ex("Let me introduce myself {me}.", "Позвольте мне представиться.", t="Present", f="Positive", h="lesson17_hint_reflexive"),
            _ex("He prepared himself {him} for the exam.", "Он подготовил себя к экзамену.", t="Past", f="Positive", h="lesson17_hint_reflexive"),
            _ex("We prepared ourselves {us} for the trip.", "Мы подготовились к поездке.", t="Past", f="Positive", h="lesson17_hint_reflexive"),
            _ex("I cooked dinner [by myself] {me}.", "Я приготовил ужин сам.", t="Past", f="Positive", h="lesson17_hint_reflexive"),
            _ex("She lives [by herself] {her}.", "Она живёт одна (самостоятельно).", t="Present", f="Positive", h="lesson17_hint_reflexive"),
            _ex("He repaired the bike [by himself] {him}.", "Он починил велосипед сам.", t="Past", f="Positive", h="lesson17_hint_reflexive"),
            _ex("They built the house [by themselves] {them}.", "Они построили дом сами.", t="Past", f="Positive", h="lesson17_hint_reflexive"),
            _ex("Can you do it [by yourself] {you}?", "Ты можешь сделать это сам?", t="Present", f="Question", h="lesson17_hint_reflexive"),
            _ex("We will finish the project [by ourselves] {us}.", "Мы закончим проект самостоятельно.", t="Future", f="Positive", h="lesson17_hint_reflexive"),
            _ex("The door closed [by itself] {it}.", "Дверь закрылась сама.", t="Past", f="Positive", h="lesson17_hint_reflexive"),
            _ex("The problem won't solve itself {it}.", "Проблема не решится сама собой.", t="Future", f="Negative", h="lesson17_hint_reflexive"),
            _ex("She saw herself {her} in the mirror.", "Она увидела себя в зеркале.", t="Past", f="Positive", h="lesson17_hint_reflexive"),
            _ex("He bought himself {him} a new laptop.", "Он купил себе новый ноутбук.", t="Past", f="Positive", h="lesson17_hint_reflexive"),
            _ex("I made myself {me} a cup of coffee.", "Я сделал себе чашку кофе.", t="Past", f="Positive", h="lesson17_hint_reflexive"),
            _ex("Help yourselves {yourself} to the fruit.", "Угощайтесь фруктами.", t="Present", f="Positive", h="lesson17_hint_reflexive"),
            _ex("We are proud of ourselves {us}.", "Мы гордимся собой.", t="Present", f="Positive", h="lesson17_hint_reflexive"),
            _ex("She will be proud of herself {her}.", "Она будет гордиться собой.", t="Future", f="Positive", h="lesson17_hint_reflexive"),
            _ex("He often talks to himself {him}.", "Он часто разговаривает сам с собой.", t="Present", f="Positive", h="lesson17_hint_reflexive"),
            _ex("Children, please behave yourselves {yourself}.", "Дети, пожалуйста, ведите себя хорошо.", t="Present", f="Positive", h="lesson17_hint_reflexive"),
            # Adverbs of frequency (33)
            _ex("I always wake up early.", "Я всегда просыпаюсь рано.", t="Present", f="Positive", h="lesson17_hint_frequency"),
            _ex("She is always late for work.", "Она всегда опаздывает на работу.", t="Present", f="Positive", h="lesson17_hint_frequency"),
            _ex("He is never late.", "Он никогда не опаздывает.", t="Present", f="Positive", h="lesson17_hint_frequency"),
            _ex("I usually drink tea in the morning.", "Я обычно пью чай утром.", t="Present", f="Positive", h="lesson17_hint_frequency"),
            _ex("We usually prepare dinner together.", "Мы обычно готовим ужин вместе.", t="Present", f="Positive", h="lesson17_hint_frequency"),
            _ex("They often travel in summer.", "Они часто путешествуют летом.", t="Present", f="Positive", h="lesson17_hint_frequency"),
            _ex("Do you often read in English?", "Ты часто читаешь на английском?", t="Present", f="Question", h="lesson17_hint_frequency"),
            _ex("Does he always come early?", "Он всегда приходит рано?", t="Present", f="Question", h="lesson17_hint_frequency"),
            _ex("She sometimes forgets her keys.", "Она иногда забывает ключи.", t="Present", f="Positive", h="lesson17_hint_frequency"),
            _ex("Sometimes I walk to the office.", "Иногда я хожу в офис пешком.", t="Present", f="Positive", h="lesson17_hint_frequency", a=["I sometimes walk to the office."]),
            _ex("I rarely {don't} watch television.", "Я редко смотрю телевизор.", t="Present", f="Positive", h="lesson17_hint_frequency", a=["I seldom watch television.", "I rarely watch TV."]),
            _ex("He seldom {doesn't} eats fast food.", "Он редко ест фастфуд.", t="Present", f="Positive", h="lesson17_hint_frequency", a=["He rarely eats fast food."]),
            _ex("We [hardly ever] {don't} argue.", "Мы почти никогда не спорим.", t="Present", f="Positive", h="lesson17_hint_frequency"),
            _ex("She [hardly ever] {doesn't} goes out late.", "Она почти никогда не выходит поздно.", t="Present", f="Positive", h="lesson17_hint_frequency"),
            _ex("I never {don't} drink coffee at night.", "Я никогда не пью кофе на ночь.", t="Present", f="Positive", h="lesson17_hint_frequency"),
            _ex("They never {don't} miss a lesson.", "Они никогда не пропускают урок.", t="Present", f="Positive", h="lesson17_hint_frequency"),
            _ex("You can never know the future.", "Никогда нельзя знать будущее.", t="Present", f="Positive", h="lesson17_hint_frequency"),
            _ex("I will never forget your help.", "Я никогда не забуду твою помощь.", t="Future", f="Positive", h="lesson17_hint_frequency"),
            _ex("We will always remember this day.", "Мы всегда будем помнить этот день.", t="Future", f="Positive", h="lesson17_hint_frequency"),
            _ex("He doesn't always agree with us.", "Он не всегда соглашается с нами.", t="Present", f="Negative", h="lesson17_hint_frequency"),
            _ex("It doesn't often rain here.", "Здесь не часто идёт дождь.", t="Present", f="Negative", h="lesson17_hint_frequency"),
            _ex("She wasn't usually so quiet.", "Она обычно не была такой тихой.", t="Past", f="Negative", h="lesson17_hint_frequency"),
            _ex("We were always happy there.", "Мы всегда были там счастливы.", t="Past", f="Positive", h="lesson17_hint_frequency"),
            _ex("Reading early is a good habit.", "Чтение рано утром — хорошая привычка.", t="Present", f="Positive", h="lesson17_hint_frequency"),
            _ex("He always checks his email before work.", "Он всегда проверяет почту перед работой.", t="Present", f="Positive", h="lesson17_hint_frequency"),
            _ex("I usually have breakfast at eight.", "Я обычно завтракаю в восемь.", t="Present", f="Positive", h="lesson17_hint_frequency"),
            _ex("Are you always so busy?", "Ты всегда так занят?", t="Present", f="Question", h="lesson17_hint_frequency"),
            _ex("Is she often tired after work?", "Она часто устаёт после работы?", t="Present", f="Question", h="lesson17_hint_frequency"),
            _ex("I rarely go to bed early.", "Я редко ложусь спать рано.", t="Present", f="Positive", h="lesson17_hint_frequency", a=["I seldom go to bed early."]),
            _ex("They are sometimes noisy at night.", "Они иногда шумят ночью.", t="Present", f="Positive", h="lesson17_hint_frequency"),
            _ex("I always try to be polite.", "Я всегда стараюсь быть вежливым.", t="Present", f="Positive", h="lesson17_hint_frequency"),
            _ex("He rarely talks about his habits.", "Он редко говорит о своих привычках.", t="Present", f="Positive", h="lesson17_hint_frequency"),
            _ex("Will you always live in this city?", "Ты всегда будешь жить в этом городе?", t="Future", f="Question", h="lesson17_hint_frequency"),
        ],
    },
    # ═══════════════════════════════════════════════════════════════════════
    # LESSON 18 — Ordinal Numbers, Travel & Phone (3.23)
    # ═══════════════════════════════════════════════════════════════════════
    {
        "id": 18,
        "name": "Урок 18",
        "title": "Порядковые числительные, путешествия и телефон",
        "source": "3.23",
        "about_html_key": "lesson18_about",
        "vocabulary": [
            {
                "id": "18",
                "title": "Новые слова",
                "groups": [
                    {
                        "name": "Порядковые числительные",
                        "words": [
                            {"e": "first", "r": "первый (1st)"},
                            {"e": "second", "r": "второй (2nd)"},
                            {"e": "third", "r": "третий (3rd)"},
                            {"e": "fourth", "r": "четвёртый (4th)"},
                            {"e": "fifth", "r": "пятый (5th)"},
                            {"e": "eighth", "r": "восьмой (8th)"},
                            {"e": "ninth", "r": "девятый (9th)"},
                            {"e": "twelfth", "r": "двенадцатый (12th)"},
                            {"e": "twentieth", "r": "двадцатый (20th)"},
                            {"e": "twenty-first", "r": "двадцать первый (21st)"},
                            {"e": "thirtieth", "r": "тридцатый (30th)"},
                            {"e": "floor", "r": "этаж, пол"},
                        ],
                    },
                    {
                        "name": "Путешествия",
                        "words": [
                            {"e": "boarding pass", "r": "посадочный талон"},
                            {"e": "gate", "r": "выход на посадку"},
                            {"e": "reservation", "r": "бронирование, бронь"},
                            {"e": "luggage", "r": "багаж"},
                            {"e": "delay", "r": "задержка"},
                            {"e": "round-trip ticket", "r": "билет туда и обратно"},
                            {"e": "flight", "r": "рейс, полёт"},
                            {"e": "passport", "r": "паспорт"},
                            {"e": "hotel", "r": "отель"},
                        ],
                    },
                    {
                        "name": "Телефон",
                        "words": [
                            {"e": "hold on", "r": "подождать (на линии)"},
                            {"e": "leave a message", "r": "оставить сообщение"},
                            {"e": "wrong number", "r": "неправильный номер"},
                            {"e": "call back", "r": "перезвонить"},
                            {"e": "speaking", "r": "у телефона (говорит)"},
                            {"e": "busy", "r": "занято / занят"},
                            {"e": "line", "r": "линия"},
                            {"e": "reception", "r": "ресепшн, стойка регистрации"},
                            {"e": "arrive", "r": "прибывать"},
                        ],
                    },
                ],
            }
        ],
        "word_bank": {
            "groups": [
                ["first", "second", "third", "fourth", "fifth", "ninth", "twelfth", "twentieth", "thirtieth"],
                ["on", "in", "at", "of", "the", "a"],
                ["flight", "gate", "luggage", "delay", "reservation", "passport"],
                ["hold", "call", "leave", "wrong", "speaking", "back"],
            ],
            "items": [
                {"k": "first", "v": ["one", "second", "third"]},
                {"k": "second", "v": ["two", "first", "third"]},
                {"k": "third", "v": ["three", "first", "second"]},
                {"k": "fifth", "v": ["five", "fourth", "ninth"]},
                {"k": "twelfth", "v": ["twelve", "twentieth", "tenth"]},
                {"k": "on", "v": ["in", "at", "to"]},
                {"k": "luggage", "v": ["luggages", "bag", "bags"]},
            ],
        },
        "exercises": [
            # Ordinals & dates (28)
            _ex("Our office is on [the second] {in} floor.", "Наш офис на втором этаже.", t="Present", f="Positive", h="lesson18_hint_ordinals"),
            _ex("She lives on [the fifth] {in} floor.", "Она живёт на пятом этаже.", t="Present", f="Positive", h="lesson18_hint_ordinals"),
            _ex("The cafe is on [the first] {in} floor.", "Кафе на первом этаже.", t="Present", f="Positive", h="lesson18_hint_ordinals"),
            _ex("His room is on [the third] {in} floor.", "Его комната на третьем этаже.", t="Present", f="Positive", h="lesson18_hint_ordinals"),
            _ex("We met on [the fourth] floor.", "Мы встретились на четвёртом этаже.", t="Past", f="Positive", h="lesson18_hint_ordinals"),
            _ex("This is my first {one} trip to London.", "Это моя первая поездка в Лондон.", t="Present", f="Positive", h="lesson18_hint_ordinals"),
            _ex("It was her second {two} visit here.", "Это был её второй визит сюда.", t="Past", f="Positive", h="lesson18_hint_ordinals"),
            _ex("He won [the third] {three} place.", "Он занял третье место.", t="Past", f="Positive", h="lesson18_hint_ordinals"),
            _ex("My birthday is on [the fifth] of May.", "Мой день рождения пятого мая.", t="Present", f="Positive", h="lesson18_hint_ordinals", a=["My birthday is on May fifth.", "My birthday is on May 5th.", "My birthday is on the 5th of May."]),
            _ex("The exam is on [the twelfth] of June.", "Экзамен двенадцатого июня.", t="Present", f="Positive", h="lesson18_hint_ordinals", a=["The exam is on June 12th.", "The exam is on the 12th of June."]),
            _ex("They will arrive on [the ninth] of April.", "Они прибудут девятого апреля.", t="Future", f="Positive", h="lesson18_hint_ordinals", a=["They will arrive on April 9th.", "They will arrive on the 9th of April."]),
            _ex("Today is [the twentieth] of March.", "Сегодня двадцатое марта.", t="Present", f="Positive", h="lesson18_hint_ordinals", a=["Today is March 20th.", "Today is the 20th of March."]),
            _ex("The meeting is on [the thirtieth] of May.", "Встреча тридцатого мая.", t="Present", f="Positive", h="lesson18_hint_ordinals", a=["The meeting is on May 30th.", "The meeting is on the 30th of May."]),
            _ex("Tomorrow is [the twenty-first] of July.", "Завтра двадцать первое июля.", t="Present", f="Positive", h="lesson18_hint_ordinals", a=["Tomorrow is July 21st.", "Tomorrow is the 21st of July."]),
            _ex("He lives in [the eighth] apartment on the left.", "Он живёт в восьмой квартире слева.", t="Present", f="Positive", h="lesson18_hint_ordinals"),
            _ex("Is it your first time in this hotel?", "Вы впервые в этом отеле?", t="Present", f="Question", h="lesson18_hint_ordinals"),
            _ex("Take [the first] turn on the right.", "Поверните на первом повороте направо.", t="Present", f="Positive", h="lesson18_hint_ordinals"),
            _ex("The train leaves from [the second] platform.", "Поезд отправляется со второй платформы.", t="Present", f="Positive", h="lesson18_hint_ordinals"),
            _ex("This is not my first attempt.", "Это не моя первая попытка.", t="Present", f="Negative", h="lesson18_hint_ordinals"),
            _ex("She didn't pass on [the first] try.", "Она не сдала с первой попытки.", t="Past", f="Negative", h="lesson18_hint_ordinals"),
            _ex("December is [the twelfth] month of the year.", "Декабрь — двенадцатый месяц года.", t="Present", f="Positive", h="lesson18_hint_ordinals"),
            _ex("May is [the fifth] month.", "Май — пятый месяц.", t="Present", f="Positive", h="lesson18_hint_ordinals"),
            _ex("We booked a table for [the eighth] of October.", "Мы забронировали столик на восьмое октября.", t="Past", f="Positive", h="lesson18_hint_ordinals", a=["We booked a table for October 8th.", "We booked a table for the 8th of October."]),
            _ex("He will finish on [the third] of August.", "Он закончит третьего августа.", t="Future", f="Positive", h="lesson18_hint_ordinals", a=["He will finish on August 3rd.", "He will finish on the 3rd of August."]),
            _ex("Her office wasn't on [the fourth] floor.", "Её офис не был на четвёртом этаже.", t="Past", f="Negative", h="lesson18_hint_ordinals"),
            _ex("Where is [the ninth] gate?", "Где девятый выход на посадку?", t="Present", f="Question", h="lesson18_hint_ordinals"),
            _ex("We are waiting for [the second] bus.", "Мы ждём второй автобус.", t="Present", f="Positive", h="lesson18_hint_ordinals"),
            _ex("He read [the twentieth] page yesterday.", "Он прочитал двадцатую страницу вчера.", t="Past", f="Positive", h="lesson18_hint_ordinals"),
            # Travel (20)
            _ex("Here is my [boarding pass] and passport.", "Вот мой посадочный талон и паспорт.", t="Present", f="Positive", h="lesson18_hint_travel_phone"),
            _ex("Please show your [boarding pass] at the gate.", "Пожалуйста, покажите ваш посадочный талон у выхода.", t="Present", f="Positive", h="lesson18_hint_travel_phone"),
            _ex("Where is gate twelve?", "Где двенадцатый выход на посадку?", t="Present", f="Question", h="lesson18_hint_travel_phone"),
            _ex("I have a reservation for two nights.", "У меня бронь на две ночи.", t="Present", f="Positive", h="lesson18_hint_travel_phone"),
            _ex("Did you make a reservation at the hotel?", "Ты забронировал номер в отеле?", t="Past", f="Question", h="lesson18_hint_travel_phone"),
            _ex("They didn't find my reservation.", "Они не нашли мою бронь.", t="Past", f="Negative", h="lesson18_hint_travel_phone"),
            _ex("My luggage {luggages} is very heavy.", "Мой багаж очень тяжёлый.", t="Present", f="Positive", h="lesson18_hint_travel_phone"),
            _ex("Where can I leave my luggage {luggages}?", "Где я могу оставить свой багаж?", t="Present", f="Question", h="lesson18_hint_travel_phone"),
            _ex("They lost his luggage at the airport.", "Они потеряли его багаж в аэропорту.", t="Past", f="Positive", h="lesson18_hint_travel_phone"),
            _ex("There is a short delay today.", "Сегодня небольшая задержка.", t="Present", f="Positive", h="lesson18_hint_travel_phone"),
            _ex("Will there be a flight delay?", "Будет ли задержка рейса?", t="Future", f="Question", h="lesson18_hint_travel_phone"),
            _ex("There wasn't any delay yesterday.", "Вчера не было никакой задержки.", t="Past", f="Negative", h="lesson18_hint_travel_phone"),
            _ex("I would like a [round-trip ticket] to Paris.", "Я хотел бы билет туда и обратно в Париж.", t="Present", f="Positive", h="lesson18_hint_travel_phone"),
            _ex("How much is a [round-trip ticket]?", "Сколько стоит билет туда и обратно?", t="Present", f="Question", h="lesson18_hint_travel_phone"),
            _ex("Our flight arrives at nine.", "Наш рейс прибывает в девять.", t="Present", f="Positive", h="lesson18_hint_travel_phone"),
            _ex("She forgot her passport at home.", "Она забыла свой паспорт дома.", t="Past", f="Positive", h="lesson18_hint_travel_phone"),
            _ex("I will check in at the reception.", "Я зарегистрируюсь на ресепшене.", t="Future", f="Positive", h="lesson18_hint_travel_phone"),
            _ex("We cancelled our hotel reservation.", "Мы отменили бронь в отеле.", t="Past", f="Positive", h="lesson18_hint_travel_phone"),
            _ex("The flight won't arrive on time.", "Рейс не прибудет вовремя.", t="Future", f="Negative", h="lesson18_hint_travel_phone"),
            _ex("Does the bus stop near the hotel?", "Автобус останавливается рядом с отелем?", t="Present", f="Question", h="lesson18_hint_travel_phone"),
            # Phone (17)
            _ex("[Hold on], please.", "Подождите на линии, пожалуйста.", t="Present", f="Positive", h="lesson18_hint_travel_phone"),
            _ex("Can you [hold on] for a minute?", "Можете подождать минутку на линии?", t="Present", f="Question", h="lesson18_hint_travel_phone"),
            _ex("Would you like to [leave a message]?", "Хотите оставить сообщение?", t="Present", f="Question", h="lesson18_hint_travel_phone"),
            _ex("I will [leave a message] for him.", "Я оставлю для него сообщение.", t="Future", f="Positive", h="lesson18_hint_travel_phone"),
            _ex("He didn't [leave a message].", "Он не оставил сообщение.", t="Past", f="Negative", h="lesson18_hint_travel_phone"),
            _ex("I will [call you back] later.", "Я перезвоню вам позже.", t="Future", f="Positive", h="lesson18_hint_travel_phone", a=["I will call back later."]),
            _ex("She promised to [call back] tomorrow.", "Она обещала перезвонить завтра.", t="Past", f="Positive", h="lesson18_hint_travel_phone"),
            _ex("Why didn't you [call me back]?", "Почему ты мне не перезвонил?", t="Past", f="Question", h="lesson18_hint_travel_phone"),
            _ex("Sorry, you have the [wrong number].", "Извините, вы ошиблись номером.", t="Present", f="Positive", h="lesson18_hint_travel_phone"),
            _ex("I think I called the [wrong number].", "Думаю, я набрал неправильный номер.", t="Past", f="Positive", h="lesson18_hint_travel_phone"),
            _ex("This is Anna speaking.", "Это говорит Анна (у телефона).", t="Present", f="Positive", h="lesson18_hint_travel_phone"),
            _ex("The line is busy right now.", "Линия сейчас занята.", t="Present", f="Positive", h="lesson18_hint_travel_phone"),
            _ex("The line wasn't busy ten minutes ago.", "Линия не была занята десять минут назад.", t="Past", f="Negative", h="lesson18_hint_travel_phone"),
            _ex("I can't hear you on this line.", "Я не слышу вас по этой линии.", t="Present", f="Negative", h="lesson18_hint_travel_phone"),
            _ex("Please ask reception for help.", "Пожалуйста, попросите помощи на ресепшене.", t="Present", f="Positive", h="lesson18_hint_travel_phone"),
            _ex("He will [call back] after the meeting.", "Он перезвонит после встречи.", t="Future", f="Positive", h="lesson18_hint_travel_phone"),
            _ex("Did she call the reception?", "Она звонила на ресепшн?", t="Past", f="Question", h="lesson18_hint_travel_phone"),
        ],
    },
    # ═══════════════════════════════════════════════════════════════════════
    # LESSON 19 — Purpose Clauses ("to / in order to / so that") & Subject Questions (3.23)
    # ═══════════════════════════════════════════════════════════════════════
    {
        "id": 19,
        "name": "Урок 19",
        "title": "Союз «чтобы» и вопросы к подлежащему",
        "source": "3.23",
        "about_html_key": "lesson19_about",
        "vocabulary": [
            {
                "id": "19",
                "title": "Новые слова",
                "groups": [
                    {
                        "name": "Связки цели",
                        "words": [
                            {"e": "in order to", "r": "для того чтобы (формально)"},
                            {"e": "so that", "r": "так чтобы (с подлежащим)"},
                            {"e": "purpose", "r": "цель"},
                            {"e": "reason", "r": "причина"},
                            {"e": "decision", "r": "решение"},
                            {"e": "result", "r": "результат"},
                        ],
                    },
                    {
                        "name": "Глаголы",
                        "words": [
                            {"e": "happen", "r": "случаться, происходить"},
                            {"e": "break", "r": "ломать, разбивать"},
                            {"e": "invite", "r": "приглашать"},
                            {"e": "recommend", "r": "рекомендовать"},
                            {"e": "prepare", "r": "готовиться, готовить"},
                            {"e": "pass", "r": "сдать (экзамен), пройти"},
                            {"e": "improve", "r": "улучшать"},
                            {"e": "explain", "r": "объяснять"},
                            {"e": "save", "r": "экономить, сохранять"},
                            {"e": "exam", "r": "экзамен"},
                            {"e": "course", "r": "курс"},
                            {"e": "louder", "r": "громче"},
                        ],
                    },
                ],
            }
        ],
        "word_bank": {
            "groups": [
                ["to", "for", "that", "order", "so"],
                ["do", "does", "did", "will", "who", "what"],
                ["can", "could", "will", "would"],
                ["happen", "happened", "call", "called", "break", "broke", "invite", "invited"],
            ],
            "items": [
                {"k": "to", "v": ["for", "that", "in"]},
                {"k": "who", "v": ["what", "did", "do", "does"]},
                {"k": "what", "v": ["who", "did", "do", "does"]},
                {"k": "called", "v": ["call", "did"]},
                {"k": "happened", "v": ["happen", "did"]},
            ],
        },
        "exercises": [
            # Purpose clauses (33)
            _ex("I study English {for} to pass the exam.", "Я учу английский, чтобы сдать экзамен.", t="Present", f="Positive", h="lesson19_hint_purpose"),
            _ex("She came early {for} to prepare the room.", "Она пришла рано, чтобы подготовить комнату.", t="Past", f="Positive", h="lesson19_hint_purpose"),
            _ex("He went to the store {for} to buy milk.", "Он пошёл в магазин, чтобы купить молока.", t="Past", f="Positive", h="lesson19_hint_purpose"),
            _ex("We work hard {for} to improve our results.", "Мы усердно работаем, чтобы улучшить наши результаты.", t="Present", f="Positive", h="lesson19_hint_purpose"),
            _ex("I woke up early {for} to catch the bus.", "Я проснулся рано, чтобы успеть на автобус.", t="Past", f="Positive", h="lesson19_hint_purpose"),
            _ex("They moved to Canada {for} to find better jobs.", "Они переехали в Канаду, чтобы найти работу получше.", t="Past", f="Positive", h="lesson19_hint_purpose"),
            _ex("She practices daily {for} to speak fluently.", "Она тренируется каждый день, чтобы говорить свободно.", t="Present", f="Positive", h="lesson19_hint_purpose"),
            _ex("We saved money {for} to travel in summer.", "Мы копили деньги, чтобы путешествовать летом.", t="Past", f="Positive", h="lesson19_hint_purpose"),
            _ex("She took the course [in order to] {for} improve her writing.", "Она пошла на курс, чтобы улучшить письмо.", t="Past", f="Positive", h="lesson19_hint_purpose"),
            _ex("He spoke slowly [in order to] {for} explain the rule.", "Он говорил медленно, чтобы объяснить правило.", t="Past", f="Positive", h="lesson19_hint_purpose"),
            _ex("We left early [in order to] {for} avoid the traffic.", "Мы вышли рано, чтобы избежать пробок.", t="Past", f="Positive", h="lesson19_hint_purpose"),
            _ex("The company cut prices [in order to] {for} attract customers.", "Компания снизила цены, чтобы привлечь клиентов.", t="Past", f="Positive", h="lesson19_hint_purpose"),
            _ex("I need more time [in order to] {for} make a decision.", "Мне нужно больше времени, чтобы принять решение.", t="Present", f="Positive", h="lesson19_hint_purpose"),
            _ex("Speak louder [so that] everyone can hear you.", "Говори громче, чтобы все могли тебя слышать.", t="Present", f="Positive", h="lesson19_hint_purpose"),
            _ex("Write it down [so that] you won't forget.", "Запиши это, чтобы ты не забыл.", t="Present", f="Positive", h="lesson19_hint_purpose", a=["Write it down so that you do not forget."]),
            _ex("I sent the file [so that] you can read it today.", "Я отправил файл, чтобы ты мог прочитать его сегодня.", t="Past", f="Positive", h="lesson19_hint_purpose"),
            _ex("She left the key [so that] we could get inside.", "Она оставила ключ, чтобы мы могли войти внутрь.", t="Past", f="Positive", h="lesson19_hint_purpose"),
            _ex("Turn on the light [so that] I can see the page.", "Включи свет, чтобы я мог видеть страницу.", t="Present", f="Positive", h="lesson19_hint_purpose"),
            _ex("I will explain it again [so that] it is clear.", "Я объясню это снова, чтобы это было понятно.", t="Future", f="Positive", h="lesson19_hint_purpose"),
            _ex("I want you {that} to stay here.", "Я хочу, чтобы ты остался здесь.", t="Present", f="Positive", h="lesson19_hint_purpose"),
            _ex("She wants me {that} to call her tonight.", "Она хочет, чтобы я позвонил ей сегодня вечером.", t="Present", f="Positive", h="lesson19_hint_purpose"),
            _ex("He wants us {that} to prepare the report.", "Он хочет, чтобы мы подготовили отчёт.", t="Present", f="Positive", h="lesson19_hint_purpose"),
            _ex("They asked him {that} to explain his decision.", "Они попросили его объяснить своё решение.", t="Past", f="Positive", h="lesson19_hint_purpose"),
            _ex("We told them {that} to arrive early.", "Мы сказали им приехать пораньше.", t="Past", f="Positive", h="lesson19_hint_purpose"),
            _ex("I don't want you {that} to be late.", "Я не хочу, чтобы ты опоздал.", t="Present", f="Negative", h="lesson19_hint_purpose"),
            _ex("Did she ask you to invite Alex?", "Она просила тебя пригласить Алекса?", t="Past", f="Question", h="lesson19_hint_purpose"),
            _ex("She recommended me to take this course.", "Она порекомендовала мне пройти этот курс.", t="Past", f="Positive", h="lesson19_hint_purpose"),
            _ex("Do you want me to help you?", "Ты хочешь, чтобы я тебе помог?", t="Present", f="Question", h="lesson19_hint_purpose"),
            _ex("He didn't want us to leave.", "Он не хотел, чтобы мы уходили.", t="Past", f="Negative", h="lesson19_hint_purpose"),
            _ex("What is the main purpose of this trip?", "Какова главная цель этой поездки?", t="Present", f="Question", h="lesson19_hint_purpose"),
            _ex("They will tell us to wait outside.", "Они скажут нам подождать снаружи.", t="Future", f="Positive", h="lesson19_hint_purpose"),
            _ex("She opened the window to get fresh air.", "Она открыла окно, чтобы впустить свежий воздух.", t="Past", f="Positive", h="lesson19_hint_purpose"),
            _ex("I read the article to understand the reason.", "Я прочитал статью, чтобы понять причину.", t="Past", f="Positive", h="lesson19_hint_purpose"),
            # Subject vs object questions (32)
            _ex("Who {did} called you yesterday?", "Кто звонил тебе вчера?", t="Past", f="Question", h="lesson19_hint_subject_q"),
            _ex("Who did you call yesterday?", "Кому ты звонил вчера?", t="Past", f="Question", h="lesson19_hint_subject_q"),
            _ex("What {did} happened last night?", "Что случилось прошлой ночью?", t="Past", f="Question", h="lesson19_hint_subject_q"),
            _ex("Who {did} broke this window?", "Кто разбил это окно?", t="Past", f="Question", h="lesson19_hint_subject_q"),
            _ex("What did he break?", "Что он разбил?", t="Past", f="Question", h="lesson19_hint_subject_q"),
            _ex("Who {did} invited them to the party?", "Кто пригласил их на вечеринку?", t="Past", f="Question", h="lesson19_hint_subject_q"),
            _ex("Who did she invite to the party?", "Кого она пригласила на вечеринку?", t="Past", f="Question", h="lesson19_hint_subject_q"),
            _ex("Who {does} helps you with English?", "Кто помогает тебе с английским?", t="Present", f="Question", h="lesson19_hint_subject_q"),
            _ex("Who do you help with English?", "Кому ты помогаешь с английским?", t="Present", f="Question", h="lesson19_hint_subject_q"),
            _ex("Who {does} recommends this course?", "Кто рекомендует этот курс?", t="Present", f="Question", h="lesson19_hint_subject_q"),
            _ex("What course do you recommend?", "Какой курс ты рекомендуешь?", t="Present", f="Question", h="lesson19_hint_subject_q"),
            _ex("Who {does} lives in that house?", "Кто живёт в том доме?", t="Present", f="Question", h="lesson19_hint_subject_q"),
            _ex("Who {does} knows the right answer?", "Кто знает правильный ответ?", t="Present", f="Question", h="lesson19_hint_subject_q"),
            _ex("Who {did} made this decision?", "Кто принял это решение?", t="Past", f="Question", h="lesson19_hint_subject_q"),
            _ex("What decision did they make?", "Какое решение они приняли?", t="Past", f="Question", h="lesson19_hint_subject_q"),
            _ex("Who {did} explained the result?", "Кто объяснил результат?", t="Past", f="Question", h="lesson19_hint_subject_q"),
            _ex("What did the teacher explain?", "Что объяснил учитель?", t="Past", f="Question", h="lesson19_hint_subject_q"),
            _ex("Who will help us tomorrow?", "Кто поможет нам завтра?", t="Future", f="Question", h="lesson19_hint_subject_q"),
            _ex("Who will you invite?", "Кого ты пригласишь?", t="Future", f="Question", h="lesson19_hint_subject_q"),
            _ex("What {does} makes you happy?", "Что делает тебя счастливым?", t="Present", f="Question", h="lesson19_hint_subject_q"),
            _ex("What {does} causes this problem?", "Что вызывает эту проблему?", t="Present", f="Question", h="lesson19_hint_subject_q"),
            _ex("Who {did} left the door open?", "Кто оставил дверь открытой?", t="Past", f="Question", h="lesson19_hint_subject_q"),
            _ex("What did you leave on the table?", "Что ты оставил на столе?", t="Past", f="Question", h="lesson19_hint_subject_q"),
            _ex("Who {did} passed the exam?", "Кто сдал экзамен?", t="Past", f="Question", h="lesson19_hint_subject_q"),
            _ex("What exam did he pass?", "Какой экзамен он сдал?", t="Past", f="Question", h="lesson19_hint_subject_q"),
            _ex("Who {does} wants more coffee?", "Кто хочет ещё кофе?", t="Present", f="Question", h="lesson19_hint_subject_q"),
            _ex("What do you want to drink?", "Что ты хочешь выпить?", t="Present", f="Question", h="lesson19_hint_subject_q"),
            _ex("Who {did} told you the reason?", "Кто сказал тебе причину?", t="Past", f="Question", h="lesson19_hint_subject_q"),
            _ex("Who did you tell about it?", "Кому ты рассказал об этом?", t="Past", f="Question", h="lesson19_hint_subject_q"),
            _ex("What {will} happens next?", "Что происходит дальше?", t="Present", f="Question", h="lesson19_hint_subject_q"),
            _ex("Who {did} wrote that email?", "Кто написал то письмо?", t="Past", f="Question", h="lesson19_hint_subject_q"),
            _ex("Who {does} teaches this course?", "Кто преподаёт этот курс?", t="Present", f="Question", h="lesson19_hint_subject_q"),
        ],
    },
    # ═══════════════════════════════════════════════════════════════════════
    # LESSON 20 — Conditionals 0/1 & Simple Passive (3.23)
    # ═══════════════════════════════════════════════════════════════════════
    {
        "id": 20,
        "name": "Урок 20",
        "title": "Условные предложения (0 и 1 тип) и базовый пассив",
        "source": "3.23",
        "about_html_key": "lesson20_about",
        "vocabulary": [
            {
                "id": "20",
                "title": "Новые слова",
                "groups": [
                    {
                        "name": "Глаголы для пассива",
                        "words": [
                            {"e": "build", "r": "строить (built)"},
                            {"e": "produce", "r": "производить"},
                            {"e": "deliver", "r": "доставлять"},
                            {"e": "cancel", "r": "отменять"},
                            {"e": "invite", "r": "приглашать"},
                            {"e": "publish", "r": "публиковать"},
                            {"e": "repair", "r": "ремонтировать"},
                            {"e": "discover", "r": "открывать, обнаруживать"},
                            {"e": "sell", "r": "продавать (sold)"},
                            {"e": "design", "r": "проектировать"},
                        ],
                    },
                    {
                        "name": "Условия и процессы",
                        "words": [
                            {"e": "if", "r": "если"},
                            {"e": "unless", "r": "если не"},
                            {"e": "freeze", "r": "замерзать"},
                            {"e": "boil", "r": "кипеть"},
                            {"e": "heat", "r": "нагревать"},
                            {"e": "policy", "r": "политика, правило"},
                            {"e": "tax", "r": "налог"},
                            {"e": "bridge", "r": "мост"},
                            {"e": "order", "r": "заказ"},
                            {"e": "report", "r": "отчёт"},
                        ],
                    },
                ],
            }
        ],
        "word_bank": {
            "groups": [
                ["if", "unless", "will", "won't", "do", "does"],
                ["am", "is", "are", "was", "were", "be", "by"],
                ["built", "produced", "delivered", "cancelled", "published", "repaired", "discovered"],
                ["freeze", "freezes", "boil", "boils", "heat", "heats"],
            ],
            "items": [
                {"k": "is", "v": ["are", "was", "were", "be"]},
                {"k": "are", "v": ["is", "was", "were", "be"]},
                {"k": "was", "v": ["were", "is", "are", "been"]},
                {"k": "were", "v": ["was", "is", "are", "been"]},
                {"k": "if", "v": ["unless", "when", "will"]},
                {"k": "unless", "v": ["if", "without", "not"]},
                {"k": "by", "v": ["with", "from", "of"]},
            ],
        },
        "exercises": [
            # Zero & First Conditionals (35)
            _ex("If you heat water, it boils.", "Если нагревать воду, она кипит.", t="Present", f="Positive", h="lesson20_hint_conditionals"),
            _ex("If water freezes, it turns into ice.", "Если вода замерзает, она превращается в лёд.", t="Present", f="Positive", h="lesson20_hint_conditionals"),
            _ex("If people don't sleep, they feel tired.", "Если люди не спят, они чувствуют усталость.", t="Present", f="Negative", h="lesson20_hint_conditionals"),
            _ex("If I drink coffee late, I can't sleep.", "Если я пью кофе поздно, я не могу уснуть.", t="Present", f="Negative", h="lesson20_hint_conditionals"),
            _ex("If you mix red and blue, you get purple.", "Если смешать красный и синий, получится фиолетовый.", t="Present", f="Positive", h="lesson20_hint_conditionals"),
            _ex("Plants die if they don't get water.", "Растения погибают, если не получают воды.", t="Present", f="Negative", h="lesson20_hint_conditionals"),
            _ex("If it rains {will} tomorrow, we will stay home.", "Если завтра пойдёт дождь, мы останемся дома.", t="Future", f="Positive", h="lesson20_hint_conditionals"),
            _ex("If she studies {will} hard, she will pass.", "Если она будет усердно учиться, она сдаст.", t="Future", f="Positive", h="lesson20_hint_conditionals"),
            _ex("If we hurry {will}, we will catch the train.", "Если мы поторопимся, мы успеем на поезд.", t="Future", f="Positive", h="lesson20_hint_conditionals"),
            _ex("If he calls {will}, I will tell him.", "Если он позвонит, я ему скажу.", t="Future", f="Positive", h="lesson20_hint_conditionals"),
            _ex("If they offer {will} me the job, I will take it.", "Если они предложат мне эту работу, я соглашусь.", t="Future", f="Positive", h="lesson20_hint_conditionals"),
            _ex("We will go out if the weather is {will} nice.", "Мы пойдём гулять, если погода будет хорошей.", t="Future", f="Positive", h="lesson20_hint_conditionals"),
            _ex("I will buy the ticket if it isn't {won't} too expensive.", "Я куплю билет, если он не будет слишком дорогим.", t="Future", f="Negative", h="lesson20_hint_conditionals"),
            _ex("If you don't hurry {won't}, you will be late.", "Если ты не поторопишься, ты опоздаешь.", t="Future", f="Negative", h="lesson20_hint_conditionals"),
            _ex("You will miss the flight unless {if} you leave now.", "Ты опоздаешь на рейс, если не выйдешь сейчас.", t="Future", f="Negative", h="lesson20_hint_conditionals"),
            _ex("We won't start unless {if} everyone is here.", "Мы не начнём, пока (если не) все не будут здесь.", t="Future", f="Negative", h="lesson20_hint_conditionals"),
            _ex("She won't pass unless {if} she practices more.", "Она не сдаст, если не будет больше практиковаться.", t="Future", f="Negative", h="lesson20_hint_conditionals"),
            _ex("Unless you have a ticket, you can't enter.", "Если у тебя нет билета, ты не можешь войти.", t="Present", f="Negative", h="lesson20_hint_conditionals"),
            _ex("What will you do if it rains {will}?", "Что ты будешь делать, если пойдёт дождь?", t="Future", f="Question", h="lesson20_hint_conditionals"),
            _ex("Will she come if we invite {will} her?", "Она придёт, если мы её пригласим?", t="Future", f="Question", h="lesson20_hint_conditionals"),
            _ex("If the tax rises {will}, prices will grow.", "Если налог вырастет, цены увеличатся.", t="Future", f="Positive", h="lesson20_hint_conditionals"),
            _ex("If the government changes the policy, people will react.", "Если правительство изменит политику, люди отреагируют.", t="Future", f="Positive", h="lesson20_hint_conditionals"),
            _ex("If you heat ice, it melts.", "Если нагреть лёд, он тает.", t="Present", f="Positive", h="lesson20_hint_conditionals"),
            _ex("If I see {will} Alex, I will give him the report.", "Если я увижу Алекса, я передам ему отчёт.", t="Future", f="Positive", h="lesson20_hint_conditionals"),
            _ex("We won't go unless {if} the rain stops.", "Мы не пойдём, если дождь не прекратится.", t="Future", f="Negative", h="lesson20_hint_conditionals"),
            _ex("If you press this button, the machine starts.", "Если нажать эту кнопку, машина запускается.", t="Present", f="Positive", h="lesson20_hint_conditionals"),
            _ex("If he doesn't call {won't}, I will write him.", "Если он не позвонит, я ему напишу.", t="Future", f="Negative", h="lesson20_hint_conditionals"),
            _ex("They will cancel the trip if it snows {will}.", "Они отменят поездку, если пойдёт снег.", t="Future", f="Positive", h="lesson20_hint_conditionals"),
            _ex("If we don't save water, there will be a problem.", "Если мы не будем экономить воду, возникнет проблема.", t="Future", f="Negative", h="lesson20_hint_conditionals"),
            _ex("If she gets {will} a delay, she will call us.", "Если у неё будет задержка, она нам позвонит.", t="Future", f="Positive", h="lesson20_hint_conditionals"),
            _ex("Do you get tired if you work late?", "Ты устаёшь, если работаешь допоздна?", t="Present", f="Question", h="lesson20_hint_conditionals"),
            _ex("Will they wait if we are {will} late?", "Они подождут, если мы опоздаем?", t="Future", f="Question", h="lesson20_hint_conditionals"),
            _ex("If the order arrives tomorrow, we will check it.", "Если заказ прибудет завтра, мы его проверим.", t="Future", f="Positive", h="lesson20_hint_conditionals"),
            _ex("If you don't pay the tax, you get a fine.", "Если не платить налог, получаешь штраф.", t="Present", f="Negative", h="lesson20_hint_conditionals"),
            _ex("She will be angry if you forget {will} again.", "Она разозлится, если ты снова забудешь.", t="Future", f="Positive", h="lesson20_hint_conditionals"),
            # Simple Passive (35)
            _ex("These cars are {is} produced in Japan.", "Эти машины производятся в Японии.", t="Present", f="Positive", h="lesson20_hint_passive"),
            _ex("Coffee is {are} grown in Brazil.", "Кофе выращивают в Бразилии.", t="Present", f="Positive", h="lesson20_hint_passive"),
            _ex("English is spoken all over the world.", "На английском говорят во всём мире.", t="Present", f="Positive", h="lesson20_hint_passive"),
            _ex("The report is published every month.", "Отчёт публикуется каждый месяц.", t="Present", f="Positive", h="lesson20_hint_passive"),
            _ex("Orders are {is} delivered within two days.", "Заказы доставляются в течение двух дней.", t="Present", f="Positive", h="lesson20_hint_passive"),
            _ex("This policy isn't supported by everyone.", "Эту политику поддерживают не все.", t="Present", f="Negative", h="lesson20_hint_passive"),
            _ex("Are these phones produced in Germany?", "Эти телефоны производятся в Германии?", t="Present", f="Question", h="lesson20_hint_passive"),
            _ex("Is tax included in the price?", "Налог включён в цену?", t="Present", f="Question", h="lesson20_hint_passive"),
            _ex("This product isn't sold online.", "Этот товар не продаётся онлайн.", t="Present", f="Negative", h="lesson20_hint_passive"),
            _ex("Roads are repaired every spring.", "Дороги ремонтируют каждую весну.", t="Present", f="Positive", h="lesson20_hint_passive"),
            _ex("The bridge was {were} built in 1998.", "Мост был построен в 1998 году.", t="Past", f="Positive", h="lesson20_hint_passive"),
            _ex("These houses were {was} built ten years ago.", "Эти дома были построены десять лет назад.", t="Past", f="Positive", h="lesson20_hint_passive"),
            _ex("The flight was cancelled because of fog.", "Рейс был отменён из-за тумана.", t="Past", f="Positive", h="lesson20_hint_passive"),
            _ex("We were {was} invited to the conference.", "Нас пригласили на конференцию.", t="Past", f="Positive", h="lesson20_hint_passive"),
            _ex("She was invited by the director.", "Она была приглашена директором.", t="Past", f="Positive", h="lesson20_hint_passive"),
            _ex("This island was discovered in 1722.", "Этот остров был открыт в 1722 году.", t="Past", f="Positive", h="lesson20_hint_passive"),
            _ex("The book was written by {with} a famous author.", "Книга была написана известным автором.", t="Past", f="Positive", h="lesson20_hint_passive"),
            _ex("The car was repaired yesterday.", "Машину отремонтировали вчера.", t="Past", f="Positive", h="lesson20_hint_passive"),
            _ex("The report wasn't published last week.", "Отчёт не был опубликован на прошлой неделе.", t="Past", f="Negative", h="lesson20_hint_passive"),
            _ex("Was the order delivered on time?", "Заказ был доставлен вовремя?", t="Past", f="Question", h="lesson20_hint_passive"),
            _ex("Were the tickets sold out?", "Билеты были распроданы?", t="Past", f="Question", h="lesson20_hint_passive"),
            _ex("The bridge was designed by a local engineer.", "Мост был спроектирован местным инженером.", t="Past", f="Positive", h="lesson20_hint_passive"),
            _ex("The email wasn't sent yesterday.", "Письмо не было отправлено вчера.", t="Past", f="Negative", h="lesson20_hint_passive"),
            _ex("Two new schools were {was} built last year.", "Две новые школы были построены в прошлом году.", t="Past", f="Positive", h="lesson20_hint_passive"),
            _ex("The order [will be] delivered tomorrow.", "Заказ будет доставлен завтра.", t="Future", f="Positive", h="lesson20_hint_passive"),
            _ex("The results [will be] published on Monday.", "Результаты будут опубликованы в понедельник.", t="Future", f="Positive", h="lesson20_hint_passive"),
            _ex("The meeting [will be] cancelled if it snows.", "Встреча будет отменена, если пойдёт снег.", t="Future", f="Positive", h="lesson20_hint_passive"),
            _ex("A new bridge [will be] built next year.", "Новый мост будет построен в следующем году.", t="Future", f="Positive", h="lesson20_hint_passive"),
            _ex("Your bike [will be] repaired by Friday.", "Твой велосипед починят к пятнице.", t="Future", f="Positive", h="lesson20_hint_passive"),
            _ex("The guests [will be] invited soon.", "Гости будут приглашены скоро.", t="Future", f="Positive", h="lesson20_hint_passive"),
            _ex("The rule [won't be] changed this year.", "Правило не будет изменено в этом году.", t="Future", f="Negative", h="lesson20_hint_passive"),
            _ex("Will the report be finished tomorrow?", "Отчёт будет закончен завтра?", t="Future", f="Question", h="lesson20_hint_passive"),
            _ex("Will the order be delivered by {with} a courier?", "Заказ будет доставлен курьером?", t="Future", f="Question", h="lesson20_hint_passive"),
            _ex("The problem [won't be] solved without money.", "Проблема не будет решена без денег.", t="Future", f="Negative", h="lesson20_hint_passive"),
            _ex("This house [will be] sold very quickly.", "Этот дом будет продан очень быстро.", t="Future", f="Positive", h="lesson20_hint_passive"),
        ],
    },
    # ═══════════════════════════════════════════════════════════════════════
    # LESSON 21 — Relative Clauses & Concession / Contrast (IELTS)
    # ═══════════════════════════════════════════════════════════════════════
    {
        "id": 21,
        "name": "Урок 21",
        "title": "Relative Clauses и союзы уступки / контраста",
        "source": "IELTS",
        "about_html_key": "lesson21_about",
        "vocabulary": [
            {
                "id": "21",
                "title": "Академический словарь (IELTS)",
                "groups": [
                    {
                        "name": "Союзы уступки и контраста",
                        "words": [
                            {"e": "although", "r": "хотя (+ S + V)"},
                            {"e": "even though", "r": "даже несмотря на то что"},
                            {"e": "despite", "r": "несмотря на (+ сущ./V-ing)"},
                            {"e": "in spite of", "r": "несмотря на (+ сущ./V-ing)"},
                            {"e": "whereas", "r": "в то время как"},
                            {"e": "however", "r": "однако"},
                            {"e": "who", "r": "который (о людях)"},
                            {"e": "which", "r": "который (о вещах/идеях)"},
                            {"e": "whose", "r": "чей, которого"},
                            {"e": "where", "r": "где, в котором"},
                        ],
                    },
                    {
                        "name": "Темы IELTS (города, работа, учёба)",
                        "words": [
                            {"e": "remote work", "r": "удалённая работа"},
                            {"e": "public transport", "r": "общественный транспорт"},
                            {"e": "tuition", "r": "плата за обучение"},
                            {"e": "pollution", "r": "загрязнение"},
                            {"e": "traffic", "r": "трафик, пробки"},
                            {"e": "policy", "r": "политика, мера"},
                            {"e": "employee", "r": "сотрудник"},
                            {"e": "resident", "r": "житель"},
                            {"e": "degree", "r": "диплом, степень"},
                            {"e": "research", "r": "исследование"},
                            {"e": "environment", "r": "окружающая среда"},
                            {"e": "demand", "r": "спрос"},
                            {"e": "popular", "r": "популярный"},
                            {"e": "affordable", "r": "доступный по цене"},
                        ],
                    },
                ],
            }
        ],
        "word_bank": {
            "groups": [
                ["who", "which", "that", "whose", "where"],
                ["although", "despite", "whereas", "however", "but", "of"],
                ["employee", "resident", "degree", "research", "pollution", "traffic", "tuition"],
                ["public", "remote", "work", "transport", "policy", "demand"],
            ],
            "items": [
                {"k": "who", "v": ["which", "whose", "where"]},
                {"k": "which", "v": ["who", "whose", "where"]},
                {"k": "whose", "v": ["who", "which", "where"]},
                {"k": "where", "v": ["which", "who", "when"]},
                {"k": "although", "v": ["despite", "but", "however"]},
                {"k": "despite", "v": ["although", "of", "but"]},
                {"k": "whereas", "v": ["however", "although", "despite"]},
            ],
        },
        "exercises": [
            # Relative clauses (32)
            _ex("The employee (who, that) {which} works remotely saves time.", "Сотрудник, который работает удалённо, экономит время.", t="Present", f="Positive", h="lesson21_hint_relative"),
            _ex("People (who, that) {which} use [public transport] reduce traffic.", "Люди, которые пользуются общественным транспортом, уменьшают пробки.", t="Present", f="Positive", h="lesson21_hint_relative"),
            _ex("I know a resident (who, that) {which} opposes the policy.", "Я знаю жителя, который выступает против этой политики.", t="Present", f="Positive", h="lesson21_hint_relative"),
            _ex("The professor (who, that) {which} leads the research is famous.", "Профессор, который руководит исследованием, знаменит.", t="Present", f="Positive", h="lesson21_hint_relative"),
            _ex("Students (who, that) {which} study abroad gain experience.", "Студенты, которые учатся за границей, получают опыт.", t="Present", f="Positive", h="lesson21_hint_relative"),
            _ex("The policy (which, that) {who} reduces pollution is popular.", "Политика, которая снижает загрязнение, популярна.", t="Present", f="Positive", h="lesson21_hint_relative"),
            _ex("The degree (which, that) {who} she chose is affordable.", "Степень, которую она выбрала, доступна по цене.", t="Present", f="Positive", h="lesson21_hint_relative"),
            _ex("I read research (which, that) {who} explains [remote work].", "Я прочитал исследование, которое объясняет удалённую работу.", t="Past", f="Positive", h="lesson21_hint_relative"),
            _ex("We need transport (which, that) {who} doesn't pollute.", "Нам нужен транспорт, который не загрязняет среду.", t="Present", f="Negative", h="lesson21_hint_relative"),
            _ex("This is the report (which, that) {who} changed the decision.", "Это отчёт, который изменил решение.", t="Past", f="Positive", h="lesson21_hint_relative"),
            _ex("The student whose {who} degree is in law found work.", "Студент, чей диплом по праву, нашёл работу.", t="Past", f="Positive", h="lesson21_hint_relative"),
            _ex("Residents whose {who} homes are near roads hear traffic.", "Жители, чьи дома рядом с дорогами, слышат трафик.", t="Present", f="Positive", h="lesson21_hint_relative"),
            _ex("The company whose {which} policy we support is growing.", "Компания, чью политику мы поддерживаем, растёт.", t="Present", f="Positive", h="lesson21_hint_relative"),
            _ex("She is an employee whose {who} research won an award.", "Она сотрудница, чьё исследование получило награду.", t="Past", f="Positive", h="lesson21_hint_relative"),
            _ex("The city where {which} I live has good [public transport].", "Город, где я живу, имеет хороший общественный транспорт.", t="Present", f="Positive", h="lesson21_hint_relative"),
            _ex("This is the university where {which} he got his degree.", "Это университет, где он получил свой диплом.", t="Past", f="Positive", h="lesson21_hint_relative"),
            _ex("We visited the office where {which} the research takes place.", "Мы посетили офис, где проводится исследование.", t="Past", f="Positive", h="lesson21_hint_relative"),
            _ex("Areas where {which} pollution is high need new laws.", "Районы, где загрязнение высокое, нуждаются в новых законах.", t="Present", f="Positive", h="lesson21_hint_relative"),
            _ex("The town where {which} my parents live is very quiet.", "Городок, где живут мои родители, очень тихий.", t="Present", f="Positive", h="lesson21_hint_relative"),
            _ex("Do you know the employee (who, that) {which} called?", "Ты знаешь сотрудника, который звонил?", t="Past", f="Question", h="lesson21_hint_relative"),
            _ex("London, which {that} is huge, attracts many residents.", "Лондон, который огромен, привлекает много жителей.", t="Present", f="Positive", h="lesson21_hint_relative"),
            _ex("My boss, who {that} works remotely, is always online.", "Мой начальник, который работает удалённо, всегда в сети.", t="Present", f="Positive", h="lesson21_hint_relative"),
            _ex("This book, which {that} I bought yesterday, is useful.", "Эта книга, которую я купил вчера, полезна.", t="Past", f="Positive", h="lesson21_hint_relative"),
            _ex("The new tax, which {that} affects drivers, starts soon.", "Новый налог, который касается водителей, вводится скоро.", t="Future", f="Positive", h="lesson21_hint_relative"),
            _ex("I met a student (who, that) {which} pays high tuition.", "Я встретил студента, который платит высокую плату за обучение.", t="Past", f="Positive", h="lesson21_hint_relative"),
            _ex("Is this the place where {which} traffic is worst?", "Это то место, где пробки хуже всего?", t="Present", f="Question", h="lesson21_hint_relative"),
            _ex("We prefer jobs (which, that) {who} offer [remote work].", "Мы предпочитаем работу, которая предлагает удалённый формат.", t="Present", f="Positive", h="lesson21_hint_relative"),
            _ex("The friend whose {who} car broke took the bus.", "Друг, чья машина сломалась, поехал на автобусе.", t="Past", f="Positive", h="lesson21_hint_relative"),
            _ex("He ignored the advice (which, that) {who} I gave him.", "Он проигнорировал совет, который я ему дал.", t="Past", f="Positive", h="lesson21_hint_relative"),
            _ex("Cities (which, that) {who} invest in parks are healthier.", "Города, которые вкладываются в парки, более здоровые.", t="Present", f="Positive", h="lesson21_hint_relative"),
            _ex("The research (which, that) {who} they published is clear.", "Исследование, которое они опубликовали, понятно.", t="Past", f="Positive", h="lesson21_hint_relative"),
            _ex("She didn't see the resident (who, that) {which} waved.", "Она не заметила жителя, который помахал.", t="Past", f="Negative", h="lesson21_hint_relative"),
            # Concession & contrast (33)
            _ex("Although {but} tuition is high, demand is rising.", "Хотя плата за обучение высока, спрос растёт.", t="Present", f="Positive", h="lesson21_hint_contrast"),
            _ex("Although {but} traffic is heavy, people still drive.", "Хотя трафик плотный, люди всё равно ездят на машинах.", t="Present", f="Positive", h="lesson21_hint_contrast"),
            _ex("Although {but} the policy is new, residents support it.", "Хотя политика новая, жители её поддерживают.", t="Present", f="Positive", h="lesson21_hint_contrast"),
            _ex("Although {but} he works remotely, he meets the team.", "Хотя он работает удалённо, он встречается с командой.", t="Present", f="Positive", h="lesson21_hint_contrast"),
            _ex("Although {but} it rained, we enjoyed the city.", "Хотя шёл дождь, нам понравился город.", t="Past", f="Positive", h="lesson21_hint_contrast"),
            _ex("[Even though] {but} pollution fell, air quality is still low.", "Даже несмотря на то что загрязнение упало, качество воздуха всё ещё низкое.", t="Present", f="Positive", h="lesson21_hint_contrast"),
            _ex("[Even though] {but} the course was difficult, she passed.", "Даже несмотря на то что курс был трудным, она сдала.", t="Past", f="Positive", h="lesson21_hint_contrast"),
            _ex("[Even though] {but} buses are affordable, many prefer cars.", "Даже несмотря на то что автобусы доступны, многие предпочитают машины.", t="Present", f="Positive", h="lesson21_hint_contrast"),
            _ex("Despite {of} the rain, the event continued.", "Несмотря на дождь, мероприятие продолжилось.", t="Past", f="Positive", h="lesson21_hint_contrast"),
            _ex("Despite {of} high tuition, many students apply.", "Несмотря на высокую плату за обучение, многие студенты подают заявки.", t="Present", f="Positive", h="lesson21_hint_contrast"),
            _ex("Despite {of} the traffic, we arrived on time.", "Несмотря на пробки, мы прибыли вовремя.", t="Past", f="Positive", h="lesson21_hint_contrast"),
            _ex("Despite {of} the delay, passengers stayed calm.", "Несмотря на задержку, пассажиры сохраняли спокойствие.", t="Past", f="Positive", h="lesson21_hint_contrast"),
            _ex("Despite {of} his busy schedule, he does research.", "Несмотря на плотный график, он проводит исследования.", t="Present", f="Positive", h="lesson21_hint_contrast"),
            _ex("Despite {of} being tired, she finished the report.", "Несмотря на усталость, она закончила отчёт.", t="Past", f="Positive", h="lesson21_hint_contrast"),
            _ex("[In spite of] the pollution, tourists visit the city.", "Несмотря на загрязнение, туристы посещают город.", t="Present", f="Positive", h="lesson21_hint_contrast"),
            _ex("[In spite of] the cost, demand remains strong.", "Несмотря на стоимость, спрос остаётся сильным.", t="Present", f="Positive", h="lesson21_hint_contrast"),
            _ex("[In spite of] working hard, he didn't get the job.", "Несмотря на усердную работу, он не получил работу.", t="Past", f="Negative", h="lesson21_hint_contrast"),
            _ex("[In spite of] the cold, residents went outside.", "Несмотря на холод, жители вышли на улицу.", t="Past", f="Positive", h="lesson21_hint_contrast"),
            _ex("Trains are fast, whereas {however} buses are cheaper.", "Поезда быстрые, в то время как автобусы дешевле.", t="Present", f="Positive", h="lesson21_hint_contrast"),
            _ex("Some prefer [remote work], whereas {however} others like offices.", "Одни предпочитают удалённую работу, тогда как другие любят офисы.", t="Present", f="Positive", h="lesson21_hint_contrast"),
            _ex("Cities have more jobs, whereas {however} villages are cleaner.", "В городах больше работы, в то время как деревни чище.", t="Present", f="Positive", h="lesson21_hint_contrast"),
            _ex("Cars cause pollution, while [public transport] is greener.", "Машины вызывают загрязнение, тогда как общественный транспорт экологичнее.", t="Present", f="Positive", h="lesson21_hint_contrast"),
            _ex("He prefers history, whereas {however} his sister studies law.", "Он предпочитает историю, в то время как его сестра изучает право.", t="Present", f="Positive", h="lesson21_hint_contrast"),
            _ex("The plan is risky. However, it may help the environment.", "План рискованный. Однако он может помочь экологии.", t="Present", f="Positive", h="lesson21_hint_contrast"),
            _ex("Tuition is high. However, a degree brings better jobs.", "Обучение дорогое. Однако диплом даёт лучшую работу.", t="Present", f="Positive", h="lesson21_hint_contrast"),
            _ex("[Remote work] saves time. However, some employees feel lonely.", "Удалённая работа экономит время. Однако некоторые сотрудники чувствуют одиночество.", t="Present", f="Positive", h="lesson21_hint_contrast"),
            _ex("The policy wasn't popular. However, traffic fell sharply.", "Политика не была популярной. Однако трафик резко упал.", t="Past", f="Positive", h="lesson21_hint_contrast"),
            _ex("The research looks simple. However, it took three years.", "Исследование выглядит простым. Однако оно заняло три года.", t="Past", f="Positive", h="lesson21_hint_contrast"),
            _ex("Although {but} he has a degree, he can't find work.", "Хотя у него есть диплом, он не может найти работу.", t="Present", f="Negative", h="lesson21_hint_contrast"),
            _ex("Despite {of} the new road, traffic didn't decrease.", "Несмотря на новую дорогу, трафик не снизился.", t="Past", f="Negative", h="lesson21_hint_contrast"),
            _ex("Will demand fall although {but} prices are affordable?", "Упадёт ли спрос, хотя цены доступны?", t="Future", f="Question", h="lesson21_hint_contrast"),
            _ex("Buses are slow, whereas {however} trains arrive on time.", "Автобусы медленные, тогда как поезда прибывают вовремя.", t="Present", f="Positive", h="lesson21_hint_contrast"),
            _ex("She didn't complain despite {of} the long delay.", "Она не жаловалась, несмотря на долгую задержку.", t="Past", f="Negative", h="lesson21_hint_contrast"),
        ],
    },
    # ═══════════════════════════════════════════════════════════════════════
    # LESSON 22 — IELTS Task 1 Trends & Core Collocations (IELTS)
    # ═══════════════════════════════════════════════════════════════════════
    {
        "id": 22,
        "name": "Урок 22",
        "title": "Язык графиков (Task 1) и ключевые коллокации",
        "source": "IELTS",
        "about_html_key": "lesson22_about",
        "vocabulary": [
            {
                "id": "22",
                "title": "Графики и коллокации (IELTS)",
                "groups": [
                    {
                        "name": "Динамика трендов (Task 1)",
                        "words": [
                            {"e": "increase", "r": "расти, увеличение"},
                            {"e": "rise", "r": "подниматься, рост"},
                            {"e": "grow", "r": "расти"},
                            {"e": "decrease", "r": "снижаться, снижение"},
                            {"e": "drop", "r": "падать, падение"},
                            {"e": "fall", "r": "падать"},
                            {"e": "sharply", "r": "резко"},
                            {"e": "steadily", "r": "стабильно, устойчиво"},
                            {"e": "slightly", "r": "слегка, незначительно"},
                            {"e": "dramatically", "r": "стремительно, резко"},
                            {"e": "gradually", "r": "постепенно"},
                            {"e": "remain stable", "r": "оставаться стабильным"},
                            {"e": "fluctuate", "r": "колебаться"},
                            {"e": "account for", "r": "составлять долю"},
                            {"e": "compared with", "r": "по сравнению с"},
                        ],
                    },
                    {
                        "name": "Ключевые коллокации",
                        "words": [
                            {"e": "do research", "r": "проводить исследование"},
                            {"e": "do harm", "r": "причинять вред"},
                            {"e": "do business", "r": "вести бизнес"},
                            {"e": "make a decision", "r": "принять решение"},
                            {"e": "make progress", "r": "добиться прогресса"},
                            {"e": "make a mistake", "r": "сделать ошибку"},
                            {"e": "make an effort", "r": "приложить усилие"},
                            {"e": "have an impact", "r": "оказывать влияние"},
                            {"e": "have access", "r": "иметь доступ"},
                            {"e": "have an effect", "r": "иметь эффект"},
                            {"e": "take part", "r": "принимать участие"},
                            {"e": "take place", "r": "происходить"},
                            {"e": "take action", "r": "принимать меры / действовать"},
                        ],
                    },
                ],
            }
        ],
        "word_bank": {
            "groups": [
                ["increase", "rise", "grow", "decrease", "drop", "fall", "fluctuate"],
                ["sharply", "steadily", "slightly", "dramatically", "gradually", "sharp", "slight", "steady"],
                ["to", "by", "at", "from", "for", "with"],
                ["do", "make", "have", "take", "did", "made", "had", "took"],
            ],
            "items": [
                {"k": "do", "v": ["make", "have", "take"]},
                {"k": "make", "v": ["do", "have", "take"]},
                {"k": "have", "v": ["do", "make", "take"]},
                {"k": "take", "v": ["do", "make", "have"]},
                {"k": "by", "v": ["to", "at", "from"]},
                {"k": "to", "v": ["by", "at", "from"]},
                {"k": "at", "v": ["by", "to", "for"]},
                {"k": "for", "v": ["at", "to", "of"]},
            ],
        },
        "exercises": [
            # Trends, prepositions & comparisons (35)
            _ex("Sales increased sharply {sharp} in 2020.", "Продажи резко выросли в 2020 году.", t="Past", f="Positive", h="lesson22_hint_trends"),
            _ex("Prices rose steadily {steady} over five years.", "Цены стабильно росли в течение пяти лет.", t="Past", f="Positive", h="lesson22_hint_trends"),
            _ex("The population grew gradually {gradual}.", "Население росло постепенно.", t="Past", f="Positive", h="lesson22_hint_trends"),
            _ex("Demand decreased slightly {slight} in April.", "Спрос слегка снизился в апреле.", t="Past", f="Positive", h="lesson22_hint_trends"),
            _ex("Costs dropped dramatically {dramatic} last year.", "Затраты стремительно упали в прошлом году.", t="Past", f="Positive", h="lesson22_hint_trends"),
            _ex("Oil prices fell sharply after the meeting.", "Цены на нефть резко упали после встречи.", t="Past", f="Positive", h="lesson22_hint_trends"),
            _ex("There was a [sharp rise] in online sales.", "Был резкий рост онлайн-продаж.", t="Past", f="Positive", h="lesson22_hint_trends", a=["There was a sharp increase in online sales."]),
            _ex("The chart shows a [slight drop] in May.", "График показывает небольшое падение в мае.", t="Present", f="Positive", h="lesson22_hint_trends", a=["The chart shows a slight decrease in May.", "The chart shows a slight fall in May."]),
            _ex("There was a [steady growth] in tourism.", "Был устойчивый рост в туризме.", t="Past", f="Positive", h="lesson22_hint_trends", a=["There was a steady rise in tourism."]),
            _ex("The figure will [remain stable] next year.", "Показатель останется стабильным в следующем году.", t="Future", f="Positive", h="lesson22_hint_trends"),
            _ex("Temperatures fluctuated throughout the week.", "Температуры колебались в течение всей недели.", t="Past", f="Positive", h="lesson22_hint_trends"),
            _ex("Numbers remained stable between June and August.", "Цифры оставались стабильными с июня по август.", t="Past", f="Positive", h="lesson22_hint_trends"),
            _ex("Sales increased from 20 to {by} 50 units.", "Продажи выросли с 20 до 50 единиц.", t="Past", f="Positive", h="lesson22_hint_trends"),
            _ex("Sales increased by {to} 30 percent.", "Продажи выросли на 30 процентов.", t="Past", f="Positive", h="lesson22_hint_trends", a=["Sales increased by 30%."]),
            _ex("The rate rose by {at} 15 percent in 2022.", "Показатель вырос на 15 процентов в 2022 году.", t="Past", f="Positive", h="lesson22_hint_trends", a=["The rate rose by 15% in 2022."]),
            _ex("Inflation dropped from 8 to {by} 3 percent.", "Инфляция снизилась с 8 до 3 процентов.", t="Past", f="Positive", h="lesson22_hint_trends", a=["Inflation dropped from 8 to 3%."]),
            _ex("The figure stood at {by} 40 percent.", "Показатель находился на уровне 40 процентов.", t="Past", f="Positive", h="lesson22_hint_trends", a=["The figure stood at 40%."]),
            _ex("Unemployment stood at {to} 5 percent in June.", "Безработица держалась на уровне 5 процентов в июне.", t="Past", f="Positive", h="lesson22_hint_trends", a=["Unemployment stood at 5% in June."]),
            _ex("Cars [accounted for] {at} 30 percent of all trips.", "Машины составляли 30 процентов всех поездок.", t="Past", f="Positive", h="lesson22_hint_trends", a=["Cars accounted for 30% of all trips."]),
            _ex("Food [accounts for] {to} the largest share.", "Еда составляет наибольшую долю.", t="Present", f="Positive", h="lesson22_hint_trends"),
            _ex("Energy [accounted for] {of} half of all costs.", "Энергия составляла половину всех расходов.", t="Past", f="Positive", h="lesson22_hint_trends"),
            _ex("The figure is [twice as high as] in 2010.", "Показатель вдвое выше, чем в 2010 году.", t="Present", f="Positive", h="lesson22_hint_trends"),
            _ex("Rail use was [twice as high as] bus use.", "Использование железной дороги было вдвое выше, чем автобусов.", t="Past", f="Positive", h="lesson22_hint_trends"),
            _ex("Prices are [significantly higher than] last year.", "Цены значительно выше, чем в прошлом году.", t="Present", f="Positive", h="lesson22_hint_trends"),
            _ex("Online sales grew [significantly faster than] store sales.", "Онлайн-продажи росли значительно быстрее, чем продажи в магазинах.", t="Past", f="Positive", h="lesson22_hint_trends"),
            _ex("Exports rose [compared with] {than} the previous year.", "Экспорт вырос по сравнению с предыдущим годом.", t="Past", f="Positive", h="lesson22_hint_trends"),
            _ex("Demand is low [compared with] {than} last winter.", "Спрос низкий по сравнению с прошлой зимой.", t="Present", f="Positive", h="lesson22_hint_trends"),
            _ex("The number of tourists won't drop sharply.", "Число туристов не упадёт резко.", t="Future", f="Negative", h="lesson22_hint_trends"),
            _ex("Did sales fluctuate last month?", "Колебались ли продажи в прошлом месяце?", t="Past", f="Question", h="lesson22_hint_trends"),
            _ex("Will the market grow gradually next year?", "Будет ли рынок постепенно расти в следующем году?", t="Future", f="Question", h="lesson22_hint_trends"),
            _ex("The share didn't [remain stable] in winter.", "Доля не оставалась стабильной зимой.", t="Past", f="Negative", h="lesson22_hint_trends"),
            _ex("Online orders rose from 10 to {by} 40 million.", "Онлайн-заказы выросли с 10 до 40 миллионов.", t="Past", f="Positive", h="lesson22_hint_trends"),
            _ex("Water use fell by {to} 10 percent.", "Потребление воды снизилось на 10 процентов.", t="Past", f="Positive", h="lesson22_hint_trends", a=["Water use fell by 10%."]),
            _ex("Tourism stood at {by} 60 million visitors.", "Туризм находился на уровне 60 миллионов посетителей.", t="Past", f="Positive", h="lesson22_hint_trends"),
            _ex("Trains [account for] a quarter of travel.", "Поезда составляют четверть поездок.", t="Present", f="Positive", h="lesson22_hint_trends"),
            # Collocations: do / make / have / take (30)
            _ex("Scientists do {make} research on clean energy.", "Учёные проводят исследования чистой энергии.", t="Present", f="Positive", h="lesson22_hint_collocations"),
            _ex("We did {made} research before buying a house.", "Мы провели исследование перед покупкой дома.", t="Past", f="Positive", h="lesson22_hint_collocations"),
            _ex("I always do {make} my homework on time.", "Я всегда делаю домашнее задание вовремя.", t="Present", f="Positive", h="lesson22_hint_collocations"),
            _ex("Plastic can do {make} serious harm to nature.", "Пластик может нанести серьёзный вред природе.", t="Present", f="Positive", h="lesson22_hint_collocations"),
            _ex("This policy won't do {make} any harm.", "Эта политика не принесёт никакого вреда.", t="Future", f="Negative", h="lesson22_hint_collocations"),
            _ex("They do {make} business with European firms.", "Они ведут бизнес с европейскими фирмами.", t="Present", f="Positive", h="lesson22_hint_collocations"),
            _ex("We need to make {do} a decision soon.", "Нам нужно скоро принять решение.", t="Present", f="Positive", h="lesson22_hint_collocations"),
            _ex("She made {did} a quick decision.", "Она приняла быстрое решение.", t="Past", f="Positive", h="lesson22_hint_collocations"),
            _ex("He has made {done} great progress in English.", "Он добился большого прогресса в английском.", t="Present", f="Positive", h="lesson22_hint_collocations"),
            _ex("You are making {doing} steady progress.", "Ты делаешь устойчивый прогресс.", t="Present", f="Positive", h="lesson22_hint_collocations"),
            _ex("Everyone makes {does} a mistake sometimes.", "Каждый иногда делает ошибку.", t="Present", f="Positive", h="lesson22_hint_collocations"),
            _ex("I didn't make {do} a mistake in the test.", "Я не сделал ошибку в тесте.", t="Past", f="Negative", h="lesson22_hint_collocations"),
            _ex("Please make {do} an effort to arrive early.", "Пожалуйста, приложи усилие, чтобы приехать пораньше.", t="Present", f="Positive", h="lesson22_hint_collocations"),
            _ex("They made {did} a big effort to help us.", "Они приложили большие усилия, чтобы помочь нам.", t="Past", f="Positive", h="lesson22_hint_collocations"),
            _ex("Technology has {makes} a huge impact on education.", "Технологии оказывают огромное влияние на образование.", t="Present", f="Positive", h="lesson22_hint_collocations"),
            _ex("The new law had {made} a strong impact.", "Новый закон оказал сильное влияние.", t="Past", f="Positive", h="lesson22_hint_collocations"),
            _ex("Many students have {do} access to the internet.", "Многие студенты имеют доступ к интернету.", t="Present", f="Positive", h="lesson22_hint_collocations"),
            _ex("Do residents have {take} access to clean water?", "Имеют ли жители доступ к чистой воде?", t="Present", f="Question", h="lesson22_hint_collocations"),
            _ex("Advertising has {does} a strong effect on sales.", "Реклама оказывает сильный эффект на продажи.", t="Present", f="Positive", h="lesson22_hint_collocations"),
            _ex("The policy didn't have {make} any effect.", "Политика не имела никакого эффекта.", t="Past", f="Negative", h="lesson22_hint_collocations"),
            _ex("Thousands of people take {make} part in the event.", "Тысячи людей принимают участие в событии.", t="Present", f="Positive", h="lesson22_hint_collocations"),
            _ex("Will you take {make} part in the project?", "Ты примешь участие в проекте?", t="Future", f="Question", h="lesson22_hint_collocations"),
            _ex("The conference will [take place] {make} in London.", "Конференция пройдёт в Лондоне.", t="Future", f="Positive", h="lesson22_hint_collocations"),
            _ex("The meeting took {made} place last Tuesday.", "Встреча состоялась в прошлый вторник.", t="Past", f="Positive", h="lesson22_hint_collocations"),
            _ex("Governments must [take action] {make} now.", "Правительства должны принять меры сейчас.", t="Present", f="Positive", h="lesson22_hint_collocations"),
            _ex("They took {made} action to reduce pollution.", "Они приняли меры, чтобы снизить загрязнение.", t="Past", f="Positive", h="lesson22_hint_collocations"),
            _ex("The city will [take measures] {do} against traffic.", "Город примет меры против пробок.", t="Future", f="Positive", h="lesson22_hint_collocations"),
            _ex("Did you do {make} the research yesterday?", "Ты провёл исследование вчера?", t="Past", f="Question", h="lesson22_hint_collocations"),
            _ex("She hasn't made {done} a decision yet.", "Она ещё не приняла решение.", t="Present", f="Negative", h="lesson22_hint_collocations"),
            _ex("We should [take measures] to save energy.", "Нам следует принять меры для экономии энергии.", t="Present", f="Positive", h="lesson22_hint_collocations"),
        ],
    },
]
