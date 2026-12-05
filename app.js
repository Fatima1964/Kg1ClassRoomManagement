'use strict';
const el = sel => document.querySelector(sel);
const esc = value => String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const tabs = [['garden','Garden','garden'],['bees','Bee buddies','bee'],['shop','Gift shop','gift'],['quiet','Quiet Room','volume']];
let state, active='garden', shopBee='', pageDay=Garden.localDay(), bedPage=0, noticeTimer, selectedSize='Tiny';
try {state=Garden.load();}catch{state=Garden.fresh();el('#storage-alert').hidden=false;}
function today(){return Garden.localDay();}
function dateLabel(day, options){return new Date(day+'T12:00:00').toLocaleDateString('en-US',options);}
function img(name,cls='',alt=''){return '<img src="assets/'+name+'.webp?v=2" class="'+cls+'" alt="'+esc(alt)+'" draggable="false">';}
function doodle(piece,attrs=''){
  return '<ani-doodle piece="'+piece+'" aria-hidden="true" '+attrs+'></ani-doodle>';
}
function notify(msg){const box=el('#notice');box.textContent=msg;box.classList.add('visible');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>box.classList.remove('visible'),2600);}
function student(id){return state.students.find(s=>s.id===id);}
async function change(modify){
  const task=()=>{
    try{
      const latest=Garden.load();
      const result=modify(latest);
      if(result!==false)localStorage.setItem(Garden.key,JSON.stringify(latest));
      state=latest;el('#storage-alert').hidden=true;return result!==false;
    }catch{el('#storage-alert').hidden=false;return false;}
  };
  return navigator.locks ? navigator.locks.request(Garden.key,task) : task();
}
function btn(action,label,icon='',cls='button',extra=''){
  return '<button type="button" class="'+cls+'" data-action="'+action+'" '+extra+'>'+(icon?Icons(icon,18):'')+label+'</button>';
}
function pill(icon,label,cls=''){return '<span class="pill '+cls+'">'+Icons(icon,16)+label+'</span>';}
function renderNav(){
  el('#nav').innerHTML=tabs.map(([id,label,icon])=>'<a href="#'+id+'" '+(id===active?'aria-current="page"':'')+'>'+Icons(icon,19)+'<span>'+label+'</span></a>').join('');
  el('#class-tag').innerHTML=Icons('class',18)+'KG1 classroom';
}
function missionPlan(day){
  const slot=Garden.slotFor(day);
  const weeks=Garden.rotation.map((week,w)=>{
    const days=week.map((group,i)=>{
      const current=w===slot.week && i===slot.index && group===Garden.dayMissions(state,day);
      return '<div class="plan-day"'+(current?' aria-current="date"':'')+'><dt>'+Garden.schoolDays[i].name+(current?' <small>Today</small>':'')+'</dt><dd>'+group.map(m=>m.title).join(' · ')+'</dd></div>';
    }).join('');
    return '<section><h3>Week '+(w+1)+'</h3><dl>'+days+'</dl></section>';
  }).join('');
  return '<details class="mission-plan"><summary>'+Icons('calendar',18)+'View all 30 missions</summary><p>Three missions per school day. After Week 2, the class starts Week 1 again.</p><div class="plan-weeks">'+weeks+'</div></details>';
}
function renderGarden(){
  const entering=!el('.hero');
  const day=today(), done=state.days[day]||[];
  const missions=Garden.dayMissions(state,day);
  const schoolDay=missions.length>0;
  const colors=['honey','rose','mint'];
  const cards=missions.map((m,i)=>{
    const complete=done.includes(m.id);
    return '<article class="mission '+colors[i]+(complete?' completed':'')+'"><div class="mission-top"><span class="mission-no">Mission '+(i+1)+'</span>'+Icons(complete?'circleCheck':'garden',22)+'</div><div class="mission-spot">'+img(m.id)+'</div><div class="mission-copy"><h3>'+m.title+'</h3><p>'+m.words+'</p></div>'+btn(complete?'undo-mission':'mission',complete?'Completed':'Mark complete',complete?'circleCheck':'check','mission-button','data-id="'+m.id+'" data-day="'+day+'" aria-label="'+(complete?'Undo ':'Complete ')+m.title+'"')+'</article>';
  }).join('');
  const nextDate=dateLabel(Garden.nextSchoolDay(day),{weekday:'long',month:'short',day:'numeric'});
  let dailyIntro='Our next three missions arrive on '+nextDate+'.';
  if(schoolDay){
    dailyIntro=state.legacyMissionDays.includes(day)
      ? 'Finish the three missions your class already started today.'
      : 'Practice these three classroom rules together.';
  }
  const progress=schoolDay?'<div class="progress-pill" aria-label="'+done.length+' of 3 missions complete"><span class="progress-marks">'+missions.map(m=>'<i class="'+(done.includes(m.id)?'filled':'')+'"></i>').join('')+'</span>'+done.length+' of 3 complete</div>':'';
  el('#main').innerHTML='<section class="hero"><div class="hero-image"></div>'+doodle('trail',entering?'autoplay':'')+'<div class="hero-copy">'+pill('sun',dateLabel(day,{weekday:'long',month:'long',day:'numeric'}),'hero-date')+'<h1>Our classroom <br>garden</h1><p>Each class mission helps a flower grow.</p><button type="button" class="button primary" data-action="flowers">'+Icons('garden',19)+'View our flowers</button></div></section>'+
  '<section class="missions-section" aria-labelledby="missions-title"><div class="section-head"><div><h2 id="missions-title">'+(schoolDay?'Today’s missions':'A garden rest day')+' <span class="heading-rays" aria-hidden="true"><i></i><i></i><i></i></span></h2><p>'+dailyIntro+'</p></div>'+progress+'</div>'+(schoolDay?'<div class="mission-grid">'+cards+'</div>':'')+missionPlan(day)+'</section>'+
  flowerBed(day,done,schoolDay);
  const flowersButton=el('.hero [data-action="flowers"]');
  const showTrail=()=>el('.hero ani-doodle')?.play?.('trail');
  flowersButton.addEventListener('pointerenter',showTrail);
  flowersButton.addEventListener('focus',showTrail);
}
function flowerGuide(){
  const specimens=Garden.flowers.map(flower=>'<li>'+img(Garden.flowerAsset(flower,Garden.stages[3]))+
    '<span>'+flower.name+'</span></li>').join('');
  const expanded=el('.flower-guide')?.open ?? (Object.keys(state.days).length<2);
  const open=expanded?' open':'';
  return '<details class="flower-guide"'+open+'><summary>'+Icons('flower',18)+
    'Meet the five flowers</summary><ul>'+specimens+'</ul></details>';
}
function flowerBed(day,done,schoolDay){
  const all=Object.keys(state.days).filter(d=>d!==day&&state.days[d].length).sort().reverse();
  const dates=schoolDay||done.length?[day,...all]:all, n=5, pages=Math.ceil(dates.length/n);
  bedPage=Math.max(0,Math.min(bedPage,pages-1));
  const blooming=Object.values(state.days).filter(d=>d.length===3).length;
  const plots=dates.slice(bedPage*n,(bedPage+1)*n).map(d=>{
    const stage=Garden.stages[(state.days[d]||[]).length];
    const flower=Garden.flowerFor(d);
    const plantedOn=dateLabel(d,{month:'short',day:'numeric',year:'numeric'});
    const label=flower.name+', '+stage.name.toLowerCase()+', '+plantedOn;
    return '<div class="plant" title="'+label+'">'+img(Garden.flowerAsset(flower,stage),'',label)+'</div>';
  }).join('');
  const growthKey=schoolDay||done.length?'<div class="growth-key"><strong>Today’s growth</strong><div class="stages">'+Garden.stages.map((s,i)=>'<span class="stage '+(i<=done.length?'reached':'')+'"><i></i>'+s.name+'</span>').join('')+'</div><p>'+Garden.stages[done.length].message(Garden.flowerFor(day).name.toLowerCase())+'</p></div>':'<div class="growth-key"><strong>Next garden day</strong><p>'+dateLabel(Garden.nextSchoolDay(day),{weekday:'long',month:'long',day:'numeric'})+'</p></div>';
  return '<section id="flowers" class="flower-bed" tabindex="-1"><div class="section-head"><div><h2>Our flower bed</h2><p>Grow a different flower each school day. Three missions bring it into bloom.</p></div>'+pill('flower',blooming+' '+(blooming===1?'bloom':'blooms'),'sage-pill')+'</div><div class="bed-inner"><div class="plot-list">'+plots+'</div>' + growthKey + '</div>'+(pages>1?'<div class="bed-pager">'+btn('bed-prev','Newer','','button soft',bedPage===0?'disabled':'')+'<span>Page '+(bedPage+1)+' of '+pages+'</span>'+btn('bed-next','Older','','button soft',bedPage===pages-1?'disabled':'')+'</div>':'')+flowerGuide()+'</section>';
}
function beeSprite(s){
  const worn=Garden.gifts.filter(g=>Garden.isWorn(s,g.id));
  const beeArt=Garden.isWorn(s,'scarf')?'bee-scarf':'bee';
  const layers=worn.filter(g=>g.id!=='scarf').map(g=>'<span class="gift-layer worn-'+g.id+'">'+img('gift-'+g.id)+'</span>').join('');
  const label=s.size+' bee'+(worn.length?' wearing '+worn.map(g=>g.name).join(', '):'');
  return '<span class="buddy-size size-'+Garden.sizes.indexOf(s.size)+'" role="img" aria-label="'+esc(label)+'">'+
    img(beeArt,'buddy-bee')+layers+'</span>';
}
function buddy(s,extra='',effect=''){
  return '<div class="buddy-art '+extra+'">'+beeSprite(s)+effect+'</div>';
}
function pageHead(title,description,extra=''){
  return '<div class="section-head page-head"><div><h1>'+title+'</h1><p>'+description+'</p></div>'+extra+'</div>';
}
const compactMeadow=matchMedia('(max-width: 620px)');
let meadowStart=0;
function meadowCapacity(){return compactMeadow.matches?4:8;}
function showStudentInMeadow(id){
  const index=state.students.findIndex(s=>s.id===id);
  if(index>=0)meadowStart=Math.floor(index/meadowCapacity())*meadowCapacity();
}
function meadowBee(s,reward){
  const assigned=Boolean(s.id);
  const name=assigned?s.name:s.size+' bee';
  const label=assigned?'Open '+name+'’s bee buddy':'Add a student with a '+s.size.toLowerCase()+' bee';
  const effect=assigned&&reward?.id===s.id?doodle('points','autoplay count="'+reward.points+'"'):'';
  return '<button type="button" class="meadow-bee" data-action="'+(assigned?'scene-bee':'add-bee')+'" '+
    (assigned?'data-id="'+esc(s.id)+'"':'data-size="'+s.size+'"')+' aria-label="'+esc(label)+'">'+
    '<span class="flight">'+beeSprite(s)+effect+'</span><span class="bee-name" dir="auto">'+esc(name)+'</span></button>';
}
function renderBees(reward,flyIn=!el('.hive-meadow')){
  const count=state.students.length, capacity=meadowCapacity();
  const lastStart=Math.floor(Math.max(0,count-1)/capacity)*capacity;
  meadowStart=Math.min(lastStart,Math.max(0,Math.floor(meadowStart/capacity)*capacity));
  const bees=count?state.students.slice(meadowStart,meadowStart+capacity):Garden.sizes.map(size=>({size}));
  const maxColumns=compactMeadow.matches?2:4;
  const columns=bees.length>maxColumns?Math.ceil(bees.length/2):bees.length;
  const description=count?'Choose a bee to award honey points or pick a gift.':'Choose a bee size in the meadow to add your first student.';
  const pager=count>capacity?'<div class="meadow-pager">'+
    btn('meadow-prev','Previous','','button soft',meadowStart===0?'disabled':'')+
    '<span role="status">Bees '+(meadowStart+1)+' to '+Math.min(count,meadowStart+capacity)+' of '+count+'</span>'+
    btn('meadow-next','Next','','button soft',meadowStart===lastStart?'disabled':'')+'</div>':'';
  el('#main').innerHTML=pageHead('Bee buddies',description,btn('add-bee','Add student','plus','button primary'))+
    '<section class="hive-meadow" aria-label="Class bee meadow"><div class="flight-group" style="--columns:'+columns+'">'+
    bees.map(s=>meadowBee(s,reward)).join('')+'</div><hive-flight aria-hidden="true"'+(flyIn&&!reward?' autoplay':'')+'></hive-flight>'+
    btn('fly','Fly from the hive','bee','button meadow-replay')+'</section>'+pager;
}
function beeDetails(id){
  const s=student(id);
  if(!s)return;
  const outfit=Garden.gifts.filter(g=>Garden.isWorn(s,g.id)).map(g=>g.name);
  const target='data-id="'+esc(id)+'"';
  showDialog(s.name+'’s bee','<div class="scene-detail">'+buddy(s)+'<p>'+s.size+' bee'+(outfit.length?' · '+outfit.join(', '):'')+'</p>'+
    pill('honey',s.points+' honey '+(s.points===1?'point':'points'),'honey-pill')+'</div><div class="scene-actions">'+
    btn('points','Award points','plus','button primary',target)+btn('visit-shop','Gifts','gift','button soft',target)+
    btn('edit-bee','Edit student','edit','text-btn',target)+'</div>');
}
function focusMeadowBee(id){
  const target=Array.from(document.querySelectorAll('.meadow-bee')).find(b=>b.dataset.id===id);
  target?.focus({preventScroll:true});
}
compactMeadow.addEventListener('change',()=>{if(active==='bees')renderBees();});
function renderShop(){
  const s=student(shopBee)||state.students[0];
  if(s) shopBee=s.id;
  let picker=s?'<div class="shop-controls"><label for="shop-student">Shopping for</label><select id="shop-student">'+state.students.map(x=>'<option value="'+x.id+'" '+(x.id===s.id?'selected':'')+'>'+esc(x.name)+'</option>').join('')+'</select>'+pill('honey',s.points+' honey points','honey-pill')+'</div>':'<div class="shop-controls"><span>Add a student to start collecting gifts.</span>'+btn('add-bee','Add student','plus','button primary')+'</div>';
  const giftCards=Garden.gifts.map((g,i)=>{
    const owned=s?.gifts.includes(g.id), wearing=Garden.isWorn(s,g.id), poor=s&&s.points<g.cost;
    const label=wearing?'Take off':owned?'Put on':!s?'Choose a bee':poor?'Need '+(g.cost-s.points)+' more':'Buy gift';
    const action=!s?'add-bee':wearing?'take-off':owned?'wear':'buy';
    const status=owned?pill('check',wearing?'Wearing':'Owned','sage-pill'):pill('honey',g.cost+' points','honey-pill');
    return '<article class="gift-card tint-'+i%3+'"><div class="gift-art">'+img('gift-'+g.id,'',g.name)+'</div><h2>'+g.name+'</h2>'+status+
      btn(action,label,owned?'gift':'honey','button '+(owned?'soft':'primary'),'data-id="'+g.id+'" data-student="'+(s?.id||'')+'" aria-label="'+label+' · '+g.name+'" '+(!owned&&poor?'disabled':''))+'</article>';
  }).join('');
  if(s) picker='<div class="shop-fitting">'+buddy(s)+picker+'</div>';
  el('#main').innerHTML=pageHead('Gift shop','Spend honey points on a gift for your bee.')+picker+'<div class="gift-grid">'+giftCards+'</div>';
}
function renderQuiet(){
  const q=Garden.targets.find(t=>t.id===state.target)||Garden.targets[0];
  const on=QuietRoom.mode==='live', waiting=QuietRoom.mode==='waiting';
  el('#main').innerHTML=pageHead('Quiet Room','Choose a classroom voice level and let your bee listen along.')+
  '<div class="quiet-layout"><section class="quiet-screen"><div class="quiet-pic">'+img('bee','quiet-bee')+doodle('voice')+'</div><h2 id="room-cue" aria-live="polite"></h2><p id="room-sub"></p><div class="meter-area"><div class="meter-caption"><span>Room volume</span><span>'+esc(q.name)+' target</span></div><div id="sound-meter" role="meter" aria-label="Relative room volume" aria-valuemin="0" aria-valuemax="100"><i></i><b></b></div><div class="meter-caption"><span>Quiet</span><span>Loud</span></div></div></section>'+
  '<section class="quiet-controls"><h2>Voice level</h2><div class="targets" role="group" aria-label="Voice target">'+Garden.targets.map((t,i)=>'<button type="button" data-action="target" data-id="'+t.id+'" aria-pressed="'+(t.id===q.id)+'"><span class="level-bars l'+i+'"><i></i><i></i><i></i></span>'+t.name+'<span class="radio"></span></button>').join('')+'</div>'+btn(on||waiting?'stop-mic':'start-mic',on?'Stop listening':waiting?'Cancel request':'Start listening',on||waiting?'stop':'mic','button primary')+'<p class="mic-help">The microphone measures live volume. Audio stays on this device and is never recorded.</p>'+(QuietRoom.detail?'<p class="error" role="alert">'+esc(QuietRoom.detail)+'</p>':'')+'</section></div>';
  QuietRoom.paint();
}
function render(){
  pageDay=today();renderNav();
  if(active==='garden')renderGarden();
  if(active==='bees')renderBees();
  if(active==='shop')renderShop();
  if(active==='quiet')renderQuiet();
}
function route(focus=false){
  const hash=location.hash.slice(1);
  if(hash==='main'){el('#main').focus();return;}
  const next=tabs.some(t=>t[0]===hash)?hash:'garden';
  if(next!==active){active=next;QuietRoom.stop();if(el('#dialog').open)el('#dialog').close();}
  render();document.title=tabs.find(t=>t[0]===active)[1]+' | Honeybee Garden';
  if(hash==='flowers'){
    const bed=el('#flowers');
    bed.scrollIntoView({behavior:'instant',block:'start'});
    if(focus)bed.focus({preventScroll:true});
  }else if(focus){window.scrollTo(0,0);el('#main').focus({preventScroll:true});}
}
QuietRoom.setChange(()=>{if(active==='quiet')renderQuiet();});
const dialog=el('#dialog');
function showDialog(title,body){
  dialog.innerHTML='<div class="dialog-head"><h2 id="dialog-title">'+esc(title)+'</h2>'+btn('close','','close','icon-btn','aria-label="Close"')+'</div>'+body;
  if(!dialog.open)dialog.showModal();
}
function beeForm(id,size){
  const s=id?student(id):null;
  if(id&&!s)return;
  selectedSize=s?.size||(Garden.sizes.includes(size)?size:Garden.sizes[state.students.length%3]);
  showDialog(s?'Edit bee buddy':'Add a bee buddy','<form id="bee-form" data-id="'+(s?.id||'')+'"><label for="bee-name">Student’s name</label><input id="bee-name" name="student" maxlength="45" placeholder="First name" required value="'+esc(s?.name||'')+'" autocomplete="off"><fieldset><legend>Choose a bee size</legend><div class="size-choices">'+Garden.sizes.map(size=>'<label class="size-choice"><input type="radio" name="size" value="'+size+'" '+(size===selectedSize?'checked':'')+'>'+buddy({...s,size})+'<strong>'+size+'</strong></label>').join('')+'</div></fieldset><div class="dialog-actions">'+(s?btn('remove-bee','Remove student','','text-btn danger','data-id="'+s.id+'"'):'')+'<button class="button primary" type="submit">'+(s?'Save changes':'Add student')+'</button></div></form>');
  el('#bee-name').focus();
}
function awardDialog(id){
  const s=student(id);
  if(!s)return;
  showDialog('Award honey points','<div class="award-buddy">'+buddy(s)+'<h3>'+esc(s.name)+'</h3>'+pill('honey',s.points+' honey points','honey-pill')+'</div><p>How many points did '+esc(s.name)+' earn?</p><div class="point-options">'+[1,3,5].map(n=>btn('award','+'+n+(n===1?' point':' points'),'honey','button soft','data-id="'+id+'" data-value="'+n+'"')).join('')+'</div>');
}
async function act(button){
  const {action,id,day}=button.dataset;
  if(action==='close'){dialog.close();return;}
  if(action==='flowers'){el('#flowers').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});el('#flowers').focus({preventScroll:true});return;}
  if(action==='bed-prev'||action==='bed-next'){bedPage+=action==='bed-prev'?-1:1;renderGarden();el('#flowers').focus();return;}
  if(action==='mission'||action==='undo-mission'||action==='confirm-undo'){
    if(day!==today()){if(dialog.open)dialog.close();render();notify('A new garden day has started.');return;}
    const m=Garden.dayMissions(state,day).find(x=>x.id===id); if(!m)return;
    if(action==='undo-mission'){
      showDialog('Undo this mission?','<p>Move today’s flower back one stage and reopen “'+m.title+'”.</p><div class="dialog-actions">'+btn('close','Keep reward','','button soft')+btn('confirm-undo','Undo mission','','button primary','data-id="'+id+'" data-day="'+day+'"')+'</div>');return;
    }
    button.disabled=true;const earned=action==='mission';
    const ok=await change(d=>Garden.mark(d,day,id,earned));
    if(dialog.open)dialog.close();renderGarden();
    const stage=Garden.stages[(state.days[day]||[]).length];
    if(ok&&earned){
      const flower=Garden.flowerFor(day);
      const previous=Garden.stages[state.days[day].length-1];
      showDialog(stage.message(flower.name.toLowerCase()),'<div class="celebrate"><div class="celebrate-art">'+img(Garden.flowerAsset(flower,previous),'before-growth')+img(Garden.flowerAsset(flower,stage),'after-growth',flower.name+', '+stage.name.toLowerCase())+doodle('growth','autoplay')+'</div><p>Our class completed <strong>'+m.title+'</strong>.</p>'+pill('garden',(state.days[day]||[]).length+' of 3 missions complete','sage-pill')+btn('replay-growth','Replay growth','garden','button soft replay-growth')+btn('close','Back to the garden','check','button primary')+'</div>');
    }else if(ok)notify('Mission reopened.');
    return;
  }
  if(action==='fly'){el('hive-flight')?.play?.();return;}
  if(action==='replay-growth'){el('#dialog ani-doodle')?.play?.('growth');return;}
  if(action==='scene-bee'){beeDetails(id);return;}
  if(action==='meadow-prev'||action==='meadow-next'){
    meadowStart+=(action==='meadow-next'?1:-1)*meadowCapacity();
    renderBees(null,true);el('.meadow-bee')?.focus({preventScroll:true});return;
  }
  if(action==='add-bee'||action==='edit-bee'){beeForm(action==='edit-bee'?id:null,button.dataset.size);return;}
  if(action==='points'){awardDialog(id);return;}
  if(action==='award'){
    const n=Number(button.dataset.value);
    if(![1,3,5].includes(n))return;
    button.disabled=true;
    const ok=await change(d=>{const s=d.students.find(x=>x.id===id);if(!s)return false;s.points+=n;});
    dialog.close();
    if(active==='bees'){showStudentInMeadow(id);renderBees(ok?{id,points:n}:null);focusMeadowBee(id);}else render();
    if(ok)notify((student(id)?.name||'Your bee')+' earned '+n+' honey '+(n===1?'point!':'points!'));return;
  }
  if(action==='remove-bee'){
    const s=student(id);if(!s)return;
    showDialog('Remove '+s.name+'?','<p>This removes this student’s bee, points, and gifts from this device.</p><div class="dialog-actions">'+btn('close','Keep bee','','button soft')+btn('delete-bee','Remove bee','','button remove','data-id="'+id+'"')+'</div>');return;
  }
  if(action==='delete-bee'){
    await change(d=>{d.students=d.students.filter(x=>x.id!==id);});
    dialog.close();render();return;
  }
  if(action==='visit-shop'){shopBee=id;showStudentInMeadow(id);if(dialog.open)dialog.close();location.hash='shop';return;}
  if(action==='buy'||action==='wear'||action==='take-off'){
    const studentId=button.dataset.student;
    button.disabled=true;
    const ok=await change(d=>{
      const s=d.students.find(x=>x.id===studentId);
      if(action==='buy')return Garden.purchase(s,id);
      return Garden.setWorn(s,id,action==='wear');
    });
    renderShop();
    if(action!=='buy'){
      el('.gift-card button[data-id="'+id+'"]')?.focus({preventScroll:true});
      return;
    }
    if(ok){
      showStudentInMeadow(studentId);
      const s=student(studentId),g=Garden.gifts.find(x=>x.id===id);
      showDialog('A gift for '+s.name,'<div class="celebrate">'+buddy(s,'happy-buddy',doodle('gift','autoplay'))+'<h3>'+g.name+'</h3><p>'+esc(s.name)+'’s bee is wearing a new gift.</p>'+btn('close','Done','check','button primary')+'</div>');
    }return;
  }
  if(action==='target'){
    if(!Garden.targets.some(t=>t.id===id))return;
    if(await change(d=>{d.target=id;})){QuietRoom.setTarget(id);renderQuiet();}return;
  }
  if(action==='start-mic'){await QuietRoom.start();return;}
  if(action==='stop-mic'){QuietRoom.stop();}
}
document.addEventListener('click',event=>{const button=event.target.closest('button[data-action]');if(button&&!button.disabled)act(button);});
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
document.addEventListener('submit',async e=>{
  if(e.target.id!=='bee-form')return;
  e.preventDefault();const form=e.target, name=el('#bee-name').value.trim(), id=form.dataset.id, size=new FormData(form).get('size');
  if(!name){el('#bee-name').setCustomValidity('Enter a student’s name.');el('#bee-name').reportValidity();return;}
  const newId=crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint32Array(4)),n=>n.toString(16).padStart(8,'0')).join('');
  form.querySelector('[type=submit]').disabled=true;
  const ok=await change(d=>{
    if(!id)return Garden.addStudent(d,name,size,newId);
    const s=d.students.find(x=>x.id===id);if(!s)return false;s.name=name;s.size=size;return true;
  });
  if(ok){shopBee=id||newId;showStudentInMeadow(shopBee);dialog.close();render();if(active==='bees')focusMeadowBee(shopBee);notify(id?'Bee buddy updated.':name+' has a bee buddy!');}
  else form.querySelector('[type=submit]').disabled=false;
});
document.addEventListener('input',e=>{if(e.target.id==='bee-name')e.target.setCustomValidity('');});
document.addEventListener('change',e=>{if(e.target.id==='shop-student'){shopBee=e.target.value;renderShop();el('#shop-student').focus();}});
function refreshDay(){
  if(pageDay!==today()){bedPage=0;if(dialog.open&&active==='garden')dialog.close();render();}
}
window.addEventListener('storage',e=>{if(e.key===Garden.key||e.key===null){try{state=Garden.load();}catch{return;}QuietRoom.setTarget(state.target);render();}});
window.addEventListener('hashchange',()=>route(true));
document.addEventListener('visibilitychange',()=>{if(document.hidden&&QuietRoom.mode!=='off')QuietRoom.stop();else refreshDay();});
window.addEventListener('pagehide',()=>QuietRoom.stop());
window.addEventListener('focus',refreshDay);
setInterval(refreshDay,30000);
QuietRoom.setTarget(state.target);route();
