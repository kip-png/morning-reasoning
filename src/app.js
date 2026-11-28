/* Entirely local. Native storage is authoritative inside the Mac app. */
(function () {
'use strict';
const C = window.MR, missions = window.MISSIONS || [], root = document.getElementById('app');
const KEY = 'morning-reasoning.v1';
const activeMissions=()=>missions.filter(m=>!m.archived);
let glossaryBack='home', glossarySearch='', glossaryCategory='All', focusAfterAction=null, recoveryCandidate=null;
let state = C.freshState(), view = 'home', activeId = null, review = false, pendingImport = null, storageBlocked = false;
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn = (text,action,extra='',cls='') => `<button class="${cls}" data-action="${action}" ${extra}>${text}</button>`;
const today = () => { const d = new Date(); return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'); };
function notice(text,error=false) { const s=document.getElementById('status'); s.textContent=text; s.className=error?'error visible':'visible'; }
function native(action, data={}) { window.webkit.messageHandlers.host.postMessage({action,...data}); }
function save() {
  if(storageBlocked) { notice('Progress could not be loaded. Choose a recovery option before starting lessons; the original file has not been replaced.',true); return; }
  try {
    if(window.NATIVE_HOST) native('save',{state});
    else { localStorage.setItem(KEY,JSON.stringify(state)); notice('Saved on this device'); }
  } catch(e) { notice('Could not save. Keep this window open and export your progress from Parent guide.',true); }
}
window.onNativeStatus = result => {
  if(result.action==='recover'){
    if(result.ok&&recoveryCandidate){state=recoveryCandidate;storageBlocked=false;pendingImport=null;view='home';}
    recoveryCandidate=null;render(true);
  }
  notice(result.message || (result.ok ? 'Saved on this Mac' : 'Could not save progress.'), !result.ok);
};
function recover(candidate){
  if(recoveryCandidate)return;
  recoveryCandidate=candidate;
  try{
    C.parseProgress(JSON.stringify(candidate),missions);
    if(window.NATIVE_HOST){render();native('recover',{state:candidate});return;}
    const original=localStorage.getItem(KEY);
    if(original!==null){
      let suffix=Date.now(),backup=KEY+'.unreadable.'+suffix;
      while(localStorage.getItem(backup)!==null)backup=KEY+'.unreadable.'+(++suffix);
      localStorage.setItem(backup,original);
      if(localStorage.getItem(backup)!==original)throw Error('The original progress backup could not be verified.');
    }
    const text=JSON.stringify(candidate);localStorage.setItem(KEY,text);
    if(localStorage.getItem(KEY)!==text)throw Error('The new progress could not be verified.');
    window.onNativeStatus({action:'recover',ok:true,message:'Progress is ready. The previous file was preserved in a backup.'});
  }catch(e){window.onNativeStatus({action:'recover',ok:false,message:'Recovery did not finish: '+e.message});}
}
function recoveryScreen(){return `<main class="recovery-screen"><div class="eyebrow">PROGRESS NEEDS ATTENTION</div><h1 id="recovery-title" tabindex="-1">Let’s protect your saved work first.</h1><p>The existing progress file could not be opened. It has not been overwritten. Lessons are paused until saving works again, so you cannot accidentally complete work that disappears when you close the app.</p><h2>Restore a backup</h2><p>Choose a valid exported progress file, then review it before replacing anything.</p>${btn('Import backup','import',recoveryCandidate?'disabled':'','primary')}<input id="import-file" type="file" accept=".json,application/json" hidden><h2>Or start a new progress file</h2><p>This starts with blank progress; it does not recover earlier answers. Your unreadable file will first be copied to a separate backup. The app will only unlock after both the backup and new file are verified.</p>${btn(recoveryCandidate?'Verifying backup and save…':'Start fresh with backup','recover-fresh',recoveryCandidate?'disabled':'','secondary')}<p class="small-note">If recovery fails, leave this screen open and ask a parent for help. The original is kept for recovery.</p></main>`;}

window.onNativeImport = text => {
  try { pendingImport=C.parseProgress(text,missions); view='import'; render(); return true; }
  catch(e) { notice(e.message,true); return false; }
};
try {
  if(window.NATIVE_LOAD_ERROR) throw new Error(window.NATIVE_LOAD_ERROR);
  const raw=window.NATIVE_HOST ? (window.NATIVE_STATE ? JSON.stringify(window.NATIVE_STATE) : null) : localStorage.getItem(KEY);
  if(raw) state=C.parseProgress(raw,missions);
} catch(e) { storageBlocked=true; notice('Existing progress could not be read. It has not been overwritten. You can import a valid backup from Parent guide.',true); }
const practice = window.MRPractice?.create({getState:()=>state,save,render});
function daily() { return C.selectDay(state,missions,today()); }
function session() { const table=review?state.reviews:state.sessions; return table[activeId] ||= {index:0,finished:false,responses:{}}; }
function mission() { return missions.find(m=>m.id===activeId); }
function response(q) { return session().responses[q.id] ||= {value:'',hints:state.settings.guided?1:0,attempts:0,resolved:false}; }
function header() {
  return `<header><button class="brand" data-action="home" aria-label="Morning Reasoning home"><span class="brand-mark" aria-hidden="true">mr<span>.</span></span><span>Morning<br>Reasoning</span></button><nav aria-label="Main navigation">${btn('Today','home','',view==='home'?'active':'')}${btn('Missions','library','',view==='library'?'active':'')}${practice?btn('Practice lab','practice','',view==='practice'?'active':''):''}${btn('Glossary','glossary','',view==='glossary'?'active':'')}${btn('Parent guide','parent','',view==='parent'?'active':'')}</nav><span class="local-label"><i></i> ALL LOCAL</span></header>`;
}
function footer() { return `<footer><span>Small challenges. Useful thinking.</span><span>${activeMissions().length} daily missions · No timer · No internet needed</span></footer>`; }
function mapArt() {
  return `<svg class="map-art" viewBox="0 0 420 310" role="img" aria-label="A winding route through observation, practice and discovery"><g fill="none" stroke="currentColor" stroke-width="1" opacity=".18"><path d="M0 55H420M0 110H420M0 165H420M0 220H420M0 275H420M55 0V310M110 0V310M165 0V310M220 0V310M275 0V310M330 0V310M385 0V310"/></g><path d="M45 255 L125 195 L105 110 L225 85 L295 155 L365 55" fill="none" stroke="#e1ac62" stroke-width="3" stroke-dasharray="7 7"/><g fill="#172330" stroke="#e1ac62" stroke-width="2"><circle cx="45" cy="255" r="12"/><circle cx="125" cy="195" r="8"/><circle cx="105" cy="110" r="12"/><circle cx="225" cy="85" r="8"/><circle cx="295" cy="155" r="12"/><circle cx="365" cy="55" r="13"/></g><g fill="currentColor" font-family="monospace" font-size="12"><text x="45" y="287">START HERE</text><text x="120" y="114">NOTICE</text><text x="268" y="189">FIGURE IT OUT</text><text x="277" y="29">TAKE IT WITH YOU</text></g></svg>`;
}
function home() {
  const id=daily(), m=missions.find(x=>x.id===id), s=id&&state.sessions[id], done=!!s?.finished;
  const completed=activeMissions().filter(m=>state.sessions[m.id]?.finished).length;
  return `<main><div class="eyebrow">YOUR MORNING, A LITTLE SHARPER</div><section class="hero"><div><h1>A little curiosity.<br>A useful head start.</h1><p class="lead">A short mission. A few things to figure out.<br>Take your time. Help is always part of the deal.</p><div class="pills"><span>ABOUT 20 MINUTES</span><span>NO RUSH</span><span>OFFLINE READY</span></div></div>${mapArt()}</section><section class="today-grid"><article class="mission-feature"><div class="eyebrow">${done?'TODAY, SORTED':m?'TODAY’S MISSION':'PILOT COMPLETE'} <span class="tag">${esc(m?.theme||'Review')}</span></div><h2>${esc(m?.title||'You’ve reached the end of this pack.')}</h2><p>${esc(m?.subtitle||'You’ve tried every mission in this pack. You can review any of them; new packs will need to be added.')}</p>${m ? btn(done?'See today’s wrap-up':s?'Resume today’s mission':'Start today’s mission','start',`data-id="${esc(m.id)}"`,'primary') : btn('Explore completed missions','library','','primary')}<span class="small-note">${done?'A fresh mission appears on your next day here.':m?'One new idea. Room to think. Hints whenever you want.':'Reviews stay separate from your first attempts.'}</span></article><aside class="field-note"><span class="eyebrow">THE IDEA</span><h3>Good thinking isn’t<br>just thinking fast.</h3><p>Notice what you know. Try something. Check it. Change your mind when the evidence changes.</p><div class="progress-note"><strong>${completed}<span> / ${activeMissions().length}</span></strong><span>missions explored<br>No streak to protect.</span></div></aside></section>${practice?`<section class="lab-invitation"><div><span class="eyebrow">A DIFFERENT WAY TO THINK</span><h2>Turn it. Test it. Follow the clue.</h2><p>Spatial puzzles, detective cases, observation, and practical logic. Choose a short practice round instead of part of a mission, not extra homework.</p></div>${btn('Open the practice lab','practice','','secondary')}</section>`:''}<p class="commute-note">Passenger mode: everything happens on screen. Leave real tools and experiments for later. If reading makes you carsick, pause and pick up where you left off.</p></main>`;
}
function library() {
  const current=daily();
  const row=(m,i,archived=false)=>`<article class="mission-row"><div class="row-number">${String(i+1).padStart(2,'0')}</div><div><span class="eyebrow">${esc(m.theme)}</span><h2>${esc(m.title)}</h2><p>${esc(m.subtitle)}</p></div><div>${btn(archived?'Review original':m.id===current?'Open today':state.sessions[m.id]?.finished?'Replay':'Try this mission','start',`data-id="${esc(m.id)}" data-review="${m.id===current&&!archived?'false':'true'}"`,'secondary')}<small>${archived?'Kept with your old answers':state.sessions[m.id]?.finished?'Completed':m.id===current?'Your current mission':'Try any time'}</small></div></article>`;
  const old=missions.filter(m=>m.archived);
  return `<main><div class="eyebrow">OBSERVATION · FIELD SKILLS · EVERYDAY JUDGMENT</div><h1>New situations.<br>More ways to think.</h1><p class="lead">${activeMissions().length} missions. Start with today’s, or try any mission now. Reviews won’t erase your daily answers.</p><div class="mission-list">${activeMissions().map((m,i)=>row(m,i)).join('')}</div>${old.length?`<details class="original-pack"><summary>Original pilot and saved answers</summary><p>Your original attempts are still here. These lessons no longer appear in the daily rotation.</p>${old.map((m,i)=>row(m,i,true)).join('')}</details>`:''}</main>`;
}
function shape(q,r) {
  const w=r.rotated?q.piece.height:q.piece.width, h=r.rotated?q.piece.width:q.piece.height;
  const maxX=Math.max(q.board.width,q.piece.width,q.piece.height), maxY=Math.max(q.board.height,q.piece.width,q.piece.height);
  const scale=Math.min(290/maxX,175/maxY), left=42, top=32;
  let lines='';for(let x=0;x<=q.board.width;x++)lines+=`<path d="M${left+x*scale} ${top}V${top+q.board.height*scale}"/>`;
  for(let y=0;y<=q.board.height;y++)lines+=`<path d="M${left} ${top+y*scale}H${left+q.board.width*scale}"/>`;
  return `<div class="shape-panel"><p>Top-down view. Each grid square is 1 unit. No tilting or bending.</p><svg id="shape" data-rotated="${!!r.rotated}" viewBox="0 0 ${maxX*scale+85} ${maxY*scale+70}" role="img" aria-label="Space ${q.board.width} by ${q.board.height}; piece currently ${w} wide by ${h} tall"><g stroke="#52616e" stroke-width="1" fill="none">${lines}</g><rect x="${left}" y="${top}" width="${q.board.width*scale}" height="${q.board.height*scale}" fill="none" stroke="#b0bdc6" stroke-width="2"/><rect x="${left}" y="${top}" width="${w*scale}" height="${h*scale}" fill="#e1ac62" fill-opacity=".22" stroke="#e1ac62" stroke-width="3"/><g fill="#d2dbe1" font-size="12" font-family="monospace"><text x="${left}" y="18">Space: ${q.board.width} × ${q.board.height}</text><text x="${left}" y="${maxY*scale+55}">Piece: ${w} × ${h}</text></g></svg><div class="shape-controls">${btn('Rotate 90°','rotate','type="button" '+(r.resolved?'disabled':''),'secondary')}<span class="small-note">${r.rotated?'Quarter-turn':'Starting orientation'}</span></div></div>`;
}
function routeMap(q) {
  if(!q.map)return '';
  const nodes=q.map.nodes, xy=n=>[70+n.x*50,50+n.y*50];
  const points=nodes.map(xy),minX=Math.min(...points.map(p=>p[0]))-65,maxX=Math.max(...points.map(p=>p[0]))+65,minY=Math.min(...points.map(p=>p[1]))-55,maxY=Math.max(...points.map(p=>p[1]))+55;
  const info=q.map.edges.map(e=>`${nodes.find(n=>n.id===e.from)?.label} to ${nodes.find(n=>n.id===e.to)?.label}: ${e.label}${e.closed?' (closed)':''}`).join('. ');
  const edges=q.map.edges.map(e=>{const a=nodes.find(n=>n.id===e.from), b=nodes.find(n=>n.id===e.to);if(!a||!b)return '';const [x1,y1]=xy(a),[x2,y2]=xy(b);return `<g data-closed="${!!e.closed}"><path d="M${x1} ${y1}L${x2} ${y2}" stroke="${e.closed?'#eea38a':'#99cdb3'}" stroke-width="4" ${e.closed?'stroke-dasharray="8 6"':''}/><text x="${(x1+x2)/2}" y="${(y1+y2)/2-10}" text-anchor="middle" fill="#f0eee7" stroke="#172330" stroke-width="5" paint-order="stroke" font-size="12">${esc(e.label)}</text></g>`;}).join('');
  return `<div class="route-panel"><svg id="route-map" viewBox="${minX} ${minY} ${maxX-minX} ${maxY-minY}" role="img" aria-label="${esc(info)}"><defs><pattern id="route-grid" width="50" height="50" x="70" y="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" fill="none" stroke="#34414d" stroke-width="1"/></pattern></defs><rect x="20" y="0" width="400" height="400" fill="url(#route-grid)"/><text x="${maxX-25}" y="${minY+22}" fill="#e1ac62" font-size="13" text-anchor="middle">N ↑</text>${edges}${nodes.map(n=>{const [x,y]=xy(n);return `<circle cx="${x}" cy="${y}" r="7" fill="#172330" stroke="#e1ac62" stroke-width="3"/><text x="${x}" y="${y+24}" text-anchor="middle" fill="#f0eee7" stroke="#172330" stroke-width="5" paint-order="stroke" font-size="13">${esc(n.label)}</text>`;}).join('')}</svg><p>North is up. Dashed lines mark closed routes. Use the given distances, not the length of a drawn line.</p></div>`;
}
function memoryTray(q) {
  const icons={
    compass:'<circle cx="32" cy="32" r="24"/><path d="M24 40L40 24L36 36Z"/><path d="M32 3V10M32 54V61M3 32H10M54 32H61"/>',
    map:'<path d="M6 14L23 8L41 15L58 8V50L41 57L23 50L6 57ZM23 8V50M41 15V57"/><path d="M13 33L19 29M29 27L35 31M46 30L51 25"/>',
    bottle:'<path d="M25 8H39V17L44 24V54Q32 60 20 54V24L25 17ZM25 8V4H39V8M20 29H44M20 45H44"/>',
    flashlight:'<path d="M23 29H41V58H23ZM18 13H46L41 29H23ZM25 5L23 1M32 5V0M39 5L41 1M28 37H36"/>',
    key:'<circle cx="22" cy="22" r="14"/><circle cx="22" cy="22" r="4"/><path d="M32 32L54 54L60 48M44 44L50 38"/>',
    notebook:'<rect x="14" y="7" width="38" height="50" rx="3"/><path d="M23 7V57M9 17H18M9 29H18M9 41H18M31 20H44M31 30H44M31 40H42"/>',
    whistle:'<path d="M10 24H52V36H38A15 15 0 1 1 10 24ZM38 24V36M18 17V10M8 18L3 13"/><circle cx="23" cy="38" r="6"/>',
    bandage:'<rect x="5" y="21" width="54" height="23" rx="10" transform="rotate(-35 32 32)"/><rect x="24" y="23" width="17" height="18" rx="2" transform="rotate(-35 32 32)"/>'
  };
  return `<div class="memory-tray"><p>Take your time. Hide the tray when you’re ready.</p><div class="memory-grid">${q.memory.items.map((item,i)=>`<div class="memory-item"><small>${i+1}</small><svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round">${icons[item.icon]||icons.notebook}</g></svg><span>${esc(item.label)}</span></div>`).join('')}</div>${btn('Hide the tray','hide-tray','type="button"','primary')}</div>`;
}
function answerInputs(q,r) {
  if(q.memory && !r.hidden && !r.resolved) return memoryTray(q);
  if(q.type==='choice'||q.type==='fit') {
    const options=q.type==='choice'?q.options:[{id:'original',text:'As shown'},{id:'rotated',text:'After a quarter-turn'},{id:'neither',text:'Neither orientation fits'}];
    return (q.type==='fit'?shape(q,r):'')+`<div class="choices" role="group" aria-label="Answer choices">${options.map((o,i)=>btn(`<span class="letter" aria-hidden="true">${String.fromCharCode(65+i)}</span><span>${esc(o.text)}</span>`,'choose',`type="button" data-value="${esc(o.id)}" aria-label="${esc(o.text)}" aria-pressed="${r.value===o.id}" ${r.resolved?'disabled':''}`,'choice '+(r.value===o.id?'selected':''))).join('')}</div>`;
  }
  if(q.type==='number') return `<label class="input-label" for="answer">Your answer</label><div class="number-wrap"><input id="answer" inputmode="decimal" autocomplete="off" value="${esc(r.value)}" ${r.resolved?'disabled':''}><span>${esc(q.unit||'')}</span></div>`;
  if(q.type==='reflect') return `${q.memory?'<p class="small-note">The tray is hidden. Remember what you can; gaps are okay.</p>':''}<label class="input-label" for="reflection">Your thinking</label><textarea id="reflection" maxlength="4000" rows="4" placeholder="A sentence or two is plenty." ${r.resolved?'disabled':''}>${esc(r.value)}</textarea><p class="muted small-note">This is your explanation, not a hidden keyword test.</p>`;
  return '<p>This challenge type is not available yet.</p>';
}
function storyHTML(q,hidden=false) { const story=window.MRStory?.get(q,'mission'); return story&&!hidden?`<p class="question-story">${esc(story)}</p>`:''; }
function player() {
  const m=mission(), s=session(); if(s.finished) return finish();
  const q=m.questions[s.index], r=response(q);
  return `<main class="player"><div class="mission-top"><div><span class="eyebrow">${review?'OPTIONAL PREVIEW / REVIEW':'TODAY’S MISSION'} · ${esc(m.theme)}</span><h2>${esc(m.title)}</h2></div>${btn('Pause & save','pause','','quiet')}</div><div class="step-track" aria-label="Challenge ${s.index+1} of ${m.questions.length}">${m.questions.map((x,i)=>`<span class="${i<s.index?'done':i===s.index?'current':''}">${i+1}</span>`).join('')}<small>YOUR PACE. NO CLOCK.</small></div><div class="question-layout"><section class="question"><div class="eyebrow">${esc(q.label)} · ${esc(q.skill)}</div>${storyHTML(q,!!q.memory&&!!r.hidden)}<h1 tabindex="-1" id="question-title">${esc(q.memory && r.hidden ? q.memory.prompt : q.prompt)}</h1>${q.evidence?.length&&!q.memory?`<div class="evidence"><span class="eyebrow">WHAT WE KNOW</span><ul>${q.evidence.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}${routeMap(q)}<form id="answer-form">${answerInputs(q,r)}${!r.resolved&&(!q.memory||r.hidden)?btn(q.type==='reflect'?'Compare my thinking':'Check answer','check','type="submit"','primary'):''}</form>${r.resolved?`<section class="feedback success" aria-live="polite"><h3>${q.type==='reflect'?'Compare, don’t copy':r.revealed?'Walkthrough': 'You’ve got it'}</h3><p>${esc(q.explanation)}</p>${q.type==='reflect'?`<p><strong>One possible explanation:</strong> ${esc(q.exemplar)}</p><ul>${(q.rubric||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ul><small>No automatic grade. Different wording and sound alternative reasoning count.</small>`:''}</section><div class="continue-row">${btn(s.index===m.questions.length-1?'Finish mission':'Continue','next','','primary')}</div>`:r.attempts?`<section class="feedback" aria-live="polite"><h3>Try a different approach</h3><p>${esc(q.misconception)}</p><p>You can retry, take a hint, or use the walkthrough. None of those costs you anything.</p></section>`:''}</section><aside class="coach"><span class="eyebrow">YOUR FIELD NOTES</span>${s.index===0&&!q.memory?`<p class="briefing">${esc(m.briefing)}</p>`:''}${q.teach?`<h3>Something to work with</h3><p>${esc(q.teach)}</p>`:''}${diagram(q)}<div class="hint-list">${q.hints.slice(0,r.hints||0).map((h,i)=>`<div class="hint"><span>HINT ${i+1}</span><p>${esc(h)}</p></div>`).join('')}</div>${!r.resolved?`<div class="help-actions">${(r.hints||0)<3?btn(r.hints?'Another hint':'Give me a hint','hint','','secondary'):''}${btn('Show me the walkthrough','walkthrough','','text-button')}</div>`:''}${contextTerms(q,r)}<p class="coach-foot">Understanding it beats rushing it.</p></aside></div></main>`;
}
function finish() {
  const m=mission(), s=session();
  return `<main class="finish"><div class="eyebrow">${review?'REVIEW COMPLETE':'MISSION COMPLETE'}</div><h1>Good work.<br>Take this one with you.</h1><div class="takeaway"><span class="eyebrow">${esc(m.concept)}</span><h2>${esc(m.takeaway)}</h2></div><section class="check-in"><h3>How did that feel?</h3><p>This helps tune the next pack. There isn’t a right answer.</p><div class="button-row">${[['too-easy','Too easy'],['just-right','Just right'],['too-hard','Too hard']].map(([v,l])=>btn(l,'mood',`data-value="${v}" aria-pressed="${s.mood===v}"`,s.mood===v?'selected':'secondary')).join('')}</div><h3>Would you do another one tomorrow?</h3><div class="button-row">${btn('Yes','again','data-value="true" aria-pressed="'+(s.again===true)+'"',s.again===true?'selected':'secondary')}${btn('Not this style','again','data-value="false" aria-pressed="'+(s.again===false)+'"',s.again===false?'selected':'secondary')}</div></section><div class="button-row">${btn('Back to today','home','','primary')}${btn('Explore the missions','library','','quiet')}${btn('Review this mission','restart-review','','quiet')}</div><p class="small-note">You’re finished for now. No extra work is required.</p></main>`;
}
function parent() {
  return `<main><div class="eyebrow">PARENT GUIDE · SAVED ONLY ON THIS DEVICE</div><h1>Look for understanding,<br>not a perfect score.</h1><p class="lead">Try these ${activeMissions().length} daily missions. Original pilot records are kept below. Check the effort, the explanations, and whether he wants to come back. The 20-minute target needs real morning use to validate.</p><section class="parent-controls"><div><h3>A little extra help</h3><label class="toggle"><input id="guided" type="checkbox" ${state.settings.guided?'checked':''}> Open the first hint automatically on new questions</label><p class="small-note">An explicit support setting, not an intelligence or mastery estimate.</p></div><div><h3>Keep a copy</h3><div class="button-row">${btn('Export progress','export','','secondary')}${btn('Import backup','import','','quiet')}</div><input id="import-file" type="file" accept=".json,application/json" hidden><p class="small-note">Backups include written answers. Keep them private. This view is not password-protected.</p></div></section>${pendingImport?'<p>A backup is waiting for confirmation.</p>':''}${practice?practice.summary():''}<h2 class="section-title">Mission notes & worked answers</h2>${missions.map(m=>{const s=state.sessions[m.id]; const rs=Object.values(s?.responses||{});return `<details class="answer-guide"><summary><span>${esc(m.title)}</span><small>${m.archived?'Original pilot · ':''}${s?.finished?'Completed':s?'Started':'Not started'}${s?.mood?' · '+esc(s.mood):''}</small></summary><p><strong>Focus:</strong> ${esc(m.concept)}</p><p>${rs.filter(r=>r.resolved).length} challenges explored; ${rs.reduce((a,r)=>a+(r.hints||0),0)} hints opened; ${rs.filter(r=>r.revealed).length} walkthroughs. These are activity records, not grades.</p>${m.questions.map(q=>{const r=s?.responses[q.id];return `<article><span class="eyebrow">${esc(q.skill)} · ${esc(q.label)}</span><h3>${esc(q.prompt)}</h3><p><strong>${q.type==='reflect'?'Example explanation':'Answer'}:</strong> ${esc(q.type==='choice'?q.options.find(x=>x.id===q.answer)?.text:q.type==='reflect'?q.exemplar:q.answer)}${q.type==='number'?' '+esc(q.unit):''}</p><p>${esc(q.explanation)}</p><p class="muted"><strong>Watch for:</strong> ${esc(q.misconception)}</p>${r?`<p class="record"><strong>Saved response:</strong> ${esc(r.value||'(walkthrough or skipped writing)')}<br>Hints: ${r.hints||0} · Attempts: ${r.attempts||0}${r.revealed?' · Walkthrough used':''}</p>`:''}</article>`;}).join('')}</details>`;}).join('')}<section class="parent-foot"><h3>What comes after this pilot?</h3><p>Use the feedback to tune the next reviewed lesson pack. This is a fixed lesson pack, not an endless generator. Completed missions remain available for review.</p><p>All exercises are on-screen. This is a curriculum supplement, not a measurement of general intelligence. Don’t trade a calm start to the day for a completion badge.</p></section></main>`;
}
const demoStates={};
function diagram(q) {
  if(q.diagram==='circuit') {
    const closed=!!demoStates[q.id];
    return `<div class="mini-model"><span class="eyebrow">TRY THE MODEL</span><svg id="circuit-model" data-closed="${closed}" viewBox="0 0 300 160" role="img" aria-label="A working battery and bulb in a single loop. The switch is ${closed?'closed and the lamp is lit':'open and the lamp is dark'}."><g fill="none" stroke="${closed?'#e1ac62':'#81919f'}" stroke-width="3"><path d="M42 74V35H122M178 35H258V58M258 94V116H42V90"/><path d="M122 35L178 ${closed?'35':'13'}"/><path d="M25 74H59M32 90H52"/><circle cx="258" cy="76" r="18" fill="${closed?'#e1ac62':'#172330'}"/><path d="M248 66L268 86M248 86L268 66" stroke="${closed?'#172330':'#81919f'}"/></g><g font-size="11" font-family="sans-serif" fill="#a7b3bd"><text x="14" y="144">BATTERY</text><text x="113" y="66">SWITCH</text><text x="226" y="144">LAMP</text></g></svg>${btn(closed?'Open the model switch':'Close the model switch','circuit','type="button"','secondary')}<p>Working parts, one loop. ${closed?'Complete path: lamp on.':'Gap in the path: lamp off.'} This model does not submit your answer.</p></div>`;
  }
  if(q.diagram==='balance')return `<div class="mini-model"><svg viewBox="0 0 300 130" role="img" aria-label="An equation is a balance: a known amount plus x equals the total."><g fill="none" stroke="#81919f" stroke-width="2"><path d="M35 45H265M150 45V103M125 115L150 91L175 115ZM60 45L25 82H95ZM240 45L205 82H275Z"/></g><g fill="#e1ac62" font-size="15" font-family="monospace"><text x="15" y="27">known + x</text><text x="215" y="27">total</text></g></svg><p>Keep both sides balanced: whatever you subtract on one side, subtract on the other.</p></div>`;
  if(q.diagram==='ramp')return `<div class="mini-model"><svg viewBox="0 0 300 190" role="img" aria-label="A sled slides down a ramp to the right. Sliding friction on it acts up the ramp to the left. Not all forces shown."><path d="M30 40L270 160H30Z" fill="#223340" stroke="#81919f" stroke-width="2"/><rect x="121" y="76" width="58" height="22" transform="rotate(26.565 150 87)" fill="#e1ac62"/><path d="M165 88L220 115L208 102M220 115L203 116" fill="none" stroke="#e1ac62" stroke-width="3"/><path d="M134 71L80 44L91 58M80 44L97 43" fill="none" stroke="#99cdb3" stroke-width="3"/><g fill="#a7b3bd" font-size="12" font-family="sans-serif"><text x="44" y="26">friction</text><text x="213" y="88">sliding</text></g></svg><p>Side view. Sliding friction opposes the slide along the surface. Other forces are not drawn.</p></div>`;
  return '';
}
function contextTerms(q,r={}) {
  const text=[q.prompt,q.teach,...(r.resolved?[q.explanation]:[]),...(q.evidence||[])].join(' ').toLowerCase();
  const ambiguous={current:['physics'],work:['physics'],force:['physics'],condition:['coding'],code:['communication'],scale:['geometry','navigation']};
  const found=(window.GLOSSARY||[]).filter(t=>text.includes(t.term.toLowerCase())&&(!ambiguous[t.term.toLowerCase()]||ambiguous[t.term.toLowerCase()].includes(q.skill))).slice(0,5);
  return `<div class="context-terms"><h3>Words worth knowing</h3>${found.map(t=>btn(esc(t.term),'term',`data-term="${esc(t.term)}"`,'glossary-link')).join(' ')}${btn('Look up a term','glossary','','glossary-link')}</div>`;
}
function termCards() {
  const entries=(window.GLOSSARY||[]).filter(t=>(glossaryCategory==='All'||t.category===glossaryCategory)&&(!glossarySearch||t.term.toLowerCase().includes(glossarySearch.toLowerCase()))).sort((a,b)=>a.term.localeCompare(b.term));
  return entries.length?entries.map(t=>`<article class="term"><span class="eyebrow">${esc(t.category)}</span><h2>${esc(t.term)}</h2><p>${esc(t.definition)}</p><p class="example"><strong>Picture this:</strong> ${esc(t.example)}</p>${(t.related||[]).map(x=>btn(esc(x),'term',`data-term="${esc(x)}"`)).join('')}</article>`).join(''):'<p>No matching term yet. Try a shorter word or another category.</p>';
}
function glossary() {
  const categories=[...new Set((window.GLOSSARY||[]).map(t=>t.category))].sort();
  return `<main><div class="return-row"><span class="eyebrow">THE PLAIN-ENGLISH GLOSSARY</span>${btn(['player','practice'].includes(glossaryBack)?'Back to my question':'Back to where I was','return-glossary','','secondary')}</div><h1>A word shouldn’t<br>get in your way.</h1><p class="lead">Simple definitions. Everyday examples. Open this any time; your answer stays right where you left it.</p><div class="glossary-tools"><input id="glossary-search" aria-label="Search the glossary" placeholder="Find a term, like friction or equation" value="${esc(glossarySearch)}"><select id="glossary-category" aria-label="Glossary category">${['All',...categories].map(c=>`<option ${c===glossaryCategory?'selected':''}>${esc(c)}</option>`).join('')}</select></div><div id="terms" class="terms" aria-live="polite">${termCards()}</div></main>`;
}
function render(focus=false) {
  const content=storageBlocked&&view!=='import'?recoveryScreen():view==='home'?home():view==='practice'&&practice?practice.render():view==='library'?library():view==='parent'?parent():view==='glossary'?glossary():view==='import'?`<main><div class="eyebrow">RESTORE A BACKUP</div><h1>Replace this device’s progress?</h1><p>The imported file passed validation. Export your current progress first if you want to keep it.</p><div class="button-row">${storageBlocked?'':btn('Export current progress','export','','secondary')}${btn('Replace with backup','confirm-import','','primary')}${btn('Cancel','cancel-import','','quiet')}</div></main>`:player();
  const focused=document.activeElement;
  const previousData=focused?.tagName==='BUTTON'&&root.contains(focused)?{...focused.dataset}:null;
  root.innerHTML=(storageBlocked?'':header())+content+footer();
  if(recoveryCandidate)root.querySelectorAll('button').forEach(b=>b.disabled=true);
  const feedback=focusAfterAction==='feedback'?root.querySelector('.feedback h2,.feedback h3'):null;focusAfterAction=null;
  if(feedback){feedback.tabIndex=-1;feedback.focus();}
  if(previousData&&!focus&&!feedback){
    const replacement=[...root.querySelectorAll('button[data-action]')].find(b=>!b.matches(':disabled')&&Object.entries(previousData).every(([k,v])=>b.dataset[k]===v));
    if(replacement)replacement.focus({preventScroll:true});
    else focus=true;
  }
  if(focus) { const el=document.getElementById('question-title')||root.querySelector('main h1'); if(el){el.tabIndex=-1;el.focus({preventScroll:true});} window.scrollTo(0,0); }
}
function start(id,isReview=false) {
  if(!missions.some(m=>m.id===id))return;
  activeId=id;review=isReview;view='player';session(); save();render(true);
}
function act(action,el) {
  focusAfterAction=['check','walkthrough','practice-check','practice-walkthrough'].includes(action)?'feedback':null;
  if(recoveryCandidate)return;
  if(storageBlocked&&!['import','confirm-import','cancel-import','recover-fresh'].includes(action))return;
  if(action==='recover-fresh'){recover(C.freshState());return;}
  if(view==='practice' && practice?.act(action,el))return;
  if(action==='glossary'||action==='term'){if(view!=='glossary')glossaryBack=view;glossarySearch=el.dataset.term||'';glossaryCategory='All';view='glossary';save();render(true);return;}
  if(action==='return-glossary'){view=glossaryBack;render(true);return;}
  if(['home','library','parent','pause','practice'].includes(action)){view=action==='pause'?'home':action;save();render(true);return;}
  if(action==='restart-review'){state.reviews[activeId]={index:0,finished:false,responses:{}};review=true;view='player';save();render(true);return;}
  if(action==='start'){start(el.dataset.id,el.dataset.review==='true');return;}
  if(action==='confirm-import'&&storageBlocked){recover(pendingImport);return;}
  if(action==='confirm-import'){state=pendingImport;pendingImport=null;storageBlocked=false;view='home';save();render(true);return;}
  if(action==='cancel-import'){pendingImport=null;view='parent';render();return;}
  if(action==='export'){
    if(window.NATIVE_HOST){native('export',{state});return;}
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));a.download='morning-reasoning-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);return;
  }
  if(action==='import'){if(window.NATIVE_HOST)native('import');else document.getElementById('import-file').click();return;}
  if(!activeId)return;
  const m=mission(), s=session(),q=m.questions[s.index],r=response(q);
  if(action==='hide-tray'){r.hidden=true;save();render(true);return;}
  if(action==='circuit'){demoStates[q.id]=!demoStates[q.id];render();return;}
  if(action==='check'){
    const input=document.getElementById(q.type==='reflect'?'reflection':'answer');
    if(input)r.value=input.value;
    if(q.type!=='reflect'&&!String(r.value||'').trim()){notice('Add an answer first, or use the walkthrough.');return;}
    r.attempts=(r.attempts||0)+1;
    if(q.type==='reflect'){r.resolved=true;}else{r.correct=C.checkAnswer(q,r.value);r.resolved=r.correct;}
  } else if(action==='choose'){if(!r.resolved)r.value=el.dataset.value;}
  else if(action==='rotate'){if(!r.resolved)r.rotated=!r.rotated;}
  else if(action==='hint'){r.hints=Math.min(3,(r.hints||0)+1);}
  else if(action==='walkthrough'){if(q.memory)r.hidden=true;r.hints=3;r.revealed=true;r.resolved=true;}
  else if(action==='next'){if(!r.resolved)return;if(s.index<m.questions.length-1)s.index++;else s.finished=true;}
  else if(action==='mood'){s.mood=el.dataset.value;}
  else if(action==='again'){s.again=el.dataset.value==='true';}
  save();render(action==='next');
}
root.addEventListener('click',e=>{const el=e.target.closest('[data-action]');if(!el)return;e.preventDefault();act(el.dataset.action,el);});
root.addEventListener('submit',e=>{if(e.target.id==='answer-form'){e.preventDefault();act('check',e.target);}});
root.addEventListener('input',e=>{
  if(e.target.id==='glossary-search'){glossarySearch=e.target.value;document.getElementById('terms').innerHTML=termCards();return;}
  if(['answer','reflection'].includes(e.target.id)&&activeId){response(mission().questions[session().index]).value=e.target.value;save();}
});
root.addEventListener('change',async e=>{
  if(e.target.id==='glossary-category'){glossaryCategory=e.target.value;document.getElementById('terms').innerHTML=termCards();return;}
  if(e.target.id==='guided'){state.settings.guided=e.target.checked;save();}
  if(e.target.id==='import-file'&&e.target.files[0]){const file=e.target.files[0];if(file.size>1000000){notice('That file is too large for a progress backup.',true);return;} window.onNativeImport(await file.text());}
});
if(!missions.length){root.innerHTML='<main><h1>Lesson pack could not load.</h1><p>Please reinstall the complete app. Your saved progress has not been changed.</p></main>';return;}
function refreshDay() {
  if((view==='home'||view==='library') && state.day?.date !== today()) { daily();save();render(); }
}
window.addEventListener('focus',refreshDay);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshDay();});
window.MRSpatialMouse?.bind(root,()=>view==='practice'?practice?.interaction()||null:null,()=>practice?.changed());
daily();render();
})();
