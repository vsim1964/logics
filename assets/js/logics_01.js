'use strict';
const $=id=>document.getElementById(id);
document.querySelectorAll('[data-kanizsa]').forEach(btn=>btn.addEventListener('click',()=>{
 const on=btn.dataset.kanizsa==='yes';
 document.querySelectorAll('[data-kanizsa]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
 document.querySelectorAll('#kanizsa-shapes g').forEach(g=>g.setAttribute('transform','translate('+g.dataset.x+' '+g.dataset.y+') rotate('+(on?g.dataset.r:180)+')'));
 $('kanizsa-caption').textContent=on?'Четыре круга с вырезанными секторами расположены таким образом, что между ними может восприниматься светлый квадрат, хотя его стороны не проведены.':'После изменения ориентации элементов условия для восприятия иллюзорного квадрата нарушаются.';
}));
const maps={roads:['Главные дороги — коричневые; второстепенные — светло-коричневые.','Карта для водителя. Выделены дороги и перекрёстки.'],transport:['Маршрут 1 — красный; маршрут 2 — синий; круги — остановки.','Карта для пассажира. Выделены маршруты и остановки.'],terrain:['Зелёные линии — линии одинаковой высоты.','Условная топографическая модель. Выделены особенности рельефа местности.']};
document.querySelectorAll('[data-map]').forEach(btn=>btn.addEventListener('click',()=>{
 const mode=btn.dataset.map;
 document.querySelectorAll('[data-map]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
 Object.keys(maps).forEach(k=>$('map-'+k).style.display=k===mode?'':'none');
 document.querySelectorAll('#map-blocks rect').forEach(r=>{r.setAttribute('fill',mode==='terrain'?'#9daf8d':'#c9c5b9');r.setAttribute('opacity',mode==='terrain'?'.15':'.7');});
 $('map-legend').textContent=maps[mode][0];$('map-caption').textContent=maps[mode][1];
}));
const tasks=[
["На столе лежат три книги.","data","Высказывание сообщает о непосредственно наблюдаемом расположении и количестве предметов."],
["Он не ответил на моё письмо, потому что обиделся.","inference","Отсутствие ответа можно установить, но обида представляет собой предполагаемую причину."],
["За последние десять минут температура воздуха снизилась на два градуса.","data","Это сообщение о результатах измерения и их сопоставления."],
["Рост цен свидетельствует о некомпетентности правительства.","inference","Рост цен и оценка деятельности правительства — различные утверждения. Для установления связи нужны дополнительные основания."],
["На фотографии изображены пять человек.","data","При достаточно чётком изображении количество изображённых людей можно установить посредством наблюдения и подсчёта."],
["Эта компания скоро обанкротится.","inference","Это прогноз будущего события, а не сообщение о непосредственно установленном факте."],
["После изменения расписания число пассажиров увеличилось.","data","При наличии соответствующих измерений это сообщение о последовательности событий, не утверждающее причинной связи между ними."],
["Число пассажиров увеличилось благодаря изменению расписания.","inference","Здесь утверждается причинная связь, которую необходимо отдельно обосновать."]
];
const obs=$('obs-questions');
const labels={data:'Сообщение о данных',inference:'Вывод или интерпретация'};
tasks.forEach(([q,a,e],i)=>{
 const fs=document.createElement('fieldset'),lg=document.createElement('legend');lg.textContent=(i+1)+'. '+q;fs.append(lg);
 for(const [v,t] of Object.entries(labels)){const l=document.createElement('label'),r=document.createElement('input');r.type='radio';r.name='obs-'+i;r.value=v;l.append(r,document.createTextNode(' '+t));fs.append(l);}
 const p=document.createElement('p');p.className='feedback';p.setAttribute('aria-live','polite');fs.append(p);obs.append(fs);
 fs.addEventListener('change',()=>{const val=fs.querySelector(':checked').value;p.className='feedback '+(val===a?'correct':'incorrect');p.textContent=(val===a?'Правильно. ':'Правильный ответ: '+labels[a].toLowerCase()+'. ')+e;obsScore();});
});
function obsScore(){let n=0,c=0;tasks.forEach((t,i)=>{const r=obs.querySelector('input[name="obs-'+i+'"]:checked');if(r){n++;if(r.value===t[1])c++;}});$('obs-score').textContent='Выполнено: '+n+' из 8 · Верно: '+c;$('obs-progress').value=n;}
$('obs-reset').addEventListener('click',()=>{obs.querySelectorAll('input').forEach(r=>r.checked=false);obs.querySelectorAll('.feedback').forEach(p=>{p.textContent='';p.className='feedback';});obsScore();});
const defaults={distance:15,speed:45,lights:8,delay:45,traffic:12};
const fmt=n=>n.toFixed(1).replace('.',',')+' мин';
function trip(){const d=Number($('distance').value),v=Number($('speed').value),n=Number($('lights').value),s=Number($('delay').value),t=Number($('traffic').value),il=$('include-lights').checked,it=$('include-traffic').checked,base=60*d/v,light=n*s/60,l=il?light:0,b=it?t:0,total=base+l+b;
 $('lights-fields').hidden=!il;$('traffic-fields').hidden=!it;
 $('distance-out').textContent=d+' км';$('speed-out').textContent=v+' км/ч';$('lights-out').textContent=n;$('delay-out').textContent=s+' сек.';$('traffic-out').textContent=t+' мин';
 $('light-time').textContent=fmt(light);$('base-time').textContent=fmt(base);$('trip-total').textContent=fmt(total);$('current-time').textContent=fmt(total);$('difference').textContent='+'+fmt(total-base);
 $('bar-base').style.width=(base/total*100)+'%';$('bar-lights').style.width=(l/total*100)+'%';$('bar-traffic').style.width=(b/total*100)+'%';
}
[...Object.keys(defaults),'include-lights','include-traffic'].forEach(id=>$(id).addEventListener('input',trip));
$('trip-reset').addEventListener('click',()=>{Object.entries(defaults).forEach(([id,v])=>$(id).value=v);$('include-lights').checked=false;$('include-traffic').checked=false;trip();});trip();
const examples=[
["Все птицы способны летать.","Все пингвины — птицы.","Все пингвины способны летать.","no","yes","no","Первая посылка ложна, заключение ложно. Однако заключение логически следует из посылок."],
["Все дубы — деревья.","Все берёзы — деревья.","Все берёзы — дубы.","yes","no","no","Обе посылки истинны. Принадлежность двух групп к одному более широкому классу не означает их тождества."],
["Все квадраты — прямоугольники.","Все прямоугольники — четырёхугольники.","Все квадраты — четырёхугольники.","yes","yes","yes","В евклидовой геометрии обе посылки истинны. Логически правильная форма гарантирует истинность заключения."],
["Все рыбы — млекопитающие.","Все киты — млекопитающие.","Все киты — рыбы.","no","no","no","Первая посылка ложна. Кроме того, принадлежность двух классов к одному общему классу не устанавливает включения одного в другой."],
["Все историки — люди.","Все писатели — люди.","Некоторые историки являются писателями.","yes","no","yes","Заключение соответствует действительности, но из посылок оно не следует. Необходимы дополнительные сведения о пересечении этих групп."],
["Все птицы — млекопитающие.","Все млекопитающие — позвоночные животные.","Все птицы — позвоночные животные.","no","yes","yes","Первая посылка ложна, но заключение истинно. Это показывает, что логическая правильность при ложной посылке не обязательно приводит к ложному заключению."]
];
let index=0;const form=$('ded-form'),names=['truth','valid','ct'],headings=['Истинность посылок','Логическая правильность','Истинность заключения'];
function clearDed(){ $('ded-feedback').replaceChildren();$('ded-advance').hidden=true; }
function renderDed(){const ex=examples[index];$('ded-position').textContent='Задача '+(index+1)+' из '+examples.length;$('ded-example').replaceChildren();['Посылка 1','Посылка 2','Заключение'].forEach((s,i)=>{const p=document.createElement('p'),b=document.createElement('strong');b.textContent=s+': ';p.append(b,document.createTextNode(ex[i]));$('ded-example').append(p);});form.reset();$('ded-check').disabled=true;clearDed();$('ded-prev').disabled=index===0;$('ded-next').disabled=index===examples.length-1;$('ded-advance').textContent=index===examples.length-1?'Начать заново':'Следующая задача';}
form.addEventListener('change',()=>{clearDed();$('ded-check').disabled=!names.every(n=>form.elements[n].value);});
form.addEventListener('submit',e=>{e.preventDefault();clearDed();const ex=examples[index];names.forEach((n,i)=>{const p=document.createElement('p'),ok=form.elements[n].value===ex[i+3];p.className=ok?'correct':'incorrect';p.textContent=headings[i]+': '+(ok?'верно':'неверно. Правильный ответ: '+(ex[i+3]==='yes'?'да':'нет'));$('ded-feedback').append(p);});const p=document.createElement('p');p.textContent=ex[6];$('ded-feedback').append(p);$('ded-advance').hidden=false;});
$('ded-prev').addEventListener('click',()=>{if(index>0){index--;renderDed();}});$('ded-next').addEventListener('click',()=>{if(index<examples.length-1){index++;renderDed();}});$('ded-advance').addEventListener('click',()=>{index=(index+1)%examples.length;renderDed();});renderDed();
