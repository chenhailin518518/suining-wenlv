const timeKey='suining.schedule.v1',stayOptions=[15,30,45,60,75,90,105,120,150,180,210,240],gapOptions=[0,5,10,15,20,30,45,60];
const validClock=t=>typeof t==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(t);
function readClock(raw){
 const sample=[60,90,120,60,30,60,45];
 const start=Object.fromEntries(districts.slice(1).map((_,i)=>{const d=i+1,t=raw?.start?.[d]??(d===1?raw?.city:d===3?raw?.county:null);return [d,validClock(t)?t:d===1?'09:00':'10:00']}));
 for(const key of ['d1','d2','d3'])if(validClock(raw?.start?.[key]))start[key]=raw.start[key];
 return {start,gap:gapOptions.includes(raw?.gap)?raw.gap:15,stay:places.map((_,i)=>stayOptions.includes(raw?.stay?.[i])?raw.stay[i]:sample[i]??60)};
}
let clock=readClock(null);
try{clock=readClock(JSON.parse(localStorage.getItem(timeKey)))}catch{}
function finishAt(start,minutes){
 const [h,m]=start.split(':').map(Number),end=h*60+m+minutes,offset=Math.floor(end/1440);
 return (offset===1?'次日 ':offset>1?'第 '+(offset+1)+' 天 ':'')+padded(Math.floor(end/60)%24)+':'+padded(end%60);
}
function dayPlans(){
 const groups=new Map();
 if(planDays)planDays.forEach((ids,i)=>groups.set('d'+(i+1),ids));
 else for(const id of trip){const d=places[id].district;if(!groups.has(d))groups.set(d,[]);groups.get(d).push(id)}
 return [...groups].map(([key,ids],i)=>{
  const area=places[ids[0]].district,label=(planDays?'第 '+(i+1)+' 天 · ':'')+districts[area];
  const start=clock.start[key]??clock.start[area],gap=(ids.length-1)*clock.gap,stay=ids.reduce((n,id)=>n+clock.stay[id],0);
  const drive=groups.size===1&&routeData?.stops.every(id=>places[id].district===area)?Math.ceil(routeData.seconds/60):0;
  return {key,label,start,ids,end:finishAt(start,stay+gap+drive),notes:['停留 '+stay+' 分钟',...(gap?['站间预留 '+gap+' 分钟']:[]),...(drive?['高德驾车 '+drive+' 分钟']:[])],exclusion:drive?'含区内驾车时间':routeData&&groups.size>1?'整段估算请看驾车路线':'未计车程'};
 });
}
function scheduleLines(){
 if(!trip.length)return [];
 return [planDays?'时间试排（按天安排，不含跨日交通）':'时间试排（按区县分组，不含跨区交通）',...dayPlans().flatMap(d=>[
  d.label+'　'+d.start+' 至约 '+d.end+' · '+d.exclusion,
  d.ids.map(i=>places[i].short+' '+clock.stay[i]+' 分钟').join('、'),
  ...(d.ids.length>1?[d.notes.join('，')]:[])
 ])];
}
function updateTimes(){
 const plans=dayPlans();
 $('#timeSummary').innerHTML=plans.map(d=>'<span>'+d.label+' '+d.start+' – '+d.end+'（'+d.exclusion+'）</span>').join('');
 $('#timeResult').innerHTML=plans.map(d=>'<p><b>'+d.label+'约 '+d.end+' 结束</b><br>'+d.notes.join(' · ')+'<br>'+d.exclusion+'</p>').join('');
 all('[data-stay]').forEach(s=>s.closest('label').style.setProperty('--length',clock.stay[+s.dataset.stay]/240*100+'%'));
}
function syncSchedule(){
 $('#timePlan').hidden=!trip.length;
 const opts=(list,value)=>list.map(m=>'<option value="'+m+'"'+(m===value?' selected':'')+'>'+m+' 分钟</option>').join('');
 const plans=dayPlans();
 $('#timeFields').innerHTML=plans.map(d=>'<fieldset><legend>'+d.label+'</legend><label>抵达首站<input type="time" required data-clock="'+d.key+'" value="'+d.start+'"></label>'+d.ids.map(i=>'<label class="stayRow"><span>'+places[i].short+'</span><select data-stay="'+i+'" aria-label="'+places[i].short+'停留时长">'+opts(stayOptions,clock.stay[i])+'</select></label>').join('')+'</fieldset>').join('')+(plans.some(d=>d.ids.length>1)?'<fieldset><legend>通用设置</legend><label>每两站间另留<select id="timeGap">'+opts(gapOptions,clock.gap)+'</select></label><small>预留给步行、停车或休息。跨区和跨日交通请自行留时间。</small></fieldset>':'');
 updateTimes();
}
function saveTimes(){persist('clock',timeKey,clock);showStorage()}
$('#timeFields').addEventListener('change',e=>{
 const el=e.target;
 if(el.dataset.clock){
  if(!validClock(el.value)){el.value=dayPlans().find(d=>String(d.key)===el.dataset.clock).start;return}
  clock.start[el.dataset.clock]=el.value;
 }else if(el.id==='timeGap')clock.gap=+el.value;
 else if(el.dataset.stay!==undefined)clock.stay[+el.dataset.stay]=+el.value;
 saveTimes();updateTimes();syncRiver();
});
$('#resetTime').onclick=()=>{clock=readClock(null);saveTimes();syncSchedule();syncRiver()};
