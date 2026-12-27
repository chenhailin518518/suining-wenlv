// Only the total drive time is known. Never infer arrival times for individual legs.
const timeKey='suining.schedule.v1',stayOptions=[15,30,45,60,75,90,105,120,150,180,210,240],gapOptions=[0,5,10,15,20,30,45,60];
const sampleTimes=()=>({city:'09:00',county:'10:00',gap:15,stay:[60,90,120,60,30,60,45]});
const validClock=t=>typeof t==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(t);
let clock=sampleTimes();
try{
 const savedClock=JSON.parse(localStorage.getItem(timeKey));
 if(savedClock){
  for(const k of ['city','county'])if(validClock(savedClock[k]))clock[k]=savedClock[k];
  if(gapOptions.includes(savedClock.gap))clock.gap=savedClock.gap;
  clock.stay=clock.stay.map((v,i)=>stayOptions.includes(savedClock.stay?.[i])?savedClock.stay[i]:v);
 }
}catch{/* The schedule still works for the current visit. */}
function finishAt(start,minutes){
 const [h,m]=start.split(':').map(Number),end=h*60+m+minutes;
 return (end>=2880?'第三天 ':end>=1440?'次日 ':'')+padded(Math.floor(end/60)%24)+':'+padded(end%60);
}
function dayPlans(){
 const city=trip.filter(id=>id!==5),days=[];
 if(city.length)days.push({ids:city,key:'city',label:'市区',start:clock.city});
 if(trip.includes(5))days.push({ids:[5],key:'county',label:city.length?'蓬溪另日':'蓬溪',start:clock.county});
 for(const day of days){
  const county=day.key==='county',gap=(day.ids.length-1)*clock.gap;
  const stay=day.ids.reduce((n,id)=>n+clock.stay[id],0);
  const hasDrive=!county&&Number.isFinite(routeData?.seconds)&&routeData.seconds>=0;
  const drive=hasDrive?Math.ceil(routeData.seconds/60):0;
  day.end=finishAt(day.start,stay+gap+drive);
  day.notes=['停留 '+stay+' 分钟'];
  if(gap)day.notes.push('预留 '+gap+' 分钟');
  if(hasDrive)day.notes.push('高德驾车 '+drive+' 分钟');
  day.exclusion=county?'不含蓬溪往返':hasDrive?'仅计市区固定地点间车程'+(day.ids.includes(4)?'，未计小吃店绕行':''):'未计交通';
 }
 return days;
}
function scheduleLines(){
 if(!trip.length)return [];
 return ['时间试排（停留为可调示例，按抵达首站起算）',...dayPlans().flatMap(d=>[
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
 $('#timeFields').innerHTML=dayPlans().map(d=>'<fieldset><legend>'+d.label+'</legend><label>抵达首站<input type="time" required data-clock="'+d.key+'" value="'+d.start+'"></label>'+d.ids.map(i=>'<label class="stayRow"><span>'+places[i].short+'</span><select data-stay="'+i+'" aria-label="'+places[i].short+'停留时长">'+opts(stayOptions,clock.stay[i])+'</select></label>').join('')+(d.ids.length>1?'<label>每两站间另留<select id="timeGap">'+opts(gapOptions,clock.gap)+'</select></label><small>预留给步行、停车或休息。'+(localMap?'查过市区路线后，会另加高德估算的总车程。':'试排未计车程。')+'</small>':'')+'</fieldset>').join('');
 updateTimes();
}
function saveTimes(){
 try{localStorage.setItem(timeKey,JSON.stringify(clock))}catch{$('#memory').textContent='时间仅本次有效，请在离开前保存行程。'}
}
$('#timeFields').addEventListener('change',e=>{
 const el=e.target;
 if(el.dataset.clock){
  if(!validClock(el.value)){el.value=clock[el.dataset.clock];return}
  clock[el.dataset.clock]=el.value;
 }else if(el.id==='timeGap')clock.gap=+el.value;
 else if(el.dataset.stay!==undefined)clock.stay[+el.dataset.stay]=+el.value;
 saveTimes();updateTimes();syncRiver();
});
$('#resetTime').onclick=()=>{clock=sampleTimes();saveTimes();syncSchedule();syncRiver()};
