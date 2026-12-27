// The offline file never contacts the map provider. Load only when the map is visited.
const localMap=location.origin==='http://127.0.0.1:8765' && location.pathname==='/';
const cityStops=[1,2,3,0,6];
const roadStops=()=>trip.filter(i=>cityStops.includes(i));
let driveSummary='',areaMode='city',activeSpot=1,points={},atlasMap=null,overlays=[],pathLine=null;
let routeData=null,roadVersion=0,nearVersion=0,lastOrder='',mapPending=null,hasMap=false,tripPending=false;
const routeNote=()=>[trip.includes(5)?'蓬溪另日安排':'',trip.includes(4)?'小吃未定店址':''].filter(Boolean).join('，');
const mapNotice='图标为景点位置，入口和可停车处请以现场指引为准。';
const notices={config:'这台电脑还没有配置高德地图。配置方法见项目 README。',busy:'地图服务繁忙，请稍后重试。',points:'部分地点暂未匹配，请稍后重试。',provider:'高德服务暂时不可用，请检查本机地图配置。',sdk:'底图未能加载。仍可从列表查看地点、打开导航。'};
function message(e){return notices[e.message]||'地图服务连接失败，请检查网络后重试。'}
function directions(p){return 'https://uri.amap.com/navigation?to='+p.pos.join(',')+','+encodeURIComponent(p.name)+'&mode=car&coordinate=gaode&callnative=1&src=suining_walk'}
async function mapAPI(url){
 const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),12000);
 try{
  const res=await fetch('/api/'+url,{cache:'no-store',headers:{'X-Suining':'map'},signal:abort.signal});
  const body=await res.json();if(!res.ok)throw Error(body.error);return body;
 }finally{clearTimeout(timer)}
}
function scriptMap(key){
 if(window.AMap&&window.AMap.Map)return Promise.resolve();
 window._AMapSecurityConfig={serviceHost:location.origin+'/_AMapService'};
 return new Promise((ok,fail)=>{
  const script=document.createElement('script');
  const stop=()=>{clearTimeout(timer);script.remove();fail(Error('sdk'))};
  const timer=setTimeout(stop,13000);
  script.onload=()=>{clearTimeout(timer);if(window.AMap?.Map)ok();else stop()};script.onerror=stop;
  script.src='https://webapi.amap.com/maps?v=2.0&key='+encodeURIComponent(key);
  document.head.append(script);
 });
}
function activeIds(){return areaMode==='county'?[5]:areaMode==='trip'?roadStops():cityStops}
function resetNear(){
 nearVersion++;$('#nearItems').replaceChildren();all('[data-near]').forEach(el=>el.setAttribute('aria-pressed','false'));
}
function spotPanel(){
 const p=points[activeSpot];
 $('#spotName').textContent=activeSpot===5?'高洞庙 · 高洞尼众禅院':places[activeSpot].short;
 $('#spotAddr').textContent=p?((p.address||places[activeSpot].area)+(activeSpot===5?'，入口请先向当地核实。':'')):places[activeSpot].area+' · 暂无定位，提供关键词搜索';
 $('#navigate').textContent=p?'高德导航 ↗':'高德搜索 ↗';
 $('#navigate').href=p?directions(p):map(places[activeSpot]);
 $('#addSpot').textContent=trip.includes(activeSpot)?'从行程移除':'＋ 加入行程';
 $('#near').hidden=!p;$('#mapFit').disabled=!atlasMap;
 all('[data-pin]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.pin)===activeSpot));
}
function spotList(){
 const ids=activeIds();if(!ids.includes(activeSpot)){activeSpot=ids[0]??1;resetNear()}
 $('#mapHeading').textContent={city:'遂宁市区景点',county:'蓬溪专程',trip:'市区驾车路线'}[areaMode];
 all('[data-region]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.region===areaMode));
 $('#spotRows').innerHTML=ids.map((id,i)=>'<div class="mapRow"><button data-pin="'+id+'" aria-label="在地图上查看'+places[id].short+'"><span>'+(i+1)+'</span><b>'+places[id].short+'</b><small>'+places[id].area.split(' · ').at(-1)+'</small></button><button class="mapDetails" data-view="'+id+'" aria-label="'+places[id].short+'详情">详情 ›</button></div>').join('');
 spotPanel();
}
function fitRegion(){
 if(!atlasMap||!overlays.length)return;
 if(overlays.length===1)atlasMap.setZoomAndCenter(15,overlays[0].getPosition(),true);
 else atlasMap.setFitView(overlays,true,[60,58,Math.min(94,$('#amap').clientWidth/4),Math.min(94,$('#amap').clientWidth/4)],14);
}
function focusPoint(id,zoom=true){
 activeSpot=id;resetNear();spotPanel();
 for(const item of overlays){
  if(item===pathLine)continue;
  const info=item.getExtData(),picked=info.id===id;
  info.label.classList.toggle('here',picked);item.setzIndex(picked?150:100);
 }
 if(atlasMap&&points[id]&&zoom)atlasMap.setZoomAndCenter(15,points[id].pos,true);
 if(innerWidth<=940&&zoom&&$('#amap').getBoundingClientRect().top<60)jump($('#district'));
}
function drawMap(fit=true){
 spotList();
 $('#mapStatus').textContent=areaMode==='trip'?(driveSummary?driveSummary+'。'+routeNote():tripPending?'正在查询市区驾车路线…':$('#driveHint').textContent):areaMode==='county'?'蓬溪县明月镇 · 建议另留一天，出发前先核实入口与返程。':mapNotice;
 if(!atlasMap)return;
 if(overlays.length)atlasMap.remove(overlays);
 overlays=[];pathLine=null;
 if(areaMode==='trip'&&routeData){
  pathLine=new AMap.Polyline({path:routeData.line,strokeColor:'#1e639e',strokeWeight:6,strokeOpacity:0.95,isOutline:true,outlineColor:'#fff',lineJoin:'round',showDir:true,zIndex:40});
  overlays.push(pathLine);
 }
 activeIds().forEach((id,i)=>{
  if(!points[id])return;
  const label=document.createElement('div');label.className='poiLabel'+(id===activeSpot?' here':'');
  label.innerHTML='<i>'+(i+1)+'</i>'+places[id].short;
  const marker=new AMap.Marker({position:points[id].pos,anchor:'bottom-center',content:label,zIndex:id===activeSpot?150:100,extData:{id,label}});
  marker.on('click',()=>focusPoint(id,false));overlays.push(marker);
 });
 if(overlays.length)atlasMap.add(overlays);
 if(fit)fitRegion();
}
function startMap(){
 if(hasMap)return Promise.resolve(true);
 if(mapPending)return mapPending;
 $('#retryMap').hidden=true;$('#mapLoad').textContent='正在打开高德地图…';
 mapPending=(async()=>{
  try{
   const data=await mapAPI('map');points=data.points;spotPanel();
   await scriptMap(data.key);
   atlasMap=new AMap.Map('amap',{viewMode:'2D',center:Object.values(points)[0].pos,zoom:12,resizeEnable:true,scrollWheel:false,animateEnable:false,rotateEnable:false});
   await new Promise((ok,fail)=>{
    const timer=setTimeout(()=>fail(Error('sdk')),14000);
    atlasMap.on('complete',()=>{clearTimeout(timer);ok()});
   });
   drawMap();hasMap=true;$('#mapCover').hidden=true;$('#zoomBar').hidden=false;
   return true;
  }catch(e){
   if(atlasMap)atlasMap.destroy();atlasMap=null;overlays=[];hasMap=false;$('#mapFit').disabled=true;
   $('#mapCover').hidden=false;$('#zoomBar').hidden=true;$('#mapLoad').textContent=message(e);
   $('#retryMap').hidden=false;return false;
  }finally{mapPending=null}
 })();return mapPending;
}
function selectRegion(mode,id){
 if(mode==='trip'){showDrive();return}
 areaMode=mode;activeSpot=id??(mode==='county'?5:1);resetNear();drawMap();
 if(innerWidth<=940&&$('#amap').getBoundingClientRect().top<60)jump($('#district'));
 startMap().then(()=>{if(id!=null&&activeSpot===id&&areaMode===mode)focusPoint(id)});
}
function locateStop(id){jump($('#district'));selectRegion(id===5?'county':'city',id)}
function driveControls(){
 const canDrive=roadStops().length>=2;
 $('#drive').disabled=!canDrive||tripPending;
 $('[data-region="trip"]').disabled=!canDrive||tripPending;
 $('#drive').textContent=tripPending?'正在查询…':'查看市区驾车路线';
 $('#driveHint').textContent=[driveSummary||(canDrive?'按下方顺序估算车程':'至少选两个有固定位置的市区景点'),routeNote()].filter(Boolean).join('。');
}
function syncAtlas(){
 if(!localMap)return;
 const order=roadStops().join(',');
 if(lastOrder!==order){
  lastOrder=order;roadVersion++;routeData=null;driveSummary='';tripPending=false;
  if(areaMode==='trip'){areaMode='city';activeSpot=roadStops()[0]??1;resetNear()}
 }
 driveControls();drawMap();
}
async function showDrive(){
 const stops=roadStops();if(stops.length<2||tripPending)return;
 const version=++roadVersion;
 areaMode='trip';activeSpot=stops[0];resetNear();tripPending=true;routeData=null;driveSummary='';
 driveControls();syncSchedule();drawMap();jump($('#district'));startMap();
 let error='';
 try{
  const data=await mapAPI('drive?stops='+stops.join(','));if(version!==roadVersion)return;
  routeData=data;driveSummary='高德驾车估算 · '+data.time+' 查询，约 '+(data.meters/1000).toFixed(1)+' 公里，'+Math.ceil(data.seconds/60)+' 分钟';
 }catch(e){error=message(e)}
 finally{
  if(version===roadVersion){
   tripPending=false;driveControls();syncSchedule();if(error)$('#driveHint').textContent=error;
   if(areaMode==='trip')drawMap();
  }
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
if(localMap){
 $('#fallback').hidden=true;$('#atlas').hidden=false;$('#driveTools').hidden=false;
 $('#mapFit').onclick=fitRegion;$('#zoomIn').onclick=()=>atlasMap?.zoomIn();$('#zoomOut').onclick=()=>atlasMap?.zoomOut();
 $('#retryMap').onclick=startMap;
 all('[data-region]').forEach(btn=>btn.onclick=()=>selectRegion(btn.dataset.region));
 $('#spotRows').onclick=e=>{
  const pos=e.target.closest('[data-pin]'),detail=e.target.closest('[data-view]');
  if(pos)focusPoint(+pos.dataset.pin);if(detail)go(+detail.dataset.view);
 };
 $('#spotDetail').onclick=()=>go(activeSpot);$('#addSpot').onclick=()=>toggle(activeSpot);
 $('#drive').onclick=showDrive;
 all('[data-near]').forEach(btn=>btn.onclick=()=>showNearby(btn));
 const enter=new IntersectionObserver(entries=>{if(entries.some(x=>x.isIntersecting)){enter.disconnect();startMap()}});
 enter.observe($('#district'));
 let width=$('#amap').clientWidth;
 new ResizeObserver(()=>{const w=$('#amap').clientWidth;if(w!==width){width=w;if(hasMap)requestAnimationFrame(fitRegion)}}).observe($('#amap'));
}
