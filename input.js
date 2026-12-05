const glyphs={pen:'M4 20l4-1 12-12-3-3L5 16z M14 7l3 3',pencil:'M4 20l2-6L17 3l4 4L10 18z M6 14l4 4 M15 5l4 4',marker:'M5 14l8-11 7 5-8 11z M6 15l-3 5 6-2',eraser:'M3 14l10-11 8 7-9 10H9z M8 9l8 7',select:'M4 4l6 16 3-7 7-3z',hand:'M7 12V7a1.5 1.5 0 013 0v5-8a1.5 1.5 0 013 0v8-7a1.5 1.5 0 013 0v7-5a1.5 1.5 0 013 0v9q0 6-6 6-4 0-7-5l-3-4q-1-4 2-2z'};
function icon(b,key){b.textContent='';const s=svg('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':1.65,'stroke-linecap':'round','stroke-linejoin':'round'},b);svg('path',{d:glyphs[key]},s)}
function setTool(k){tool=k;useInk(k);selectionClear();for(const b of $('tools').querySelectorAll('[data-tool]')){const active=b.dataset.tool===k;b.classList.toggle('picked',active);b.setAttribute('aria-pressed',active)}render()}

glyphs.colorPen=glyphs.pen+' M3 22h8';glyphs.highlighter=glyphs.marker+' M3 22h11';
for(const k of [...Object.keys(defaults),'eraser','select','hand']){
 const b=btn('',()=>{if(tool===k&&defaults[k])penOptions(k);else setTool(k)});
 b.title=defaults[k]?defaults[k].name+' · tap selected tool for ink settings':k;b.setAttribute('aria-label',b.title);b.dataset.tool=k;if(defaults[k])b.style.color=penStyle(k).color;icon(b,k);$('tools').append(b)
}
$('settings').onclick=settings;
const touches=new Map();let gesture=null,pinch=null;
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
function hit(e){return document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-id]')?.dataset.id}
function finishGesture(){if(gesture?.frame)cancelAnimationFrame(gesture.frame);gesture?.rect?.remove();if(gesture){render();save()}gesture=null}
surface.onpointerdown=e=>{
 if(e.button!==0&&e.button!==1)return;
 if(e.pointerType==='touch'&&gesture?.pen)return;
 surface.setPointerCapture(e.pointerId);const p=local(e),q=point(p);
 if(e.pointerType==='touch'){touches.set(e.pointerId,p);if(touches.size>=2){if(gesture?.kind==='pan')finishGesture();const [a,b]=[...touches.values()];pinch={mid:mid(a,b),dist:dist(a,b)};return}}
 if(e.pointerType==='pen'){touches.clear();pinch=null} if(gesture){if(e.pointerType==='pen'&&gesture.kind==='pan'){touches.clear();pinch=null;finishGesture()}else return}
 const touch=e.pointerType==='touch',base={id:e.pointerId,pen:e.pointerType==='pen',p,q};
 if(tool==='hand'||e.button===1||(touch&&tool!=='select'&&tool!=='eraser')){gesture={...base,kind:'pan'};return}
 if(tool==='eraser'){remember();gesture={...base,kind:'erase'};erase(e);return}
 if(tool==='select'){const id=hit(e);if(id){const ids=selected.has(id)?[...selected]:[id];remember();selected=new Set(ids);gesture={...base,kind:'move'};render()}else{selectionClear();render();gesture={...base,kind:'box',rect:svg('rect',{x:q[0],y:q[1],fill:'#65b59c22',stroke:'#40896e','vector-effect':'non-scaling-stroke'},world)}}return}
 remember();const scale=note.view.z,pressure=e.pointerType==='pen'?(e.pressure||.5):.5;
 const it={id:uid(),type:'stroke',x:q[0],y:q[1],points:[[0,0,pressure]],smooth:true,width:width/scale,color:ink,marker:tool==='highlighter',pressure:e.pointerType==='pen'&&tool!=='highlighter'};
 note.items.push(it);gesture={...base,kind:'ink',it,el:svg('g',{'data-id':it.id,transform:'translate('+it.x+' '+it.y+')'},world)};renderInk(gesture.el,it,it.points,false);
};
surface.onpointermove=e=>{
 const p=local(e);if(touches.has(e.pointerId))touches.set(e.pointerId,p);
 if(pinch&&touches.size>=2){const [a,b]=[...touches.values()],m=mid(a,b),d=dist(a,b),v=note.view;v.x-=(m[0]-pinch.mid[0])/v.z;v.y-=(m[1]-pinch.mid[1])/v.z;zoom(d/Math.max(1,pinch.dist),m);pinch={mid:m,dist:d};return}
 const g=gesture;if(!g||g.id!==e.pointerId)return;const q=point(p),v=note.view;
 if(g.kind==='pan'){v.x-=(p[0]-g.p[0])/v.z;v.y-=(p[1]-g.p[1])/v.z;camera()}
 if(g.kind==='ink'){const events=e.getCoalescedEvents?.()||[];for(const ev of events.length?events:[e]){const a=point(local(ev));const x=a[0]-g.it.x,y=a[1]-g.it.y,last=g.it.points.at(-1);if(x!==last[0]||y!==last[1])g.it.points.push([x,y,last[2]*.4+(ev.pressure||last[2])*.6])}
 const predicted=e.getPredictedEvents?.()||[];g.preview=predicted.filter(ev=>ev.timeStamp-e.timeStamp<=16).slice(0,2).map(ev=>{const a=point(local(ev));return [a[0]-g.it.x,a[1]-g.it.y,g.it.points.at(-1)[2]]});
 if(!g.frame)g.frame=requestAnimationFrame(()=>{g.frame=0;renderInk(g.el,g.it,g.it.points.concat(g.preview||[]),false)})}
 if(g.kind==='erase'){for(const sample of e.getCoalescedEvents?.()||[])erase(sample);erase(e)}
 if(g.kind==='move'){for(const it of note.items)if(selected.has(it.id)){it.x+=q[0]-g.q[0];it.y+=q[1]-g.q[1]}g.q=q;render()}
 if(g.kind==='box'){for(const [k,v] of Object.entries({x:Math.min(g.q[0],q[0]),y:Math.min(g.q[1],q[1]),width:Math.abs(q[0]-g.q[0]),height:Math.abs(q[1]-g.q[1])}))g.rect.setAttribute(k,v)}
 g.p=p;
};
function end(e){touches.delete(e.pointerId);if(touches.size<2)pinch=null;if(gesture?.id!==e.pointerId)return;
 if(gesture.kind==='ink'&&e.type==='pointerup'){
 const g=gesture,q=point(local(e)),last=g.it.points.at(-1),x=q[0]-g.it.x,y=q[1]-g.it.y;
 if(x!==last[0]||y!==last[1])g.it.points.push([x,y,last[2]]);
 if(!scratchErase(g.it)){if(g.frame)cancelAnimationFrame(g.frame);g.el.remove();drawItem(g.it);gesture=null;$('undo').disabled=false;$('redo').disabled=true;save();return}
 }
 if(gesture.kind==='erase'&&e.type==='pointerup')erase(e);
 if(gesture.kind==='box'){const r=gesture.rect.getBBox();for(const g of world.querySelectorAll('[data-id]')){const b=g.getBBox(),it=note.items.find(it=>it.id===g.dataset.id);if(it.x+b.x>=r.x&&it.y+b.y>=r.y&&it.x+b.x+b.width<=r.x+r.width&&it.y+b.y+b.height<=r.y+r.height)selected.add(it.id)}}
 finishGesture()}
surface.onpointerup=end;surface.onpointercancel=end;surface.onlostpointercapture=end;
surface.addEventListener('wheel',e=>{e.preventDefault();if(e.ctrlKey||e.metaKey)zoom(Math.exp(-e.deltaY*.012),local(e));else{note.view.x+=e.deltaX/note.view.z;note.view.y+=e.deltaY/note.view.z;camera();save()}},{passive:false});
document.addEventListener('keydown',e=>{if($('sheet').open||e.target.matches('input,textarea,select'))return;if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();undo(e.shiftKey)}if((e.key==='Delete'||e.key==='Backspace')&&selected.size){e.preventDefault();const ids=new Set(selected);remember();note.items=note.items.filter(it=>!ids.has(it.id));render();save()}});
new ResizeObserver(camera).observe(board);
function youtube(raw){let u;try{u=new URL(raw)}catch{throw Error('Paste a full YouTube URL.')}const host=u.hostname.replace(/^(www\.|m\.)/,'');let id;if(host==='youtu.be')id=u.pathname.slice(1);if(host==='youtube.com'){id=u.pathname==='/watch'?u.searchParams.get('v'):u.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/)?.[1]}if(!/^[\w-]{11}$/.test(id||''))throw Error('Use a YouTube video link.');return id}
