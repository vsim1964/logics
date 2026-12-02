'use strict';

const fmt = (value, digits = 2) => Number(value).toLocaleString('ru-RU', { maximumFractionDigits: digits });
const escapeHTML = value => String(value).replace(/[&<>"']/g, ch => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[ch]);
const slider = (name, label, min, max, step, value, unit = '') =>
  `<label class="decision-control">${label}<span><span data-value="${name}"></span>${unit}</span><input name="${name}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;
const table = (head, rows) =>
  `<div class="table-scroll"><table><thead><tr>${head.map(cell => `<th scope="col">${cell}</th>`).join('')}</tr></thead><tbody>${
    rows.map(([first, ...cells]) => `<tr><th scope="row">${first}</th>${cells.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')
  }</tbody></table></div>`;
const svg = (label, body, height = 220) =>
  `<svg role="img" aria-label="${label}" viewBox="0 0 340 ${height}">${body}</svg>`;
const line = (x1, y1, x2, y2, color = '#76889a') =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="1.5"/>`;
const dot = (x, y, color) => `<circle cx="${x}" cy="${y}" r="5" fill="${color}"/>`;
const label = (x, y, text) =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-size="11" fill="currentColor">${text}</text>`;
const blue = '#497aa9';
const orange = '#a4662e';
const metric = (name, value) => `<p>${name} <strong>${value}</strong></p>`;
const status = word => `<p><strong>${word}</strong></p>`;
const winners = (names, scores, extreme = Math.max) =>
  names.filter((_, i) => Math.abs(scores[i] - extreme(...scores)) < 1e-8).join(' / ');
const restore = '<button type="reset">Восстановить исходные условия</button>';

function setup(number, controls, render, buttons = restore) {
  const form = document.querySelector(`[data-lab="${number}"]`);
  form.innerHTML = controls + '<div class="decision-chart"></div><div class="decision-result" aria-live="polite"></div>' + buttons;
  const result = form.querySelector('.decision-result');
  const chart = form.querySelector('.decision-chart');
  function update() {
    const values = new FormData(form);
    for (const output of form.querySelectorAll('[data-value]')) {
      output.textContent = fmt(form.elements[output.dataset.value].value);
    }
    const view = render(name => Number(values.get(name)), name => values.get(name), form);
    if (typeof view === 'string') result.innerHTML = view;
    else {
      chart.innerHTML = view.chart;
      result.innerHTML = view.result;
    }
  }
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('input', update);
  form.addEventListener('reset', () => queueMicrotask(update));
  update();
  return { form, update };
}

const equipment = ['Оборудование A', 'Оборудование B', 'Оборудование C'];
const weights = ['Низкая стоимость', 'Производительность', 'Надёжность', 'Удобство обслуживания'];
const equipmentScores = [[100, 50, 0], [60, 85, 100], [60, 90, 80], [90, 70, 60]];
setup(1,
  '<p>Относительная значимость критериев</p>' +
  weights.map((criterion, i) => slider(`w${i}`, criterion, 0, 100, 5, [30, 30, 25, 15][i])).join('') +
  '<p>Оценки оборудования по шкале от 0 до 100</p>' +
  table(['Критерий', 'A', 'B', 'C'], equipmentScores.map((row, i) => [weights[i], ...row])),
  read => {
    const raw = weights.map((_, i) => read(`w${i}`));
    const sum = raw.reduce((a, b) => a + b, 0);
    if (!sum) return status('Установите ненулевой вес хотя бы одного критерия.');
    const scores = equipment.map((_, j) => raw.reduce((total, w, i) => total + w * equipmentScores[i][j] / sum, 0));
    return metric('Относительные веса:', raw.map(w => `${fmt(100 * w / sum, 1)} %`).join(' / ')) +
      table(['Оборудование', 'Итоговая взвешенная оценка'], equipment.map((name, i) => [name, fmt(scores[i])])) +
      metric('Предпочтительный вариант при заданных весах:', winners(equipment, scores));
  });

const production = setup(2,
  slider('x', 'Продукция X', 0, 60, 1, 20) + slider('y', 'Продукция Y', 0, 50, 1, 20),
  read => {
    const x = read('x'), y = read('y');
    const first = 2 * x + y, second = x + 2 * y;
    const allowed = first <= 100 && second <= 80;
    const px = 40 + 4.5 * x, py = 245 - 4.5 * y;
    const ticksX = Array.from({length: 7}, (_, i) => label(40 + 45 * i, 263, 10 * i)).join('');
    const ticksY = Array.from({length: 6}, (_, i) => label(26, 249 - 45 * i, 10 * i)).join('');
    return {
      chart: svg('Ресурсные ограничения и выбранный объём производства',
        '<polygon points="40,245 265,245 220,155 40,65" fill="#d9e7d5"/>' +
        line(40, 20, 40, 245) + line(40, 245, 315, 245) + ticksX + ticksY +
        line(152.5, 20, 265, 245, blue) + line(40, 65, 310, 200, orange) +
        label(125, 209, 'Допустимые решения') + label(210, 78, 'Ресурс 1') + label(260, 163, 'Ресурс 2') +
        label(325, 260, 'x') + label(22, 16, 'y') + dot(px, py, allowed ? '#477b58' : '#b65749'), 276),
      result: metric('Ресурс 1:', `${first} / 100`) + metric('Ресурс 2:', `${second} / 80`) +
        status(allowed ? 'Решение допустимо' : 'Нарушены ресурсные ограничения') +
        metric('Расчётная прибыль:', fmt(40 * x + 30 * y)) + metric('Максимально возможная прибыль:', fmt(2200)),
    };
  }, '<button type="button">Показать оптимальное решение</button>');
production.form.querySelector('button').addEventListener('click', () => {
  production.form.elements.x.value = 40;
  production.form.elements.y.value = 20;
  production.update();
});

setup(3,
  slider('safe', 'Гарантированный результат', 0, 150, 5, 60, ' тыс. руб.') +
  slider('prob', 'Вероятность успеха', 0, 100, 1, 60, '%') +
  slider('gain', 'Прибыль при успехе', 50, 300, 10, 150, ' тыс. руб.') +
  slider('loss', 'Убыток при неудаче', 0, 200, 10, 30, ' тыс. руб.'),
  read => {
    const p = read('prob'), gain = read('gain'), loss = read('loss'), safe = read('safe');
    const mean = (p * gain - (100 - p) * loss) / 100, threshold = 100 * (safe + loss) / (gain + loss);
    return {
      chart: svg('Исходы рискованного проекта',
        label(56, 80, 'Рискованный проект') + line(116, 75, 223, 33, '#548060') +
        line(116, 80, 223, 124, '#b65749') + label(170, 44, `${p}%`) +
        label(170, 119, `${100 - p}%`) + label(275, 25, 'Успех') + label(275, 43, `+${gain} тыс.`) +
        label(275, 121, 'Неудача') + label(275, 139, `−${loss} тыс.`), 150),
      result: metric('Гарантированный результат:', `${fmt(safe)} тыс.`) + metric('Ожидаемый результат:', `${fmt(mean, 1)} тыс.`) +
        metric('Предпочтение по критерию ожидаемой прибыли:', Math.abs(mean - safe) < 1e-8 ? 'Проекты равноценны' : mean > safe ? 'Рискованный проект' : 'Гарантированный проект') +
        (threshold < 100 ? `<p>Для превосходства над гарантированным проектом вероятность успеха должна быть выше ${fmt(threshold, 1)}%.</p>` :
          '<p>При заданных размерах прибыли и убытка рискованный проект не может превзойти гарантированный по математическому ожиданию.</p>'),
    };
  });

const strategies = ['Сохранить производство', 'Умеренно расширить', 'Значительно расширить'];
const demandStates = ['Низкий спрос', 'Средний спрос', 'Высокий спрос'];
const options = [
  ['wald', 'Вальда — защита от худшего'],
  ['maximax', 'Максимакс — лучший возможный исход'],
  ['hurwicz', 'Гурвица — сочетание крайних исходов'],
  ['savage', 'Сэвиджа — минимизация сожаления'],
  ['laplace', 'Лапласа — равновероятные сценарии'],
];
setup(4,
  '<p>Матрица результатов. Значения можно изменять.</p>' +
  table(['Стратегия', ...demandStates], [[40, 50, 60], [10, 80, 120], [-80, 100, 220]].map((row, i) => [
    strategies[i], ...row.map((v, j) => `<input type="number" step="any" name="m${i}${j}" value="${v}" aria-label="${strategies[i]}, ${demandStates[j]}">`),
  ])) + '<label>Критерий выбора <select name="criterion">' +
  options.map(([id, name]) => `<option value="${id}">${name}</option>`).join('') + '</select></label>' +
  slider('alpha', 'Коэффициент оптимизма', 0, 1, .05, .5),
  (read, get, form) => {
    const matrix = strategies.map((_, i) => demandStates.map((_, j) => read(`m${i}${j}`)));
    const best = demandStates.map((_, j) => Math.max(...matrix.map(row => row[j])));
    const regrets = matrix.map(row => row.map((value, j) => best[j] - value));
    const criterion = get('criterion'), alpha = read('alpha');
    form.elements.alpha.closest('label').hidden = criterion !== 'hurwicz';
    const score = matrix.map((row, i) => {
      switch (criterion) {
        case 'wald': return Math.min(...row);
        case 'maximax': return Math.max(...row);
        case 'hurwicz': return alpha * Math.max(...row) + (1 - alpha) * Math.min(...row);
        case 'savage': return Math.max(...regrets[i]);
        default: return row.reduce((a, b) => a + b, 0) / row.length;
      }
    });
    const explanations = {
      wald: 'Максимизируем наихудший результат.',
      maximax: 'Максимизируем наилучший возможный результат.',
      hurwicz: 'Оцениваем взвешенное сочетание лучшего и худшего результатов.',
      savage: 'Минимизируем наибольший упущенный выигрыш.',
      laplace: 'Максимизируем средний результат при допущении равновероятности сценариев.',
    };
    return (criterion === 'savage' ? '<p>Матрица сожалений</p>' + table(['Стратегия', ...demandStates], regrets.map((row, i) => [strategies[i], ...row.map(v => fmt(v))])) : '') +
      table(['Стратегия', 'Оценка'], strategies.map((name, i) => [name, fmt(score[i])])) +
      metric('Решение по выбранному критерию:', winners(strategies, score, criterion === 'savage' ? Math.min : Math.max)) + `<p>${explanations[criterion]}</p>`;
  });

setup(5,
  slider('p', 'Вероятность благоприятного рынка', 0, 100, 1, 50, '%') +
  slider('gain', 'Прибыль при успехе', 0, 500, 10, 200, ' тыс. руб.') +
  slider('loss', 'Убыток при неудаче', 0, 500, 10, 100, ' тыс. руб.') +
  slider('cost', 'Стоимость информации', 0, 200, 5, 30, ' тыс. руб.'),
  read => {
    const p = read('p') / 100, withInfo = p * read('gain');
    const without = Math.max(0, withInfo - (1 - p) * read('loss'));
    const value = withInfo - without, net = value - read('cost');
    return metric('Без дополнительной информации:', `${fmt(without, 1)} тыс. руб.`) +
      metric('С совершенной информацией:', `${fmt(withInfo, 1)} тыс. руб.`) +
      metric('Ценность совершенной информации:', `${fmt(value, 1)} тыс. руб.`) +
      metric('Чистая ожидаемая выгода от покупки информации:', `${fmt(net, 1)} тыс. руб.`) +
      status(Math.abs(net) < 1e-8 ? 'Стоимость информации равна её расчётной ценности.' :
        net > 0 ? 'Приобретение совершенной информации выгодно по критерию математического ожидания.' :
          'Стоимость информации превышает её расчётную ценность.');
  });

setup(6,
  slider('rate', 'Ставка дисконтирования', 0, 30, 1, 10, '%') +
  slider('amount', 'Поступление по проекту B', 100, 250, 5, 130, ' тыс. руб.') +
  slider('years', 'Срок получения поступления по проекту B', 1, 10, 1, 3, ' лет'),
  read => {
    const years = read('years'), amount = read('amount'), factor = 1 + read('rate') / 100;
    const first = 100 / factor, second = amount / factor ** years;
    const pos = i => 25 + i * 295 / years;
    return {
      chart: svg('Сроки получения денежных поступлений',
        line(25, 70, 320, 70) + Array.from({length: years + 1}, (_, i) =>
          line(pos(i), 65, pos(i), 75) + label(pos(i), 92, i)).join('') +
        line(pos(1), 65, pos(1), 18, blue) + dot(pos(1), 70, blue) +
        line(320, 65, 320, 40, orange) + dot(320, 70, orange) +
        label(Math.min(282, pos(1)), 13, 'A: 100 тыс.') +
        label(278, 33, `B: ${amount} тыс.`) + label(26, 109, 'Сейчас') + label(310, 109, 'Годы'), 113),
      result: metric('Текущая стоимость A:', `${fmt(first)} тыс.`) + metric('Текущая стоимость B:', `${fmt(second)} тыс.`) +
        status(Math.abs(first - second) < 1e-8 ? 'Проекты равноценны по текущей стоимости' : `Предпочтителен проект ${first > second ? 'A' : 'B'}`) +
        '<p>Сравниваются только денежные поступления при одинаковых начальных затратах и отсутствии различий в риске.</p>',
    };
  });

setup(7,
  slider('demand', 'Предполагаемый объём продаж', 500, 2600, 50, 1500, ' ед.') +
  slider('uncertainty', 'Неопределённость прогноза', 0, 50, 5, 25, '%'),
  read => {
    const demand = read('demand'), uncertainty = read('uncertainty') / 100;
    const low = demand * (1 - uncertainty), high = demand * (1 + uncertainty);
    const x = q => 49 + q * 273 / 4000, y = q => 195 - (q + 200) * 180 / 800;
    const first = q => (100 * q - 50000) / 1000, second = q => (180 * q - 170000) / 1000;
    const verdict = high < 1500 ? 'Проект A предпочтителен во всём диапазоне.' :
      low > 1500 ? 'Проект B предпочтителен во всём диапазоне.' :
      low === high ? 'Проекты равноценны при заданном объёме продаж.' :
      low === 1500 ? 'Проект B предпочтителен выше точки равенства.' :
      high === 1500 ? 'Проект A предпочтителен ниже точки равенства.' : 'В пределах диапазона предпочтение меняется.';
    return {
      chart: svg('Прибыль проектов A и B в зависимости от объёма продаж',
        `<rect x="${x(low)}" y="15" width="${x(high) - x(low)}" height="180" fill="#e2e7eb"/>` +
        [-200, 0, 200, 400, 600].map(v => label(34, y(v) + 4, v)).join('') +
        [0, 1000, 2000, 3000, 4000].map(v => label(x(v), 210, v)).join('') +
        line(49, 15, 49, 195) + line(49, 195, 322, 195) +
        line(49, y(first(0)), 322, y(first(4000)), blue) + line(49, y(second(0)), 322, y(second(4000)), orange) +
        line(x(demand), 15, x(demand), 195) + dot(x(demand), y(first(demand)), blue) +
        dot(x(demand), y(second(demand)), orange) + dot(x(1500), y(100), '#203247') +
        label(133, 114, 'Точка равенства') + label(185, 231, 'Объём продаж') +
        '<text x="10" y="108" transform="rotate(-90 10 108)" text-anchor="middle" font-size="10" fill="currentColor">Прибыль, тыс. руб.</text>', 240),
      result: table(['Проект', 'Прибыль, тыс. руб.', 'Диапазон прибыли, тыс. руб.'], [
        ['A', fmt(first(demand)), `${fmt(first(low))} — ${fmt(first(high))}`],
        ['B', fmt(second(demand)), `${fmt(second(low))} — ${fmt(second(high))}`],
      ]) + metric('Устойчивость выбора:', verdict) +
        '<p>Точка равенства прибыли — 1500 единиц продукции.</p><p>Синяя линия — проект A. Коричневая — проект B. Затенение показывает диапазон неопределённости.</p>',
    };
  });

setup(8, ['A', 'B'].map(name => `<fieldset><legend>Предприятие ${name}</legend>
  <label><input type="radio" name="${name}" value="keep" checked> Сохранить цену</label>
  <label><input type="radio" name="${name}" value="cut"> Снизить цену</label></fieldset>`).join(''),
  (_, get) => {
    const a = get('A') === 'cut', b = get('B') === 'cut';
    const payoff = (cut, other) => cut ? (other ? 40 : 110) : (other ? 20 : 80);
    const aProfit = payoff(a, b), bProfit = payoff(b, a);
    return metric('Прибыль A:', aProfit) + metric('Прибыль B:', bProfit) +
      metric('Совокупная прибыль:', aProfit + bProfit) +
      `<p>${a && b ? 'Ни одному предприятию невыгодно в одностороннем порядке возвращаться к прежней цене. Это равновесие Нэша в данной модели.' :
        !a && !b ? 'Совокупная прибыль максимальна, но каждое предприятие может увеличить собственную прибыль, в одностороннем порядке снизив цену.' :
          'Предприятие, сохранившее цену, может увеличить свою прибыль, если тоже снизит её.'}</p>`;
  }, '<button type="reset">Начать заново</button>');

const letters = ['A', 'B', 'C'];
const criteria = ['Экономичность', 'Эффективность', 'Надёжность'];
const scores = [[8, 5, 7], [5, 9, 8], [7, 7, 6]];
const matrix = setup(9,
  '<label>Цель решения<textarea name="goal" rows="2">Выбрать наиболее подходящий вариант</textarea></label>' +
  letters.map((letter, i) => `<fieldset><legend>Альтернатива ${letter}</legend>
  <label>Название <input name="a${i}" value="Вариант ${letter}"></label>
  <label><input name="ok${i}" type="checkbox" checked> Допустимый вариант</label></fieldset>`).join('') +
  '<p>Критерии и веса</p>' + criteria.map((name, i) => `<label>Критерий ${i + 1} <input name="c${i}" value="${name}"></label>` +
    slider(`w${i}`, `Вес критерия ${i + 1}`, 0, 100, 5, [40, 35, 25][i])).join('') +
  '<p>От 0 до 10 баллов. Более высокая оценка всегда соответствует более желательному результату.</p>' +
  letters.map((name, i) => `<fieldset><legend data-alt="${i}">Вариант ${name}</legend>` +
    criteria.map((criterion, j) => slider(`s${i}${j}`, `<span data-criterion="${j}">${criterion}</span>`, 0, 10, 1, scores[i][j])).join('') + '</fieldset>').join(''),
  (read, get, form) => {
    const names = letters.map((name, i) => get(`a${i}`).trim() || `Вариант ${name}`);
    const labels = criteria.map((name, i) => get(`c${i}`).trim() || name);
    const weights = criteria.map((_, i) => read(`w${i}`));
    const sum = weights.reduce((a, b) => a + b, 0);
    names.forEach((name, i) => { form.querySelector(`[data-alt="${i}"]`).textContent = name; });
    form.querySelectorAll('[data-criterion]').forEach(el => { el.textContent = labels[el.dataset.criterion]; });
    const rows = names.flatMap((name, i) => {
      const allowed = Boolean(get(`ok${i}`));
      const score = weights.reduce((acc, w, j) => {
        const input = form.elements[`s${i}${j}`];
        input.disabled = !allowed;
        return acc + Number(input.value) * w;
      }, 0);
      return allowed ? [[name, score / (sum || 1)]] : [];
    }).sort((a, b) => b[1] - a[1]);
    form.elements.copy.disabled = !sum || !rows.length;
    if (!sum) return status('Установите ненулевой вес хотя бы одного критерия.');
    if (!rows.length) return status('Нет допустимых альтернатив.');
    const best = winners(rows.map(([name]) => escapeHTML(name)), rows.map(([, score]) => score));
    form.dataset.report = `Цель: ${get('goal')}\nКритерии: ${labels.map((name, i) => `${name} — ${fmt(weights[i] / sum * 100, 1)}%`).join('; ')}\nРезультаты:\n${rows.map(([name, score]) => `${name}: ${fmt(score)}`).join('\n')}`;
    return '<p>Ранжирование допустимых альтернатив</p>' +
      table(['Альтернатива', 'Оценка'], rows.map(([name, score]) => [escapeHTML(name), fmt(score)])) +
      metric('Предпочтительное решение:', best);
  }, '<button name="copy" type="button">Копировать результаты анализа</button> <button type="reset">Начать заново</button><output data-copy-status aria-live="polite"></output>');
matrix.form.elements.copy.addEventListener('click', async () => {
  const message = matrix.form.querySelector('[data-copy-status]');
  try {
    await navigator.clipboard.writeText(matrix.form.dataset.report);
    message.value = 'Результаты скопированы.';
  } catch {
    message.value = 'Не удалось скопировать результаты.';
  }
});

const quiz = document.querySelector('#lab-10 form');
const quizFields = [...quiz.querySelectorAll('fieldset')];
function updateQuiz() {
  let correct = 0;
  for (const field of quizFields) {
    const choice = field.querySelector('input:checked');
    const feedback = field.querySelector('output');
    const explanation = field.querySelector('.explanation');
    feedback.hidden = explanation.hidden = !choice;
    if (!choice) continue;
    const right = choice.value === field.dataset.answer;
    feedback.textContent = right ? 'Верно' : 'Неверно';
    feedback.className = right ? 'correct' : 'wrong';
    correct += Number(right);
  }
  quiz.querySelector('#quiz-score').textContent = `Верно: ${correct} из ${quizFields.length}`;
}
quiz.addEventListener('change', updateQuiz);
quiz.addEventListener('reset', () => queueMicrotask(updateQuiz));
