// Only public place IDs and order travel in the fragment. Visitors decide whether to replace their trip.
const routeLink=$('#shareLink');
if(location.protocol==='https:'){
 routeLink.hidden=false;
 routeLink.onclick=async()=>{
  if(!trip.length)return;
  const url=new URL(location.pathname,location.origin);url.hash='walk='+trip.join('-');
  try{await navigator.clipboard.writeText(url.href);LoopesUI.toast.success('行程链接已复制，只含地点和顺序',2300)}
  catch{$('#copyarea').value=url.href;openDialog('复制行程链接','copy');$('#copyarea').select()}
 };
}
function readWalk(){
 const box=$('#walkInvite');box.replaceChildren();box.hidden=true;
 if(!location.hash.startsWith('#walk='))return;
 const raw=location.hash.slice(6),stops=raw.split('-').map(Number);
 if(!/^[0-6](-[0-6]){0,6}$/.test(raw)||new Set(stops).size!==stops.length){
  box.textContent='这个行程链接无法识别，你的行程已保留。';
 }else{
  const head=document.createElement('h4');head.textContent='朋友分享的行程';
  const body=document.createElement('p'),ordered=stops.filter(n=>n!==5);
  if(ordered.length)body.textContent=ordered.map(i=>places[i].short).join(' → ');
  if(stops.includes(5)){if(ordered.length)body.append(document.createElement('br'));ordered.push(5);body.append('蓬溪另日 · 高洞庙')}
  const use=document.createElement('button');use.className='loopes-btn loopes-btn--primary';use.textContent='用这条路线替换行程';
  use.onclick=()=>{if(String(trip)!==String(ordered)){remember();trip=ordered;render()}dismiss()};
  box.append(head,body,use);
 }
 function dismiss(){box.hidden=true;history.replaceState(null,'','#mine');jump($('#mine'))}
 const cancel=document.createElement('button');cancel.className='plain';cancel.textContent='保留我的行程';cancel.onclick=dismiss;box.append(cancel);
 box.hidden=false;requestAnimationFrame(()=>{if(!box.hidden)jump(box)});
}
const invite=document.createElement('section');invite.id='walkInvite';invite.tabIndex=-1;invite.hidden=true;
$('#mine').prepend(invite);window.addEventListener('hashchange',readWalk);readWalk();
