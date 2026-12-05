const glyphs={pen:'M4 20l4-1 12-12-3-3L5 16z M14 7l3 3',pencil:'M4 20l2-6L17 3l4 4L10 18z M6 14l4 4 M15 5l4 4',marker:'M5 14l8-11 7 5-8 11z M6 15l-3 5 6-2',eraser:'M3 14l10-11 8 7-9 10H9z M8 9l8 7',select:'M4 4l6 16 3-7 7-3z',hand:'M7 12V7a1.5 1.5 0 013 0v5-8a1.5 1.5 0 013 0v8-7a1.5 1.5 0 013 0v7-5a1.5 1.5 0 013 0v9q0 6-6 6-4 0-7-5l-3-4q-1-4 2-2z'};
function icon(b,key){b.textContent='';const s=svg('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':1.65,'stroke-linecap':'round','stroke-linejoin':'round'},b);svg('path',{d:glyphs[key]},s)}
function setTool(k){tool=k;selectionClear();for(const b of $('tools').querySelectorAll('[data-tool]')){const active=b.dataset.tool===k;b.classList.toggle('picked',active);b.setAttribute('aria-pressed',active)}render()}
for(const k of Object.keys(glyphs)){const b=btn('',()=>setTool(k));b.title=k==='select'?'Select and move':k[0].toUpperCase()+k.slice(1);b.setAttribute('aria-label',b.title);b.dataset.tool=k;icon(b,k);$('tools').append(b)}
const styleButton=btn('',()=>{let color,weight;sheet('Ink settings',f=>{const label=document.createElement('label');label.textContent='Ink colour';f.append(label);color=input(label);color.type='color';color.value=ink;const l=document.createElement('label');l.textContent='Stroke width';f.append(l);weight=input(l);weight.type='range';weight.min=.7;weight.max=12;weight.step=.1;weight.value=width},()=>{ink=color.value;width=Number(weight.value);swatch.style.background=ink})});styleButton.title='Ink colour and width';const swatch=document.createElement('span');swatch.className='swatch';swatch.style.background=ink;styleButton.append(swatch);$('tools').append(styleButton);
const touches=new Map();let gesture=null,pinch=null;
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
function hit(e){return document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-id]')?.dataset.id}
function erase(e){const id=hit(e);if(id){note.items=note.items.filter(it=>it.id!==id);render()}}
function finishGesture(){if(gesture?.frame)cancelAnimationFrame(gesture.frame);gesture?.rect?.remove();if(gesture){render();save()}gesture=null}
surface.onpointerdown=e=>{
 if(e.button!==0&&e.button!==1)return;
 if(e.pointerType==='touch'&&gesture?.pen)return;
 surface.setPointerCapture(e.pointerId);const p=local(e),q=point(p);
 if(e.pointerType==='touch'){touches.set(e.pointerId,p);if(touches.size>=2){if(gesture?.kind==='pan')finishGesture();const [a,b]=[...touches.values()];pinch={mid:mid(a,b),dist:dist(a,b)};return}}
 if(gesture){if(e.pointerType==='pen'&&gesture.kind==='pan'){touches.clear();pinch=null;finishGesture()}else return}
 const touch=e.pointerType==='touch',base={id:e.pointerId,pen:e.pointerType==='pen',p,q};
 if(tool==='hand'||e.button===1||(touch&&tool!=='select'&&tool!=='eraser')){gesture={...base,kind:'pan'};return}
 if(tool==='eraser'){remember();gesture={...base,kind:'erase'};erase(e);return}
 if(tool==='select'){const id=hit(e);if(id){const ids=selected.has(id)?[...selected]:[id];remember();selected=new Set(ids);gesture={...base,kind:'move'};render()}else{selectionClear();render();gesture={...base,kind:'box',rect:svg('rect',{x:q[0],y:q[1],fill:'#65b59c22',stroke:'#40896e','vector-effect':'non-scaling-stroke'},world)}}return}
 remember();const scale=note.view.z,pressure=e.pointerType==='pen'?(e.pressure||.5):.5;
 const it={id:uid(),type:'stroke',x:q[0],y:q[1],points:[[0,0,pressure]],width:width*(tool==='marker'?5:tool==='pencil'?.58:1)/scale,color:ink,marker:tool==='marker',pressure:e.pointerType==='pen'&&tool!=='marker'};
 note.items.push(it);gesture={...base,kind:'ink',it,el:drawItem(it)};
};
surface.onpointermove=e=>{
 const p=local(e);if(touches.has(e.pointerId))touches.set(e.pointerId,p);
 if(pinch&&touches.size>=2){const [a,b]=[...touches.values()],m=mid(a,b),d=dist(a,b),v=note.view;v.x-=(m[0]-pinch.mid[0])/v.z;v.y-=(m[1]-pinch.mid[1])/v.z;zoom(d/Math.max(1,pinch.dist),m);pinch={mid:m,dist:d};return}
 const g=gesture;if(!g||g.id!==e.pointerId)return;const q=point(p),v=note.view;
 if(g.kind==='pan'){v.x-=(p[0]-g.p[0])/v.z;v.y-=(p[1]-g.p[1])/v.z;camera()}
 if(g.kind==='ink'){const events=e.getCoalescedEvents?.()||[];for(const ev of events.length?events:[e]){const a=point(local(ev));g.it.points.push([a[0]-g.it.x,a[1]-g.it.y,ev.pressure||.5])}
 if(!g.frame)g.frame=requestAnimationFrame(()=>{g.frame=0;g.el.remove();g.el=drawItem(g.it)})}
 if(g.kind==='erase')erase(e);
 if(g.kind==='move'){for(const it of note.items)if(selected.has(it.id)){it.x+=q[0]-g.q[0];it.y+=q[1]-g.q[1]}g.q=q;render()}
 if(g.kind==='box'){for(const [k,v] of Object.entries({x:Math.min(g.q[0],q[0]),y:Math.min(g.q[1],q[1]),width:Math.abs(q[0]-g.q[0]),height:Math.abs(q[1]-g.q[1])}))g.rect.setAttribute(k,v)}
 g.p=p;
};
function end(e){touches.delete(e.pointerId);if(touches.size<2)pinch=null;if(gesture?.id!==e.pointerId)return;
 if(gesture.kind==='box'){const r=gesture.rect.getBBox();for(const g of world.querySelectorAll('[data-id]')){const b=g.getBBox(),it=note.items.find(it=>it.id===g.dataset.id);if(it.x+b.x>=r.x&&it.y+b.y>=r.y&&it.x+b.x+b.width<=r.x+r.width&&it.y+b.y+b.height<=r.y+r.height)selected.add(it.id)}}
 finishGesture()}
