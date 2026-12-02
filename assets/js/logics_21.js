'use strict';

const svgNamespace = 'http://www.w3.org/2000/svg';

function makeSvgElement(name, attributes) {
  const element = document.createElementNS(svgNamespace, name);
  Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
  return element;
}

function setResult(card, name, value) {
  const node = card.querySelector(`[data-value="${name}"]`);
  if (node instanceof HTMLProgressElement) {
    node.value = value;
  } else {
    node.textContent = value;
  }
}

function updateWitnesses(card, ranges) {
  const [publications, , accuracy] = ranges.map(range => Number(range.value));
  const witnessesRange = ranges[1];
  witnessesRange.max = Math.min(10, publications);
  const witnesses = Number(witnessesRange.value);
  const probability = count => 100 / (1 + ((100 - accuracy) / accuracy) ** count);
  const independent = probability(witnesses);
  const repeated = probability(publications);
  setResult(card, 'independent', `${independent.toFixed(2)}%`);
  setResult(card, 'repeated', `${repeated.toFixed(2)}%`);
  setResult(card, 'independent-meter', independent);
  setResult(card, 'repeated-meter', repeated);
  const diagram = card.querySelector('#graphic-3');
  diagram.replaceChildren();
  const position = (i, count) => 20 + 300 * (i + .5) / count;
  for (let i = 0; i < publications; i += 1) {
    const x = position(i, publications);
    const from = position(i % witnesses, witnesses);
    diagram.append(makeSvgElement('path', { d: `M${from} 32 L${x} 83`, stroke: '#999', fill: 'none' }));
    diagram.append(makeSvgElement('rect', { x: x - 5, y: 83, width: 10, height: 14, rx: 2, fill: '#658aa6' }));
  }
  for (let i = 0; i < witnesses; i += 1) {
    diagram.append(makeSvgElement('circle', { cx: position(i, witnesses), cy: 26, r: 6, fill: '#81996f' }));
  }
  diagram.setAttribute('aria-label', `Свидетельства: ${witnesses}. Публикации: ${publications}.`);
}

function updateSample(card, ranges) {
  const [success, failure] = ranges.map(range => Number(range.value));
  const successes = Math.round(60 * success / 100);
  const failures = Math.round(40 * failure / 100);
  const total = successes + failures;
  const share = total ? 100 * successes / total : 0;
  const difference = share - 60;
  setResult(card, 'sample', total ? `${share.toFixed(1)}%` : '—');
  setResult(card, 'count', `${total} из 100`);
  setResult(card, 'difference', total ? `${difference > 0 ? '+' : ''}${difference.toFixed(1)} п. п.` : '—');
  setResult(card, 'population-meter', 60);
  setResult(card, 'sample-meter', share);
  const boxes = [...card.querySelectorAll('#graphic-6 rect')].slice(0, 100);
  boxes.forEach((box, i) => {
    box.setAttribute('opacity', i < 60 ? (i < successes ? 1 : .2) : (i - 60 < failures ? 1 : .2));
  });
}

function updateBaseRate(card, ranges) {
  const [base, sensitivity, falseRate] = ranges.map(range => Number(range.value));
  const positives = base * sensitivity;
  const falsePositives = (100 - base) * falseRate;
  const total = positives + falsePositives;
  const posterior = total ? positives / total * 100 : 0;
  setResult(card, 'true', positives.toFixed(1));
  setResult(card, 'false', falsePositives.toFixed(1));
  setResult(card, 'posterior', total ? `${posterior.toFixed(2)}%` : '—');
  setResult(card, 'posterior-meter', posterior);
}

const timeChart = document.querySelector('#graphic-9');
const [observedLine, averageLine] = timeChart.querySelectorAll('polyline');
const points = observedLine.getAttribute('points').trim().split(/\s+/).map(pair => pair.split(',').map(Number));
const observedDots = timeChart.querySelectorAll('circle[fill="#7890a6"]');
const trendLine = makeSvgElement('polyline', { fill: 'none', stroke: '#a56342', 'stroke-width': 2 });
timeChart.append(trendLine);
const toY = value => 206.36363636363637 - value * 19 / 11;
const trendAt = (i, slope) => 42 + i * slope;
const noisePattern = points.map(([, y], i) => ((206.36363636363637 - y) * 11 / 19 - trendAt(i, .7)) / 18);

function updateTimeSeries(card, ranges) {
  const [noise, slope, window] = ranges.map(range => Number(range.value));
  const [showAverage, showTrend] = card.querySelectorAll('input[type="checkbox"]');
  const trend = points.map((_, i) => trendAt(i, slope));
  const observations = trend.map((value, i) => value + noise * noisePattern[i]);
  const average = observations.map((_, i) => {
    const sample = observations.slice(Math.max(0, i - window + 1), i + 1);
    return sample.reduce((sum, value) => sum + value, 0) / sample.length;
  });
  const coords = values => values.map((value, i) => `${points[i][0]},${toY(value)}`).join(' ');
  observedLine.setAttribute('points', coords(observations));
  averageLine.setAttribute('points', coords(average));
  trendLine.setAttribute('points', coords(trend));
  averageLine.style.display = showAverage.checked ? '' : 'none';
  trendLine.style.display = showTrend.checked ? '' : 'none';
  observedDots.forEach((dot, i) => dot.setAttribute('cy', toY(observations[i])));
  timeChart.setAttribute('aria-label', `Временной ряд. Интенсивность шума: ${noise}. Скорость изменения тенденции: ${slope}.`);
}

