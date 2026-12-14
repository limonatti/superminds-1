import listening from './listening.js';
import reading from './reading.js';
import writing from './writing.js';
import speaking from './speaking.js';

const modules = [
  { title: 'Listening', summary: 'Детали, отвлекающие варианты и структура записи', lessons: listening },
  { title: 'Reading', summary: 'Доказательства в тексте и главная мысль абзаца', lessons: reading },
  { title: 'Writing', summary: 'Описание данных и аргументированное эссе', lessons: writing },
  { title: 'Speaking', summary: 'Короткие ответы, монолог и обсуждение', lessons: speaking }
];
const lessons = modules.flatMap(module => module.lessons.map(lesson => ({ ...lesson, module: module.title })));
const root = document.querySelector('#course');
const storagePrefix = 'asya-ielts-v1:';

function readProgress(lesson) {
  try {
    return JSON.parse(localStorage.getItem(storagePrefix + lesson.id)) ?? {};
  } catch {
    return {};
  }
}

function element(tag, content, style) {
  const node = document.createElement(tag);
  if (content != null) node.textContent = content;
  if (style) node.className = style;
  return node;
}

function link(label, url, style) {
  const node = element('a', label, style);
  node.href = url;
  return node;
}

function button(label, handler, style = 'button') {
  const node = element('button', label, style);
  node.type = 'button';
  node.lang = 'ru';
  node.addEventListener('click', handler);
  return node;
}

function status(style = 'result') {
  const node = element('p', null, style);
  node.setAttribute('role', 'status');
  node.lang = 'ru';
  return node;
}

function lessonUrl(lesson) {
  return '?lesson=' + encodeURIComponent(lesson.id);
}

function renderHome() {
  const page = element('div', null, 'home');
  const hero = element('section', null, 'hero');
  const title = element('div');
  title.append(
    element('p', 'Целевой диапазон 6.5–7.5', 'eyebrow'),
    element('h1', 'IELTS Academic'),
    element('p', 'Восемь интерактивных уроков по Listening, Reading, Writing и Speaking.')
  );
  const done = lessons.filter(lesson => readProgress(lesson).done).length;
  const next = lessons.find(lesson => !readProgress(lesson).done);
  const progressCard = element('div', null, 'hero-progress');
  const progress = element('progress');
  progress.max = lessons.length;
  progress.value = done;
  progress.setAttribute('aria-label', 'Прогресс по курсу');
  progressCard.append(
    element('p', `Уроков пройдено: ${done} из ${lessons.length}`),
    progress,
    link(done && next ? 'Продолжить курс' : next ? 'Начать курс' : 'Повторить первый урок', lessonUrl(next ?? lessons[0]), 'button')
  );
  hero.append(title, progressCard);

  const grid = element('div', null, 'modules');
  for (const module of modules) {
    const section = element('section', null, 'module');
    section.append(element('h3', module.title), element('p', module.summary));
    const list = element('ul', null, 'lesson-list');
    for (const lesson of module.lessons) {
      const item = element('li');
      const titleLink = link(null, lessonUrl(lesson));
      const complete = readProgress(lesson).done;
      titleLink.append(
        element('strong', lesson.title),
        element('span', complete ? `${lesson.minutes} мин · пройден` : `${lesson.minutes} мин`, 'lesson-meta')
      );
      item.append(titleLink);
      list.append(item);
    }
    section.append(list);
    grid.append(section);
  }

  const note = element('details', null, 'book-note');
  const bookPractice = element('ul');
  const targets = [
    'Listening. В Unit 1 повторите form completion, в Unit 5 — multiple choice. Затем закрепите тот же тип задания в Workbook.',
    'Reading. В Unit 1 отработайте True / False / Not Given, в Unit 2 — matching headings.',
    'Writing. Сравните свой отчёт с рекомендациями для Task 1 в Unit 1, а план эссе — с рекомендациями для Task 2 в Unit 2.',
    'Speaking. Для Parts 1 и 2 используйте Units 1–2, для Part 3 — Unit 4. Образцы структур ответа собраны в Speaking Reference.'
  ];
  bookPractice.append(...targets.map(target => element('li', target)));
  note.append(
    element('summary', 'Как использовать курс вместе с учебником'),
    element('p', 'Авторские задания в формате IELTS Academic. После уроков используйте своё издание Complete IELTS Bands 6.5–7.5 для дополнительной практики.'),
    bookPractice,
    link('Карта разделов Student’s Book · Cambridge University Press', 'https://assets.cambridge.org/97811076/25082/frontmatter/9781107625082_frontmatter.pdf')
  );
  const practice = element('div', null, 'book-note');
  practice.append(
    element('h3', 'После курса'),
    element('p', 'Выполните официальный тренировочный вариант с ограничением времени. После проверки запишите по одной типичной ошибке и одному следующему шагу для каждого навыка.'),
    link('Официальные тренировочные задания IELTS Academic', 'https://ielts.org/take-a-test/preparation-resources/sample-test-questions/academic-test')
  );
  const storageTip = element('p', 'Ответы и прогресс сохраняются в этом браузере.', 'storage-tip');
  page.append(hero, element('h2', 'Программа курса'), grid, storageTip, note, practice);
  root.replaceChildren(page);
}

