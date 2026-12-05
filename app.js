'use strict';
const $=id=>document.getElementById(id), NS='http://www.w3.org/2000/svg', uid=()=>crypto.randomUUID();
function svg(tag,props,parent){const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(props))e.setAttribute(k,v);parent.append(e);return e}
function btn(label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;return b}
const freshNote=name=>({id:uid(),name,paper:'grid',items:[],view:{x:0,y:0,z:1}});
const first=freshNote('Waves & wavelength');
function sampleText(x,y,text,size,color,style){return {type:'text',x,y,text,size,color,style}}
first.items=[sampleText(-215,-145,'PHYSICS 30   /   UNIT C',12,'#54806a','label'),sampleText(-215,-96,'Waves & wavelength',42,'#243f33','serif'),sampleText(-215,-56,'The distance from one crest to the next.',18,'#4d675b','serif'),
{type:'line',x:-213,y:14,w:416,h:0,color:'#adc2af',width:1},
{type:'stroke',x:0,y:0,points:Array.from({length:181},(_,i)=>[-213+i*2.3,14-42*Math.sin(i*Math.PI/45),.5]),width:2.8,color:'#377761'},
{type:'line',x:-161,y:81,w:207,h:0,color:'#a17639',width:1.8},
sampleText(-92,103,'λ  wavelength',15,'#8a682f','serif'),sampleText(-215,162,'v = f × λ',26,'#294c3b','serif')];
for(const it of first.items)it.id=uid();
let state={version:1,sections:[{id:uid(),name:'Physics',notes:[first]}],current:first.id};
let note=first,db,ready=false,saveTimer,tool='pen',ink='#244d3c',width=2.6,history=[],future=[],selected=new Set(),imageUrl='',corner=0,playerSize=340;
const surface=$('surface'),world=$('world'),board=$('board');
function section(){return state.sections.find(s=>s.notes.some(n=>n.id===state.current))}
function status(s){$('status').textContent=s}
function save(){if(!ready)return;status('○ Saving…');clearTimeout(saveTimer);saveTimer=setTimeout(flush,500)}
let sequence=0;
function flush(){if(!db||!ready)return;clearTimeout(saveTimer);const seq=++sequence;try{const tx=db.transaction('data','readwrite');tx.objectStore('data').put(state,'notebook');tx.oncomplete=()=>{if(seq===sequence)status('● Saved on device')};tx.onerror=()=>status('Save failed · export a backup')}catch{status('Save failed · export a backup')}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});window.addEventListener('pagehide',flush);
function remember(){history.push(note.items.map(item=>({...item})));if(history.length>25)history.shift();future=[];selectionClear()}
function selectionClear(){selected.clear()}
function undo(redo=false){const a=redo?future:history,b=redo?history:future;if(!a.length)return;b.push(note.items);note.items=a.pop();selectionClear();render();save()}
function render(){world.replaceChildren();for(const it of note.items)drawItem(it);camera();$('undo').disabled=!history.length;$('redo').disabled=!future.length;$('selection').hidden=!selected.size;$('editText').hidden=selected.size!==1||!note.items.some(it=>selected.has(it.id)&&['text','graph','file'].includes(it.type));const item=note.items.find(it=>selected.has(it.id));$('editText').textContent=item?.type==='file'?'Download file':item?.type==='graph'?'Edit graph':'Edit text'}
$('editText').onclick=()=>{const it=note.items.find(it=>selected.has(it.id));if(!it)return;if(it.type==='graph')return graphDialog(it);if(it.type==='file')return openFile(it);let field;sheet('Edit text',f=>{field=document.createElement('textarea');field.value=it.text;f.append(field)},()=>{if(!field.value.trim())throw Error('Enter text.');remember();it.text=field.value;render();save()})};
$('removeItems').onclick=()=>{const ids=new Set(selected);remember();note.items=note.items.filter(it=>!ids.has(it.id));render();save()};
function drawItem(it){
 const g=svg('g',{'data-id':it.id,transform:'translate('+it.x+' '+it.y+')'},world),c=it.color||ink;
 if(it.smooth&&it.type==='stroke'){renderInk(g,it)}else if(it.type==='stroke'){const p=it.points;if(p.length===1)svg('circle',{cx:p[0][0],cy:p[0][1],r:it.width/2,fill:c},g);else{
 if(it.pressure){const left=[],right=[];for(let i=0;i<p.length;i++){const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],r=it.width*(.18+.74*p[i][2])/(Math.hypot(dx,dy)||1);left.push([p[i][0]-dy*r,p[i][1]+dx*r]);right.push([p[i][0]+dy*r,p[i][1]-dx*r])}svg('polygon',{points:left.concat(right.reverse()).map(a=>a.join(',')).join(' '),fill:c},g)}else{
 let d='';for(let i=0;i<p.length;i++)d+=(i?'L':'M')+p[i][0]+','+p[i][1]+' ';
 svg('path',{d,fill:'none',stroke:c,'stroke-width':it.width,'stroke-linecap':'round','stroke-linejoin':'round'},g)}
 }if(it.marker)g.setAttribute('opacity','.38')}
 if(it.type==='graph')drawGraph(g,it);if(it.type==='file')drawFile(g,it);
 if(it.type==='text'){const t=svg('text',{fill:c,'font-size':it.size||22,'font-family':it.style==='serif'?'Georgia,serif':'system-ui,sans-serif','letter-spacing':it.style==='label'?2:0},g);it.text.split('\n').forEach((line,i)=>{svg('tspan',{x:0,dy:i?'1.3em':0},t).textContent=line})}
 if(it.type==='image')svg('image',{href:it.src,width:it.w,height:it.h},g);
 if(it.type==='line')svg('line',{x1:0,y1:0,x2:it.w,y2:it.h,stroke:c,'stroke-width':it.width||3},g);
 if(it.type==='box')svg('rect',{width:it.w,height:it.h,rx:8,fill:'#e1eddc',stroke:c,'stroke-width':2},g);
 if(it.type==='ellipse')svg('ellipse',{cx:it.w/2,cy:it.h/2,rx:it.w/2,ry:it.h/2,fill:'#e1eddc',stroke:c,'stroke-width':2},g);
 if(selected.has(it.id)){const b=g.getBBox();svg('rect',{x:b.x-4,y:b.y-4,width:b.width+8,height:b.height+8,fill:'none',stroke:'#1a8e74','stroke-dasharray':'4 3','vector-effect':'non-scaling-stroke'},g)}
 return g;
}
let cameraFrame=0;function camera(){if(!cameraFrame)cameraFrame=requestAnimationFrame(()=>{cameraFrame=0;paintCamera()})}
function paintCamera(){const {x,y,z}=note.view,w=board.clientWidth,h=board.clientHeight;
 world.setAttribute('transform','translate('+w/2+' '+h/2+') scale('+z+') translate('+(-x)+' '+(-y)+')');
 let step=26*z;while(step<12)step*=4;while(step>80)step/=4;
 const p=$('pattern');for(const [k,v] of Object.entries({width:step,height:step,x:(w/2-x*z)%step,y:(h/2-y*z)%step}))p.setAttribute(k,v);
 $('gridpath').setAttribute('d',note.paper==='blank'?'':note.paper==='ruled'?'M0 0H'+step:'M0 '+step+'V0H'+step);
 $('zoomSlider').value=Math.log2(z);$('scale').textContent=(z<.01?(z*100).toPrecision(2):Math.round(z*100))+'%'}
