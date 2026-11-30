/* Занятие 4: схемы и интерактивные лаборатории. */
"use strict";
const slots=Object.fromEntries([...document.querySelectorAll("[data-widget]")].map(e=>[e.dataset.widget,e]));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const svg=(s,box="0 0 340 180")=>'<svg viewBox="'+box+'" role="img">'+s+'</svg>';
const caption=s=>'<p class="l3-caption">'+s+'</p>';
const card=(t,s)=>'<div class="l3-card"><strong>'+t+'</strong><p>'+s+'</p></div>';
const grid=(a,three=false)=>'<div class="l3-grid'+(three?' three':'')+'">'+a.join("")+'</div>';
const flow=a=>'<div class="l3-flow">'+a.join('<div class="l3-arrow">↓</div>')+'</div>';
const truth=v=>'<strong class="'+(v?'correct':'wrong')+'">'+(v?'Истина':'Ложь')+'</strong>';
const forms=["A","E","I","O"];
const structures=["Все S являются P.","Ни одно S не является P.","Некоторые S являются P.","Некоторые S не являются P."];
const types=["Общеутвердительное","Общеотрицательное","Частноутвердительное","Частноотрицательное"];
const values=(n,p)=>[p===n,p===0,p>0,p<n];
function rows(labels,vs){return '<div class="table-scroll"><table><thead><tr><th>Форма</th><th>Высказывание</th><th>Значение</th></tr></thead><tbody>'+labels.map((s,i)=>'<tr><td>'+forms[i]+'</td><td>'+s+'</td><td>'+truth(vs[i])+'</td></tr>').join("")+'</tbody></table></div>';}
function circle(x,y,r,color,label){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'" fill-opacity=".2" stroke="'+color+'" stroke-width="1.6"/><text x="'+x+'" y="'+(y+4)+'" text-anchor="middle" font-size="13">'+label+'</text>';}
function venn(i){const b="#658aa6",g="#81966d";let s="";
if(i===0)s=circle(80,60,54,g,"")+circle(80,75,31,b,"S")+'<text x="80" y="25" text-anchor="middle" font-size="13">P</text>';
if(i===1)s=circle(41,60,35,b,"S")+circle(119,60,35,g,"P");
if(i===2||i===3)s=circle(55,60,43,b,"")+circle(105,60,43,g,"")+'<text x="35" y="43" text-anchor="middle">S</text><text x="125" y="43" text-anchor="middle">P</text><circle cx="'+(i===2?80:35)+'" cy="65" r="5" fill="#203247"/>';
return svg(s,"0 0 160 120");}
function square(vs=null){let s='<g fill="none" stroke-width="2"><path d="M54 44 H286 M54 244 H286" stroke="#658aa6"/><path d="M54 44 V244 M286 44 V244" stroke="#888"/><path d="M54 44 L286 244 M286 44 L54 244" stroke="#bd765c"/></g><rect x="108" y="130" width="124" height="29" rx="5" fill="#f4e7dc"/><text x="170" y="149" text-anchor="middle" font-size="11">Противоречие</text><g font-size="11" text-anchor="middle"><text x="170" y="22">Противоположность</text><text x="170" y="280">Подпротивоположность</text><text x="21" y="144" transform="rotate(-90 21 144)">Подчинение ↓</text><text x="319" y="144" transform="rotate(90 319 144)">Подчинение ↓</text></g>';
[[54,44],[286,44],[54,244],[286,244]].forEach(([x,y],i)=>{s+='<circle cx="'+x+'" cy="'+y+'" r="25" fill="'+(vs?(vs[i]?'#648d70':'#b86b63'):'#658aa6')+'"/><text x="'+x+'" y="'+(y+(vs?-2:6))+'" text-anchor="middle" style="fill:white" font-size="19" font-weight="600">'+forms[i]+'</text>'+(vs?'<text x="'+x+'" y="'+(y+12)+'" text-anchor="middle" style="fill:white" font-size="9">'+(vs[i]?'Истина':'Ложь')+'</text>':'');});return svg(s,"0 0 340 295");}
slots.flow.innerHTML=flow([card("Понятия","Предприятие · Государство · Собственность<br><small>Предметы и отношения, выделенные мышлением</small>"),card("Суждение","Мысль о принадлежности некоторых предприятий государству"),card("Высказывание","«Некоторые предприятия находятся в государственной собственности».<br><small>Языковое выражение суждения</small>"),grid([card("Истинно",""),card("Ложно","")])])+caption("Высказывание, в отличие от отдельного понятия, допускает оценку истинности.");
slots.arch.innerHTML=svg('<rect x="8" y="49" width="324" height="164" rx="4" fill="#b19a79" fill-opacity=".27"/><path d="M8 49 H332 M8 88 H332 M8 129 H332 M8 176 H332" stroke="#927b5b" stroke-dasharray="7 5"/><path d="M42 49 L112 153 H160" stroke="#796b57" stroke-width="24" fill="none"/><path d="M42 49 L112 153 H160" stroke="#e5dbca" stroke-width="15" fill="none"/><path d="M150 185 V120 Q150 92 178 92 H277 Q305 92 305 120 V185Z" fill="#c4b49c" stroke="#796b57"/><text x="227" y="153" text-anchor="middle" font-size="38">?</text><circle cx="42" cy="14" r="7" fill="#658aa6"/><path d="M42 23 V43 M42 28 L31 37 M42 28 L55 36 M42 43 L33 57 M42 43 L53 57" stroke="#658aa6" stroke-width="4" stroke-linecap="round"/><text x="65" y="22" font-size="11">Исследователь</text>',"0 0 340 222")+grid([card("Действительность","Захоронение существует или не существует."),card("Знание исследователя","Истинность высказывания пока не установлена.")])+caption("Неизвестность истинностного значения не равнозначна отсутствию истинностного значения.");
slots.structure.innerHTML='<div class="l4-four">'+[["Все","Квантор"],["киты","Субъект S"],["являются","Связка"],["млекопитающими","Предикат P"]].map(a=>card(a[0],a[1])).join("")+'</div>'+svg('<ellipse cx="170" cy="92" rx="139" ry="81" fill="#81966d" fill-opacity=".15" stroke="#81966d"/><ellipse cx="170" cy="109" rx="76" ry="44" fill="#658aa6" fill-opacity=".25" stroke="#658aa6"/><text x="170" y="39" text-anchor="middle" font-size="13">P — млекопитающие</text><text x="170" y="113" text-anchor="middle" font-size="14">S — киты</text>',"0 0 340 185")+caption("Высказывание утверждает, что весь объём понятия S входит в объём понятия P.");
slots.compound.innerHTML=flow([grid([card("Высказывание A","Цена товара снизилась."),card("Высказывание B","Спрос увеличился.")]),card("Способы образования сложных высказываний","<b>A и B</b> — Цена снизилась, и спрос увеличился.<hr><b>A или B</b> — Цена снизилась или спрос увеличился.<hr><b>Если A, то B</b> — Если цена снизилась, то спрос увеличился.<hr><b>Не A</b> — Неверно, что цена снизилась.")]);
slots.categorical.innerHTML=grid(forms.map((f,i)=>card(f+" — "+types[i],venn(i)+structures[i]+"<small>"+["Все киты — млекопитающие.","Ни один кит не является рыбой.","Некоторые историки — писатели.","Некоторые птицы не умеют летать."][i]+"</small>")))+caption("Буквенные обозначения A, E, I, O закрепились в традиционной логике. Схемы показывают возможные отношения между классами; точки обозначают существование хотя бы одного соответствующего предмета.");
slots.distribution.innerHTML=grid(forms.map((f,i)=>{const d=[[true,false],[true,true],[false,false],[false,true]][i];return card(f+" — "+structures[i],svg(d.map((v,j)=>{let x=39+j*67;return '<circle cx="'+x+'" cy="36" r="27" fill="'+(v?'#658aa6':'none')+'" stroke="#658aa6"/>'+(!v?'<path d="M'+x+' 36 L'+x+' 9 A27 27 0 0 1 '+(x+27)+' 36 Z" fill="#658aa6"/>':'')+'<text x="'+x+'" y="41" text-anchor="middle" font-size="16" '+(v?'style="fill:white"':'')+'>'+["S","P"][j]+'</text>';}).join(""),"0 0 145 77")+"<small>S: "+(d[0]?"распределён":"не распределён")+" · P: "+(d[1]?"распределён":"не распределён")+"</small>");}))+caption("Полностью окрашенный круг обозначает распределённый термин. Частично окрашенный — нераспределённый. Это схема распределённости, а не отношений между объёмами понятий.");
slots.square.innerHTML=square()+caption("Традиционный логический квадрат. Все показанные отношения действуют при условии непустого объёма субъекта.");
slots.relations.innerHTML=grid([card("Свойство",svg(circle(55,40,29,"#658aa6","x")+'<text x="55" y="83" text-anchor="middle">P(x)</text>',"0 0 110 105")+"Предмет обладает признаком"),card("Отношение",svg('<path d="M32 43 H78" stroke="#888" stroke-width="2"/>'+circle(23,43,18,"#658aa6","x")+circle(87,43,18,"#81966d","y")+'<text x="55" y="87" text-anchor="middle">R(x, y)</text>',"0 0 110 105")+"Предметы связаны между собой"),card("Существование",svg('<rect x="9" y="10" width="92" height="69" rx="7" fill="#81966d" fill-opacity=".1" stroke="#81966d"/>'+[[28,31],[54,49],[79,28],[30,62],[79,63]].map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="7" fill="'+(i===1?'#81966d':'#ccc')+'"/>').join("")+'<text x="55" y="97" text-anchor="middle">∃x P(x)</text>',"0 0 110 105")+"Имеется хотя бы один такой предмет")],true);
function triangleRel(names,known){return svg('<path d="M64 33 L38 94 M45 110 H115" stroke="#658aa6" stroke-width="2" fill="none"/><path d="M96 33 L122 94" stroke="#658aa6" stroke-width="2" '+(known?'':'stroke-dasharray="5 4"')+'/><text x="122" y="64" font-size="15">'+(known?'&gt;':'?')+'</text>'+[[80,19],[25,110],[135,110]].map(([x,y],i)=>circle(x,y,18,"#658aa6",names[i])).join(""),"0 0 160 145");}
slots.transitive.innerHTML=grid([card("Транзитивное отношение",triangleRel(["9","6","2"],true)+"9 больше 6, 6 больше 2. Следовательно, 9 больше 2."),card("Нетранзитивное в общем случае",triangleRel(["И","П","С"],false)+"Иван знаком с Петром, Пётр — с Сергеем. Знакомство Ивана с Сергеем не установлено.")]);
slots.fact.innerHTML=flow([card("Факт","«Продолжительность рабочего дня составляет восемь часов».<small>Как обстоят дела?</small>"),card("Оценка","«Восьмичасовой рабочий день слишком продолжителен».<small>Как мы оцениваем существующее положение?</small>"),card("Норма","«Продолжительность рабочего дня не должна превышать шести часов».<small>Каким должно быть положение дел?</small>")]);
slots.modal.innerHTML=[["Необходимость","Во всех рассматриваемых вариантах",[1,1,1,1,1,1]],["Возможность","Хотя бы в одном варианте",[0,1,0,0,1,0]],["Невозможность","Ни в одном варианте",[0,0,0,0,0,0]]].map(([t,s,m])=>'<div class="l3-card"><strong>'+t+'</strong><small>'+s+'</small><div class="l4-worlds">'+m.map(v=>'<span class="'+(v?'yes':'no')+'">'+(v?'P':'не P')+'</span>').join("")+'</div></div>').join("")+caption("Условное представление модальности посредством различных допустимых вариантов действительности.");
// Лаборатория 1
{
const el=slots.lab1;
el.innerHTML='<div class="l3-controls"><label>Предикат <select><option value="even">P(x): x — чётное число</option><option value="greater">R(x, y): x больше y</option><option value="equal">R(x, y): x равно y</option><option value="divisible">R(x, y): x кратно y</option></select></label><label>Значение x: <span data-x>8</span><input type="range" min="1" max="20" value="8"></label><label data-y-row>Значение y: <span data-y>3</span><input type="range" min="1" max="20" value="3"></label></div><output aria-live="polite"></output>'+caption("В формальной логике истину часто обозначают единицей, ложь — нулём.");
const sel=el.querySelector("select"),[x,y]=el.querySelectorAll("input"),out=el.querySelector("output");
function draw(){const a=+x.value,b=+y.value,p=sel.value;el.querySelector("[data-x]").textContent=a;el.querySelector("[data-y]").textContent=b;el.querySelector("[data-y-row]").hidden=p==="even";const v=p==="even"?a%2===0:p==="greater"?a>b:p==="equal"?a===b:a%b===0;const s=p==="even"?a+" — чётное число.":p==="greater"?a+" больше "+b+".":p==="equal"?a+" равно "+b+".":"Число "+a+" кратно числу "+b+".";out.innerHTML=esc(s)+"<br>"+truth(v)+" · "+(v?1:0);}
el.addEventListener("input",draw);el.addEventListener("change",draw);draw();
}
// Лаборатория 2
{
const el=slots.lab2;let a=Array.from({length:12},(_,i)=>i<7);
const labels=["Все студенты сдали экзамен.","Ни один студент не сдал экзамен.","Некоторые студенты сдали экзамен.","Некоторые студенты не сдали экзамен."];
el.innerHTML='<div class="l4-people"></div><div class="l3-controls"><label>Сдали экзамен: <span data-count></span><input type="range" min="0" max="12" value="7"></label></div><div data-result aria-live="polite"></div><div class="controls"><button data-preset="12">Сдали все</button><button data-preset="0">Никто не сдал</button><button data-preset="7">Исходное состояние</button></div>';
const people=el.querySelector(".l4-people"),range=el.querySelector("input");
function draw(){let n=a.filter(Boolean).length;people.innerHTML=a.map((v,i)=>'<button class="l4-person '+(v?'yes':'no')+'" data-i="'+i+'" aria-pressed="'+v+'" aria-label="Студент '+(i+1)+': '+(v?'сдал':'не сдал')+'">'+svg('<circle cx="20" cy="10" r="7" fill="currentColor"/><rect x="10" y="19" width="20" height="20" rx="4" fill="currentColor"/><path d="M14 37 V51 M26 37 V51" stroke="currentColor" stroke-width="6"/>',"0 0 40 55")+(i+1)+'</button>').join("");range.value=n;el.querySelector("[data-count]").textContent=n+" из 12; не сдали: "+(12-n);el.querySelector("[data-result]").innerHTML=rows(labels,values(12,n));}
el.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.i!==undefined)a[+b.dataset.i]=!a[+b.dataset.i];else if(b.dataset.preset!==undefined)a=Array.from({length:12},(_,i)=>i<+b.dataset.preset);draw();});range.addEventListener("input",()=>{a=Array.from({length:12},(_,i)=>i<+range.value);draw();});draw();
}
// Лаборатория 3
{
const el=slots.lab3;const labels=["Все предприятия прибыльны.","Ни одно предприятие не прибыльно.","Некоторые предприятия прибыльны.","Некоторые предприятия не прибыльны."];
el.innerHTML='<div class="l3-controls"><label>Всего предприятий: <span data-n></span><input type="range" min="1" max="20" value="10"></label><label>Прибыльных предприятий: <span data-p></span><input type="range" min="0" max="10" value="6"></label></div><div class="l4-bar"><span></span></div><div data-result aria-live="polite"></div><button>Восстановить исходные условия</button>';
const [n,p]=el.querySelectorAll("input");
function draw(){p.max=n.value;if(+p.value>+n.value)p.value=n.value;const N=+n.value,P=+p.value,vs=values(N,P);el.querySelector("[data-n]").textContent=N;el.querySelector("[data-p]").textContent=P+" · неприбыльных: "+(N-P);el.querySelector(".l4-bar span").style.width=P/N*100+"%";el.querySelector("[data-result]").innerHTML=square(vs)+rows(labels,vs);}
el.addEventListener("input",draw);el.querySelector("button").onclick=()=>{n.value=10;p.max=10;p.value=6;draw();};draw();
}
// Лаборатория 4
{
const el=slots.lab4;let seen=new Set();
const shapes=['<circle cx="32.5" cy="27.5" r="17"/>','<rect x="16" y="11" width="33" height="33" rx="1"/>','<polygon points="32.5,7 11,45 54,45"/>','<rect x="8" y="14" width="49" height="28" rx="1"/>'];
el.innerHTML='<strong>Гипотеза: все 16 фигур синие.</strong><div class="figures"></div><output aria-live="polite"></output><button data-reset>Начать проверку заново</button>';
function draw(){el.querySelector(".figures").innerHTML=Array.from({length:16},(_,i)=>'<button data-i="'+i+'" aria-label="Проверить фигуру '+(i+1)+'">'+(seen.has(i)?svg('<g fill="'+(i===9||i===14?'#c88950':'#658aa6')+'">'+shapes[i%4]+'</g>',"0 0 65 55"):'? № '+(i+1))+'</button>').join("");let bad=[9,14].filter(i=>seen.has(i)).length;el.querySelector("output").innerHTML="Проверено фигур: "+seen.size+" из 16<br>Найдено контрпримеров: "+bad+"<br>"+(bad?'<span class="wrong">Гипотеза опровергнута.</span><br>Достаточно одной несиней фигуры, чтобы общее высказывание оказалось ложным.':seen.size===16?'<span class="correct">Гипотеза подтверждена для данной совокупности.</span>':"Истинность гипотезы пока не установлена.<br>Все проверенные фигуры синие, но остаются непроверенные предметы.");}
el.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.hasAttribute("data-reset"))seen.clear();else if(b.dataset.i!==undefined)seen.add(+b.dataset.i);draw();});draw();
}
// Лаборатория 5
{
const el=slots.lab5;const initial=()=>[[true,false,false],[false,true,false],[false,false,true],[true,false,false]];let a=initial();
el.innerHTML='<div data-graph></div>'+caption("С — студент, П — преподаватель. Линия обозначает отношение «получает помощь от».")+'<div class="table-scroll" data-matrix></div><output aria-live="polite"></output><div class="controls"><button data-preset="all">Один преподаватель для всех</button><button data-preset="different">Разные преподаватели</button></div>';
function draw(){let s="";a.forEach((r,i)=>r.forEach((v,j)=>{if(v)s+='<path d="M'+(43+i*84)+' 42 L'+(58+j*112)+' 133" stroke="#658aa6" stroke-width="2"/>';}));[0,1,2,3].forEach(i=>s+=circle(43+i*84,28,17,"#658aa6","С"+(i+1)));[0,1,2].forEach(j=>s+='<rect x="'+(38+j*112)+'" y="132" width="40" height="30" rx="6" fill="'+(a.every(r=>r[j])?'#648d70':'#b68b63')+'"/><text x="'+(58+j*112)+'" y="151" text-anchor="middle" style="fill:white" font-size="12">П'+(j+1)+'</text>');el.querySelector("[data-graph]").innerHTML=svg(s,"0 0 340 183");el.querySelector("[data-matrix]").innerHTML='<table><tr><th></th><th>П1</th><th>П2</th><th>П3</th></tr>'+a.map((r,i)=>'<tr><th>С'+(i+1)+'</th>'+r.map((v,j)=>'<td><button data-i="'+i+'" data-j="'+j+'" aria-pressed="'+v+'" class="'+(v?'yes':'no')+'" aria-label="Студент '+(i+1)+', преподаватель '+(j+1)+'">'+(v?'✓':'—')+'</button></td>').join("")+'</tr>').join("")+'</table>';el.querySelector("output").innerHTML="∀x ∃y H(x,y) — "+truth(a.every(r=>r.some(Boolean)))+"<br><small>У каждого студента есть помогающий ему преподаватель.</small><hr>∃y ∀x H(x,y) — "+truth([0,1,2].some(j=>a.every(r=>r[j])))+"<br><small>Один преподаватель помогает всем студентам.</small>";}
el.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.i!==undefined)a[+b.dataset.i][+b.dataset.j]=!a[+b.dataset.i][+b.dataset.j];else if(b.dataset.preset==="all")a=Array.from({length:4},()=>[true,false,false]);else if(b.dataset.preset==="different")a=initial();draw();});draw();
}
// Тесты с автоматической проверкой и пояснением.
function quiz(el,tasks,mode="paged"){
 let idx=0,answers={};
 const toolbar=document.createElement("div");toolbar.className="l3-toolbar";el.append(toolbar);
 const progress=document.createElement("div");progress.className="l3-bar";progress.innerHTML="<span></span>";el.append(progress);
 const content=document.createElement("div");content.className="quiz";el.append(content);
 const nav=document.createElement("div");nav.className="l3-toolbar";el.append(nav);
 function score(){return tasks.filter((t,i)=>answers[i]===t.a).length;}
 function status(){toolbar.textContent=(mode==="paged"?"Задание "+(idx+1)+" из "+tasks.length:"Выполнено: "+Object.keys(answers).length+" из "+tasks.length)+" · Верно: "+score();progress.firstChild.style.width=Object.keys(answers).length/tasks.length*100+"%";if(mode==="paged"){nav.querySelector("[data-prev]").disabled=idx===0;nav.querySelector("[data-next]").disabled=idx===tasks.length-1||answers[idx]===undefined;}}
 function draw(){content.innerHTML=(mode==="paged"?[idx]:tasks.map((_,i)=>i)).map(i=>{const t=tasks[i];return '<fieldset data-q="'+i+'"><legend>'+(mode==="paged"?"":i+1+". ")+esc(t.q)+'</legend>'+t.o.map((o,j)=>'<label><input type="radio" name="'+el.dataset.widget+'-'+i+'" value="'+j+'" '+(answers[i]===j?'checked':'')+'> '+esc(o)+'</label>').join("")+'<div class="feedback" aria-live="polite">'+feedback(i)+'</div></fieldset>';}).join("");nav.innerHTML=(mode==="paged"?'<button data-prev>Назад</button><button data-next>Далее</button>':'')+'<button data-reset>Пройти заново</button>';status();}
 function feedback(i){if(answers[i]===undefined)return "";let t=tasks[i],good=answers[i]===t.a;return '<strong class="'+(good?'correct':'wrong')+'">'+(good?'Правильно':'Правильный ответ: '+esc(t.o[t.a]))+'</strong>'+esc(t.e);}
 content.addEventListener("change",e=>{if(e.target.type!=="radio")return;const field=e.target.closest("fieldset"),i=+field.dataset.q;answers[i]=+e.target.value;field.querySelector(".feedback").innerHTML=feedback(i);status();});
 nav.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.hasAttribute("data-reset")){idx=0;answers={};}else if(b.hasAttribute("data-next"))idx=Math.min(tasks.length-1,idx+1);else idx=Math.max(0,idx-1);draw();});draw();
}
const catOpts=["A — общеутвердительное","E — общеотрицательное","I — частноутвердительное","O — частноотрицательное"];
quiz(slots.lab6,[
["Все прямоугольники являются четырёхугольниками.",0,"Утверждается принадлежность всех прямоугольников к классу четырёхугольников."],
["Некоторые предприятия не получают прибыли.",3,"Принадлежность части предприятий к классу прибыльных предприятий отрицается."],
["Ни один треугольник не является квадратом.",1,"Полностью исключается пересечение двух классов."],
["Некоторые историки занимаются преподаванием.",2,"Утверждается принадлежность хотя бы одного историка к классу преподавателей."],
["Любой квадрат имеет равные стороны.",0,"Слово «любой» выражает всеобщность."],
["Существуют птицы, не способные летать.",3,"Утверждается существование птиц, которым не присущ указанный признак."],
["Ни одно нечётное целое число не делится на два без остатка.",1,"Признак отрицается у всех предметов данного класса."],
["Хотя бы один сотрудник владеет иностранным языком.",2,"Выражение «хотя бы один» соответствует квантору существования."]
].map(([q,a,e])=>({q,a,e,o:catOpts})));
quiz(slots.lab7,[
{q:"Все сотрудники имеют высшее образование.",o:["Ни один сотрудник не имеет высшего образования.","Некоторые сотрудники не имеют высшего образования.","Некоторые сотрудники имеют высшее образование."],a:1,e:"Чтобы опровергнуть утверждение обо всех сотрудниках, достаточно установить существование хотя бы одного исключения."},
{q:"Некоторые предприятия являются прибыльными.",o:["Некоторые предприятия не являются прибыльными.","Все предприятия прибыльны.","Ни одно предприятие не является прибыльным."],a:2,e:"Отрицание существования хотя бы одного прибыльного предприятия означает отсутствие прибыльных предприятий."},
{q:"Ни один студент не решил задачу.",o:["Хотя бы один студент решил задачу.","Все студенты решили задачу.","Некоторые студенты не решили задачу."],a:0,e:"Достаточно одного студента, решившего задачу."},
{q:"Некоторые государства не имеют выхода к морю.",o:["Ни одно государство не имеет выхода к морю.","Все государства имеют выход к морю.","Некоторые государства имеют выход к морю."],a:1,e:"Отрицание существования государств без выхода к морю означает, что все государства имеют такой выход."},
{q:"Каждый покупатель приобрёл хотя бы один товар.",o:["Ни один покупатель ничего не приобрёл.","Некоторые покупатели приобрели товары.","Существует покупатель, который не приобрёл ни одного товара."],a:2,e:"Для отрицания всеобщего утверждения необходимо указать хотя бы одного покупателя, для которого оно неверно."}
],"all");
const typeOpts=["Фактическое","Оценочное","Нормативное","Модальное","Определение","Гипотеза"];
quiz(slots.lab8,[
["В течение отчётного периода предприятие произвело 1500 единиц продукции.",0,"Сообщается количественная характеристика произошедшего события."],
["Предприятие должно сократить выбросы загрязняющих веществ.",2,"Формулируется требование относительно деятельности предприятия."],
["Такая организация производства является неэффективной.",1,"Деятельность оценивается по некоторому критерию эффективности."],
["При изменении условий кредитования предприятие может стать убыточным.",3,"Утверждается возможность возникновения определённого положения дел."],
["Прибыль — разность между доходами и расходами за определённый период.",4,"Устанавливается содержание экономического понятия."],
["Предположительно, падение продаж вызвано снижением покупательной способности населения.",5,"Предлагается объяснение наблюдаемого явления, которое необходимо проверить."]
].map(([q,a,e])=>({q,a,e,o:typeOpts})));
function review(el,items){el.innerHTML='<div class="l3-review">'+items.map(([q,a],i)=>'<details><summary>'+(i+1)+'. '+esc(q)+'</summary><p>'+esc(a)+'</p></details>').join("")+'</div><div class="controls"><button data-open>Показать все ответы</button><button data-close>Скрыть ответы</button></div>';el.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;el.querySelectorAll("details").forEach(d=>d.open=b.hasAttribute("data-open"));});}
review(slots.lab9,[
["Некоторые государственные предприятия работают неэффективно.","Частноутвердительное высказывание. Если установлены критерии эффективности, его можно проверить, изучив деятельность предприятий."],
["Государственные предприятия получают поддержку из бюджета.","Количество не выражено явно. Необходимо уточнить, утверждается ли это обо всех государственных предприятиях или лишь о некоторых."],
["Государственная собственность неизбежно порождает неэффективность.","Общее причинное утверждение, усиленное модальностью необходимости. Из двух предшествующих утверждений оно не следует. Для его обоснования необходимо исследовать причинные механизмы, альтернативные факторы и возможные контрпримеры."],
["Все предприятия необходимо передать в частную собственность.","Нормативное утверждение. Для его обоснования требуются дополнительные положения о целях экономической политики, сравнительной эффективности форм собственности и последствиях приватизации."]
]);
review(slots.review,[
["Чем высказывание отличается от понятия?","Понятие позволяет мыслить предметы посредством их признаков. Высказывание утверждает или отрицает некоторое положение дел и допускает оценку истинности."],
["Может ли истинное высказывание быть необоснованным?","Да. Человек может случайно угадать действительное положение дел, не располагая достаточными основаниями для своего утверждения."],
["Чем неизвестная истинность отличается от ложности?","Неизвестность характеризует состояние наших знаний. Ложность означает несоответствие содержания высказывания действительности."],
["Чем предикат с переменной отличается от законченного высказывания?","Истинность предиката с незаданной переменной зависит от её значения. Подстановка конкретного значения или связывание переменной квантором может образовать высказывание."],
["Какие четыре формы категорических высказываний выделяет традиционная логика?","Общеутвердительные A, общеотрицательные E, частноутвердительные I и частноотрицательные O."],
["Исключает ли слово «некоторые» в формальной логике возможность того, что указанным свойством обладают все предметы?","Нет. Оно означает существование хотя бы одного соответствующего предмета."],
["Как опровергнуть общее утвердительное высказывание?","Необходимо установить существование хотя бы одного предмета рассматриваемого класса, не обладающего указанным свойством."],
["Могут ли два противоположных высказывания быть одновременно ложными?","Да. Например, если часть предприятий прибыльна, а часть нет, то утверждения «Все предприятия прибыльны» и «Ни одно предприятие не прибыльно» ложны."],
["Могут ли противоречащие высказывания быть одновременно истинными?","Нет. В классической логике одно из противоречащих высказываний истинно, другое ложно."],
["Почему для традиционного логического квадрата необходимо условие непустого объёма субъекта?","Потому что при отсутствии соответствующих предметов оба общих высказывания могут оказаться истинными, а оба частных — ложными."],
["Какое значение имеет порядок кванторов?","Он определяет структуру утверждаемой зависимости. Существование отдельного решения для каждой задачи не равнозначно существованию одного решения для всех задач."],
["Почему утверждение о возможности события не равнозначно утверждению о его неизбежности?","Возможность означает допустимость хотя бы одного варианта, в котором событие происходит. Необходимость предполагает его наступление во всех рассматриваемых допустимых вариантах."],
["Можно ли непосредственно вывести нравственное предписание из описания поведения людей?","Нет. Для обоснования предписания необходимы дополнительные нормативные или оценочные положения."],
["Чем гипотеза отличается от теоремы?","Гипотеза представляет собой предположение, требующее проверки или доказательства. Теорема является утверждением, логически доказанным на основании принятых исходных положений."]
]);
