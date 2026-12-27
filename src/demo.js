(()=>{
'use strict';
const $=q=>document.querySelector(q), all=q=>Array.from(document.querySelectorAll(q));
const sources=/*SOURCES*/[];
const places=/*PLACES*/[];
const themes=['全部','观音文化与佛寺','涪江风光','宋瓷与博物馆','遂宁味道'];
const routes=[[0,4],[1,3,0],[1,3,0,5],[1,2],[3,0],[3,6]];
const media=/*MEDIA*/[];
const titles=['半日江城','一日初见','两日含蓬溪','双寺寻访','夏日寻荷','宋瓷与湖岸'];
const days=[1,2,3,2,2,1], dayNames=['全部','半日','一日','两日'];
const reasons=['先在江心散步，把寻味留给回到市区的时候。','先看城西的古寺，再到河东看宋瓷。最后去江心看两岸。','第一天看古寺、宋瓷和江景，第二天去蓬溪看石刻。','广德寺和灵泉寺隔江相望。把登山放在后段，留意体力和返程时间。','先找瓷罐上的荷叶，再去岛上找真荷。建议在 6 至 8 月赏荷。','离开博物馆，到观音湖畔走走。这条线路不依赖花期。'];
let previous=null,change='';
function remember(){previous=trip.slice();change=''}
// Only offer changes at the visitor’s request. This is not a live availability feed.
const swaps=[
 {old:3,alt:[6,4],label:'如果遇到闭馆',why:'如遇闭馆，先保留其他安排。'},
 {old:2,alt:[3,4],label:'想少走山路',why:'已去掉灵泉山登高段。其他地点的无障碍通行条件仍需核实。'},
 {old:0,alt:[6,4],label:'错过荷花季',why:'这条路线不再以岛上赏荷为目标。'}];
function showChanges(){
 const choices=swaps.filter(s=>trip.includes(s.old)).map(s=>{let alt=s.alt.find(i=>!trip.includes(i));return '<button data-replace="'+s.old+'" data-with="'+(alt??-1)+'">'+s.label+'，'+(alt===undefined?'略过'+places[s.old].short:'换成'+places[alt].short)+'</button>'});
 $('#adapt').innerHTML=choices.length?'<strong>临时想改一站？</strong>'+choices.join(''):'';
 $('#changed').textContent=change;
}
$('#adapt').onclick=e=>{
 if(!e.target.hasAttribute('data-replace'))return;
 const old=+e.target.dataset.replace,alt=+e.target.dataset.with;remember();
 trip=trip.map(i=>i===old?alt:i).filter(i=>i!==-1);
 change=swaps.find(a=>a.old===old).why+(alt===-1?'其他备选已在行程中，未重复添加。':'已把'+places[old].short+'换成'+places[alt].short+'。');
 render();$('#undo').focus();LoopesUI.toast.success('已调整，可撤销',1400)
};
const faq=[['第一次来，怎样选路线？','想用半天看看城市，可以先到圣莲岛走走，再去找一份遂宁小吃。留一整天，可以先去广德寺，再到宋瓷博物馆和圣莲岛。路线按主题编排，先查场馆公告和交通，再定出发时间。'],['为什么高洞庙单独安排？','高洞庙在蓬溪县明月镇。若行程还包括遂宁市区，建议分两天走。它的古建筑与石刻值得单独看。出发前请核实具体入口、道路和返回市区的交通。'],['遇到闭馆、下雨或同行人不方便走台阶怎么办？','在“我的行程”里，可以点“如果遇到闭馆”或“想少走山路”替换相应站点，也可以直接移除。雨天减少江边活动，先核实室内场馆是否开放。寺院的台阶、坡道和无障碍入口尚未实测，请提前咨询现场管理方。'],['在遂宁，怎么了解观音文化？','可以从隔江相望的广德寺和灵泉寺入手。地方上流传着观音三姐妹的故事，听讲解时请把民间传说和有文物记录的历史分开。'],['寺院里可以拍照吗？','请先看现场提示，拿不准就问工作人员。禁止摄影处收起相机，不对着礼佛者或僧众拍摄。轻声慢行，不触摸石刻，不擅入未开放区域。'],['断网以后还能用吗？','下载完整网页包并解压，打开 index.html，可离线查阅、选地点和导出行程。查地图和查看官方资料需要联网。行程只尝试保存在当前浏览器，换设备前建议另存文本。']];
const key='suining.walk.v1';let selected=1,filter=0,trip=routes[1].slice(),storage=true;
try{const x=JSON.parse(localStorage.getItem(key));if(Array.isArray(x)&&x.every(i=>Number.isInteger(i)&&i>=0&&i<places.length))trip=[...new Set(x)].sort((i,j)=>(i===5)-(j===5))}catch{storage=false}
const savedKey='suining.saved.v1';
let saved=new Set(),savedOnly=false,routeSavedOnly=false,day=0;
try{const x=JSON.parse(localStorage.getItem(savedKey));if(Array.isArray(x))saved=new Set(x.filter(key=>/^(p[0-6]|r[0-5])$/.test(key)))}catch{storage=false}
function star(key,name){return '<button class="star" data-save-key="'+key+'" aria-pressed="'+saved.has(key)+'" aria-label="收藏'+name+'">'+starText(key)+'</button>'}
function starText(key){return saved.has(key)?'★ 已收藏':'☆ 收藏'}
function favorite(el){
 const key=el.dataset.saveKey,add=!saved.has(key);
 if(add)saved.add(key);else saved.delete(key);
 try{localStorage.setItem(savedKey,JSON.stringify([...saved]))}catch{storage=false}
 el.setAttribute('aria-pressed',add);el.textContent=starText(key);
 if(savedOnly&&key[0]==='p'){results();$('#onlySaved').focus({preventScroll:true})}
 if(routeSavedOnly&&key[0]==='r'){dayFilter(day,true);$('#savedRoutes').focus({preventScroll:true})}
 LoopesUI.toast.success((add?'已收藏':'已取消收藏')+(storage?'':'，仅本次浏览有效'),1200);
}
const count=LoopesUI.badge.init('#count');
function anchor(url,label){return '<a href="'+url+'" rel="noopener noreferrer" target="_blank">'+label+' ↗</a>'}
function map(p){return 'https://uri.amap.com/search?keyword='+encodeURIComponent(p.query)+'&city='+encodeURIComponent('遂宁')+'&src=suining_walk&callnative=0'}
$('#filters').innerHTML=themes.map((s,i)=>'<button data-tag="'+i+'">'+s+'</button>').join('');
const showTheme=()=>all('[data-tag]').forEach(btn=>btn.setAttribute('aria-pressed',+btn.dataset.tag===filter));
// A new scene is only revealed once its local illustration is ready.
const landscapes=[
 ['city.jpg','遂宁景点','从两座古寺出发，沿涪江走进遂宁人的日常。','50% 48%'],
 ['1.jpg','观音文化','城西看圣旨坊，河东望观音阁。','50% 44%'],
 ['3.jpg','涪江山水','沿观音湖散步，夏天去圣莲岛看荷花。','50% 21%'],
 ['museum.jpg','遂宁宋瓷','到河东的四川宋瓷博物馆，找一件荷叶盖罐。','50% 66%'],
 ['p4.jpg','遂宁食味','在街边尝一口“冲”，黄芥末的辣直上鼻尖。','50% 9%'],
 ['ink.png','蓬溪高洞庙','从遂宁出发，另留一天去明月镇看古建与石刻。','88% 90%']
];
const scenery=$('#scenery');
let activeScene=0;
function setLandscape(id){
 if(activeScene===id)return;
 activeScene=id;
 const [file,title,line,position]=landscapes[id];
 $('#visit').dataset.scene=id;
 $('#visit h2').textContent=title;
 $('#visit .banner p').textContent=line;
 const next=document.createElement('img');next.alt='';next.style.objectPosition=position;
 next.onload=()=>{
  if(activeScene!==id)return;
  scenery.replaceChildren(scenery.lastElementChild,next);
  if(!reduced.matches)next.animate([{opacity:0,transform:'scale(1.045)'},{opacity:1,transform:'scale(1)'}],{duration:580,easing:'ease-out'});
 };
 next.src='media/'+file;
}
function photo(i){return 'media/p'+i+(i===5?'.png':'.jpg')}
function matchesPlace(i,q){
 const p=places[i];
 return [p.name,p.short,p.note,p.desc,p.body,p.area,p.query,p.key,themes[p.cat]].join(' ').toLowerCase().includes(q);
}
function addedText(i){return trip.includes(i)?'✓ 已加入':'＋ 加入行程'}
const hints=['夏季赏荷','殿内摄影先问询','登高有台阶','先查当日馆讯','含黄芥末','蓬溪单独安排','雨天留意水位'];
function results(){
 $('#onlySaved').setAttribute('aria-pressed',savedOnly);
 $('#empty').textContent=savedOnly?'未找到符合条件的收藏。点击重置，查看全部地点。':'未找到相关地点，可以换个词，或点击重置。';
 const q=$('#find').value.trim().toLowerCase(), area=+$('#area').value;
 const ids=[1,2,3,0,6,4,5].filter(i=>(!savedOnly||saved.has('p'+i))&&(!filter||places[i].cat===filter)&&(!area||area===(i===5?2:1))&&matchesPlace(i,q));
 setLandscape(ids.length===1&&ids[0]===5?5:filter);
 if(q)ids.sort((i,j)=>Number(places[j].name.includes(q))-Number(places[i].name.includes(q)));
 if(q||!ids.includes(selected))selected=ids[0]??0;
 $('#empty').hidden=!!ids.length;$('#place').hidden=!ids.length;$('#results').hidden=!ids.length;
 $('#nResult').textContent='共 '+ids.length+' 项';
 all('.templeInscription').forEach(el=>artObserver.unobserve(el));
 $('#results').innerHTML=ids.map(i=>{
  const p=places[i];
  const temple=i===1||i===2;
  const region=i===5?'蓬溪支线 · 明月镇':p.area;
  return '<article class="spot'+(i===5?' countyStop':temple?' templeStop':'')+'"><div class="photo"><img loading="lazy" src="'+photo(i)+'" alt="'+media[i][0]+'">'+photoEntry(i)+(temple?'<span class="templeInscription" aria-hidden="true">'+p.short+'</span>':'')+'</div><div class="spotText"><span class="region">'+region+'</span><h3>'+p.short+'</h3><p>'+p.desc+'</p><small>'+hints[i]+'</small><div class="buttons"><button data-place="'+i+'" aria-label="查看'+p.short+'详情" aria-pressed="'+(i===selected)+'">看详情 →</button>'+star('p'+i,p.short)+'<button data-add="'+i+'" aria-pressed="'+trip.includes(i)+'">'+addedText(i)+'</button></div></div></article>';
 }).join('');
 all('.templeInscription').forEach(el=>artObserver.observe(el));
 if(ids.length)detail();
}
function detail(){const p=places[selected];$('#motif').innerHTML='<img loading="lazy" src="'+photo(selected)+'" alt="'+media[selected][0]+'">'+photoEntry(selected);$('#detail').innerHTML='<div class="byline">'+p.area+'　/　'+themes[p.cat]+'</div><h3>'+p.name+'</h3><p>'+p.body+'</p><p class="foot">'+p.note+'</p><div class="links"><button class="loopes-btn loopes-btn--primary" id="toggle">'+(trip.includes(selected)?'从行程移除':'加入行程 ＋')+'</button>'+(localMap&&selected!==4?'<button class="plain" id="onMap">地图定位</button>':'')+anchor(map(p),p.cat===4?'高德搜美食':'高德搜地点')+anchor(sources[p.refs[0]][1],'查看出处')+'</div>';if($('#onMap'))$('#onMap').onclick=()=>locateStop(selected);$('#toggle').onclick=()=>{toggle(selected);$('#toggle').focus({preventScroll:true})}}
function toggle(i){remember();const adding=!trip.includes(i);trip=adding?trip.concat(i).sort((i,j)=>(i===5)-(j===5)):trip.filter(n=>n!==i);render();LoopesUI.toast.success(adding?'已加入行程，现有 '+trip.length+' 项':'已移除，行程还有 '+trip.length+' 项',1800)}
function render(){const a=trip.filter(i=>i!==5),b=trip.includes(5);const preset=routes.findIndex(x=>String(x)===String(trip));$('#undo').hidden=!previous;count.setCount(trip.length);$('#headCount').textContent=trip.length;$('#flip').hidden=a.length<2;$('#save').disabled=!trip.length;
$('#copy').disabled=$('#shareLink').disabled=!trip.length;
all('[data-add]').forEach(el=>{const id=+el.dataset.add;el.textContent=addedText(id);el.setAttribute('aria-pressed',trip.includes(id))});
all('[data-preset]').forEach((el,i)=>{el.setAttribute('aria-pressed',i===preset);el.textContent=i===preset?'当前行程 ✓':'选用路线';el.closest('.routeCard').classList.toggle('selected',i===preset)});
all('[data-node]').forEach(el=>{let pick=trip.includes(+el.dataset.node);el.classList.toggle('picked',pick);el.setAttribute('aria-label',el.textContent+'，'+(pick?'已选':'未选')+'，查看介绍')});
$('#routeTitle').textContent=preset===-1?'自选行程':titles[preset];
renderAgenda();
$('#why').textContent=(reasons[preset]||'')+(a.length>3?'市区已选超过三项，建议分天游览。':'')+(b?'高洞庙位于蓬溪县明月镇，建议为往返单独留一天。':a.length&&preset===-1?'市区参考顺序，可按出发地和场馆开放安排调整。':a.length?'':'还没有选择地点。')+(a.length||b?localMap?' 市区驾车估算不含游览和停车时间。':' 未计算实时车程。':'');
showChanges();syncAtlas();syncSchedule();syncRiver();try{localStorage.setItem(key,JSON.stringify(trip))}catch{storage=false}$('#memory').textContent=storage?'行程仅存于当前浏览器。':'浏览器未能保存，离开前可下载文本。';
if(!$('#place').hidden)detail()}
function jump(el){el.scrollIntoView({block:'start'});el.focus({preventScroll:true})}
function resetPlaces(i=1){savedOnly=false;filter=0;selected=i;$('#find').value='';$('#area').value='0';showTheme();results()}
function go(i){resetPlaces(i);jump($('#place'))}
$('#filters').onclick=e=>{
 if(!e.target.hasAttribute('data-tag'))return;
 filter=+e.target.dataset.tag;$('#find').value='';$('#area').value='0';selected=filter?places.findIndex(p=>p.cat===filter):1;
 showTheme();results();$('[data-tag="'+filter+'"]').focus({preventScroll:true});
};
$('#onlySaved').onclick=()=>{savedOnly=!savedOnly;results()};
$('#results').onclick=e=>{
 if(e.target.hasAttribute('data-save-key')){favorite(e.target);return}
 const add=e.target.closest('[data-add]'),item=e.target.closest('[data-place]');
 if(add){toggle(+add.dataset.add);return}
 if(!item)return;
 selected=+item.dataset.place;all('[data-place]').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.place===selected));detail();jump($('#place'));
};
$('#reset').onclick=()=>resetPlaces();
$('#all').onclick=()=>{resetPlaces();jump($('#filters'));$('#find').focus({preventScroll:true})};
$('#find').oninput=()=>{if(filter){filter=0;showTheme()}results()};
$('#area').onchange=results;
all('[data-go]').forEach(el=>el.onclick=()=>go(+el.dataset.go));
all('[data-clear]').forEach(el=>el.addEventListener('click',()=>resetPlaces()));
const audiences=['江边散步、街巷寻味','第一次来遂宁的游客','有两天时间的古建爱好者','观音文化与古建爱好者','带孩子找两片荷叶的家庭','喜欢逛展、散步的游客'];
const reminders=['夏日江面日照强，岛上散步留意防晒。','先查博物馆当日开放安排，再定出发时间。','第二天专程去蓬溪，提前核实高洞庙入口和返程交通。','灵泉寺上寺有登高路段，雨天留意台阶。','荷花花期随天气变化，出发前先看花讯。','强降雨时避开临水栈道，逛展前请先查馆讯。'];
const routeStops=i=>routes[i].map(id=>places[id].short).join(' → ');
$('#presets').innerHTML=titles.map((name,i)=>{
 const image=['city','p1','p5','hill','lotus','museum'][i]+(i===2?'.png':'.jpg');
 return '<article class="routeCard"><div class="side"><img src="media/'+image+'" alt="" loading="lazy"></div><div class="routeText"><h3><span>'+dayNames[days[i]]+'</span>'+name+'</h3><p class="stops">'+routeStops(i)+'</p><p>'+reasons[i]+'</p><details><summary>出行提示</summary><p>适合'+audiences[i]+'。'+reminders[i]+'</p></details></div><div class="choices"><button data-preset="'+i+'">选用路线</button>'+star('r'+i,name)+'<button data-export="'+i+'">导出路线</button><button data-copy="'+i+'">复制</button></div></article>';
}).join('');
function dayFilter(n,keep=false){
 day=n;if(!keep)routeSavedOnly=false;
 $('#savedRoutes').setAttribute('aria-pressed',routeSavedOnly);
 all('[data-days]').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.days===n));
 all('.routeCard').forEach((el,i)=>el.hidden=(!!n&&days[i]!==n)||(routeSavedOnly&&!saved.has('r'+i)));
 $('#noRoutes').hidden=!!$('.routeCard:not([hidden])');
}
$('#savedRoutes').onclick=()=>{routeSavedOnly=!routeSavedOnly;dayFilter(day,true)};
all('#presets .star').forEach(el=>el.onclick=()=>favorite(el));
all('[data-export]').forEach(el=>el.onclick=()=>{const i=+el.dataset.export;downloadText(tripText(i),titles[i])});
all('[data-copy]').forEach(el=>el.onclick=()=>copyText(tripText(+el.dataset.copy)));
function viewRoute(i){dayFilter(days[i]);const btn=$('[data-preset="'+i+'"]');btn.closest('article').scrollIntoView({block:'center'});btn.focus({preventScroll:true})}
all('[data-days]').forEach(el=>el.onclick=()=>dayFilter(+el.dataset.days));
all('[data-route-view]').forEach(el=>el.onclick=e=>{e.preventDefault();viewRoute(+el.dataset.routeView)});
$('#nodes').innerHTML=[0,6,1,2,3,4,5].map(i=>(i===0?'<div>遂宁市区</div>':i===5?'<div>蓬溪县</div>':'')+'<span class=placeRow><button data-node="'+i+'">'+places[i].short+'</button>'+anchor(map(places[i]),'高德')+'</span>').join('');all('[data-node]').forEach(el=>{
 const id=+el.dataset.node;
 el.onclick=()=>go(id);
 el.nextElementSibling.setAttribute('aria-label','在高德地图搜索'+places[id].name+'（新窗口）');
});
all('[data-preset]').forEach((el,i)=>el.onclick=()=>{if(String(trip)===String(routes[i])){jump($('#mine'));return;}remember();trip=routes[i].slice();render();LoopesUI.toast.success('已换为「'+titles[i]+'」，点右侧行程查看',1400)});
$('#undo').onclick=()=>{if(!previous)return;trip=previous;previous=null;change='' ;render();$('#all').focus({preventScroll:true});LoopesUI.toast.success('已撤销更改',1600)};
$('#flip').onclick=()=>{remember();trip=trip.filter(i=>i!==5).reverse().concat(trip.includes(5)?[5]:[]);render();LoopesUI.toast.success('已反转市区顺序',1300)};
function tripText(i=-1){
 const items=i===-1?trip:routes[i];
 const info=i===-1?[$('#routeTitle').textContent,$('#why').textContent,change]:[titles[i],reasons[i],reminders[i]];
 return ['慢游遂宁  /  '+info[0],info[1],info[2],...(i===-1?scheduleLines():[]),...(i===-1&&driveSummary?[driveSummary+"（仅计市区固定地点，不含蓬溪往返）"]:[]),'开放、票务与道路请核实当天公告。寺院内请遵守参访及摄影提示。','',...items.map((n,j)=>{let p=places[n];return (n===5?'蓬溪专程':(j+1)+' · 市区')+'  '+p.name+(i===-1&&checked.has(n)?'［已到访 · 手动打卡］':'')+'（'+p.area+'）\n'+p.action+'\n'+p.note+'\n高德搜索词　'+p.query+'\n'+map(p)+'\n'+p.refs.map(j=>sources[j].join('　')).join('\n')+'\n'})].join('\r\n');}
