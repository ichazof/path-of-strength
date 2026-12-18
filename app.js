'use strict';
const pull=[
 {title:'Хват',hint:'Засеки комфортный подход и останови таймер, когда слезешь с перекладины. Секунды складываются между подходами.',goal:30000,kind:'time',loot:'Перчатки следопыта'},
 {title:'Движение с опорой',hint:'Запиши повторы облегчённого подтягивания с опорой. Первые повторы и технику лучше разобрать с тренером.',goal:5,kind:'reps',loot:'Плащ следопыта'},
 {title:'Босс: первое подтягивание',hint:'Когда будешь готов, проверь одно чистое подтягивание без рывка. Нажми кнопку только после успешной попытки.',goal:1,kind:'reps',loot:'Медаль за первое подтягивание', action:'Засчитать подтягивание'}];
const rep=(title,hint,goal,loot,action)=>({title,hint,goal,loot,action,kind:'reps'});
const time=(title,hint,goal,loot)=>({title,hint,goal,loot,kind:'time'});
const BOOK={
 pull:{name:'Перекладина',focus:'Спина и хват',title:'Первое подтягивание',color:'#d5ff64',list:pull},
 push:{name:'Толчок',focus:'Грудь и руки',title:'Первое отжимание',color:'#ff9d78',list:[
 rep('От стены','Начни с варианта у стены. Отмечай только сделанные повторы.',5,'Перчатки искателя'),
 rep('Высокая опора','Используй устойчивую опору и выбери комфортную сложность.',5,'Плащ искателя'),
 rep('Босс: отжимание от пола','Когда будешь готов, засчитай одно контролируемое отжимание от пола.',1,'Медаль «Толчок»','Засчитать отжимание')]},
 legs:{name:'Опора',focus:'Ноги и ягодицы',title:'Устойчивая опора',color:'#a7c7ff',list:[
 rep('Присед до стула','Используй устойчивый стул. Запиши комфортные повторы.',5,'Перчатки ходока'),
 rep('Присед без опоры','Отмечай контролируемые приседания без стула.',5,'Плащ ходока'),
 rep('Босс: одна нога с опорой','Когда будешь готов, засчитай контролируемый присед на одной ноге с устойчивой опорой. Глубину согласуй с тренером.',1,'Медаль «Опора»','Засчитать присед')]},
 core:{name:'Броня',focus:'Мышцы корпуса',title:'Контроль корпуса',color:'#dda7ff',list:[
 rep('Контроль лёжа','Отмечай повторы выбранного с тренером упражнения на контроль корпуса лёжа.',5,'Перчатки стража'),
 time('Упор с колен','Засекай комфортные подходы. Секунды можно собрать за несколько подходов.',20000,'Плащ стража'),
 rep('Босс: контролируемая планка','Когда будешь готов, отметь подход планки, в котором удалось удержать положение без потери контроля.',1,'Медаль «Броня»','Засчитать планку')]}
};
const keys=Object.keys(BOOK);
const $=id=>document.getElementById(id);
const KEY='path-of-strength-v2', OLD='turnik-rpg-v1';
function clean(arr,list){
 let locked=false;
 return list.map((q,i)=>{
  const raw=arr?.[i]; const n=!locked&&Number.isFinite(raw)?Math.max(0,Math.min(q.goal,Math.floor(raw))):0;
  if(n<q.goal)locked=true;return n;
 });
}
const blank=()=>Object.fromEntries(keys.map(k=>[k,clean(null,BOOK[k].list)]));
let saved=blank(), active='pull', savedActive='pull', demo=false, started=null, interval=null;
try{
 const raw=JSON.parse(localStorage.getItem(KEY));
 if(raw){
  for(const k of keys)saved[k]=clean(raw.progress?.[k],BOOK[k].list);
  if(keys.includes(raw.active))active=savedActive=raw.active;
 }else saved.pull=clean(JSON.parse(localStorage.getItem(OLD)),pull);
}catch{}
let board=saved, state=board[active],CHAPTER=BOOK[active].list;
function choose(k){
 if(!keys.includes(k)||k===active)return;
 if(started!==null)stop();
 active=k;state=board[k];CHAPTER=BOOK[k].list;$('live').textContent='';save();render();
}
function save(){
 if(demo)return;
 savedActive=active;
 try{localStorage.setItem(KEY,JSON.stringify({active,progress:saved}));}
 catch{$('storage').textContent='Браузер заблокировал сохранение. Прогресс останется только до закрытия страницы.'}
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
 const page=BOOK[active];
 $('chapterNum').textContent='ГЛАВА '+String(keys.indexOf(active)+1).padStart(2,'0')+' · '+page.name.toUpperCase();
 $('chapterTitle').textContent=page.title;
 $('gloves').setAttribute('fill',page.color);
 $('cape').setAttribute('fill',page.color);
 const count=k=>board[k].filter((n,j)=>n>=BOOK[k].list[j].goal).length;
 $('total').textContent='Трофеи героя: '+keys.reduce((sum,k)=>sum+count(k),0)+' / 12';
 $('chapters').replaceChildren(...keys.map(k=>{
  const button=document.createElement('button'),sub=document.createElement('span');
  button.type='button';button.textContent=BOOK[k].name;button.setAttribute('aria-pressed',String(k===active));button.dataset.chapter=k;
  sub.textContent=BOOK[k].focus+' · '+count(k)+'/3';button.append(sub);
  button.onclick=()=>{choose(k);$('chapters').querySelector('[data-chapter="'+k+'"]')?.focus()};
  return button;
 }));
 $('level').textContent='УРОВЕНЬ '+(done+1)+' · '+(done?CHAPTER[done-1].loot:'Новичок');
 for(const [id,n] of [['gloves',1],['cape',2],['medal',3],['gold',3]]) $(id).toggleAttribute('hidden',done<n);
 $('stage').textContent=i<0?'ГЛАВА ЗАВЕРШЕНА':'КВЕСТ '+(i+1)+' ИЗ '+CHAPTER.length;
 $('quest').textContent=q?.title??'Глава пройдена!';
 $('guide').textContent=q?.hint??'Все три трофея у героя. Можно вернуться к технике, не обнуляя своё достижение.';
 $('go').hidden=!q;$('metrics').hidden=!q;$('undo').hidden=!(q?.kind==='reps'&&q.goal>1);
 if(q){$('go').textContent=q.kind==='time'?(demo?'Зачесть 10 секунд':started===null?'Начать подход':'Остановить и сохранить'):q.goal===1?(q.action??'Засчитать выполнение'):'+1 повтор';$('undo').disabled=state[i]===0;value()}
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
 const i=stage();if(CHAPTER[i]?.kind==='time')bump(i,amount);
 applyPendingUpdate();
}
function tick(){
 const i=stage();if(CHAPTER[i]?.kind==='time'&&state[i]+elapsed()>=CHAPTER[i].goal)stop();else value();
}
$('go').onclick=()=>{
 const i=stage();if(i<0)return;
 $('live').textContent='';
 if(CHAPTER[i].kind!=='time'){bump(i,1);return}
 if(demo){bump(i,10000);return}
 if(started!==null){stop();return}started=Date.now();interval=setInterval(tick,150);render();
};
$('undo').onclick=()=>{const i=stage();if(CHAPTER[i]?.kind==='reps'&&CHAPTER[i].goal>1)bump(i,-1)};
$('demo').onclick=()=>{
 if(started!==null)stop();
 demo=!demo;board=demo?blank():saved;if(!demo)active=savedActive;state=board[active];CHAPTER=BOOK[active].list;
 $('demobanner').hidden=!demo;$('reset').hidden=demo;$('demo').textContent=demo?'Вернуться к тренировке':'Показать демо';$('live').textContent='';
 render();
 applyPendingUpdate();

};
$('reset').onclick=()=>$('confirm').showModal();
$('confirm').onclose=()=>{
 if($('confirm').returnValue!=='reset')return;
 if(started!==null)stop();state=board[active]=clean(null,CHAPTER);$('live').textContent='Прогресс сброшен.';save();render();
};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&started!==null)stop()});
window.addEventListener('pagehide',()=>{if(started!==null)stop()});
render();

