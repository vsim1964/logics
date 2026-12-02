'use strict';

const l19Number = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 });

function l19Setup(widget) {
  const kind = widget.dataset.demo;
  const panel = widget.querySelector('.l19-controls');
  const originalDiagrams = [...widget.querySelectorAll(':scope > svg')];
  let graphics = [];

  function mount(markup, render, click) {
    panel.innerHTML = markup;
    panel.addEventListener('input', render);
    panel.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-action]');
      if (button) {
        click(button.dataset.action);
        render();
      }
    });
    render();
  }

  const find = (selector) => panel.querySelector(selector);
  const number = (id) => Number(find('#l19-' + id).value);
  const status = (content) => { find('.l19-status').innerHTML = content; };
  const output = '<div class="l19-status" aria-live="polite"></div>';
  const button = (action, label) => `<button type="button" data-action="${action}">${label}</button>`;
  const row = (...buttons) => `<div class="l19-buttons">${buttons.map(([action, label]) => button(action, label)).join('')}</div>`;
  const range = (id, label, min, max, value) => `<label for="l19-${id}">${label} <output></output></label><input id="l19-${id}" type="range" min="${min}" max="${max}" value="${value}">`;
  const check = (id, label, checked) => `<label><input id="l19-${id}" type="checkbox" ${checked ? 'checked' : ''}> ${label}</label>`;
  const radios = (name, labels, selected = 0) => `<fieldset>${labels.map((label, i) => `<label><input type="radio" name="l19-${name}" value="${i}" ${selected === i ? 'checked' : ''}> ${label}</label>`).join('')}</fieldset>`;
  const selection = (name) => Number(find(`[name="l19-${name}"]:checked`).value);
  const list = (items) => `<ol>${items.map((item) => `<li>${item}</li>`).join('')}</ol>`;

  function diagram(slot, contents) {
    const holder = graphics[slot] || document.createElement('div');
    if (!graphics[slot]) {
      const original = originalDiagrams[slot];
      if (original) original.replaceWith(holder);
      else widget.append(holder);
      graphics[slot] = holder;
    }
    holder.innerHTML = contents;
  }

  function valuesSvg(values, label, colors = () => '#d7e5f2') {
    const width = 420;
    const columns = Math.min(8, values.length);
    const cell = width / columns;
    const height = Math.ceil(values.length / columns) * 38;
    return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${label}">${values.map((value, i) => {
      const x = (i % columns) * cell;
      const y = Math.floor(i / columns) * 38;
      return `<rect x="${x + 2}" y="${y + 2}" rx="5" width="${cell - 4}" height="32" fill="${colors(i)}"/><text x="${x + cell / 2}" y="${y + 22}" text-anchor="middle" font-size="11">${value}</text>`;
    }).join('')}</svg>`;
  }

  if (kind === 'levels') {
    const levels = JSON.parse(widget.querySelector('script').textContent);
    mount(radios('levels', ['Общий', 'Подробный', 'Операционный'], 1) + output, () => {
      const steps = levels[selection('levels')];
      status(list(steps) + `<p>Количество описанных операций: ${steps.length}</p>`);
    });
  }

  if (kind === 'logic') {
    mount('<p><strong>Условные правила отбора документов</strong></p>'
      + check('a', 'A — соответствие историческому периоду', true)
      + check('b', 'B — соответствие тематике', true)
      + check('c', 'C — подтверждённое происхождение', false)
      + '<p>Правило принятия решения</p>'
      + radios('rule', ['A ∧ B ∧ C — все три условия', 'A ∨ B ∨ C — хотя бы одно условие', 'A ∧ (B ∨ C) — комбинированное правило'])
      + output, () => {
      const [a, b, c] = ['a', 'b', 'c'].map((id) => find('#l19-' + id).checked);
      const rule = selection('rule');
      const result = [a && b && c, a || b || c, a && (b || c)][rule];
      status(`<p><strong>Условие ${result ? 'истинно' : 'ложно'}</strong> · ${result ? 'Документ принят' : 'Документ не принят'}</p><p>Алгоритм выполнил предусмотренное логическим правилом действие.</p>`);
      if (rule || !a || !b || c) {
        diagram(0, valuesSvg(['A = ' + Number(a), 'B = ' + Number(b), 'C = ' + Number(c), Number(result)], 'Проверка логического правила', (i) => i === 3 ? '#b9dfc5' : '#d7e5f2'));
      } else if (graphics[0]) {
        graphics[0].replaceWith(originalDiagrams[0]);
        graphics = [];
      }
    });
  }

  if (kind === 'maximum') {
    let values = [7, 3, 12, 5, 19, 8, 14];
    let step = 0;
    let error = '';
    mount('<label for="l19-sequence">Исходная последовательность чисел</label><input id="l19-sequence" type="text" value="7, 3, 12, 5, 19, 8, 14">'
      + row(['load', 'Загрузить последовательность']) + output
      + row(['back', 'Назад'], ['next', 'Следующий шаг'], ['reset', 'Сначала'], ['finish', 'Выполнить полностью']), () => {
      const maximum = step ? Math.max(...values.slice(0, step)) : '—';
      status(`<p>Проверено чисел: ${step} / ${values.length}. Переменная max: ${maximum}.</p><p>${error || (step ? (step === values.length ? 'Проверка завершена.' : 'Последнее проверенное число: ' + values[step - 1] + '.') : 'Алгоритм ещё не начал проверку.')}</p><p class="l19-caption">Текущий максимум · Следующее число</p>`);
      const maximumIndex = values.slice(0, step).indexOf(maximum);
      diagram(0, valuesSvg(values, 'Поиск максимума', (i) => i === maximumIndex ? '#b9dfc5' : i === step ? '#f9d9a6' : '#d7e5f2'));
      find('[data-action="back"]').disabled = !step;
      find('[data-action="next"]').disabled = step === values.length;
    }, (action) => {
      error = '';
      if (action === 'load') {
        const parts = find('#l19-sequence').value.trim().split(/[,;\s]+/);
        const parsed = parts.map(Number);
        if (parts[0] && parsed.length <= 48 && parsed.every(Number.isFinite)) {
          values = parsed;
          step = 0;
        } else {
          error = 'Введите от 1 до 48 чисел через запятую, точку с запятой или пробел.';
        }
      }
      if (action === 'next') step++;
      if (action === 'back') step--;
      if (action === 'reset') step = 0;
      if (action === 'finish') step = values.length;
    });
    find('#l19-sequence').addEventListener('keydown', (event) => {
      if (event.key === 'Enter') find('[data-action="load"]').click();
    });
  }

  if (kind === 'search') {
    const values = Array.from({ length: 31 }, (_, i) => 2 * (i + 1));
    let target = 54;
    let step = 0;

    function comparisons(binary) {
      const trace = [];
      let left = 0;
      let right = values.length - 1;
      while (left <= right) {
        const i = binary ? Math.floor((left + right) / 2) : left;
        trace.push(i);
        if (values[i] === target) break;
        if (binary && values[i] > target) right = i - 1;
        else left = i + 1;
      }
      return trace;
    }

    mount(range('target', 'Искомое число', 1, 63, 54)
      + '<p>Последовательность содержит чётные числа от 2 до 62. Нечётные числа в ней отсутствуют.</p>'
      + output + row(['next', 'Выполнить следующее сравнение'], ['reset', 'Сначала'], ['finish', 'Завершить поиск']), () => {
      if (target !== number('target')) {
        target = number('target');
        step = 0;
      }
      find('output').value = target;
      const traces = [comparisons(false), comparisons(true)];
      status(traces.map((trace, i) => {
        const count = Math.min(step, trace.length);
        const current = trace[count - 1];
        const state = count < trace.length ? 'Поиск не завершён' : values[current] === target ? 'Число найдено' : 'Число отсутствует';
        const visited = new Set(trace.slice(0, count));
        const title = i ? 'Двоичный поиск' : 'Линейный поиск';
        const graphic = valuesSvg(values, title, (index) => index === current ? '#f9d9a6' : visited.has(index) ? '#b9dfc5' : '#d7e5f2');
        return `<h4>${title}</h4>${graphic}<p>${state} · Сравнения: ${count}</p>`;
      }).join(''));
      originalDiagrams.forEach((image) => image.remove());
      find('[data-action="next"]').disabled = step >= Math.max(...traces.map((trace) => trace.length));
    }, (action) => {
      if (action === 'next') step++;
      if (action === 'reset') step = 0;
      if (action === 'finish') step = values.length;
    });
  }

  if (kind === 'growth') {
    const names = ['Постоянная', 'Логарифмическая', 'Линейная', 'Линейно-логарифмическая', 'Квадратичная', 'Экспоненциальная'];
    const formulas = ['1', 'log₂ n', 'n', 'n log₂ n', 'n²', '2ⁿ'];
    mount(range('count', 'Количество элементов', 2, 40, 16) + output, () => {
      const n = number('count');
      find('output').value = n;
      const values = [1, Math.log2(n), n, n * Math.log2(n), n ** 2, 2 ** n];
      const bars = values.map((value, i) => `<div class="l19-growth"><span>${names[i]} · ${formulas[i]}</span><strong>${l19Number.format(value)}</strong><div aria-hidden="true"><span style="width:${100 * Math.log2(value + 1) / Math.log2(values[5] + 1)}%"></span></div></div>`).join('');
      status('<p><strong>Условные функции роста вычислительных затрат</strong></p>' + bars + '<p class="l19-caption">Длины полос представлены в логарифмическом масштабе. Числа справа показывают значения условных функций, а не измеренное время работы конкретных программ.</p>');
    });
  }

  if (kind === 'factorial') {
    mount(range('factorial', 'Вычислить факториал', 0, 8, 5) + output, () => {
      const n = number('factorial');
      find('output').value = n + '!';
      const results = [1];
      for (let i = 1; i <= n; i++) results.push(i * results[i - 1]);
      const rows = results.map((value, i) => `<tr><td>${i ? `${i}! = ${i} ⋅ ${i - 1}!` : '0! = 1'}</td><td>${i}! = ${value}</td></tr>`).reverse().join('');
      status(`<table><thead><tr><th>Разложение задачи</th><th>Полученные значения</th></tr></thead><tbody>${rows}</tbody></table><p>Результат вычисления: <strong>${n}! = ${results[n]}</strong></p>`);
    });
  }

  if (kind === 'test') {
    const cases = [[7, 3, 12, 5], [-8, -3, -12, -5], [0, -4, -2], [-9, 5, -2], [4], [-6]];
    let selected = 0;
    mount(radios('version', ['Исходный алгоритм', 'Исправленный']) + '<p>Набор исходных данных</p>'
      + row(...cases.map((_, i) => [String(i), 'Тест ' + (i + 1)])) + output, () => {
      const fixed = selection('version');
      const actual = (values) => Math.max(fixed ? values[0] : 0, ...values);
      const current = cases[selected];
      const expected = Math.max(...current);
      status(`<p>Начальное значение переменной: максимум = ${fixed ? 'первое число' : '0'}</p><p>Последовательность: <strong>${current.join(' · ')}</strong></p><p>Результат алгоритма: ${actual(current)}. Правильный результат: ${expected}.</p><p><strong>${actual(current) === expected ? 'Тест пройден' : 'Тест не пройден'}</strong></p><p>Результаты всех тестов</p>` + list(cases.map((values) => `${values.join(', ')} · ${actual(values) === Math.max(...values) ? 'пройден' : 'не пройден'}`)));
      panel.querySelectorAll('[data-action]').forEach((item) => item.setAttribute('aria-pressed', String(Number(item.dataset.action) === selected)));
    }, (action) => { selected = Number(action); });
  }

  if (kind === 'sort') {
    const initialValues = [8, 3, 6, 1, 7, 2, 5, 4];
    let values = initialValues;
    let step = 0;

    function sortTrace(input) {
      const sorted = [...input];
      const trace = [{ values: [...sorted], pass: 0, comparisons: 0, swaps: 0, index: -1, end: sorted.length, message: 'Исходная последовательность' }];
      let comparisons = 0;
      let swaps = 0;
      for (let end = sorted.length - 1; end > 0; end--) {
        const pass = sorted.length - end;
        for (let index = 0; index < end; index++) {
          const left = sorted[index];
          const right = sorted[index + 1];
          comparisons++;
          trace.push({ values: [...sorted], pass, comparisons, swaps, index, end, message: `Сравниваем ${left} и ${right}.` });
          if (left > right) {
            [sorted[index], sorted[index + 1]] = [right, left];
            swaps++;
            trace.push({ values: [...sorted], pass, comparisons, swaps, index, end, message: `Меняем местами ${left} и ${right}.` });
          }
        }
      }
      trace.push({ values: sorted, pass: sorted.length - 1, comparisons, swaps, index: -1, end: -1, message: 'Сортировка завершена.' });
      return trace;
    }

    let trace = sortTrace(values);
    mount('<p class="l19-caption"><span class="l19-key">Не упорядочены</span><span class="l19-key">Текущая пара</span><span class="l19-key">На своих местах</span></p>'
      + output + range('sort-step', 'Шаг сортировки', 0, trace.length - 1, 0)
      + row(['back', 'Назад'], ['next', 'Следующий шаг'], ['reset', 'Сначала'], ['finish', 'Завершить'], ['shuffle', 'Перемешать элементы']), () => {
      const state = trace[step];
      status(`<p>Проход: ${state.pass} · Сравнения: ${state.comparisons} · Обмены: ${state.swaps}</p><p>${state.message}</p>`);
      find('output').value = step;
      find('#l19-sort-step').max = trace.length - 1;
      find('#l19-sort-step').value = step;
      if (step || graphics[0] || values !== initialValues) {
        diagram(0, valuesSvg(state.values, 'Состояние массива при сортировке', (i) => i > state.end ? '#b9dfc5' : state.index >= 0 && (i === state.index || i === state.index + 1) ? '#f9d9a6' : '#d7e5f2'));
      }
      find('[data-action="back"]').disabled = step === 0;
      find('[data-action="next"]').disabled = step === trace.length - 1;
    }, (action) => {
      if (action === 'back') step--;
      if (action === 'next') step++;
      if (action === 'reset') step = 0;
      if (action === 'finish') step = trace.length - 1;
      if (action === 'shuffle') {
        values = [...values];
        for (let i = values.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [values[i], values[j]] = [values[j], values[i]];
        }
        trace = sortTrace(values);
        step = 0;
      }
    });
    find('#l19-sort-step').addEventListener('input', (event) => { step = Number(event.target.value); });
  }

  if (kind === 'decision') {
    const ranges = [
      ['cost', 'Стоимость проекта', 10, 150, 70],
      ['budget', 'Доступный бюджет', 20, 150, 100],
      ['quality', 'Оценка качества', 0, 100, 75],
      ['threshold', 'Минимально допустимое качество', 0, 100, 60],
    ];
    mount(check('docs', 'Обязательные документы представлены', true)
      + ranges.map((args) => `<div class="l19-range">${range(...args)}</div>`).join('') + output, () => {
      const [cost, budget, quality, threshold] = ranges.map(([id]) => number(id));
      const tests = [find('#l19-docs').checked, cost <= budget, quality >= threshold];
      const firstFailure = tests.indexOf(false);
      const decision = ['Дополнительное рассмотрение', 'Отклонить', 'Отклонить'][firstFailure] || 'Принять';
      const reason = ['Обязательные документы отсутствуют.', 'Стоимость проекта превышает установленный бюджет.', 'Оценка качества ниже минимально допустимой.'][firstFailure] || 'Все предусмотренные требования выполнены.';
      panel.querySelectorAll('output').forEach((element, i) => {
        element.value = [cost + ' ед.', budget + ' ед.', quality + ' / 100', threshold][i];
      });
      const svg = originalDiagrams[0];
      const labels = [...svg.querySelectorAll('text')].filter((element) => element.getAttribute('font-size') === '11');
      const rects = [...svg.querySelectorAll('rect')];
      const paths = [...svg.querySelectorAll('path')];
      labels.forEach((element, i) => {
        const active = firstFailure < 0 || i <= firstFailure;
        element.textContent = active ? (tests[i] ? 'Да' : 'Нет') : '—';
        element.setAttribute('fill', !active ? '#888' : tests[i] ? '#668b66' : '#a24c35');
        const branch = active && !tests[i];
        paths[2 * i].setAttribute('opacity', active && tests[i] ? '1' : '.2');
        paths[2 * i + 1].setAttribute('opacity', branch ? '1' : '.2');
        rects[2 * i + 1].setAttribute('stroke-opacity', branch ? '1' : '.2');
        rects[2 * i + 1].setAttribute('fill-opacity', branch ? '.2' : '.035');
      });
      rects[6].setAttribute('opacity', firstFailure < 0 ? '1' : '.25');
      svg.querySelector('text:last-child').setAttribute('opacity', firstFailure < 0 ? '1' : '.35');
      status(`<p>Результат выполнения алгоритма: <strong>${decision}</strong></p><p>${reason}</p>`);
    });
  }

  if (kind === 'quiz') {
    const questions = JSON.parse(widget.querySelector('script').textContent);
    const answers = new Map();
    let index = 0;
    const score = document.createElement('p');
    score.setAttribute('aria-live', 'polite');
    const question = document.createElement('fieldset');
    const feedback = document.createElement('p');
    feedback.setAttribute('aria-live', 'polite');
    panel.append(score, question, feedback);
    panel.insertAdjacentHTML('beforeend', row(['back', 'Назад'], ['next', 'Далее']));

    function renderQuestion() {
      const [prompt, options] = questions[index];
      question.innerHTML = `<legend>${prompt}</legend>${options.map((option, i) => `<label><input type="radio" name="l19-quiz-answer" value="${i}" ${answers.get(index) === i ? 'checked' : ''}> ${option}</label>`).join('')}`;
      renderFeedback();
    }

    function renderFeedback() {
      const answer = answers.get(index);
      const [, , correct, explanation] = questions[index];
      const total = [...answers].filter(([i, choice]) => choice === questions[i][2]).length;
      score.textContent = `Задание ${index + 1} из ${questions.length} · Верно: ${total} из ${answers.size}`;
      feedback.textContent = answer === undefined ? '' : `${answer === correct ? 'Правильно' : 'Ответ требует исправления'}. ${explanation}`;
      find('[data-action="back"]').disabled = index === 0;
      const next = find('[data-action="next"]');
      next.disabled = answer === undefined;
      next.textContent = index === questions.length - 1 ? 'Пройти заново' : 'Далее';
    }

    question.addEventListener('change', (event) => {
      answers.set(index, Number(event.target.value));
      renderFeedback();
    });
    find('[data-action="back"]').addEventListener('click', () => {
      index--;
      renderQuestion();
      question.querySelector('input').focus();
    });
    find('[data-action="next"]').addEventListener('click', () => {
      index++;
      if (index === questions.length) {
        index = 0;
        answers.clear();
      }
      renderQuestion();
      question.querySelector('input').focus();
    });
    renderQuestion();
  }
}

document.querySelectorAll('.lesson19 [data-demo]').forEach(l19Setup);