function questionFeedback(item, answer, correct, correctLabel) {
  if (answer == null || answer === '') return 'Выберите или введите ответ.';
  return correct ? `Верно. ${item.explanation}` : `Ответ: ${correctLabel}. ${item.explanation}`;
}

function gradedBlock(block, section, key, state, save) {
  const values = state[key] ?? {};
  const feedback = [];
  const result = status();
  let checked = false;

  if (block.compactOptions) {
    const list = element('ul', null, 'match-bank');
    list.append(...block.options.map(option => element('li', option)));
    section.append(list);
  }

  function updateFeedback() {
    let score = 0;
    for (const [index, entry] of feedback.entries()) {
      const { item, label, isCorrect, output } = entry;
      const answer = values[index];
      const correct = isCorrect(answer);
      if (correct) score++;
      output.textContent = questionFeedback(item, answer, correct, label);
      output.classList.toggle('correct', correct);
    }
    result.textContent = `Верных ответов: ${score} из ${block.items.length}.`;
  }

  block.items.forEach((item, index) => {
    const field = element('fieldset', null, block.type);
    field.append(element('legend', item.question));
    const output = element('p', null, 'feedback');
    output.id = key + '-feedback-' + index;
    field.setAttribute('aria-describedby', output.id);
    const changed = value => {
      values[index] = value;
      state[key] = values;
      save(key);
      if (checked) {
        checked = false;
        result.textContent = '';
        for (const entry of feedback) entry.output.textContent = '';
      }
    };

    if (block.type === 'gap') {
      const input = element('input', null, 'text-input');
      input.type = 'text';
      input.autocomplete = 'off';
      input.spellcheck = false;
      input.setAttribute('aria-label', item.question);
      input.value = values[index] ?? '';
      input.addEventListener('input', () => changed(input.value));
      field.append(input);
      const normalise = value => String(value ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
      feedback.push({
        item,
        label: item.answers.join(' / '),
        isCorrect: value => item.answers.some(answer => normalise(answer) === normalise(value)),
        output
      });
    } else {
      const options = item.options ?? block.options;
      const choices = element('div', null, 'options');
      options.forEach((option, choice) => {
        const label = element('label', null, 'option');
        const input = element('input');
        input.type = 'radio';
        input.name = key + '-' + index;
        input.value = String(choice);
        input.checked = values[index] === choice;
        if (block.compactOptions) input.setAttribute('aria-label', option);
        input.addEventListener('change', () => changed(choice));
        label.append(input, element('span', block.compactOptions?.[choice] ?? option));
        choices.append(label);
      });
      field.append(choices);
      feedback.push({ item, label: options[item.answer], isCorrect: value => value === item.answer, output });
    }
    field.append(output);
    section.append(field);
  });

  const controls = element('div', null, 'controls');
  controls.append(button('Проверить ответы', () => {
    checked = true;
    updateFeedback();
  }));
  section.append(controls, result);
}

function shuffledIndices(length) {
  const indices = Array.from({ length }, (_, index) => index);
  for (let index = length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [indices[index], indices[other]] = [indices[other], indices[index]];
  }
  if (indices.every((value, index) => value === index)) indices.push(indices.shift());
  return indices;
}

function orderingBlock(block, section, key, state, save) {
  const order = state[key] ?? shuffledIndices(block.items.length);
  const list = element('ol', null, 'order-list');
  const result = status();
  const rows = order.map(item => {
    const row = element('li');
    const layout = element('div', null, 'order-row');
    const actions = element('div', null, 'order-actions');
    const up = button('↑', () => move(item, -1, up, down), 'button secondary');
    const down = button('↓', () => move(item, 1, down, up), 'button secondary');
    up.setAttribute('aria-label', 'Выше: ' + block.items[item]);
    down.setAttribute('aria-label', 'Ниже: ' + block.items[item]);
    actions.append(up, down);
    layout.append(element('span', block.items[item]), actions);
    row.append(layout);
    return { item, row, up, down };
  });
  const controls = element('div', null, 'controls');

  function move(item, delta, active, other) {
    const index = order.indexOf(item);
    const target = index + delta;
    if (target < 0 || target >= order.length) return;
    [order[index], order[target]] = [order[target], order[index]];
    state[key] = order;
    save(key);
    renderOrder();
    (active.disabled ? other : active).focus();
    result.textContent = `Перемещено на строку ${target + 1}.`;
  }

  function renderOrder() {
    order.forEach((item, index) => {
      const row = rows.find(entry => entry.item === item);
      row.up.disabled = index === 0;
      row.down.disabled = index === order.length - 1;
      list.append(row.row);
    });
  }

  renderOrder();
  controls.append(button('Проверить порядок', () => {
    const right = order.every((item, index) => item === index);
    result.textContent = right ? `Верно. ${block.explanation}` : 'Порядок пока не совпадает. Проверьте, как соседние пункты связаны между собой.';
  }));
  const solution = element('details', null, 'model');
  const summary = element('summary', 'Показать верный порядок');
  summary.lang = 'ru';
  const expected = element('ol');
  expected.append(...block.items.map(item => element('li', item)));
  solution.append(summary, expected, element('p', block.explanation));
  section.append(list, controls, result, solution);
}

function tableBlock(block, section, heading) {
  const wrapper = element('div', null, 'table-scroll');
  wrapper.tabIndex = 0;
  wrapper.setAttribute('role', 'region');
  wrapper.setAttribute('aria-labelledby', heading.id);
  const table = element('table');
  const head = table.createTHead().insertRow();
  for (const label of block.headers) {
    const header = element('th', label);
    header.scope = 'col';
    head.append(header);
  }
  const body = table.createTBody();
  for (const row of block.rows) {
    const [label, ...values] = row;
    const labelCell = element('th', label);
    labelCell.scope = 'row';
    body.insertRow().append(labelCell, ...values.map(value => element('td', value)));
  }
  wrapper.append(table);
  section.append(wrapper);
}

function addTimer(block, section) {
  const controls = element('div', null, 'controls');
  const time = element('span', '0:00', 'clock-time');
  time.setAttribute('role', 'timer');
  const message = status();
  let interval;
  function stop() {
    clearInterval(interval);
    time.textContent = '0:00';
    message.textContent = 'Таймер остановлен.';
  }
  function start(seconds, label) {
    clearInterval(interval);
    const end = Date.now() + seconds * 1000;
    message.textContent = 'Запущен таймер: ' + label;
    function tick() {
      const remaining = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      time.textContent = `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}`;
      if (remaining === 0) {
        clearInterval(interval);
        message.textContent = 'Время вышло: ' + label;
      }
    }
    tick();
    interval = setInterval(tick, 250);
  }
  if (block.preparation) controls.append(button('Подготовка · 1 мин', () => start(block.preparation, 'подготовка'), 'button secondary'));
  if (block.duration) controls.append(button(`Ответ · ${block.duration / 60} мин`, () => start(block.duration, 'ответ'), 'button secondary'));
  controls.append(time, button('Сбросить', stop, 'button secondary'));
  section.append(controls, message);
}

function responseBlock(block, section, key, state, save) {
  const draft = state[key] ?? { text: '', marks: {} };
  const speaking = block.mode === 'speaking';
  if (block.preparation || block.duration) addTimer(block, section);
  const label = element('label', speaking ? 'Заметки по желанию' : 'Ваш ответ');
  label.lang = 'ru';
  label.htmlFor = key + '-draft';
  const input = element('textarea', null, 'text-input');
  input.id = label.htmlFor;
  input.rows = speaking ? 3 : 6;
  input.value = draft.text;
  if (block.placeholder) input.placeholder = block.placeholder;
  section.append(label, input);
  const count = element('span', null, 'word-count');
  count.lang = 'ru';
  const wordCount = () => {
    count.textContent = `Слов: ${draft.text.trim().split(/\s+/).filter(Boolean).length}`;
  };
  if (!speaking) {
    section.append(count);
    input.setAttribute('aria-describedby', key + '-count');
    count.id = key + '-count';
    wordCount();
  }
  input.addEventListener('input', () => {
    draft.text = input.value;
    if (!speaking) wordCount();
    state[key] = draft;
    save(key);
  });

  if (block.checklist.length) {
    const checklist = element('fieldset', null, 'checklist');
    const legend = element('legend', 'Самопроверка');
    legend.lang = 'ru';
    checklist.append(legend);
    block.checklist.forEach((criterion, index) => {
      const choice = element('label', null, 'option');
      const checkbox = element('input');
      checkbox.type = 'checkbox';
      checkbox.checked = Boolean(draft.marks[index]);
      checkbox.addEventListener('change', () => {
        draft.marks[index] = checkbox.checked;
        state[key] = draft;
        save(key);
      });
      choice.append(checkbox, element('span', criterion));
      checklist.append(choice);
    });
    section.append(checklist);
  }
  if (block.model) {
    const model = element('details', null, 'model');
    const summary = element('summary', speaking ? 'Разобрать пример ответа' : 'Показать пример ответа');
    summary.lang = 'ru';
    model.append(summary, element('p', block.model, 'copy'));
    section.append(model);
  }
}

function audioBlock(block, section) {
  const links = element('div', null, 'audio-links');
  if (block.listenUrl) links.append(link('Открыть запись на сайте источника', block.listenUrl));
  if (block.transcriptUrl) links.append(link('Открыть транскрипт', block.transcriptUrl));
  for (const anchor of links.children) {
    anchor.target = '_blank';
    anchor.rel = 'noopener';
    anchor.lang = 'ru';
  }
  if (block.url) {
    const player = element('audio');
    player.controls = true;
    player.preload = 'none';
    player.src = block.url;
    player.setAttribute('aria-label', block.title);
    const error = status();
    const replay = button('С начала', () => {
      player.currentTime = 0;
      player.play().catch(() => { error.textContent = 'Не удалось запустить запись. Воспользуйтесь ссылкой на источник.'; });
    }, 'button secondary');
    player.addEventListener('error', () => { error.textContent = 'Не удалось загрузить запись. Воспользуйтесь ссылкой на источник.'; });
    section.append(player, replay, error);
  }
  section.append(links);
}

function renderBlock(block, index, state, save) {
  const key = 'block-' + index;
  const section = element('section', null, 'block block-' + block.type);
  section.id = key;
  section.lang = 'en';
  const heading = element('h2', block.title);
  heading.id = key + '-title';
  section.setAttribute('aria-labelledby', heading.id);
  section.append(heading);
  if (block.text || block.prompt) section.append(element('p', block.text ?? block.prompt, 'copy'));
  switch (block.type) {
    case 'source':
      section.append(...block.paragraphs.map(text => element('p', text, 'copy')));
      break;
    case 'choice':
    case 'match':
    case 'gap':
      gradedBlock(block, section, key, state, save);
      break;
    case 'order':
      orderingBlock(block, section, key, state, save);
      break;
    case 'table':
      tableBlock(block, section, heading);
      break;
    case 'response':
      responseBlock(block, section, key, state, save);
      break;
    case 'audio':
      audioBlock(block, section);
      break;
  }
  return section;
}

function renderLesson(lesson, index) {
  const state = readProgress(lesson);
  const page = element('article', null, 'lesson');
  const nav = element('nav', null, 'lesson-nav');
  nav.setAttribute('aria-label', 'Навигация по урокам');
  const previous = lessons[index - 1];
  const next = lessons[index + 1];
  nav.append(
    previous ? link('← Назад', lessonUrl(previous), 'back') : element('span'),
    link('Программа', './', 'all-lessons'),
    next ? link('Дальше →', lessonUrl(next), 'next') : element('span')
  );

  const header = element('header', null, 'lesson-head');
  const title = element('h1', lesson.title);
  const focus = element('p', lesson.focus);
  title.lang = focus.lang = 'en';
  header.append(
    element('p', `${lesson.module} · ${lesson.minutes} мин`, 'eyebrow'),
    title,
    focus
  );
  const finish = element('div', null, 'finish');
  const storageMessage = status();
  function save(key) {
    try {
      const latest = readProgress(lesson);
      latest[key] = state[key];
      localStorage.setItem(storagePrefix + lesson.id, JSON.stringify(latest));
      storageMessage.textContent = '';
      return true;
    } catch {
      storageMessage.textContent = 'Браузер не сохраняет ответы и прогресс.';
      return false;
    }
  }
  const mark = button(null, () => {
    state.done = !state.done;
    const saved = save('done');
    updateMark();
    if (saved) completion.textContent = state.done ? 'Урок отмечен как пройденный.' : 'Отметка снята.';
  });
  const completion = status();
  function updateMark() {
    mark.textContent = state.done ? 'Снять отметку о прохождении' : 'Отметить урок пройденным';
  }
  updateMark();
  finish.append(mark, link(next ? 'Следующий урок →' : 'К программе курса', next ? lessonUrl(next) : './'), completion);
  const blocks = lesson.blocks.map((block, position) => renderBlock(block, position, state, save));
  page.append(nav, header);
  if (lesson.module === 'Reading') {
    const sourceIndex = lesson.blocks.findIndex(block => block.type === 'source');
    const split = element('div', null, 'reading-layout');
    const exercises = element('div', null, 'reading-exercises');
    const source = blocks[sourceIndex];
    source.tabIndex = 0;
    for (const exercise of blocks.slice(sourceIndex + 1)) {
      const sourceLink = link('К тексту ↑', '#' + source.id, 'source-link');
      sourceLink.lang = 'ru';
      exercise.firstElementChild.after(sourceLink);
      exercises.append(exercise);
    }
    split.append(source, exercises);
    page.classList.add('reading-lesson');
    page.append(...blocks.slice(0, sourceIndex), split);
  } else {
    page.append(...blocks);
  }
  page.append(finish, storageMessage);
  root.replaceChildren(page);
  document.title = lesson.title + ' · IELTS Academic · English with Asya';
}

const requested = new URLSearchParams(location.search).get('lesson');
const lessonIndex = lessons.findIndex(lesson => lesson.id === requested);
if (lessonIndex === -1) {
  renderHome();
  window.addEventListener('pageshow', event => {
    if (event.persisted) renderHome();
  });
} else {
  renderLesson(lessons[lessonIndex], lessonIndex);
}
