const routeLink=$('#shareLink');
const invite=document.createElement('section');invite.id='walkInvite';invite.hidden=true;
invite.setAttribute('aria-label','分享的行程');invite.tabIndex=-1;
$('#mine .pagePad h2').after(invite);
if(location.protocol==='https:'||location.protocol==='http:'){
 routeLink.hidden=false;
 routeLink.onclick=()=>{
  if(!trip.length){LoopesUI.toast.success('请先选择地点',1500);return}
  const url=new URL(location.pathname,location.origin);url.hash='walk='+trip.join('-');
  return copyText(url.href);
 };
}
function readWalk(){
 invite.replaceChildren();invite.hidden=true;
 if(!location.hash.startsWith('#walk='))return;
 const raw=location.hash.slice(6),ids=raw.split('-').map(Number);
 const valid=/^(0|[1-9][0-9]?)(-(0|[1-9][0-9]?))*$/.test(raw)&&ids.length<=places.length&&ids.every(id=>!!places[id])&&new Set(ids).size===ids.length;
 function dismiss(){invite.hidden=true;history.replaceState(null,'','#mine');navigate('#mine')}
 const heading=document.createElement('h3');heading.textContent=valid?'朋友分享的行程':'无法识别这个行程链接';
 invite.append(heading);
 if(valid){
  const body=document.createElement('p');body.textContent=ids.map(id=>places[id].short).join(' → ');
  const accept=document.createElement('button');accept.type='button';accept.className='loopes-btn loopes-btn--primary';accept.textContent='用这条路线替换行程';
  accept.onclick=()=>{if(planDays||String(trip)!==String(ids)){remember();trip=ids;render()}dismiss()};
  invite.append(body,accept);
 }
 const cancel=document.createElement('button');cancel.className='plain';cancel.type='button';cancel.textContent='保留我的行程';cancel.onclick=dismiss;
 invite.append(cancel);invite.hidden=false;
}
window.addEventListener('hashchange',readWalk);window.addEventListener('popstate',readWalk);readWalk();
