(function(root){
'use strict';
const ROUND_LENGTH=6;
const tracks={
 spatial:{name:'Spatial reasoning',max:6,description:'Picture the turn. Slice a solid. Move the pieces until the whole thing fits.'},
 observation:{name:'Observation & evidence',max:4,description:'Notice the useful detail, separate a clue from a guess, and check what a source really shows.'},
 logic:{name:'Practical logic & AI checks',max:4,description:'Catch a broken rule, test an AI answer, and spot the missing information.'},
 detective:{name:'Detective desk',max:4,description:'Open a short case file. Follow the timeline, ask one more question, and test your theory.'}
};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(text,action,data='',cls='secondary')=>`<button type="button" class="${cls}" data-action="${action}" ${data}>${text}</button>`;
function fresh(){return {version:1,view:'player',tracks:Object.fromEntries(Object.keys(tracks).map(k=>[k,{level:1,serial:0,streak:0,recovery:0,seen:[],history:[]}])),active:null};}
const observation=[
 [['The garage note says: “The red bike is beside the door.” Which detail was recorded?','A red bike is beside the door.','Someone rode it today.','The bike belongs to the owner.'],['You see wet footprints across a dry floor. Which statement is an observation?','There are wet footprints on the floor.','Someone came from the lake.','Someone ignored a warning.'],['A porch lamp is off at noon. What did you directly observe?','The lamp is off.','The bulb is broken.','Nobody is home.']],
 [['A tent is wet outside. Rain and morning dew are both possible. What is supported?','The outside is wet; the cause is not settled.','It definitely rained.','Dew is impossible.'],['A car clicks but will not start. What is the most accurate report?','It clicks when starting is attempted.','The starter must be replaced.','The battery is certainly new.'],['A message claims the park gate is closed. You have not visited. What do you know?','The message reports a closure.','The gate is definitely closed now.','The sender is lying.']],
 [['Two sites repeat one unsigned post about a trail closure. How many independent original reports are shown?','One original report, repeated.','Three independent witnesses.','No report at all.'],['A camera frame shows a parcel at 10:00 and another shows it absent at 10:10. What is established?','It was removed sometime between those frames.','The courier took it back.','It disappeared exactly at 10:05.'],['A tire was flat after parking beside glass. Which statement keeps cause separate from sequence?','The flat followed parking there; the cause needs checking.','The glass certainly caused the flat.','Parking can never affect tires.']],
 [['A shop replaced a lamp and a fuse at once. The light now works. Which conclusion fits?','The combined changes worked; the failed part is not isolated.','The lamp alone was definitely faulty.','Both old parts were definitely faulty.'],['A weather sensor reads warmer only when sun hits its case. Which comparison best tests sun exposure?','Compare shaded and exposed readings under matching conditions.','Compare summer here with winter elsewhere.','Ask which reading feels nicer.'],['A report says all bikes were locked, but its photo shows only the front rack. What does the photo establish?','Only the visible bikes can be checked from that photo.','Every bike in the park was locked.','The report must be false.']]
];
const logic=[
 [['An AI instruction says: “Return only the trail name.” Which output follows it?','Pine Loop','Try Pine Loop because it is pleasant.','Trail: Pine Loop. Have fun!'],['A packing rule says: “If rain is forecast, add a shell.” Rain is forecast. What follows?','Add a shell.','Remove the shell.','Ignore the forecast.'],['An AI instruction says: “List two items, no explanation.” Which output fits?','Map; water','Map; water; whistle','Map, because you need directions.']],
 [['A gate rule requires a ticket AND a wristband. You have a ticket only. Does the rule allow entry?','No, both are required.','Yes, either one is enough.','Only if the ticket is blue.'],['A label rule uses red if a package is fragile OR wet. It is wet but not fragile. Which label follows?','Red.','No label.','Both facts must be true first.'],['An AI instruction says to sort names alphabetically. It returns “Zoe, Ana, Ben.” What failed?','The requested order.','The number of names.','The spelling of Ana.']],
 [['An AI rule says: “If the source lacks a date, write date unknown.” The source has no date. Which reply fits?','Date unknown.','Probably last Tuesday.','Use today’s date without saying so.'],['A game rule says every winner has a badge. Sam has a badge. Must Sam be a winner?','No. Non-winners might also have badges.','Yes. A badge proves a win.','No winner can have a badge.'],['A search instruction says to include only open trails. One result says status unknown. What should the AI do?','Exclude it from the confirmed-open list.','Treat unknown as open.','Claim the trail is closed forever.']],
 [['An AI instruction says to use only a supplied note. The note gives a location but no opening hours. Which answer fits?','Give the location and say the hours are not supplied.','Invent likely opening hours.','Delete the location because hours are missing.'],['A sorting rule has a boundary: “Short means under 10 cm.” Which test checks the boundary most directly?','Test 9 cm and exactly 10 cm.','Test two 2 cm items.','Test color instead of length.'],['An AI rule says to remove duplicate names but keep first-seen order. Input: Ben, Ana, Ben. Which output fits?','Ben, Ana','Ana, Ben','Ben, Ana, Ben']]
];
function question(track,p){if(track==='spatial')return root.MRSpatial.makeQuestion(p.level,p.serial);if(track==='detective')return root.MRDetective.makeQuestion(p.level,p.serial);const row=(track==='logic'?logic:observation)[p.level-1][p.serial%3];return {id:`${track}-${p.level}-${p.serial%3}`,prompt:row[0],teach:track==='logic'?'Check the requested output against every stated rule. AND requires both conditions; OR needs at least one.':'Separate what is shown from what you infer. Use only the stated facts.',hint:track==='logic'?'Check each condition and the exact output format, one at a time.':'Look for the option that does not add an unsupported claim.',explanation:row[1],options:row.slice(1).map((_,i)=>{const id=(i+p.serial)%3;return {id:String(id),text:row[id+1]};}),answer:'0'};}
function exampleId(track,p,q){return track==='detective'?`detective-${p.level}-${p.serial%4}`:q.id;}
function create({getState,save,render:rerender}){
 const state=()=>getState().practice;
 function pending(track){
  const t=state().tracks[track],previous=state().active;
  const p={level:t.level,serial:0,response:{value:''},assisted:false,checked:false,correct:false,review:false};
  if(getState().settings?.guided){p.hint=true;p.assisted=true;t.streak=0;}
  let id;
  for(let tries=0;tries<3;tries++){
   p.serial=t.serial;t.serial=(t.serial+1)%1000000;id=exampleId(track,p,question(track,p));
   if(previous?.track!==track||previous.pending.level!==p.level||id!==exampleId(track,previous.pending,question(track,previous.pending)))break;
  }
  p.review=t.seen.includes(id)||t.seen.length>=120;return p;
 }
 function act(action,el){
  if(typeof action!=='string'||!(['practice-start','practice-menu','practice-choose','practice-hint','practice-check','practice-walkthrough','practice-next'].includes(action)||['select','move','rotate','reset','reveal','choose','view','view-reset','explore','mode','axis','fit','zoom'].some(a=>action==='practice-spatial-'+a)))return false;
  if(action==='practice-start'&&!Object.hasOwn(tracks,el?.dataset?.track))return true;
  if(action==='practice-start'){
   const p=getState().practice ||=fresh(),track=el.dataset.track;
   if(!p.active||p.active.done||p.active.track!==track){
    p.paused ||= {};
    if(p.active&&!p.active.done)p.paused[p.active.track]=p.active;
    const saved=p.paused[track];delete p.paused[track];
    p.active=saved||{track,count:0,done:false,pending:pending(track)};
   }
   p.view='player';save();rerender();
  }
  else if(action==='practice-menu'){if(state()){state().view='home';save();rerender();}}
  else {
   const a=state()?.active;if(!a||a.done)return true;
   const p=a.pending,t=state().tracks[a.track],q=question(a.track,p);
   if(action.startsWith('practice-spatial-')&&a.track==='spatial'&&!p.checked){root.MRSpatial.act(q,p.response,action.slice(9),el);if(p.response.assisted){p.assisted=true;t.streak=0;}}
   else if(action==='practice-choose'&&!p.checked&&q.options.some(o=>o.id===el?.dataset?.value))p.response.value=el.dataset.value;
   else if(action==='practice-hint'&&!p.checked){p.assisted=true;p.hint=true;t.streak=0;}
   else if((action==='practice-check'&&(q.type==='assembly'||q.options.some(o=>o.id===p.response.value))||action==='practice-walkthrough')&&!p.checked){
    if(action==='practice-walkthrough'){p.assisted=true;p.walkthrough=true;if(a.track==='spatial')root.MRSpatial.act(q,p.response,'spatial-reveal',el);else p.response.value=q.answer;t.streak=0;}
    p.assisted=p.assisted||!!p.response.assisted;p.correct=p.walkthrough?true:a.track==='spatial'?root.MRSpatial.check(q,p.response):p.response.value===q.answer;p.checked=true;
    t.history.push({level:p.level,serial:p.serial,correct:p.correct,assisted:p.assisted,review:p.review});if(!p.review)t.seen.push(exampleId(a.track,p,q));t.history=t.history.slice(-120);
    if(!p.correct){t.level=Math.max(1,t.level-1);t.streak=0;t.recovery=2;}
    else if(!p.assisted){t.streak++;if(t.recovery)t.recovery--;if(t.streak>=2&&!t.recovery){t.level=Math.min(tracks[a.track].max,t.level+1);t.streak=0;}}else t.streak=0;
   }else if(action==='practice-next'&&p.checked){a.count++;if(a.count===ROUND_LENGTH)a.done=true;else a.pending=pending(a.track);}
   save();rerender();
  }
  return true;
 }
 function render(){
  const p=state(),a=p?.active;
  if(!a||p.view==='home')return `<main class="practice">
   <div class="eyebrow">OPTIONAL PRACTICE</div><h1>A different way to think.</h1>
   <p class="lead">A short six-question round can replace part of your morning mission. It is not extra required work.</p>
   <div class="practice-grid">${Object.entries(tracks).map(([k,t])=>`<article class="practice-card"><div class="eyebrow">${t.max} LEVELS · START SIMPLE</div><h2>${t.name}</h2><p>${t.description}</p><p class="small-note">Current level ${p?.tracks[k].level||1}. Help whenever you need it.</p>${button((a&&!a.done&&a.track===k)||p?.paused?.[k]?'Resume round':'Start a short round','practice-start',`data-track="${k}"`,'primary')}</article>`).join('')}</div>
   <p>You can switch tracks whenever you want. Each unfinished round stays saved where you left it.</p>
   <p>Practice, not a measure of intelligence. These are finite examples; repeats are marked review.</p></main>`;
  if(a.done)return `<main class="practice finish"><div class="eyebrow">ROUND COMPLETE</div><h1>You’re finished for now.</h1><p>Six questions explored. No extra work is required.</p><div class="button-row">${button('Another short round','practice-start',`data-track="${a.track}"`)}${button('Choose a track','practice-menu')}${button('Back to Today','home')}</div><p>Levels adjust the practice, not a judgment about you.</p></main>`;
  const r=a.pending,t=p.tracks[a.track],q=question(a.track,r),story=root.MRStory?.get(q,a.track);
  const teaching=a.track==='spatial'&&q.type==='assembly'?'Select a piece, then move or turn it with the mouse or the axis buttons. Rotate view changes how you see the model, not its coordinates. Your pieces and the target share the same view.':a.track==='spatial'&&q.level===3&&r.response.mouse?.explore?'You are exploring the model in supported practice. Reset view before comparing the answer pictures, which keep the original camera angle.':q.teach;
  const choices=a.track==='spatial'?root.MRSpatial.render(q,r.response).replace(/data-action="spatial-/g,'data-action="practice-spatial-'):
   `<div class="choices" role="group" aria-label="Answer choices">${q.options.map(o=>button(esc(o.text),'practice-choose',`data-value="${esc(o.id)}" aria-pressed="${r.response.value===o.id}" ${r.checked?'disabled':''}`,'choice '+(r.response.value===o.id?'selected':''))).join('')}</div>`;
  return `<main class="player practice">
   <div class="practice-top"><div><div class="eyebrow">OPTIONAL PRACTICE · ${esc(tracks[a.track].name)}</div><p class="practice-progress">Question ${a.count+1} of ${ROUND_LENGTH} · ${r.review?'REVIEW':'NEW EXAMPLE'}</p></div><div class="button-row">${button('Pause & save','home')}${button('Practice tracks','practice-menu')}</div></div>
   <div class="practice-layout"><section class="practice-question">
    ${q.caseTitle?`<p class="eyebrow">${esc(q.caseTitle)}</p>`:''}${story?`<p class="question-story">${esc(story)}</p>`:q.setup?`<ul class="evidence">${q.setup.map(s=>`<li>${esc(s)}</li>`).join('')}</ul>`:''}
    <h1 id="question-title" tabindex="-1">${esc(q.prompt)}</h1>
    <fieldset ${r.checked?'disabled':''} style="border:0;padding:0;margin:0;min-width:0"><legend class="sr-only">Your answer</legend>${choices}</fieldset>
    ${r.checked?`<section class="practice-feedback feedback" aria-live="polite"><h2>${r.walkthrough?'Walkthrough':r.correct?'That fits the evidence':'Let’s compare'}</h2><p>${esc(q.explanation)}</p><p class="small-note">${r.assisted?'Supported practice. This does not count toward a harder level.':r.review?'Review example. A level change here is practice adjustment, not proof of new mastery.':r.correct?'An independent first attempt. Two different examples help us choose the next level.':'The next example steps down one level, with at least two different practice examples before moving up.'}</p></section>${button(a.count===ROUND_LENGTH-1?'Finish round':'Continue','practice-next','','primary')}`:button('Check answer','practice-check',q.type!=='assembly'&&r.response.value===''?'disabled':'','primary')}
   </section><aside class="practice-coach"><div class="eyebrow">A LITTLE HELP</div><h2>One step at a time.</h2><p>${esc(teaching)}</p>
    <div class="practice-levels" aria-label="Difficulty level ${r.level} of ${tracks[a.track].max}">${Array.from({length:tracks[a.track].max},(_,i)=>`<span class="${i+1===r.level?'current':''}" ${i+1===r.level?'aria-current="step"':''}>${i+1}</span>`).join('')}</div><p>Level ${r.level} of ${tracks[a.track].max}. No clock. No streak to protect.</p>
    ${r.hint?`<div class="hint"><h3>A hint</h3><p>${esc(q.hint)}</p></div>`:''}
    ${!r.checked?`<div class="button-row">${button('Hint','practice-hint')}${button('Walk me through it','practice-walkthrough')}</div>`:''}
    ${t.recovery?'<p>We are giving the simpler level a little more room. Help is welcome.</p>':''}
    ${button('Look up a word','glossary','','glossary-link')}
   </aside></div></main>`;
 }
 function interaction(){const a=state()?.active;if(state()?.view!=='player'||!a||a.done||a.track!=='spatial')return null;return {q:question(a.track,a.pending),response:a.pending.response,checked:a.pending.checked,track:a.track};}
 function changed(){const i=interaction();if(!i||i.checked)return;const p=state().active.pending;if(i.response.assisted){p.assisted=true;state().tracks.spatial.streak=0;}save();rerender();}
 return {act,render,interaction,changed,summary:()=>`<section class="practice-summary"><h3>Optional practice</h3><p>Short rounds, no clock. Activity is not an intelligence score.</p>${Object.entries(tracks).map(([k,t])=>`<p>${t.name}: level ${state()?.tracks[k].level||1} of ${t.max}; ${state()?.tracks[k].history.length||0} recent checked examples.</p>`).join('')}</section>`};
}
function validate(value){
 if(value===undefined)return;
 const bad=()=>{throw new Error('This practice backup is not compatible. Your current progress has not been replaced.');};
 const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&[Object.prototype,null].includes(Object.getPrototypeOf(v));
 const keys=(v,allowed,required=allowed)=>{if(!obj(v)||Object.keys(v).some(k=>!allowed.includes(k))||required.some(k=>!Object.hasOwn(v,k)))bad();};
 const integer=(v,lo,hi)=>{if(!Number.isInteger(v)||v<lo||v>hi)bad();};
 const boolean=v=>{if(typeof v!=='boolean')bad();};
 let nodes=0;const visited=new Set();function safe(v,depth=0){if(++nodes>12000||depth>10)bad();if(typeof v==='number'&&!Number.isFinite(v))bad();if(v&&typeof v==='object'){if(visited.has(v))bad();visited.add(v);if(Array.isArray(v)){if(v.length>120)bad();}else if(!obj(v)||Object.keys(v).length>32)bad();for(const [k,x]of Object.entries(v)){if(['__proto__','prototype','constructor'].includes(k))bad();safe(x,depth+1);}}else if(!['string','number','boolean'].includes(typeof v)&&v!==null)bad();if(typeof v==='string'&&v.length>1000)bad();}safe(value);
 keys(value,['version','view','tracks','active','paused'],['version','view','tracks','active']);if(value.version!==1||!['home','player'].includes(value.view))bad();
 keys(value.tracks,Object.keys(tracks));
 for(const [name,t] of Object.entries(value.tracks)){
  keys(t,['level','serial','streak','recovery','seen','history']);integer(t.level,1,tracks[name].max);integer(t.serial,0,999999);integer(t.streak,0,1);integer(t.recovery,0,2);
  if(!Array.isArray(t.seen)||t.seen.length>120||new Set(t.seen).size!==t.seen.length||t.seen.some(id=>typeof id!=='string'||!id||id.length>80||!/^[a-zA-Z0-9_-]+$/.test(id)))bad();
  if(!Array.isArray(t.history)||t.history.length>120)bad();
  for(const h of t.history){keys(h,['level','serial','correct','assisted','review']);boolean(h.review);integer(h.level,1,tracks[name].max);integer(h.serial,0,999999);boolean(h.correct);boolean(h.assisted);}
 }
 if(value.paused!==undefined){
  keys(value.paused,Object.keys(tracks),[]);
  for(const [track,round] of Object.entries(value.paused)){if(!obj(round)||round.track!==track||round.done||track===value.active?.track)bad();}
 }
 for(const a of [value.active,...Object.values(value.paused||{})].filter(x=>x!==null)){
  keys(a,['track','count','done','pending']);if(!Object.hasOwn(tracks,a.track))bad();integer(a.count,0,ROUND_LENGTH);boolean(a.done);if(a.done!==(a.count===ROUND_LENGTH))bad();
  const p=a.pending;keys(p,['level','serial','response','assisted','checked','correct','hint','walkthrough','review'],['level','serial','response','assisted','checked','correct','review']);integer(p.level,1,tracks[a.track].max);integer(p.serial,0,999999);for(const k of ['assisted','checked','correct','review'])boolean(p[k]);for(const k of ['hint','walkthrough'])if(p[k]!==undefined)boolean(p[k]);if((p.hint||p.walkthrough||p.response?.assisted)&&!p.assisted)bad();if((p.correct&&!p.checked)||(a.done&&!p.checked))bad();
  if(a.track==='spatial'){
   if(typeof root.MRSpatial?.validateResponse!=='function')bad();
   keys(p.response,['value','assisted','revealed','pieces','selectedPiece','mouse'],['value']);
   for(const k of ['assisted','revealed'])if(p.response[k]!==undefined)boolean(p.response[k]);
   const q=question(a.track,p);root.MRSpatial.validateResponse(p.response,q);
   if(q.type==='assembly'){
    if(p.response.value!=='')bad();
    if(p.response.selectedPiece!==undefined)integer(p.response.selectedPiece,0,q.pieces.length-1);
    if(p.response.pieces!==undefined){if(p.response.pieces.length!==q.pieces.length)bad();for(const pose of p.response.pieces)keys(pose,['position','rotation']);}
   }else if(p.response.pieces!==undefined||p.response.selectedPiece!==undefined||!(p.response.value===''||q.options.some(o=>o.id===p.response.value)))bad();
  }
  else {keys(p.response,['value']);const q=question(a.track,p);if(typeof p.response.value!=='string'||!(p.response.value===''||q.options.some(o=>o.id===p.response.value)))bad();if(p.checked&&!p.response.value)bad();}
 }
 return value;
}
const api={create,validate};if(typeof module!=='undefined')module.exports=api;root.MRPractice=api;
})(typeof window!=='undefined'?window:globalThis);
