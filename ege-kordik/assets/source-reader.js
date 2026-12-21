/* Original textbook pages and exercise targets. Answers remain in the course player. */
(function (root) {
  'use strict';
  function mount(host, config) {
    const { session, open, printPage = () => {} } = config;
    let records = config.records || {}, ready = !!config.ready, pageIndex = 0, zoom = 1, covered = false, presenting = false, destroyed = false;
    const pages = [], byImage = new Map();
    for (const block of session.blocks) for (const source of block.sourceView?.sources || []) {
      let page = byImage.get(source.image);
      if (!page) { page = { ...source, exerciseLabel: source.exerciseLabel || block.sourceView.label, exercises: [] }; byImage.set(source.image, page); pages.push(page); }
      if (!page.exercises.some(item => item.block.id === block.id)) page.exercises.push({ block, source });
    }
    for (const page of pages) {
      page.contextOnly = page.exercises.every(item => item.source.context);
      const primary = page.exercises.find(item => !item.source.context);
      if (primary) page.exerciseLabel = primary.source.exerciseLabel || primary.block.sourceView.label;
      page.relatedLabels = [...new Set(page.exercises.map(item => item.block.sourceView.label))].join(', ');
    }
    function node(tag, text, cls) { const el = document.createElement(tag); if (text != null) el.textContent = text; if (cls) el.className = cls; return el; }
    function button(text, action, cls) { const el = node('button', text, cls); el.type = 'button'; el.addEventListener('click', () => { if (!destroyed) action(); }); return el; }
    const reader = node('section', null, 'source-reader'), heading = node('div', null, 'source-reader-heading');
    heading.append(button('← Уроки и домашка', () => document.getElementById('sessionLibrary')?.scrollIntoView({ block: 'start' }), 'source-back-to-lessons'));
    heading.append(node('p', session.day + ' · ' + session.duration + ' минут', 'eyebrow'), node('h2', session.title), node('p', session.intro));
    reader.append(heading);
    if (session.quickAccess) {
      const links=node('div',null,'lesson-steps');
      links.setAttribute('role','group'); links.setAttribute('aria-label','Порядок работы');
      session.blocks.forEach((b,i)=>{
        const go=button('',()=>selectExercise(b),'step-go');
        go.dataset.sourceExercise=b.id;
        go.append(node('small',b.time+' мин'),node('span',b.shortTitle||b.title));
        links.append(go);
      });
      heading.append(links);
    }
    const toolbar = node('div', null, 'source-reader-toolbar'); toolbar.setAttribute('aria-label', 'Страницы и презентация');
    const pickerLabel = node('label', 'Страница или упражнение', 'source-page-label'), picker = node('select'); picker.setAttribute('aria-label', 'Страница или упражнение');
    pages.forEach((page, index) => { const option = node('option', (page.bookTitle || 'Пособие') + ' · с. ' + page.page + (page.contextOnly ? ' · материал к упр. ' + page.relatedLabels : page.isCrop ? ' · упр. ' + page.exerciseLabel : '')); option.value = String(index); picker.append(option); });
    picker.addEventListener('change', () => show(Number(picker.value))); pickerLabel.append(picker);
    const previous = button('←', () => show(pageIndex - 1)); previous.setAttribute('aria-label', 'Предыдущая страница');
    const next = button('→', () => show(pageIndex + 1)); next.setAttribute('aria-label', 'Следующая страница');
    const smaller = button('−', () => { zoom = Math.max(.6, zoom - .25); fit(); }); smaller.setAttribute('aria-label', 'Уменьшить страницу');
    const bigger = button('+', () => { zoom = Math.min(3, zoom + .25); fit(); }); bigger.setAttribute('aria-label', 'Увеличить страницу');
    const fitButton = button('Вся страница', () => { zoom = 1; fit(); });
    const curtainButton = button('Скрыть', () => { covered = !covered; curtain.hidden = !covered; curtainButton.textContent = covered ? 'Показать' : 'Скрыть'; curtainButton.setAttribute('aria-pressed', String(covered)); });
    curtainButton.setAttribute('aria-pressed', 'false');
    const present = button('Презентация', async () => {
      presenting = !presenting; presentationStyle();
      try { if (presenting) await document.documentElement.requestFullscreen(); else if (document.fullscreenElement) await document.exitFullscreen(); } catch { /* The CSS presentation remains available. */ }
    }); present.setAttribute('aria-pressed', 'false');
    const print = button('Распечатать страницу', () => printPage(pages[pageIndex]));
    toolbar.append(pickerLabel, previous, next, smaller, fitButton, bigger, curtainButton, present, print); reader.append(toolbar);
    const workspace = node('div', null, 'source-reader-workspace'), stage = node('div', null, 'source-page-stage');
    stage.tabIndex = 0; stage.setAttribute('aria-label', 'Оригинал из пособия. Нажми на упражнение, чтобы открыть его.');
    const paper = node('div', null, 'source-page-paper'), image = node('img'), hotspots = node('div', null, 'source-page-hotspots');
    image.decoding = 'async'; image.draggable = false; hotspots.setAttribute('aria-label', 'Упражнения на странице');
    const curtain = node('div', null, 'source-page-curtain'); curtain.hidden = true;
    curtain.append(button('Показать', () => { covered = false; curtain.hidden = true; curtainButton.textContent = 'Скрыть'; curtainButton.setAttribute('aria-pressed', 'false'); }));
    paper.append(image, hotspots, curtain); stage.append(paper);
    const error = node('p', 'Страница не загрузилась. Обнови страницу или открой PDF пособия.', 'source-page-error'); error.hidden = true; stage.append(error);
    image.addEventListener('load', () => { error.hidden = true; fit(); }); image.addEventListener('error', () => { error.hidden = false; });
    const aside = node('aside', null, 'source-page-exercises'), pageTitle = node('h3'), pageMeta = node('p', '', 'source-page-meta'), exerciseList = node('div', null, 'source-exercise-list'), audio = node('div', null, 'source-page-audio');
    const pageLinks = node('div', null, 'source-page-links');
    aside.append(pageTitle, pageMeta, node('p', 'Нажми на номер или область упражнения на странице.', 'source-reader-hint'), exerciseList, audio, pageLinks);
    workspace.append(stage, aside); reader.append(workspace);
    const extras = session.blocks.filter(block => !block.sourceView?.sources?.length);
    if (extras.length) {
      const section = node('details', null, 'source-reader-extras'); section.append(node('summary', 'Дополнительная практика с Асей'));
      extras.forEach(block => section.append(button(block.title, () => { if (ready) open(block.id); }, 'source-extra-button'))); reader.append(section);
    }
    host.replaceChildren(reader);
    function selectExercise(block) { if (ready) open(block.id); }
    function show(index) {
      if (destroyed || !pages[index]) return;
      audio.querySelectorAll('audio').forEach(player => player.pause());
      pageIndex = index; zoom = 1; covered = false; curtain.hidden = true; curtainButton.textContent = 'Скрыть'; curtainButton.setAttribute('aria-pressed', 'false');
      picker.value = String(index); previous.disabled = index === 0; next.disabled = index === pages.length - 1;
      const page = pages[index]; image.src = page.image; image.alt = (page.bookTitle || 'Пособие') + ', ' + (page.contextOnly ? 'материал к упражнениям ' + page.relatedLabels + ', фрагмент страницы ' : page.isCrop ? 'упражнение ' + page.exerciseLabel + ', фрагмент страницы ' : 'страница ') + page.page;
      print.textContent = page.isCrop ? 'Распечатать фрагмент' : 'Распечатать страницу';
      pageTitle.textContent = page.bookTitle || 'Страница пособия';
      pageMeta.textContent = (page.contextOnly ? 'Материал к упр. ' + page.relatedLabels + ' · с. ' : page.isCrop ? 'Фрагмент · упр. ' + page.exerciseLabel + ' · с. ' : 'Страница ') + page.page + (page.pdfPage ? ' · PDF ' + page.pdfPage : '');
      hotspots.replaceChildren(); exerciseList.replaceChildren();
      const boxes = [];
      for (const { block, source } of page.exercises) {
        const label = block.sourceView.label || block.title;
        if (!source.context && !boxes.some(box=>String(box)===String(source.box))) {
          const target = button(label, () => selectExercise(block), 'source-exercise-hotspot');
          target.dataset.sourceExercise = block.id; target.setAttribute('aria-label', 'Открыть упражнение ' + label); hotspots.append(target); boxes.push(source.box);
        }
        const entry = button('', () => selectExercise(block), 'source-exercise-entry'); entry.dataset.sourceExercise = block.id;
        entry.append(node('strong', (source.context ? 'К упражнению ' : 'Упражнение ') + label), node('span', block.title), node('small', (block.time ? block.time + ' · ' : '') + block.minutes + ' мин' + (block.optional ? ' · дополнительно' : '')), node('span', '', 'source-exercise-status'));
        exerciseList.append(entry);
      }
      root.ExerciseSource.regions(hotspots, boxes);
      audio.replaceChildren(); const tracks = new Set();
      for (const { block } of page.exercises) if (block.audio && !tracks.has(block.audio)) {
        tracks.add(block.audio); const label = node('label', block.audioLabel || 'Аудио к упражнению'), player = node('audio'); player.controls = true; player.preload = 'metadata'; player.src = block.audio; label.append(player); audio.append(label);
      }
      pageLinks.replaceChildren();
      if (page.pdf) { const link = node('a', page.isCrop ? 'Открыть фрагмент в PDF ↗' : 'Открыть страницу в PDF ↗'); const filePage = page.pdfFilePage || (page.isCrop ? 1 : page.pdfPage || page.page); link.href = page.pdf + (page.pdf.includes('#') ? '' : '#page=' + filePage); link.target = '_blank'; link.rel = 'noopener'; pageLinks.append(link); }
      stage.scrollTop = 0; stage.scrollLeft = 0; update(records, ready); fit();
    }
    function fit() {
      if (destroyed || !pages[pageIndex]) return;
      const [width, height] = pages[pageIndex].size || [image.naturalWidth || 595, image.naturalHeight || 842];
      const availableWidth = Math.max(200, stage.clientWidth - 32), availableHeight = Math.max(280, stage.clientHeight - 32);
      paper.style.width = Math.max(160, Math.min(availableWidth, availableHeight * width / height) * zoom) + 'px';
      paper.style.aspectRatio = width + '/' + height;
      fitButton.textContent = zoom === 1 ? (pages[pageIndex].isCrop ? 'Весь фрагмент' : 'Вся страница') : Math.round(zoom * 100) + '% · сбросить';
    }
    function update(nextRecords, nextReady) {
      records = nextRecords || {}; ready = !!nextReady;
      reader.querySelectorAll('[data-source-exercise]').forEach(button => {
        const record = records[button.dataset.sourceExercise], done = !!record?.done, started = record?.values?.some(value => String(value).trim());
        button.disabled = !ready; button.classList.toggle('done', done);
        const status = button.querySelector('.source-exercise-status'); if (status) status.textContent = done ? 'Сохранено' : started ? 'Продолжить' : 'Открыть';
      });
      reader.querySelectorAll('.source-extra-button').forEach(button => { button.disabled = !ready; });
    }
    function presentationStyle() {
      reader.classList.toggle('is-presenting', presenting); document.body.classList.toggle('ege-source-presenting', presenting);
      present.textContent = presenting ? 'Выйти из презентации' : 'Презентация'; present.setAttribute('aria-pressed', String(presenting)); requestAnimationFrame(fit);
    }
    function fullscreenChanged() { if (!document.fullscreenElement && presenting) { presenting = false; presentationStyle(); } }
    function escape(event) { if (event.key === 'Escape' && presenting && !document.fullscreenElement) { presenting = false; presentationStyle(); } }
    document.addEventListener('fullscreenchange', fullscreenChanged); document.addEventListener('keydown', escape);
    const observer = new ResizeObserver(fit); observer.observe(stage);
    show(0);
    return {
      sessionId: session.id, update,
      selectForBlock(id) { const index = pages.findIndex(page => page.exercises.some(item => item.block.id === id)); if (index >= 0 && index !== pageIndex) show(index);reader.querySelectorAll('.step-go').forEach(go=>go.setAttribute('aria-current',String(go.dataset.sourceExercise===id))); },
      pause() { audio.querySelectorAll('audio').forEach(player => player.pause()); },
      destroy() { destroyed = true; observer.disconnect(); audio.querySelectorAll('audio').forEach(player => player.pause()); document.removeEventListener('fullscreenchange', fullscreenChanged); document.removeEventListener('keydown', escape); document.body.classList.remove('ege-source-presenting'); reader.remove(); }
    };
  }
  root.EgeSourceReader = { mount };
})(window);