function updateMultipleTests(card, ranges) {
  const [tests, risk] = ranges.map(range => Number(range.value));
  const chance = count => 1 - (1 - risk / 100) ** count;
  const y = count => 150 - 130 * chance(count);
  const x = count => 35 + 2.88 * count;
  setResult(card, 'multiple', `${(100 * chance(tests)).toFixed(2)}%`);
  const chart = card.querySelector('#graphic-10');
  const points = Array.from({ length: 101 }, (_, i) => `${x(i)},${y(i)}`);
  chart.querySelector('polyline').setAttribute('points', points.join(' '));
  chart.querySelector('path[stroke="#b38e65"]').setAttribute('d', `M${x(tests)} 150 V${y(tests)}`);
  const marker = chart.querySelector('circle');
  marker.setAttribute('cx', x(tests));
  marker.setAttribute('cy', y(tests));
}

const calculations = [updateWitnesses, updateSample, updateBaseRate, updateTimeSeries, updateMultipleTests];
calculations.forEach((calculate, i) => {
  const card = document.querySelector(`[data-lab="${i + 1}"]`);
  const ranges = [...card.querySelectorAll('input[type="range"]')];
  const checkboxes = [...card.querySelectorAll('input[type="checkbox"]')];
  const refresh = () => {
    calculate(card, ranges);
    ranges.forEach(range => {
      const output = card.querySelector(`output[for="${range.id}"]`);
      const unit = output.dataset.unit ?? (output.textContent.includes('%') ? '%' : '');
      output.dataset.unit = unit;
      output.value = range.value + unit;
    });
  };
  card.addEventListener('input', refresh);
  const buttons = [...card.querySelectorAll('button')];
  if (i === 1) {
    const presets = [[90, 25], [25, 90], [50, 50], [100, 100]];
    buttons.forEach((button, j) => button.addEventListener('click', () => {
      ranges.forEach((range, k) => { range.value = presets[j][k]; });
      refresh();
    }));
  } else {
    buttons[0].addEventListener('click', () => {
      if (i === 0) ranges[1].max = 10;
      ranges.forEach(range => { range.value = range.defaultValue; });
      checkboxes.forEach(input => { input.checked = input.defaultChecked; });
      refresh();
    });
  }
  refresh();
});

document.querySelectorAll('[data-lab="6"], [data-lab="7"]').forEach(card => {
  const questions = [...card.querySelectorAll('fieldset')];
  const status = card.querySelector('.quiz-status');
  function update() {
    let answered = 0;
    let correct = 0;
    questions.forEach(question => {
      const selected = question.querySelector('input:checked');
      const feedback = question.querySelector('[data-feedback]');
      feedback.hidden = !selected;
      if (!selected) return;
      answered += 1;
      const right = selected.value === question.dataset.answer;
      correct += Number(right);
      const answer = question.querySelector(`input[value="${question.dataset.answer}"]`).parentElement.textContent.trim();
      feedback.className = right ? 'correct' : 'wrong';
      feedback.textContent = `${right ? 'Правильно.' : `Верный ответ — ${answer}.`} ${feedback.dataset.explanation}`;
    });
    status.textContent = `Выполнено: ${answered} из ${questions.length} · Верно: ${correct}`;
  }
  card.addEventListener('change', update);
  card.querySelector('button').addEventListener('click', () => {
    card.querySelectorAll('input:checked').forEach(input => { input.checked = false; });
    update();
    card.querySelector('input').focus();
  });
});

const protocol = document.querySelector('[data-lab="8"]');
const fields = [...protocol.querySelectorAll('textarea')];
const [copy, check] = protocol.querySelectorAll('button');
const protocolStatus = protocol.querySelector('[data-status]');
function updateProtocol() {
  const count = fields.filter(field => field.value.trim()).length;
  protocol.querySelector('[data-progress]').textContent = `${count} из ${fields.length}`;
  copy.disabled = count === 0;
  check.disabled = count !== fields.length;
  protocolStatus.textContent = '';
}
protocol.addEventListener('input', updateProtocol);
updateProtocol();

copy.addEventListener('click', async () => {
  const text = fields.map(field => `${field.labels[0].textContent}\n${field.value.trim()}`).join('\n\n');
  try {
    await navigator.clipboard.writeText(text);
    protocolStatus.textContent = 'Протокол скопирован.';
  } catch {
    protocolStatus.textContent = 'Браузер не разрешил скопировать протокол.';
  }
});

check.addEventListener('click', () => {
  protocolStatus.textContent = 'Все поля заполнены. Для самопроверки сопоставьте итоговую оценку с тезисом автора, приведёнными основаниями и возможными контраргументами. В этой лаборатории автоматически проверяется полнота заполнения.';
});
