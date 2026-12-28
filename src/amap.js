// Real road data is requested only after the visitor opens the map or asks for driving directions.
const apiOrigin='';
const localMap=Boolean(apiOrigin),roadStops=()=>trip.filter(i=>places[i].cat!==4),maxDriveStops=18;
let driveSummary='',driveError='',areaMode='all',activeSpot=null,points={},atlasMap=null,overlays=[],pathLine=null;
let routeData=null,roadVersion=0,nearVersion=0,regionVersion=0,lastOrder='',mapPending=null,hasMap=false,tripPending=false,regionPending=false,regionError='';
const regionSets=new Set(),mapPanel=$('#mapRegions'),focusLink=$('#navigate');
const notices={config:'这台电脑还没有配置高德地图。配置方法见“打开说明”。',busy:'地图服务繁忙，请稍后重试。',points:'部分站点暂时无法定位，请稍后重试，或从列表打开高德搜索。',route:'高德暂未返回可用的驾车路线。',provider:'高德服务暂时不可用，请检查本机地图配置。',sdk:'底图未能加载。仍可从列表打开高德搜索。'};
function message(e){return notices[e.message]||'地图服务连接失败，请稍后重试。'}
function directions(p){return 'https://uri.amap.com/navigation?to='+p.pos.join(',')+','+encodeURIComponent(p.name)+'&mode=car&coordinate=gaode&callnative=1&src=suining_walk'}
async function mapAPI(url,timeout=30000){
 const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),timeout);
 try{
  const res=await fetch(apiOrigin+'/api/'+url,{cache:'no-store',headers:{'X-Suining':'map'},signal:abort.signal});
  const body=await res.json();if(!res.ok)throw Error(body.error);return body;
 }finally{clearTimeout(timer)}
}
function scriptMap(key){
 if(window.AMap&&window.AMap.Map)return Promise.resolve();
 window._AMapSecurityConfig={serviceHost:apiOrigin+'/_AMapService'};
 return new Promise((ok,fail)=>{
  const script=document.createElement('script');
  const stop=()=>{clearTimeout(timer);script.remove();fail(Error('sdk'))};
  const timer=setTimeout(stop,13000);
  script.onload=()=>{clearTimeout(timer);if(window.AMap?.Map)ok();else stop()};script.onerror=stop;
  script.src='https://webapi.amap.com/maps?v=2.0&key='+encodeURIComponent(key);
  document.head.append(script);
 });
}
function activeIds(){return areaMode==='all'?[]:areaMode==='trip'?trip:ranked.filter(i=>places[i].district===+areaMode&&places[i].cat!==4)}
function resetNear(){
 nearVersion++;$('#nearItems').replaceChildren();all('[data-near]').forEach(el=>el.setAttribute('aria-pressed','false'));
}
function spotPanel(){
 const has=activeSpot!==null,p=points[activeSpot];
 $('#spotInfo').hidden=!has;$('#near').hidden=!(has&&p&&localMap);$('#mapFit').disabled=!atlasMap;
 if(!has)return;
 const place=places[activeSpot];
 $('#spotName').textContent=activeSpot===5?'高洞庙 · 高洞尼众禅院':place.short;
 $('#spotAddr').textContent=p?[p.address||place.area,p.notice||(activeSpot===5?'入口请先向当地核实。':'')].filter(Boolean).join(' · '):place.area+(place.cat===4?' · 小吃没有固定店址':regionPending?' · 正在匹配位置':' · 可按名称在高德搜索');
 focusLink.textContent=p?'高德导航 ↗':'高德搜索 ↗';focusLink.href=p?directions(p):map(place);
 $('#addSpot').textContent=trip.includes(activeSpot)?'从行程移除':'＋ 加入行程';
 const preview=$('#spotMedia');
 if(preview.dataset.placeId!==String(activeSpot)){
  preview.dataset.placeId=activeSpot;
  preview.innerHTML=placeCoverArt(activeSpot)+mediaControls(activeSpot,false);
 }
 all('[data-pin]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.pin===activeSpot));
}
function spotList(){
 const ids=activeIds(),home=areaMode==='all',mine=areaMode==='trip';
 if(!ids.includes(activeSpot)){activeSpot=ids[0]??null;resetNear()}
 $('#mapHeading').textContent=home?'遂宁全市地图':mine?'我的行程地图':districts[+areaMode]+'景点';
 all('[data-region]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.region===areaMode));
 all('#mapSketch [data-sketch-area]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.sketchArea===areaMode));
 all('#mapSketch [data-area-shape]').forEach(b=>b.classList.toggle('picked',b.dataset.areaShape===areaMode));
 const rows=$('#spotRows');
 const key=areaMode+'|'+ids.join(',');
 if(rows.dataset.list!==key){
  rows.dataset.list=key;
  rows.innerHTML=ids.map((id,i)=>'<div class="mapRow"><button data-pin="'+id+'" aria-label="在地图上查看'+places[id].short+'"><span>'+(i+1)+'</span><b>'+places[id].short+'</b><small>'+(mine?districts[places[id].district]:places[id].area.split(' · ').at(-1))+'</small></button><button class="mapDetails" data-view="'+id+'" aria-label="'+places[id].short+'详情">详情 ›</button></div>').join('');
  rows.scrollTop=0;
 }
 const guide=$('#spotGuide');guide.hidden=!home&&!mine;
 if(home&&guide.dataset.mode!=='all'){
  guide.innerHTML='<p>选择区县市，查看景点和实拍。联网打开高德后，可查看道路与匹配到的点位。</p><div class="mapAreaList">'+mapAreas.map(a=>'<button data-map-area="'+a.id+'"><strong>'+a.name+'</strong><span>'+places.filter(p=>p.district===a.id&&p.cat!==4).length+' 个游览点 ›</span></button>').join('')+'</div>';
 }
 if(mine){
  if(guide.dataset.mode!=='trip')guide.innerHTML='<p id="tripGuideText"></p><button id="mapDrive" class="loopes-btn loopes-btn--primary">查询驾车路线</button>';
  $('#tripGuideText').textContent=ids.length?'按行程顺序显示各区县站点。':'还没有安排景点。可从五地导览加入。';
  $('#mapDrive').hidden=!localMap;$('#mapDrive').disabled=!canDrive()||tripPending;
 }
 guide.dataset.mode=areaMode;spotPanel();
}
function fitRegion(){
 if(!atlasMap)return;
 if(areaMode==='all'){atlasMap.setFitView(overlays,true,[70,52,60,52],10);return}
 if(overlays.length===1)atlasMap.setZoomAndCenter(14,overlays[0].getPosition(),true);
 else if(overlays.length)atlasMap.setFitView(overlays,true,[68,54,Math.min(82,$('#amap').clientWidth/4),Math.min(82,$('#amap').clientWidth/4)],14);
 else if(areaMode==='trip')atlasMap.setZoomAndCenter(9,mapAreas[0].center,true);
 else atlasMap.setZoomAndCenter(11,mapAreas[+areaMode-1].center,true);
}
function focusPoint(id,zoom=true){
 activeSpot=id;resetNear();spotPanel();
 for(const item of overlays){
  if(item===pathLine)continue;
  const info=item.getExtData(),picked=info.id===id;
  info.label.classList.toggle('here',picked);item.setzIndex(picked?150:100);
 }
 if(atlasMap&&points[id]&&zoom)atlasMap.setZoomAndCenter(15,points[id].pos,true);
}
function drawMap(fit=true){
 spotList();
 const n=activeIds().filter(i=>points[i]).length,allMode=areaMode==='all';
 $('#mapStatus').textContent=allMode?(hasMap?'点击地图区县标签，查看当地景点。':'五地区划示意。选择区县可先看景点资料。'):
  areaMode==='trip'?(driveSummary||driveError||(tripPending?'正在匹配站点并查询驾车路线…':'路线按行程顺序查询，未定位站点会单独提示。')):
  (regionPending?'正在核对'+districts[+areaMode]+'景点的位置…':regionError||((hasMap?'已定位 '+n+' / '+activeIds().length+' 个景点。':'')+'可从列表查看详情，未定位的地点可按名称搜索。'));
 $('#mapFit').textContent=allMode?'查看全市':'适配当前范围';
 if(!atlasMap)return;
 if(overlays.length)atlasMap.remove(overlays);
 overlays=[];pathLine=null;
 if(areaMode==='trip'&&routeData){
  pathLine=new AMap.Polyline({path:routeData.line,strokeColor:'#1e639e',strokeWeight:6,strokeOpacity:0.95,isOutline:true,outlineColor:'#fff',lineJoin:'round',showDir:true,zIndex:40});
  overlays.push(pathLine);
 }
 function marker(pos,name,i,id,select){
  const label=document.createElement('div');label.className='poiLabel'+(id!==null&&id===activeSpot?' here':'')+(allMode?' areaPoi':'');
  if(allMode){label.textContent=name}else{const icon=document.createElement('i');icon.textContent=i+1;label.append(icon,name)}
  const pin=new AMap.Marker({position:pos,anchor:allMode?'center':'bottom-center',content:label,zIndex:id!==null&&id===activeSpot?150:100,extData:{id,label}});
  pin.on('click',select);overlays.push(pin);
 }
 if(allMode)mapAreas.forEach(a=>marker(a.center,a.name,0,null,()=>selectRegion(String(a.id))));
 else activeIds().forEach((id,i)=>{if(points[id])marker(points[id].pos,places[id].short,i,id,()=>focusPoint(id,false))});
 if(overlays.length)atlasMap.add(overlays);
 if(fit)fitRegion();
}
async function loadRegion(focusId){
 const mode=areaMode,version=++regionVersion;regionError='';regionPending=false;
 if(!hasMap||mode==='all'||mode==='trip'||regionSets.has(mode)){drawMap();if(focusId!=null)focusPoint(focusId);return}
 regionPending=true;drawMap();
 try{
  const data=await mapAPI('map?region='+mode);
  Object.assign(points,data.points);
  if(!data.incomplete)regionSets.add(mode);
  if(version===regionVersion&&data.incomplete)regionError='部分点位暂未加载。可点当前区县重试，或在高德按名称搜索。';
 }catch(e){if(version===regionVersion)regionError=message(e)}
 finally{if(version===regionVersion){regionPending=false;drawMap();if(focusId===activeSpot)focusPoint(focusId)}}
}
function startMap(){
 if(hasMap)return Promise.resolve(true);
 if(mapPending)return mapPending;
 $('#retryMap').disabled=true;$('#mapLoad').textContent='正在打开高德地图…';
 mapPending=(async()=>{
  try{
   const data=await mapAPI('map?region=all');
   await scriptMap(data.key);
   atlasMap=new AMap.Map('amap',{viewMode:'2D',center:mapAreas[0].center,zoom:9,resizeEnable:true,scrollWheel:false,animateEnable:false,rotateEnable:false});
   await new Promise((ok,fail)=>{
    const timer=setTimeout(()=>fail(Error('sdk')),14000);
    atlasMap.on('complete',()=>{clearTimeout(timer);ok()});
   });
   hasMap=true;$('#mapCover').hidden=true;$('#zoomBar').hidden=false;$('#mapFit').disabled=false;
   loadRegion();return true;
  }catch(e){
   if(atlasMap)atlasMap.destroy();atlasMap=null;overlays=[];hasMap=false;$('#mapFit').disabled=true;
   $('#mapCover').hidden=false;$('#zoomBar').hidden=true;$('#mapLoad').textContent=message(e);
   $('#retryMap').textContent='重新加载';return false;
  }finally{$('#retryMap').disabled=false;mapPending=null}
 })();return mapPending;
}
function selectRegion(mode,id){
 if(mode===areaMode&&id==null&&regionPending)return;
 const changed=mode!==areaMode;areaMode=mode;
 if(changed||id!=null){activeSpot=id??activeIds()[0]??null;resetNear()}
 loadRegion(id);
}
function locateStop(id){selectRegion(String(places[id].district),id);jump($('#district'))}
function canDrive(){const n=roadStops().length;return n>=2&&n<=maxDriveStops}
function driveControls(){
 if(!localMap)return;
 const stops=roadStops(),dropped=trip.filter(i=>!stops.includes(i));
 $('#drive').disabled=!canDrive()||tripPending;
 $('#drive').textContent=tripPending?'正在查询…':'查看驾车路线';
 $('#driveHint').textContent=[driveSummary||driveError||(stops.length>maxDriveStops?'一次最多查 18 个站点，可将行程分段安排。':canDrive()?'支持区内和跨区车程估算。':'请加入至少两个有固定地点的景点。'),dropped.length?'没有固定店址的寻味活动不计车程。':''].filter(Boolean).join(' ');
}
function syncAtlas(){
 const order=trip.join(',');
 if(lastOrder!==order){
  lastOrder=order;roadVersion++;routeData=null;driveSummary='';driveError='';tripPending=false;
 }
 driveControls();drawMap(false);
}
async function showDrive(){
 const stops=roadStops();if(!localMap||!canDrive()||tripPending)return;
 const version=++roadVersion;
 areaMode='trip';activeSpot=stops[0];regionVersion++;regionPending=false;resetNear();tripPending=true;routeData=null;driveSummary='';driveError='';
 driveControls();syncSchedule();drawMap();jump($('#district'));startMap();
 try{
  const data=await mapAPI('drive?stops='+stops.join(','),38000);if(version!==roadVersion)return;
  Object.assign(points,data.points);
  if(data.missing?.length){driveError='以下景点暂未定位，暂不能计算整条路线：'+data.missing.map(id=>places[id].short).join('、')+'。可在列表打开高德搜索。';return}
  routeData=data;driveSummary='高德驾车估算 · '+data.time+' 查询，约 '+(data.meters/1000).toFixed(1)+' 公里，'+Math.ceil(data.seconds/60)+' 分钟';
  if(stops.length<trip.length)driveSummary+=' · 不含无固定地点的寻味活动';
 }catch(e){if(version===roadVersion)driveError=message(e)}
 finally{
  if(version===roadVersion){tripPending=false;driveControls();syncSchedule();drawMap(areaMode==='trip')}
 }
}
async function showNearby(btn){
 const close=btn.getAttribute('aria-pressed')==='true';resetNear();if(close)return;
 btn.setAttribute('aria-pressed','true');const panel=$('#nearItems'),version=nearVersion;
 panel.textContent='正在查询附近的'+btn.textContent+'…';
 try{
  const data=await mapAPI('nearby?id='+activeSpot+'&type='+btn.dataset.near);if(version!==nearVersion)return;
  panel.textContent=data.items.length?'直线距离 · 请核实营业及开放情况':'高德在周边 1.5 公里内没有返回相关地点。';
  for(const item of data.items){
   const a=document.createElement('a');a.href=directions(item);a.target='_blank';a.rel='noopener noreferrer';
   const name=document.createElement('b');name.textContent=item.name;a.append(name,'约 '+item.meters+' 米 ↗');panel.append(a);
  }
 }catch(e){if(version===nearVersion)panel.textContent=message(e)}
}
function initAtlas(){
 $('#atlas').hidden=false;$('#driveTools').hidden=!localMap;
 $('#mapSketch').innerHTML=areaSketch()+'<span class="mapNorth" aria-hidden="true">北 ↑</span>';
 mapPanel.innerHTML=[['all','全市总览'],...mapAreas.map(a=>[a.id,a.name]),['trip','我的行程']].map(([id,name])=>'<button data-region="'+id+'">'+name+'</button>').join('');
 mapPanel.onclick=e=>{const b=e.target.closest('[data-region]');if(b)selectRegion(b.dataset.region)};
 $('#mapSketch').onclick=e=>{
  const b=e.target.closest('[data-sketch-area],[data-area-shape]');
  if(b){const id=b.dataset.sketchArea??b.dataset.areaShape;selectRegion(id);mapPanel.querySelector('[data-region="'+id+'"]').focus({preventScroll:true})}
 };
 $('#spotGuide').onclick=e=>{const b=e.target.closest('[data-map-area]');if(b){selectRegion(b.dataset.mapArea);mapPanel.querySelector('[data-region="'+b.dataset.mapArea+'"]').focus({preventScroll:true})}else if(e.target.closest('#mapDrive'))showDrive()};
 $('#spotRows').onclick=e=>{
  const pos=e.target.closest('[data-pin]'),detail=e.target.closest('[data-view]');
  if(pos)focusPoint(+pos.dataset.pin);if(detail)go(+detail.dataset.view);
 };
 $('#spotDetail').onclick=()=>go(activeSpot);$('#addSpot').onclick=()=>toggle(activeSpot);
 $('#mapFit').onclick=fitRegion;$('#zoomIn').onclick=()=>atlasMap?.zoomIn();$('#zoomOut').onclick=()=>atlasMap?.zoomOut();
 $('#drive').onclick=showDrive;
 all('[data-near]').forEach(btn=>btn.onclick=()=>showNearby(btn));
 if(localMap){
  $('#retryMap').onclick=startMap;
  let width=$('#amap').clientWidth;
  new ResizeObserver(()=>{const w=$('#amap').clientWidth;if(w!==width){width=w;if(hasMap)requestAnimationFrame(fitRegion)}}).observe($('#amap'));
 }else{$('#retryMap').hidden=true;$('#mapLoad').textContent='离线区划示意。联网后可用列表里的高德搜索。'}
}