function local(e){const r=surface.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
function point(p){const v=note.view;return [v.x+(p[0]-board.clientWidth/2)/v.z,v.y+(p[1]-board.clientHeight/2)/v.z]}
function zoom(f,p=[board.clientWidth/2,board.clientHeight/2]){const old=point(p),v=note.view;v.z=Math.min(128,Math.max(1/65536,v.z*f));const now=point(p);v.x+=old[0]-now[0];v.y+=old[1]-now[1];camera();save()}
function fit(){if(!note.items.length){note.view={x:0,y:0,z:1}}else{const b=world.getBBox();note.view={x:b.x+b.width/2,y:b.y+b.height/2,z:Math.max(1/65536,Math.min(1.4,(board.clientWidth-44)/(b.width||1),(board.clientHeight-155)/(b.height||1)))}}camera();save()}
function nav(){const s=section();$('crumb').textContent=s.name;$('title').textContent=note.name;$('sections').replaceChildren();$('notes').replaceChildren();
 for(const sec of state.sections){const b=btn('▤   '+sec.name,()=>switchNote(sec.notes[0]));if(sec===s)b.classList.add('active');$('sections').append(b)}
 for(const n of s.notes){const b=btn('▧   '+n.name,()=>switchNote(n));if(n===note)b.classList.add('active');$('notes').append(b)}}
function switchNote(n){finishGesture();note=n;state.current=n.id;history=[];future=[];selectionClear();nav();render();save();if(innerWidth<=760)document.body.classList.add('closed')}
let action;function sheet(title,setup,onSubmit){const f=$('fields');f.replaceChildren();$('heading').textContent=title;$('error').textContent='';$('submit').hidden=!onSubmit;action=onSubmit;setup(f);if(!$('sheet').open)$('sheet').showModal()}
function input(f,value='',placeholder=''){const t=document.createElement('input');t.value=value;t.placeholder=placeholder;t.setAttribute('aria-label',placeholder||'Value');f.append(t);return t}
function ask(title,initial,callback){let t;sheet(title,f=>{t=input(f,initial,title);t.select()},()=>{if(!t.value.trim())throw Error('Enter a name.');callback(t.value.trim())})}
$('form').onsubmit=e=>{e.preventDefault();try{action?.();$('sheet').close()}catch(err){$('error').textContent=err.message}};
$('dismiss').onclick=()=>$('sheet').close();$('side').onclick=()=>document.body.classList.toggle('closed');
$('addNote').onclick=()=>ask('New note','',name=>{const n=freshNote(name);section().notes.push(n);switchNote(n)});
$('addSection').onclick=()=>ask('New notebook','',name=>{const n=freshNote('Untitled note');state.sections.push({id:uid(),name,notes:[n]});switchNote(n)});
$('title').onclick=()=>ask('Rename note',note.name,name=>{note.name=name;nav();save()});
function choices(title,rows){sheet(title,f=>rows.forEach(([label,fn])=>f.append(btn(label,()=>{$('sheet').close();fn()}))))}
$('paper').onclick=()=>choices('Paper', ['grid','ruled','blank'].map(k=>[(k===note.paper?'✓  ':'')+k[0].toUpperCase()+k.slice(1),()=>{note.paper=k;camera();save()}]));
$('undo').onclick=()=>undo();$('redo').onclick=()=>undo(true);$('zoomSlider').oninput=e=>zoom(2**Number(e.target.value)/note.view.z);$('scale').onclick=fit;
function add(it){remember();it.id=uid();note.items.push(it);setTool('select');selected.add(it.id);render();save()}
function insertText(math=false){let t,o;sheet(math?'Math expression':'Text note',f=>{t=math?input(f,'','Try (3 + 5) × 2 ='):document.createElement('textarea');if(!math){t.placeholder='Write your note';f.append(t)}else{o=document.createElement('output');f.append(o);t.oninput=()=>{try{o.textContent='= '+calculate(t.value)}catch{o.textContent=''}}}},()=>{if(!t.value.trim())throw Error('Write something first.');add({type:'text',x:note.view.x,y:note.view.y,text:math?t.value.trim().replace(/=\s*$/,'')+' = '+calculate(t.value):t.value,size:22/note.view.z,color:ink})})}
function shape(k){add({type:k,x:note.view.x-50/note.view.z,y:note.view.y-25/note.view.z,w:110/note.view.z,h:(k==='line'?0:64)/note.view.z,color:ink})}
$('insert').onclick=()=>choices('Insert into note',[['Files (PDF, workbook or attachment)',()=>pick('*/*',insertFile)],['Graph functions',()=>graphDialog()],['Text note',()=>insertText()],['Math expression',()=>insertText(true)],['Image or diagram',()=>pick('image/*',importImage)],['Rectangle',()=>shape('box')],['Ellipse',()=>shape('ellipse')],['Straight line',()=>shape('line')]]);
function pick(accept,fn){const f=$('file');f.accept=accept;f.value='';f.onchange=async()=>{if(f.files[0])try{await fn(f.files[0])}catch(e){alert(e.message)}};f.click()}
async function importImage(file){const img=new Image(),url=URL.createObjectURL(file);try{img.src=url;await img.decode();const ratio=Math.min(1,1600/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.width*ratio));c.height=Math.max(1,Math.round(img.height*ratio));c.getContext('2d').drawImage(img,0,0,c.width,c.height);const w=Math.min(320,c.width)/note.view.z;add({type:'image',src:c.toDataURL('image/png'),x:note.view.x-w/2,y:note.view.y,w,h:w*c.height/c.width})}finally{URL.revokeObjectURL(url)}}