$('#save').onclick=()=>{if(trip.length)downloadText(tripText(),'我的行程')};
function downloadText(txt,title){let url=URL.createObjectURL(new Blob(['\ufeff',txt],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='慢游遂宁-'+title+'.txt';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),15000)};
$('#faq').innerHTML=faq.map(([title,t],i)=>'<section class="loopes-accordion__item"><button class="loopes-accordion__header" aria-expanded="false" aria-controls="faq'+i+'">'+title+'<span class="loopes-accordion__icon" aria-hidden="true">⌄</span></button><div id="faq'+i+'" aria-hidden="true" class="loopes-accordion__body"><div class="loopes-accordion__body-inner">'+t+'</div></div></section>').join('');LoopesUI.accordion('#faq');
function syncFAQ(){all('.loopes-accordion__item').forEach(el=>{const active=el.classList.contains('active');el.querySelector('button').setAttribute('aria-expanded',active);let box=el.querySelector('.loopes-accordion__body');box.setAttribute('aria-hidden',!active);if(active)box.style.maxHeight=box.scrollHeight+'px'})}$('#faq').addEventListener('click',syncFAQ);window.addEventListener('resize',syncFAQ);
$('#bibliography').innerHTML='<ul>'+sources.map(s=>'<li>'+anchor(s[1],s[0])+'</li>').join('')+'</ul>';
$('#filmSources').innerHTML=[11,12,13,14].map((i,k)=>anchor(media[i][2],['夜景到日出','灵泉寺','广德寺','圣莲岛'][k])).join('');
$('#photoSources').innerHTML='<ul>'+media.map(([name,author,url])=>'<li>'+anchor(url,name+'　'+author)+'</li>').join('')+'</ul>';
/*MAP*/
/*PLAYER*/
/*JOURNEY*/
/*ALBUM*/
/*SCHEDULE*/
/*SHARE*/
/*RIVER*/
showTheme();results();render();
})();
