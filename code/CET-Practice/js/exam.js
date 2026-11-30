/* 每套试卷、每个账号各自保留一份草稿。计时依据截止时间，刷新后照常继续。 */
(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const owner = CET.requireUser();
  if (!owner) return;

  const paper = CET.paper(new URLSearchParams(location.search).get('paper'));
  if (!paper) {
    byId('exam-missing').hidden = false;
    return;
  }

  const items = [];
  paper.sections.forEach(section => {
    section.questions.forEach(question => {
      const number = /^q(\d+)$/.exec(question.id);
      const label = number ? '第 ' + number[1] + ' 题' : section.name;
      const shortLabel = number ? number[1] : section.id === 'writing' ? '写' : '译';
      items.push({ section, question, label, shortLabel });
    });
  });

  let draft = CET.draft(owner.id, paper.id);
  if (!draft) {
    const startedAt = Date.now();
    draft = {
      id: CET.uid(), userId: owner.id, paperId: paper.id, answers: {}, index: 0,
      startedAt, deadline: startedAt + paper.duration * 60000
    };
    CET.saveDraft(owner.id, paper.id, draft);
  }
  let timer;
  let finished = false;
  const cardButtons = [];
  const audio = byId('question-audio');
  const dialog = byId('submit-dialog');

  function showRecord(record) {
    finished = true;
    clearInterval(timer);
    location.replace('result.html?id=' + encodeURIComponent(record.id));
  }

  function ownsExam() {
    const active = CET.user();
    if (active && active.id === owner.id) return true;
    finished = true;
    clearInterval(timer);
    byId('exam-workspace').hidden = true;
    location.replace(active ? 'papers.html' : 'login.html');
    return false;
  }

  // 同一份试卷在两个标签页中打开时，始终读取最新草稿再更新。
  function readActiveDraft() {
    if (finished || !ownsExam()) return null;
    const saved = CET.draft(owner.id, paper.id);
    if (saved && saved.id === draft.id) return saved;
    const record = CET.records(owner.id).find(item => item.id === draft.id);
    if (record) showRecord(record);
    else location.replace('papers.html');
    return null;
  }

  function finish(automatic) {
    const latest = readActiveDraft();
    if (!latest) return;
    const timedOut = automatic || Date.now() >= latest.deadline;
    const record = {
      id: latest.id, userId: owner.id, paperId: paper.id,
      answers: latest.answers, startedAt: latest.startedAt,
      finishedAt: timedOut ? latest.deadline : Date.now(),
      ...window.scorePaper(paper, latest.answers)
    };
    try {
      CET.saveRecord(record);
      CET.clearDraft(owner.id, paper.id);
      showRecord(record);
    } catch {
      if (dialog.open) dialog.close();
      byId('save-status').textContent = '成绩保存失败，请检查浏览器存储后重新交卷。';
    }
  }

  function tick() {
    if (finished || !ownsExam()) return;
    const seconds = Math.max(0, Math.ceil((draft.deadline - Date.now()) / 1000));
    const parts = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60];
    byId('exam-time').textContent = parts.map(n => String(n).padStart(2, '0')).join(':');
    byId('exam-time').parentElement.classList.toggle('urgent', seconds <= 300);
    if (seconds === 0) finish(true);
  }

  function answered(id) {
    return Boolean((draft.answers[id] || '').trim());
  }

  function answeredCount() {
    return items.filter(({ question }) => answered(question.id)).length;
  }

  function paintCard() {
    const count = answeredCount();
    byId('answer-count').textContent = '已答 ' + count + ' / ' + items.length;
    byId('exam-progress').value = count;
    cardButtons.forEach((button, i) => {
      const complete = answered(items[i].question.id);
      button.classList.toggle('answered', complete);
      button.setAttribute('aria-label', items[i].label + '，' + (complete ? '已答' : '未答'));
      if (i === draft.index) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
  }

  function writeAnswer(value) {
    const latest = readActiveDraft();
    if (!latest) return;
    if (Date.now() >= latest.deadline) return finish(true);
    latest.index = draft.index;
    latest.answers[items[draft.index].question.id] = value;
    try {
      CET.saveDraft(owner.id, paper.id, latest);
      draft = latest;
      byId('save-status').textContent = '进度已保存';
      paintCard();
    } catch {
      byId('save-status').textContent = '进度保存失败，请检查浏览器存储。';
    }
  }

  function buildCard() {
    paper.sections.forEach(section => {
      const group = document.createElement('section');
      group.className = 'exam-group';
      const heading = document.createElement('h3');
      heading.textContent = section.name;
      const numbers = document.createElement('div');
      numbers.className = 'exam-numbers';
      section.questions.forEach(() => {
        const index = cardButtons.length;
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'exam-number';
        button.textContent = items[index].shortLabel;
        button.addEventListener('click', () => navigate(index));
        numbers.append(button);
        cardButtons.push(button);
      });
      group.append(heading, numbers);
      byId('answer-card').append(group);
    });
    byId('exam-progress').max = items.length;
  }

  function renderAudio(section, question) {
    const listening = section.id === 'listening';
    byId('listening-player').hidden = !listening;
    byId('audio-label').textContent = paper.audioLabel || '课程示例合成朗读';
    if (listening && question.audio) {
      audio.hidden = false;
      if (audio.getAttribute('src') !== question.audio) {
        byId('audio-notice').hidden = true;
        audio.src = question.audio;
      }
      return;
    }
    if (audio.hasAttribute('src')) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
    audio.hidden = true;
    byId('audio-notice').hidden = !listening;
    byId('audio-notice').textContent = '本题暂未配备听力音频。';
  }

  function renderOptions(question, value) {
    const field = document.createElement('fieldset');
    field.className = 'exam-options';
    field.setAttribute('aria-labelledby', 'question-prompt');
    question.options.forEach((option, i) => {
      const letter = String.fromCharCode(65 + i);
      const label = document.createElement('label');
      label.className = 'exam-option-label';
      label.classList.toggle('is-chosen', value === letter);
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'answer';
      input.value = letter;
      input.checked = value === letter;
      input.addEventListener('change', () => {
        writeAnswer(letter);
        field.querySelectorAll('label').forEach(node => node.classList.toggle('is-chosen', node === label));
      });
      const prefix = document.createElement('strong');
      prefix.textContent = letter + '.';
      const text = document.createElement('span');
      text.textContent = option;
      text.lang = 'en';
      label.append(input, prefix, text);
      field.append(label);
    });
    byId('response-area').append(field);
  }

  function renderText(value) {
    const label = document.createElement('label');
    label.className = 'exam-writing-label';
    label.htmlFor = 'written-answer';
    label.textContent = '你的作答';
    const input = document.createElement('textarea');
    input.id = 'written-answer';
    input.className = 'exam-writing';
    input.placeholder = '在此输入英文作答…';
    input.value = value;
    input.lang = 'en';
    const count = document.createElement('span');
    count.className = 'exam-word-count';
    function updateCount() {
      count.textContent = '词数 ' + (input.value.trim() ? input.value.trim().split(/\s+/).length : 0);
    }
    input.addEventListener('input', () => {
      writeAnswer(input.value);
      updateCount();
    });
    updateCount();
    byId('response-area').append(label, input, count);
  }

  function renderQuestion() {
    const { section, question } = items[draft.index];
    const value = draft.answers[question.id] || '';
    byId('section-name').textContent = section.name;
    byId('question-position').textContent = items[draft.index].label + ' · ' + question.points + ' 分';
    byId('question-title').textContent = question.kind || section.name;
    byId('question-prompt').textContent = question.prompt;
    byId('reading-passage').hidden = !question.passage;
    byId('reading-passage').textContent = question.passage || '';
    renderAudio(section, question);
    byId('response-area').replaceChildren();
    if (question.options?.length) renderOptions(question, value);
    else renderText(value);
    byId('prev-question').disabled = draft.index === 0;
    byId('next-question').textContent = draft.index === items.length - 1 ? '提交试卷' : '下一题';
    paintCard();
  }

  function navigate(index) {
    const latest = readActiveDraft();
    if (!latest) return;
    if (Date.now() >= latest.deadline) return finish(true);
    latest.index = index;
    CET.saveDraft(owner.id, paper.id, latest);
    draft = latest;
    renderQuestion();
    byId('question-title').focus();
  }

  function confirmSubmission() {
    const latest = readActiveDraft();
    if (!latest) return;
    if (Date.now() >= latest.deadline) return finish(true);
    draft.answers = latest.answers;
    const remaining = items.length - answeredCount();
    byId('submit-summary').textContent = (remaining ? '还有 ' + remaining + ' 题未作答。' : '已完成全部题目。') + '交卷后将保存成绩，结束本次作答。';
    if (!dialog.open) dialog.showModal();
  }

  const previousResult = CET.records(owner.id).find(record => record.id === draft.id);
  if (previousResult) {
    CET.clearDraft(owner.id, paper.id);
    showRecord(previousResult);
    return;
  }
  byId('exam-title').textContent = paper.name;
  byId('paper-info').textContent = '课程示例试卷 · 共 ' + items.length + ' 题 · 考试时长 ' + paper.duration + ' 分钟';
  byId('exam-workspace').hidden = false;
  buildCard();
  renderQuestion();
  audio.addEventListener('error', () => {
    byId('audio-notice').textContent = '音频未能加载，请检查对应的本地音频文件。';
    byId('audio-notice').hidden = false;
  });
  byId('prev-question').addEventListener('click', () => navigate(draft.index - 1));
  byId('next-question').addEventListener('click', () => {
    if (draft.index === items.length - 1) confirmSubmission();
    else navigate(draft.index + 1);
  });
  byId('submit-paper').addEventListener('click', confirmSubmission);
  byId('cancel-submit').addEventListener('click', () => dialog.close());
  byId('confirm-submit').addEventListener('click', () => finish(false));
  window.addEventListener('storage', () => {
    const latest = readActiveDraft();
    if (!latest) return;
    const currentId = items[draft.index].question.id;
    const changed = latest.answers[currentId] !== draft.answers[currentId];
    draft.answers = latest.answers;
    if (changed) renderQuestion();
    else paintCard();
  });
  window.addEventListener('pageshow', event => {
    const latest = readActiveDraft();
    if (!latest) return;
    if (event.persisted) {
      draft = latest;
      renderQuestion();
    }
    tick();
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && readActiveDraft()) tick();
  });
  timer = setInterval(tick, 1000);
  tick();
})();
