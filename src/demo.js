(()=>{
'use strict';
const $=q=>document.querySelector(q), all=q=>Array.from(document.querySelectorAll(q));
const sources=/*SOURCES*/[];
const places=/*PLACES*/[];
const themes=['全部','观音文化与佛寺','山水公园','博物馆与科普','遂宁味道','古迹与人文','乡村与休闲'];
const districts=['全部区域','船山区','安居区','蓬溪县','大英县','射洪市'];
const ranked=[1,2,3,0,6,...places.map((_,i)=>i).filter(i=>i>=7||i===5||i===4)];
const mapAreas=/*MAP_AREAS*/{}.areas;
const routeMedia=/*ROUTE_MEDIA*/[];
const routes=routeMedia.map(r=>r.stops);
const media=/*MEDIA*/[];
const placeMedia=/*PLACE_MEDIA*/{};
const titles=routeMedia.map(r=>r.title);
const days=[1,2,3,2,2,1,2,2,2,2], dayNames=['全部','半日','一日','两日'];
const reasons=['先在江心散步，把寻味留给回到市区的时候。','先看城西的古寺，再到河东看宋瓷。最后去江心看两岸。','第一天看古寺、宋瓷和江景，第二天去蓬溪看石刻。','广德寺和灵泉寺隔江相望。把登山放在后段，留意体力和返程时间。','先找瓷罐上的荷叶，再去岛上找真荷。建议在 6 至 8 月赏荷。','离开博物馆，到观音湖畔走走。这条线路不依赖花期。','先在海龙村看乡村展陈，再去七彩明珠走绿道。','从蓬溪的纪念公园出发，去高峰山和宝梵寺访古。','从古盐井走到宋井桃源，傍晚可沿郪江散步。','从子昂故里和文宗苑读诗，再到三线城了解工业历史。'];
let previous=null,change='';
function remember(){previous={trip:trip.slice(),planDays};planDays=null;change=''}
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
const faq=[['第一次来，怎样选路线？','想用半天看看城市，可以先到圣莲岛走走，再去找一份遂宁小吃。留一整天，可以先去广德寺，再到宋瓷博物馆和圣莲岛。路线按主题编排，先查场馆公告和交通，再定出发时间。'],['为什么高洞庙单独安排？','高洞庙在蓬溪县明月镇。若行程还包括遂宁市区，建议分两天走。它的古建筑与石刻值得单独看。出发前请核实具体入口、道路和返回市区的交通。'],['遇到闭馆、下雨或同行人不方便走台阶怎么办？','在“我的行程”里，可以点“如果遇到闭馆”或“想少走山路”替换相应站点，也可以直接移除。雨天减少江边活动，先核实室内场馆是否开放。寺院的台阶、坡道和无障碍入口尚未实测，请提前咨询现场管理方。'],['在遂宁，怎么了解观音文化？','可以从隔江相望的广德寺和灵泉寺入手。地方上流传着观音三姐妹的故事，听讲解时请把民间传说和有文物记录的历史分开。'],['寺院里可以拍照吗？','请先看现场提示，拿不准就问工作人员。禁止摄影处收起相机，不对着礼佛者或僧众拍摄。轻声慢行，不触摸石刻，不擅入未开放区域。'],['断网以后还能用吗？','把网页和同目录的 media 文件夹一起存在设备上，可离线查阅、选地点和导出行程。查地图和查看官方资料需要联网。行程只尝试保存在当前浏览器，换设备前建议另存文本。']];
const key='suining.walk.v1';let selected=null,filter=0,trip=routes[1].slice(),storage=true;
try{const x=JSON.parse(localStorage.getItem(key));if(Array.isArray(x)&&x.every(i=>Number.isInteger(i)&&i>=0&&i<places.length))trip=[...new Set(x)]}catch{storage=false}
const planKey='suining.plan-days.v1';let planDays=null;
function readPlanDays(value,order){
 if(!Array.isArray(value)||value.length<1||value.length>3||!value.every(ids=>Array.isArray(ids)&&ids.length>=1&&ids.length<=4&&ids.every(i=>Number.isInteger(i)&&!!places[i]&&places[i].district===places[ids[0]]?.district)))return null;
 const flat=value.flat();return flat.length===order.length&&flat.every((i,j)=>i===order[j])?value:null;
}
try{planDays=readPlanDays(JSON.parse(localStorage.getItem(planKey)),trip)}catch{}
function stopLabel(id,index){
 const dayIndex=planDays?.findIndex(ids=>ids.includes(id));
 return planDays?'第 '+(dayIndex+1)+' 天 · 第 '+(planDays[dayIndex].indexOf(id)+1)+' 站':'第 '+(index+1)+' 站';
}
const savedKey='suining.saved.v1';
let saved=new Set(),savedOnly=false,routeSavedOnly=false,day=0;
try{const x=JSON.parse(localStorage.getItem(savedKey));if(Array.isArray(x))saved=new Set(x.filter(validFavorite))}catch{storage=false}
function validFavorite(k){return typeof k==='string'&&/^[pr]\d+$/.test(k)&&+k.slice(1)<(k[0]==='p'?places.length:routes.length)}
function star(key,name){return '<button class="star" data-save-key="'+key+'" aria-pressed="'+saved.has(key)+'" aria-label="收藏'+name+'">'+starText(key)+'</button>'}
function starText(key){return saved.has(key)?'★ 已收藏':'☆ 收藏'}
function favorite(el){
 const key=el.dataset.saveKey,add=!saved.has(key);
 if(add)saved.add(key);else saved.delete(key);
 persist('saved',savedKey,[...saved]);updateProfilePanel();
 refreshStars();
 if(savedOnly&&key[0]==='p'){results();if(!$('#visit').hidden)$('#onlySaved').focus({preventScroll:true})}
 if(routeSavedOnly&&key[0]==='r'){dayFilter(day,true);$('#savedRoutes').focus({preventScroll:true})}
 LoopesUI.toast.success((add?'已收藏':'已取消收藏')+(storage?'':'，仅本次浏览有效'),1200);
}
const count=LoopesUI.badge.init('#count');
function anchor(url,label){return '<a href="'+url+'" rel="noopener noreferrer" target="_blank">'+label+' ↗</a>'}
function map(p){return 'https://uri.amap.com/search?keyword='+encodeURIComponent(p.query)+'&city='+encodeURIComponent('遂宁')+'&src=suining_walk&callnative=0'}
$('#filters').innerHTML=themes.map((s,i)=>'<button data-tag="'+i+'">'+s+'</button>').join('');
const showTheme=()=>all('[data-tag]').forEach(btn=>btn.setAttribute('aria-pressed',+btn.dataset.tag===filter));
// A new scene is only revealed once its local photograph is ready.
const landscapes=[
 ['city.jpg','遂宁景点','从江边古寺走到盐乡、田园和诗人故里。','50% 48%'],
 ['1.jpg','观音文化','城西看圣旨坊，河东望观音阁。','50% 44%'],
 ['3.jpg','山水公园','沿观音湖散步，也可以去各区县的湖畔或公园走走。','50% 21%'],
 ['museum.jpg','博物馆与科普','看宋瓷、汉陶、地质化石和地方历史。','50% 66%'],
 ['p4.jpg','遂宁味道','从船山呙凉粉到大英卓筒鸡，按区县市找一口当地味。','58% 49%'],
 ['ink.png','蓬溪高洞庙','从遂宁出发，另留一天去明月镇看古建与石刻。','88% 90%']
];
const scenery=$('#scenery');
let activeScene=0,visiblePlaces=9;
function setLandscape(id){
 if(activeScene===id)return;
 activeScene=id;
 const [file,title,line,position]=landscapes[id]??landscapes[0];
 const heading=id>5?themes[id-1]:title;
 $('#visit').dataset.scene=id;
 $('#visit h2').textContent=heading;
 $('#visit .banner p').textContent=id>5?'按地区查找想去的地点，出发前看看参观提示。':line;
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
 return [p.name,p.short,p.note,p.desc,p.body,p.area,p.query,p.key,districts[p.district],themes[p.cat]].join(' ').toLowerCase().includes(q);
}
function addedText(i){return trip.includes(i)?'✓ 已加入':'＋ 加入行程'}
const hints=['夏季赏荷','殿内摄影先问询','登高有台阶','先查当日馆讯','含黄芥末','蓬溪单独安排','雨天留意水位'];
function placeArt(i,eager=false){
 return placeCoverArt(i,eager)+mediaControls(i);
}
function placeCoverArt(i,eager=false){
 const p=places[i], m=placeMedia[i];
 const placeholder='<div class="placeIndex" '+(m?'hidden ':'')+'data-district="'+p.district+'"><span>'+districts[p.district]+'　/　'+themes[p.cat]+'</span><b>'+p.short+'</b><small>'+(m?'插画暂未加载':p.grade?p.grade+' · 2025 年名录':'旅游指南')+'</small></div>';
 return m?placeholder+'<img class="placeCover" loading="'+(eager?'eager':'lazy')+'" decoding="async" src="media/'+escapeMedia(m.photo)+'" alt="'+escapeMedia(coverLabel(i))+'"><span class="illustration-label" aria-hidden="true">示意图</span>':placeholder;
}
const foodIds=places.flatMap((p,i)=>p.cat===4?[i]:[]);
let foodRegion=0, detailPage=null;
function placeRegion(p){return p.cat===4&&!p.area.startsWith(districts[p.district])?districts[p.district]+' · '+p.area:p.area}
function placeCard(i,foodPage=false){
 const p=places[i],temple=i===1||i===2;
 const action=(foodPage?'data-food':'data-place')+'="'+i+'" aria-controls="place" aria-expanded="'+(i===selected&&detailPage===(foodPage?'eat':'visit'))+'"';
 return '<article class="spot'+(i===5?' countyStop':temple?' templeStop':'')+'"'+(p.cat===4?' data-food-card':'')+'><div class="photo">'+placeArt(i)+(temple?'<span class="templeInscription" aria-hidden="true">'+p.short+'</span>':'')+'</div><div class="spotText"><span class="region">'+placeRegion(p)+'</span><h3>'+p.short+'</h3><p>'+p.desc+'</p>'+(p.cat===4&&!hints[i]?'':'<small>'+(hints[i]??(p.grade?'2025 年名录 · '+p.grade:themes[p.cat]))+'</small>')+'<div class="buttons"><button '+action+' aria-label="查看'+p.short+'详情">看详情 →</button>'+star('p'+i,p.short)+'<button data-add="'+i+'" aria-pressed="'+trip.includes(i)+'">'+addedText(i)+'</button></div></div></article>';
}
function results(append=false){
 if(!append){visiblePlaces=9;if(detailPage==='visit')clearDetail()}
 $('#onlySaved').setAttribute('aria-pressed',savedOnly);
 $('#empty').textContent=savedOnly?'未找到符合条件的收藏。点击重置，查看全部地点。':'未找到相关地点，可以换个词，或点击重置。';
 const q=$('#find').value.trim().toLowerCase(), area=+$('#area').value;
 all('[data-district-pick]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.districtPick===area));
 const ids=ranked.filter(i=>(!savedOnly||saved.has('p'+i))&&(!filter||places[i].cat===filter)&&(!area||area===places[i].district)&&matchesPlace(i,q));
 setLandscape(ids.length===1&&ids[0]===5?5:filter>4?filter+1:filter);
 if(q)ids.sort((i,j)=>Number(places[j].name.includes(q))-Number(places[i].name.includes(q)));
 if(detailPage==='visit'&&!ids.includes(selected))clearDetail();
 $('#empty').hidden=!!ids.length;$('#results').hidden=!ids.length;
 $('#nResult').textContent='共 '+ids.length+' 项';
 $('#morePlaces').hidden=ids.length<=visiblePlaces;
 $('#moreButton').textContent='显示更多 · 还剩 '+Math.max(0,ids.length-visiblePlaces)+' 项';
 all('#results .templeInscription').forEach(el=>artObserver.unobserve(el));
 $('#results').innerHTML=ids.slice(0,visiblePlaces).map(i=>placeCard(i)).join('');
 all('#results .templeInscription').forEach(el=>artObserver.observe(el));
 detail();
}
function detail(){
 const panel=$('#place');panel.hidden=selected===null;
 if(panel.hidden)return;
 const p=places[selected];$('#motif').innerHTML=placeArt(selected);$('#motif').classList.toggle('smallPhoto',selected===5);
 $('#detail').innerHTML='<div class="byline">'+placeRegion(p)+'　/　'+themes[p.cat]+'</div><h3>'+p.name+'</h3><p>'+p.body+'</p><p class="foot">'+p.note+'</p><div class="links"><button class="loopes-btn loopes-btn--primary" id="toggle">'+(trip.includes(selected)?'从行程移除':'加入行程 ＋')+'</button>'+star('p'+selected,p.short)+(p.cat!==4?'<button class="plain" id="onMap">分区地图</button>':'')+anchor(map(p),p.cat===4?'高德搜美食':'高德搜地点')+''+p.refs.map((i,j)=>anchor(sources[i][1],j===0?'查看出处':sources[i][0])).join('')+'<button class="plain" id="closePlace">收起详情 ↑</button></div>'+detailMedia(selected);
 if($('#onMap'))$('#onMap').onclick=()=>locateStop(selected);
 $('#toggle').onclick=()=>{toggle(selected);$('#toggle').focus({preventScroll:true})};
 $('#detail .star').onclick=e=>favorite(e.currentTarget);
 $('#closePlace').onclick=()=>{
  const food=detailPage==='eat';
  const trigger=$(food?'#foodResults [data-food="'+selected+'"]':'#results [data-place="'+selected+'"]');
  clearDetail();
  const target=trigger||$(food?'[data-food-region][aria-pressed=true]':'#filters');
  focusPage(target);target.scrollIntoView({block:'center',behavior:'instant'});
 };
}
function clearDetail(){
 selected=null;detailPage=null;$('#place').hidden=true;
 all('[data-place][aria-expanded=true],[data-food][aria-expanded=true]').forEach(el=>el.setAttribute('aria-expanded','false'));
}
function openPlace(id,page='visit'){
 const food=page==='eat', grid=$(food?'#foodResults':'#results'), panel=$('#place');
 selected=id;detailPage=page;
 all('#results [data-place],#foodResults [data-food]').forEach(el=>{
  const expanded=grid.contains(el)&&Number(food?el.dataset.food:el.dataset.place)===id;
  el.setAttribute('aria-expanded',expanded);
 });
 if(panel.nextElementSibling!==grid)grid.before(panel);
 detail();jump(panel,$('#detail h3'));
}
function showFoods(){
 const ids=foodIds.filter(i=>!foodRegion||places[i].district===foodRegion);
 all('[data-food-region]').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.foodRegion===foodRegion));
 $('#foodCount').textContent='共 '+ids.length+' 项';
 $('#foodResults').innerHTML=ids.map(i=>placeCard(i,true)).join('');
}
$('#foodRegions').innerHTML=districts.map((area,i)=>'<button data-food-region="'+i+'">'+(i?area:'全部美食')+'</button>').join('');
$('#foodRegions').onclick=e=>{
 const btn=e.target.closest('[data-food-region]');if(!btn)return;
 if(foodRegion===+btn.dataset.foodRegion)return;
 foodRegion=+btn.dataset.foodRegion;if(detailPage==='eat')clearDetail();showFoods();
};
$('#moreButton').onclick=()=>{const start=visiblePlaces;visiblePlaces+=9;results(true);all('[data-place]')[start]?.focus()};
const selectArea=$('#area');
selectArea.insertAdjacentHTML('beforeend',districts.slice(1).map((d,i)=>'<option value="'+(i+1)+'">'+d+'</option>').join(''));
const districtLines=['沿涪江逛古寺','田园和诗词','古建与乡野','盐井与湖畔','诗歌与地质'];
$('#districtTabs').innerHTML=districts.slice(1).map((d,i)=>'<button data-district-pick="'+(i+1)+'" aria-pressed="false"><small>0'+(i+1)+'</small><strong>'+d+'</strong><span>'+districtLines[i]+'</span></button>').join('');
all('[data-district-pick]').forEach(b=>b.onclick=()=>{selectArea.value=b.getAttribute('aria-pressed')==='true'?0:b.dataset.districtPick;results()});
function toggle(i){remember();const adding=!trip.includes(i);trip=adding?trip.concat(i):trip.filter(n=>n!==i);render();LoopesUI.toast.success(adding?'已加入行程，现有 '+trip.length+' 项':'已移除，行程还有 '+trip.length+' 项',1800)}
function render(save=true){const preset=planDays?-1:routes.findIndex(x=>String(x)===String(trip));$('#undo').hidden=!previous;count.setCount(trip.length);$('.bag').setAttribute('aria-label','我的行程，'+trip.length+' 个地点');$('#flip').hidden=trip.length<2;$('#save').disabled=!trip.length;
$('#copy').disabled=!trip.length;
all('[data-add]').forEach(el=>{const id=+el.dataset.add;el.textContent=addedText(id);el.setAttribute('aria-pressed',trip.includes(id))});
all('[data-preset]').forEach((el,i)=>{el.setAttribute('aria-pressed',i===preset);el.textContent=i===preset?'当前行程 ✓':'选用路线';el.closest('.routeCard').classList.toggle('selected',i===preset)});
$('#routeTitle').textContent=planDays?'遂宁 '+planDays.length+' 日行程':preset===-1?'自选行程':titles[preset];
renderAgenda();
$('#why').textContent=planDays?'已保留每天的安排。增删或调整站序后，时间试排会改按区县分组，可撤销。':reasons[preset]||(trip.length?'时间试排按区县分组。跨区交通和开放时间请提前核对。':'还没有选择地点。');
showChanges();syncAtlas();syncSchedule();syncRiver();if(save)persistTrip();showStorage();updateProfilePanel();
if(!$('#place').hidden)detail()}
function resetPlaces(area=0,theme=0){savedOnly=false;filter=theme;$('#find').value='';$('#area').value=area;showTheme();results()}
function go(i){
 const p=places[i];resetPlaces(p.district,p.cat===4?4:0);
 while(!$('#results [data-place="'+i+'"]')&&!$('#morePlaces').hidden){visiblePlaces+=9;results(true)}
 openPlace(i);
}
$('#filters').onclick=e=>{
 if(!e.target.hasAttribute('data-tag'))return;
 filter=+e.target.dataset.tag;
 showTheme();results();$('[data-tag="'+filter+'"]').focus({preventScroll:true});
};
$('#onlySaved').onclick=()=>{savedOnly=!savedOnly;results()};
function clickCard(e){
 const favoriteButton=e.target.closest('[data-save-key]');
 if(favoriteButton){favorite(favoriteButton);return}
 const add=e.target.closest('[data-add]');
 if(add){toggle(+add.dataset.add);return}
 const item=e.target.closest('[data-place],[data-food]');
 if(!item)return;
 if(item.hasAttribute('data-food'))openPlace(+item.dataset.food,'eat');else openPlace(+item.dataset.place);
}
$('#results').onclick=clickCard;$('#foodResults').onclick=clickCard;
$('#reset').onclick=()=>resetPlaces();
$('#all').onclick=()=>{resetPlaces();jump($('#filters'));$('#find').focus({preventScroll:true})};
$('#find').oninput=()=>results();
$('#area').onchange=()=>results();
const audiences=['江边散步、街巷寻味','第一次来遂宁的游客','有两天时间的古建爱好者','观音文化与古建爱好者','带孩子找两片荷叶的家庭','喜欢逛展、散步的游客','亲子与乡村研学','古迹爱好者','喜欢了解盐业和田园的游客','喜欢诗歌和工业史的游客'];
const reminders=['夏日江面日照强，岛上散步留意防晒。','先查博物馆当日开放安排，再定出发时间。','第二天专程去蓬溪，提前核实高洞庙入口和返程交通。','灵泉寺上寺有登高路段，雨天留意台阶。','荷花花期随天气变化，出发前先看花讯。','强降雨时避开临水栈道，逛展前请先查馆讯。','各站分布在不同片区。先查路况与场馆开放。','山路留足时间，寺内壁画参观和拍摄请先询问。','景区活动与花期有季节性，请查看当天公告。','出发前核实展馆开放与预约安排。'];
const routeStops=i=>routes[i].map(id=>places[id].short).join(' → ');
$('#presets').innerHTML=titles.map((name,i)=>{
 return '<article class="routeCard"><div class="side imageFrame">'+routeArt(i)+'</div><div class="routeText"><h3><span>'+dayNames[days[i]]+'</span>'+name+'</h3><p class="stops">'+routeStops(i)+'</p><p>'+reasons[i]+'</p><details><summary>出行提示</summary><p>适合'+audiences[i]+'。'+reminders[i]+'</p></details></div><div class="choices"><button data-preset="'+i+'">选用路线</button>'+star('r'+i,name)+'<button data-export="'+i+'">导出路线</button><button data-copy="'+i+'">复制</button></div></article>';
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
function viewRoute(i){dayFilter(days[i]);const btn=$('[data-preset="'+i+'"]');jump(btn.closest('article'),btn,'center')}
all('[data-days]').forEach(el=>el.onclick=()=>dayFilter(+el.dataset.days));
all('[data-route-view]').forEach(el=>el.onclick=e=>{if(!plainClick(e))return;e.preventDefault();viewRoute(+el.dataset.routeView)});
all('[data-preset]').forEach((el,i)=>el.onclick=()=>{if(!planDays&&String(trip)===String(routes[i])){jump($('#mine'));return;}remember();trip=routes[i].slice();render();LoopesUI.toast.success('已换为「'+titles[i]+'」，从顶部“行程”查看',1400)});
$('#undo').onclick=()=>{if(!previous)return;({trip,planDays}=previous);previous=null;change='' ;render();$('#all').focus({preventScroll:true});LoopesUI.toast.success('已撤销更改',1600)};
$('#flip').onclick=()=>{remember();trip=trip.slice().reverse();render();LoopesUI.toast.success('已反转行程顺序',1300)};
function tripText(i=-1){
 const items=i===-1?trip:routes[i];
 const info=i===-1?[$('#routeTitle').textContent,$('#why').textContent,change]:[titles[i],reasons[i],reminders[i]];
 return ['慢游遂宁  /  '+info[0],info[1],info[2],...(i===-1?scheduleLines():[]),...(i===-1&&driveSummary?[driveSummary+"（不含游览和停车）"]:[]),'开放、票务与道路请核实当天公告。寺院内请遵守参访及摄影提示。','',...items.map((n,j)=>{let p=places[n];return ((i===-1&&planDays?stopLabel(n,j):j+1)+' · '+districts[p.district])+'  '+p.name+(i===-1&&checked.has(n)?'［已到访 · 手动打卡］':'')+'（'+p.area+'）\n'+p.action+'\n'+p.note+'\n高德搜索词　'+p.query+'\n'+map(p)+'\n'+p.refs.map(j=>sources[j].join('　')).join('\n')+'\n'})].join('\r\n');}
$('#save').onclick=()=>{if(trip.length)downloadText(tripText(),'我的行程')};
function downloadText(txt,title){let url=URL.createObjectURL(new Blob(['\ufeff',txt],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='慢游遂宁-'+title+'.txt';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),15000)};
$('#faq').innerHTML=faq.map(([title,t],i)=>'<section class="loopes-accordion__item"><button class="loopes-accordion__header" aria-expanded="false" aria-controls="faq'+i+'">'+title+'<span class="loopes-accordion__icon" aria-hidden="true">⌄</span></button><div id="faq'+i+'" aria-hidden="true" class="loopes-accordion__body"><div class="loopes-accordion__body-inner">'+t+'</div></div></section>').join('');LoopesUI.accordion('#faq');
function syncFAQ(){all('.loopes-accordion__item').forEach(el=>{const active=el.classList.contains('active');el.querySelector('button').setAttribute('aria-expanded',active);let box=el.querySelector('.loopes-accordion__body');box.setAttribute('aria-hidden',!active);if(active)box.style.maxHeight=box.scrollHeight+'px'})}$('#faq').addEventListener('click',syncFAQ);window.addEventListener('resize',syncFAQ);
$('#bibliography').innerHTML='<ul>'+sources.map(s=>'<li>'+anchor(s[1],s[0])+'</li>').join('')+'</ul>';
$('#photoSources').innerHTML='<ul>'+media.map(([name,author,url])=>'<li>'+anchor(url,name+'　'+author)+'</li>').join('')+'</ul>';
/*MAP*/
/*NAVIGATION*/
/*PLAYER*/
/*JOURNEY*/
/*ALBUM*/
/*SCHEDULE*/
/*RIVER*/
/*ACCOUNT*/
/*SHARE*/
/*PLACE_MEDIA_UI*/
/*AI_GUIDE*/
initAtlas();showTheme();results();showFoods();render(false);initNavigation();restoreAccount();
})();
