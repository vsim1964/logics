/* Занятие 5. Логические операции. */
"use strict";
const slots=Object.fromEntries([...document.querySelectorAll("[data-widget]")].map(e=>[e.dataset.widget,e]));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const card=(t,s)=>'<div class="l3-card"><strong>'+t+'</strong><p>'+s+'</p></div>';
const grid=a=>'<div class="l3-grid">'+a.join("")+'</div>';
const cap=s=>'<p class="l3-caption">'+s+'</p>';
const num=v=>'<span class="l5-value '+(v?'yes':'no')+'">'+Number(v)+'</span>';
const truth=v=>'<strong class="'+(v?'correct':'wrong')+'">'+(v?'Истина':'Ложь')+'</strong>';
const verdict=(v,a,b)=>'<strong class="'+(v?'correct':'wrong')+'">'+(v?a:b)+'</strong>';
const table=(head,rows)=>'<div class="table-scroll"><table><thead><tr>'+head.map(h=>'<th scope="col">'+h+'</th>').join("")+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
const rows=n=>Array.from({length:2**n},(_,i)=>Array.from({length:n},(_,j)=>Boolean((2**n-1-i)&(1<<(n-j-1)))));
const ab=rows(2);
const svg=(s,b="0 0 340 180")=>'<svg viewBox="'+b+'" role="img" xmlns="http://www.w3.org/2000/svg">'+s+'</svg>';
const put=(id,s)=>{slots[id].innerHTML=s};
const checkbox=(s,checked)=>'<label class="l3-check"><input type="checkbox" '+(checked?'checked':'')+'>'+s+'</label>';
const checks=(el)=>[...el.querySelectorAll('input[type=checkbox]')].map(x=>x.checked);
const select=(options)=>'<select aria-label="Выберите вариант">'+options.map((o,i)=>'<option value="'+i+'">'+esc(o)+'</option>').join("")+'</select>';
const reset='<button type="button" data-reset>Восстановить исходные условия</button>';
function model(id,controls,draw,defaults){
 const el=slots[id];el.innerHTML='<div class="l3-controls">'+controls+'</div><output aria-live="polite"></output>';
 const out=el.querySelector("output");const update=()=>{out.innerHTML=draw(el)};
 el.addEventListener("input",update);el.addEventListener("change",update);
 el.addEventListener("click",e=>{if(e.target.matches("[data-reset]")){defaults?.(el);update()}});
 update();
}
function setChecks(el,values){[...el.querySelectorAll('input[type=checkbox]')].forEach((x,i)=>x.checked=values[i]);}
function venn(mode,id){
 const a='<circle cx="120" cy="85" r="70"/>',b='<circle cx="220" cy="85" r="70"/>';
 let fill='';
 if(mode==='and')fill='<g clip-path="url(#'+id+'a)" fill="#729670">'+b+'</g>';
 if(mode==='or')fill='<g fill="#658aa6" fill-opacity=".65">'+a+b+'</g>';
 if(mode==='xor')fill='<g fill="#658aa6"><g mask="url(#'+id+'bmask)">'+a+'</g><g mask="url(#'+id+'amask)">'+b+'</g></g>';
 if(mode==='nand')fill='<rect x="4" y="4" width="332" height="162" rx="6" fill="#658aa6" fill-opacity=".5"/><g clip-path="url(#'+id+'a)" fill="#f4f8fc">'+b+'</g>';
 if(mode==='nor')fill='<rect x="4" y="4" width="332" height="162" rx="6" fill="#658aa6" fill-opacity=".5"/><g fill="#f4f8fc">'+a+b+'</g>';
 const defs='<defs><clipPath id="'+id+'a">'+a+'</clipPath><mask id="'+id+'amask"><rect width="340" height="180" fill="white"/>'+a.replace('/>',' fill="black"/>')+'</mask><mask id="'+id+'bmask"><rect width="340" height="180" fill="white"/>'+b.replace('/>',' fill="black"/>')+'</mask></defs>';
 return svg(defs+fill+'<g stroke="#658aa6" stroke-width="1.7" fill="none">'+a+b+'</g><g text-anchor="middle" font-size="17"><text x="98" y="90">A</text><text x="242" y="90">B</text></g>');
}
put("neg",grid([card("Истина → отрицание → ложь",num(true)+" → ¬ → "+num(false)),card("Ложь → отрицание → истина",num(false)+" → ¬ → "+num(true))]));
put("and",venn("and","and")+cap("Выполнены оба условия. В представлении через множества конъюнкции соответствует их пересечение."));
put("or",venn("or","or")+cap("Выполнено хотя бы одно условие. В представлении через множества дизъюнкции соответствует их объединение."));
put("xor",venn("xor","xor")+cap("Выполнено ровно одно условие. Из объединения множеств исключается их общая часть."));
put("imp",'<div class="l5-relation">'+card("A — Основание","Покупка от 5000 рублей")+'<span>→</span>'+card("B — Следствие","Получение скидки")+'</div>');
put("eq",'<div class="l5-relation">'+card("A","Если A, то B")+'<span>↔</span>'+card("B","Если B, то A")+'</div>'+cap("Эквивалентность требует выполнения обеих импликаций."));
put("cases",grid([[6000,true,true,"Покупатель выполнил условие и получил скидку."],[6000,false,false,"Покупатель выполнил условие, но скидку не получил. Правило нарушено."],[3000,true,true,"Покупатель получил скидку по другому основанию. Наше правило этого не запрещает."],[3000,false,true,"Условие не выполнено. Правило предоставления скидки не нарушено."]].map(([s,d,v,t])=>card(s+" ₽ · "+verdict(v,"Не нарушено","Нарушено"),"Условие A: "+(s>=5000?"выполнено":"не выполнено")+"<br>Следствие B: "+(d?"скидка получена":"скидки нет")+"<br>"+t))));
function tree(right,a,b,c){
 const vals=right?[a||(b&&c),b&&c,a,b,c]:[(a||b)&&c,a||b,a,b,c];
 const pos=right?[[170,30,"∨"],[245,92,"∧"],[65,156,"A"],[205,156,"B"],[290,156,"C"]]:[[170,30,"∧"],[95,92,"∨"],[50,156,"A"],[140,156,"B"],[275,156,"C"]];
 const lines=right?[[0,1],[0,2],[1,3],[1,4]]:[[0,1],[0,4],[1,2],[1,3]];
 return svg('<g stroke="#8998a5" stroke-width="1.6">'+lines.map(([i,j])=>'<path d="M'+pos[i][0]+' '+pos[i][1]+' L'+pos[j][0]+' '+pos[j][1]+'"/>').join("")+'</g>'+pos.map(([x,y,t],i)=>'<circle cx="'+x+'" cy="'+y+'" r="22" fill="'+(vals[i]===undefined?'#e8f0f8':vals[i]?'#dcecdf':'#f0dcd7')+'" stroke="#658aa6"/><text x="'+x+'" y="'+(y+5)+'" text-anchor="middle" font-size="19">'+t+'</text>').join(""),"0 0 340 185");
}
put("tree",tree(false)+cap("Дерево логического выражения. Исходные высказывания соединяются последовательно, образуя сложное высказывание."));
put("dist",'<div class="l3-flow">'+card("Паспорт И (диплом ИЛИ свидетельство)","A ∧ (B ∨ C)")+'<div class="l3-arrow">↕</div>'+grid([card("Паспорт И диплом","A ∧ B"),card("Паспорт И свидетельство","A ∧ C")])+card("ИЛИ","(A ∧ B) ∨ (A ∧ C)")+'</div>'+cap("Логическая равнозначность"));
put("demorgan",grid([card("¬(A ∧ B) ≡ ¬A ∨ ¬B",venn("nand","nand")+cap("Всё, кроме общей части A и B")),card("¬(A ∨ B) ≡ ¬A ∧ ¬B",venn("nor","nor")+cap("Всё, что находится вне обоих множеств"))]));
put("contra",grid([["A → B","Исходная импликация","Если число кратно четырём, то оно чётное.",true],["B → A","Обратная импликация","Если число чётное, то оно кратно четырём.",false],["¬A → ¬B","Импликация с отрицанием обоих высказываний","Если число не кратно четырём, то оно нечётное.",false],["¬B → ¬A","Контрапозиция","Если число нечётное, то оно не кратно четырём.",true]].map(([f,n,e,v])=>card(f+" · "+verdict(v,"Верно в примере","Неверно в примере"),n+"<br>"+e)))+cap("Обратная импликация и импликация с отрицанием обоих высказываний в общем случае не равнозначны исходной."));
put("types",["Тавтология|A ∨ ¬A|Всегда истинно","Контингентное выражение|A ∧ B|Истинность зависит от исходных высказываний","Противоречие|A ∧ ¬A|Всегда ложно"].map((s,i)=>{const [n,f,d]=s.split("|");return card(n+" — "+f,table(["A","B","Результат"],ab.map(([a,b])=>[Number(a),Number(b),num(i===0||i===1&&a&&b)]))+cap(d))}).join(""));
put("gates",svg([["NOT","0",null,1],["AND","1","0",0],["OR","1","0",1],["XOR","1","0",1]].map(([n,a,b,v],i)=>{const y=35+i*65;let shape=n==="NOT"?'<path d="M128 -20 L128 20 L174 0Z"/><circle cx="180" r="6"/><path d="M186 0H253"/>':n==="AND"?'<path d="M130 -25H158A25 25 0 0 1 158 25H130Z M183 0H253"/>':'<path d="M126 -25Q155 -25 171 -16Q184 -8 192 0Q170 25 126 25Q145 0 126 -25Z M192 0H253"/>'+(n==="XOR"?'<path d="M118 -25Q137 0 118 25"/>':'');return '<g transform="translate(0 '+y+')"><g font-size="12"><text x="8" y="4">'+n+'</text><text x="68" y="'+(b===null?4:-8)+'">'+a+'</text>'+(b===null?'':'<text x="68" y="18">'+b+'</text>')+'</g><g fill="none" stroke="#658aa6" stroke-width="1.8">'+(b===null?'<path d="M87 0H128"/>':'<path d="M87 -12H130M87 12H130"/>')+shape+'</g><rect x="260" y="-15" width="50" height="30" rx="5" fill="'+(v?'#dcecdf':'#f0dcd7')+'" stroke="#658aa6"/><text x="285" y="6" text-anchor="middle" font-size="17">'+v+'</text></g>'}).join(""),"0 0 340 270")+cap("Условные обозначения логических вентилей NOT, AND, OR и XOR. Они выполняют соответственно отрицание, конъюнкцию, дизъюнкцию и исключающую дизъюнкцию."));
model("lab1",checkbox("A — кандидат имеет высшее образование",true)+checkbox("B — кандидат имеет профессиональный опыт",false),el=>{const[a,b]=checks(el);return table(["Операция","Формула","Результат"],[["Отрицание A","¬A",!a],["Отрицание B","¬B",!b],["Конъюнкция","A ∧ B",a&&b],["Дизъюнкция","A ∨ B",a||b],["Исключающая дизъюнкция","A ⊕ B",a!==b]].map(([n,f,v])=>[n,f,num(v)+" — "+truth(v)]))+"<p>При требовании образования и опыта кандидат "+verdict(a&&b,"соответствует","не соответствует")+" условиям отбора.</p><p>При требовании образования или опыта кандидат "+verdict(a||b,"соответствует","не соответствует")+" условиям отбора.</p>"});
model("lab2",'<label>Сумма покупки: <span data-sum></span> ₽<input type="range" min="1000" max="10000" step="500" value="6000"></label>'+checkbox("Предоставить покупателю скидку",true),el=>{const s=+el.querySelector('input[type=range]').value,a=s>=5000,[b]=checks(el),i=!a||b,e=a===b;el.querySelector("[data-sum]").textContent=s.toLocaleString("ru-RU");return grid([card("A — сумма от 5000 ₽",num(a)+" "+(a?"Условие выполнено":"Условие не выполнено")),card("B — скидка предоставлена",num(b)+" "+(b?"Скидка есть":"Скидки нет"))])+card("Правило 1. Импликация "+num(i),"Если покупка от 5000 рублей, то предоставляется скидка.<br>"+verdict(i,"Правило не нарушено","Правило нарушено"))+card("Правило 2. Эквивалентность "+num(e),"Скидка предоставляется тогда и только тогда, когда сумма покупки составляет не менее 5000 рублей.<br>"+verdict(e,"Правило не нарушено","Правило нарушено"))+"<p>"+(!i?"Условие выполнено, но скидка не предоставлена. Нарушены оба правила.":!e?"Покупатель получил скидку, не выполнив установленное условие. Первое правило этого не запрещает, второе — запрещает.":"В данной ситуации соблюдены оба правила.")+"</p>"});
model("lab3",checkbox("A — высшее образование",true)+checkbox("B — профессиональный опыт",false)+checkbox("C — успешное собеседование",false)+reset,el=>{const[a,b,c]=checks(el),l=(a||b)&&c,r=a||(b&&c);return grid([card("Правило 1. (A ∨ B) ∧ C",tree(false,a,b,c)+num(l)+" "+verdict(l,"Принят","Не принят")),card("Правило 2. A ∨ (B ∧ C)",tree(true,a,b,c)+num(r)+" "+verdict(r,"Принят","Не принят"))])+"<p>"+(l!==r?"Результаты различаются. Кандидат имеет высшее образование, но не прошёл собеседование. Первое правило не позволяет принять его на работу, второе позволяет.":"При выбранных условиях результаты совпадают. Однако это ещё не означает логической равнозначности двух правил.")+"</p>"},el=>setChecks(el,[true,false,false]));
model("lab4",select(["Отрицание конъюнкции","Отрицание дизъюнкции"])+checkbox("A — истинно",true)+checkbox("B — истинно",false),el=>{const m=+el.querySelector("select").value,[a,b]=checks(el),f=(a,b)=>m?!(a||b):!(a&&b),g=(a,b)=>m?(!a&&!b):(!a||!b),x=m?"¬(A ∨ B)":"¬(A ∧ B)",y=m?"¬A ∧ ¬B":"¬A ∨ ¬B";return grid([card(x,num(f(a,b))),card(y,num(g(a,b)))])+table(["A","B",x,y],ab.map(([x,y])=>[Number(x),Number(y),num(f(x,y)),num(g(x,y))]))+"<p>Результаты совпадают при всех четырёх сочетаниях A и B.</p>"});
const policies=[["Строгая","A ∧ B ∧ C ∧ ¬D","Требуются стабильный доход, положительная кредитная история, обеспечение и отсутствие просроченной задолженности.",(a,b,c,d)=>a&&b&&c&&!d],["Стандартная","A ∧ (B ∨ C) ∧ ¬D","Требуется стабильный доход, положительная кредитная история или обеспечение, а также отсутствие просроченной задолженности.",(a,b,c,d)=>a&&(b||c)&&!d],["Гибкая","((A ∧ B) ∨ C) ∧ ¬D","Требуются стабильный доход вместе с положительной кредитной историей либо обеспечение. Просроченная задолженность должна отсутствовать.",(a,b,c,d)=>((a&&b)||c)&&!d]];
model("lab5","<strong>Характеристики заёмщика</strong>"+["A — стабильный доход","B — положительная кредитная история","C — обеспечение по кредиту","D — просроченная задолженность"].map((s,i)=>checkbox(s,i<2)).join("")+"<label>Политика кредитования "+select(policies.map(p=>p[0])).replace('value="1"','value="1" selected')+"</label>"+reset,el=>{const v=checks(el),p=policies[+el.querySelector("select").value],r=p[3](...v);return card("Логическая формула: "+p[1],p[2])+'<p class="formula">'+verdict(r,"Кредит одобрен","В кредите отказано")+'</p><strong>Сравнение результатов трёх моделей</strong>'+table(["Политика","Формула","Решение"],policies.map(p=>[p[0],p[1],verdict(p[3](...v),"Одобрение","Отказ")]))},el=>{setChecks(el,[true,true,false,false]);el.querySelector("select").value="1"});
const expressions=[["¬A ∨ B",2,(a,b)=>!a||b],["¬(A ∧ B)",2,(a,b)=>!(a&&b)],["(A ∨ B) ∧ C",3,(a,b,c)=>(a||b)&&c],["A → (B ∧ C)",3,(a,b,c)=>!a||(b&&c)],["(A → B) ∧ (B → A)",2,(a,b)=>(!a||b)&&(!b||a)],["(A ∧ B) ∨ ¬C",3,(a,b,c)=>(a&&b)||!c],["(A → B) ↔ (¬B → ¬A)",2,(a,b)=>(!a||b)===(b||!a)]];
{
 const el=slots.lab6;el.innerHTML=select(expressions.map(e=>e[0]))+'<div data-table></div><div class="l3-toolbar"><button data-check disabled>Проверить таблицу</button><button data-clear>Заполнить заново</button></div><output aria-live="polite"></output>';
 const sel=el.querySelector("select"),area=el.querySelector("[data-table]"),out=el.querySelector("output"),btn=el.querySelector("[data-check]");
 let ans={},rr=[],expr;
 function draw(){expr=expressions[+sel.value];rr=rows(expr[1]);area.innerHTML=table(["A","B","C"].slice(0,expr[1]).concat("Ваш ответ"),rr.map((r,i)=>r.map(Number).concat('<div class="l5-choices"><button data-row="'+i+'" data-v="0" aria-pressed="'+(ans[i]===0)+'">0</button><button data-row="'+i+'" data-v="1" aria-pressed="'+(ans[i]===1)+'">1</button></div>')));btn.disabled=Object.keys(ans).length!==rr.length;out.innerHTML=""}
 function clear(){ans={};draw()}
 sel.addEventListener("change",clear);
 el.addEventListener("click",e=>{const b=e.target;if(b.matches("[data-row]")){ans[+b.dataset.row]=+b.dataset.v;draw()}else if(b.matches("[data-clear]"))clear();else if(b===btn){let vs=rr.map(r=>Number(expr[2](...r)));out.innerHTML=table(["A","B","C"].slice(0,expr[1]).concat("Ваш ответ","Правильный ответ"),rr.map((r,i)=>r.map(Number).concat(ans[i],verdict(ans[i]===vs[i],vs[i]+" ✓",vs[i]+" ✗"))))+"<p>Правильных ответов: "+vs.filter((v,i)=>v===ans[i]).length+" из "+vs.length+".</p><p>Тип выражения: "+(vs.every(Boolean)?"тавтология":vs.every(v=>!v)?"логическое противоречие":"контингентное выражение")+".</p>"}});
 clear();
}
const translations=[
["Предприятие получает прибыль, но не выплачивает дивиденды.","A — получает прибыль; B — выплачивает дивиденды.",["A ∧ ¬B","¬A ∧ B","A ∨ ¬B","A → B"],0,"Союз «но» в данном случае соединяет утверждение A с отрицанием B посредством конъюнкции."],
["Кандидат должен иметь образование или опыт. Допускается наличие обоих качеств.","A — образование; B — опыт.",["A ∧ B","A ⊕ B","A ∨ B","A ↔ B"],2,"Используется включающая дизъюнкция: достаточно хотя бы одного признака."],
["Неверно, что организация одновременно прибыльна и получает субсидии.","A — прибыльность; B — получение субсидий.",["¬A ∧ ¬B","¬(A ∧ B)","A ∧ ¬B","¬(A ∨ B)"],1,"Отрицание относится ко всей конъюнкции, а не к каждому высказыванию по отдельности."],
["Если товар оплачен, то он передаётся покупателю.","A — товар оплачен; B — товар передан.",["B → A","A ↔ B","A ∧ B","A → B"],3,"Оплата является основанием условного высказывания, передача товара — его следствием."],
["Устройство работает от сети либо от аккумулятора, но не от обоих источников одновременно.","A — работа от сети; B — работа от аккумулятора.",["A ⊕ B","A ∨ B","A ∧ B","¬A ∧ ¬B"],0,"В условии исключается одновременная истинность A и B."],
["Доступ разрешается тогда и только тогда, когда введён правильный пароль.","A — доступ разрешён; B — пароль правильный.",["A → B","A ∨ B","A ↔ B","B → A"],2,"Установлена двусторонняя зависимость между правильностью пароля и разрешением доступа."],
["Он не является ни собственником, ни директором предприятия.","A — собственник; B — директор.",["¬A ∨ ¬B","¬A ∧ ¬B","¬(A ∧ B)","A ⊕ B"],1,"Отрицаются оба признака. Равнозначная запись — ¬(A ∨ B)."]];
{
 const el=slots.lab7;let i=0,ans={};
 function draw(){const[q,vars,opts,correct,ex]=translations[i],answered=ans[i]!==undefined;el.innerHTML='<div class="l3-toolbar"><span>Задание '+(i+1)+' из '+translations.length+'</span><span>Верно: '+translations.filter((t,j)=>ans[j]===t[3]).length+'</span></div><div class="l3-bar"><span style="width:'+Object.keys(ans).length/translations.length*100+'%"></span></div><p><strong>'+q+'</strong></p><p class="l3-caption">'+vars+'</p><fieldset><legend>Выберите формулу</legend>'+opts.map((o,j)=>'<label class="l3-check"><input type="radio" name="translation5" value="'+j+'" '+(ans[i]===j?'checked':'')+'>'+o+'</label>').join("")+'</fieldset>'+(answered?'<p>'+verdict(ans[i]===correct,"Правильно","Правильный ответ: "+opts[correct])+'<br>'+ex+'</p>':'')+'<div class="l3-toolbar"><button data-prev '+(i===0?'disabled':'')+'>Назад</button><button data-next '+(!answered?'disabled':'')+'>'+(i===translations.length-1?'Начать заново':'Далее')+'</button></div>';}
 el.addEventListener("change",e=>{if(e.target.matches('input[type=radio]')){ans[i]=+e.target.value;draw()}});
 el.addEventListener("click",e=>{if(e.target.matches("[data-prev]")){i--;draw()}if(e.target.matches("[data-next]")){if(i===translations.length-1){i=0;ans={}}else i++;draw()}});draw();
}
const pairs=[["A ∧ B","B ∧ A",(a,b)=>a&&b,(a,b)=>b&&a,"Закон переместительности конъюнкции."],["A → B","B → A",(a,b)=>!a||b,(a,b)=>!b||a,"Обратная импликация неравнозначна исходной."],["¬(A ∧ B)","¬A ∧ ¬B",(a,b)=>!(a&&b),(a,b)=>!a&&!b,"При отрицании конъюнкции необходимо заменить её дизъюнкцией отрицаний."],["A → B","¬B → ¬A",(a,b)=>!a||b,(a,b)=>b||!a,"Это закон контрапозиции."],["A ↔ B","¬(A ⊕ B)",(a,b)=>a===b,(a,b)=>!(a!==b),"Эквивалентность является отрицанием исключающей дизъюнкции."],["¬(A → B)","A ∧ ¬B",(a,b)=>!(!a||b),(a,b)=>a&&!b,"Импликация ложна только при истинном основании и ложном следствии."]];
{
 const el=slots.lab8;let i=0,ans=null;
 function draw(){const[a,b,f,g,e]=pairs[i],same=ab.every(r=>f(...r)===g(...r));el.innerHTML=select(pairs.map((p,j)=>"Задание "+(j+1)+": "+p[0]+" и "+p[1]))+grid([card("Выражение 1",a),card("Выражение 2",b)])+'<fieldset><legend>Равнозначны ли эти выражения?</legend><label class="l3-check"><input type="radio" name="pair5" value="yes" '+(ans===true?'checked':'')+'>Да</label><label class="l3-check"><input type="radio" name="pair5" value="no" '+(ans===false?'checked':'')+'>Нет</label></fieldset>'+(ans!==null?table(["A","B",a,b,"Совпадение"],ab.map(r=>r.map(Number).concat(num(f(...r)),num(g(...r)),verdict(f(...r)===g(...r),"Да","Нет"))))+"<p>"+verdict(ans===same,"Ответ верный","Ответ неверный")+"<br>"+e+"</p>":"")+'<button data-next>Следующее задание</button>';el.querySelector("select").value=String(i)}
 el.addEventListener("change",e=>{if(e.target.matches("select")){i=+e.target.value;ans=null}else ans=e.target.value==="yes";draw()});el.addEventListener("click",e=>{if(e.target.matches("[data-next]")){i=(i+1)%pairs.length;ans=null;draw()}});draw();
}
const review=[
["Чем простое высказывание отличается от сложного?","В рамках логики высказываний простое высказывание рассматривается как неделимая единица. Сложное образуется посредством применения логических операций к другим высказываниям."],
["Чем ложность высказывания отличается от незнания его истинностного значения?","Ложность характеризует само высказывание, а незнание — состояние осведомлённости человека."],
["При каких условиях конъюнкция истинна?","Только при одновременной истинности всех соединяемых ею высказываний."],
["Чем включающая дизъюнкция отличается от исключающей?","Включающая дизъюнкция допускает истинность обоих высказываний. Исключающая требует истинности ровно одного из них."],
["При каких условиях импликация ложна?","Только тогда, когда основание истинно, а следствие ложно."],
["Почему импликацию нельзя отождествлять с причинностью?","Материальная импликация определяется истинностными значениями высказываний и сама по себе ничего не сообщает о механизме причинной связи между явлениями."],
["Как связаны импликация и эквивалентность?","Эквивалентность равнозначна конъюнкции двух импликаций: A → B и B → A."],
["Как правильно построить отрицание конъюнкции?","Согласно первому закону де Моргана, отрицание конъюнкции равнозначно дизъюнкции отрицаний: ¬(A ∧ B) ≡ ¬A ∨ ¬B."],
["Чему равнозначно отрицание импликации?","Выражению A ∧ ¬B, то есть одновременной истинности основания и ложности следствия."],
["Что такое контрапозиция?","Преобразование A → B в логически равнозначное выражение ¬B → ¬A."],
["Чем тавтология отличается от истинного высказывания о действительности?","Тавтология истинна в силу своей логической формы при любых исходных истинностных значениях. Истинность обычного высказывания о действительности зависит от положения дел в мире."],
["Как установить логическую равнозначность двух выражений?","Можно построить их таблицы истинности и проверить совпадение результатов во всех строках либо применить установленные законы логических преобразований."],
["Почему при построении сложных высказываний необходимо учитывать расположение скобок?","Скобки определяют структуру выражения и порядок выполнения операций. Изменение группировки может изменить истинностное значение всего высказывания."]];
put("review",'<div class="l3-review">'+review.map(([q,a],i)=>'<details><summary>'+Number(i+1)+'. '+esc(q)+'</summary><p>'+esc(a)+'</p></details>').join("")+'</div>');
