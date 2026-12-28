const guideOptions=/*GUIDE_OPTIONS*/{};
const guideForm=$('#guideForm'), guideResult=$('#guideResult'), guideStatus=$('#guideStatus');
const guideGenerate=$('#guideGenerate'), guideLocal=$('#guideLocal'), guideConfirm=$('#guideSaveDialog');
let guideMode=localMap?'checking':'offline', guideBusy=false, guideDraft=null, guideCheck=0;
function guideChoices(){
 const {days,area,interest,pace}=Object.fromEntries(new FormData(guideForm));
 return {days:+days,area:+area,interest,pace};
}
for(const i of guideOptions.areas)guideForm.elements.area.add(new Option(districts[i],i));
for(const [value,item] of Object.entries(guideOptions.preferences))guideForm.elements.interest.add(new Option(item.label,value));
function guideControls(){
 const online=guideMode==='ready';
 guideGenerate.textContent=guideBusy?'正在生成…':online?'用 AI 安排行程':'生成本地推荐';
 guideGenerate.disabled=guideBusy;guideLocal.hidden=!online;guideLocal.disabled=guideBusy;
 $('#guideOptions').disabled=guideBusy;
 $('#guidePrivacy').textContent=online?'点击 AI 按钮会向模型服务商发送上述选项和公开景点资料，可能消耗 API 额度。账号、收藏和定位不会发送。':'此版本在浏览器内生成行程。旅行选项不会发送到外部服务。';
}
async function refreshGuideStatus(){
 if(!localMap){guideControls();return}
 const check=++guideCheck;
 try{
  const status=await service('guide','status');
  if(check!==guideCheck)return;
  guideMode=status.configured===true?'ready':'unconfigured';
 }catch{if(check===guideCheck)guideMode='unavailable'}
 guideControls();
 if(!guideDraft&&!guideBusy)guideStatus.textContent=guideMode==='unconfigured'?'大模型尚未配置，可直接生成本地推荐。':guideMode==='unavailable'?'本机 AI 服务暂不可用，可继续用本地推荐。':'';
}
const guideAllowed=(i,c)=>Number.isInteger(i)&&!!places[i]&&(!c.area||places[i].district===c.area)&&(c.pace!=='easy'||!guideOptions.climbs.includes(i));
function guideValid(grouped,c){
 if(!Array.isArray(grouped)||grouped.length!==c.days)return false;
 if(!grouped.every(ids=>Array.isArray(ids)&&ids.length>=1&&ids.length<=(c.pace==='easy'?3:4)&&ids.every(i=>guideAllowed(i,c))))return false;
 const flat=grouped.flat(), used=new Set(flat);
 if(flat.length!==used.size||guideOptions.linked.some(ids=>ids.every(i=>used.has(i))))return false;
 const regions=grouped.map(ids=>places[ids[0]].district);
 return (!!c.area||new Set(regions).size===c.days)&&grouped.every((ids,j)=>
  places[ids[0]].cat!==4&&ids.every((i,k)=>places[i].district===regions[j]&&(places[i].cat!==4||k===ids.length-1)));
}
function localGuide(c){
 const categories=guideOptions.preferences[c.interest].categories;
 const interest=i=>Number(categories.includes(places[i].cat));
 const canUse=(i,used)=>!used.has(i)&&!guideOptions.linked.some(ids=>ids.includes(i)&&ids.some(j=>used.has(j)));
 const regions=(c.area?[c.area]:guideOptions.areas).map(area=>{
  const ordered=guideOptions.priorities[area].filter(i=>guideAllowed(i,c));
  return {sights:ordered.filter(i=>places[i].cat!==4).sort((a,b)=>interest(b)-interest(a)),food:ordered.filter(i=>places[i].cat===4)};
 });
 const relevance=region=>region.sights.filter(interest).length;
 if(!c.area)regions.sort((a,b)=>relevance(b)-relevance(a));
 const used=new Set(),grouped=[];
 const locality=i=>places[i].area.split('·')[1]?.trim().match(/^([一-鿿]{2,8}?[镇乡村])/)?.[1];
 for(let day=0;day<c.days;day++){
  const {sights,food}=regions[c.area?0:day];
  const remaining=c.area?c.days-day-1:0;
  const available=sights.filter(i=>canUse(i,used));
  // Leave one independently visitable anchor per remaining day in the same district.
  const independent=available.length-guideOptions.linked.filter(ids=>ids.every(i=>available.includes(i))).length;
  const limit=Math.min(c.pace==='easy'?2:3,independent-remaining);
  const ids=[],anchor=available[0],town=locality(anchor);
  const ordered=available.slice(1).sort((a,b)=>Number(!!town&&locality(b)===town)-Number(!!town&&locality(a)===town));
  for(const i of [anchor,...ordered])if(ids.length<limit&&canUse(i,used)){ids.push(i);used.add(i)}
  const towns=new Set(ids.map(locality).filter(Boolean));
  const dish=food.find(i=>!used.has(i)&&locality(i)&&towns.has(locality(i)))??food.find(i=>!used.has(i)&&(!locality(i)||c.interest==='food'));
  if(dish!==undefined){ids.push(dish);used.add(dish)}
  grouped.push(ids);
 }
 return grouped;
}
function guidePreview(grouped,choices,source,notice=''){
 if(!guideValid(grouped,choices))throw Error('guide_result');
 guideDraft={grouped};
 $('#guideSource').textContent=source==='model'?'大模型生成':'本地推荐';
 $('#guideResultTitle').textContent=(choices.area?districts[choices.area]:'遂宁')+' '+choices.days+' 日行程';
 $('#guideSummary').textContent=[...new Set(grouped.map(ids=>districts[places[ids[0]].district]))].join(' · ')+'　/　'+grouped.flat().length+' 站'+(notice?'　/　'+notice:'');
 $('#guideDays').innerHTML=grouped.map((ids,j)=>'<section class="guideDay"><div class="guideDayTitle"><h4><small>第 '+(j+1)+' 天</small>'+districts[places[ids[0]].district]+'</h4><button type="button" class="plain" data-guide-map="'+ids[0]+'">看分区地图 →</button></div><ol class="guideStops">'+ids.map((i,k)=>{
  const p=places[i],name=escapeMedia(p.short);
  return '<li class="guideStop" data-guide-id="'+i+'"><div class="guideStopMedia">'+placeArt(i,j===0&&k<2)+'</div><div class="guideStopCopy"><small>第 '+(k+1)+' 站 · '+escapeMedia(p.cat===4?'当地风味':placeRegion(p))+'</small><h5>'+name+'</h5><p>'+escapeMedia(p.action)+'</p><button type="button" class="plain" data-guide-detail="'+i+'" aria-label="查看'+name+'详情">看详情 →</button></div></li>';
 }).join('')+'</ol></section>').join('');
 guideStatus.textContent=notice||'已生成，先看看每天的安排。';
 guideResult.hidden=false;
 if(activePage==='guide'){
  $('#guideResultTitle').focus({preventScroll:true});
  guideResult.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
 }
}
const guideErrors={guide_auth:'模型密钥或权限未通过校验。',guide_quota:'模型服务提示额度不足或请求过多。',guide_busy:'AI 正在处理另一份行程，请稍后再试。',guide_result:'模型返回的行程未通过检查。',guide_config:'本机 AI 配置不可用。'};
async function planGuide(useModel){
 if(guideBusy)return;
 const choices=guideChoices();
 guideStatus.textContent='';
 let grouped,source='local',notice='';
 try{
  if(useModel){
   guideBusy=true;guideForm.setAttribute('aria-busy','true');guideControls();
   guideStatus.textContent='正在请 AI 安排行程，通常需要几秒。';
   try{
    const data=await service('guide','plan',choices);
    if(data.source!=='model'||!guideValid(data.days,choices))throw Error('guide_result');
    grouped=data.days;source='model';
   }catch(error){notice=(guideErrors[error.message]||'模型服务暂未响应。')+' 已改用本地推荐。'}
  }
  guidePreview(grouped??localGuide(choices),choices,source,notice);
 }catch{guideStatus.textContent='暂时无法生成这份行程。请调整天数或目的地。'}
 finally{guideBusy=false;guideForm.removeAttribute('aria-busy');guideControls()}
}
guideForm.onsubmit=event=>{event.preventDefault();void planGuide(guideMode==='ready')};
guideLocal.onclick=()=>void planGuide(false);
guideForm.addEventListener('change',()=>{guideDraft=null;guideResult.hidden=true;guideStatus.textContent='选项已更新，可重新生成。'});
$('#guideDays').onclick=event=>{
 const area=event.target.closest('[data-guide-map]');if(area){locateStop(+area.dataset.guideMap);return}
 const btn=event.target.closest('[data-guide-detail]');if(!btn)return;
 const id=+btn.dataset.guideDetail;
 if(places[id].cat!==4){go(id);return}
 foodRegion=places[id].district;showFoods();openPlace(id,'eat');
};
$('#guideSave').onclick=()=>{
 if(!guideDraft)return;
 $('#guideSaveNote').textContent=trip.length?'会替换当前行程。收藏和打卡会保留。保存后可以撤销。':'会放入「我的行程」，保留每天的安排。';
 guideConfirm.returnValue='';showSiteDialog(guideConfirm);
};
guideConfirm.addEventListener('close',()=>{
 if(guideConfirm.returnValue!=='save'||!guideDraft||activePage!=='guide')return;
 remember();planDays=guideDraft.grouped;trip=planDays.flat();render();jump($('#mine'));
 LoopesUI.toast.success('已保存逐日行程，可撤销',1800);
});
guideControls();
