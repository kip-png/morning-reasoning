/* Offline spatial lab. Coordinates are right-handed; cell coordinates are cube centers. */
(function(root){
'use strict';
function rotate(p,axis){if(!['x','y','z'].includes(axis))throw new Error('Invalid rotation axis');const [x,y,z]=p;return (axis==='x'?[x,-z,y]:axis==='y'?[z,y,-x]:[-y,x,z]).map(n=>n===0?0:n);}
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const wrap=(body,label,view='0 0 300 220')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" role="img" aria-label="${esc(label)}">${body}</svg>`;
function shape2D(kind){
 const paths={triangle:'<path d="M150 28L260 187H40Z"/>',rectangle:'<rect x="40" y="52" width="220" height="116"/>',pentagon:'<path d="M150 22L267 103L221 195H79L33 103Z"/>',circle:'<circle cx="150" cy="110" r="85"/>',ellipse:'<ellipse cx="150" cy="110" rx="115" ry="62"/>',strip:'<path d="M35 140Q150 35 265 140L255 167Q150 75 45 167Z"/>'};
 return wrap(`<g fill="#e1ac6233" stroke="#e1ac62" stroke-width="4" stroke-linejoin="round">${paths[kind]||paths.rectangle}</g>`,`Drawn ${kind}`);
}
const palette=['#e1ac62','#99cdb3','#9dbbe3'];
const cubeVertices=[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,.5,-.5],[-.5,.5,-.5],[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]];
const cubeFaces=[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]];
function solidMesh(kind){
 if(kind==='banana'){
  // A circular tube swept along a 110-degree arc, not an anatomical fruit model.
  const vertices=[],faces=[],rings=22,sides=20;
  for(let i=0;i<=rings;i++){const a=(-55+110*i/rings)*Math.PI/180;for(let j=0;j<sides;j++){const b=2*Math.PI*j/sides,r=2+.36*Math.cos(b);vertices.push([r*Math.sin(a),r*Math.cos(a)-2,.36*Math.sin(b)]);}}
  for(let i=0;i<rings;i++)for(let j=0;j<sides;j++)faces.push([i*sides+j,i*sides+(j+1)%sides,(i+1)*sides+(j+1)%sides,(i+1)*sides+j]);
  faces.push(Array.from({length:sides},(_,i)=>sides-1-i),Array.from({length:sides},(_,i)=>rings*sides+i));return {vertices,faces};
 }
 if(kind==='cone'){
  const vertices=[[0,0,1.5]],faces=[],n=32;
  for(let i=0;i<n;i++)vertices.push([Math.cos(i*2*Math.PI/n),Math.sin(i*2*Math.PI/n),-1.5]);
  for(let i=0;i<n;i++)faces.push([0,i+1,(i+1)%n+1]);faces.push(Array.from({length:n},(_,i)=>n-i));return {vertices,faces};
 }

 if(kind==='cube')return {vertices:cubeVertices.map(p=>p.map(n=>n*2)),faces:cubeFaces};
 const n=kind==='prism'?3:32,vertices=[];
 for(let layer=0;layer<2;layer++)for(let i=0;i<n;i++){const a=i*2*Math.PI/n;vertices.push([Math.cos(a),Math.sin(a),layer?1.5:-1.5]);}
 const faces=[Array.from({length:n},(_,i)=>n-1-i),Array.from({length:n},(_,i)=>n+i)];
 for(let i=0;i<n;i++)faces.push([i,(i+1)%n,(i+1)%n+n,i+n]);
 return {vertices,faces};
}
const project=p=>[.8660254*(p[0]-p[1]),.5*(p[0]+p[1])-p[2]];
function projectFaces(mesh,includeBack=false){
 return mesh.faces.map((face,i)=>{
  const vertices=face.map(j=>mesh.vertices[j]),a=vertices[1].map((n,j)=>n-vertices[0][j]),b=vertices[2].map((n,j)=>n-vertices[0][j]);
  const normal=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],facing=normal.reduce((s,n)=>s+n,0);
  return {points:vertices.map(project),depth:vertices.reduce((s,p)=>s+p[0]+p[1]+p[2],0)/vertices.length,color:mesh.colors?.[i]||palette[0],facing,light:.5+.5*Math.abs(normal[2])/Math.hypot(...normal)};
 }).filter(f=>includeBack||f.facing>1e-8).sort((a,b)=>a.depth-b.depth);
}
function meshSVG(mesh,label,options={}){
 const faces=projectFaces(mesh,options.wire),points=(options.frame||mesh.vertices).map(project),xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
 const lo=[Math.min(...xs)-.5,Math.min(...ys)-.4],hi=[Math.max(...xs)+.5,Math.max(...ys)+.4];
 const scale=Math.min(270/(hi[0]-lo[0]),175/(hi[1]-lo[1])),cx=(lo[0]+hi[0])/2,cy=(lo[1]+hi[1])/2;
 const pos=p=>[150+(p[0]-cx)*scale,101+(p[1]-cy)*scale].map(n=>n.toFixed(2)).join(',');
 let body=faces.map((f,i)=>`<polygon data-depth="${f.depth.toFixed(4)}" points="${f.points.map(pos).join(' ')}" fill="${options.wire?'none':f.color}" fill-opacity="${options.wire?0:f.light}" stroke="${options.wire?'#b5c3ce':'#263744'}" stroke-width="${options.wire?1:1.4}" stroke-linejoin="round"/>`).join('');
 if(options.origin){const [x,y]=pos(project([0,0,0])).split(',');body+=`<g data-world-origin="0,0,0"><circle cx="${x}" cy="${y}" r="4" fill="#101923" stroke="#f3e5cd" stroke-width="1.5"/><text x="${Number(x)+7}" y="${Number(y)+4}" fill="#fff4dd" stroke="#101923" stroke-width="3" paint-order="stroke" font-size="10">0</text></g>`;}
 if(mesh.labels)body+=mesh.labels.map(label=>{const [x,y]=pos(project(label.point)).split(',');return `<text data-piece-label="${esc(label.text)}" x="${x}" y="${y}" text-anchor="middle" fill="#fff4dd" stroke="#101923" stroke-width="4" paint-order="stroke" font-size="15" font-weight="700">${esc(label.text)}</text>`;}).join('');
 if(options.plane)body+=`<polygon points="${options.plane.map(project).map(pos).join(' ')}" fill="#e9a5a044" stroke="#f4a79a" stroke-width="2" stroke-dasharray="5 3"/>`;
 body+='<g font-family="sans-serif" font-size="10" fill="#c3ced6" stroke="#7c8f9f"><path d="M35 192l20 11M35 192l-20 11M35 192v-24" fill="none"/><g stroke="none"><text x="56" y="211">+X</text><text x="0" y="211">+Y</text><text x="27" y="164">+Z</text><text x="114" y="211">Fixed camera</text></g></g>';
 return wrap(body,label).replace('<svg ',`<svg data-projection-scale="${scale.toFixed(4)}" `);
}
const cellKey=cells=>cells.map(p=>p.join(',')).sort().join(';');
function cellMesh(groups){
 const vertices=[],faces=[],colors=[],occupied=new Set(groups.flatMap(g=>g.cells.map(p=>p.join(','))));
 const normals=[[0,0,-1],[0,0,1],[0,-1,0],[1,0,0],[0,1,0],[-1,0,0]];
 groups.forEach((g,index)=>g.cells.forEach(cell=>{const start=vertices.length;vertices.push(...cubeVertices.map(p=>p.map((v,a)=>v+cell[a])));cubeFaces.forEach((f,i)=>{if(!occupied.has(cell.map((n,a)=>n+normals[i][a]).join(','))){faces.push(f.map(j=>start+j));colors.push(palette[index%palette.length]);}});}));
 return {vertices,faces,colors,labels:groups.filter(g=>g.label).map(g=>({text:g.label,point:g.cells.reduce((best,c)=>c[2]>best[2]?c:best,g.cells[0]).map((n,a)=>a===2?n+.7:n)}))};
}
function sectionPolygon(mesh,axis,offset=0){
 const a=['x','y','z'].indexOf(axis);if(a<0||!Number.isFinite(offset))throw new Error('Invalid section plane');
 const points=new Map(),epsilon=1e-9;
 const add=p=>points.set(p.map(n=>Math.round(n*1e8)).join(','),p.map(n=>Math.abs(n)<epsilon?0:n));
 for(const face of mesh.faces)for(let i=0;i<face.length;i++){
  const p=mesh.vertices[face[i]],q=mesh.vertices[face[(i+1)%face.length]],d=p[a]-offset,e=q[a]-offset;
  if(Math.abs(d)<epsilon)add(p);
  if(d*e<0&&Math.abs(d)>epsilon&&Math.abs(e)>epsilon){const t=d/(d-e);add(p.map((n,j)=>n+t*(q[j]-n)));}
 }
 const values=[...points.values()];if(values.length<3)return values;
 const other=[0,1,2].filter(i=>i!==a),center=other.map(i=>values.reduce((sum,p)=>sum+p[i],0)/values.length);
 return values.sort((p,q)=>Math.atan2(p[other[1]]-center[1],p[other[0]]-center[0])-Math.atan2(q[other[1]]-center[1],q[other[0]]-center[0]));
}
function sectionKey(solid,cut){const keys={'cylinder:crosswise':'circle','cylinder:lengthwise':'rectangle','cone:lengthwise':'triangle','banana:crosswise':'circle'};const key=keys[`${solid}:${cut}`];if(!key)throw new Error('Cut not supported by this model');return key;}
function cutPlane(solid,cut){return solid==='banana'?[ [0,-.65,-.65],[0,.65,-.65],[0,.65,.65],[0,-.65,.65] ]:cut==='crosswise'?[[-1.35,-1.35,0],[1.35,-1.35,0],[1.35,1.35,0],[-1.35,1.35,0]]:[[-1.35,0,-1.7],[1.35,0,-1.7],[1.35,0,1.7],[-1.35,0,1.7]];}
function visualHTML(v){if(v.kind==='slice')return meshSVG(solidMesh(v.solid),`${v.solid} with a ${v.cut} cut plane`,{plane:cutPlane(v.solid,v.cut)});if(v.kind==='shape')return shape2D(v.shape);if(v.kind==='cells')return meshSVG(cellMesh([{cells:v.cells}]),'Asymmetric block object');return meshSVG(solidMesh(v.solid),`Three-dimensional ${v.solid}`);}

