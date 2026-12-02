(() => {
'use strict';
// Формулы и параметры лабораторий перенесены из исходного занятия.
const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

function createRenderer(math, handlers, staticPreview = false) {
  const fragment = Symbol('fragment');
  const svgTags = new Set(['svg', 'path', 'line', 'ellipse', 'circle', 'rect', 'marker', 'defs', 'polyline']);
  const element = (tag, attributes, content) => {
    const attrs = Object.entries(attributes).filter(([, value]) => value != null && value !== false)
      .map(([name, value]) => ' ' + name + (value === true ? '' : '="' + escapeHTML(value) + '"')).join('');
    const open = '<' + tag + attrs + '>';
    return /^(input|hr)$/.test(tag) ? open : open + content + '</' + tag + '>';
  };

  function findLabel(node) {
    if (!node || typeof node !== 'object') return '';
    if (node.tag === 'label') return node.children.join('');
    return (Array.isArray(node) ? node : node.children || []).map(findLabel).find(Boolean) || '';
  }

  function render(node, inSvg = false, context = {}) {
    if (node == null || typeof node === 'boolean') return '';
    if (Array.isArray(node)) {
      let label = context.label;
      return node.map(item => {
        if (item?.tag === 'row') label = findLabel(item) || label;
        return render(item, inSvg, { ...context, label });
      }).join('');
    }
    if (typeof node !== 'object') return escapeHTML(node);
    const { tag, props, children } = node;
    if (typeof tag === 'symbol') return render(children, inSvg, context);

    if (svgTags.has(tag) || (inSvg && tag === 'text')) {
      const attributes = {};
      for (const [name, value] of Object.entries(props)) {
        if (name === 'key' || typeof value === 'object' || typeof value === 'function') continue;
        attributes[/^(viewBox|markerWidth|markerHeight|refX|refY|preserveAspectRatio|markerUnits)$/.test(name)
          ? name : name.replace(/[A-Z]/g, letter => '-' + letter.toLowerCase())] = value;
      }
      if (staticPreview && tag === 'path' && typeof attributes.d === 'string' && attributes.d.length > 20000) {
        if (attributes.d.includes('h.55')) {
          attributes.d = (attributes.d.match(/M[^M]+/g) || []).filter((_, index) => index % 4 === 0).join('');
        }
      }
      if (tag === 'svg') attributes.role = 'img';
      return element(tag, attributes, render(children, true));
    }

    const control = callback => {
      handlers.push(callback);
      return { 'data-control': handlers.length - 1 };
    };
    if (tag === 'radio-group') {
      const group = control(props.onChange)['data-control'];
      return element('div', { role: 'group', class: 'l18-options' }, render(children, false, { group, value: props.value }));
    }

    const body = render(children, false, context);
    switch (tag) {
      case 'title': return element('h4', {}, body);
      case 'text': return element(props.inline ? 'span' : 'p', {}, body);
      case 'bold': return element('strong', {}, body);
      case 'italic': return element('em', {}, body);
      case 'caption': return element('p', { class: 'l17-caption' }, body);
      case 'label': return element('span', { class: 'l18-label' }, body);
      case 'box': return element('div', { class: props.border ? 'l17-panel' : 'l18-box' }, body);
      case 'card': return element('div', { class: 'l17-panel' }, body);
      case 'grid': return element('div', { class: 'l17-flex' }, body);
      case 'grid-item': return element('div', {}, body);
      case 'row': return element('div', { class: 'l18-row' }, body);
      case 'spacer': return '';
      case 'divider': return '<hr>';
      case 'icon': return props.name === 'arrow-down' ? '↓' : '';
      case 'list': return element(props.marker === 'number' ? 'ol' : 'ul', {}, body);
      case 'list-item': return element('li', {}, body);
      case 'table': return element('div', { class: 'l18-table' }, element('table', {}, body));
      case 'table-row': return element('tr', {}, body);
      case 'table-cell': return element(props.header ? 'th' : 'td', {}, body);
      case 'math': {
        const fallback = escapeHTML(props.value).replace(/\^\{(-?\d+)\}/g, '<sup>$1</sup>');
        const formula = math[(props.block ? 'b:' : 'i:') + props.value] || fallback;
        return props.block ? element('div', { class: 'l18-equation' }, formula) : formula;
      }
      case 'slider': return element('input', {
        type: 'range', min: props.min, max: props.max, step: props.step,
        value: props.value, 'aria-label': context.label || 'Параметр модели',
        ...control(props.onChange),
      }, '');
      case 'checkbox': return element('label', {}, element('input', {
        type: 'checkbox', checked: !!props.checked, ...control(props.onChange),
      }, '') + ' ' + body);
      case 'radio': return element('label', {}, element('input', {
        type: 'radio', name: 'options-' + context.group, value: props.value,
        checked: props.value === context.value, 'data-control': context.group,
      }, '') + ' ' + body);
      case 'segmented-control': {
        const callback = control(props.onChange);
        return element('div', { class: 'l18-row' }, props.options.map(option => element('button', {
          type: 'button', value: option.value, 'aria-pressed': String(option.value === props.value), ...callback,
        }, escapeHTML(option.label))).join(''));
      }
      case 'button':
      case 'pressable': return element('button', {
        type: 'button', disabled: !!props.disabled,
        'aria-pressed': props.variant === 'solid' ? 'true' : null,
        ...control(props.onClick),
      }, body.replace(/<\/?p>/g, ''));
      default: throw new Error('Неизвестный элемент занятия ' + tag);
    }
  }

  return { render, jsx: (tag, props, ...children) => ({ tag, props: props || {}, children }), fragment };
}

function __dilSafe(evaluate, failureValue) { try { return evaluate(); } catch { return failureValue; } }
const constants = {
  "188": "Исходное воздействие x",
  "189": "0 0 340 235",
  "190": "100%",
  "191": "currentColor",
  "192": ".09",
  "193": "27",
  "194": "end",
  "195": "10",
  "196": "currentColor",
  "197": "220",
  "198": "middle",
  "199": "10",
  "200": "currentColor",
  "201": "M35 12 V205 H325",
  "202": "none",
  "203": "currentColor",
  "204": ".4",
  "205": "none",
  "206": "2.5",
  "207": "4.5",
  "208": "white",
  "209": "1",
  "210": "currentColor",
  "211": ".4",
  "212": "4 4",
  "213": "Восстановить исходное значение",
  "415": "Параметр роста r",
  "416": "Начальное состояние x₀",
  "417": "Количество поколений",
  "418": "0 0 340 240",
  "419": "100%",
  "420": "currentColor",
  "421": ".12",
  "422": "27",
  "423": "end",
  "424": "currentColor",
  "425": "10",
  "426": "M34 15 V203 H327",
  "427": "currentColor",
  "428": ".4",
  "429": "none",
  "430": "none",
  "431": "#648db1",
  "432": "1.7",
  "433": "round",
  "434": "219",
  "435": "10",
  "436": "middle",
  "437": "currentColor",
  "438": "324",
  "439": "235",
  "440": "end",
  "441": "10",
  "442": "currentColor",
  "443": "Поколение",
  "444": "Выберите один из характерных режимов поведения системы.",
  "445": "Последние восемь вычисленных состояний",
  "446": "Восстановить исходные условия",
  "533": [
    {
      "label": "Общий вид",
      "value": "full"
    },
    {
      "label": "Удвоение",
      "value": "cascade"
    },
    {
      "label": "Окно периода 3",
      "value": "window"
    }
  ],
  "534": "0 0 400 295",
  "535": "100%",
  "536": "currentColor",
  "537": ".09",
  "538": "33",
  "539": "10",
  "540": "end",
  "541": "currentColor",
  "542": "#648db1",
  "543": ".7",
  "544": ".48",
  "545": "none",
  "546": "M42 16 V258 H385",
  "547": "currentColor",
  "548": ".5",
  "549": "none",
  "550": "276",
  "551": "middle",
  "552": "9.5",
  "553": "currentColor",
  "554": "#c58d53",
  "555": "1.5",
  "556": "4 3",
  "557": "388",
  "558": "290",
  "559": "12",
  "560": "currentColor",
  "561": "r",
  "562": "29",
  "563": "13",
  "564": "12",
  "565": "currentColor",
  "566": "x",
  "567": "Исследуемый параметр",
  "568": "0 0 340 115",
  "569": "100%",
  "570": "M10 100 H330",
  "571": "currentColor",
  "572": ".25",
  "573": "#c58d53",
  "574": "1.5",
  "575": "none",
  "576": "Внизу показаны сто последовательных состояний системы при выбранном значении параметра после 600 предварительных итераций.",
  "616": "Параметр r",
  "617": "Начальное различие",
  "618": "Количество итераций",
  "619": "Система A",
  "620": "Система B",
  "621": "0 0 340 220",
  "622": "100%",
  "623": "currentColor",
  "624": ".09",
  "625": "24",
  "626": "10",
  "627": "end",
  "628": "currentColor",
  "629": "M32 12 V191 H328",
  "630": "currentColor",
  "631": ".4",
  "632": "none",
  "633": "currentColor",
  "634": ".4",
  "635": "4 3",
  "636": "#648db1",
  "637": "1.8",
  "638": "none",
  "639": "#c58d53",
  "640": "1.6",
  "641": "4 2",
  "642": "none",
  "643": "207",
  "644": "10",
  "645": "middle",
  "646": "currentColor",
  "647": "Абсолютное различие состояний",
  "648": "0 0 340 155",
  "649": "100%",
  "650": "currentColor",
  "651": ".12",
  "652": "24",
  "653": "end",
  "654": "10",
  "655": "currentColor",
  "656": "M32 12 V130 H327",
  "657": "currentColor",
  "658": ".4",
  "659": "none",
  "660": "none",
  "661": "#a27d9f",
  "662": "1.8",
  "663": "M32 118.5 H326",
  "664": "#a27d9f",
  "665": ".65",
  "666": "4 3",
  "667": "Начальное различие",
  "668": "Первое различие ≥ 0,1",
  "669": "Восстановить исходные условия",
  "753": "Показатель Ляпунова λ",
  "754": "Начальная погрешность",
  "755": "Допустимая погрешность",
  "756": "Расчётный горизонт прогнозирования",
  "757": " ед. времени",
  "758": "0 0 340 220",
  "759": "100%",
  "760": "35",
  "761": "12",
  "762": "176",
  "763": "#78966e",
  "764": ".08",
  "765": "12",
  "766": "176",
  "767": "#bc8655",
  "768": ".07",
  "769": "M35 12 V188 H327",
  "770": "currentColor",
  "771": ".4",
  "772": "none",
  "773": "M35 103 H325",
  "774": "#bc8655",
  "775": "1.3",
  "776": "5 4",
  "777": "39",
  "778": "95",
  "779": "10",
  "780": "#bc8655",
  "781": "Допустимая погрешность",
  "782": "#648db1",
  "783": "2.5",
  "784": "none",
  "785": "currentColor",
  "786": ".55",
  "787": "4 3",
  "788": "103",
  "789": "4",
  "790": "#648db1",
  "791": "204",
  "792": "10",
  "793": "middle",
  "794": "currentColor",
  "795": "В пределах допустимой погрешности",
  "796": "За пределами допустимой погрешности",
  "797": "Что произойдёт, если повысить точность первоначального измерения?",
  "798": "Повышение точности",
  "799": "Новый горизонт",
  "800": " раз",
  "801": "Модель учитывает только экспоненциальное распространение начальной погрешности. Другие источники ошибок прогноза здесь не рассматриваются.",
  "802": "Восстановить исходные условия",
  "884": "0 0 340 280",
  "885": "100%",
  "886": "M15 255 H325",
  "887": "currentColor",
  "888": ".12",
  "889": "1",
  "890": ".72",
  "891": "none",
  "892": "Параметр ρ",
  "893": "Угол обзора",
  "894": "°",
  "895": "Длина траектории",
  "896": "Равновесие",
  "897": "Хаотический режим",
  "898": "Численное решение системы Лоренца методом Рунге — Кутты четвёртого порядка. Начальное состояние (1, 1, 1), шаг интегрирования 0,005. На рисунке представлена проекция трёхмерной траектории.",
  "899": "Восстановить исходные условия",
  "1101": "Параметр системы r",
  "1102": "Неопределённость начального состояния",
  "1103": [
    {
      "label": "0,000001",
      "value": "0.000001"
    },
    {
      "label": "0,0001",
      "value": "0.0001"
    },
    {
      "label": "0,01",
      "value": "0.01"
    }
  ],
  "1104": "Глубина прогноза",
  "1105": "Показывать отдельные траектории",
  "1106": "0 0 340 240",
  "1107": "100%",
  "1108": "currentColor",
  "1109": ".1",
  "1110": "25",
  "1111": "end",
  "1112": "10",
  "1113": "currentColor",
  "1114": "#648db1",
  "1115": ".2",
  "1116": "none",
  "1117": "#648db1",
  "1118": ".7",
  "1119": ".21",
  "1120": "none",
  "1121": "#bc8655",
  "1122": "1.6",
  "1123": "M32 15 V207 H328",
  "1124": "none",
  "1125": "currentColor",
  "1126": ".4",
  "1127": "224",
  "1128": "middle",
  "1129": "10",
  "1130": "currentColor",
  "1131": "Диапазон 31 расчёта",
  "1132": "Центральная траектория",
  "1133": "Диапазон состояний в конце прогнозируемого периода",
  "1134": " — ",
  "1135": "Показан диапазон конечного набора расчётов, а не статистический доверительный интервал или гарантированная граница всех возможных состояний.",
  "1136": "Восстановить исходные условия",
  "1167": "Вероятность спада",
  "1168": "%",
  "1169": "Доля роста среди остальных исходов",
  "1170": "%",
  "1171": "%",
  "1172": "Минимально приемлемый результат",
  "1173": "Проект",
  "1174": "Ожидаемый результат",
  "1175": "Худший исход",
  "1176": "Допустим",
  "1177": "Максимальный ожидаемый результат среди проектов, удовлетворяющих ограничению",
  "1178": "Проект ",
  "1179": " — ",
  "1180": "Ни один проект не удовлетворяет установленному ограничению.",
  "1181": "Восстановить исходные условия",
  "1209": "Задание ",
  "1210": " из ",
  "1211": "Верно: ",
  "1212": " из ",
  "1213": "Назад",
  "1214": "Следующее задание",
  "1215": "Начать заново",
  "1218": " из 5",
  "1219": "0 0 340 200",
  "1220": "100%",
  "1221": "currentColor",
  "1222": ".1",
  "1223": "22",
  "1224": "end",
  "1225": "10",
  "1226": "currentColor",
  "1227": "M28 15 V171 H327",
  "1228": "currentColor",
  "1229": ".4",
  "1230": "none",
  "1231": "#648db1",
  "1232": "1.9",
  "1233": "none",
  "1234": "2",
  "1235": "#648db1",
  "1236": "327",
  "1237": "189",
  "1238": "end",
  "1239": "10",
  "1240": "currentColor",
  "1241": "Время",
  "1242": "Как лучше охарактеризовать наблюдаемое поведение?",
  "1243": "Приближение к ненулевому равновесию",
  "1244": "Периодическое движение",
  "1245": "Угасание",
  "1246": "Нерегулярное движение, природа которого требует проверки",
  "1247": "Назад",
  "1248": "Следующая система",
  "1249": "Начать заново",
  "1254": "Этапы исследования",
  "1255": " из 8",
  "1305": ". "
};
const math = {
  "i:r": "<math display=\"inline\" xmlns=\"http://www.w3.org/1998/Math/MathML\"><semantics><mi>r</mi><annotation encoding=\"application/x-tex\">r</annotation></semantics></math>",
  "i:x": "<math display=\"inline\" xmlns=\"http://www.w3.org/1998/Math/MathML\"><semantics><mi>x</mi><annotation encoding=\"application/x-tex\">x</annotation></semantics></math>"
};
const state = new Map();
const memo = [];
let memoIndex = 0;
let handlers;
const rendered = new Map();
let pending = false;
const DIL = {
  useState(initial, { key }) {
    if (!state.has(key)) state.set(key, initial);
    return [state.get(key), next => {
      state.set(key, typeof next === 'function' ? next(state.get(key)) : next);
      if (!pending) {
        pending = true;
        queueMicrotask(update);
      }
    }];
  },
  useMemo(calculate, dependencies) {
    const index = memoIndex++;
    if (!memo[index] || dependencies.some((item, i) => item !== memo[index].dependencies[i])) {
      memo[index] = { dependencies, value: calculate() };
    }
    return memo[index].value;
  },
  useConstants: () => constants,
  useAppData: () => ({}),
};

function update() {
  pending = false;
  memoIndex = 0;
  handlers = [];
  const renderer = createRenderer(math, handlers);
  const __dil = { jsx: renderer.jsx, Fragment: renderer.fragment };
  const active = document.activeElement;
  const activeLab = active?.closest('[data-lab]');
  const focusIndex = activeLab ? [...activeLab.querySelectorAll('[data-control]')].indexOf(active) : -1;
const __dilConstants=DIL.useConstants();const __dilModelDataBindings=DIL.useAppData((appData)=>appData.opGenui?.modelDataBindings??{});const [xx,setXx]=DIL.useState(3,{key:"xx"})
const funcs=__dilSafe(()=>([{name:"Линейная",formula:"y = 2x",color:"#648db1",f:x=>2*x},{name:"Квадратичная",formula:"y = x²",color:"#bd8650",f:x=>x*x},{name:"С насыщением",formula:"y = 20x / (x + 2)",color:"#78966e",f:x=>20*x/(x+2)}]),undefined)
const [rr,setRr]=DIL.useState(2.8,{key:"rr"})
const [initial,setInitial]=DIL.useState(0.2,{key:"initial"})
const [iterations,setIterations]=DIL.useState(80,{key:"iterations"})
const logSeries=DIL.useMemo(()=>{let a=[initial];for(let i=0;i<iterations;i++)a.push(rr*a[i]*(1-a[i]));return a},[rr,initial,iterations])
const [zoomB,setZoomB]=DIL.useState("full",{key:"zoomB"})
const [selB,setSelB]=DIL.useState(3.57,{key:"selB"})
const brange=__dilSafe(()=>(zoomB==="full"?[2.5,4]:zoomB==="cascade"?[3.4,3.65]:[3.8,3.9]),undefined)
const bifPoints=DIL.useMemo(()=>{let p=[];for(let j=0;j<=340;j++){let r=brange[0]+j/340*(brange[1]-brange[0]),x=.213;for(let i=0;i<600;i++)x=r*x*(1-x);for(let i=0;i<85;i++){x=r*x*(1-x);p.push(`M${(42+j/340*340).toFixed(2)} ${(258-x*236).toFixed(2)}h.55`)}}return p.join(" ")},[zoomB])
const [chaosR,setChaosR]=DIL.useState(4,{key:"chaosR"})
const [epsilon,setEpsilon]=DIL.useState(6,{key:"epsilon"})
const [stepsC,setStepsC]=DIL.useState(50,{key:"stepsC"})
const delta0=__dilSafe(()=>(10**(-epsilon)),undefined)
const trajectories=DIL.useMemo(()=>{let a=[.217],b=[.217+delta0];for(let i=0;i<stepsC;i++){a.push(chaosR*a[i]*(1-a[i]));b.push(chaosR*b[i]*(1-b[i]))}return {a,b,d:a.map((v,i)=>Math.abs(v-b[i]))}},[chaosR,delta0,stepsC])
const divergeAt=__dilSafe(()=>(trajectories.d.findIndex(v=>v>=.1)),undefined)
const [lyap,setLyap]=DIL.useState(0.5,{key:"lyap"})
const [prec,setPrec]=DIL.useState(6,{key:"prec"})
const [tol,setTol]=DIL.useState(0.1,{key:"tol"})
const errStart=__dilSafe(()=>(10**(-prec)),undefined)
const horizon=__dilSafe(()=>(Math.log(tol/errStart)/lyap),undefined)
const maxTime=__dilSafe(()=>(Math.max(10,Math.ceil(horizon*1.25/5)*5)),undefined)
const [rho,setRho]=DIL.useState(28,{key:"rho"})
const [rotation,setRotation]=DIL.useState(25,{key:"rotation"})
const [lorenzCount,setLorenzCount]=DIL.useState(12000,{key:"lorenzCount"})
const lorenz=DIL.useMemo(()=>{let p=[1,1,1],out=[];const f=([x,y,z])=>[10*(y-x),x*(rho-z)-y,x*y-8/3*z];const add=(a,b,k)=>a.map((v,i)=>v+b[i]*k);for(let i=0;i<14000;i++){let h=.005,k1=f(p),k2=f(add(p,k1,h/2)),k3=f(add(p,k2,h/2)),k4=f(add(p,k3,h));p=p.map((v,j)=>v+h*(k1[j]+2*k2[j]+2*k3[j]+k4[j])/6);if(i%4===0)out.push(p.slice())}return out},[rho])
const lorenzDisplay=__dilSafe(()=>(lorenz.slice(0,Math.floor(lorenzCount/4))),undefined)
const [ensR,setEnsR]=DIL.useState(3.9,{key:"ensR"})
const [ensUncertainty,setEnsUncertainty]=DIL.useState(0.0001,{key:"ensUncertainty"})
const [ensTime,setEnsTime]=DIL.useState(40,{key:"ensTime"})
const [showMembers,setShowMembers]=DIL.useState(true,{key:"showMembers"})
const ens=DIL.useMemo(()=>Array.from({length:31},(_,j)=>{let a=[.217+ensUncertainty*(j/15-1)];for(let i=0;i<ensTime;i++)a.push(ensR*a[i]*(1-a[i]));return a}),[ensR,ensUncertainty,ensTime])
const ranges=__dilSafe(()=>(Array.from({length:ensTime+1},(_,i)=>({lo:Math.min(...ens.map(a=>a[i])),hi:Math.max(...ens.map(a=>a[i]))}))),undefined)
const [pDown,setPDown]=DIL.useState(30,{key:"pDown"})
const [pUpShare,setPUpShare]=DIL.useState(50,{key:"pUpShare"})
const [minResult,setMinResult]=DIL.useState(0,{key:"minResult"})
const probabilities=__dilSafe(()=>([pDown/100,(1-pDown/100)*(1-pUpShare/100),(1-pDown/100)*pUpShare/100]),undefined)
const projects=__dilSafe(()=>([{name:"А",v:[-60,40,180]},{name:"Б",v:[10,50,90]},{name:"В",v:[25,35,45]}]),undefined)
const expected=__dilSafe(()=>(p=>p.v.reduce((s,v,i)=>s+v*probabilities[i],0)),undefined)
const admissible=__dilSafe(()=>(projects.filter(p=>Math.min(...p.v)>=minResult)),undefined)
const bestProject=__dilSafe(()=>(admissible.slice().sort((a,b)=>expected(b)-expected(a))[0]),undefined)
const tasks18=__dilSafe(()=>([{q:"Нам известны все законы движения системы. Следовательно, мы можем точно предсказать её состояние через любое время.",opts:["Смешение детерминированности и предсказуемости","Ошибка композиции","Подмена случайности вероятностью"],a:0,e:"Даже при знании законов развития ограниченная точность измерения начальных условий может сделать долгосрочный прогноз практически невозможным."},{q:"График изменения цен выглядит беспорядочно. Следовательно, экономика представляет собой математически хаотическую систему.",opts:["Корректное применение теории хаоса","Отождествление нерегулярности с хаосом","Ошибка деления"],a:1,e:"Нерегулярный график не позволяет установить механизм возникновения колебаний. Требуется дополнительное исследование динамики."},{q:"Количество покупателей увеличилось на 10 %. Следовательно, прибыль предприятия тоже увеличится на 10 %.",opts:["Необоснованное предположение о линейности","Эффект бабочки","Ошибка определения аттрактора"],a:0,e:"Прибыль зависит от расходов, среднего чека, производственных ограничений и других факторов. Пропорциональность не установлена."},{q:"Государство распалось. Следовательно, при имевшихся обстоятельствах оно не могло не распасться.",opts:["Корректная дедукция","Подмена осуществившегося исхода необходимым","Вероятностное обобщение"],a:1,e:"Осуществление события не доказывает его неизбежности. Необходимость исхода требует дополнительных оснований."},{q:"Вероятность события равна нулю. Следовательно, это событие логически невозможно.",opts:["Корректный вывод для любой вероятностной модели","Смешение нулевой вероятности и невозможности","Линейная экстраполяция"],a:1,e:"В непрерывных вероятностных моделях отдельные возможные исходы могут иметь нулевую вероятность."},{q:"Мы не можем предсказать точную температуру воздуха через несколько месяцев. Следовательно, научные прогнозы климатических характеристик бесполезны.",opts:["Необоснованный отказ от прогнозирования","Ошибка вычисления вероятности","Корректное применение эффекта бабочки"],a:0,e:"Невозможность предсказать отдельное состояние не исключает возможности изучения долгосрочных статистических характеристик."},{q:"Математическая модель содержит нелинейное уравнение. Следовательно, описываемая система обязательно хаотична.",opts:["Верное заключение","Смешение нелинейности и хаоса","Подмена понятия вероятности"],a:1,e:"Нелинейные системы могут обладать устойчивыми равновесиями и периодическими режимами. Нелинейность недостаточна для установления хаоса."},{q:"Наш расчёт показывает прибыль через десять лет в размере 123 456,78 единицы. Следовательно, прогноз точен до сотых долей единицы.",opts:["Ложная точность","Ошибка аналогии","Корректное математическое заключение"],a:0,e:"Количество знаков в результате вычисления не определяет достоверность исходных предположений и модели."}]),undefined)
const [taskAns18,setTaskAns18]=DIL.useState({},{key:"taskAns18"})
const [taskIdx18,setTaskIdx18]=DIL.useState(0,{key:"taskIdx18"})
const curr18=__dilSafe(()=>(tasks18[taskIdx18]),undefined)
const dynCases=__dilSafe(()=>([{name:"Система A",data:Array.from({length:40},(_,i)=>.7-.6*.84**i),a:0,e:"Последовательность приближается к стационарному значению 0,7."},{name:"Система Б",data:Array.from({length:40},(_,i)=>i%2===0?.3:.8),a:1,e:"Наблюдается регулярно повторяющийся цикл из двух состояний."},{name:"Система В",data:(()=>{let x=.217,a=[];for(let i=0;i<40;i++){a.push(x);x=4*x*(1-x)}return a})(),a:3,e:"Последовательность получена из хаотической логистической модели. Однако без знания правила её образования одного графика недостаточно для установления хаоса."},{name:"Система Г",data:Array.from({length:40},(_,i)=>.9*.87**i),a:2,e:"Наблюдается постепенное приближение к нулевому состоянию."},{name:"Система Д",data:Array.from({length:40},(_,i)=>[.2,.8,.4,.95][i%4]),a:1,e:"Наблюдается периодический цикл из четырёх состояний."}]),undefined)
const [caseIndex,setCaseIndex]=DIL.useState(0,{key:"caseIndex"})
const [caseAnswers,setCaseAnswers]=DIL.useState({},{key:"caseAnswers"})
const currentCase=__dilSafe(()=>(dynCases[caseIndex]),undefined)
const researchTasks18=__dilSafe(()=>(["Определите переменные, характеризующие состояние системы.","Укажите предполагаемые причинные связи между переменными.","Найдите положительные и отрицательные обратные связи.","Определите, какие зависимости могут оказаться нелинейными.","Установите, какие последствия правительственных решений могут проявляться с запаздыванием.","Предложите не менее трёх сценариев дальнейшего развития.","Укажите, какие данные необходимы для проверки модели.","Разграничьте обоснованные выводы, предположения и области неопределённости."]),undefined)
const [doneResearch18,setDoneResearch18]=DIL.useState({},{key:"doneResearch18"})
const questions18=__dilSafe(()=>([["Чем динамическая система отличается от статического описания объекта?","Динамическая модель содержит правила изменения состояния системы во времени, тогда как статическое описание характеризует состояние без обязательного указания механизма его изменения."],["Почему детерминированность не гарантирует предсказуемости?","Однозначность развития при точных начальных условиях не устраняет погрешностей измерения и их возможного экспоненциального роста."],["Всякая ли нелинейная система является хаотической?","Нет. Нелинейная система может обладать устойчивым равновесием, периодическими режимами и другими видами регулярного поведения."],["Чем сложность отличается от хаоса?","Сложность характеризует организацию системы и взаимодействие её элементов, хаос — определённый режим динамического поведения."],["Что показывает логистическое отображение?","Даже простая детерминированная модель способна при изменении одного параметра переходить от равновесия к периодическим циклам и хаотической динамике."],["Чем аттрактор отличается от отдельной траектории?","Траектория описывает конкретное развитие системы, а аттрактор представляет множество состояний, к которому приближаются траектории из некоторой области начальных состояний."],["Что такое бифуркация?","Качественное изменение динамического поведения системы при изменении её параметров."],["Каков смысл эффекта бабочки?","Малые различия начальных состояний некоторых систем способны со временем приводить к существенному расхождению траекторий."],["Почему повышение точности измерений не устраняет всех ограничений прогнозирования?","В хаотической системе малые погрешности могут расти экспоненциально. Кроме того, ошибки возникают из-за несовершенства модели и незнания внешних воздействий."],["Означает ли нулевая вероятность логическую невозможность события?","Нет. В непрерывной вероятностной модели конкретный возможный исход может иметь вероятность ноль."],["Доказывает ли теория хаоса непредсказуемость всех исторических процессов?","Нет. Её строгие результаты относятся к определённым математическим системам. Применимость соответствующих моделей к историческим явлениям необходимо обосновывать."],["Чем объяснение исторического события отличается от доказательства его неизбежности?","Объяснение устанавливает обстоятельства и механизмы возникновения события. Доказательство неизбежности требует исключить допустимые альтернативные исходы."],["Какие знания о системе сохраняют ценность за пределами горизонта точного прогнозирования?","Знания об области возможных состояний, статистических характеристиках, устойчивости, механизмах взаимодействия и условиях изменения динамических режимов."],["Что такое робастное решение?","Решение, сохраняющее приемлемые результаты при изменении существенных условий и не требующее чрезмерно точного прогноза."]]),undefined)
const [openQuestions18,setOpenQuestions18]=DIL.useState({},{key:"openQuestions18"})

  const blocks = [[58, __dil.jsx("card",{"gap":3},__dil.jsx("row",{"align":"center"},__dil.jsx("label",null,__dilConstants["188"]),__dil.jsx("spacer",null),__dilSafe(()=>(__dil.jsx("title",{"size":"lg","tabularNums":true},xx.toFixed(1))),null)),__dilSafe(()=>(__dil.jsx("slider",{"min":0,"max":6,"step":0.5,"value":xx,"onChange":setXx})),null),__dil.jsx("svg",{"viewBox":__dilConstants["189"],"width":__dilConstants["190"]},__dilSafe(()=>(([0,10,20,30,40]).map((n)=>__dilSafe(()=>(__dil.jsx(__dil.Fragment,null,__dilSafe(()=>(__dil.jsx("path",{"d":`M35 ${205-n*4.5} H321`,"stroke":__dilConstants["191"],"strokeOpacity":__dilConstants["192"]})),null),__dilSafe(()=>(__dil.jsx("text",{"x":__dilConstants["193"],"y":209-n*4.5,"textAnchor":__dilConstants["194"],"fontSize":__dilConstants["195"],"fill":__dilConstants["196"]},n)),null))),null))),[]),__dilSafe(()=>(([0,1,2,3,4,5,6]).map((n)=>__dilSafe(()=>(__dilSafe(()=>(__dil.jsx("text",{"x":35+n*47,"y":__dilConstants["197"],"textAnchor":__dilConstants["198"],"fontSize":__dilConstants["199"],"fill":__dilConstants["200"]},n)),null)),null))),[]),__dil.jsx("path",{"d":__dilConstants["201"],"fill":__dilConstants["202"],"stroke":__dilConstants["203"],"strokeOpacity":__dilConstants["204"]}),__dilSafe(()=>((funcs).map((f)=>__dilSafe(()=>(__dil.jsx(__dil.Fragment,null,__dilSafe(()=>(__dil.jsx("polyline",{"points":Array.from({length:121},(_,i)=>`${35+i/20*47},${205-f.f(i/20)*4.5}`).join(" "),"fill":__dilConstants["205"],"stroke":f.color,"strokeWidth":__dilConstants["206"]})),null),__dilSafe(()=>(__dil.jsx("circle",{"cx":35+xx*47,"cy":205-f.f(xx)*4.5,"r":__dilConstants["207"],"fill":f.color,"stroke":__dilConstants["208"],"strokeWidth":__dilConstants["209"]})),null))),null))),[]),__dilSafe(()=>(__dil.jsx("path",{"d":`M${35+xx*47} 12 V205`,"stroke":__dilConstants["210"],"strokeOpacity":__dilConstants["211"],"strokeDasharray":__dilConstants["212"]})),null)),__dilSafe(()=>((funcs).map((f)=>__dilSafe(()=>(__dil.jsx("row",{"align":"center"},__dilSafe(()=>(__dil.jsx("box",{"background":f.color,"size":"10px","radius":"sm"})),null),__dil.jsx("box",{"flex":1,"gap":0},__dil.jsx("text",null,__dilSafe(()=>(__dil.jsx("bold",null,f.name)),null)),__dilSafe(()=>(__dil.jsx("caption",null,f.formula)),null)),__dilSafe(()=>(__dil.jsx("title",{"size":"lg","tabularNums":true},f.f(xx).toFixed(2).replace(".",","))),null))),null))),[]),__dilSafe(()=>(__dil.jsx("button",{"block":true,"variant":"outline","onClick":()=>setXx(3)},__dilConstants["213"])),null))],
[96, __dil.jsx("card",{"gap":3},__dil.jsx("row",{"align":"center"},__dil.jsx("label",null,__dilConstants["415"]),__dil.jsx("spacer",null),__dilSafe(()=>(__dil.jsx("title",{"size":"xl","tabularNums":true},rr.toFixed(3).replace(".",","))),null)),__dilSafe(()=>(__dil.jsx("slider",{"min":0.5,"max":4,"step":0.005,"value":rr,"onChange":setRr})),null),__dil.jsx("row",{"align":"center"},__dil.jsx("label",null,__dilConstants["416"]),__dil.jsx("spacer",null),__dil.jsx("text",null,__dilSafe(()=>(__dil.jsx("bold",null,initial.toFixed(3).replace(".",","))),null))),__dilSafe(()=>(__dil.jsx("slider",{"min":0.01,"max":0.99,"step":0.01,"value":initial,"onChange":setInitial})),null),__dil.jsx("row",{"align":"center"},__dil.jsx("label",null,__dilConstants["417"]),__dil.jsx("spacer",null),__dil.jsx("text",null,__dilSafe(()=>(__dil.jsx("bold",null,iterations)),null))),__dilSafe(()=>(__dil.jsx("slider",{"min":20,"max":200,"step":20,"value":iterations,"onChange":setIterations})),null),__dil.jsx("svg",{"viewBox":__dilConstants["418"],"width":__dilConstants["419"]},__dilSafe(()=>(([0,.25,.5,.75,1]).map((n)=>__dilSafe(()=>(__dil.jsx(__dil.Fragment,null,__dilSafe(()=>(__dil.jsx("path",{"d":`M34 ${203-n*182} H326`,"stroke":__dilConstants["420"],"strokeOpacity":__dilConstants["421"]})),null),__dilSafe(()=>(__dil.jsx("text",{"x":__dilConstants["422"],"y":207-n*182,"textAnchor":__dilConstants["423"],"fill":__dilConstants["424"],"fontSize":__dilConstants["425"]},String(n).replace(".",","))),null))),null))),[]),__dil.jsx("path",{"d":__dilConstants["426"],"stroke":__dilConstants["427"],"strokeOpacity":__dilConstants["428"],"fill":__dilConstants["429"]}),__dilSafe(()=>(__dil.jsx("polyline",{"points":logSeries.map((v,i)=>`${34+i/iterations*290},${203-v*182}`).join(" "),"fill":__dilConstants["430"],"stroke":__dilConstants["431"],"strokeWidth":__dilConstants["432"],"strokeLinejoin":__dilConstants["433"]})),null),__dilSafe(()=>(([0,.25,.5,.75,1]).map((n)=>__dilSafe(()=>(__dilSafe(()=>(__dil.jsx("text",{"x":34+n*290,"y":__dilConstants["434"],"fontSize":__dilConstants["435"],"textAnchor":__dilConstants["436"],"fill":__dilConstants["437"]},Math.round(n*iterations))),null)),null))),[]),__dil.jsx("text",{"x":__dilConstants["438"],"y":__dilConstants["439"],"textAnchor":__dilConstants["440"],"fontSize":__dilConstants["441"],"fill":__dilConstants["442"]},__dilConstants["443"])),__dil.jsx("caption",null,__dilConstants["444"]),__dil.jsx("grid",{"columns":2,"gap":2},__dilSafe(()=>(([{r:0.8,t:"Угасание"},{r:2.8,t:"Равновесие"},{r:3.2,t:"Цикл периода 2"},{r:3.5,t:"Цикл периода 4"},{r:3.9,t:"Хаос"},{r:3.83,t:"Периодическое окно"}]).map((p)=>__dilSafe(()=>(__dil.jsx("grid-item",null,__dilSafe(()=>(__dil.jsx("button",{"block":true,"variant":Math.abs(rr-p.r)<.0001?"solid":"outline","color":"secondary","onClick":()=>setRr(p.r)},p.t)),null))),null))),[])),__dil.jsx("divider",null),__dil.jsx("caption",null,__dilConstants["445"]),__dil.jsx("grid",{"columns":4,"gap":1},__dilSafe(()=>((logSeries.slice(-8)).map((n)=>__dilSafe(()=>(__dil.jsx("grid-item",null,__dil.jsx("box",{"background":"surface-secondary","padding":2,"radius":"sm","align":"center"},__dilSafe(()=>(__dil.jsx("text",{"tabularNums":true,"size":"sm"},n.toFixed(4))),null)))),null))),[])),__dilSafe(()=>(__dil.jsx("button",{"block":true,"variant":"outline","onClick":()=>{setRr(2.8);setInitial(.2);setIterations(80)}},__dilConstants["446"])),null))],
[123, __dil.jsx("card",{"gap":3},__dilSafe(()=>(__dil.jsx("segmented-control",{"value":zoomB,"onChange":v=>{setZoomB(v);setSelB(v==="full"?3.57:v==="cascade"?3.57:3.83)},"options":__dilConstants["533"]})),null),__dil.jsx("svg",{"viewBox":__dilConstants["534"],"width":__dilConstants["535"]},__dilSafe(()=>(([0,.25,.5,.75,1]).map((n)=>__dilSafe(()=>(__dil.jsx(__dil.Fragment,null,__dilSafe(()=>(__dil.jsx("path",{"d":`M42 ${258-n*236} H382`,"stroke":__dilConstants["536"],"strokeOpacity":__dilConstants["537"]})),null),__dilSafe(()=>(__dil.jsx("text",{"x":__dilConstants["538"],"y":262-n*236,"fontSize":__dilConstants["539"],"textAnchor":__dilConstants["540"],"fill":__dilConstants["541"]},n)),null))),null))),[]),__dilSafe(()=>(__dil.jsx("path",{"d":bifPoints,"stroke":__dilConstants["542"],"strokeWidth":__dilConstants["543"],"strokeOpacity":__dilConstants["544"],"fill":__dilConstants["545"]})),null),__dil.jsx("path",{"d":__dilConstants["546"],"stroke":__dilConstants["547"],"strokeOpacity":__dilConstants["548"],"fill":__dilConstants["549"]}),__dilSafe(()=>(([0,.25,.5,.75,1]).map((n)=>__dilSafe(()=>(__dilSafe(()=>(__dil.jsx("text",{"x":42+n*340,"y":__dilConstants["550"],"textAnchor":__dilConstants["551"],"fontSize":__dilConstants["552"],"fill":__dilConstants["553"]},(brange[0]+n*(brange[1]-brange[0])).toFixed(3).replace(/0+$/,"").replace(/\.$/,""))),null)),null))),[]),__dilSafe(()=>(__dil.jsx("path",{"d":`M${42+(selB-brange[0])/(brange[1]-brange[0])*340} 17 V258`,"stroke":__dilConstants["554"],"strokeWidth":__dilConstants["555"],"strokeDasharray":__dilConstants["556"]})),null),__dil.jsx("text",{"x":__dilConstants["557"],"y":__dilConstants["558"],"fontSize":__dilConstants["559"],"fill":__dilConstants["560"]},__dilConstants["561"]),__dil.jsx("text",{"x":__dilConstants["562"],"y":__dilConstants["563"],"fontSize":__dilConstants["564"],"fill":__dilConstants["565"]},__dilConstants["566"])),__dil.jsx("row",{"align":"center"},__dil.jsx("label",null,__dilConstants["567"]),__dil.jsx("spacer",null),__dilSafe(()=>(__dil.jsx("title",{"size":"lg","tabularNums":true},selB.toFixed(4))),null)),__dilSafe(()=>(__dil.jsx("slider",{"min":brange[0],"max":brange[1],"step":0.0005,"value":selB,"onChange":setSelB})),null),__dil.jsx("svg",{"viewBox":__dilConstants["568"],"width":__dilConstants["569"]},__dil.jsx("path",{"d":__dilConstants["570"],"stroke":__dilConstants["571"],"strokeOpacity":__dilConstants["572"]}),__dilSafe(()=>(__dil.jsx("polyline",{"points":(()=>{let x=.213,a=[];for(let i=0;i<600;i++)x=selB*x*(1-x);for(let i=0;i<100;i++){x=selB*x*(1-x);a.push(`${10+i/99*320},${100-x*90}`)}return a.join(" ")})(),"stroke":__dilConstants["573"],"strokeWidth":__dilConstants["574"],"fill":__dilConstants["575"]})),null)),__dil.jsx("caption",null,__dilConstants["576"]))],
[144, __dil.jsx("card",{"gap":3},__dil.jsx("row",{"align":"center"},__dil.jsx("label",null,__dilConstants["616"]),__dil.jsx("spacer",null),__dilSafe(()=>(__dil.jsx("title",{"size":"lg","tabularNums":true},chaosR.toFixed(2))),null)),__dilSafe(()=>(__dil.jsx("slider",{"min":2.5,"max":4,"step":0.01,"value":chaosR,"onChange":setChaosR})),null),__dil.jsx("row",{"align":"center"},__dil.jsx("label",null,__dilConstants["617"]),__dil.jsx("spacer",null),__dilSafe(()=>(__dil.jsx("math",{"value":`10^{-${epsilon}}`})),null)),__dilSafe(()=>(__dil.jsx("slider",{"min":2,"max":12,"step":1,"value":epsilon,"onChange":setEpsilon})),null),__dil.jsx("row",{"align":"center"},__dil.jsx("label",null,__dilConstants["618"]),__dil.jsx("spacer",null),__dilSafe(()=>(stepsC),null)),__dilSafe(()=>(__dil.jsx("slider",{"min":20,"max":100,"step":10,"value":stepsC,"onChange":setStepsC})),null),__dil.jsx("row",{"wrap":"wrap","gap":3},__dil.jsx("row",{"gap":1,"align":"center"},__dil.jsx("box",{"background":"#648db1","size":"10px","radius":"sm"}),__dil.jsx("caption",null,__dilConstants["619"])),__dil.jsx("row",{"gap":1,"align":"center"},__dil.jsx("box",{"background":"#c58d53","size":"10px","radius":"sm"}),__dil.jsx("caption",null,__dilConstants["620"]))),__dil.jsx("svg",{"viewBox":__dilConstants["621"],"width":__dilConstants["622"]},__dilSafe(()=>(([0,.25,.5,.75,1]).map((v)=>__dilSafe(()=>(__dil.jsx(__dil.Fragment,null,__dilSafe(()=>(__dil.jsx("path",{"d":`M32 ${191-v*175} H326`,"stroke":__dilConstants["623"],"strokeOpacity":__dilConstants["624"]})),null),__dilSafe(()=>(__dil.jsx("text",{"x":__dilConstants["625"],"y":195-v*175,"fontSize":__dilConstants["626"],"textAnchor":__dilConstants["627"],"fill":__dilConstants["628"]},v)),null))),null))),[]),__dil.jsx("path",{"d":__dilConstants["629"],"stroke":__dilConstants["630"],"strokeOpacity":__dilConstants["631"],"fill":__dilConstants["632"]}),(__dilSafe(()=>(divergeAt>=0),false))?__dilSafe(()=>(__dil.jsx("path",{"d":`M${32+divergeAt/stepsC*293} 12 V191`,"stroke":__dilConstants["633"],"strokeOpacity":__dilConstants["634"],"strokeDasharray":__dilConstants["635"]})),null):null,__dilSafe(()=>(__dil.jsx("polyline",{"points":trajectories.a.map((v,i)=>`${32+i/stepsC*293},${191-v*175}`).join(" "),"stroke":__dilConstants["636"],"strokeWidth":__dilConstants["637"],"fill":__dilConstants["638"]})),null),__dilSafe(()=>(__dil.jsx("polyline",{"points":trajectories.b.map((v,i)=>`${32+i/stepsC*293},${191-v*175}`).join(" "),"stroke":__dilConstants["639"],"strokeWidth":__dilConstants["640"],"strokeDasharray":__dilConstants["641"],"fill":__dilConstants["642"]})),null),__dilSafe(()=>(([0,.2,.4,.6,.8,1]).map((n)=>__dilSafe(()=>(__dilSafe(()=>(__dil.jsx("text",{"x":32+n*293,"y":__dilConstants["643"],"fontSize":__dilConstants["644"],"textAnchor":__dilConstants["645"],"fill":__dilConstants["646"]},Math.round(n*stepsC))),null)),null))),[])),__dil.jsx("text",null,__dil.jsx("bold",null,__dilConstants["647"])),__dil.jsx("svg",{"viewBox":__dilConstants["648"],"width":__dilConstants["649"]},__dilSafe(()=>(([0,.5,1]).map((n)=>__dilSafe(()=>(__dil.jsx(__dil.Fragment,null,__dilSafe(()=>(__dil.jsx("path",{"d":`M32 ${130-n*115} H326`,"stroke":__dilConstants["650"],"strokeOpacity":__dilConstants["651"]})),null),__dilSafe(()=>(__dil.jsx("text",{"x":__dilConstants["652"],"y":134-n*115,"textAnchor":__dilConstants["653"],"fontSize":__dilConstants["654"],"fill":__dilConstants["655"]},n)),null))),null))),[]),__dil.jsx("path",{"d":__dilConstants["656"],"stroke":__dilConstants["657"],"strokeOpacity":__dilConstants["658"],"fill":__dilConstants["659"]}),__dilSafe(()=>(__dil.jsx("polyline",{"points":trajectories.d.map((v,i)=>`${32+i/stepsC*293},${130-v*115}`).join(" "),"fill":__dilConstants["660"],"stroke":__dilConstants["661"],"strokeWidth":__dilConstants["662"]})),null),__dil.jsx("path",{"d":__dilConstants["663"],"stroke":__dilConstants["664"],"strokeOpacity":__dilConstants["665"],"strokeDasharray":__dilConstants["666"]})),__dil.jsx("grid",{"columns":2},__dil.jsx("grid-item",null,__dil.jsx("caption",null,__dilConstants["667"]),__dilSafe(()=>(__dil.jsx("title",{"size":"lg","tabularNums":true},delta0.toExponential(0))),null)),__dil.jsx("grid-item",null,__dil.jsx("caption",null,__dilConstants["668"]),__dilSafe(()=>(__dil.jsx("title",{"size":"lg","tabularNums":true},divergeAt<0?"Не достигнуто":divergeAt+"-я итерация")),null))),__dilSafe(()=>(__dil.jsx("button",{"block":true,"variant":"outline","onClick":()=>{setChaosR(4);setEpsilon(6);setStepsC(50)}},__dilConstants["669"])),null))],
[168, __dil.jsx("card",{"gap":3},__dil.jsx("row",{"align":"center"},__dil.jsx("text",null,__dil.jsx("label",null,__dilConstants["753"]),__dil.jsx("spacer",null),__dilSafe(()=>(__dil.jsx("bold",null,lyap.toFixed(2))),null))),__dilSafe(()=>(__dil.jsx("slider",{"min":0.1,"max":1.5,"step":0.05,"value":lyap,"onChange":setLyap})),null),__dil.jsx("row",{"align":"center"},__dil.jsx("label",null,__dilConstants["754"]),__dil.jsx("spacer",null),__dilSafe(()=>(__dil.jsx("math",{"value":`10^{-${prec}}`})),null)),__dilSafe(()=>(__dil.jsx("slider",{"min":2,"max":12,"step":1,"value":prec,"onChange":setPrec})),null),__dil.jsx("row",{"align":"center"},__dil.jsx("text",null,__dil.jsx("label",null,__dilConstants["755"]),__dil.jsx("spacer",null),__dilSafe(()=>(__dil.jsx("bold",null,tol.toFixed(2))),null))),__dilSafe(()=>(__dil.jsx("slider",{"min":0.05,"max":0.3,"step":0.05,"value":tol,"onChange":setTol})),null),__dil.jsx("divider",null),__dil.jsx("caption",null,__dilConstants["756"]),__dil.jsx("title",{"size":"2xl","tabularNums":true},__dilSafe(()=>(horizon.toFixed(2).replace(".",",")),null),__dilConstants["757"]),__dil.jsx("svg",{"viewBox":__dilConstants["758"],"width":__dilConstants["759"]},__dilSafe(()=>(__dil.jsx("rect",{"x":__dilConstants["760"],"y":__dilConstants["761"],"width":horizon/maxTime*290,"height":__dilConstants["762"],"fill":__dilConstants["763"],"fillOpacity":__dilConstants["764"]})),null),__dilSafe(()=>(__dil.jsx("rect",{"x":35+horizon/maxTime*290,"y":__dilConstants["765"],"width":(1-horizon/maxTime)*290,"height":__dilConstants["766"],"fill":__dilConstants["767"],"fillOpacity":__dilConstants["768"]})),null),__dil.jsx("path",{"d":__dilConstants["769"],"stroke":__dilConstants["770"],"strokeOpacity":__dilConstants["771"],"fill":__dilConstants["772"]}),__dil.jsx("path",{"d":__dilConstants["773"],"stroke":__dilConstants["774"],"strokeWidth":__dilConstants["775"],"strokeDasharray":__dilConstants["776"]}),__dil.jsx("text",{"x":__dilConstants["777"],"y":__dilConstants["778"],"fontSize":__dilConstants["779"],"fill":__dilConstants["780"]},__dilConstants["781"]),__dilSafe(()=>(__dil.jsx("polyline",{"points":Array.from({length:201},(_,i)=>{let t=i/200*maxTime;return `${35+i/200*290},${188-Math.min(175,errStart*Math.exp(lyap*t)/tol*85)}`}).join(" "),"stroke":__dilConstants["782"],"strokeWidth":__dilConstants["783"],"fill":__dilConstants["784"]})),null),__dilSafe(()=>(__dil.jsx("path",{"d":`M${35+horizon/maxTime*290} 12 V188`,"stroke":__dilConstants["785"],"strokeOpacity":__dilConstants["786"],"strokeDasharray":__dilConstants["787"]})),null),__dilSafe(()=>(__dil.jsx("circle",{"cx":35+horizon/maxTime*290,"cy":__dilConstants["788"],"r":__dilConstants["789"],"fill":__dilConstants["790"]})),null),__dilSafe(()=>(([0,.25,.5,.75,1]).map((n)=>__dilSafe(()=>(__dilSafe(()=>(__dil.jsx("text",{"x":35+n*290,"y":__dilConstants["791"],"fontSize":__dilConstants["792"],"textAnchor":__dilConstants["793"],"fill":__dilConstants["794"]},(maxTime*n).toFixed(1))),null)),null))),[])),__dil.jsx("row",{"align":"center"},__dil.jsx("box",{"size":"10px","background":"#78966e","radius":"sm"}),__dil.jsx("caption",null,__dilConstants["795"])),__dil.jsx("row",{"align":"center"},__dil.jsx("box",{"size":"10px","background":"#bc8655","radius":"sm"}),__dil.jsx("caption",null,__dilConstants["796"])),__dil.jsx("divider",null),__dil.jsx("caption",null,__dilConstants["797"]),__dil.jsx("table",null,__dil.jsx("table-row",null,__dil.jsx("table-cell",null,__dilConstants["798"]),__dil.jsx("table-cell",{"align":"end"},__dilConstants["799"])),__dilSafe(()=>(([1,10,100,1000000]).map((k)=>__dilSafe(()=>(__dil.jsx("table-row",null,__dil.jsx("table-cell",null,__dil.jsx("text",null,__dilSafe(()=>(k.toLocaleString("ru-RU")),null),__dilConstants["800"])),__dil.jsx("table-cell",{"align":"end"},__dilSafe(()=>(__dil.jsx("text",{"tabularNums":true},(Math.log(tol*k/errStart)/lyap).toFixed(2))),null)))),null))),[])),__dil.jsx("caption",null,__dilConstants["801"]),__dilSafe(()=>(__dil.jsx("button",{"block":true,"variant":"outline","onClick":()=>{setLyap(.5);setPrec(6);setTol(.1)}},__dilConstants["802"])),null))],
[191, __dil.jsx("card",{"gap":3},__dil.jsx("svg",{"viewBox":__dilConstants["884"],"width":__dilConstants["885"]},__dil.jsx("path",{"d":__dilConstants["886"],"stroke":__dilConstants["887"],"strokeOpacity":__dilConstants["888"]}),__dilSafe(()=>((Array.from({length:Math.ceil(lorenzDisplay.length/150)},(_,i)=>i)).map((k)=>__dilSafe(()=>(__dilSafe(()=>(__dil.jsx("polyline",{"points":lorenzDisplay.slice(Math.max(0,k*150-1),k*150+150).map(([x,y,z])=>{let a=rotation*Math.PI/180;return `${170+(x*Math.cos(a)+y*Math.sin(a))*4.15},${260-z*4.4+(x*Math.sin(a)-y*Math.cos(a))*.65}`}).join(" "),"stroke":k%2===0?"#648db1":"#7896b2","strokeWidth":__dilConstants["889"],"strokeOpacity":__dilConstants["890"],"fill":__dilConstants["891"]})),null)),null))),[])),__dil.jsx("row",{"align":"center"},__dil.jsx("label",null,__dilConstants["892"]),__dil.jsx("spacer",null),__dilSafe(()=>(__dil.jsx("title",{"size":"lg","tabularNums":true},rho)),null)),__dilSafe(()=>(__dil.jsx("slider",{"min":5,"max":45,"step":1,"value":rho,"onChange":setRho})),null),__dil.jsx("row",{"align":"center"},__dil.jsx("text",null,__dil.jsx("label",null,__dilConstants["893"]),__dil.jsx("spacer",null),__dilSafe(()=>(rotation),null),__dilConstants["894"])),__dilSafe(()=>(__dil.jsx("slider",{"min":-90,"max":90,"step":5,"value":rotation,"onChange":setRotation})),null),__dil.jsx("row",{"align":"center"},__dil.jsx("label",null,__dilConstants["895"]),__dil.jsx("spacer",null),__dilSafe(()=>(lorenzCount),null)),__dilSafe(()=>(__dil.jsx("slider",{"min":500,"max":14000,"step":500,"value":lorenzCount,"onChange":setLorenzCount})),null),__dil.jsx("row",null,__dilSafe(()=>(__dil.jsx("button",{"block":true,"variant":"outline","onClick":()=>setRho(10)},__dilConstants["896"])),null),__dilSafe(()=>(__dil.jsx("button",{"block":true,"variant":"outline","onClick":()=>setRho(28)},__dilConstants["897"])),null)),__dil.jsx("caption",null,__dilConstants["898"]),__dilSafe(()=>(__dil.jsx("button",{"block":true,"variant":"outline","onClick":()=>{setRho(28);setRotation(25);setLorenzCount(12000)}},__dilConstants["899"])),null))],
[264, __dil.jsx("card",{"gap":3},__dil.jsx("row",{"align":"center"},__dil.jsx("text",null,__dil.jsx("label",null,__dilConstants["1101"]),__dil.jsx("spacer",null),__dilSafe(()=>(__dil.jsx("bold",null,ensR.toFixed(2))),null))),__dilSafe(()=>(__dil.jsx("slider",{"min":2.5,"max":4,"step":0.01,"value":ensR,"onChange":setEnsR})),null),__dil.jsx("label",null,__dilConstants["1102"]),__dilSafe(()=>(__dil.jsx("segmented-control",{"value":String(ensUncertainty),"onChange":v=>setEnsUncertainty(Number(v)),"options":__dilConstants["1103"]})),null),__dil.jsx("row",{"align":"center"},__dil.jsx("label",null,__dilConstants["1104"]),__dil.jsx("spacer",null),__dilSafe(()=>(ensTime),null)),__dilSafe(()=>(__dil.jsx("slider",{"min":10,"max":100,"step":5,"value":ensTime,"onChange":setEnsTime})),null),__dilSafe(()=>(__dil.jsx("checkbox",{"checked":showMembers,"onChange":setShowMembers},__dilConstants["1105"])),null),__dil.jsx("svg",{"viewBox":__dilConstants["1106"],"width":__dilConstants["1107"]},__dilSafe(()=>(([0,.25,.5,.75,1]).map((n)=>__dilSafe(()=>(__dil.jsx(__dil.Fragment,null,__dilSafe(()=>(__dil.jsx("path",{"d":`M32 ${207-n*185} H325`,"stroke":__dilConstants["1108"],"strokeOpacity":__dilConstants["1109"]})),null),__dilSafe(()=>(__dil.jsx("text",{"x":__dilConstants["1110"],"y":211-n*185,"textAnchor":__dilConstants["1111"],"fontSize":__dilConstants["1112"],"fill":__dilConstants["1113"]},n)),null))),null))),[]),__dilSafe(()=>(__dil.jsx("path",{"d":"M"+ranges.map((p,i)=>`${32+i/ensTime*292},${207-p.hi*185}`).join(" L")+" L"+ranges.slice().reverse().map((p,i)=>`${32+(ensTime-i)/ensTime*292},${207-p.lo*185}`).join(" L")+" Z","fill":__dilConstants["1114"],"fillOpacity":__dilConstants["1115"]})),null),(__dilSafe(()=>(showMembers),false))?__dilSafe(()=>((ens).map((a)=>__dilSafe(()=>(__dilSafe(()=>(__dil.jsx("polyline",{"points":a.map((v,i)=>`${32+i/ensTime*292},${207-v*185}`).join(" "),"fill":__dilConstants["1116"],"stroke":__dilConstants["1117"],"strokeWidth":__dilConstants["1118"],"strokeOpacity":__dilConstants["1119"]})),null)),null))),[]):null,__dilSafe(()=>(__dil.jsx("polyline",{"points":ens[15].map((v,i)=>`${32+i/ensTime*292},${207-v*185}`).join(" "),"fill":__dilConstants["1120"],"stroke":__dilConstants["1121"],"strokeWidth":__dilConstants["1122"]})),null),__dil.jsx("path",{"d":__dilConstants["1123"],"fill":__dilConstants["1124"],"stroke":__dilConstants["1125"],"strokeOpacity":__dilConstants["1126"]}),__dilSafe(()=>(([0,.25,.5,.75,1]).map((n)=>__dilSafe(()=>(__dilSafe(()=>(__dil.jsx("text",{"x":32+n*292,"y":__dilConstants["1127"],"textAnchor":__dilConstants["1128"],"fontSize":__dilConstants["1129"],"fill":__dilConstants["1130"]},Math.round(n*ensTime))),null)),null))),[])),__dil.jsx("row",{"align":"center","wrap":"wrap"},__dil.jsx("box",{"size":"10px","background":"#648db155","radius":"sm"}),__dil.jsx("caption",null,__dilConstants["1131"]),__dil.jsx("box",{"size":"10px","background":"#bc8655","radius":"sm"}),__dil.jsx("caption",null,__dilConstants["1132"])),__dil.jsx("divider",null),__dil.jsx("caption",null,__dilConstants["1133"]),__dil.jsx("title",{"size":"xl","tabularNums":true},__dilSafe(()=>(ranges[ensTime].lo.toFixed(4)),null),__dilConstants["1134"],__dilSafe(()=>(ranges[ensTime].hi.toFixed(4)),null)),__dil.jsx("caption",null,__dilConstants["1135"]),__dilSafe(()=>(__dil.jsx("button",{"block":true,"variant":"outline","onClick":()=>{setEnsR(3.9);setEnsUncertainty(.0001);setEnsTime(40);setShowMembers(true)}},__dilConstants["1136"])),null))],
[280, __dil.jsx("card",{"gap":3},__dil.jsx("row",{"align":"center"},__dil.jsx("text",null,__dil.jsx("label",null,__dilConstants["1167"]),__dil.jsx("spacer",null),__dil.jsx("bold",null,__dilSafe(()=>(pDown),null),__dilConstants["1168"]))),__dilSafe(()=>(__dil.jsx("slider",{"min":0,"max":100,"step":5,"value":pDown,"onChange":setPDown})),null),__dil.jsx("row",{"align":"center"},__dil.jsx("text",null,__dil.jsx("label",null,__dilConstants["1169"]),__dil.jsx("spacer",null),__dil.jsx("bold",null,__dilSafe(()=>(pUpShare),null),__dilConstants["1170"]))),__dilSafe(()=>(__dil.jsx("slider",{"min":0,"max":100,"step":5,"value":pUpShare,"onChange":setPUpShare})),null),__dil.jsx("box",{"direction":"row","height":"23px","radius":"sm","clip":true,"gap":0},__dilSafe(()=>((probabilities).map((p,i)=>__dilSafe(()=>(__dilSafe(()=>(__dil.jsx("box",{"width":`${p*100}%`,"background":["#bd8650","#999999","#78966e"][i]})),null)),null))),[])),__dil.jsx("grid",{"columns":3,"gap":1},__dilSafe(()=>((["Спад","Стабильность","Рост"]).map((t,i)=>__dilSafe(()=>(__dil.jsx("grid-item",null,__dilSafe(()=>(__dil.jsx("caption",null,t)),null),__dil.jsx("text",null,__dil.jsx("bold",null,__dilSafe(()=>((probabilities[i]*100).toFixed(1)),null),__dilConstants["1171"])))),null))),[])),__dil.jsx("divider",null),__dil.jsx("row",{"align":"center"},__dil.jsx("text",null,__dil.jsx("label",null,__dilConstants["1172"]),__dil.jsx("spacer",null),__dilSafe(()=>(__dil.jsx("bold",null,minResult)),null))),__dilSafe(()=>(__dil.jsx("slider",{"min":-70,"max":40,"step":5,"value":minResult,"onChange":setMinResult})),null),__dil.jsx("table",null,__dil.jsx("table-row",null,__dil.jsx("table-cell",null,__dilConstants["1173"]),__dil.jsx("table-cell",{"align":"end"},__dilConstants["1174"]),__dil.jsx("table-cell",{"align":"end"},__dilConstants["1175"]),__dil.jsx("table-cell",{"align":"center"},__dilConstants["1176"])),__dilSafe(()=>((projects).map((p)=>__dilSafe(()=>(__dil.jsx("table-row",null,__dil.jsx("table-cell",null,__dil.jsx("text",null,__dilSafe(()=>(__dil.jsx("bold",null,p.name)),null))),__dil.jsx("table-cell",{"align":"end"},__dilSafe(()=>(__dil.jsx("text",{"tabularNums":true},expected(p).toFixed(1))),null)),__dil.jsx("table-cell",{"align":"end"},__dilSafe(()=>(__dil.jsx("text",{"tabularNums":true},Math.min(...p.v))),null)),__dil.jsx("table-cell",{"align":"center"},__dilSafe(()=>(__dil.jsx("icon",{"name":Math.min(...p.v)>=minResult?"check":"x","color":Math.min(...p.v)>=minResult?"success":"danger"})),null)))),null))),[])),(__dilSafe(()=>(bestProject),false))?__dil.jsx(__dil.Fragment,null,__dil.jsx("caption",null,__dilConstants["1177"]),__dil.jsx("title",{"size":"lg"},__dilConstants["1178"],__dilSafe(()=>(bestProject.name),null),__dilConstants["1179"],__dilSafe(()=>(expected(bestProject).toFixed(1)),null))):__dilConstants["1180"],__dilSafe(()=>(__dil.jsx("button",{"block":true,"variant":"outline","onClick":()=>{setPDown(30);setPUpShare(50);setMinResult(0)}},__dilConstants["1181"])),null))],
[302, __dil.jsx("card",{"gap":3},__dil.jsx("row",{"align":"center"},__dil.jsx("caption",null,__dilConstants["1209"],__dilSafe(()=>(taskIdx18+1),null),__dilConstants["1210"],__dilSafe(()=>(tasks18.length),null)),__dil.jsx("spacer",null),__dil.jsx("caption",null,__dilConstants["1211"],__dilSafe(()=>(tasks18.filter((q,i)=>taskAns18[i]===String(q.a)).length),null),__dilConstants["1212"],__dilSafe(()=>(Object.keys(taskAns18).length),null))),__dil.jsx("box",{"background":"surface-tertiary","height":"5px","radius":"full","clip":true},__dilSafe(()=>(__dil.jsx("box",{"background":"#648db1","height":"5px","width":`${Object.keys(taskAns18).length/tasks18.length*100}%`,"radius":"full"})),null)),__dil.jsx("text",null,__dilSafe(()=>(__dil.jsx("bold",null,curr18.q)),null)),__dilSafe(()=>(__dil.jsx("radio-group",{"direction":"col","value":taskAns18[taskIdx18]??"","onChange":v=>setTaskAns18(old=>({...old,[taskIdx18]:v}))},__dilSafe(()=>((curr18.opts).map((opt,i)=>__dilSafe(()=>(__dilSafe(()=>(__dil.jsx("radio",{"value":String(i)},opt)),null)),null))),[]))),null),(__dilSafe(()=>(taskAns18[taskIdx18]!==undefined),false))?__dil.jsx(__dil.Fragment,null,__dil.jsx("divider",null),__dil.jsx("row",{"align":"center"},__dilSafe(()=>(__dil.jsx("icon",{"name":taskAns18[taskIdx18]===String(curr18.a)?"check-circle":"x-circle","color":taskAns18[taskIdx18]===String(curr18.a)?"success":"danger"})),null),__dil.jsx("text",null,__dilSafe(()=>(__dil.jsx("bold",null,taskAns18[taskIdx18]===String(curr18.a)?"Правильно":curr18.opts[curr18.a])),null))),__dilSafe(()=>(curr18.e),null)):null,__dil.jsx("row",null,__dilSafe(()=>(__dil.jsx("button",{"variant":"outline","disabled":taskIdx18===0,"onClick":()=>setTaskIdx18(taskIdx18-1)},__dilConstants["1213"])),null),__dil.jsx("spacer",null),(__dilSafe(()=>(taskIdx18<tasks18.length-1),false))?__dilSafe(()=>(__dil.jsx("button",{"disabled":taskAns18[taskIdx18]===undefined,"onClick":()=>setTaskIdx18(taskIdx18+1)},__dilConstants["1214"])),null):__dilSafe(()=>(__dil.jsx("button",{"variant":"outline","onClick":()=>{setTaskIdx18(0);setTaskAns18({})}},__dilConstants["1215"])),null)))],
[305, __dil.jsx("card",{"gap":3},__dil.jsx("row",{"align":"center"},__dilSafe(()=>(__dil.jsx("title",{"size":"md"},currentCase.name)),null),__dil.jsx("spacer",null),__dil.jsx("caption",null,__dilSafe(()=>(caseIndex+1),null),__dilConstants["1218"])),__dil.jsx("svg",{"viewBox":__dilConstants["1219"],"width":__dilConstants["1220"]},__dilSafe(()=>(([0,.25,.5,.75,1]).map((v)=>__dilSafe(()=>(__dil.jsx(__dil.Fragment,null,__dilSafe(()=>(__dil.jsx("path",{"d":`M28 ${171-v*151} H326`,"stroke":__dilConstants["1221"],"strokeOpacity":__dilConstants["1222"]})),null),__dilSafe(()=>(__dil.jsx("text",{"x":__dilConstants["1223"],"y":175-v*151,"textAnchor":__dilConstants["1224"],"fontSize":__dilConstants["1225"],"fill":__dilConstants["1226"]},v)),null))),null))),[]),__dil.jsx("path",{"d":__dilConstants["1227"],"stroke":__dilConstants["1228"],"strokeOpacity":__dilConstants["1229"],"fill":__dilConstants["1230"]}),__dilSafe(()=>(__dil.jsx("polyline",{"points":currentCase.data.map((v,i)=>`${28+i/39*296},${171-v*151}`).join(" "),"stroke":__dilConstants["1231"],"strokeWidth":__dilConstants["1232"],"fill":__dilConstants["1233"]})),null),__dilSafe(()=>((currentCase.data).map((v,i)=>__dilSafe(()=>(__dilSafe(()=>(__dil.jsx("circle",{"cx":28+i/39*296,"cy":171-v*151,"r":__dilConstants["1234"],"fill":__dilConstants["1235"]})),null)),null))),[]),__dil.jsx("text",{"x":__dilConstants["1236"],"y":__dilConstants["1237"],"textAnchor":__dilConstants["1238"],"fontSize":__dilConstants["1239"],"fill":__dilConstants["1240"]},__dilConstants["1241"])),__dil.jsx("text",null,__dil.jsx("bold",null,__dilConstants["1242"])),__dilSafe(()=>(__dil.jsx("radio-group",{"direction":"col","value":caseAnswers[caseIndex]??"","onChange":v=>setCaseAnswers(old=>({...old,[caseIndex]:v}))},__dil.jsx("radio",{"value":"0"},__dilConstants["1243"]),__dil.jsx("radio",{"value":"1"},__dilConstants["1244"]),__dil.jsx("radio",{"value":"2"},__dilConstants["1245"]),__dil.jsx("radio",{"value":"3"},__dilConstants["1246"]))),null),(__dilSafe(()=>(caseAnswers[caseIndex]!==undefined),false))?__dil.jsx(__dil.Fragment,null,__dil.jsx("divider",null),__dil.jsx("row",{"align":"center"},__dil.jsx("text",null,__dilSafe(()=>(__dil.jsx("icon",{"name":caseAnswers[caseIndex]===String(currentCase.a)?"check-circle":"x-circle","color":caseAnswers[caseIndex]===String(currentCase.a)?"success":"danger"})),null),__dilSafe(()=>(__dil.jsx("bold",null,caseAnswers[caseIndex]===String(currentCase.a)?"Правильно":"Ответ требует уточнения")),null))),__dilSafe(()=>(currentCase.e),null)):null,__dil.jsx("row",null,__dilSafe(()=>(__dil.jsx("button",{"variant":"outline","disabled":caseIndex===0,"onClick":()=>setCaseIndex(caseIndex-1)},__dilConstants["1247"])),null),__dil.jsx("spacer",null),(__dilSafe(()=>(caseIndex<4),false))?__dilSafe(()=>(__dil.jsx("button",{"disabled":caseAnswers[caseIndex]===undefined,"onClick":()=>setCaseIndex(caseIndex+1)},__dilConstants["1248"])),null):__dilSafe(()=>(__dil.jsx("button",{"variant":"outline","onClick":()=>{setCaseIndex(0);setCaseAnswers({})}},__dilConstants["1249"])),null)))],
[310, __dil.jsx("card",{"gap":3},__dil.jsx("row",{"align":"center"},__dil.jsx("caption",null,__dilConstants["1254"]),__dil.jsx("spacer",null),__dil.jsx("caption",null,__dilSafe(()=>(Object.values(doneResearch18).filter(Boolean).length),null),__dilConstants["1255"])),__dilSafe(()=>((researchTasks18).map((t,i)=>__dilSafe(()=>(__dilSafe(()=>(__dil.jsx("checkbox",{"checked":!!doneResearch18[i],"onChange":v=>setDoneResearch18(old=>({...old,[i]:v}))},t)),null)),null))),[]))],
[316, __dil.jsx("box",{"gap":2},__dilSafe(()=>((questions18).map((q,i)=>__dilSafe(()=>(__dil.jsx("box",{"border":true,"radius":"md","padding":3,"gap":2},__dilSafe(()=>(__dil.jsx("pressable",{"onClick":()=>setOpenQuestions18(old=>({...old,[i]:!old[i]}))},__dil.jsx("row",{"align":"center"},__dil.jsx("box",{"flex":1},__dil.jsx("text",{"weight":"medium"},__dilSafe(()=>(i+1),null),__dilConstants["1305"],__dilSafe(()=>(q[0]),null))),__dilSafe(()=>(__dil.jsx("icon",{"name":openQuestions18[i]?"chevron-up":"chevron-down","color":"secondary"})),null)))),null),(__dilSafe(()=>(openQuestions18[i]),false))?__dil.jsx(__dil.Fragment,null,__dil.jsx("divider",null),__dilSafe(()=>(q[1]),null)):null)),null))),[]))]];
  for (const [id, node] of blocks) {
    const target = document.querySelector('[data-lab="' + id + '"]');
    const html = renderer.render(node);
    if (rendered.get(id) !== html) {
      target.innerHTML = html;
      rendered.set(id, html);
    }
  }
  if (focusIndex >= 0 && !active.isConnected) {
    activeLab.querySelectorAll('[data-control]')[focusIndex]?.focus({ preventScroll: true });
  }
}

document.querySelector('.lesson18').addEventListener('click', event => {
  const button = event.target.closest('button[data-control]');
  if (button) handlers[button.dataset.control]?.(button.value);
});
document.querySelector('.lesson18').addEventListener('change', event => {
  const input = event.target;
  if (input.matches('input[data-control]')) {
    const value = input.type === 'checkbox' ? input.checked : input.type === 'range' ? input.valueAsNumber : input.value;
    handlers[input.dataset.control]?.(value);
  }
});
update();
})();
