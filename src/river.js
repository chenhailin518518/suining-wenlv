// The painted scene covers five city landmarks. Other routes use real photos in stop order.
const regionRoutes=[[3,1,5],[6],[7],[8],[9]];
function areaSketch(selected=0){
 const colors=['#c1d7b8','#dfdbab','#b6d8d6','#e7cea5','#b1c9af'];
 return '<svg viewBox="0 0 760 490" preserveAspectRatio="none" aria-hidden="true">'+mapAreas.map(a=>
  '<path data-area-shape="'+a.id+'" class="'+(a.id===selected?'picked':'')+'" fill="'+colors[a.id-1]+'" d="'+a.shape+'"/>').join('')+'</svg>'+
  mapAreas.map(a=>'<button aria-pressed="'+(a.id===selected)+'" data-sketch-area="'+a.id+'" style="--x:'+a.label[0]/7.6+'%;--y:'+a.label[1]/4.9+'%">'+a.name+'</button>').join('');
}
const syncRiver=(()=>{
 const landmarks=new Map([
  [1,[18,71,'进了山门，留意圣旨坊的屋檐。沿中轴慢慢走，再到碑亭读一读碑文。']],
  [2,[86,37,'从山脚沿石阶往上走，古柏间能看见观音阁。雨后石阶湿滑，给下山多留点时间。']],
  [3,[59,19,'在展厅里找一片荷叶。龙泉窑青釉荷叶盖罐的盖沿，像刚被风吹起的一角。']],
  [0,[52,58,'站在岛上，两岸的楼和山都看得见。夏天沿荷塘走，低头看看荷叶上滚动的水珠。']],
  [6,[26,35,'沿水边的栈道慢走，找一处能望见对岸的地方。傍晚适合拍倒影。']]
 ]);
 const pins=$('#riverPins'),line=$('#riverPath'),pic=$('#riverPhoto'),use=$('#riverUse'),tabs=$('#riverTabs');
 const areas=$('#riverAreas'),overview=$('#riverOverview'),stopsPanel=$('#riverStops');
 let region=0,route=-2,current=1,lastLine='',lastLayout='';
 const ids=()=>region===0?[]:route===-1?trip:routes[route];
 const label=id=>id===6?'观音湖':places[id].short;
 areas.innerHTML=['全市总览',...districts.slice(1),'我的行程'].map((d,i)=>'<button data-river-area="'+i+'">'+d+'</button>').join('');
 overview.innerHTML=areaSketch()+'<span class="mapNorth" aria-hidden="true">北 ↑</span>';
 const overviewLinks=$('#riverOverviewItems');
 overviewLinks.innerHTML=mapAreas.map(a=>{
  const id=routeMedia[regionRoutes[a.id-1][0]].cover;
  return '<button data-river-preview="'+a.id+'"><img loading="lazy" src="media/'+placeMedia[id].photo+'" alt=""><span><strong>'+a.name+'</strong><small>'+places[id].short+'</small></span><i aria-hidden="true">›</i></button>';
 }).join('');
 for(const [id,[x,y]] of landmarks){
  const b=document.createElement('button');b.dataset.riverPin=id;b.style.left=x+'%';b.style.top=y+'%';
  b.setAttribute('aria-label',places[id].short+'，看示意图');b.innerHTML='<i></i><span>'+label(id)+'</span>';
  b.onclick=()=>choose(id);pins.append(b);
 }
 function trace(order){
  const path=order.map((id,i)=>{
   const [x,y]=landmarks.get(id);
   if(!i)return 'M'+x*9+' '+y*6;
   const [a,b]=landmarks.get(order[i-1]);
   return 'Q'+(a+x)*4.5+' '+((b+y)*3-44)+' '+x*9+' '+y*6;
  }).join(' ');
  if(lastLine===path)return;
  lastLine=path;
  [line,$('#riverUnder')].forEach(p=>p.setAttribute('d',path));
  line.getAnimations().forEach(animation=>animation.cancel());
  if(!reduced.matches&&order.length>1)line.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:950,easing:'ease-out'});
 }
 function display(){
  const p=places[current],m=placeMedia[current],included=trip.includes(current),hasStop=region!==0&&(region!==6||trip.length>0);
  $('.riverLeaf').hidden=!hasStop;
  if(!hasStop)return;
  all('[data-river-pin], [data-river-stop]').forEach(b=>b.setAttribute('aria-pressed',+(b.dataset.riverPin??b.dataset.riverStop)===current));
  all('[data-way]').forEach(b=>b.setAttribute('aria-current',+b.dataset.way===current?'location':'false'));
  if(pic.dataset.id!==String(current)){
   pic.dataset.id=current;pic.src='media/'+m.photo;pic.alt=coverLabel(current);pic.classList.toggle('pottery',current===3);
   const controls=$('#riverMedia');
   controls.innerHTML=photoButton(current);
   const labelText=document.createElement('span');labelText.textContent='看大图';controls.querySelector('.photoEntry').append(labelText);
   if(!reduced.matches)pic.animate([{opacity:.45,transform:'scale(1.035)'},{opacity:1,transform:'scale(1)'}],{duration:440,easing:'ease-out'});
  }
  $('#riverPost').hidden=!landmarks.has(current);
  $('#riverName').textContent=p.short;$('#riverBank').textContent=p.area;
  $('#riverHint').textContent=region===1&&landmarks.has(current)?landmarks.get(current)[2]:p.desc;
  $('#riverTime').textContent='计划停留 '+clock.stay[current]+' 分钟';
  $('#riverAdd').textContent=included?'移出行程':'＋ 加入行程';$('#riverAdd').setAttribute('aria-pressed',included);
 }
 function choose(id){
  current=id;display();
  if(!reduced.matches&&region===1){
   const dot=$('[data-river-pin="'+id+'"] i');
   dot?.animate([{boxShadow:'0 0 0 0 #fff5ba'},{boxShadow:'0 0 0 25px #fff5ba00'}],{duration:800});
  }
 }
 function sync(){
  const order=ids(),mine=region===6,city=region===1,home=region===0,same=mine||String(order)===String(trip);
  if(mine&&order.length&&!order.includes(current))current=order[0];
  all('[data-river-area]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.riverArea===region));
  const layout=region+'|'+route+'|'+order.join(',');
  if(lastLayout!==layout){
   lastLayout=layout;
   tabs.hidden=home||mine;
   if(!tabs.hidden&&tabs.dataset.area!==String(region)){
    tabs.dataset.area=region;tabs.innerHTML=regionRoutes[region-1].map(i=>'<button data-river-route="'+i+'">'+titles[i]+'</button>').join('');
   }
   all('[data-river-route]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.riverRoute===route));
   overview.hidden=!home;$('#riverOverviewLinks').hidden=!home;$('.riverMap').hidden=!city;
   stopsPanel.hidden=home||city;
   if(city)trace(order.filter(id=>landmarks.has(id)));
   if(!stopsPanel.hidden){
    stopsPanel.innerHTML='<div class="riverStopsHead"><strong>'+(mine?'我的行程':titles[route])+'</strong><span>'+order.length+' 站</span></div>'+
     (order.length?'<ol>'+order.map((id,j)=>'<li><button data-river-stop="'+id+'"><img loading="lazy" src="media/'+placeMedia[id].photo+'" alt=""><span><small>'+String(j+1).padStart(2,'0')+' · '+districts[places[id].district]+'</small><strong>'+places[id].short+'</strong></span><i aria-hidden="true">›</i></button></li>').join('')+'</ol>':'<p>还没安排景点。选一个区县，从路线或景点开始加入。</p>');
   }
   const way=$('#riverWay');way.replaceChildren();
   order.forEach((id,j)=>{
    if(j)way.append(' → ');
    const b=document.createElement('button');b.dataset.way=id;b.textContent=label(id);b.onclick=()=>choose(id);way.append(b);
   });
   if(!order.length)way.textContent=home?'两区、两县、一市':'从想去的景点开始';
   $('#riverNote').textContent=home?'点图中地名，查看当地景点与推荐路线。':mine?'按你的行程顺序展示，包含跨区站点。':reasons[route];
   use.textContent=home?'查看全市地图 →':same?'查看我的行程 →':'用这条路线替换行程';
   $('#riverCaptionText').textContent=home?'区划线条已简化。图中标签表示各区县市。':city?'涪江两岸 · 城区手绘游图。连线表示游览顺序，实际道路请查高德。':'点一站看示意图、详情和地图位置。实际入口以现场为准。';
   $('#riverCounty').hidden=home||mine;
  }
  display();
 }
 function selectArea(id){region=id;route=id===0?-2:id===6?-1:regionRoutes[id-1][0];current=ids()[0]??1;sync()}
 areas.onclick=e=>{const b=e.target.closest('[data-river-area]');if(b)selectArea(+b.dataset.riverArea)};
 function openArea(id){selectArea(id);areas.querySelector('[data-river-area="'+id+'"]').focus({preventScroll:true})}
 overview.onclick=e=>{const b=e.target.closest('[data-sketch-area],[data-area-shape]');if(b)openArea(+(b.dataset.sketchArea??b.dataset.areaShape))};
 overviewLinks.onclick=e=>{const b=e.target.closest('[data-river-preview]');if(b)openArea(+b.dataset.riverPreview)};
 tabs.onclick=e=>{const b=e.target.closest('[data-river-route]');if(b){route=+b.dataset.riverRoute;current=ids()[0];sync()}};
 stopsPanel.onclick=e=>{const b=e.target.closest('[data-river-stop]');if(b)choose(+b.dataset.riverStop)};
 $('#riverAdd').onclick=()=>toggle(current);
 $('#riverInfo').onclick=()=>go(current);
 $('#riverLocate').onclick=()=>locateStop(current);
 $('#riverCounty').onclick=()=>{resetPlaces(region);jump($('#visit'))};
 $('#riverPost').onclick=()=>{const i=plates.findIndex(p=>p[1]===current);if(i>=0)openPost(i)};
 use.onclick=()=>{
  if(!region){selectRegion('all');jump($('#district'));return}
  if(region===6||String(ids())===String(trip)){jump($('#mine'));return}
  remember();trip=routes[route].slice();render();jump($('#mine'));LoopesUI.toast.success('已选用「'+titles[route]+'」，可撤销',1800);
 };
 return sync;
})();
