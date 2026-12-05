const defaults = {
  pen: {name:'Pen', color:'#244d3c', sizes:[1.4,3,8]},
  pencil: {name:'Fine pen', color:'#374151', sizes:[0.6,1.3,3]},
  colorPen: {name:'Colour pen', color:'#7555bb', sizes:[2,4,12]},
  marker: {name:'Marker', color:'#267665', sizes:[6,14,30]},
  highlighter: {name:'Highlighter', color:'#f6c638', sizes:[12,24,48]}
};
let prefs={pens:{},mode:'Light',accent:'#356c55',scribble:true};
try { Object.assign(prefs,JSON.parse(localStorage.getItem('margin-style')||'{}')); }catch{}
function applyPrefs(){
 document.body.classList.toggle('dark',prefs.mode==='Dark');
 document.body.style.setProperty('--accent',prefs.accent);
 try{localStorage.setItem('margin-style',JSON.stringify(prefs))}catch{}
}
function penStyle(k){return prefs.pens[k]||{color:defaults[k].color,size:1}}
function useInk(k){if(!defaults[k])return;const s=penStyle(k);ink=s.color;width=defaults[k].sizes[s.size]}
function penOptions(k){
 let color,size=penStyle(k).size;
 sheet(defaults[k].name,f=>{
 const row=document.createElement('div');row.className='sizes';f.append(row);
 ['Small','Medium','Large'].forEach((name,i)=>{const b=btn(name,()=>{size=i;for(const [j,x] of [...row.children].entries())x.setAttribute('aria-pressed',i===j)});b.setAttribute('aria-pressed',i===size);row.append(b)});
 const label=document.createElement('label');label.textContent='Ink colour';f.append(label);color=input(label);color.type='color';color.value=penStyle(k).color;
 },()=>{prefs.pens[k]={color:color.value,size};applyPrefs();useInk(k);document.querySelector('[data-tool="'+k+'"]').style.color=color.value})
}
function settings(){let mode,accent,scratch;sheet('Settings',f=>{
 function field(name){const l=document.createElement('label');l.textContent=name;f.append(l);return l}
 mode=document.createElement('select');for(const name of ['Light','Dark'])mode.add(new Option(name,name));mode.value=prefs.mode;field('Appearance').append(mode);
 accent=input(field('Sidebar and accent colour'));accent.type='color';accent.value=prefs.accent;
 scratch=input(field('Scribble to erase'));scratch.type='checkbox';scratch.checked=prefs.scribble;
 },()=>{prefs.mode=mode.value;prefs.accent=accent.value;prefs.scribble=scratch.checked;applyPrefs()})}
applyPrefs();
function smoothPath(points){if(points.length<2)return '';let d='M'+points[0].slice(0,2).join(' ');for(let i=1;i<points.length-1;i++){const a=points[i],b=points[i+1];d+=' Q'+a[0]+' '+a[1]+' '+(a[0]+b[0])/2+' '+(a[1]+b[1])/2}return d+' L'+points.at(-1).slice(0,2).join(' ')}
function renderInk(g,it,first=0){
 const p=it.points;if(p.length===1){svg('circle',{cx:p[0][0],cy:p[0][1],r:it.width*.42,fill:it.color},g);return}
 // Draw short overlapping curves with rounded caps. Blend pressure across each run.
 for(let start=first;start<p.length-1;start+=8){const chunk=p.slice(start,start+9);const pressure=chunk.reduce((sum,a)=>sum+a[2],0)/chunk.length;
 svg('path',{d:smoothPath(chunk),stroke:it.color,fill:'none','stroke-width':it.width*(it.pressure?.52+.85*pressure:1),'stroke-linecap':'round','stroke-linejoin':'round'},g)}
 if(it.marker)g.setAttribute('opacity','.37')
}
function scratchErase(it){
 if(!prefs.scribble||it.marker||it.points.length<8)return false;
 const z=note.view.z,pts=it.points;let reversals=0,direction=0,anchor=pts[0][0],travel=0;
 let lo=Infinity,hi=-Infinity,top=Infinity,bottom=-Infinity;
 for(const [x,y] of pts){lo=Math.min(lo,x);hi=Math.max(hi,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
 const delta=x-anchor;if(Math.abs(delta)*z<7)continue;const sign=Math.sign(delta);if(direction&&sign!==direction)reversals++;travel+=Math.abs(delta);direction=sign;anchor=x}
 if(reversals<4||travel<3*(hi-lo)||(hi-lo)*z<18||(bottom-top)>(hi-lo)*1.35)return false;
 const ids=new Set();for(const g of world.querySelectorAll('[data-id]')){const obj=note.items.find(v=>v.id===g.dataset.id);if(!obj||obj===it||!['text','stroke','line'].includes(obj.type))continue;
 const b=g.getBBox(),x=obj.x+b.x,y=obj.y+b.y,pad=3/z;
 if(pts.some(([px,py])=>it.x+px>=x-pad&&it.x+px<=x+b.width+pad&&it.y+py>=y-pad&&it.y+py<=y+b.height+pad))ids.add(obj.id)}
 if(!ids.size)return false;ids.add(it.id);note.items=note.items.filter(obj=>!ids.has(obj.id));return true
}
