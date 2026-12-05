function graphDialog(existing){
 let a,b,range;sheet('Graph functions',f=>{
 function field(name,value){const l=document.createElement('label');l.textContent=name;f.append(l);return input(l,value,name)}
 a=field('First function · y =',existing?.expressions[0]||'x^2');b=field('Second function · y =',existing?.expressions[1]??'2x + 1');range=field('Axis range (±)',existing?.range||10);
 },()=>{const expressions=[a.value.trim(),b.value.trim()];if(!expressions.some(Boolean))throw Error('Enter a function of x.');
 const extent=Number(range.value);if(!(extent>=.001&&extent<=100000))throw Error('Choose a range between .001 and 100000.');
 expressions.filter(Boolean).forEach(expr=>calculate(expr,1,true));
 if(existing){remember();Object.assign(existing,{expressions,range:extent});render();save()}else add({type:'graph',x:note.view.x-160/note.view.z,y:note.view.y-160/note.view.z,w:320/note.view.z,h:365/note.view.z,expressions,range:extent})})
}
function drawGraph(parent,it){
 const g=svg('g',{transform:'scale('+it.w/320+')'},parent);
 svg('rect',{width:320,height:365,rx:9,fill:'#fff',stroke:'#9aa99e'},g);
 for(let i=0;i<=10;i++){const v=10+30*i;svg('path',{d:'M'+v+' 10v300 M10 '+v+'h300',stroke:i===5?'#65736c':'#dde5df',fill:'none'},g)}
 const colors=['#3169b2','#bd4d72'];it.expressions.forEach((expr,k)=>{if(!expr)return;let path='',last=null;
 for(let i=0;i<=400;i++){const x=it.range*(i/200-1);let y;try{y=160-150*calculate(expr,x,true)/it.range}catch{y=NaN}
 if(!(y>=10&&y<=310)){last=null;continue}path+=(last===null||Math.abs(y-last)>120?'M':'L')+(10+i*.75)+' '+y+' ';last=y}
 svg('path',{d:path,fill:'none',stroke:colors[k],'stroke-width':2},g);
 svg('text',{x:10,y:333+k*20,fill:colors[k],'font-size':14},g).textContent='y = '+expr});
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