// Keep the training data intact; refresh only the published files.
const APP_VERSION='2.1.0';
let checkingVersion=false, pendingVersion=null;
function newerVersion(candidate,current){
 const valid=x=>typeof x==='string'&&/^\d{1,5}\.\d{1,5}\.\d{1,5}$/.test(x);
 if(!valid(candidate)||!valid(current))return false;
 const a=candidate.split('.').map(Number),b=current.split('.').map(Number);
 for(let i=0;i<3;i++){if(a[i]!==b[i])return a[i]>b[i]}
 return false;
}
function applyPendingUpdate(){
 if(!pendingVersion||demo||started!==null||document.hidden||$('confirm').open)return;
 const page=new URL(location.href);
 if(page.searchParams.get('_v')===pendingVersion)return; // avoid reload loops
 page.searchParams.set('_v',pendingVersion);
 location.replace(page.href);
}
async function checkPublishedVersion(){
 if(checkingVersion||document.hidden)return;
 checkingVersion=true;
 try{
  const manifest=new URL('./version.json',location.href);
  manifest.searchParams.set('check',String(Date.now()));
  const reply=await fetch(manifest,{cache:'no-store'});
  if(reply.ok){
   const data=await reply.json();
   if(newerVersion(data?.version,APP_VERSION)&&(!pendingVersion||newerVersion(data.version,pendingVersion)))pendingVersion=data.version;
  }
 }catch{/* Offline or preview without a manifest: keep the current build. */}
 finally{checkingVersion=false;applyPendingUpdate()}
}
if(typeof location!=='undefined'&&/^https?:$/.test(location.protocol)){
 window.addEventListener('focus',checkPublishedVersion);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkPublishedVersion()});
 setInterval(checkPublishedVersion,30000);
 checkPublishedVersion();
}