const orientations=[[[1,0,0],[0,1,0],[0,0,1]]];
for(let i=0;i<orientations.length;i++)for(const axis of ['x','y','z']){const next=orientations[i].map(p=>rotate(p,axis));if(!orientations.some(o=>JSON.stringify(o)===JSON.stringify(next)))orientations.push(next);}
function turnOrientation(id,axis){const next=orientations[id].map(p=>rotate(p,axis));return orientations.findIndex(o=>JSON.stringify(o)===JSON.stringify(next));}
function rotationPath(from,to){const queue=[[from,[]]],seen=new Set([from]);for(let i=0;i<queue.length;i++){const [id,path]=queue[i];if(id===to)return path;for(const a of ['x','y','z']){const next=turnOrientation(id,a);if(!seen.has(next)){seen.add(next);queue.push([next,[...path,a]]);}}}throw new Error('Invalid orientation');}
function transform(cells,pose){const basis=orientations[pose.rotation];return cells.map(p=>[0,1,2].map(a=>pose.position[a]+p.reduce((sum,n,i)=>sum+n*basis[i][a],0)));}
const clone=v=>JSON.parse(JSON.stringify(v));
function initialPieces(q){return q.pieces.map((_,i)=>({position:[i===0?-3:3,i===2?3:0,0],rotation:0}));}
function assemblyQuestion(level,v){
 const elbow=[[0,0,0],[1,0,0],[0,1,0]],bar=[[0,0,0],[1,0,0],[2,0,0]];
 const pieces=[{id:'A',cells:clone(v===1?bar:elbow)},{id:'B',cells:clone(v===2?bar:elbow)}];
 let z2=turnOrientation(turnOrientation(0,'z'),'z');
 const solution=[{position:[0,0,0],rotation:0},{position:v===0?[2,1,0]:v===1?[0,1,0]:[1,1,0],rotation:v===0?z2:0}];
 if(level===6){
  pieces[0].cells=clone(bar);pieces.push({id:'C',cells:[[0,0,0],[1,0,0]]});
  solution[1]={position:[0,1,1],rotation:turnOrientation(turnOrientation(0,'x'),'y')};
  solution.push({position:[1,0,1],rotation:0});
  if(v>0){const axis=v===1?'z':'x';for(let turn=0;turn<(v===1?2:1);turn++)solution.forEach(pose=>{pose.position=rotate(pose.position,axis);pose.rotation=turnOrientation(pose.rotation,axis);});}
 }
 const target=pieces.flatMap((piece,i)=>transform(piece.cells,solution[i]));
 return {id:`spatial-${level}-${v}`,level,type:'assembly',prompt:level===5?'Rebuild the target from these two separated pieces.':'Fit all three pieces into the 3D target. Leave no overlaps or gaps.',teach:'Select a labeled piece. Move one grid unit or turn 90° around an axis through its grid position. Axis directions stay fixed. Pieces stay rigid. The camera never turns.',hint:'Compare each elbow or long arm with the target. Match height first, then move along X and Y.',explanation:'The transformed blocks must occupy exactly the target cells. Any overlap, extra cell, or empty target cell means the pieces do not yet fit.',options:[],answer:'exact-target',pieces,solution,target,visual:{kind:'cells',cells:target}};
}
const VARIANT_COUNTS=Object.freeze({1:3,2:3,3:3,4:4,5:3,6:3});
function makeQuestion(level,serial){
 if(!Number.isInteger(level)||!VARIANT_COUNTS[level]||!Number.isSafeInteger(serial)||serial<0)throw new Error('Spatial level or serial is invalid');
 const q=buildQuestion(level,serial%VARIANT_COUNTS[level]);q.variantCount=VARIANT_COUNTS[level];return q;
}
function buildQuestion(level,serial){
 if(level===5||level===6)return assemblyQuestion(level,((serial%3)+3)%3);

 if(level===4){
  const v=((serial%4)+4)%4,solid=['cylinder','cylinder','cone','banana'][v],cut=v===0||v===3?'crosswise':'lengthwise',answer=sectionKey(solid,cut);
  return {id:`spatial-4-${v}`,level,type:'choice',prompt:`One ${cut} cut: what new face appears on each of the two pieces?`,teach:solid==='banana'?'This banana-like model is a bent tube with round ends. The dashed plane cuts across its middle, not along its curve.':`The dashed plane passes ${cut==='crosswise'?'across the middle, parallel to the ends':'along the center, from top to bottom'}. Picture only the new flat cut face.`,hint:cut==='crosswise'?'Look straight at the cut, not at the outside wall. A tilted drawing can make a circle look oval.':'A lengthwise cut through the center shows the full height and width at that plane.',explanation:solid==='banana'?'This ideal round tube has a circular section at its middle. Real fruit is irregular; this is a geometry model. One cut makes two pieces.':solid==='cone'?'The center cut includes the cone tip and a diameter of its base, forming a triangle. One cut makes two pieces.':cut==='crosswise'?'A plane across a cylinder, parallel to its ends, reveals a circle. The curved outside is not the cut face.':'A plane along the axis of a cylinder reveals a rectangle. It is not the circular end face.',options:['circle','rectangle','triangle','strip'].map(id=>({id,text:`${id==='strip'?'Curved strip':id} · two pieces`,visual:{kind:'shape',shape:id}})),answer,visual:{kind:'slice',solid,cut}};
 }

 if(level===3){
  const v=((serial%3)+3)%3,axis=['x','y','z'][v],cells=[[0,0,0],[1,0,0],[2,0,0],[0,1,0],[0,0,1]],options=[];
  for(let turn=0;turn<4;turn++){let c=cells;for(let j=0;j<turn;j++)c=c.map(p=>rotate(p,axis));options.push({id:`r${turn}`,text:`Option ${String.fromCharCode(65+turn)}`,visual:{kind:'cells',cells:c}});}
  // Permute the alternatives, retaining a single geometrically correct answer.
  return {id:`spatial-3-${v}`,level,type:'choice',axis,prompt:`Predict a +90° turn around ${axis.toUpperCase()}. Which object results?`,teach:`The camera stays fixed. +X points down-right, +Y down-left, +Z up. A positive turn follows the right-hand rule.`,hint:axis==='x'?'+Y turns toward +Z. +Z turns toward -Y.':axis==='y'?'+Z turns toward +X. +X turns toward -Z.':'+X turns toward +Y. +Y turns toward -X.',explanation:'A quarter-turn moves every block together. The long arm and the two short arms must all turn, not reflect or stay behind.',options:[options[(v+2)%4],options[v%4],options[(v+3)%4],options[(v+1)%4]].map((o,i)=>({...o,text:`Option ${String.fromCharCode(65+i)}`})),answer:'r1',visual:{kind:'cells',cells}};
 }

 if(level===2){const solids=['cube','cylinder','prism'],v=((serial%3)+3)%3,answer=solids[v];return {id:`spatial-2-${v}`,level,type:'choice',prompt:'Which solid is drawn?',teach:'A solid has depth. Look for flat faces, curved walls, and the shape of its ends.',hint:'A prism has matching end faces. A cylinder has circular ends.',explanation:answer==='cube'?'Six square faces form a cube. A flat square has no depth.':answer==='cylinder'?'Two circular ends and a curved wall form a cylinder. It is not a flat circle.':'Matching triangular ends joined by three rectangles form a triangular prism.',options:solids.map(id=>({id,text:id==='prism'?'Triangular prism':id})),answer,visual:{kind:'solid',solid:answer}};}

 const v=((serial%3)+3)%3,names=['triangle','rectangle','pentagon'],answer=names[v];
 return {id:`spatial-${level}-${v}`,level,type:'choice',prompt:'Which flat shape is drawn?',teach:'A flat shape has an outline, but no depth. Count its straight sides.',hint:'Trace the outline once. Do not count a corner twice.',explanation:`This is a ${answer}. A triangle has 3 sides, a rectangle has 4 square corners, and a pentagon has 5 sides.`,options:names.map(id=>({id,text:id})),answer,visual:{kind:'shape',shape:answer}};
}
function assemblyStatus(q,r){
 const poses=r.pieces||initialPieces(q);if(poses.length!==q.pieces.length)return {exact:false,overlaps:0,missing:q.target.length,extra:0};
 const cells=q.pieces.flatMap((piece,i)=>transform(piece.cells,poses[i])),keys=cells.map(p=>p.join(',')),unique=new Set(keys),target=new Set(q.target.map(p=>p.join(',')));
 const overlaps=keys.length-unique.size,missing=[...target].filter(k=>!unique.has(k)).length,extra=[...unique].filter(k=>!target.has(k)).length;
 return {exact:overlaps===0&&missing===0&&extra===0,overlaps,missing,extra};
}
function control(text,action,data='',disabled=false){return `<button type="button" class="secondary" data-action="spatial-${action}" ${data} ${disabled?'disabled':''}>${text}</button>`;}
function renderAssembly(q,r){
 const poses=r.pieces||initialPieces(q),selected=r.selectedPiece||0,status=assemblyStatus(q,r),active=poses[selected];
 const groups=q.pieces.map((piece,i)=>({cells:transform(piece.cells,poses[i]),label:piece.id}));
 const frame=cellMesh([{cells:q.target},...groups]).vertices.concat([[0,0,0]]);
 const controls=['x','y','z'].map((axis,a)=>`<div class="spatial-axis-controls" role="group" aria-label="${axis.toUpperCase()} axis">${control(`−${axis.toUpperCase()}`,'move',`data-axis="${axis}" data-step="-1"`,active.position[a]<=-6)}${control(`+${axis.toUpperCase()}`,'move',`data-axis="${axis}" data-step="1"`,active.position[a]>=6)}${control(`Turn ${axis.toUpperCase()} +90°`,'rotate',`data-axis="${axis}"`)}</div>`).join('');
 return `<section class="spatial-lab spatial-assembly" aria-label="3D reconstruction"><div class="spatial-workbench"><figure><figcaption>Target · fixed camera, matched scale</figcaption>${meshSVG(cellMesh([{cells:q.target}]),'Target block object',{wire:true,frame,origin:true})}<details><summary>Target grid coordinates</summary><p>${q.target.map(p=>`(${p.join(', ')})`).join(' · ')}</p></details></figure><figure><figcaption>Your pieces · matched scale, same origin</figcaption>${meshSVG(cellMesh(groups),`Working pieces ${q.pieces.map(p=>p.id).join(', ')}`,{frame,origin:true})}<p class="small-note">${q.pieces.map((p,i)=>`${p.id}: (${poses[i].position.join(', ')})`).join(' · ')}</p></figure></div><div class="spatial-piece-picker" role="group" aria-label="Choose a piece">${q.pieces.map((p,i)=>`<button type="button" class="secondary" data-action="spatial-select" data-value="${i}" aria-pressed="${selected===i}"><span class="spatial-swatch" aria-hidden="true" style="color:${palette[i]}">■</span> Piece ${p.id}</button>`).join('')}</div><p>Moving piece <strong>${q.pieces[selected].id}</strong>. +X down-right, +Y down-left, +Z up. Each move is one cube width.</p><div class="spatial-controls">${controls}</div><p class="spatial-fit-status" role="status">${status.overlaps} overlapping · ${status.missing} target cells empty · ${status.extra} outside target</p><p class="small-note">Choose Check answer when ready. Trying positions is practice, not an automatic reveal.</p>${control('Reset pieces','reset')} ${control('Show worked assembly (supported)','reveal')}${r.revealed?'<p>Worked assembly shown. This attempt is supported practice.</p>':''}</section>`;
}
function render(q,r){
 validateResponse(r,q);
 return `<p class="spatial-variant-note small-note">${q.variantCount} finite variants at this level. They repeat for practice.</p>`+renderQuestion(q,r);
}
function renderQuestion(q,r){
 if(q.type==='assembly')return renderAssembly(q,r);

 return `<section class="spatial-lab" aria-label="Spatial reasoning"><div class="spatial-stage">${visualHTML(q.visual)}${q.level===3?`<p>Predict first. Revealing the turn counts as supported practice.</p><button type="button" class="secondary" data-action="spatial-reveal">Reveal the turn</button>${r.revealed?`<h4>Revealed result</h4>${visualHTML(q.options.find(o=>o.id===q.answer).visual)}`:''}`:''}</div><div class="spatial-options" role="group" aria-label="Answer choices">${q.options.map(o=>`<button type="button" class="spatial-option secondary" data-action="spatial-choose" data-value="${esc(o.id)}" aria-pressed="${r.value===o.id}">${o.visual?visualHTML(o.visual):''}<span>${esc(o.text)}</span></button>`).join('')}</div></section>`;
}
function act(q,r,action,el){
 validateResponse(r,q);
 const data=el?.dataset||{};
 if(action==='spatial-reveal'){r.assisted=true;r.revealed=true;if(q.type==='assembly')r.pieces=clone(q.solution);return true;}
 if(action==='spatial-choose'){if(q.options.some(o=>o.id===data.value))r.value=data.value;return true;}
 if(q.type!=='assembly'||!['spatial-select','spatial-move','spatial-rotate','spatial-reset'].includes(action))return false;
 if(action==='spatial-reset'){r.pieces=initialPieces(q);r.selectedPiece=0;r.revealed=false;return true;}
 r.pieces ||= initialPieces(q);
 if(action==='spatial-select'){const i=Number(data.value);if(Number.isInteger(i)&&i>=0&&i<q.pieces.length)r.selectedPiece=i;return true;}
 const selected=r.selectedPiece||0,pose=r.pieces[selected],axis=['x','y','z'].indexOf(data.axis);
 if(axis<0)return true;
 if(action==='spatial-rotate')pose.rotation=turnOrientation(pose.rotation,data.axis);
 if(action==='spatial-move'&&['-1','1'].includes(data.step)){const next=pose.position[axis]+Number(data.step);if(next>=-6&&next<=6)pose.position[axis]=next;}
 return true;
}
function validateResponse(r,q){
 if(!r||typeof r!=='object'||Array.isArray(r))throw new Error('Spatial response must be an object');
 const integer=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi;
 if(r.value!==undefined&&(typeof r.value!=='string'||r.value.length>64))throw new Error('Invalid spatial choice');
 if(r.revealed!==undefined&&typeof r.revealed!=='boolean')throw new Error('Invalid spatial reveal flag');
 if(r.selectedPiece!==undefined&&!integer(r.selectedPiece,0,2))throw new Error('Invalid spatial piece selection');
 if(r.pieces!==undefined){
  if(!Array.isArray(r.pieces)||r.pieces.length<1||r.pieces.length>3)throw new Error('Invalid spatial pieces');
  for(const pose of r.pieces)if(!pose||typeof pose!=='object'||!Array.isArray(pose.position)||pose.position.length!==3||!pose.position.every(n=>integer(n,-6,6))||!integer(pose.rotation,0,23))throw new Error('Invalid spatial pose');
 }
 if(q?.type==='assembly'){
  if(r.selectedPiece!==undefined&&r.selectedPiece>=q.pieces.length)throw new Error('Invalid spatial piece selection');
  if(r.pieces&&r.pieces.length!==q.pieces.length)throw new Error('Invalid spatial piece count');
 }
 return true;
}
function check(q,r){try{validateResponse(r,q);return q.type==='assembly'?assemblyStatus(q,r).exact:r.value===q.answer;}catch(_){return false;}}
const api={makeQuestion,render,act,check,validateResponse,VARIANT_COUNTS,geometry:{rotate,solidMesh,projectFaces,cellKey,cellMesh,sectionKey,sectionPolygon,orientations,transform,rotationPath,turnOrientation,assemblyStatus}};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
if(root)root.MRSpatial=api;
})(typeof window!=='undefined'?window:null);
