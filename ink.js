const outlineCache=new WeakMap();
function inkPath(it,points,final){
 if(final&&outlineCache.has(it))return outlineCache.get(it);
 // Normalize the nib so that writing at very small or large canvas zooms feels identical.
 const unit=it.width/6;
 const input=points.map(([x,y,p])=>[x/unit,y/unit,p]);
 const edge=marginStroke(input,{size:6,thinning:it.pressure?.48:0,smoothing:.65,streamline:.17,simulatePressure:false,last:final});
 if(!edge.length)return '';
 let d='M'+((edge.at(-1)[0]+edge[0][0])*unit/2)+' '+((edge.at(-1)[1]+edge[0][1])*unit/2);
 for(let i=0;i<edge.length;i++){const a=edge[i],b=edge[(i+1)%edge.length];d+='Q'+a[0]*unit+' '+a[1]*unit+' '+(a[0]+b[0])*unit/2+' '+(a[1]+b[1])*unit/2}
 d+='Z';if(final)outlineCache.set(it,d);return d
}
function inkColor(it){
 const c=it.color;if(!document.body.classList.contains('dark')||!/^#[0-9a-f]{6}$/i.test(c))return c;
 const rgb=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
 return Math.max(...rgb)<155?'rgb('+rgb.map(v=>Math.round(v*.55+138)).join(',')+')':c
}
function renderInk(group,it,points=it.points,final=true){
 let path=group.firstElementChild;if(!path)path=svg('path',{},group);
 path.setAttribute('fill',inkColor(it));path.setAttribute('d',inkPath(it,points,final));if(it.marker)group.setAttribute('opacity','.37')
}
function distanceToLine(p,a,b){
 const dx=b[0]-a[0],dy=b[1]-a[1],len=dx*dx+dy*dy;
 const u=len?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/len)):0;
 return Math.hypot(p[0]-a[0]-u*dx,p[1]-a[1]-u*dy)
}
function crosses(a,b,c,d){
 function turn(p,q,r){return (q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])}
 return turn(a,b,c)*turn(a,b,d)<0&&turn(c,d,a)*turn(c,d,b)<0
}
function erase(e){
 const to=point(local(e)),from=gesture.eraseFrom||to;gesture.eraseFrom=to;
 const ids=new Set();
 for(const it of note.items){if(it.type!=='stroke'&&it.type!=='line')continue;
 const a=[from[0]-it.x,from[1]-it.y],b=[to[0]-it.x,to[1]-it.y],r=9/note.view.z+(it.width||2)/2;
 const pts=it.points||[[0,0],[it.w,it.h]];
 for(let i=0;i<pts.length;i++){const p=pts[i],q=pts[i+1]||p;
 if(Math.max(p[0],q[0])+r<Math.min(a[0],b[0])||Math.min(p[0],q[0])-r>Math.max(a[0],b[0])||Math.max(p[1],q[1])+r<Math.min(a[1],b[1])||Math.min(p[1],q[1])-r>Math.max(a[1],b[1]))continue;
 if(crosses(a,b,p,q)||Math.min(distanceToLine(a,p,q),distanceToLine(b,p,q),distanceToLine(p,a,b),distanceToLine(q,a,b))<=r){ids.add(it.id);break}}
 }
 if(ids.size){note.items=note.items.filter(it=>!ids.has(it.id));for(const g of world.children)if(ids.has(g.dataset.id))g.setAttribute('display','none')}
}

