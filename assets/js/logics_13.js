'use strict';

const quiz = JSON.parse(document.querySelector('#quiz-data').textContent);

function runLab(number, initialize) {
  const form = document.querySelector(`#lab-controls-${number}`);
  const result = (key, value) => {
    form.querySelector(`[data-result="${key}"]`).textContent = value;
  };
  const action = (key, handler) => {
    const button = form.querySelector(`[data-action="${key}"]`);
    button.addEventListener('click', handler);
    return button;
  };
  form.addEventListener('submit', event => event.preventDefault());
  initialize(form, result, action);
}

function appendRow(body, values) {
  const row = body.insertRow();
  values.forEach(value => { row.insertCell().textContent = value; });
}

runLab(1, (form, result, action) => {
  const {light, water, heat, show} = form.elements;
  const log = form.querySelector('tbody');

  function update() {
    const factors = [light.valueAsNumber, water.valueAsNumber, Math.max(0, 100 - Math.abs(heat.valueAsNumber - 24) * 5)];
    const growth = Math.min(...factors);
    const limits = ['освещённость', 'вода', 'температура'].filter((name, i) => factors[i] === growth);
    form.querySelector('[data-value="light"]').textContent = `${light.value}%`;
    form.querySelector('[data-value="water"]').textContent = `${water.value}%`;
    form.querySelector('[data-value="heat"]').textContent = `${heat.value} °C`;
    form.querySelector('meter').value = growth;
    form.querySelector('#plant-stem').setAttribute('transform', `translate(170 165) scale(${0.25 + .0075 * growth})`);
    form.querySelector('#plant-temperature').textContent = `${heat.value} °C`;
    form.querySelectorAll('#plant-chart [stroke="#d3ad50"]').forEach(ray => {
      ray.setAttribute('opacity', .5 * light.valueAsNumber / 100);
    });
    form.querySelectorAll('#plant-chart [fill="#638daf"]').forEach(drop => {
      drop.setAttribute('opacity', .15 + .85 * water.valueAsNumber / 100);
    });
    result('growth', `${growth} из 100`);
    result('limiter', `В текущих условиях рост ограничивает: ${limits.join(', ')}.`);
    form.querySelector('[data-result="limiter"]').hidden = !show.checked;
    return growth;
  }

  form.addEventListener('input', update);
  action('record', () => appendRow(log, [log.rows.length + 1, `${light.value}%`, `${water.value}%`, heat.value, update()]));
  action('reset', () => {
    form.reset();
    log.replaceChildren();
    update();
  });
  update();
});

runLab(2, (form, result, action) => {
  const {volume, temperature} = form.elements;
  function update() {
    const v = volume.valueAsNumber;
    const t = temperature.valueAsNumber;
    const product = 1000 * t / 300;
    form.querySelector('[data-value="volume"]').textContent = `${v} л`;
    form.querySelector('[data-value="temperature"]').textContent = `${t} К`;
    result('temperature', `${t} К`);
    result('reference', `${(1000 / v).toFixed(1)} кПа`);
    result('pressure', `${(product / v).toFixed(1)} кПа`);
    result('product', `${product.toFixed(1)} кПа·л`);
    result('gas-note', t === 300
      ? 'При постоянной температуре произведение давления на объём сохраняется.'
      : 'Температура изменилась. Для расчёта необходимо использовать более общее уравнение состояния идеального газа.');
    const pressure = product / v;
    const vessel = form.querySelector('#gas-piston');
    const [, gas, piston, rod] = vessel.querySelectorAll(':scope > rect');
    const depth = 20 + v * 4.5;
    const gasTop = 160 - depth;
    gas.setAttribute('y', gasTop);
    gas.setAttribute('height', depth);
    piston.setAttribute('y', gasTop - 8);
    rod.setAttribute('height', gasTop - 8);
    [...vessel.querySelectorAll(':scope > circle[cx]:not([cx="251"])')].forEach((particle, index) => {
      particle.setAttribute('cy', 160 - depth * ((Math.floor(index / 6) + .75) / 4));
    });
    form.querySelector('#gas-gauge-value').textContent = `${pressure.toFixed(1)} кПа`;
    form.querySelector('#gas-gauge-needle').setAttribute('transform', `rotate(${-135 + 270 * pressure / 700} 251 78)`);
    const plotX = volume => 42 + (volume - 2) * 280 / 18;
    const plotY = pressure => 170 - pressure * 155 / 800;
    const curve = Array.from({length: 73}, (_, index) => {
      const volume = 2 + index / 4;
      return `${plotX(volume)},${plotY(product / volume)}`;
    });
    form.querySelector('#gas-current-curve').setAttribute('points', curve.join(' '));
    const marker = form.querySelector('#gas-point');
    marker.setAttribute('cx', plotX(v));
    marker.setAttribute('cy', plotY(pressure));
  }
  form.addEventListener('input', update);
  action('reset', () => {
    form.reset();
    update();
  });
  update();
});

runLab(3, (form, result) => {
  const values = [
    {name: 'Предприятие А', output: 1200, hours: 600, profit: 80, quality: 75},
    {name: 'Предприятие Б', output: 900, hours: 300, profit: 110, quality: 88},
    {name: 'Предприятие В', output: 700, hours: 350, profit: 150, quality: 97}
  ];
  const criteria = [
    [company => company.output, 'ед.'],
    [company => company.output / company.hours, 'ед./ч'],
    [company => company.profit, 'тыс. у. е.'],
    [company => company.quality, '%']
  ];
  const list = form.querySelector('ol');
  function update() {
    const [metric, unit] = criteria[Number(form.elements.criterion.value)];
    const ranked = [...values].sort((a, b) => metric(b) - metric(a));
    list.replaceChildren(...ranked.map(company => {
      const item = document.createElement('li');
      item.textContent = `${company.name} · ${metric(company)} ${unit}`;
      return item;
    }));
    result('winner', ranked[0].name);
  }
  form.elements.criterion[0].checked = true;
  form.addEventListener('change', update);
  update();
});

