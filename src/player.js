const hero=$('#intro'),video=$('#heroVideo'),poster=$('#poster'),play=$('#playToggle'),modal=$('#dialog'),cinema=$('#cinema');
const shots=media.slice(11).map(x=>x[0].replace('视频 · ',''));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let current=0,wantsPlay=!reduced.matches,visible=false,requestId=0;
$('#thumbs').innerHTML=shots.map((name,i)=>'<button data-shot="'+i+'" aria-label="'+name+'" title="'+name+'"><img alt="" src="media/'+i+'s.jpg"><i></i></button>').join('');
$('#clips').innerHTML=shots.map((name,i)=>'<button data-clip="'+i+'"><span><img alt="" loading="lazy" src="media/'+i+'.jpg"><svg aria-hidden="true"><use href="#play"/></svg></span>'+name+'</button>').join('');
function playIcon(){
 play.querySelector('use').setAttribute('href',wantsPlay?'#pause':'#play');
 play.setAttribute('aria-label',wantsPlay?'暂停视频':'播放视频');
}
function fallback(){
 wantsPlay=false;playIcon();video.classList.remove('playing');
 $('#feedback').hidden=false;$('#feedback').textContent='已显示封面，可点播放重试或切换镜头';
}
function syncVideo(){
 const id=++requestId;
 playIcon();
 if(!visible||document.hidden||document.querySelector('dialog[open]')||!wantsPlay||!video.hasAttribute('src')){video.pause();return}
 video.muted=true;
 video.play().catch(err=>{if(requestId===id&&err.name!=='AbortError')fallback()});
}
function showShot(n){
 if(poster.dataset.ready&&n!==current&&!reduced.matches&&visible)fadeScene();
 poster.dataset.ready='1';
 current=(n+shots.length)%shots.length;
 const file='media/'+current;
 $('#shotNo').textContent='0'+(current+1)+' / 05';
 $('#shotLabel').textContent=shots[current];
 $('#filmLocation').textContent=['涪江 · 观音湖畔','河东 · 灵泉山','城西 · 卧龙山麓','涪江 · 圣莲岛','四川 · 遂宁'][current];
 $('#shotVisit').textContent=['去观音湖','去灵泉寺','去广德寺','去圣莲岛','看路线'][current]+' →';
 if(!reduced.matches)$('#shotLabel').animate([{opacity:.15,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:500});
 $('.reel i').style.transform='scaleX(0)';
 $('#feedback').hidden=true;
 hero.style.setProperty('--focal',[92,52,47,38,50][current]+'%');
 hero.style.setProperty('--vertical',current===0||current===4?'45%':'50%');
 poster.src=file+'.jpg';poster.alt=shots[current];
 video.classList.remove('playing');video.setAttribute('aria-label',shots[current]+'，无声');
 video.src=file+'.mp4';video.muted=true;
 all('[data-shot]').forEach((el,i)=>{el.setAttribute('aria-pressed',i===current);el.querySelector('i').style.width='0%'});
 syncVideo();
}
video.onplaying=()=>{if(!video.paused){video.classList.add('playing');$('#feedback').hidden=true}};
video.ontimeupdate=()=>{if(video.duration>0){const v=video.currentTime/video.duration; $('[data-shot="'+current+'"] i').style.width=100*v+'%';$('.reel i').style.transform='scaleX('+v+')'}};
video.onerror=()=>{if(video.error)fallback()};
video.onended=()=>{if(wantsPlay)showShot(current+1)};
play.onclick=()=>{wantsPlay=!wantsPlay;if(wantsPlay&&video.error)showShot(current);else syncVideo()};
$('.prev').onclick=()=>showShot(current-1);$('.next').onclick=()=>showShot(current+1);
all('[data-shot]').forEach(el=>el.onclick=()=>showShot(+el.dataset.shot));
document.addEventListener('visibilitychange',syncVideo);
reduced.addEventListener('change',e=>{if(e.matches){wantsPlay=false;syncVideo()}});
const head=$('.siteHeader'),menu=$('#navToggle'),navPanel=$('#navPanel'),searchInput=$('.navSearch input');
const searchPanel=$('#searchPanel'),searchStatus=$('#searchStatus');
function setOpen(open,restore=false){
 if(restore&&navPanel.contains(document.activeElement))menu.focus({preventScroll:true});
 navPanel.hidden=!open;head.classList.toggle('open',open);menu.setAttribute('aria-expanded',open);
}
menu.onclick=()=>setOpen(navPanel.hidden);
document.addEventListener('click',e=>{
 if(!navPanel.hidden&&!menu.contains(e.target)&&!navPanel.contains(e.target))setOpen(false,true);
});
head.addEventListener('keydown',e=>{if(e.key==='Escape'&&!navPanel.hidden){e.preventDefault();setOpen(false);menu.focus({preventScroll:true})}});
head.addEventListener('focusout',e=>{if(e.relatedTarget&&!head.contains(e.relatedTarget))setOpen(false)});
let scrollFrame=0;
function onScroll(){
 if(!activePage)return;
 head.classList.toggle('scrolled',hero.hidden||scrollY>35);
 head.classList.toggle('pastHero',hero.hidden||scrollY>=hero.offsetHeight-105);
 const inFrame=!hero.hidden&&hero.getBoundingClientRect().bottom>head.offsetHeight;
 if(inFrame!==visible){visible=inFrame;if(visible&&!poster.dataset.ready)showShot(0);else syncVideo()}
}
function queueScroll(){if(!scrollFrame)scrollFrame=requestAnimationFrame(()=>{scrollFrame=0;onScroll()})}
window.addEventListener('scroll',queueScroll,{passive:true});window.addEventListener('resize',queueScroll);
function showSiteDialog(dialog){if(!dialog.open)dialog.showModal();syncVideo()}
all('dialog.serviceDialog').forEach(dialog=>dialog.addEventListener('close',syncVideo));
function openDialog(title,mode){
 setOpen(false,true);$('#title').textContent=title;modal.classList.toggle('movie',mode==='movie');
 modal.classList.toggle('searchDialog',mode==='search');searchPanel.hidden=mode!=='search';
 $('#scenicFull').hidden=mode!=='scenic-photo';modal.classList.toggle('scenicViewer',mode==='scenic-photo');
 $('#movieInfo').hidden=true;$('#movieInfo').replaceChildren();$('#movieStatus').textContent='';
 $('#lightbox').hidden=mode!=='plate';modal.classList.toggle('photoViewer',mode==='plate');
 $('#post').hidden=mode!=='post';modal.classList.toggle('postViewer',mode==='post');
 $('#guideImagePanel').hidden=mode!=='guide';$('#copyarea').hidden=mode!=='copy';cinema.hidden=mode!=='movie';
 showSiteDialog(modal);modal.scrollTop=0;
}
$('#close').onclick=()=>modal.close();
searchInput.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!e.isComposing){e.preventDefault();modal.close()}
});
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}});
modal.addEventListener('close',()=>{
 if(modal.open)return;
 if(cinema.hasAttribute('src')){cinema.pause();cinema.removeAttribute('src');cinema.load()}
 $('#scenicImage').removeAttribute('src');
 syncVideo();
});
all('[data-clip]').forEach(el=>el.onclick=()=>{
 const i=+el.dataset.clip;openDialog(shots[i],'movie');
 cinema.poster='media/'+i+'.jpg';cinema.src='media/'+i+'.mp4';cinema.muted=true;
 cinema.play().catch(err=>{if(modal.open&&err.name!=='AbortError')$('#title').textContent=shots[i]+' · 请尝试手动播放'});
});
function search(input){
 const q=input.trim().toLowerCase(),box=$('#matches');box.replaceChildren();searchInput.value=input.trim();
 function add(kind,title,desc,fn){
  const btn=document.createElement('button'),small=document.createElement('small');
  btn.textContent=title;small.textContent=kind+'　'+desc;btn.append(small);box.append(btn);
  btn.onclick=()=>{modal.close();fn()};
 }
 places.forEach((p,i)=>{if(matchesPlace(i,q))add('地点',p.name,p.area+'　'+p.desc,()=>go(i))});
 titles.forEach((name,i)=>{if([name,dayNames[days[i]],routeStops(i),reasons[i],audiences[i],i===3?'佛寺 寺庙 古刹':'','路线 行程'].join(' ').includes(q))add('路线',name,routeStops(i),()=>viewRoute(i))});
 if(q&&'ai 导游 自动排程 自动排行程 智能路线 旅行计划'.includes(q))add('栏目','AI 导游','按天数和兴趣排遂宁行程',()=>navigate('#guide'));
 searchStatus.textContent=box.children.length?'找到 '+box.children.length+' 项'+(q?'相关结果':'地点和路线')+'。':'没有找到相关地点或路线。试试“蓬溪”“双寺”或“宋瓷”。';
 openDialog('搜索遂宁','search');searchInput.focus({preventScroll:true});
}
$('#searchOpen').onclick=()=>{
 $('#matches').replaceChildren();searchInput.value='';searchStatus.textContent='输入地名、景点名、美食或路线关键词。';
 openDialog('搜索遂宁','search');searchInput.focus({preventScroll:true});
};
all('form[role=search]').forEach(form=>form.onsubmit=e=>{e.preventDefault();search(form.querySelector('input').value)});
all('.hot button').forEach(el=>el.onclick=()=>search(el.textContent));
$('#shareTrip').onclick=$('#copy').onclick=async()=>{
 setOpen(false,true);
 if(!trip.length){jump($('#mine'));LoopesUI.toast.success('请先选择地点',1500);return}
 return copyText(tripText());
};
async function copyText(txt){
 try{await navigator.clipboard.writeText(txt);LoopesUI.toast.success('行程已复制，可自行粘贴分享',1600)}
 catch{$('#copyarea').value=txt;openDialog('请复制下方行程','copy');$('#copyarea').select()}
};
// Keep the current frame and playback preference when entering an uncluttered view.
$('#shotVisit').onclick=()=>current===4?viewRoute(0):go([6,2,1,0][current]);
function setQuiet(active,restore=true){
 document.body.classList.toggle('quiet',active);setOpen(false);
 $('#quiet').setAttribute('aria-pressed',active);$('#quiet span').textContent=active?'退出纯享':'纯享画面';
 if(active)window.scrollTo(0,0);
 if(restore)$('#quiet').focus({preventScroll:true});onScroll();
}
$('#quiet').onclick=()=>setQuiet(!document.body.classList.contains('quiet'));
document.addEventListener('keydown',e=>{
 if(!document.body.classList.contains('quiet'))return;
 if(e.key==='Escape')setQuiet(false);
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();showShot(current+(e.key==='ArrowLeft'?-1:1))}
});
