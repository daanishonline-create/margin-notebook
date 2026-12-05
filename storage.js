function validateBackup(s){
 const finite=Number.isFinite;
 if(s?.version!==1||!Array.isArray(s.sections)||!s.sections.length)throw Error('Choose a Margin notebook backup.');
 for(const sec of s.sections){if(typeof sec.name!=='string'||!Array.isArray(sec.notes)||!sec.notes.length)throw Error('Invalid notebook.');
 for(const n of sec.notes){if(typeof n.name!=='string'||!Array.isArray(n.items)||!['grid','blank','ruled'].includes(n.paper)||![n.view?.x,n.view?.y,n.view?.z].every(finite)||n.view.z<1/65536||n.view.z>128)throw Error('Invalid note.');
 for(const i of n.items){if(!i||typeof i.id!=='string'||![i.x,i.y].every(finite)||!['text','line','stroke','image','box','ellipse','graph','file'].includes(i.type))throw Error('Invalid canvas item.');
 if(i.color&&!/^#[0-9a-f]{3,8}$/i.test(i.color))throw Error('Invalid ink colour.');
 if(i.type==='file'&&(typeof i.name!=='string'||typeof i.src!=='string'||!/^data:[^,]*;base64,/.test(i.src)))throw Error('Invalid file.');
 if(i.type==='graph'&&(!Array.isArray(i.expressions)||(i.expressions.length<1||i.expressions.length>10)||!i.expressions.every(v=>typeof v==='string'&&v.length<=180)||!(i.range>0)))throw Error('Invalid graph.');
 if(i.type==='text'&&(typeof i.text!=='string'||!finite(i.size)))throw Error('Invalid text.');
 if(i.type==='image'&&!(typeof i.src==='string'&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(i.src)))throw Error('Invalid image.');
 if(['line','box','ellipse','image','file','graph'].includes(i.type)&&![i.w,i.h].every(finite))throw Error('Invalid dimensions.');
 if(i.type==='stroke'&&(!finite(i.width)||!Array.isArray(i.points)||!i.points.length||!i.points.every(p=>Array.isArray(p)&&p.length===3&&p.every(finite))))throw Error('Invalid stroke.');
 }}}
 return s;
}
function exportNotes(){const blob=new Blob([JSON.stringify(state)],{type:'application/json'}),url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='Margin-'+new Date().toISOString().slice(0,10)+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
async function importNotes(file){const copy=validateBackup(JSON.parse(await file.text()));for(const sec of copy.sections){sec.id=uid();for(const n of sec.notes){n.id=uid();for(const it of n.items)it.id=uid()}}state.sections.push(...copy.sections);switchNote(copy.sections[0].notes[0])}
$('backup').onclick=()=>choices('Notebook backups',[['Export all notebooks',exportNotes],['Import notebooks from file',()=>pick('.json,application/json',importNotes)]]);
function start(){note=state.sections.flatMap(s=>s.notes).find(n=>n.id===state.current)||state.sections[0].notes[0];state.current=note.id;nav();setTool('pen');if(innerWidth<=760)document.body.classList.add('closed');document.querySelector('main').inert=false;$('sidebar').inert=false}
document.querySelector('main').inert=true;$('sidebar').inert=true;
function storageFailure(){start();status('Storage unavailable · export your work')}
try{const request=indexedDB.open('margin-notebooks',1);request.onupgradeneeded=()=>request.result.createObjectStore('data');request.onerror=storageFailure;request.onsuccess=()=>{db=request.result;const read=db.transaction('data').objectStore('data').get('notebook');read.onsuccess=()=>{if(read.result){try{state=validateBackup(read.result)}catch{storageFailure();return}}ready=true;start();if(!read.result)flush()};read.onerror=storageFailure}}catch{storageFailure()}
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});