runLab(4, (form, result, action) => {
  const tasks = quiz.classification;
  const answers = new Map();
  let position = 0;
  const previous = action('previous', () => {
    position -= 1;
    update();
  });
  const next = action('next', () => {
    if (position === tasks.length - 1) {
      answers.clear();
      position = 0;
    } else {
      position += 1;
    }
    update();
  });
  function update() {
    const task = tasks[position];
    const answer = answers.get(position);
    const options = [...form.elements.classification];
    const correct = tasks.filter((item, index) => answers.get(index) === item.correct).length;
    result('position', `Задание ${position + 1} из ${tasks.length}`);
    result('score', `Верно: ${correct} из ${answers.size}`);
    result('prompt', task.prompt);
    options.forEach((option, index) => { option.checked = index === answer; });
    form.querySelector('[data-result="feedback"]').hidden = answer === undefined;
    if (answer !== undefined) {
      const label = options[task.correct].parentElement.textContent.trim();
      const message = answer === task.correct ? 'Правильно' : `Правильный ответ: ${label}`;
      result('feedback', `${message}. ${task.explanation}`);
    }
    previous.disabled = position === 0;
    next.textContent = position === tasks.length - 1 ? 'Начать заново' : 'Следующее задание';
  }
  form.addEventListener('change', () => {
    answers.set(position, Number(form.elements.classification.value));
    update();
  });
  update();
});

runLab(5, (form, result, action) => {
  const tasks = quiz.arguments;
  function update() {
    let count = 0;
    let correct = 0;
    tasks.forEach((task, index) => {
      const answer = form.elements[`argument-${index}`].value;
      const feedback = form.querySelector(`[data-feedback="${index}"]`);
      feedback.hidden = answer === '';
      if (answer !== '') {
        count += 1;
        const valid = Number(answer) === task.correct;
        correct += Number(valid);
        feedback.textContent = `${valid ? 'Верно.' : 'Неверно.'} ${task.explanation}`;
      }
    });
    result('score', `Выполнено: ${count} из ${tasks.length} · Верно: ${correct}`);
  }
  form.addEventListener('change', update);
  action('reset', () => {
    form.reset();
    update();
  });
  update();
});

runLab(6, (form, result, action) => {
  const formulas = [x => 2 * x, x => x ** 2, () => 4];
  const measurements = new Map([[2, 4]]);
  const body = form.querySelector('tbody');
  const points = form.querySelector('#experiment-points');
  const measure = action('measure', () => {
    const x = form.elements.x.valueAsNumber;
    measurements.set(x, formulas[1](x));
    update();
  });
  function update() {
    const x = form.elements.x.valueAsNumber;
    form.querySelector('[data-value="x"]').textContent = x.toFixed(1);
    form.querySelector('[data-result="model"]').hidden = !form.elements.show.checked;
    measure.disabled = measurements.has(x);
    const chartX = value => 38 + 47 * value;
    const chartY = value => 218 - 50 * value / 9;
    form.querySelector('#experiment-guide').setAttribute('d', `M${chartX(x)} 15 V218`);
    let remaining = 0;
    formulas.forEach((predict, i) => {
      const compatible = [...measurements].every(([argument, observed]) => Math.abs(predict(argument) - observed) < 1e-9);
      remaining += Number(compatible);
      const dot = form.querySelector(`[data-chart-prediction="${i}"]`);
      dot.setAttribute('cx', chartX(x));
      dot.setAttribute('cy', chartY(predict(x)));
      form.querySelector(`[data-status="${i}"]`).textContent = compatible ? 'Совместима' : 'Исключена';
      form.querySelector(`[data-prediction="${i}"]`).textContent = Number(predict(x).toFixed(2));
    });
    result('remaining', `${remaining} из 3`);
    body.replaceChildren();
    points.replaceChildren();
    [...measurements].forEach(([argument, observed], index) => {
      appendRow(body, [index + 1, argument, Number(observed.toFixed(2))]);
      const point = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      point.setAttribute('cx', chartX(argument));
      point.setAttribute('cy', chartY(observed));
      point.setAttribute('r', 5);
      points.append(point);
    });
  }
  form.addEventListener('input', update);
  action('reset', () => {
    form.reset();
    measurements.clear();
    measurements.set(2, 4);
    update();
  });
  update();
});

runLab(7, (form, result, action) => {
  const fields = [...form.querySelectorAll('textarea')];
  const copy = action('copy', async () => {
    const plan = fields.map(field => `${field.closest('fieldset').querySelector('legend').textContent}\n${field.value.trim()}`).join('\n\n');
    try {
      await navigator.clipboard.writeText(plan);
      result('copy', 'Программа исследования скопирована.');
    } catch {
      result('copy', 'Браузер не разрешил копирование.');
    }
  });
  function update() {
    const count = fields.filter(field => field.value.trim()).length;
    copy.disabled = count === 0;
    result('progress', `${count} из ${fields.length}`);
    result('copy', '');
  }
  form.addEventListener('input', update);
  update();
});
