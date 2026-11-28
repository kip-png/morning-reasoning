/* Delegated pointer interaction. Capture lives on the stable host, never an SVG. */
(function(window){
'use strict';
const copy=v=>JSON.parse(JSON.stringify(v));
function bind(root,getInteraction,changed){
 const S=window.MRSpatial;let gesture=null,range=null,rangePointer=null,suppressedRange=null;
 const rangeSelector='input[data-spatial-slider]';
 function rangePreview(q,response){
  const lab=root.querySelector('.spatial-lab');if(!lab)return;
  const t=document.createElement('template');t.innerHTML=S.render(q,response);const next=t.content;
  for(const selector of ['.spatial-stage > svg:first-child','.spatial-workbench svg','.spatial-fit-status']){
   const old=lab.querySelectorAll(selector),fresh=next.querySelectorAll(selector);old.forEach((el,i)=>{if(fresh[i])el.replaceWith(fresh[i]);});
  }
  for(const input of lab.querySelectorAll(rangeSelector)){
   const kind=input.dataset.spatialSlider,axis=input.dataset.axis,fresh=next.querySelector(`input[data-spatial-slider="${kind}"][data-axis="${axis}"]`);
   if(fresh){input.value=fresh.value;lab.querySelector(`[data-spatial-degrees="${kind}-${axis}"]`).textContent=next.querySelector(`[data-spatial-degrees="${kind}-${axis}"]`).textContent;}
  }
 }
 function rangeFinish(commit){
  const g=range;if(!g)return;range=null;
  if(!commit&&rangePointer===g.input)suppressedRange=g.input;
  if(!same(g)||!g.input.isConnected){const i=getInteraction();if(i&&i.response===g.response&&i.q.id===g.q.id)rangePreview(i.q,i.response);return;}
  if(commit&&g.moved){
   Object.assign(g.response,g.draft);changed();
   const input=root.querySelector(`input[data-spatial-slider="${g.kind}"][data-axis="${g.axis}"]`);input?.focus({preventScroll:true});
  }else rangePreview(g.q,g.response);
 }
 function rangeStart(input){
  const i=current();if(!i||input.matches(':disabled')||!root.contains(input))return false;
  if(range?.input===input)return true;
  rangeFinish(false);finish(false);
  range={input,kind:input.dataset.spatialSlider,axis:input.dataset.axis,q:i.q,response:i.response,original:JSON.stringify(i.response),draft:copy(i.response),moved:false};return true;
 }
 function rangeInput(e){
  const input=e.target;if(!input.matches?.(rangeSelector))return;
  if(input===suppressedRange){const i=getInteraction();if(i)rangePreview(i.q,i.response);return;}
  if(!rangeStart(input)){const i=getInteraction();if(i&&i.track==='spatial')rangePreview(i.q,i.response);return;}
  if(!same(range)){rangeFinish(false);return;}
  const value=input.value,g=range;
  if(!S.act(g.q,g.draft,`spatial-${g.kind}-slider`,{dataset:{axis:g.axis,value}})){rangeFinish(false);return;}
  g.moved=true;rangePreview(g.q,g.draft);
 }
 function rangeChange(e){if(e.target===range?.input&&!rangePointer)rangeFinish(true);}
 function rangeBlur(e){if(e.target===range?.input)rangeFinish(false);}
 const current=()=>{const i=getInteraction();return i&&i.track==='spatial'&&!i.checked?i:null;};
 const same=g=>{const i=current();return i&&i.response===g.response&&i.q.id===g.q.id&&JSON.stringify(i.response)===g.original;};
 function preview(q,response){
  const lab=root.querySelector('.spatial-lab');if(!lab)return;
  const t=document.createElement('template'),hostNamespace=!!lab.querySelector('[data-action^="practice-spatial-"]');
  const html=S.render(q,response);t.innerHTML=hostNamespace?html.replace(/data-action="spatial-/g,'data-action="practice-spatial-'):html;
  lab.replaceWith(t.content.querySelector('.spatial-lab'));
 }
 function finish(commit){
  const g=gesture;if(!g)return;gesture=null;
  if(root.hasPointerCapture?.(g.id))root.releasePointerCapture(g.id);
  if(!same(g)){const i=getInteraction();if(i&&i.response===g.response&&i.q.id===g.q.id)preview(i.q,i.response);return;}
  if(commit&&g.moved){Object.assign(g.response,g.draft);changed();}
  else preview(g.q,g.response);
 }
 function down(e){
  if(e.button!==0)return;
  if(e.target.matches?.(rangeSelector)){suppressedRange=null;rangePointer=e.target;rangeStart(e.target);return;}
  rangeFinish(false);
  if(gesture)finish(false);
  const i=current(),svg=e.target.closest?.('svg');
  if(!i||i.q.level<2||!svg||!root.contains(svg)||svg.closest('.spatial-options')||i.q.level===3&&!i.response.mouse?.explore)return;
  const allowed=svg.closest('.spatial-workbench')||svg===root.querySelector('.spatial-stage svg');if(!allowed)return;
  const rect=svg.getBoundingClientRect();
  gesture={id:e.pointerId,q:i.q,response:i.response,original:JSON.stringify(i.response),draft:copy(i.response),start:copy(i.response),x:e.clientX,y:e.clientY,width:rect.width,height:rect.height,scale:Number(svg.dataset.projectionScale),mode:i.q.type==='assembly'&&svg.closest('figure')===root.querySelector('.spatial-workbench figure:nth-child(2)')?(i.response.mouse?.mode||'orbit'):'orbit',shift:e.shiftKey,alt:e.altKey,moved:false};
  root.setPointerCapture(e.pointerId);e.preventDefault();
 }
 function move(e){
  const g=gesture;if(!g||g.id!==e.pointerId)return;
  if(!same(g)){finish(false);return;}
  const dx=e.clientX-g.x,dy=e.clientY-g.y;if(!g.moved&&Math.hypot(dx,dy)<3)return;
  const previous=g.draft;g.moved=true;g.draft=copy(g.start);
  const mode=g.mode;
  if(mode==='orbit')S.act(g.q,g.draft,'spatial-view',{dataset:{quaternion:JSON.stringify(g.alt?S.geometry.rollQuaternion(previous.mouse,e.clientX-(g.lastX??g.x)):S.geometry.orbitQuaternion(previous.mouse,e.clientX-(g.lastX??g.x),e.clientY-(g.lastY??g.y)))}});
  else {
   S.act(g.q,g.draft,'spatial-select',{dataset:{value:String(g.start.selectedPiece||0)}});
   if(mode==='turn'){
    const turns=Math.round(dx/40),count=((turns%4)+4)%4;
    for(let n=0;n<count;n++)S.act(g.q,g.draft,'spatial-rotate',{dataset:{axis:g.start.mouse?.axis||'z'}});
   }else{
    const scale=g.scale*Math.min(g.width/300,g.height/220),u=dx/scale,v=dy/scale;
    const axis=g.shift?'z':mode;
    let delta;
    if(['x','y','z'].includes(axis)){
     const a='xyz'.indexOf(axis);delta=[0,0,0];delta[a]=Math.round(S.geometry.axisDelta(g.start.mouse,a,u,v));
    }else delta=S.geometry.screenDelta(g.start.mouse,u,v).map(Math.round);
    delta.forEach((n,a)=>{for(let t=0;t<Math.min(12,Math.abs(n));t++)S.act(g.q,g.draft,'spatial-move',{dataset:{axis:'xyz'[a],step:String(Math.sign(n))}});});
   }
  }
  g.lastX=e.clientX;g.lastY=e.clientY;
  preview(g.q,g.draft);e.preventDefault();
 }
 function up(e){if(range)rangeFinish(true);if(gesture?.id===e.pointerId)finish(true);}
 function cancel(e){rangeFinish(false);if(!e||gesture?.id===e.pointerId)finish(false);}
 function key(e){if(e.key==='Escape')cancel();}
 root.addEventListener('pointerdown',down);root.addEventListener('pointermove',move);root.addEventListener('pointerup',up);root.addEventListener('pointercancel',cancel);root.addEventListener('lostpointercapture',cancel);
 function blur(){rangeFinish(false);finish(false);}
 function click(e){if(!e.target.matches?.(rangeSelector))rangeFinish(false);finish(false);}
 function outside(e){if(!root.contains(e.target)){rangeFinish(false);finish(false);}}
 window.addEventListener('blur',blur);document.addEventListener('keydown',key);root.addEventListener('click',click,true);document.addEventListener('pointerdown',outside,true);
 function rangeRelease(){rangePointer=null;suppressedRange=null;}
 document.addEventListener('pointerup',rangeRelease);
 root.addEventListener('input',rangeInput);root.addEventListener('change',rangeChange);root.addEventListener('focusout',rangeBlur);
 return ()=>{rangeFinish(false);document.removeEventListener('pointerup',rangeRelease);root.removeEventListener('input',rangeInput);root.removeEventListener('change',rangeChange);root.removeEventListener('focusout',rangeBlur);finish(false);root.removeEventListener('pointerdown',down);root.removeEventListener('pointermove',move);root.removeEventListener('pointerup',up);root.removeEventListener('pointercancel',cancel);root.removeEventListener('lostpointercapture',cancel);window.removeEventListener('blur',blur);document.removeEventListener('keydown',key);root.removeEventListener('click',click,true);document.removeEventListener('pointerdown',outside,true);};
}
window.MRSpatialMouse={bind};
})(window);
