// The seven laboratories and dialogue diagram use the data and calculations from the original lesson.
(() => {
'use strict';
function renderLessonNode(node, path, actions, context = {}) {
  if (node == null || typeof node === 'boolean') return '';
  if (Array.isArray(node)) return node.map((child, i) => renderLessonNode(child, path + '-' + i, actions, context)).join('');
  if (typeof node !== 'object') return escapeHTML(node);

  const { tag, props, children } = node;
  const render = (extra = {}) => renderLessonNode(children, path, actions, { ...context, ...extra });
  const element = (name, body, attrs = '') => '<' + name + attrs + '>' + body + '</' + name + '>';
  const attr = (name, value) => value == null ? '' : ' ' + name + '="' + escapeHTML(value) + '"';
  const action = (callback, event, value, id = path) => {
    actions.set(id, { callback, event, value });
    return attr('data-action', id);
  };
  const plain = (value) => Array.isArray(value) ? value.map(plain).join('') :
    value && typeof value === 'object' ? plain(value.children) : String(value ?? '');

  if (tag === 'fragment') return render();
  if (context.svg || tag === 'svg') {
    const exact = new Set(['viewBox', 'markerWidth', 'markerHeight', 'refX', 'refY']);
    const attrs = Object.entries(props).map(([key, value]) =>
      attr(exact.has(key) ? key : key.replace(/[A-Z]/g, (letter) => '-' + letter.toLowerCase()), value)).join('');
    return element(tag, render({ svg: true }), attrs + (tag === 'svg' ? ' class="lesson-diagram" aria-label="Учебная схема" role="img"' : ''));
  }
  if (tag === 'math') {
    const formula = escapeHTML(props.value).replace(/\\rightarrow/g, '→').replace(/\\therefore/g, '∴ ')
      .replace(/\\delta/g, 'δ').replace(/_\{([^}]+)\}|_([a-z])/g, (_, a, b) => '<sub>' + (a || b) + '</sub>');
    return element(props.block ? 'div' : 'span', formula, ' class="lesson-formula"');
  }
  if (tag === 'icon') {
    const symbols = { 'arrow-down': '↓', 'arrow-right': '→', 'check-circle': '✓', 'x-circle': '✗' };
    return symbols[props.name] ? element('span', symbols[props.name], ' class="lesson-symbol" aria-hidden="true"') : '';
  }
  if (tag === 'spacer') return '<span class="lesson-spacer"></span>';
  if (tag === 'divider') return '<hr>';
  if (tag === 'title') return element('div', render(), ' class="lesson-value"');
  if (tag === 'text') {
    const name = context.inline ? 'span' : 'p';
    const css = props.preserveWhitespace ? 'lesson-pre' : props.weight === 'medium' ? 'lesson-emphasis' : '';
    return element(name, render({ inline: true }), css ? attr('class', css) : '');
  }
  if (tag === 'bold' || tag === 'italic') return element(tag === 'bold' ? 'strong' : 'em', render());
  if (tag === 'caption') return element('div', render({ inline: true }), ' class="lesson-caption"');
  if (tag === 'label') return element('span', render(), ' class="lesson-emphasis"');
  if (tag === 'blockquote') return element('blockquote', render());
  if (tag === 'list') return element(props.marker === 'bullet' ? 'ul' : 'ol', render());
  if (tag === 'list-item') return element('li', render({ inline: true }));
  if (tag === 'table') {
    const header = children[0]?.children?.every((cell) => cell?.props?.header);
    const rows = header ? element('thead', renderLessonNode(children[0], path + '-head', actions)) : '';
    return element('div', element('table', rows + element('tbody',
      renderLessonNode(header ? children.slice(1) : children, path, actions))), ' class="table-scroll"');
  }
  if (tag === 'table-row') return element('tr', render());
  if (tag === 'table-cell') return element(props.header ? 'th' : 'td', render({ inline: true }), props.header ? ' scope="col"' : '');
  if (tag === 'button') return element('button', render({ inline: true }),
    ' type="button"' + action(props.onClick, 'click', 'none') + (props.disabled ? ' disabled' : ''));
  if (tag === 'checkbox') return element('label', '<input type="checkbox"' +
    action(props.onChange, 'change', 'checked') + (props.checked ? ' checked' : '') + '> ' + render({ inline: true }),
    ' class="lesson-choice"');
  if (tag === 'radio-group' || tag === 'segmented-control') {
    const radio = { ...context, group: props, name: path };
    const items = props.options ? props.options.map(({ label, value }) => ({ tag: 'radio', props: { value }, children: [label] })) : children;
    return element('div', renderLessonNode(items, path, actions, radio), ' class="lesson-options"');
  }
  if (tag === 'radio') return element('label', '<input type="radio"' +
    attr('name', context.name) + attr('value', props.value) + action(context.group.onChange, 'change', 'value') +
    (context.group.value === props.value ? ' checked' : '') + '> ' + render({ inline: true }), ' class="lesson-choice"');
  if (tag === 'select') return element('select', props.options.map(({ label, value }) =>
    element('option', escapeHTML(label), attr('value', value) + (value === props.value ? ' selected' : ''))).join(''),
    action(props.onChange, 'change', 'value') + attr('aria-label', context.label));
  if (tag === 'slider') return '<input type="range"' +
    ['min', 'max', 'step', 'value'].map((key) => attr(key, props[key])).join('') +
    action(props.onChange, 'input', 'number') + attr('aria-label', context.label) + '>';
  if (tag === 'input' || tag === 'textarea') {
    const attrs = attr('aria-label', context.label) + attr('placeholder', props.placeholder) +
      action(props.onChange, 'input', 'value');
    return tag === 'input' ? '<input type="text"' + attrs + attr('value', props.value) + '>' :
      element('textarea', escapeHTML(props.value), attrs + attr('rows', props.rows));
  }
  if (tag === 'box' && children[0]?.tag === 'pressable') {
    return element('details', element('summary', plain(children[0]) ? escapeHTML(plain(children[0])) : '') +
      element('div', renderLessonNode(children.slice(1).filter((item) => item?.tag !== 'divider'), path, actions)));
  }

  const classes = [
    tag === 'card' ? 'lab lesson-card' : '',
    tag === 'grid' ? 'lesson-grid' : '',
    tag === 'row' || props.direction === 'row' ? 'lesson-row' : '',
    props.align === 'center' ? 'lesson-center' : '',
    props.justify === 'between' ? 'lesson-between' : '',
    props.justify === 'end' ? 'lesson-end' : '',
    props.border ? 'lesson-panel' : '',
    props.padding && !props.border ? 'lesson-padded' : '',
    props.clip ? 'lesson-clip' : '',
    props.gap === 0 ? 'lesson-no-gap' : '',
    props.background === 'surface-secondary' ? 'lesson-shaded' : '',
    props.background === 'surface-tertiary' ? 'lesson-track' : '',
  ].filter(Boolean);
  const styles = [];
  for (const key of ['width', 'height', 'flex']) {
    if (props[key] != null && /^[\d.]+(?:px|%)?$/.test(props[key])) styles.push(key + ':' + props[key]);
  }
  if (props.size && /^\d+px$/.test(props.size)) styles.push('width:' + props.size, 'height:' + props.size);
  if (/^#[\da-f]{6}$/i.test(props.background)) styles.push('background:' + props.background);
  const body = children.map((child, index) => {
    const label = plain(children[index - 1]);
    return renderLessonNode(child, path + '-' + index, actions, { ...context, label: label || context.label });
  }).join('');
  return element('div', body, (classes.length ? attr('class', classes.join(' ')) : '') +
    (styles.length ? attr('style', styles.join(';')) : ''));
}

function escapeHTML(value) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value).replace(/[&<>"']/g, (character) => entities[character]);
}

const state = new Map();
const __dil = { Fragment: 'fragment', jsx: (tag, props, ...children) => ({ tag, props: props || {}, children }) };
const DIL = {
  useState(initial, { key }) {
    if (!state.has(key)) state.set(key, initial);
    return [state.get(key), (value) => state.set(key, typeof value === 'function' ? value(state.get(key)) : value)];
  },
};
const GenUI = {
  async copy(text) {
    await navigator.clipboard.writeText(text);
  },
};
const __dilConstants = {
  "112": "Компоненты инструкции",
  "113": "Сформированная инструкция",
  "114": " из ",
  "115": " компонентов",
  "116": "Включить все компоненты",
  "117": "Сбросить",
  "118": " Копировать",
  "253": [
    {
      "label": "Подтверждение",
      "value": "confirm"
    },
    {
      "label": "Исследование",
      "value": "research"
    }
  ],
  "254": "0 0 340 252",
  "255": "100%",
  "256": "loop23a",
  "257": "7",
  "258": "7",
  "259": "6",
  "260": "3.5",
  "261": "auto",
  "262": "M0 0 L7 3.5 L0 7Z",
  "263": "#a77d52",
  "264": "9",
  "265": "270",
  "266": "43",
  "267": "6",
  "268": "#b99a6e",
  "269": ".1",
  "270": "#b99a6e",
  "271": "144",
  "272": "middle",
  "273": "11.5",
  "274": "currentColor",
  "275": "#a77d52",
  "276": "1.4",
  "277": "url(#loop23a)",
  "278": "M279 213 H321 V29 H282",
  "279": "none",
  "280": "#a77d52",
  "281": "1.5",
  "282": "url(#loop23a)",
  "283": "Замкнутый цикл подтверждения",
  "284": "Исходное убеждение направляет поиск аргументов. Полученные аргументы укрепляют убеждение, которое определяет постановку следующих вопросов.",
  "285": "0 0 340 282",
  "286": "100%",
  "287": "loop23b",
  "288": "7",
  "289": "7",
  "290": "6",
  "291": "3.5",
  "292": "auto",
  "293": "M0 0 L7 3.5 L0 7Z",
  "294": "#658aa6",
  "295": "#658aa6",
  "296": ".08",
  "297": "#658aa6",
  "298": "70",
  "299": "5",
  "300": "200",
  "301": "38",
  "302": "6",
  "303": "5",
  "304": "67",
  "305": "156",
  "306": "43",
  "307": "6",
  "308": "179",
  "309": "67",
  "310": "156",
  "311": "43",
  "312": "6",
  "313": "70",
  "314": "137",
  "315": "200",
  "316": "43",
  "317": "6",
  "318": "5",
  "319": "218",
  "320": "156",
  "321": "48",
  "322": "6",
  "323": "179",
  "324": "218",
  "325": "156",
  "326": "48",
  "327": "6",
  "328": "none",
  "329": "#658aa6",
  "330": "1.4",
  "331": "url(#loop23b)",
  "332": "M170 43 V53 H83 V66",
  "333": "M170 43 V53 H257 V66",
  "334": "M83 110 V124 H170 V136",
  "335": "M257 110 V124 H170 V136",
  "336": "M170 180 V199 H83 V217",
  "337": "M170 180 V199 H257 V217",
  "338": "currentColor",
  "339": "middle",
  "340": "11",
  "341": "170",
  "342": "28",
  "343": "Исходная гипотеза",
  "344": "83",
  "345": "85",
  "346": "Подтверждающие",
  "347": "83",
  "348": "99",
  "349": "сведения",
  "350": "257",
  "351": "85",
  "352": "Противоречащие",
  "353": "257",
  "354": "99",
  "355": "сведения",
  "356": "170",
  "357": "155",
  "358": "Независимая проверка",
  "359": "170",
  "360": "169",
  "361": "и сравнение альтернатив",
  "362": "83",
  "363": "237",
  "364": "Предварительное",
  "365": "83",
  "366": "251",
  "367": "сохранение гипотезы",
  "368": "257",
  "369": "237",
  "370": "Пересмотр или",
  "371": "257",
  "372": "251",
  "373": "отклонение гипотезы",
  "374": "Открытый цикл исследования",
  "375": "Исходное предположение рассматривается наряду с альтернативами. Результат проверки способен изменить убеждения исследователя.",
  "460": "Количество согласных источников",
  "461": "Надёжность каждого источника",
  "462": "%",
  "463": "Исходная вероятность истинности",
  "464": "%",
  "465": "Независимые свидетельства",
  "466": "%",
  "467": "Повторение одного свидетельства",
  "468": "%",
  "469": "Учебная байесовская модель предполагает одинаковую вероятность правильного ответа при истинном и ложном утверждении. Сравниваются два предельных случая: условно независимые свидетельства и полное повторение одного свидетельства.",
  "470": "Восстановить исходные условия",
  "498": "Форма рассуждения",
  "499": "∴ ",
  "500": "Да",
  "501": "—",
  "502": "1 — истина, 0 — ложь. Результат определяется перебором всех возможных сочетаний истинности высказываний.",
  "526": "Динамика условного производственного капитала",
  "527": "Доля инвестиций",
  "528": "%",
  "529": "Выбытие капитала за период",
  "530": "%",
  "531": "Коэффициент производительности",
  "532": "Число периодов",
  "533": "0 0 340 200",
  "534": "100%",
  "535": "currentColor",
  "536": ".12",
  "537": "3 3",
  "538": "43",
  "539": "end",
  "540": "10",
  "541": "currentColor",
  "542": "M48 15 V170 H325",
  "543": "currentColor",
  "544": ".4",
  "545": "none",
  "546": "#b99a6e",
  "547": "1.4",
  "548": "5 4",
  "549": "#658aa6",
  "550": ".08",
  "551": "none",
  "552": "#658aa6",
  "553": "2.6",
  "554": "185",
  "555": "10",
  "556": "middle",
  "557": "currentColor",
  "558": "185",
  "559": "198",
  "560": "10",
  "561": "middle",
  "562": "currentColor",
  "563": "Период",
  "564": "Объём капитала",
  "565": "Начальный уровень",
  "566": "Капитал в последнем периоде",
  "567": "Начальное значение: 100",
  "568": "Изменение за период",
  "569": "%",
  "570": "Инвестиции компенсируют выбытие капитала. В пределах модели его объём остаётся неизменным.",
  "571": "Инвестиции превышают выбытие капитала. В пределах модели наблюдается его накопление.",
  "572": "Инвестиции недостаточны для компенсации выбытия капитала. Его объём постепенно сокращается.",
  "573": "Восстановить исходные параметры",
  "628": "Выполнено: ",
  "629": " из ",
  "630": "Верно: ",
  "631": ". ",
  "632": "Пройти заново",
  "636": "Включайте наблюдения в исследовательский материал",
  "637": "Условная сравнительная оценка гипотез",
  "638": "Ослабление гипотезы",
  "639": "Поддержка гипотезы",
  "640": "Баллы заданы условно для учебного эксперимента. Они не являются вероятностями истинности и не заменяют анализа качества свидетельств.",
  "641": "Начать исследование заново",
  "647": "Предмет исследования",
  "648": "Название статьи или исследуемое явление",
  "649": "Этапы исследования",
  "650": "Дополнительные методологические требования",
  "651": "Особенности источников, ограничения, критерии анализа...",
  "652": "Программа исследования",
  "653": "Включить все этапы",
  "654": " Копировать программу"
};
function __dilSafe(evaluate, fallback) {
  try {
    return evaluate();
  } catch (error) {
    console.error(error);
    return fallback;
  }
}
function lessonWidgets() {
  const parts23=__dilSafe(()=>([["Предмет","Исследуй логическую структуру представленной статьи."],["Цель","Установи, насколько обоснованы выводы автора."],["Понятийный аппарат","Определи содержание основных понятий и проверь последовательность их употребления."],["Метод анализа","Реконструируй явные и неявные посылки каждого существенного рассуждения."],["Критерии","Различай истинность посылок, логическую правильность вывода и достаточность оснований."],["Ограничения","Не оценивай политические убеждения автора и не подменяй логический анализ полемикой."],["Работа с источниками","Сопровождай выводы цитатами из представленного текста. Не приписывай автору отсутствующие в тексте утверждения."],["Неопределённость","Отмечай случаи, когда возможны несколько интерпретаций или недостаточно информации."],["Форма результата","Для каждого рассуждения представь тезис, посылки, заключение и оценку аргументации."]]),undefined)
  const [selected23,setSelected23]=DIL.useState([0,1],{key:"selected23"})
  const [dialogMode23,setDialogMode23]=DIL.useState("confirm",{key:"dialogMode23"})
  const [n23,setN23]=DIL.useState(3,{key:"n23"})
  const [accuracy23,setAccuracy23]=DIL.useState(75,{key:"accuracy23"})
  const [prior23,setPrior23]=DIL.useState(50,{key:"prior23"})
  const p23=__dilSafe(()=>(accuracy23/100),undefined)
  const pr23=__dilSafe(()=>(prior23/100),undefined)
  const independent23=__dilSafe(()=>(pr23*Math.pow(p23,n23)/(pr23*Math.pow(p23,n23)+(1-pr23)*Math.pow(1-p23,n23))),undefined)
  const dependent23=__dilSafe(()=>(pr23*p23/(pr23*p23+(1-pr23)*(1-p23))),undefined)
  const forms23=__dilSafe(()=>([{name:"Modus ponens",p:["P → Q","P"],c:"Q",prem:(p,q)=>!p||q,second:(p,q)=>p,con:(p,q)=>q,ex:"Если P влечёт Q и P истинно, то Q необходимо истинно."},{name:"Modus tollens",p:["P → Q","¬Q"],c:"¬P",prem:(p,q)=>!p||q,second:(p,q)=>!q,con:(p,q)=>!p,ex:"Если P влечёт Q, но Q ложно, то P также ложно."},{name:"Утверждение следствия",p:["P → Q","Q"],c:"P",prem:(p,q)=>!p||q,second:(p,q)=>q,con:(p,q)=>p,ex:"Q может быть истинно при ложном P. Заключение не следует с необходимостью."},{name:"Отрицание основания",p:["P → Q","¬P"],c:"¬Q",prem:(p,q)=>!p||q,second:(p,q)=>!p,con:(p,q)=>!q,ex:"Отсутствие P не исключает истинности Q."}]),undefined)
  const [form23,setForm23]=DIL.useState("0",{key:"form23"})
  const f23=__dilSafe(()=>(forms23[Number(form23)]),undefined)
  const rows23=__dilSafe(()=>([[true,true],[true,false],[false,true],[false,false]].map(([p,q])=>({p,q,a:f23.prem(p,q),b:f23.second(p,q),c:f23.con(p,q),counter:f23.prem(p,q)&&f23.second(p,q)&&!f23.con(p,q)}))),undefined)
  const valid23=__dilSafe(()=>(!rows23.some(r=>r.counter)),undefined)
  const [investment23,setInvestment23]=DIL.useState(25,{key:"investment23"})
  const [wear23,setWear23]=DIL.useState(10,{key:"wear23"})
  const [productivity23,setProductivity23]=DIL.useState(0.6,{key:"productivity23"})
  const [periods23,setPeriods23]=DIL.useState(20,{key:"periods23"})
  const growth23=__dilSafe(()=>(1+investment23/100*productivity23-wear23/100),undefined)
  const capital23=__dilSafe(()=>(Array.from({length:periods23+1},(_,i)=>100*Math.pow(growth23,i))),undefined)
  const maxCapital23=__dilSafe(()=>(Math.max(120,...capital23)*1.1),undefined)
  const tasks23=__dilSafe(()=>([{q:"Историк хочет установить, следует ли заключение автора статьи из приведённых им посылок.",o:["Сгенерировать альтернативную историческую теорию","Реконструировать и проверить аргументацию","Найти наиболее популярную оценку статьи"],a:1,e:"Предмет исследования — логическая связь между посылками и заключением, а не популярность теории."},{q:"Исследователь располагает наблюдениями, но не знает причин явления.",o:["Предложить конкурирующие гипотезы","Немедленно выбрать наиболее привычное объяснение","Составить доказательство заранее выбранной теории"],a:0,e:"Сначала следует расширить пространство объяснений и разработать способы их сравнительной проверки."},{q:"Языковая модель привела цитату из исторического документа.",o:["Попросить модель выразить уверенность в процентах","Получить ту же цитату ещё от одной модели","Найти документ и проверить текст цитаты"],a:2,e:"Необходима непосредственная проверка по источнику. Повторение цитаты не гарантирует её подлинности."},{q:"Необходимо понять, как изменение нескольких параметров влияет на поведение экономической системы при заданных предположениях.",o:["Построить вычислительную модель","Попросить ИИ предсказать будущее без исходных данных","Выбрать наиболее убедительное словесное описание"],a:0,e:"Компьютерная модель позволяет последовательно изменять параметры и исследовать следствия принятых предположений."},{q:"Исследователь хочет проверить собственную теорию на возможные недостатки.",o:["Собрать только подтверждающие примеры","Поручить ИИ найти скрытые посылки, контрпримеры и альтернативы","Попросить написать убедительную защиту теории"],a:1,e:"Критическое исследование требует проверки уязвимых положений теории и рассмотрения конкурирующих объяснений."},{q:"Учащийся хочет освоить правила дедуктивного вывода.",o:["Получать готовые ответы на все упражнения","Запоминать только названия логических правил","Самостоятельно решать задачи и получать разбор ошибок"],a:2,e:"Для приобретения интеллектуального навыка учащийся должен сам выполнять соответствующие операции."}]),undefined)
  const [answers23,setAnswers23]=DIL.useState({},{key:"answers23"})
  const evidence23=__dilSafe(()=>([{t:"Значительно увеличилось число неисправностей оборудования.",w:[3,0,0],e:"Наблюдение согласуется с гипотезой технического износа, хотя само по себе не устанавливает причину всех потерь производительности."},{t:"На предприятиях с новым оборудованием также снизилась производительность.",w:[-2,1,1],e:"Технический износ становится менее убедительным в качестве общего объяснения."},{t:"После введения премий выработка отдельных работников увеличилась.",w:[0,3,0],e:"Результат поддерживает гипотезу о влиянии материальной заинтересованности."},{t:"Работники регулярно простаивают в ожидании материалов.",w:[0,0,3],e:"Наблюдение указывает на возможные недостатки организации производственного процесса."},{t:"После изменения системы поставок простои сократились.",w:[0,0,3],e:"Результат поддерживает гипотезу об организационной причине простоев."},{t:"Техническое обследование показало исправность большинства машин.",w:[-2,0,0],e:"Это ослабляет гипотезу технического износа как преобладающей причины."}]),undefined)
  const [ev23,setEv23]=DIL.useState([],{key:"ev23"})
  const hypotheses23=__dilSafe(()=>(["Технический износ","Недостаточная мотивация","Организация производства"]),undefined)
  const points23=__dilSafe(()=>(hypotheses23.map((h,i)=>ev23.reduce((s,j)=>s+evidence23[j].w[i],0))),undefined)
  const stages23=__dilSafe(()=>([{t:"Определение проблемы",v:"Установи, какое явление автор стремится объяснить и какие исследовательские вопросы ставит."},{t:"Анализ понятий",v:"Выдели основные понятия, установи их содержание и проверь последовательность употребления."},{t:"Реконструкция аргументации",v:"Раздели основные рассуждения на посылки и заключения. Неявные посылки отмечай отдельно."},{t:"Анализ источников",v:"Установи, на какие источники и фактические сведения опирается автор. Различай наличие ссылки и достаточность основания."},{t:"Проверка выводов",v:"Оцени логическую правильность выводов, отдельно рассматривая истинность посылок и достаточность оснований."},{t:"Поиск альтернатив",v:"Рассмотри другие объяснения тех же явлений и предложи способы их сравнительной проверки."},{t:"Обобщение результатов",v:"Раздели обоснованные выводы, спорные положения, ошибки и вопросы, по которым недостаточно информации."}]),undefined)
  const [done23,setDone23]=DIL.useState([],{key:"done23"})
  const [subject23,setSubject23]=DIL.useState("",{key:"subject23"})
  const [extra23,setExtra23]=DIL.useState("",{key:"extra23"})
  const protocol23=__dilSafe(()=>((subject23.trim()?"Предмет исследования: "+subject23.trim()+".\n\n":"")+"Проведи последовательный анализ предоставленного материала.\n\n"+stages23.filter((s,i)=>done23.includes(i)).map((s,i)=>(i+1)+". "+s.t+". "+s.v).join("\n\n")+"\n\nНе приписывай автору отсутствующие в тексте утверждения. Отделяй содержание источника от собственной интерпретации. Не переходи к окончательным выводам без достаточных оснований."+(extra23.trim()?"\n\nДополнительные требования: "+extra23.trim():"")),undefined)
  return {
    "lesson23-44": __dil.jsx("card",{"gap":3},
      __dil.jsx("caption",null,__dilConstants["112"]),
      __dilSafe(()=>((parts23).map((p,i)=>__dilSafe(()=>(__dilSafe(()=>(__dil.jsx("checkbox",{"checked":selected23.includes(i),"onChange":v=>setSelected23(old=>v?[...old,i]:old.filter(n=>n!==i))},p[0])),null)),null))),[]),
      __dil.jsx("divider",null),
      __dil.jsx("row",{"align":"center"},
      __dil.jsx("text",null,
      __dil.jsx("bold",null,__dilConstants["113"])),
      __dil.jsx("spacer",null),
      __dil.jsx("caption",null,
      __dilSafe(()=>(selected23.length),null),__dilConstants["114"],
      __dilSafe(()=>(parts23.length),null),__dilConstants["115"])),
      __dil.jsx("box",{"background":"surface-secondary","radius":"md","padding":3},
      __dilSafe(()=>(__dil.jsx("text",{"preserveWhitespace":true},parts23.filter((p,i)=>selected23.includes(i)).map(p=>p[1]).join("\n\n")||"Выберите компоненты задачи.")),null)),
      __dil.jsx("row",{"wrap":"wrap"},
      __dilSafe(()=>(__dil.jsx("button",{"variant":"outline","onClick":()=>setSelected23(parts23.map((p,i)=>i))},__dilConstants["116"])),null),
      __dilSafe(()=>(__dil.jsx("button",{"variant":"outline","onClick":()=>setSelected23([0,1])},__dilConstants["117"])),null),
      __dilSafe(()=>(__dil.jsx("button",{"disabled":selected23.length===0,"onClick":()=>GenUI.copy(parts23.filter((p,i)=>selected23.includes(i)).map(p=>p[1]).join("\n\n"))},
      __dil.jsx("icon",{"name":"copy","size":"sm"}),__dilConstants["118"])),null))),
    "lesson23-109": __dil.jsx("card",{"gap":3},
      __dilSafe(()=>(__dil.jsx("segmented-control",{"value":dialogMode23,"onChange":setDialogMode23,"options":__dilConstants["253"]})),null),(__dilSafe(()=>(dialogMode23==="confirm"),false))?__dil.jsx(__dil.Fragment,null,
      __dil.jsx("svg",{"viewBox":__dilConstants["254"],"width":__dilConstants["255"]},
      __dil.jsx("defs",null,
      __dil.jsx("marker",{"id":__dilConstants["256"],"markerWidth":__dilConstants["257"],"markerHeight":__dilConstants["258"],"refX":__dilConstants["259"],"refY":__dilConstants["260"],"orient":__dilConstants["261"]},
      __dil.jsx("path",{"d":__dilConstants["262"],"fill":__dilConstants["263"]}))),
      __dilSafe(()=>(([{y:8,t:"Исходное убеждение"},{y:69,t:"Поиск подтверждающих аргументов"},{y:130,t:"Получение аргументов от ИИ"},{y:191,t:"Укрепление убеждения"}]).map((n,i)=>__dilSafe(()=>(__dil.jsx(__dil.Fragment,null,
      __dilSafe(()=>(__dil.jsx("rect",{"x":__dilConstants["264"],"y":n.y,"width":__dilConstants["265"],"height":__dilConstants["266"],"rx":__dilConstants["267"],"fill":__dilConstants["268"],"fillOpacity":__dilConstants["269"],"stroke":__dilConstants["270"]})),null),
      __dilSafe(()=>(__dil.jsx("text",{"x":__dilConstants["271"],"y":n.y+26,"textAnchor":__dilConstants["272"],"fontSize":__dilConstants["273"],"fill":__dilConstants["274"]},n.t)),null),(__dilSafe(()=>(i<3),false))?__dilSafe(()=>(__dil.jsx("path",{"d":`M144 ${n.y+43} V${n.y+60}`,"stroke":__dilConstants["275"],"strokeWidth":__dilConstants["276"],"markerEnd":__dilConstants["277"]})),null):null)),null))),[]),
      __dil.jsx("path",{"d":__dilConstants["278"],"fill":__dilConstants["279"],"stroke":__dilConstants["280"],"strokeWidth":__dilConstants["281"],"markerEnd":__dilConstants["282"]})),
      __dil.jsx("text",null,
      __dil.jsx("bold",null,__dilConstants["283"])),
      __dil.jsx("text",null,__dilConstants["284"])):__dil.jsx(__dil.Fragment,null,
      __dil.jsx("svg",{"viewBox":__dilConstants["285"],"width":__dilConstants["286"]},
      __dil.jsx("defs",null,
      __dil.jsx("marker",{"id":__dilConstants["287"],"markerWidth":__dilConstants["288"],"markerHeight":__dilConstants["289"],"refX":__dilConstants["290"],"refY":__dilConstants["291"],"orient":__dilConstants["292"]},
      __dil.jsx("path",{"d":__dilConstants["293"],"fill":__dilConstants["294"]}))),
      __dil.jsx("g",{"fill":__dilConstants["295"],"fillOpacity":__dilConstants["296"],"stroke":__dilConstants["297"]},
      __dil.jsx("rect",{"x":__dilConstants["298"],"y":__dilConstants["299"],"width":__dilConstants["300"],"height":__dilConstants["301"],"rx":__dilConstants["302"]}),
      __dil.jsx("rect",{"x":__dilConstants["303"],"y":__dilConstants["304"],"width":__dilConstants["305"],"height":__dilConstants["306"],"rx":__dilConstants["307"]}),
      __dil.jsx("rect",{"x":__dilConstants["308"],"y":__dilConstants["309"],"width":__dilConstants["310"],"height":__dilConstants["311"],"rx":__dilConstants["312"]}),
      __dil.jsx("rect",{"x":__dilConstants["313"],"y":__dilConstants["314"],"width":__dilConstants["315"],"height":__dilConstants["316"],"rx":__dilConstants["317"]}),
      __dil.jsx("rect",{"x":__dilConstants["318"],"y":__dilConstants["319"],"width":__dilConstants["320"],"height":__dilConstants["321"],"rx":__dilConstants["322"]}),
      __dil.jsx("rect",{"x":__dilConstants["323"],"y":__dilConstants["324"],"width":__dilConstants["325"],"height":__dilConstants["326"],"rx":__dilConstants["327"]})),
      __dil.jsx("g",{"fill":__dilConstants["328"],"stroke":__dilConstants["329"],"strokeWidth":__dilConstants["330"],"markerEnd":__dilConstants["331"]},
      __dil.jsx("path",{"d":__dilConstants["332"]}),
      __dil.jsx("path",{"d":__dilConstants["333"]}),
      __dil.jsx("path",{"d":__dilConstants["334"]}),
      __dil.jsx("path",{"d":__dilConstants["335"]}),
      __dil.jsx("path",{"d":__dilConstants["336"]}),
      __dil.jsx("path",{"d":__dilConstants["337"]})),
      __dil.jsx("g",{"fill":__dilConstants["338"],"textAnchor":__dilConstants["339"],"fontSize":__dilConstants["340"]},
      __dil.jsx("text",{"x":__dilConstants["341"],"y":__dilConstants["342"]},__dilConstants["343"]),
      __dil.jsx("text",{"x":__dilConstants["344"],"y":__dilConstants["345"]},__dilConstants["346"]),
      __dil.jsx("text",{"x":__dilConstants["347"],"y":__dilConstants["348"]},__dilConstants["349"]),
      __dil.jsx("text",{"x":__dilConstants["350"],"y":__dilConstants["351"]},__dilConstants["352"]),
      __dil.jsx("text",{"x":__dilConstants["353"],"y":__dilConstants["354"]},__dilConstants["355"]),
      __dil.jsx("text",{"x":__dilConstants["356"],"y":__dilConstants["357"]},__dilConstants["358"]),
      __dil.jsx("text",{"x":__dilConstants["359"],"y":__dilConstants["360"]},__dilConstants["361"]),
      __dil.jsx("text",{"x":__dilConstants["362"],"y":__dilConstants["363"]},__dilConstants["364"]),
      __dil.jsx("text",{"x":__dilConstants["365"],"y":__dilConstants["366"]},__dilConstants["367"]),
      __dil.jsx("text",{"x":__dilConstants["368"],"y":__dilConstants["369"]},__dilConstants["370"]),
      __dil.jsx("text",{"x":__dilConstants["371"],"y":__dilConstants["372"]},__dilConstants["373"]))),
      __dil.jsx("text",null,
      __dil.jsx("bold",null,__dilConstants["374"])),
      __dil.jsx("text",null,__dilConstants["375"]))),
    "lesson23-151": __dil.jsx("card",{"gap":4},
      __dil.jsx("box",{"gap":1},
      __dil.jsx("row",null,
      __dil.jsx("text",null,
      __dil.jsx("label",null,__dilConstants["460"]),
      __dil.jsx("spacer",null),
      __dilSafe(()=>(__dil.jsx("bold",null,n23)),null))),
      __dilSafe(()=>(__dil.jsx("slider",{"min":1,"max":10,"step":1,"value":n23,"onChange":setN23})),null)),
      __dil.jsx("box",{"gap":1},
      __dil.jsx("row",null,
      __dil.jsx("text",null,
      __dil.jsx("label",null,__dilConstants["461"]),
      __dil.jsx("spacer",null),
      __dil.jsx("bold",null,
      __dilSafe(()=>(accuracy23),null),__dilConstants["462"]))),
      __dilSafe(()=>(__dil.jsx("slider",{"min":50,"max":95,"step":5,"value":accuracy23,"onChange":setAccuracy23})),null)),
      __dil.jsx("box",{"gap":1},
      __dil.jsx("row",null,
      __dil.jsx("text",null,
      __dil.jsx("label",null,__dilConstants["463"]),
      __dil.jsx("spacer",null),
      __dil.jsx("bold",null,
      __dilSafe(()=>(prior23),null),__dilConstants["464"]))),
      __dilSafe(()=>(__dil.jsx("slider",{"min":5,"max":95,"step":5,"value":prior23,"onChange":setPrior23})),null)),
      __dil.jsx("divider",null),
      __dil.jsx("box",{"gap":1},
      __dil.jsx("row",null,
      __dil.jsx("text",{"size":"sm"},__dilConstants["465"]),
      __dil.jsx("spacer",null),
      __dil.jsx("title",{"size":"lg","tabularNums":true},
      __dilSafe(()=>((independent23*100).toFixed(2).replace(".",",")),null),__dilConstants["466"])),
      __dil.jsx("box",{"height":"24px","radius":"sm","background":"surface-tertiary","clip":true},
      __dilSafe(()=>(__dil.jsx("box",{"height":"24px","background":"#658aa6","width":`${independent23*100}%`,"radius":"sm"})),null))),
      __dil.jsx("box",{"gap":1},
      __dil.jsx("row",null,
      __dil.jsx("text",{"size":"sm"},__dilConstants["467"]),
      __dil.jsx("spacer",null),
      __dil.jsx("title",{"size":"lg","tabularNums":true},
      __dilSafe(()=>((dependent23*100).toFixed(2).replace(".",",")),null),__dilConstants["468"])),
      __dil.jsx("box",{"height":"24px","radius":"sm","background":"surface-tertiary","clip":true},
      __dilSafe(()=>(__dil.jsx("box",{"height":"24px","background":"#b99a6e","width":`${dependent23*100}%`,"radius":"sm"})),null))),
      __dil.jsx("caption",null,__dilConstants["469"]),
      __dilSafe(()=>(__dil.jsx("button",{"variant":"outline","block":true,"onClick":()=>{setN23(3);setAccuracy23(75);setPrior23(50)}},__dilConstants["470"])),null)),
    "lesson23-168": __dil.jsx("card",{"gap":3},
      __dil.jsx("label",null,__dilConstants["498"]),
      __dilSafe(()=>(__dil.jsx("select",{"value":form23,"onChange":setForm23,"options":forms23.map((f,i)=>({label:f.name,value:String(i)}))})),null),
      __dil.jsx("box",{"background":"surface-secondary","radius":"md","padding":3,"align":"center"},
      __dilSafe(()=>(__dil.jsx("title",{"size":"xl"},f23.p[0])),null),
      __dilSafe(()=>(__dil.jsx("title",{"size":"xl"},f23.p[1])),null),
      __dil.jsx("divider",null),
      __dil.jsx("title",{"size":"xl"},__dilConstants["499"],
      __dilSafe(()=>(f23.c),null))),
      __dil.jsx("table",null,
      __dil.jsx("table-row",null,
      __dilSafe(()=>((["P","Q",f23.p[0],f23.p[1],f23.c,"Контрпример"]).map((h)=>__dilSafe(()=>(__dil.jsx("table-cell",null,
      __dilSafe(()=>(__dil.jsx("text",{"weight":"medium","size":"xs"},h)),null))),null))),[])),
      __dilSafe(()=>((rows23).map((r)=>__dilSafe(()=>(__dil.jsx("table-row",null,
      __dilSafe(()=>(([r.p,r.q,r.a,r.b,r.c]).map((v)=>__dilSafe(()=>(__dil.jsx("table-cell",null,
      __dilSafe(()=>(__dil.jsx("text",{"color":r.counter?"danger":"default"},v?"1":"0")),null))),null))),[]),
      __dil.jsx("table-cell",null,(__dilSafe(()=>(r.counter),false))?__dil.jsx("text",{"color":"danger","weight":"medium"},__dilConstants["500"]):__dil.jsx("text",{"color":"tertiary"},__dilConstants["501"])))),null))),[])),
      __dil.jsx("row",{"align":"center"},
      __dilSafe(()=>(__dil.jsx("icon",{"name":valid23?"check-circle":"x-circle","color":valid23?"success":"danger","size":"lg"})),null),
      __dil.jsx("text",null,
      __dilSafe(()=>(__dil.jsx("bold",null,valid23?"Логически правильное рассуждение":"Логически неправильное рассуждение")),null))),
      __dilSafe(()=>(f23.ex),null),
      __dil.jsx("caption",null,__dilConstants["502"])),
    "lesson23-185": __dil.jsx("card",{"gap":4},
      __dil.jsx("caption",null,__dilConstants["526"]),
      __dil.jsx("box",{"gap":1},
      __dil.jsx("row",null,
      __dil.jsx("text",null,
      __dil.jsx("label",null,__dilConstants["527"]),
      __dil.jsx("spacer",null),
      __dil.jsx("bold",null,
      __dilSafe(()=>(investment23),null),__dilConstants["528"]))),
      __dilSafe(()=>(__dil.jsx("slider",{"min":0,"max":50,"step":1,"value":investment23,"onChange":setInvestment23})),null)),
      __dil.jsx("box",{"gap":1},
      __dil.jsx("row",null,
      __dil.jsx("text",null,
      __dil.jsx("label",null,__dilConstants["529"]),
      __dil.jsx("spacer",null),
      __dil.jsx("bold",null,
      __dilSafe(()=>(wear23),null),__dilConstants["530"]))),
      __dilSafe(()=>(__dil.jsx("slider",{"min":0,"max":30,"step":1,"value":wear23,"onChange":setWear23})),null)),
      __dil.jsx("box",{"gap":1},
      __dil.jsx("row",null,
      __dil.jsx("text",null,
      __dil.jsx("label",null,__dilConstants["531"]),
      __dil.jsx("spacer",null),
      __dilSafe(()=>(__dil.jsx("bold",null,productivity23.toFixed(2).replace(".",","))),null))),
      __dilSafe(()=>(__dil.jsx("slider",{"min":0.1,"max":1,"step":0.05,"value":productivity23,"onChange":setProductivity23})),null)),
      __dil.jsx("box",{"gap":1},
      __dil.jsx("row",null,
      __dil.jsx("text",null,
      __dil.jsx("label",null,__dilConstants["532"]),
      __dil.jsx("spacer",null),
      __dilSafe(()=>(__dil.jsx("bold",null,periods23)),null))),
      __dilSafe(()=>(__dil.jsx("slider",{"min":5,"max":30,"step":1,"value":periods23,"onChange":setPeriods23})),null)),
      __dil.jsx("divider",null),
      __dil.jsx("svg",{"viewBox":__dilConstants["533"],"width":__dilConstants["534"]},
      __dilSafe(()=>(([0,.25,.5,.75,1]).map((k)=>__dilSafe(()=>(__dil.jsx(__dil.Fragment,null,
      __dilSafe(()=>(__dil.jsx("path",{"d":`M48 ${170-k*150} H325`,"stroke":__dilConstants["535"],"strokeOpacity":__dilConstants["536"],"strokeDasharray":__dilConstants["537"]})),null),
      __dilSafe(()=>(__dil.jsx("text",{"x":__dilConstants["538"],"y":174-k*150,"textAnchor":__dilConstants["539"],"fontSize":__dilConstants["540"],"fill":__dilConstants["541"]},Math.round(maxCapital23*k).toLocaleString("ru-RU"))),null))),null))),[]),
      __dil.jsx("path",{"d":__dilConstants["542"],"stroke":__dilConstants["543"],"strokeOpacity":__dilConstants["544"],"fill":__dilConstants["545"]}),
      __dilSafe(()=>(__dil.jsx("path",{"d":`M48 ${170-100/maxCapital23*150} H325`,"stroke":__dilConstants["546"],"strokeWidth":__dilConstants["547"],"strokeDasharray":__dilConstants["548"]})),null),
      __dilSafe(()=>(__dil.jsx("path",{"d":`M48 170 L${capital23.map((v,i)=>`${48+i/periods23*277} ${170-v/maxCapital23*150}`).join(" L")} L325 170 Z`,"fill":__dilConstants["549"],"fillOpacity":__dilConstants["550"]})),null),
      __dilSafe(()=>(__dil.jsx("polyline",{"points":capital23.map((v,i)=>`${48+i/periods23*277},${170-v/maxCapital23*150}`).join(" "),"fill":__dilConstants["551"],"stroke":__dilConstants["552"],"strokeWidth":__dilConstants["553"]})),null),
      __dilSafe(()=>(([0,Math.floor(periods23/2),periods23]).map((t)=>__dilSafe(()=>(__dilSafe(()=>(__dil.jsx("text",{"x":48+t/periods23*277,"y":__dilConstants["554"],"fontSize":__dilConstants["555"],"textAnchor":__dilConstants["556"],"fill":__dilConstants["557"]},t)),null)),null))),[]),
      __dil.jsx("text",{"x":__dilConstants["558"],"y":__dilConstants["559"],"fontSize":__dilConstants["560"],"textAnchor":__dilConstants["561"],"fill":__dilConstants["562"]},__dilConstants["563"])),
      __dil.jsx("row",{"wrap":"wrap","gap":3},
      __dil.jsx("row",{"align":"center","gap":1},
      __dil.jsx("box",{"size":"10px","background":"#658aa6"}),
      __dil.jsx("caption",null,__dilConstants["564"])),
      __dil.jsx("row",{"align":"center","gap":1},
      __dil.jsx("box",{"size":"10px","background":"#b99a6e"}),
      __dil.jsx("caption",null,__dilConstants["565"]))),
      __dil.jsx("grid",{"columns":2},
      __dil.jsx("grid-item",null,
      __dil.jsx("caption",null,__dilConstants["566"]),
      __dilSafe(()=>(__dil.jsx("title",{"size":"2xl","tabularNums":true},capital23[periods23].toLocaleString("ru-RU",{maximumFractionDigits:1}))),null),
      __dil.jsx("caption",null,__dilConstants["567"])),
      __dil.jsx("grid-item",null,
      __dil.jsx("caption",null,__dilConstants["568"]),
      __dil.jsx("title",{"size":"2xl","tabularNums":true},
      __dilSafe(()=>(growth23>=1?"+":""),null),
      __dilSafe(()=>(((growth23-1)*100).toFixed(1).replace(".",",")),null),__dilConstants["569"]))),
      __dil.jsx("divider",null),(__dilSafe(()=>(Math.abs(growth23-1)<0.000001),false))?__dilConstants["570"]:(__dilSafe(()=>(growth23>1),false))?__dilConstants["571"]:__dilConstants["572"],
      __dilSafe(()=>(__dil.jsx("button",{"block":true,"variant":"outline","onClick":()=>{setInvestment23(25);setWear23(10);setProductivity23(0.6);setPeriods23(20)}},__dilConstants["573"])),null)),
    "lesson23-222": __dil.jsx("card",{"gap":3},
      __dil.jsx("row",{"align":"center"},
      __dil.jsx("caption",null,__dilConstants["628"],
      __dilSafe(()=>(Object.keys(answers23).length),null),__dilConstants["629"],
      __dilSafe(()=>(tasks23.length),null)),
      __dil.jsx("spacer",null),
      __dil.jsx("caption",null,__dilConstants["630"],
      __dilSafe(()=>(tasks23.filter((q,i)=>answers23[i]===String(q.a)).length),null))),
      __dil.jsx("box",{"height":"5px","radius":"full","background":"surface-tertiary","clip":true},
      __dilSafe(()=>(__dil.jsx("box",{"height":"5px","width":`${Object.keys(answers23).length/tasks23.length*100}%`,"background":"#658aa6"})),null)),
      __dilSafe(()=>((tasks23).map((q,i)=>__dilSafe(()=>(__dil.jsx(__dil.Fragment,null,
      __dil.jsx("box",{"gap":2},
      __dil.jsx("text",null,
      __dil.jsx("bold",null,
      __dilSafe(()=>(i+1),null),__dilConstants["631"],
      __dilSafe(()=>(q.q),null))),
      __dilSafe(()=>(__dil.jsx("radio-group",{"direction":"col","value":answers23[i]??"","onChange":v=>setAnswers23(old=>({...old,[i]:v}))},
      __dilSafe(()=>((q.o).map((opt,j)=>__dilSafe(()=>(__dilSafe(()=>(__dil.jsx("radio",{"value":String(j)},opt)),null)),null))),[]))),null),(__dilSafe(()=>(answers23[i]!==undefined),false))?__dil.jsx("row",{"align":"start","gap":2},
      __dilSafe(()=>(__dil.jsx("icon",{"name":answers23[i]===String(q.a)?"check-circle":"x-circle","color":answers23[i]===String(q.a)?"success":"danger"})),null),
      __dil.jsx("box",{"flex":1},
      __dilSafe(()=>(__dil.jsx("text",{"size":"sm"},q.e)),null))):null),(__dilSafe(()=>(i<tasks23.length-1),false))?__dil.jsx("divider",null):null)),null))),[]),
      __dilSafe(()=>(__dil.jsx("button",{"variant":"outline","block":true,"onClick":()=>setAnswers23({})},__dilConstants["632"])),null)),
    "lesson23-226": __dil.jsx("card",{"gap":3},
      __dil.jsx("caption",null,__dilConstants["636"]),
      __dilSafe(()=>((evidence23).map((e,i)=>__dilSafe(()=>(__dil.jsx("box",{"gap":1},
      __dilSafe(()=>(__dil.jsx("checkbox",{"checked":ev23.includes(i),"onChange":v=>setEv23(old=>v?[...old,i]:old.filter(x=>x!==i))},e.t)),null),(__dilSafe(()=>(ev23.includes(i)),false))?__dilSafe(()=>(__dil.jsx("caption",null,e.e)),null):null)),null))),[]),
      __dil.jsx("divider",null),
      __dil.jsx("text",null,
      __dil.jsx("bold",null,__dilConstants["637"])),
      __dilSafe(()=>((hypotheses23).map((h,i)=>__dilSafe(()=>(__dil.jsx("box",{"gap":1},
      __dil.jsx("row",null,
      __dilSafe(()=>(__dil.jsx("text",{"size":"sm"},h)),null),
      __dil.jsx("spacer",null),
      __dil.jsx("text",{"tabularNums":true,"weight":"medium"},
      __dilSafe(()=>(points23[i]>0?"+":""),null),
      __dilSafe(()=>(points23[i]),null))),
      __dil.jsx("box",{"direction":"row","height":"18px","gap":0,"radius":"sm","clip":true},
      __dil.jsx("box",{"flex":1,"background":"surface-tertiary","direction":"row","justify":"end"},(__dilSafe(()=>(points23[i]<0),false))?__dilSafe(()=>(__dil.jsx("box",{"background":"#b46b56","height":"18px","width":`${Math.min(100,-points23[i]/7*100)}%`})),null):null),
      __dil.jsx("box",{"width":"1px","background":"#888888"}),
      __dil.jsx("box",{"flex":1,"background":"surface-tertiary"},(__dilSafe(()=>(points23[i]>0),false))?__dilSafe(()=>(__dil.jsx("box",{"background":"#658aa6","height":"18px","width":`${Math.min(100,points23[i]/7*100)}%`})),null):null)))),null))),[]),
      __dil.jsx("row",{"justify":"between"},
      __dil.jsx("caption",null,__dilConstants["638"]),
      __dil.jsx("caption",null,__dilConstants["639"])),
      __dil.jsx("caption",null,__dilConstants["640"]),
      __dilSafe(()=>(__dil.jsx("button",{"block":true,"variant":"outline","onClick":()=>setEv23([])},__dilConstants["641"])),null)),
    "lesson23-232": __dil.jsx("card",{"gap":3},
      __dil.jsx("box",{"gap":1},
      __dil.jsx("label",null,__dilConstants["647"]),
      __dilSafe(()=>(__dil.jsx("input",{"value":subject23,"onChange":setSubject23,"placeholder":__dilConstants["648"]})),null)),
      __dil.jsx("text",null,
      __dil.jsx("bold",null,__dilConstants["649"])),
      __dilSafe(()=>((stages23).map((s,i)=>__dilSafe(()=>(__dilSafe(()=>(__dil.jsx("checkbox",{"checked":done23.includes(i),"onChange":v=>setDone23(old=>v?[...old,i]:old.filter(n=>n!==i))},s.t)),null)),null))),[]),
      __dil.jsx("box",{"gap":1},
      __dil.jsx("label",null,__dilConstants["650"]),
      __dilSafe(()=>(__dil.jsx("textarea",{"value":extra23,"onChange":setExtra23,"rows":3,"placeholder":__dilConstants["651"]})),null)),
      __dil.jsx("divider",null),
      __dil.jsx("text",null,
      __dil.jsx("bold",null,__dilConstants["652"])),
      __dil.jsx("box",{"background":"surface-secondary","padding":3,"radius":"md"},
      __dilSafe(()=>(__dil.jsx("text",{"preserveWhitespace":true,"size":"sm"},protocol23)),null)),
      __dil.jsx("row",{"wrap":"wrap"},
      __dilSafe(()=>(__dil.jsx("button",{"variant":"outline","onClick":()=>setDone23(stages23.map((s,i)=>i))},__dilConstants["653"])),null),
      __dilSafe(()=>(__dil.jsx("button",{"disabled":done23.length===0,"onClick":()=>GenUI.copy(protocol23)},
      __dil.jsx("icon",{"name":"copy","size":"sm"}),__dilConstants["654"])),null)))
  };
}
// Reuse existing controls so keyboard focus, pointer drag, and text selection survive updates.
function patch(current, next) {
  if (current.nodeName !== next.nodeName) {
    current.replaceWith(next.cloneNode(true));
    return;
  }
  if (current.nodeType === Node.TEXT_NODE) {
    if (current.nodeValue !== next.nodeValue) current.nodeValue = next.nodeValue;
    return;
  }
  const isControl = current.matches('input, select, textarea');
  const value = isControl && next.value;
  const checked = current.matches('input[type="checkbox"], input[type="radio"]') && next.checked;
  for (const { name, namespaceURI, localName } of Array.from(current.attributes)) {
    if (!next.hasAttributeNS(namespaceURI, localName)) current.removeAttributeNS(namespaceURI, localName);
  }
  for (const { name, namespaceURI, localName, value } of Array.from(next.attributes)) {
    if (current.getAttributeNS(namespaceURI, localName) !== value) current.setAttributeNS(namespaceURI, name, value);
  }
  const children = Array.from(next.childNodes);
  children.forEach((child, index) => {
    if (current.childNodes[index]) patch(current.childNodes[index], child);
    else current.append(child.cloneNode(true));
  });
  while (current.childNodes.length > children.length) current.lastChild.remove();
  if (isControl && current.value !== value) current.value = value;
  if (current.matches('input[type="checkbox"], input[type="radio"]')) current.checked = checked;
}
const widgets = [...document.querySelectorAll('[data-lesson-widget]')];
const actions = new Map();
const previous = new Map();
function update() {
  actions.clear();
  const models = lessonWidgets();
  for (const widget of widgets) {
    const markup = renderLessonNode(models[widget.id], widget.id, actions);
    if (previous.get(widget.id) === markup) continue;
    previous.set(widget.id, markup);
    const next = widget.cloneNode(false);
    next.innerHTML = markup;
    patch(widget, next);
  }
}
update();
for (const type of ['click', 'change', 'input']) {
  document.addEventListener(type, async (event) => {
    const control = event.target.closest('[data-action]');
    const action = control && actions.get(control.dataset.action);
    if (!action || action.event !== type) return;
    const value = action.value === 'number' ? control.valueAsNumber : control[action.value];
    try {
      await action.callback(value);
      update();
    } catch (error) {
      console.error(error);
    }
  });
}

})();
