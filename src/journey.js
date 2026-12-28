// Local preferences survive a reload. The itinerary is usable without storage too.
const fontChoice='suining.type.v1', stampKey='suining.checked.v1';
function setType(large){
 document.documentElement.classList.toggle('largeType',large);
 $('#largeType').textContent=large?'标准文字':'放大文字';
 $('#largeType').setAttribute('aria-pressed',large);
 syncFAQ();onScroll();
}
let checked=new Set(),lastStamps=null;
try{
 const savedStamps=JSON.parse(localStorage.getItem(stampKey));
 if(Array.isArray(savedStamps))checked=new Set(savedStamps.filter(id=>Number.isInteger(id)&&!!places[id]));
}catch{}
try{setType(localStorage.getItem(fontChoice)==='large')}catch{setType(false)}
$('#largeType').onclick=()=>{
 const large=!document.documentElement.classList.contains('largeType');setType(large);
 try{localStorage.setItem(fontChoice,large?'large':'normal')}catch{LoopesUI.toast.success('本次浏览已调整字号',1400)}
};

// A single accessible slider and three presets share one view of the two temples.
const split=$('#split'),banks=$('#banks');
let bankId=-1;
function setBank(value,animate){
 split.value=value;banks.classList.toggle('glide',animate);
 banks.style.setProperty('--split',value+'%');
 $('.bankWest').hidden=value<34;$('.bankEast').hidden=value>66;
 split.setAttribute('aria-valuetext','广德寺 '+value+'%，灵泉寺 '+(100-value)+'%');
 const id=value===100?1:value===0?2:0;
 if(bankId===id)return;
 bankId=id;
 all('[data-bank]').forEach(btn=>btn.setAttribute('aria-pressed',+btn.dataset.bank===(id===0?51:value)));
 $('#bankStory').textContent=[
  '拖动照片中间的分界线。左边看广德寺的匾额和斗拱，右边看灵泉山上层层挑起的飞檐。',
  '沿中轴往里走，先到明代的圣旨坊。过去僧众在这里迎接圣旨。过碑亭、天王殿，再到大雄宝殿。',
  '循着古柏往山上走。林间的殿宇随山势一层层抬高，山顶是观音阁。雨后石阶湿滑，量力而行。'
 ][id];
 $('#bankMore').textContent=id?'走进'+places[id].short:'播放广德寺实景';
 $('#bankMap').hidden=!id||!localMap;
 if(animate&&!reduced.matches)$('#bankStory').animate([{opacity:.1,transform:'translateX(8px)'},{opacity:1,transform:'none'}],{duration:360});
}
split.oninput=()=>setBank(+split.value,false);
all('[data-bank]').forEach(btn=>btn.onclick=()=>setBank(+btn.dataset.bank,true));
$('#bankMore').onclick=()=>bankId?go(bankId):$('[data-clip="2"]').click();
$('#bankMap').onclick=()=>locateStop(bankId);
setBank(+split.value,false);

