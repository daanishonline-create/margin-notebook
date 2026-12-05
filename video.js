let docked=false,videoX=12,videoY=12;
const player=$('player');
function layoutVideo(){
 if(player.hidden)return;
 const w=$('app').clientWidth;
 playerSize=Math.min(Math.max(210,playerSize),docked?w*.62:board.clientWidth-12);
 document.body.style.setProperty('--dock-width',playerSize+'px');
 const limit=docked?playerSize:board.clientWidth;
 player.style.width=Math.min(playerSize,limit)+'px';
 if(!docked){videoX=Math.max(0,Math.min(videoX,board.clientWidth-playerSize));videoY=Math.max(0,Math.min(videoY,board.clientHeight-player.offsetHeight));player.style.left=videoX+'px';player.style.top=videoY+'px'}else{player.style.left='0';player.style.top='0'}
}
function dock(value){docked=value;document.body.classList.toggle('docked',value);layoutVideo()}
function handleVideo(handle,resize){
 const fingers=new Map();let previous;
 function metrics(){const a=[...fingers.values()];return {x:a[0][0],y:a[0][1],span:a.length>1?dist(a[0],a[1]):0}}
 handle.onpointerdown=e=>{handle.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);previous=metrics();e.preventDefault()};
 handle.onpointermove=e=>{if(!fingers.has(e.pointerId))return;fingers.set(e.pointerId,[e.clientX,e.clientY]);const now=metrics();if(now.span&&previous.span)playerSize*=now.span/previous.span;else if(resize)playerSize+=now.x-previous.x;else if(!docked){videoX+=now.x-previous.x;videoY+=now.y-previous.y}previous=now;layoutVideo()};
 handle.onpointerup=handle.onpointercancel=e=>{fingers.delete(e.pointerId);if(fingers.size)previous=metrics()}
}
function play(id){
 player.hidden=false;player.replaceChildren();const header=document.createElement('div');header.className='controls';player.append(header);
 const grip=btn('⠿  Video',()=>{});grip.title='Drag to move or pinch to resize';header.append(grip);handleVideo(grip,false);
 header.append(btn('•••',()=>choices('Video window',[[docked?'Float over canvas':'Dock in sidebar',()=>dock(!docked)],['Close video',()=>{dock(false);player.hidden=true;player.replaceChildren()}]])));
 const frame=document.createElement('iframe');frame.src='https://www.youtube-nocookie.com/embed/'+id+'?playsinline=1';frame.title='YouTube lesson';frame.allow='encrypted-media; picture-in-picture; fullscreen';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';player.append(frame);
 const foot=document.createElement('div');foot.className='controls';player.append(foot);const a=document.createElement('a');a.href='https://www.youtube.com/watch?v='+id;a.target='_blank';a.rel='noopener';a.textContent='YouTube ↗';foot.append(a);
 const cornerGrip=btn('◢',()=>{});cornerGrip.title='Drag corner to resize';foot.append(cornerGrip);handleVideo(cornerGrip,true);
 const divider=document.createElement('div');divider.className='divider';divider.title='Resize video sidebar';player.append(divider);handleVideo(divider,true);layoutVideo()
}
window.addEventListener('resize',layoutVideo);
$('video').onclick=()=>ask('Insert YouTube link','',raw=>play(youtube(raw)));