surface.onpointerup=end;surface.onpointercancel=end;
surface.addEventListener('wheel',e=>{e.preventDefault();if(e.ctrlKey||e.metaKey)zoom(Math.exp(-e.deltaY*.012),local(e));else{note.view.x+=e.deltaX/note.view.z;note.view.y+=e.deltaY/note.view.z;camera();save()}},{passive:false});
document.addEventListener('keydown',e=>{if($('sheet').open||e.target.matches('input,textarea,select'))return;if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();undo(e.shiftKey)}if((e.key==='Delete'||e.key==='Backspace')&&selected.size){e.preventDefault();const ids=new Set(selected);remember();note.items=note.items.filter(it=>!ids.has(it.id));render();save()}});
new ResizeObserver(camera).observe(board);
function youtube(raw){let u;try{u=new URL(raw)}catch{throw Error('Paste a full YouTube URL.')}const host=u.hostname.replace(/^(www\.|m\.)/,'');let id;if(host==='youtu.be')id=u.pathname.slice(1);if(host==='youtube.com'){id=u.pathname==='/watch'?u.searchParams.get('v'):u.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/)?.[1]}if(!/^[\w-]{11}$/.test(id||''))throw Error('Use a YouTube video link.');return id}
function pin(){const p=$('player');p.style.width=playerSize+'px';p.style.top=corner<2?'10px':'auto';p.style.bottom=corner>=2?'82px':'auto';p.style.left=corner%2?'10px':'auto';p.style.right=corner%2?'auto':'10px'}
function play(id){const p=$('player');p.replaceChildren();p.hidden=false;const frame=document.createElement('iframe');frame.src='https://www.youtube-nocookie.com/embed/'+id+'?playsinline=1';frame.title='YouTube lesson';frame.allow='encrypted-media; picture-in-picture; fullscreen';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';p.append(frame);const row=document.createElement('div');row.className='controls';p.append(row);const a=document.createElement('a');a.href='https://www.youtube.com/watch?v='+id;a.target='_blank';a.rel='noopener';a.textContent='YouTube ↗';row.append(a);const slider=input(row);slider.type='range';slider.min=220;slider.max=620;slider.value=playerSize;slider.setAttribute('aria-label','Video width');slider.oninput=()=>{playerSize=+slider.value;pin()};const cornerButton=btn('◩',()=>{corner=(corner+1)%4;pin()});cornerButton.title='Change corner';row.append(cornerButton,btn('×',()=>{p.hidden=true;p.replaceChildren()}));pin()}
$('video').onclick=()=>ask('Insert YouTube link','',raw=>play(youtube(raw)));