// Stamps are personal notes, independent of which route is selected.
const meter=LoopesUI.progress.init('#walkMeter',{value:0});
function syncStamps(){
 const done=trip.filter(i=>checked.has(i)).length,percent=trip.length?Math.round(done/trip.length*100):0;
 $('#walkMeter').hidden=!trip.length;$('#makeGuide').disabled=!trip.length;
 $('#walkTally').textContent=(done===trip.length?'已走完这趟行程':'手动打卡')+'　'+done+' / '+trip.length+' 站';
 $('#restartWalk').hidden=!done&&!lastStamps;$('#restartWalk').textContent=lastStamps?'恢复本次打卡':'重新打卡';
 meter.setValue(percent);$('#walkMeter [role=progressbar]').setAttribute('aria-valuenow',percent);
 all('[data-stamp]').forEach(btn=>{
  const done=checked.has(+btn.dataset.stamp);
  btn.textContent=done?'已到访':'打卡';btn.setAttribute('aria-pressed',done);
  btn.closest('li').classList.toggle('arrived',done);
 });
}
function saveStamps(){
 persist('checked',stampKey,[...checked]);updateProfilePanel();
 syncStamps();
}
$('#restartWalk').onclick=()=>{
 if(lastStamps){lastStamps.forEach(i=>checked.add(i));lastStamps=null}
 else{lastStamps=trip.filter(i=>checked.has(i));lastStamps.forEach(i=>checked.delete(i))}
 saveStamps();
};
function renderAgenda(){
 const total=trip.length;
 $('#agenda').innerHTML=trip.length?'<ol class="loopes-timeline">'+trip.map((n,j)=>{
  const p=places[n];
  const move=(name,direction,disabled)=>'<button data-move="'+direction+'" aria-label="'+name+p.short+'"'+(disabled?' disabled':'')+'><svg aria-hidden="true"><use href="#up"/></svg></button>';
  const step=(planDays?stopLabel(n,j)+' · '+districts[p.district]:districts[p.district]+' · '+stopLabel(n,j));
  return '<li class="loopes-timeline__item" data-step="'+n+'"><span class="loopes-timeline__dot"></span><div class="loopes-timeline__meta">'+step+'</div><div class="stepTitle"><h4>'+p.short+'</h4><button data-stamp="'+n+'" aria-label="为'+p.short+'打卡"></button></div><p class="loopes-timeline__desc">'+p.action+'</p><div class="stepTools"><button data-view-stop="'+n+'">'+(localMap&&p.cat!==4?'看地图':'看详情')+'</button>'+(total<2?'':move('上移',-1,j===0)+move('下移',1,j===total-1))+'<button class="remove" data-remove="'+n+'" aria-label="移除'+p.short+'">移除</button></div></li>';
 }).join('')+'</ol>':'<p>行程暂时为空。选一条参考路线，或从上方添加地点。</p>';
 lastStamps=null;syncStamps();
}
$('#agenda').onclick=e=>{
 const btn=e.target.closest('button');if(!btn||btn.disabled)return;
 const id=+btn.closest('[data-step]').dataset.step;
 if(btn.hasAttribute('data-stamp')){
  lastStamps=null;if(checked.has(id))checked.delete(id);else checked.add(id);
  saveStamps();return;
 }
 if(btn.hasAttribute('data-view-stop')){if(localMap&&places[id].cat!==4)locateStop(id);else go(id);return}
 const from=trip.indexOf(id);
 if(btn.hasAttribute('data-move')){
  const to=from+Number(btn.dataset.move);
  if(from<0||to<0||to>=trip.length)return;
  remember();[trip[from],trip[to]]=[trip[to],trip[from]];
  change=places[id].short+'已调至第 '+(to+1)+' 站。';render();
  const row=$('[data-step="'+id+'"]');
  (row.querySelector('[data-move="'+btn.dataset.move+'"]:enabled')||row.querySelector('[data-move]:enabled')).focus({preventScroll:true});
  row.scrollIntoView({block:'nearest'});
  if(!reduced.matches)row.animate([{background:'#f7e4c2'},{background:'transparent'}],{duration:900});
  return;
 }
 if(btn.hasAttribute('data-remove')){
  toggle(id);(all('[data-remove]')[from]||all('[data-remove]').at(-1)||$('#all')).focus({preventScroll:true});
 }
};
// Draw a self-contained travel note from trusted place data. No external images or map keys.
const guideCover=new Image();guideCover.src='data:image/jpeg;base64,/*GUIDE_COVER*/';
let guideURL;
async function makeGuide(){
 const trigger=$('#makeGuide');if(!trip.length||trigger.disabled)return;
 trigger.disabled=true;
 try{
  await Promise.all([guideCover.decode(),document.fonts.load('80px SuiningBrush','慢游遂宁')]);
  if(!trip.length)return;
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  const paper='#fffaf0',ink='#172f40',rust='#a73721',muted='#455965',normal='"Microsoft YaHei","PingFang SC",sans-serif';
  const font=(size,bold=false)=>{ctx.font=(bold?'600 ':'')+size+'px '+normal};
  const lines=(s,max)=>{
   let result=[],line='';
   for(const c of s){if(ctx.measureText(line+c).width>max&&line){
    if('，。！？、）'.includes(c)){result.push(line.slice(0,-1));line=line.slice(-1)}
    else{result.push(line);line=''}
   }line+=c}
   if(line)result.push(line);
   // Prefer a sentence boundary over leaving a few characters on the last line.
   if(result.length===2){
    const middle=s.length/2;
    const cuts=[...s].map((ch,i)=>'。！？'.includes(ch)?i+1:0)
     .filter(i=>i>=middle*.55&&i<=middle*1.45&&ctx.measureText(s.slice(0,i)).width<=max&&ctx.measureText(s.slice(i)).width<=max);
    cuts.sort((a,b)=>Math.abs(a-middle)-Math.abs(b-middle));
    if(cuts.length)return [s.slice(0,cuts[0]),s.slice(cuts[0])];
   }
   return result;
  };
  const blocks=trip.map((id,index)=>{
   const p=places[id];font(34);const main=lines(p.action,892);font(29);
   const note=lines(p.note,892),query=lines('高德搜索　'+p.query,892);
   return {id,index,main,note,query,height:192+main.length*53+(note.length+query.length)*45};
  });
  font(29);const roadLines=[...scheduleLines(),driveSummary].filter(Boolean).flatMap(s=>lines(s,905));
  canvas.width=1080;canvas.height=472+blocks.reduce((sum,b)=>sum+b.height,0)+194+roadLines.length*62;
  const text=(s,x,y,color=ink)=>{ctx.fillStyle=color;ctx.fillText(s,x,y)};
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
  rect(0,0,1080,canvas.height,paper);ctx.drawImage(guideCover,0,145,1080,408,0,0,1080,408);
  const shade=ctx.createLinearGradient(0,0,920,0);shade.addColorStop(0,'#091727c4');shade.addColorStop(1,'#12202f33');rect(0,0,1080,408,shade);
  ctx.font='106px SuiningBrush,serif';text('慢游遂宁',72,185,'white');font(46,true);
  text($('#routeTitle').textContent+'　·　'+trip.length+' 站',82,285,'white');font(29);text('随身路书　 /　四川遂宁',84,347,'#fce6bf');
  let y=472;
  for(const {id,index,main,note,query,height} of blocks){
   const p=places[id];font(29,true);ctx.fillStyle=rust;ctx.fillText(stopLabel(id,index)+'　 /　'+p.area,84,y+23,910);
   font(48,true);ctx.fillStyle=ink;ctx.fillText(p.short,82,y+97,checked.has(id)?735:916);
   if(checked.has(id)){
    ctx.save();ctx.translate(915,y+66);ctx.rotate(-.09);ctx.lineWidth=3;ctx.strokeStyle=rust;ctx.strokeRect(-68,-38,136,70);ctx.font='38px SuiningBrush,serif';text('已到访',-57,12,rust);ctx.restore();
   }
   let pos=y+158;font(34);for(const line of main){text(line,85,pos);pos+=53}
   font(29);for(const line of note){text(line,85,pos,muted);pos+=45}
   for(const line of query){text(line,85,pos+6,rust);pos+=45}
   y+=height;rect(84,y-32,912,2,'#d6c7ae');
  }
  font(29);for(const line of roadLines){text(line,84,y+27);y+=62}
  text('高德车程不含游览和停车。出发前核实入口和交通。',84,y+28);
  text('寺院内遵守拍摄提示，岩壁石刻请勿触摸。打卡为手动记录。',84,y+78);
  font(26);text('慢游遂宁 · 本地学习用　 /　封面取自遂宁公开文旅影像',84,y+141,muted);
  const blob=await new Promise(ok=>canvas.toBlob(ok,'image/png'));if(!blob)throw Error('canvas');
  if(guideURL)URL.revokeObjectURL(guideURL);const url=guideURL=URL.createObjectURL(blob);
  $('#downloadGuide').href=url;$('#guidePreview').src=url;
  openDialog('随身路书','guide');
 }catch{LoopesUI.toast.error('长图暂时未生成，请保存行程文本',2400)}
 finally{trigger.disabled=!trip.length}
}
$('#makeGuide').onclick=makeGuide;

