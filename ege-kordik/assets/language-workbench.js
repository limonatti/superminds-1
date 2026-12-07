/* Public interaction controls. Keys and grading belong to the server. */
(function (root) {
  'use strict';

  let mountNumber = 0;
  const clone = value => JSON.parse(JSON.stringify(value));
  const record = value => Object.assign(Object.create(null), value && typeof value === 'object' && !Array.isArray(value) ? clone(value) : {});
  const sentence = tokens => tokens.join(' ').replace(/\s+([.,?!])/g, '$1').replace(/\s+/g, ' ').trim();
  const strings = value => Array.isArray(value) ? value.map(String) : [];

  function mount(host, config) {
    if (!host || typeof host.replaceChildren !== 'function') throw new TypeError('LanguageWorkbench needs a host element.');
    const { block = {}, readOnly = false, onChange = () => {} } = config || {};
    const interaction = block.interaction || {};
    const kind = interaction.kind || '';
    const fields = Array.isArray(block.fields) ? block.fields : [];
    const fieldMap = new Map(fields.map(field => [String(field.id), field]));
    const current = { answers: record(config?.state?.answers), workbench: record(config?.state?.workbench) };
    current.workbench.assembly = record(current.workbench.assembly);
    current.workbench.repairs = record(current.workbench.repairs);
    current.workbench.repairSelections = record(current.workbench.repairSelections);
    const view = { questionIndex: current.workbench.questionIndex, notesHidden: current.workbench.notesHidden };
    const element = document.createElement('div');
    element.className = 'language-workbench';
    element.dataset.kind = kind;
    const prefix = 'lw-' + (++mountNumber) + '-';
    let destroyed = false;
    let labelNumber = 0;
    let announcement = '';

    function node(tag, text, className) {
      const el = document.createElement(tag);
      if (text !== undefined && text !== null) el.textContent = String(text);
      if (className) el.className = className;
      return el;
    }
    function button(text, focusKey, action, options = {}) {
      const el = node('button', text, options.className || 'lw-button');
      el.type = 'button';
      el.disabled = (!!readOnly && !options.viewOnly) || !!options.disabled;
      if (focusKey) el.dataset.lwFocus = focusKey;
      if (options.label) el.setAttribute('aria-label', options.label);
      if (options.pressed !== undefined) el.setAttribute('aria-pressed', String(!!options.pressed));
      el.addEventListener('click', () => { if (!destroyed && (!readOnly || options.viewOnly) && !el.disabled) action(); });
      return el;
    }
    function help(text) { return node('p', text, 'lw-help'); }
    function feedback(field) {
      const el = node('div', '', 'field-result');
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      return el;
    }
    function fieldBox(field, className = 'lw-field') {
      const box = node('section', null, className);
      box.dataset.field = String(field.id);
      return box;
    }
    function emit() {
      if (!destroyed && !readOnly) onChange(clone({ answers: current.answers, workbench: current.workbench }));
    }
    function change(action, message, focusKey) {
      if (destroyed || readOnly) return;
      action();
      announcement = message || '';
      render(focusKey);
      emit();
    }
    function changeView(patch, message, focusKey) {
      if (destroyed) return;
      if (!readOnly) return change(() => Object.assign(current.workbench, patch), message, focusKey);
      Object.assign(view, patch);
      announcement = message || '';
      render(focusKey);
    }
    function answer(field) { return String(current.answers[String(field.id)] ?? ''); }
    function forgetAnswer(field) { delete current.answers[String(field.id)]; }
    function validSelection(key) {
      const id = String(current.workbench[key] ?? '');
      return fieldMap.has(id) ? id : '';
    }

    function renderSort() {
      const categories = Array.isArray(interaction.categories) ? interaction.categories : [];
      const categoryMap = new Map(categories.map(category => [String(category.value), category]));
      const selected = validSelection('sortSelected');
      element.append(help('Выбери фразу, затем нужную группу. На компьютере фразу можно перетащить.'));
      const selectedText = selected ? 'Выбрана фраза: ' + String(fieldMap.get(selected).label || '') : 'Сначала выбери фразу.';
      element.append(node('p', selectedText, 'lw-selection'));

      function move(id, value, focusKey) {
        if (!fieldMap.has(id) || !categoryMap.has(value)) return;
        change(() => {
          current.answers[id] = value;
          current.workbench.sortSelected = '';
        }, 'Фраза перемещена в группу «' + categoryMap.get(value).label + '».', focusKey || 'sort:card:' + id);
      }
      function phrase(field) {
        const id = String(field.id), value = answer(field);
        const box = fieldBox(field, 'lw-sort-card');
        const choose = button(field.label || 'Фраза', 'sort:card:' + id, () => change(() => {
          current.workbench.sortSelected = selected === id ? '' : id;
        }, selected === id ? 'Выбор фразы снят.' : 'Теперь выбери группу.', 'sort:card:' + id), { className: 'lw-phrase', pressed: selected === id });
        choose.draggable = !readOnly;
        if (!readOnly) {
          choose.addEventListener('dragstart', event => {
            if (destroyed || !event.dataTransfer) return;
            event.dataTransfer.effectAllowed = 'move';
            event.dataTransfer.setData('application/x-language-workbench-field', id);
            event.dataTransfer.setData('text/plain', id);
          });
        }
        box.append(choose);
        if (categoryMap.has(value)) box.append(button('Вернуть к фразам', 'sort:reset:' + id, () => change(() => {
          forgetAnswer(field); current.workbench.sortSelected = id;
        }, 'Фраза возвращена. Можно выбрать другую группу.', 'sort:card:' + id), { className: 'lw-text-button' }));
        box.append(feedback(field));
        return box;
      }
      const bank = node('section', null, 'lw-sort-bank');
      bank.append(node('h3', 'Фразы', 'lw-small-title'));
      const remaining = fields.filter(field => !categoryMap.has(answer(field)));
      if (!remaining.length) bank.append(help('Все фразы распределены. Можно переместить любую из них в другую группу.'));
      else {
        const list = node('div', null, 'lw-sort-phrases');
        remaining.forEach(field => list.append(phrase(field)));
        bank.append(list);
      }
      const board = node('div', null, 'lw-sort-board');
      board.append(bank);
      const columns = node('div', null, 'lw-sort-columns');
      categories.forEach(category => {
        const value = String(category.value), column = node('section', null, 'lw-category');
        column.dataset.category = value;
        column.append(node('h3', category.label || value, 'lw-small-title'));
        if (category.hint) column.append(help(category.hint));
        column.append(button('Поместить сюда', 'sort:category:' + value, () => move(selected, value), {
          disabled: !selected,
          label: 'Поместить выбранную фразу в группу «' + String(category.label || value) + '»'
        }));
        const assigned = fields.filter(field => answer(field) === value);
        const list = node('div', null, 'lw-category-list');
        if (!assigned.length) list.append(node('p', 'Пока нет фраз', 'lw-empty'));
        assigned.forEach(field => list.append(phrase(field)));
        column.append(list);
        if (!readOnly) {
          column.addEventListener('dragover', event => {
            if (destroyed || !event.dataTransfer?.types.includes('application/x-language-workbench-field')) return;
            event.preventDefault(); event.dataTransfer.dropEffect = 'move'; column.classList.add('is-drag-over');
          });
          column.addEventListener('dragleave', event => { if (!column.contains(event.relatedTarget)) column.classList.remove('is-drag-over'); });
          column.addEventListener('drop', event => {
            column.classList.remove('is-drag-over');
            const id = event.dataTransfer?.getData('application/x-language-workbench-field');
            if (!id || !fieldMap.has(id) || destroyed) return;
            event.preventDefault(); move(id, value);
          });
        }
        columns.append(column);
      });
      board.append(columns); element.append(board);
      if (selected && !readOnly) {
        const dock = node('section', null, 'lw-sort-dock');
        dock.setAttribute('aria-label', 'Куда поместить выбранную фразу');
        const caption = node('p', fieldMap.get(selected).label || 'Выбранная фраза', 'lw-sort-dock-caption');
        caption.title = String(fieldMap.get(selected).label || '');
        const actions = node('div', null, 'lw-sort-dock-actions');
        categories.forEach(category => actions.append(button(category.label || String(category.value), 'sort:dock:' + category.value, () => move(selected, String(category.value)), {
          label: 'Поместить выбранную фразу в группу «' + String(category.label || category.value) + '»'
        })));
        dock.append(caption, actions); element.append(dock);
      }
    }

    function assembly(field) {
      const tokens = strings(field.tokens), saved = current.workbench.assembly[String(field.id)];
      const seen = new Set();
      const indexes = (Array.isArray(saved) ? saved : []).filter(index => {
        if (!Number.isInteger(index) || index < 0 || index >= tokens.length || seen.has(index)) return false;
        seen.add(index); return true;
      });
      return { tokens, indexes };
    }
    function renderAssemble() {
      element.append(help('Нажимай на слова, чтобы собрать фразу. Нажми на слово в своей фразе, чтобы вернуть его в банк.'));
      fields.forEach(field => {
        const id = String(field.id), { tokens, indexes } = assembly(field);
        const box = fieldBox(field);
        box.append(node('h3', field.label || 'Собери фразу', 'lw-field-title'));
        const built = node('div', null, 'lw-built-sentence');
        built.setAttribute('role', 'group'); built.setAttribute('aria-label', 'Твоя фраза');
        if (!indexes.length) built.append(node('p', 'Твоя фраза появится здесь', 'lw-empty'));
        indexes.forEach((tokenIndex, position) => built.append(button(tokens[tokenIndex], 'assemble:placed:' + id + ':' + tokenIndex, () => change(() => {
          const next = indexes.filter(index => index !== tokenIndex);
          current.workbench.assembly[id] = next;
          current.answers[id] = sentence(next.map(index => tokens[index]));
        }, 'Слово возвращено в банк.', 'assemble:bank:' + id + ':' + tokenIndex), {
          className: 'lw-token is-placed', label: 'Убрать слово «' + tokens[tokenIndex] + '», позиция ' + (position + 1)
        })));
        box.append(built);
        const bank = node('div', null, 'lw-token-bank');
        bank.setAttribute('role', 'group'); bank.setAttribute('aria-label', 'Банк слов');
        tokens.forEach((token, index) => bank.append(button(token, 'assemble:bank:' + id + ':' + index, () => change(() => {
          const next = indexes.concat(index);
          current.workbench.assembly[id] = next;
          current.answers[id] = sentence(next.map(i => tokens[i]));
        }, 'Слово добавлено в твою фразу.', 'assemble:placed:' + id + ':' + index), {
          className: 'lw-token', disabled: indexes.includes(index), label: 'Добавить слово «' + token + '»'
        })));
        box.append(bank, button('Очистить фразу', 'assemble:reset:' + id, () => change(() => {
          current.workbench.assembly[id] = []; current.answers[id] = '';
        }, 'Фраза очищена.', 'assemble:bank:' + id + ':0'), { className: 'lw-text-button', disabled: !indexes.length }), feedback(field));
        element.append(box);
      });
    }

    function renderMatch() {
      const choices = strings(interaction.choices), selected = validSelection('matchSelected');
      element.append(help('Выбери строку, затем слово или выражение из банка. Одно выражение можно использовать несколько раз.'));
      const rows = node('div', null, 'lw-match-rows');
      fields.forEach(field => {
        const id = String(field.id), value = answer(field), box = fieldBox(field, 'lw-match-field');
        const choose = button('', 'match:row:' + id, () => change(() => {
          current.workbench.matchSelected = id;
        }, 'Теперь выбери выражение из банка.', 'match:row:' + id), { className: 'lw-match-row', pressed: selected === id });
        choose.append(node('span', field.label || 'Строка', 'lw-match-prompt'), node('span', value || 'Выбрать выражение', value ? 'lw-answer-chip' : 'lw-answer-chip is-empty'));
        box.append(choose);
        if (value) box.append(button('Убрать выбор', 'match:reset:' + id, () => change(() => {
          forgetAnswer(field); current.workbench.matchSelected = id;
        }, 'Выбор убран.', 'match:row:' + id), { className: 'lw-text-button' }));
        box.append(feedback(field)); rows.append(box);
      });
      element.append(rows);
      const bank = node('section', null, 'lw-choice-bank');
      bank.append(node('h3', 'Банк выражений', 'lw-small-title'), help(selected ? 'Выбрано: ' + String(fieldMap.get(selected).label || '') : 'Сначала нажми на нужную строку.'));
      const options = node('div', null, 'lw-options');
      choices.forEach((choice, index) => options.append(button(choice, 'match:choice:' + index, () => change(() => {
        current.answers[selected] = choice;
      }, 'Выражение добавлено в выбранную строку.', 'match:row:' + selected), { className: 'lw-token', disabled: !selected })));
      bank.append(options); element.append(bank);
    }

    function repairedTokens(field) {
      const original = strings(field.original), saved = current.workbench.repairs[String(field.id)];
      return Array.isArray(saved) && saved.length === original.length && saved.every(token => typeof token === 'string') ? saved.slice() : original;
    }
    function renderRepair() {
      element.append(help('Найди место, которое нужно исправить. Нажми на него, затем выбери замену.'));
      fields.forEach(field => {
        const id = String(field.id), tokens = repairedTokens(field), original = strings(field.original);
        const storedSelection = current.workbench.repairSelections[id];
        const selected = Number.isInteger(storedSelection) && storedSelection >= 0 && storedSelection < tokens.length ? storedSelection : -1;
        const box = fieldBox(field);
        box.append(node('h3', field.label || 'Исправь фразу', 'lw-field-title'));
        const phrase = node('div', null, 'lw-repair-sentence');
        phrase.setAttribute('role', 'group'); phrase.setAttribute('aria-label', 'Выбери место для исправления');
        tokens.forEach((token, index) => phrase.append(button(token, 'repair:token:' + id + ':' + index, () => change(() => {
          current.workbench.repairSelections[id] = index;
        }, 'Выбрано «' + token + '». Теперь выбери замену.', 'repair:token:' + id + ':' + index), {
          className: 'lw-token' + (token !== original[index] ? ' is-edited' : ''), pressed: selected === index,
          label: 'Выбрать «' + token + '», позиция ' + (index + 1)
        })));
        box.append(phrase, help(selected < 0 ? 'Сначала выбери место в предложении.' : 'Замена для «' + tokens[selected] + '»:'));
        const replacements = node('div', null, 'lw-token-bank');
        strings(field.replacements).forEach((replacement, index) => replacements.append(button(replacement, 'repair:replacement:' + id + ':' + index, () => change(() => {
          const next = tokens.slice(); next[selected] = replacement;
          current.workbench.repairs[id] = next; current.answers[id] = sentence(next);
        }, 'Фраза изменена. Реши, нужно ли исправить ещё что-нибудь.', 'repair:token:' + id + ':' + selected), {
          className: 'lw-token', disabled: selected < 0, label: 'Заменить выбранное место на «' + replacement + '»'
        })));
        box.append(replacements, button('Вернуть исходную фразу', 'repair:reset:' + id, () => change(() => {
          current.workbench.repairs[id] = original.slice(); current.answers[id] = sentence(original);
          delete current.workbench.repairSelections[id];
        }, 'Восстановлена исходная фраза.', 'repair:token:' + id + ':0'), { className: 'lw-text-button' }), feedback(field));
        element.append(box);
      });
    }

    function choiceField(field) {
      const id = String(field.id), box = fieldBox(field, 'lw-evidence-field');
      const labelId = prefix + 'label-' + (++labelNumber);
      const label = node('h4', field.label || 'Выбери вариант', 'lw-field-title'); label.id = labelId;
      box.append(label);
      const options = node('div', null, 'lw-options'); options.setAttribute('role', 'group'); options.setAttribute('aria-labelledby', labelId);
      strings(field.options).forEach((option, index) => options.append(button(option, 'evidence:' + id + ':' + index, () => change(() => {
        current.answers[id] = option;
      }, 'Вариант выбран.', 'evidence:' + id + ':' + index), { className: 'lw-option', pressed: answer(field) === option })));
      box.append(options, feedback(field));
      return box;
    }
    function renderEvidence() {
      element.append(help('Сначала выбери ответ, затем фразу из записи, которая его подтверждает.'));
      const used = new Set();
      const pairs = Array.isArray(interaction.pairs) ? interaction.pairs : [];
      pairs.forEach((pair, index) => {
        const card = node('section', null, 'lw-evidence-card');
        card.append(node('h3', pair.title || 'Вопрос ' + (index + 1), 'lw-small-title'));
        for (const id of [pair.choice, pair.evidence]) {
          const field = fieldMap.get(String(id));
          if (field && !used.has(String(id))) { card.append(choiceField(field)); used.add(String(id)); }
        }
        element.append(card);
      });
      fields.filter(field => !used.has(String(field.id))).forEach(field => element.append(choiceField(field)));
    }

    function renderSpeaking() {
      const questions = strings(interaction.questions?.length ? interaction.questions : block.prompts);
      const presentation = readOnly ? view : current.workbench;
      const savedIndex = presentation.questionIndex;
      const index = Number.isInteger(savedIndex) && questions.length ? ((savedIndex % questions.length) + questions.length) % questions.length : 0;
      const hidden = presentation.notesHidden === true;
      element.append(help('Запиши только опорные слова. Затем спрячь опоры и ответь вслух. Устный ответ разбираете с Асей.'));
      const question = node('section', null, 'lw-speaking-question');
      question.append(node('p', questions.length ? 'Вопрос ' + (index + 1) + ' из ' + questions.length : 'Устная практика', 'lw-question-number'));
      const prompt = node('h3', questions[index] || 'Ответь вслух по заданию выше.', 'lw-speaking-prompt'); prompt.lang = 'en';
      question.append(prompt, button('Другой вопрос', 'speaking:next', () => changeView({
        questionIndex: (index + 1) % questions.length
      }, 'Открыт следующий вопрос.', 'speaking:next'), { disabled: questions.length < 2, viewOnly: true }));
      element.append(question);
      const tools = node('div', null, 'lw-speaking-tools');
      const toggle = button(hidden ? 'Показать опоры' : 'Скрыть опоры', 'speaking:toggle', () => changeView({
        notesHidden: !hidden
      }, hidden ? 'Опоры снова видны.' : 'Опоры скрыты. Ответь своими словами.', 'speaking:toggle'), { viewOnly: true });
      toggle.setAttribute('aria-expanded', String(!hidden)); toggle.setAttribute('aria-controls', prefix + 'notes');
      tools.append(toggle); element.append(tools);
      const notes = node('div', null, 'lw-speaking-notes'); notes.id = prefix + 'notes'; notes.hidden = hidden;
      fields.forEach(field => {
        const id = String(field.id), box = fieldBox(field, 'lw-note-field'), inputId = prefix + 'note-' + (++labelNumber);
        const label = node('label', field.label || 'Опорные слова', 'lw-note-label'); label.htmlFor = inputId;
        const input = node(kind === 'roleplay' ? 'textarea' : 'input', null, 'lw-note-input');
        if (kind === 'roleplay') input.rows = 2; else input.type = 'text';
        input.id = inputId; input.value = answer(field); input.readOnly = !!readOnly;
        input.dataset.lwFocus = 'speaking:note:' + id;
        input.autocomplete = 'off'; input.spellcheck = false;
        input.addEventListener('input', () => {
          if (destroyed || readOnly) return;
          current.answers[id] = input.value; emit();
        });
        box.append(label, input, feedback(field)); notes.append(box);
      });
      element.append(notes);
      if (hidden) element.append(node('p', 'Опоры сохранены и скрыты. Их можно открыть снова.', 'lw-notes-hidden'));
    }

    function render(focusKey) {
      if (destroyed) return;
      labelNumber = 0;
      element.replaceChildren();
      switch (kind) {
        case 'sort': renderSort(); break;
        case 'assemble': renderAssemble(); break;
        case 'match': renderMatch(); break;
        case 'repair': renderRepair(); break;
        case 'evidence': renderEvidence(); break;
        case 'recall': case 'roleplay': renderSpeaking(); break;
        default: element.append(help('Этот формат задания пока не поддерживается.'));
      }
      const status = node('p', announcement, 'lw-announcement');
      status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite');
      element.append(status);
      if (focusKey) {
        const target = [...element.querySelectorAll('[data-lw-focus]')].find(el => el.dataset.lwFocus === focusKey);
        if (target && !target.disabled) target.focus({ preventScroll: true });
      }
    }

    host.replaceChildren(element);
    render();
    return { destroy() { if (destroyed) return; destroyed = true; element.remove(); } };
  }

  root.LanguageWorkbench = { mount };
})(typeof window === 'undefined' ? globalThis : window);
