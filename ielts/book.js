import * as libraryStorage from './book-library.js';

const byId = id => document.getElementById(id);
const positionKey = 'asya-complete-ielts-position-v1';
const responseKeys = 'asya-complete-ielts-answers-v1';
const memory = new Map();
const state = {
  library: null,
  book: null,
  page: 0,
  zoom: 100,
  locations: {},
  pageURL: '',
  audioURL: '',
  pageRequest: 0,
  audioRequest: 0,
  libraryRequest: 0,
  activeExercise: null
};

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function button(text, handler, className = 'book-button') {
  const node = element('button', text, className);
  node.type = 'button';
  node.addEventListener('click', handler);
  return node;
}

function read(key, fallback) {
  if (memory.has(key)) return memory.get(key);
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  memory.set(key, value);
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function setBusy(busy) {
  for (const id of ['library-import', 'library-replace', 'library-retry', 'library-remove']) {
    byId(id).disabled = busy;
  }
}

function libraryMessage(message) {
  byId('library-status').textContent = message;
}

function ownerKey(key) {
  return key + ':' + encodeURIComponent(state.library?.owner || 'local');
}

function hasLocalRemoval() {
  return typeof libraryStorage.removeLibrary === 'function';
}

async function loadLibrary(file) {
  const request = ++state.libraryRequest;
  setBusy(true);
  libraryMessage(file ? 'Подключаю файл учебника…' : 'Открываю материалы учебника…');
  try {
    const library = await (file
      ? libraryStorage.importLibrary(file)
      : libraryStorage.getLibrary());
    if (request !== state.libraryRequest) return;
    if (library?.manifest?.books?.length) {
      openLibrary(library);
      libraryMessage(library.temporary ? 'Файл открыт в этой вкладке. После её закрытия файл нужно выбрать снова.' : '');
    } else {
      byId('library-setup').hidden = false;
      libraryMessage('');
    }
  } catch {
    if (request !== state.libraryRequest) return;
    byId('library-setup').hidden = Boolean(state.library);
    libraryMessage(file
      ? 'Не удалось открыть этот файл. Выберите подготовленный пакет Complete IELTS.'
      : 'Материалы недоступны. Проверьте подключение или выберите файл учебника.');
  } finally {
    if (request === state.libraryRequest) setBusy(false);
  }
}

function openLibrary(library) {
  const { manifest } = library;
  const query = new URLSearchParams(location.search);
  state.library = library;
  const saved = read(ownerKey(positionKey), {});
  state.locations = saved.locations ?? {};
  byId('library-title').textContent = manifest.title || 'Complete IELTS Bands 6.5–7.5';
  byId('library-setup').hidden = true;
  byId('book-reader').hidden = false;
  byId('book-tabs').hidden = false;
  byId('library-remove').hidden = library.source !== 'local' || !hasLocalRemoval();
  const initialBook = manifest.books.find(book => book.id === (query.get('book') || saved.book)) ?? manifest.books[0];
  const requestedPage = query.has('page') ? Number(query.get('page')) : state.locations[initialBook.id];
  selectBook(initialBook, requestedPage);
}

function selectBook(book, page = state.locations[book.id]) {
  state.book = book;
  const tabs = byId('book-tabs');
  tabs.replaceChildren(...state.library.manifest.books.map(candidate => {
    const tab = button(candidate.title, () => {
      if (candidate.id === state.book.id) return;
      selectBook(candidate);
      [...tabs.children].find(control => control.getAttribute('aria-pressed') === 'true')?.focus();
    });
    tab.lang = 'en';
    tab.setAttribute('aria-pressed', String(candidate.id === book.id));
    return tab;
  }));
  const pageOptions = book.pages.map((item, index) => new Option(item.label || String(index + 1), index));
  byId('page-select').replaceChildren(...pageOptions);
  const sections = book.sections ?? [];
  const unitOptions = [new Option('Все страницы', '')];
  unitOptions.push(...sections.map(section => new Option(section.title, section.page)));
  byId('unit-select').replaceChildren(...unitOptions);
  byId('unit-select').disabled = sections.length === 0;
  byId('book-pdf').hidden = !book.pdf;
  resetTracks();
  selectPage(page);
}

function selectPage(index) {
  const book = state.book;
  if (!book?.pages.length) return;
  const request = ++state.pageRequest;
  const pageNumber = Number.isInteger(index) ? Math.max(0, Math.min(book.pages.length - 1, index)) : 0;
  state.page = pageNumber;
  state.locations[book.id] = pageNumber;
  save(ownerKey(positionKey), { book: book.id, locations: state.locations });
  const currentUrl = new URL(location.href);
  currentUrl.searchParams.set('book', book.id);
  currentUrl.searchParams.set('page', pageNumber);
  history.replaceState(null, '', currentUrl);
  byId('page-select').value = String(pageNumber);
  byId('page-prev').disabled = pageNumber === 0;
  byId('page-next').disabled = pageNumber === book.pages.length - 1;
  const section = (book.sections ?? []).filter(item => item.page <= pageNumber).at(-1);
  byId('unit-select').value = section ? String(section.page) : '';
  const page = book.pages[pageNumber];
  byId('page-scroll').scrollTo(0, 0);
  byId('manual-number').value = '';
  updatePageAudio();
  renderExerciseList();
  showPage(page, request);
}

async function showPage(page, request) {
  const image = byId('page-image');
  const frame = byId('page-frame');
  const pageStatus = byId('page-status');
  frame.hidden = true;
  image.removeAttribute('src');
  if (state.pageURL) URL.revokeObjectURL(state.pageURL);
  state.pageURL = '';
  pageStatus.textContent = 'Загружаю страницу…';
  try {
    const asset = await state.library.asset(page.asset);
    if (request !== state.pageRequest) return;
    if (!(asset instanceof Blob)) throw new Error('Missing page');
    const url = URL.createObjectURL(asset);
    state.pageURL = url;
    image.alt = `${state.book.title} — страница ${page.label || state.page + 1}`;
    image.src = url;
    await image.decode();
    if (request !== state.pageRequest) return;
    frame.hidden = false;
    pageStatus.textContent = '';
  } catch {
    if (request === state.pageRequest) {
      pageStatus.textContent = 'Эта страница недоступна. Выберите другую или подключите материалы заново.';
    }
  }
}

function setZoom(percent) {
  state.zoom = Math.max(75, Math.min(250, percent));
  byId('page-frame').style.setProperty('--page-zoom', `${state.zoom}%`);
  byId('zoom-level').value = `${state.zoom}%`;
  byId('zoom-out').disabled = state.zoom <= 75;
  byId('zoom-in').disabled = state.zoom >= 250;
}

function bounds(value) {
  if (!Array.isArray(value) || value.length !== 4 || !value.every(Number.isFinite)) return null;
  const [x, y, width, height] = value;
  if (x < 0 || x >= 1 || y < 0 || y >= 1 || width <= 0 || height <= 0) return null;
  return [x, y, Math.min(width, 1 - x), Math.min(height, 1 - y)];
}

function currentPage() {
  return state.book.pages[state.page];
}

function manualKey() {
  return ownerKey(responseKeys) + ':' + state.book.id + ':' + state.page + ':manual';
}

function currentExercises() {
  const found = (currentPage().exercises ?? []).map((exercise, index) => ({
    ...exercise,
    key: 'source:' + (exercise.id ?? `${exercise.number ?? ''}:${index}`)
  }));
  const manual = read(manualKey(), []).map(number => ({
    number,
    label: 'Задание ' + number,
    key: 'manual:' + number
  }));
  return [...found, ...manual];
}

function answerKey(exercise) {
  return ownerKey(responseKeys) + ':' + state.book.id + ':' + state.page + ':' + exercise.key;
}

function initialAnswer() {
  return { values: {}, extra: 0, done: false };
}

function exerciseLabel(exercise) {
  return exercise.label || 'Задание ' + (exercise.number ?? '');
}

function renderExerciseList() {
  const list = byId('exercise-list');
  const hotspots = byId('page-hotspots');
  list.replaceChildren();
  hotspots.replaceChildren();
  for (const exercise of currentExercises()) {
    const label = exerciseLabel(exercise);
    const answer = read(answerKey(exercise), initialAnswer());
    const isSaved = Object.values(answer.values).some(value =>
      value === true || (Array.isArray(value) ? value.length > 0 : typeof value === 'string' && value.trim())
    );
    const row = button(label, () => openExercise(exercise));
    row.dataset.exercise = exercise.key;
    if (answer.done) {
      row.classList.add('completed');
      row.setAttribute('aria-label', label + ' · выполнено');
    } else if (isSaved) {
      row.classList.add('saved');
      row.setAttribute('aria-label', label + ' · ответ сохранён');
    }
    list.append(row);

    const area = bounds(exercise.bounds);
    if (!area) continue;
    const [x, y, w, h] = area;
    const hotspot = button('', () => openExercise(exercise), 'page-hotspot');
    hotspot.dataset.exercise = exercise.key;
    hotspot.title = label;
    hotspot.setAttribute('aria-label', label + ' · открыть с оригинальной страницы');
    Object.assign(hotspot.style, {
      left: `${x * 100}%`, top: `${y * 100}%`, width: `${w * 100}%`, height: `${h * 100}%`
    });
    hotspots.append(hotspot);
  }
  if (!list.children.length) {
    list.append(element('p', 'Можно открыть нужное задание по номеру со страницы.', 'book-status'));
  }
}

function addManualExercise(event) {
  event.preventDefault();
  const input = byId('manual-number');
  const number = input.value.trim();
  if (!number) return;
  let exercise = currentExercises().find(item => String(item.number ?? '').toLowerCase() === number.toLowerCase());
  if (!exercise) {
    const key = manualKey();
    save(key, [...read(key, []), number]);
    exercise = currentExercises().at(-1);
    renderExerciseList();
  }
  openExercise(exercise);
  input.value = '';
}

function updateCrop() {
  const exercise = state.activeExercise?.exercise;
  const image = byId('exercise-image');
  if (!exercise || !image.naturalWidth) return;
  const expanded = byId('show-full-page').getAttribute('aria-pressed') === 'true';
  const [x, y, w, h] = (!expanded && bounds(exercise.cropBounds)) || [0, 0, 1, 1];
  byId('exercise-crop').style.aspectRatio = (image.naturalWidth * w) / (image.naturalHeight * h);
  Object.assign(image.style, {
    width: `${100 / w}%`,
    top: `${-y * 100 / h}%`,
    left: `${-x * 100 / w}%`
  });
}

function moveAudioToExercise() {
  const controls = byId('audio-tools');
  const slot = byId('exercise-audio');
  slot.hidden = controls.hidden;
  if (!slot.hidden) {
    slot.open = Boolean(state.audioURL) || !byId('track-for-page').hidden;
    slot.append(controls);
  }
}

function restoreAudioPanel() {
  byId('audio-panel').append(byId('audio-tools'));
  byId('exercise-audio').hidden = true;
}

function openExercise(exercise) {
  const dialog = byId('exercise-dialog');
  if (dialog.open) return;
  const source = document.activeElement;
  const key = answerKey(exercise);
  const response = read(key, initialAnswer());
  state.activeExercise = { exercise, key, response, source };
  byId('exercise-location').textContent = `${state.book.title} · стр. ${currentPage().label || state.page + 1}`;
  byId('exercise-title').textContent = exerciseLabel(exercise);
  const prompt = byId('exercise-prompt');
  prompt.textContent = exercise.prompt ?? '';
  prompt.hidden = !exercise.prompt;
  const image = byId('exercise-image');
  image.removeAttribute('src');
  image.hidden = !state.pageURL;
  if (state.pageURL) image.src = state.pageURL;
  byId('exercise-crop').hidden = !state.pageURL;
  const large = byId('open-original-page');
  large.hidden = !state.pageURL;
  if (state.pageURL) large.href = state.pageURL;
  const fullPage = byId('show-full-page');
  fullPage.hidden = !state.pageURL || !bounds(exercise.cropBounds);
  fullPage.setAttribute('aria-pressed', 'false');
  fullPage.textContent = 'Вся страница';
  byId('exercise-feedback').textContent = '';
  byId('answer-status').textContent = response.done ? 'Отмечено выполненным.' : '';
  updateDoneButton();
  renderResponseFields();
  moveAudioToExercise();
  dialog.showModal();
  updateCrop();
}

function updateDoneButton() {
  byId('exercise-done').textContent = state.activeExercise.response.done
    ? 'Снять отметку'
    : 'Отметить выполненным';
}

function saveAnswer() {
  const { key, response } = state.activeExercise;
  const persisted = save(key, response);
  byId('answer-status').textContent = persisted
    ? 'Сохранено в этом браузере.'
    : 'Браузер не сохраняет ответы после закрытия страницы.';
}

function setAnswer(id, value) {
  state.activeExercise.response.values[id] = value;
  byId('exercise-feedback').textContent = '';
  saveAnswer();
}

function itemField(item, index) {
  const { response } = state.activeExercise;
  const id = String(item.id ?? `item-${index}`);
  const prompt = item.prompt || `Пункт ${index + 1}`;
  const options = Array.isArray(item.options) ? item.options : [];
  const mode = item.mode ?? (options.length ? 'choice' : 'text');
  const field = element('fieldset', null, 'reader-item');
  field.append(element('legend', prompt));
  if (mode === 'multi' && options.length && Number.isInteger(item.selectionCount) && item.selectionCount > 0) {
    const values = Array.isArray(response.values[id]) ? response.values[id] : [];
    const selections = new Set(values.filter(value => options.includes(value)));
    const controls = [];
    for (const option of options) {
      const control = element('input');
      control.type = 'checkbox';
      control.checked = selections.has(option);
      const label = element('label', null, 'option');
      label.append(control, element('span', option));
      field.append(label);
      controls.push(control);
      control.addEventListener('change', () => {
        if (control.checked) selections.add(option);
        else selections.delete(option);
        updateLimit();
        setAnswer(id, [...selections]);
      });
    }
    function updateLimit() {
      for (const control of controls) control.disabled = selections.size >= item.selectionCount && !control.checked;
    }
    updateLimit();
    return field;
  }
  if (options.length) {
    for (const [choice, option] of options.entries()) {
      const label = element('label', null, 'option');
      const control = element('input');
      control.name = 'choice-' + id;
      control.type = 'radio';
      control.value = String(choice);
      control.checked = response.values[id] === String(choice);
      control.addEventListener('change', () => setAnswer(id, control.value));
      label.append(control, element('span', option));
      field.append(label);
    }
    return field;
  }
  if (mode === 'oral' || mode === 'mark') {
    const markKey = mode === 'mark' ? id : id + ':done';
    const choice = element('input');
    choice.type = 'checkbox';
    choice.checked = response.values[markKey] === true;
    choice.addEventListener('change', () => setAnswer(markKey, choice.checked));
    const label = element('label', null, 'option');
    label.append(choice, element('span', mode === 'oral' ? 'Ответил(а) вслух' : 'Отметить'));
    field.append(label);
    if (mode === 'mark') return field;
  }
  const answer = element('textarea');
  answer.setAttribute('aria-label', mode === 'oral' ? prompt + ' · заметки по желанию' : prompt);
  answer.rows = mode === 'oral' ? 2 : 3;
  if (mode === 'oral') answer.placeholder = 'Заметки по желанию';
  answer.value = typeof response.values[id] === 'string' ? response.values[id] : '';
  answer.addEventListener('input', () => setAnswer(id, answer.value));
  field.append(answer);
  return field;
}

function normaliseAnswer(value) {
  return String(value ?? '').normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase();
}

function expectedAnswers(item) {
  const variants = Array.isArray(item.answers) ? item.answers.map(normaliseAnswer).filter(Boolean) : [];
  if (Array.isArray(item.options) && item.options.length) {
    if (Number.isInteger(item.answer)) {
      return item.answer >= 0 && item.answer < item.options.length ? [String(item.answer)] : [];
    }
    if (typeof item.answer === 'string') variants.push(normaliseAnswer(item.answer));
    return item.options.flatMap((option, index) => variants.includes(normaliseAnswer(option)) ? [String(index)] : []);
  }
  return variants;
}

function renderResponseFields() {
  const { exercise, response } = state.activeExercise;
  const sourceItems = Array.isArray(exercise.items) ? exercise.items : [];
  const items = sourceItems.length ? sourceItems : [{ id: 'draft', prompt: 'Ваш ответ' }];
  const form = byId('exercise-form');
  form.replaceChildren(...items.map(itemField));
  if (!sourceItems.length) {
    for (let index = 0; index < response.extra; index++) {
      form.append(itemField({ id: `extra-${index}`, prompt: `Ответ ${index + 2}` }, index + 1));
    }
    const controls = element('div', null, 'book-actions');
    controls.append(button('Добавить поле ответа', () => {
      if (response.extra >= 30) return;
      response.extra++;
      saveAnswer();
      renderResponseFields();
      [...form.querySelectorAll('textarea')].at(-1)?.focus();
    }));
    form.append(controls);
  }
  const verified = items.map((item, index) => ({
    id: String(item.id ?? `item-${index}`),
    expected: expectedAnswers(item),
    paired: item.mode === 'multi' && Array.isArray(item.correctOptions) && item.correctOptions.length === item.selectionCount
      ? item.correctOptions
      : []
  })).filter(item => item.expected.length || item.paired.length);
  if (verified.length) {
    form.append(button('Проверить ответы', () => {
      let correct = 0;
      let total = 0;
      for (const item of verified) {
        const value = response.values[item.id];
        if (item.paired.length) {
          const chosen = Array.isArray(value) ? new Set(value) : new Set();
          correct += item.paired.filter(option => chosen.has(option)).length;
          total += item.paired.length;
        } else {
          correct += Number(item.expected.includes(normaliseAnswer(value)));
          total++;
        }
      }
      byId('exercise-feedback').textContent = `Верных ответов: ${correct} из ${total}.`;
    }));
  }
}

function resetTracks() {
  state.audioRequest++;
  const tracks = state.book.tracks ?? [];
  const player = byId('track-player');
  player.pause();
  player.removeAttribute('src');
  player.load();
  if (state.audioURL) URL.revokeObjectURL(state.audioURL);
  state.audioURL = '';
  byId('track-replay').disabled = true;
  byId('track-transcript').hidden = true;
  byId('track-status').textContent = '';
  byId('audio-empty').hidden = tracks.length > 0;
  byId('audio-tools').hidden = tracks.length === 0;
  if (!tracks.length) return;
  const select = byId('track-select');
  const placeholder = new Option('Выберите дорожку', '');
  placeholder.disabled = true;
  select.replaceChildren(placeholder, ...tracks.map((track, index) => new Option(track.title, index)));
  select.value = '';
}

function updatePageAudio() {
  const trackAtPage = (state.book.tracks ?? []).findIndex(track => track.page === state.page || track.pages?.includes(state.page));
  const shortcut = byId('track-for-page');
  shortcut.hidden = trackAtPage < 0;
  if (trackAtPage >= 0) shortcut.onclick = () => selectTrack(trackAtPage);
}

async function selectTrack(index) {
  const track = state.book.tracks?.[index];
  if (!track) return;
  const request = ++state.audioRequest;
  const audio = byId('track-player');
  byId('track-select').value = String(index);
  audio.pause();
  audio.removeAttribute('src');
  audio.load();
  if (state.audioURL) URL.revokeObjectURL(state.audioURL);
  state.audioURL = '';
  byId('track-replay').disabled = true;
  byId('track-transcript').hidden = !Number.isInteger(track.transcriptPage);
  byId('track-status').textContent = 'Загружаю запись…';
  try {
    const media = await state.library.asset(track.asset);
    if (request !== state.audioRequest) return;
    if (!(media instanceof Blob)) throw new Error('Missing track');
    state.audioURL = URL.createObjectURL(media);
    audio.setAttribute('aria-label', track.title);
    audio.src = state.audioURL;
    byId('track-replay').disabled = false;
    byId('track-status').textContent = '';
  } catch {
    if (request === state.audioRequest) byId('track-status').textContent = 'Не удалось загрузить выбранную запись.';
  }
}

async function downloadOriginal() {
  const library = state.library;
  const book = state.book;
  if (!book.pdf) return;
  const pdf = byId('book-pdf');
  pdf.disabled = true;
  libraryMessage('Открываю оригинальный PDF…');
  try {
    const blob = await library.asset(book.pdf);
    if (state.library !== library) return;
    if (!(blob instanceof Blob)) throw new Error('Missing PDF');
    const url = URL.createObjectURL(blob);
    const download = element('a');
    download.href = url;
    download.download = `Complete IELTS 6.5–7.5 — ${book.title}.pdf`;
    download.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    libraryMessage('');
  } catch {
    libraryMessage('Оригинал PDF сейчас недоступен.');
  } finally {
    pdf.disabled = false;
  }
}

function resetLibraryAccess() {
  state.libraryRequest++;
  state.pageRequest++;
  state.audioRequest++;
  state.library = null;
  state.book = null;
  state.activeExercise = null;
  byId('book-reader').hidden = true;
  byId('book-tabs').hidden = true;
  restoreAudioPanel();
  byId('exercise-dialog').close();
  byId('page-image').removeAttribute('src');
  byId('exercise-image').removeAttribute('src');
  byId('open-original-page').removeAttribute('href');
  const audio = byId('track-player');
  audio.pause();
  audio.removeAttribute('src');
  audio.load();
  if (state.pageURL) URL.revokeObjectURL(state.pageURL);
  if (state.audioURL) URL.revokeObjectURL(state.audioURL);
  state.pageURL = state.audioURL = '';
  setTimeout(() => loadLibrary(), 0);
}

for (const id of ['library-import', 'library-replace']) {
  byId(id).addEventListener('change', event => {
    const [file] = event.target.files;
    if (file) loadLibrary(file);
    event.target.value = '';
  });
}
byId('library-retry').addEventListener('click', () => loadLibrary());
byId('library-remove').addEventListener('click', async () => {
  if (!hasLocalRemoval()) return;
  setBusy(true);
  try {
    await libraryStorage.removeLibrary();
    location.reload();
  } catch {
    libraryMessage('Не удалось убрать импортированный файл.');
    setBusy(false);
  }
});
byId('page-select').addEventListener('change', event => selectPage(Number(event.target.value)));
byId('unit-select').addEventListener('change', event => {
  if (event.target.value !== '') selectPage(Number(event.target.value));
});
byId('page-prev').addEventListener('click', () => selectPage(state.page - 1));
byId('page-next').addEventListener('click', () => selectPage(state.page + 1));
byId('zoom-in').addEventListener('click', () => setZoom(state.zoom + 25));
byId('zoom-out').addEventListener('click', () => setZoom(state.zoom - 25));
byId('zoom-fit').addEventListener('click', () => setZoom(100));
byId('book-pdf').addEventListener('click', downloadOriginal);
byId('manual-form').addEventListener('submit', addManualExercise);
byId('track-select').addEventListener('change', event => {
  if (event.target.value !== '') selectTrack(Number(event.target.value));
});
byId('track-replay').addEventListener('click', () => { byId('track-player').currentTime = 0; });
byId('track-transcript').addEventListener('click', () => {
  const track = state.book?.tracks?.[Number(byId('track-select').value)];
  if (!Number.isInteger(track?.transcriptPage)) return;
  const dialog = byId('exercise-dialog');
  if (dialog.open) dialog.close();
  selectPage(track.transcriptPage);
});
byId('track-repeat').addEventListener('click', event => {
  const audio = byId('track-player');
  audio.loop = !audio.loop;
  event.currentTarget.setAttribute('aria-pressed', String(audio.loop));
});
byId('track-player').addEventListener('error', () => {
  if (state.audioURL) byId('track-status').textContent = 'Не удалось воспроизвести дорожку.';
});
byId('exercise-image').addEventListener('load', updateCrop);
byId('show-full-page').addEventListener('click', event => {
  const control = event.currentTarget;
  const on = control.getAttribute('aria-pressed') !== 'true';
  control.setAttribute('aria-pressed', String(on));
  control.textContent = on ? 'Фрагмент задания' : 'Вся страница';
  updateCrop();
});
byId('exercise-form').addEventListener('submit', event => event.preventDefault());
byId('exercise-done').addEventListener('click', () => {
  const { response } = state.activeExercise;
  response.done = !response.done;
  saveAnswer();
  updateDoneButton();
});
byId('close-exercise').addEventListener('click', () => byId('exercise-dialog').close());
byId('exercise-dialog').addEventListener('close', () => {
  restoreAudioPanel();
  if (!state.activeExercise) return;
  const { exercise, source } = state.activeExercise;
  state.activeExercise = null;
  renderExerciseList();
  if (source?.isConnected) source.focus();
  else [...byId('exercise-list').children].find(row => row.dataset.exercise === exercise.key)?.focus();
});
document.addEventListener('keydown', event => {
  if (!state.book || state.activeExercise || event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
  if (event.target instanceof Element && event.target.closest('input, select, textarea, audio, button, [contenteditable]')) return;
  if (state.zoom > 100 && event.target === byId('page-scroll')) return;
  const step = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0;
  if (!step) return;
  event.preventDefault();
  selectPage(state.page + step);
});
window.addEventListener('pagehide', event => {
  if (event.persisted) return;
  if (state.pageURL) URL.revokeObjectURL(state.pageURL);
  if (state.audioURL) URL.revokeObjectURL(state.audioURL);
});
setZoom(100);
libraryStorage.watchLibraryAccess?.(resetLibraryAccess);
loadLibrary();
