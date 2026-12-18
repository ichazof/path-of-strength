'use strict';
const CHAPTER=[
 {title:'Хват',hint:'Засеки комфортный подход и останови таймер, когда слезешь с перекладины. Секунды складываются между подходами.',goal:30000,kind:'time',loot:'Перчатки следопыта'},
 {title:'Движение с опорой',hint:'Запиши повторы облегчённого подтягивания с опорой. Первые повторы и технику лучше разобрать с тренером.',goal:5,kind:'reps',loot:'Плащ следопыта'},
 {title:'Босс: первое подтягивание',hint:'Когда будешь готов, проверь одно чистое подтягивание без рывка. Нажми кнопку только после успешной попытки.',goal:1,kind:'reps',loot:'Медаль за первое подтягивание'}];
const $=id=>document.getElementById(id);
const KEY='turnik-rpg-v1';
function clean(arr){
 let locked=false;
 return CHAPTER.map((q,i)=>{
  const raw=arr?.[i]; const n=!locked&&Number.isFinite(raw)?Math.max(0,Math.min(q.goal,Math.floor(raw))):0;
  if(n<q.goal)locked=true;return n;
 });
}
let saved;
try {saved=clean(JSON.parse(localStorage.getItem(KEY)));}catch{saved=clean();}
let state=[...saved],demo=false,started=null,interval=null;
function save(){
 if(demo)return;
 saved=[...state];try{localStorage.setItem(KEY,JSON.stringify(saved));}catch{$('storage').textContent='Браузер заблокировал сохранение. Прогресс останется только до закрытия страницы.'}
}
const stage=()=>CHAPTER.findIndex((q,i)=>state[i]<q.goal);
const elapsed=()=>started===null?0:Math.max(0,Date.now()-started);
const fmt=ms=>{const s=Math.floor(ms/1000);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
function value(){
 const i=stage();if(i<0)return;const q=CHAPTER[i],n=Math.min(q.goal,state[i]+(q.kind==='time'?elapsed():0));
 $('value').textContent=q.kind==='time'?fmt(n)+' / '+fmt(q.goal):n+' / '+q.goal+(q.goal===1?'':' повт.');
 $('bar').max=q.goal;$('bar').value=n;
}
function render(){
 const i=stage(),done=i<0?CHAPTER.length:i,q=CHAPTER[i];
 $('level').textContent='УРОВЕНЬ '+(done+1)+' · '+(done?CHAPTER[done-1].loot:'Новичок');
 for(const [id,n] of [['gloves',1],['cape',2],['medal',3],['gold',3]]) $(id).toggleAttribute('hidden',done<n);
 $('stage').textContent=i<0?'ГЛАВА ЗАВЕРШЕНА':'КВЕСТ '+(i+1)+' ИЗ '+CHAPTER.length;
 $('quest').textContent=q?.title??'Перекладина взята!';
 $('guide').textContent=q?.hint??'Все три трофея у героя. Можно вернуться к технике, не обнуляя своё достижение.';
 $('go').hidden=!q;$('metrics').hidden=!q;$('undo').hidden=!(q?.kind==='reps'&&q.goal>1);
 if(q){$('go').textContent=q.kind==='time'?(demo?'Зачесть 10 секунд':started===null?'Начать подход':'Остановить и сохранить'):q.goal===1?'Засчитать подтягивание':'+1 повтор';$('undo').disabled=state[i]===0;value()}
 $('map').replaceChildren(...CHAPTER.map((c,j)=>{
  const li=document.createElement('li'), num=document.createElement('span'),name=document.createElement('div'), label=document.createElement('small');
  num.className='num';num.textContent=j<done?'✓':String(j+1).padStart(2,'0');
  if(j===i){li.className='current';li.setAttribute('aria-current','step')}else if(j<done)li.className='done';
  name.textContent=c.title;label.textContent=j<done?'Пройдено':j===i?'Сейчас':'Закрыто';name.append(label);li.append(num,name);return li;
 }));
}
function bump(i,n){
 if(i<0||stage()!==i)return;
 const q=CHAPTER[i];state[i]=Math.max(0,Math.min(q.goal,state[i]+n));save();render();
 if(state[i]===q.goal){
  $('live').textContent='Награда: '+q.loot;
  const av=$('avatar');av.classList.remove('new');void av.getBoundingClientRect();av.classList.add('new');
 }
}
function stop(){
 const amount=elapsed();started=null;clearInterval(interval);interval=null;
 if(stage()===0)bump(0,amount);
}
function tick(){
 if(state[0]+elapsed()>=CHAPTER[0].goal)stop();else value();
}
$('go').onclick=()=>{
 const i=stage();if(i<0)return;
 $('live').textContent='';
 if(i!==0){bump(i,1);return}
 if(demo){bump(0,10000);return}
 if(started!==null){stop();return}started=Date.now();interval=setInterval(tick,150);render();
};
$('undo').onclick=()=>{if(stage()===1)bump(1,-1)};
$('demo').onclick=()=>{
 if(started!==null)stop();
 demo=!demo;state=demo?clean():[...saved];
 $('demobanner').hidden=!demo;$('reset').hidden=demo;$('demo').textContent=demo?'Вернуться к тренировке':'Показать демо';$('live').textContent='';
 render();
 if(demo&&stage()===0)$('go').textContent='Зачесть 10 секунд';
};
$('reset').onclick=()=>$('confirm').showModal();
$('confirm').onclose=()=>{
 if($('confirm').returnValue!=='reset')return;
 if(started!==null)stop();state=clean();$('live').textContent='Прогресс сброшен.';save();render();
};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&started!==null)stop()});
window.addEventListener('pagehide',()=>{if(started!==null)stop()});
render();
