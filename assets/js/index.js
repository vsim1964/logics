(function(){'use strict';
const search=document.getElementById('search'), results=document.getElementById('results'),empty=document.getElementById('empty'), progressFill=document.getElementById('progressFill'),progressLabel=document.getElementById('progressLabel');
const rows=[...document.querySelectorAll('.lesson')], chapters=[...document.querySelectorAll('details.chapter')], parts=[...document.querySelectorAll('section.part')], checks=[...document.querySelectorAll('input[data-check]')];
const key='logics-course-checkmarks-v1';let saved={};
try{const v=JSON.parse(localStorage.getItem(key)||'{}');if(v&&typeof v==='object')saved=v}catch(e){}
checks.forEach(el=>{el.checked=!!saved[el.dataset.check];el.addEventListener('change',()=>{saved[el.dataset.check]=el.checked;try{localStorage.setItem(key,JSON.stringify(saved))}catch(e){};updateProgress();filter();})});
function updateProgress(){const n=checks.filter(x=>x.checked).length;progressFill.style.width=(n/24*100)+'%';progressLabel.textContent=`${n} из 24 уроков изучено (${Math.round(100*n/24)}%)`;}
function filter(){const q=search.value.toLocaleLowerCase('ru').trim(),mode=document.querySelector('input[name=view]:checked')?.value||'all';let show=0;rows.forEach(row=>{let ok=(!q||row.dataset.query.includes(q))&&(mode==='all'||(mode==='bundled'&&row.dataset.present==='1')||(mode==='done'&&row.querySelector('input[data-check]').checked));row.classList.toggle('hidden',!ok);if(ok)show++;});
chapters.forEach(c=>{const n=[...c.querySelectorAll('.lesson')].filter(x=>!x.classList.contains('hidden')).length;c.classList.toggle('hidden',n===0);for(const sec of c.querySelectorAll('.subsection'))sec.classList.toggle('hidden',!sec.querySelector('.lesson:not(.hidden)'));if((q||mode!=='all')&&n)c.open=true;});
parts.forEach(p=>p.classList.toggle('hidden',!p.querySelector('details.chapter:not(.hidden)')));
results.textContent=`Найдено уроков: ${show} из ${rows.length}.`;empty.classList.toggle('show',show===0);
}
search.addEventListener('input',filter);document.querySelectorAll('input[name=view]').forEach(el=>el.addEventListener('change',filter));document.getElementById('expand').addEventListener('click',()=>chapters.forEach(x=>{if(!x.classList.contains('hidden'))x.open=true}));document.getElementById('collapse').addEventListener('click',()=>chapters.forEach(x=>x.open=false));updateProgress();filter();
})();
