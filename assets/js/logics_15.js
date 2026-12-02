(() => {
"use strict";
const $=id=>document.getElementById(id);
const fmt=(n,d=1)=>Number(n).toLocaleString("ru-RU",{minimumFractionDigits:d,maximumFractionDigits:d});
const rub=n=>Math.round(n).toLocaleString("ru-RU")+" ₽";
const range=(id,label,min,max,step,val)=>'<label class="l14-control"><span>'+label+' <output id="'+id+'-v"></output></span><input id="'+id+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'"></label>';
const btn=(id,label,primary=false)=>'<button type="button" id="'+id+'"'+(primary?' class="primary"':'')+'>'+label+'</button>';
const buttons=x=>'<div class="l14-buttons">'+x+'</div>';
const metric=(label,value)=>'<div><small>'+label+'</small><strong>'+value+'</strong></div>';
const metrics=items=>'<div class="l15-metrics">'+items.map(x=>metric(...x)).join("")+'</div>';
const bar=(label,p,color="#658aa6")=>'<div class="l14-barlabel">'+label+'</div><div class="l14-bar"><i style="width:'+Math.max(0,Math.min(100,p))+'%;background:'+color+'"></i></div>';
const listen=(ids,fn)=>ids.forEach(id=>$(id).addEventListener("input",fn));
const value=id=>Number($(id).value);
const output=(id,text)=>{$(id+"-v").textContent=text};
const chart=(values,expected=null,xlabel="Число испытаний",dot=false,baseIndex=1)=>{
 const W=340,L=36,R=324,top=20,bottom=180;
 const n=values.length;
 const step=Math.max(1,Math.floor(n/600));
 const points=values.map((v,i)=>[v,i]).filter(([v,i])=>i%step===0||i===n-1);
 const x=i=>L+i/Math.max(1,n-1)*(R-L);
 const y=v=>bottom-v*(bottom-top);
 let out='<svg class="l15-svg" viewBox="0 0 340 215" role="img" aria-label="График изменения вероятности">';
 for(const p of [0,.25,.5,.75,1]) out+='<path d="M'+L+' '+y(p)+'H'+R+'" stroke="currentColor" stroke-opacity=".13"/><text x="30" y="'+(y(p)+4)+'" text-anchor="end" font-size="10">'+p*100+'%</text>';
 if(expected!==null) out+='<path d="M'+L+' '+y(expected)+'H'+R+'" stroke="#bc935b" stroke-dasharray="5 4" stroke-width="1.8"/>';
 if(n) {
 out+='<polyline points="'+points.map(([v,i])=>x(i)+','+y(v)).join(' ')+'" stroke="#658aa6" fill="none" stroke-width="2" stroke-linejoin="round"/>';
 if(dot||n===1) out+=points.map(([v,i])=>'<circle cx="'+x(i)+'" cy="'+y(v)+'" r="'+(n>15?2:4)+'" fill="#658aa6"/>').join("");
 }else out+='<text x="180" y="100" text-anchor="middle" font-size="11">Проведите серию испытаний</text>';
 out+='<text x="36" y="197" font-size="10">'+baseIndex+'</text><text x="324" y="197" text-anchor="end" font-size="10">'+Math.max(baseIndex,n-1+baseIndex)+'</text><text x="180" y="212" text-anchor="middle" font-size="10">'+xlabel+'</text></svg>';
 return out;
};

// 1. Закон больших чисел.
{
 const root=$("lab15-1"); let results=[];
 root.innerHTML=range("coin-p","Теоретическая вероятность орла",5,95,5,50)+buttons([1,10,100,1000].map(n=>btn("coin-"+n,n===1?"1 бросок":n+" бросков",n===1000)).join(""))+'<div id="coin-result" aria-live="polite"></div>'+buttons(btn("coin-reset","Начать новую серию"));
 const draw=()=>{
 const p=value("coin-p"); output("coin-p",p+"%");
 let h=0;const f=results.map((v,i)=>{h+=v;return h/(i+1)});
 const n=results.length, freq=n?h/n:0;
 $("coin-result").innerHTML=metrics([["Испытания",n],["Орёл",h],["Решка",n-h]])+chart(f,p/100)+'<div class="l14-legend"><span><i style="background:#658aa6"></i>Наблюдаемая частота</span><span><i style="background:#bc935b"></i>Теоретическая вероятность</span></div>'+metrics([["Частота выпадения орла",n?fmt(freq*100,2)+"%":"—"],["Абсолютное отклонение от вероятности",n?fmt(Math.abs(freq*100-p),2)+" п. п.":"—"]]);
 };
 $("coin-p").oninput=()=>{results=[];draw()};
 for(const n of [1,10,100,1000]) $("coin-"+n).onclick=()=>{const p=value("coin-p")/100;for(let i=0;i<n;i++)results.push(Math.random()<p?1:0);draw()};
 $("coin-reset").onclick=()=>{results=[];draw()};
 draw();
}

// 2. Шары с возвращением и без возвращения.
{
 const root=$("lab15-2");
 root.innerHTML=range("ball-w","Белые шары",1,10,1,5)+range("ball-b","Чёрные шары",1,10,1,5)+'<label class="l14-control"><span>Способ извлечения</span><select id="ball-mode"><option value="yes">С возвращением</option><option value="no" selected>Без возвращения</option></select></label><div id="ball-picture"></div><label class="l14-control"><span>Какой шар извлечён первым?</span><select id="ball-first"><option value="white">Белый</option><option value="black">Чёрный</option></select></label><div id="ball-result" aria-live="polite"></div>'+buttons(btn("ball-reset","Восстановить исходные условия"));
 const ball=(w,b,label)=>'<div><div class="l14-barlabel">'+label+'</div><div class="l15-balls">'+Array.from({length:w+b},(_,i)=>'<i class="l15-ball" style="background:'+(i<w?"#f2f2ee":"#363a40")+'"></i>').join("")+'</div><div class="l14-barlabel">'+(w+b)+' шаров</div></div>';
 const draw=()=>{let w=value("ball-w"),b=value("ball-b"),re=$("ball-mode").value==="yes",first=$("ball-first").value;
 output("ball-w",w);output("ball-b",b);
 let w2=w-Number(!re&&first==="white"),b2=b-Number(!re&&first==="black");
 $("ball-picture").innerHTML='<div class="l15-grid">'+ball(w,b,"До извлечения")+ball(w2,b2,"После извлечения")+'</div>';
 $("ball-result").innerHTML=metrics([["Первоначальная вероятность белого шара",fmt(100*w/(w+b))+"%"],["Вероятность белого шара при втором извлечении",fmt(100*w2/(w2+b2))+"%"]])+'<p>'+ (re?"Состав коробки восстановлен. При независимом случайном извлечении вероятность не изменилась.":"Состав коробки изменился. Вероятность второго исхода зависит от результата первого извлечения.")+'</p>';
 };
 listen(["ball-w","ball-b","ball-mode","ball-first"],draw);
 $("ball-reset").onclick=()=>{$("ball-w").value=5;$("ball-b").value=5;$("ball-mode").value="no";$("ball-first").value="white";draw()};draw();
}

// 3. Байесовское обновление.
{
 const root=$("lab15-3");
 root.innerHTML=range("bayes-prior","Априорная вероятность гипотезы",0.1,50,0.1,1)+range("bayes-sens","Положительный результат при истинной гипотезе",1,100,1,99)+range("bayes-false","Положительный результат при ложной гипотезе",0.1,100,0.1,5)+'<div id="bayes-result" aria-live="polite"></div>'+buttons(btn("bayes-reset","Восстановить исходные условия"));
 const draw=()=>{
 const p=value("bayes-prior"),s=value("bayes-sens"),f=value("bayes-false");
 [["bayes-prior",p],["bayes-sens",s],["bayes-false",f]].forEach(([id,v])=>output(id,fmt(v,Number.isInteger(v)?0:1)+"%"));
 const tp=p/100*s/100,fp=(1-p/100)*f/100,post=tp/(tp+fp);
 $("bayes-result").innerHTML=metrics([["Априорная вероятность",fmt(p)+"%"],["Апостериорная вероятность",fmt(100*post,2)+"%"]])+'<p class="l14-barlabel">Состав группы с положительным результатом</p><div class="l15-stack"><i style="width:'+100*post+'%;background:#719677"></i><i style="width:'+100*(1-post)+'%;background:#c19760"></i></div><div class="l14-legend"><span><i style="background:#719677"></i>Истинная гипотеза — '+fmt(100*post)+'%</span><span><i style="background:#c19760"></i>Ложная гипотеза — '+fmt(100*(1-post))+'%</span></div><p class="l14-barlabel">Ожидаемые результаты для 10 000 наблюдений</p><div class="table-scroll"><table><tr><th>Результат</th><th>Число случаев</th></tr><tr><td>Истинно положительные</td><td>'+fmt(10000*tp)+'</td></tr><tr><td>Ложноположительные</td><td>'+fmt(10000*fp)+'</td></tr><tr><td>Все положительные</td><td><strong>'+fmt(10000*(tp+fp))+'</strong></td></tr></table></div><p class="l12-caption">Дробные значения обозначают математически ожидаемое, а не фактически наблюдавшееся число случаев.</p>';
 };
 listen(["bayes-prior","bayes-sens","bayes-false"],draw);
 $("bayes-reset").onclick=()=>{$("bayes-prior").value=1;$("bayes-sens").value=99;$("bayes-false").value=5;draw()};draw();
}

// 4. Последовательное обновление.
{
 const root=$("lab15-4"); const types=[["Слабое подтверждение",1.5],["Умеренное подтверждение",3],["Сильное подтверждение",10],["Нейтральное свидетельство",1],["Умеренное возражение",1/3],["Сильное возражение",0.1]];
 let list=[];
 root.innerHTML=range("update-prior","Первоначальная вероятность",1,99,1,20)+'<p class="l14-barlabel">Добавьте свидетельство</p>'+buttons(types.map((e,i)=>btn("update-add-"+i,e[0])).join(""))+'<div id="update-result" aria-live="polite"></div>'+buttons(btn("update-undo","Отменить последнее")+btn("update-reset","Начать заново"))+'<p class="l12-caption">Лаборатория предполагает, что заданные отношения правдоподобия применимы на каждом очередном этапе исследования.</p>';
 const draw=()=>{
 const p=value("update-prior");output("update-prior",p+"%");
 // Accumulate in log-odds to prevent overflow after repeated evidence.
 let logodds=Math.log(p/(100-p));
 const probs=[p/100,...list.map(i=>{logodds+=Math.log(types[i][1]);return 1/(1+Math.exp(-logodds))})];
 $("update-result").innerHTML=metrics([["Текущая вероятность гипотезы",fmt(probs.at(-1)*100,2)+"%"]])+chart(probs,null,"Этап исследования",true,0)+'<div class="l15-evidence">'+list.map((i,j)=>'<p><span>'+(j+1)+'. '+types[i][0]+'<br><small>LR = '+fmt(types[i][1],2)+'</small></span><b>'+fmt(probs[j+1]*100)+'%</b></p>').join("")+'</div>';
 $("update-undo").disabled=!list.length;
 };
 listen(["update-prior"],draw);
 types.forEach((e,i)=>{$("update-add-"+i).onclick=()=>{list.push(i);draw()}});
 $("update-undo").onclick=()=>{list.pop();draw()};$("update-reset").onclick=()=>{list=[];$("update-prior").value=20;draw()};draw();
}

// 5. Вероятность ущерба и резервы.
{
 const root=$("lab15-5");
 root.innerHTML=range("risk-p","Вероятность неблагоприятного события",0.1,100,0.1,1)+range("risk-loss","Возможный ущерб",1000,2000000,1000,1000000)+range("risk-reserve","Доступные финансовые резервы",0,2000000,10000,200000)+'<div id="risk-result" aria-live="polite"></div>'+buttons(btn("risk-reset","Восстановить исходные условия"));
 const draw=()=>{const p=value("risk-p"),loss=value("risk-loss"),reserve=value("risk-reserve"),max=Math.max(loss,reserve);
 output("risk-p",fmt(p,Number.isInteger(p)?0:1)+"%");output("risk-loss",rub(loss));output("risk-reserve",rub(reserve));
 $("risk-result").innerHTML=metrics([["Ожидаемый ущерб",rub(loss*p/100)],["Максимальный ущерб в данной модели",rub(loss)]])+bar("Финансовые резервы — "+rub(reserve),100*reserve/max)+bar("Возможный ущерб — "+rub(loss),100*loss/max,"#b77764")+metrics([["Вероятность ущерба, превышающего резервы",fmt(loss>reserve?p:0)+"%"]])+'<p>'+(loss>reserve?"При наступлении неблагоприятного события имеющихся резервов будет недостаточно для покрытия ущерба.":"В рамках данной модели финансовые резервы позволяют покрыть возможный ущерб.")+'</p>';
 };
 listen(["risk-p","risk-loss","risk-reserve"],draw);
 $("risk-reset").onclick=()=>{$("risk-p").value=1;$("risk-loss").value=1000000;$("risk-reserve").value=200000;draw()};draw();
}

// 6. Конкурирующие гипотезы.
{
 const root=$("lab15-6"),names=["Экономический кризис","Борьба внутри элиты","Внешнеполитические обстоятельства"],colors=["#668fb9","#bd925e","#819b73"],initial=[80,30,20];
 root.innerHTML='<strong>Априорные оценки</strong><p class="l12-caption">Задайте относительные веса гипотез. Они автоматически нормируются до 100%.</p>'+names.map((n,i)=>range("hyp-w"+i,n,1,20,1,1)).join("")+'<hr><strong>Вероятность свидетельства при истинности каждой гипотезы</strong>'+names.map((n,i)=>range("hyp-l"+i,n,0,100,5,initial[i])).join("")+'<div id="hyp-result" aria-live="polite"></div>'+buttons(btn("hyp-reset","Восстановить исходные условия"));
 const draw=()=>{const w=names.map((n,i)=>value("hyp-w"+i)),l=names.map((n,i)=>value("hyp-l"+i)),sum=w.reduce((a,b)=>a+b,0),pri=w.map(v=>v/sum),joint=pri.map((v,i)=>v*l[i]/100),total=joint.reduce((a,b)=>a+b,0);
 names.forEach((n,i)=>{output("hyp-w"+i,fmt(pri[i]*100)+"%");output("hyp-l"+i,l[i]+"%")});
 $("hyp-result").innerHTML=total?'<p class="l14-barlabel">Вероятности после получения свидетельства</p>'+names.map((n,i)=>bar(n+" — "+fmt(100*joint[i]/total)+"%",100*joint[i]/total,colors[i])+'<p class="l12-caption">Первоначальная вероятность: '+fmt(pri[i]*100)+'%.</p>').join(""):'<p class="l14-feedback">Ни одна из гипотез не допускает наблюдаемого свидетельства. Необходимо пересмотреть исходную модель.</p>';
 };
 listen(names.flatMap((n,i)=>["hyp-w"+i,"hyp-l"+i]),draw);
 $("hyp-reset").onclick=()=>{names.forEach((n,i)=>{$("hyp-w"+i).value=1;$("hyp-l"+i).value=initial[i]});draw()};draw();
}

// 7. Контроль понимания.
{
 const root=$("lab15-7");
 const tasks=[
 ["Симметричная монета восемь раз подряд выпала орлом. Какова вероятность решки при следующем независимом броске?",["Более 50%","Ровно 50%","Менее 50%"],1,"При независимых испытаниях предыдущие результаты не изменяют вероятность следующего исхода."],
 ["Вероятность события A составляет 30%, события B — 40%. События независимы. Какова вероятность наступления обоих событий?",["70%","35%","12%"],2,"Для независимых событий вероятности совместного наступления перемножаются: 0,3 × 0,4 = 0,12."],
 ["Событию была приписана вероятность 95%, но оно не произошло. Что следует из этого факта?",["Прогноз обязательно ошибочен","Самого этого факта недостаточно для оценки прогноза","Первоначальная вероятность равнялась нулю"],1,"Даже при вероятности 95% остаётся 5% вероятности ненаступления события."],
 ["Некоторое свидетельство одинаково вероятно при истинности и ложности гипотезы. Как оно изменяет вероятность гипотезы?",["Повышает","Понижает","Не изменяет"],2,"Отношение правдоподобия равно единице. Свидетельство не позволяет различить гипотезу и её отрицание."],
 ["Три автора сообщают об одном историческом событии, опираясь на один и тот же документ. Как следует учитывать эти сообщения?",["Как три независимых свидетельства","Как зависимые сообщения, имеющие общий источник","Как доказательство ложности документа"],1,"Количество повторений информации не равнозначно количеству независимых источников."],
 ["Что не может быть более вероятным, чем утверждение «Он историк»?",["Он историк или преподаватель","Он историк и преподаватель","Он преподаватель"],1,"Вероятность конъюнкции двух утверждений не может превышать вероятность каждого из них."],
 ["Вероятность неблагоприятного события составляет 2%, возможный ущерб — 500 000 рублей. Каков ожидаемый ущерб?",["1 000 рублей","10 000 рублей","250 000 рублей"],1,"Математическое ожидание ущерба равно 500 000 × 0,02 = 10 000 рублей."],
 ["Если вероятность положительного теста при наличии заболевания составляет 99%, равна ли вероятность заболевания при положительном тесте 99%?",["Да, эти вероятности равны","Нет, нужны дополнительные данные","Да, если тест проведён правильно"],1,"Необходимы сведения об исходной распространённости заболевания и частоте ложноположительных результатов."],
 ["Исследователь увеличил объём систематически смещённой выборки в сто раз. Устраняет ли это смещение?",["Да","Нет","Только если выборка больше тысячи наблюдений"],1,"Увеличение выборки уменьшает некоторые случайные ошибки, но само по себе не исправляет систематическую ошибку отбора."],
 ["Вероятность гипотезы существенно изменилась после обнаружения нового исторического документа. Что изменилось?",["Само историческое событие","Состояние наших знаний о событии","Общие законы логики"],1,"Байесовское обновление описывает изменение оценки гипотезы, а не изменение произошедшего события."]
 ];
 let i=0,answers={};
 const draw=()=>{const [q,opts,a,ex]=tasks[i],answered=Object.prototype.hasOwnProperty.call(answers,i),correct=Object.keys(answers).filter(k=>answers[k]===tasks[k][2]).length;
 root.innerHTML='<p class="l14-barlabel">Задание '+(i+1)+' из '+tasks.length+' · Верно: '+correct+' из '+Object.keys(answers).length+'</p>'+bar("Выполнено",100*Object.keys(answers).length/tasks.length)+'<p><strong>'+q+'</strong></p>'+opts.map((v,j)=>'<label class="l14-option"><input type="radio" name="quiz15" value="'+j+'" '+(answers[i]===j?"checked":"")+'>'+v+'</label>').join("")+'<div aria-live="polite">'+(answered?'<div class="l14-feedback '+(answers[i]===a?"good":"bad")+'"><strong>'+(answers[i]===a?"Правильно":"Правильный ответ: "+opts[a])+'</strong><p>'+ex+'</p></div>':'')+'</div>'+buttons(btn("quiz15-prev","Назад")+(i<tasks.length-1?btn("quiz15-next","Следующее задание",true):btn("quiz15-restart","Начать заново")));
 root.querySelectorAll('input[name="quiz15"]').forEach(el=>el.onchange=()=>{answers[i]=Number(el.value);draw();const same=root.querySelector('input[value="'+answers[i]+'"]');if(same)same.focus()});
 $("quiz15-prev").disabled=i===0;$("quiz15-prev").onclick=()=>{i--;draw()};
 if($("quiz15-next")){$("quiz15-next").disabled=!answered;$("quiz15-next").onclick=()=>{i++;draw()}}
 if($("quiz15-restart"))$("quiz15-restart").onclick=()=>{answers={};i=0;draw()};
 };draw();
}

// 8. Монти Холл.
{
 const root=$("lab15-8");
 let prize,choice,opened,final,stats={stay:0,stayWin:0,swap:0,swapWin:0};
 const rnd=()=>Math.floor(Math.random()*3);
 const reset=()=>{prize=rnd();choice=-1;opened=-1;final=-1};
 const doorSvg=(d,revealed)=>'<svg viewBox="0 0 95 125" aria-hidden="true">'+(!revealed?'<rect x="8" y="5" width="79" height="113" rx="3" fill="#a58a69" stroke="#806749" stroke-width="2"/><rect x="17" y="14" width="61" height="42" fill="#c1aa89" stroke="#806749"/><rect x="17" y="65" width="61" height="44" fill="#c1aa89" stroke="#806749"/><circle cx="72" cy="63" r="4" fill="#e8cc8b" stroke="#806749"/>':'<rect x="8" y="5" width="79" height="113" rx="3" fill="currentColor" fill-opacity=".04" stroke="#999"/>'+(d===prize?'<g transform="translate(10 45)"><path d="M7 20 L16 4 H53 L65 20 L72 24 V42 H2 V24Z" fill="#668fb9" stroke="#527ba3"/><path d="M20 8 H49 L57 20 H14Z" fill="#d6e2eb"/><circle cx="17" cy="42" r="7" fill="#444"/><circle cx="58" cy="42" r="7" fill="#444"/></g>':'<g transform="translate(5 25)" stroke="#947d65" stroke-width="1.4"><ellipse cx="35" cy="45" rx="24" ry="15" fill="#d3c4ae"/><path d="M18 55 L16 81 M31 57 L30 81 M45 57 L46 81 M54 53 L56 80" fill="none" stroke-width="5"/><path d="M49 41 L59 18 L74 24 L63 50Z" fill="#d3c4ae"/><ellipse cx="65" cy="24" rx="12" ry="10" fill="#d3c4ae"/><path d="M61 15 Q52 2 58 0 M68 15 Q76 1 72 0" fill="none" stroke-width="3"/><circle cx="69" cy="23" r="1.8" fill="#333"/></g>'))+'</svg>';
 function draw(){
 const msg=choice===-1?"Выберите одну из трёх дверей":final===-1?"Ведущий открыл дверь. Сохраните или измените выбор.":final===prize?"Вы выиграли автомобиль.":"За выбранной дверью оказалась коза.";
 root.innerHTML='<p class="l15-status" aria-live="polite">'+msg+'</p><div class="l15-doorgrid">'+[0,1,2].map(d=>'<button type="button" id="mh-door'+d+'" '+(choice!==-1?"disabled":"")+' class="'+(d===choice?"selected":"")+'" aria-label="Дверь '+(d+1)+'">'+doorSvg(d,d===opened||final!==-1)+'<b>Дверь '+(d+1)+'</b><small>'+(final===d?"Ваш итоговый выбор":opened===d?"Открыта ведущим":choice===d?"Ваш первый выбор":final!==-1&&d===prize?"Приз":"&nbsp;")+'</small></button>').join("")+'</div>'+ (choice!==-1&&final===-1?buttons(btn("mh-stay","Оставить выбор")+btn("mh-swap","Поменять дверь",true)):final!==-1?buttons(btn("mh-next","Следующая игра",true)):"")+'<hr>'+buttons(btn("mh-sim","Смоделировать 1000 игр для каждой стратегии"))+["stay","swap"].map(k=>{const n=stats[k],w=stats[k+"Win"],p=n?100*w/n:0;return bar((k==="stay"?"Сохранение выбора":"Изменение выбора")+" — "+(n?fmt(p)+"%":"—"),p,k==="stay"?"#bc935b":"#668fb9")+'<p class="l12-caption">Выигрышей: '+w+' из '+n+'</p>'}).join("")+buttons(btn("mh-reset","Обнулить статистику"));
 for(let d=0;d<3;d++)$("mh-door"+d).onclick=()=>{if(choice!==-1)return;choice=d;const a=[0,1,2].filter(x=>x!==choice&&x!==prize);opened=a[Math.floor(Math.random()*a.length)];draw()};
 function finish(swap){if(final!==-1)return;final=swap?[0,1,2].find(x=>x!==choice&&x!==opened):choice;const key=swap?"swap":"stay";stats[key]++;if(final===prize)stats[key+"Win"]++;draw()}
 if($("mh-stay"))$("mh-stay").onclick=()=>finish(false);
 if($("mh-swap"))$("mh-swap").onclick=()=>finish(true);
 if($("mh-next"))$("mh-next").onclick=()=>{reset();draw()};
 $("mh-sim").onclick=()=>{let stay=0;for(let i=0;i<1000;i++)if(rnd()===rnd())stay++;stats.stay+=1000;stats.swap+=1000;stats.stayWin+=stay;stats.swapWin+=1000-stay;draw()};
 $("mh-reset").onclick=()=>{stats={stay:0,stayWin:0,swap:0,swapWin:0};reset();draw()};
 }
 reset();draw();
}
})();