// The ripple follows the point of interaction. Leave map controls, dialogs and reduced motion alone.
document.addEventListener('click',e=>{
 if(reduced.matches||!(e.target instanceof Element)||e.target.closest('dialog,#amap'))return;
 const target=e.target.closest('button,a,summary');
 const lake=!target&&e.target.matches('#intro,#poster,#heroVideo')&&!document.body.classList.contains('quiet');
 if((!target&&!lake)||target?.disabled||!e.detail)return;
 const mark=target?.matches('[data-save-key],[data-stamp]');
 const pulse=document.createElement('i');pulse.className='inkRipple';pulse.setAttribute('aria-hidden','true');
 pulse.style.left=e.clientX+'px';pulse.style.top=e.clientY+'px';
 if(lake)pulse.classList.add('surface');
 if(lake||target.closest('.hero,header:not(.scrolled),#film,.banner'))pulse.classList.add('light');
 document.body.append(pulse);setTimeout(()=>pulse.remove(),780);
 if(mark&&target.getAttribute('aria-pressed')==='true'){
  target.animate([{transform:'scale(1.45) rotate(-11deg)',opacity:.25},{transform:'scale(.89) rotate(1deg)',offset:.58},{transform:'scale(1) rotate(-4deg)'}],{duration:390,easing:'ease-out'});
 }
});
const artObserver=new IntersectionObserver(entries=>{
 for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('brushed');artObserver.unobserve(entry.target)}
},{threshold:.15});
all('.bankText h2,.banner h2,#film h2,#eat h2,#riverTitle,.riverMap').forEach(el=>artObserver.observe(el));
