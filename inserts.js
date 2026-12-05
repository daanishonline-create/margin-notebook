function drawGraph(parent,it){
 const g=svg('g',{transform:'scale('+it.w/320+')'},parent);
 svg('rect',{width:320,height:325+20*it.expressions.length,rx:9,fill:'#fff',stroke:'#9aa99e'},g);
 for(let i=0;i<=10;i++){const v=10+30*i;svg('path',{d:'M'+v+' 10v300 M10 '+v+'h300',stroke:i===5?'#65736c':'#dde5df',fill:'none'},g)}
 const colors=graphColors;let series;try{series=graphSeries(it)}catch{return}
 series.forEach((fn,k)=>{const expr=it.expressions.filter(Boolean)[k];let path='',last=null;
 const sequence=it.mode==='Sequence',param=it.mode&&it.mode!=='Function';
 const lo=param?it.low:-it.range,hi=param?it.high:it.range,count=sequence?Math.min(800,Math.floor(hi)-Math.ceil(lo)):480;
 for(let i=0;i<=count;i++){const t=sequence?Math.ceil(lo)+i:lo+(hi-lo)*i/count;
 const [x,y]=fn(t),px=160+x*150/it.range,py=160-y*150/it.range;
 if(!(px>=10&&px<=310&&py>=10&&py<=310)){last=null;continue}
 if(sequence){svg('circle',{cx:px,cy:py,r:2.5,fill:colors[k]},g);continue}
 path+=(last===null||Math.hypot(px-last[0],py-last[1])>140?'M':'L')+px+' '+py+' ';last=[px,py]}
 svg('path',{d:path,fill:'none',stroke:colors[k],'stroke-width':2},g);
 svg('text',{x:10,y:333+k*20,fill:colors[k],'font-size':14},g).textContent=(it.mode==='Polar'?'r = ':it.mode==='Sequence'?'a(n) = ':it.mode==='Parametric'?'(x, y) = ':'y = ')+expr});
 svg('text',{x:285,y:175,fill:'#46564d','font-size':10},g).textContent=it.range
}
async function insertFile(file){
 if(file.type.startsWith('image/'))return importImage(file);
 if(!/\.pdf$/i.test(file.name)&&file.type!=='application/pdf'){
 const reader=new FileReader();const src=await new Promise((ok,no)=>{reader.onload=()=>ok(reader.result);reader.onerror=no;reader.readAsDataURL(file)});
 add({type:'file',name:file.name,src,x:note.view.x,y:note.view.y,w:220/note.view.z,h:48/note.view.z});return
 }
 const target=note,view={...note.view};let stopped=false,pdf;
 sheet('Import PDF',f=>{const progress=document.createElement('output');progress.id='pdfProgress';progress.textContent='Opening '+file.name;f.append(progress)});
 const dialog=$('sheet'),cancel=()=>{stopped=true};dialog.addEventListener('close',cancel);
 try{
 const lib=await import('./pdf.min.mjs');lib.GlobalWorkerOptions.workerSrc=new URL('./pdf.worker.min.mjs',document.baseURI).href;
 pdf=await lib.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,useSystemFonts:true}).promise;
 let y=view.y;const items=[];for(let i=1;i<=pdf.numPages;i++){
 if(stopped)return;$('pdfProgress').textContent='Page '+i+' of '+pdf.numPages;
 const page=await pdf.getPage(i),base=page.getViewport({scale:1}),vp=page.getViewport({scale:Math.min(2.5,1650/Math.max(base.width,base.height))});
 const canvas=document.createElement('canvas');canvas.width=Math.ceil(vp.width);canvas.height=Math.ceil(vp.height);await page.render({canvasContext:canvas.getContext('2d'),viewport:vp}).promise;
 const w=620/view.z,h=w*vp.height/vp.width;items.push({id:uid(),type:'image',src:canvas.toDataURL('image/jpeg',.84),x:view.x-w/2,y,w,h});y+=h+20/view.z;canvas.width=1;page.cleanup()
 }
 if(stopped||target!==note)return;remember();note.items=note.items.concat(items);render();save()
 }finally{dialog.removeEventListener('close',cancel);if(dialog.open)dialog.close();if(pdf)await pdf.destroy()}
}
function openFile(it){const comma=it.src.indexOf(','),bytes=Uint8Array.from(atob(it.src.slice(comma+1)),c=>c.charCodeAt(0));const url=URL.createObjectURL(new Blob([bytes],{type:'application/octet-stream'}));const link=document.createElement('a');link.href=url;link.download=it.name;link.click();setTimeout(()=>URL.revokeObjectURL(url),30000)}
function drawFile(g,it){const group=svg('g',{transform:'scale('+it.w/220+')'},g);svg('rect',{width:220,height:48,rx:8,fill:'#dde8dc'},group);svg('text',{x:10,y:30,fill:'#274332','font-size':15},group).textContent='▤ '+it.name.slice(0,23)}
$('graph').onclick=()=>graphDialog();

