// Coordinates are relative to the illustration. Only amap.js handles real positions.
const syncRiver=(()=>{
 const landmarks=[
  [1,18,71,'城西 · 卧龙山','进了山门，留意圣旨坊的屋檐。沿中轴慢慢走，再到碑亭读一读碑文。'],
  [2,86,37,'河东 · 灵泉山','从山脚沿石阶往上走，古柏间能看见观音阁。雨后石阶湿滑，给下山多留点时间。'],
  [3,59,19,'河东 · 宋瓷','在展厅里找一片荷叶。龙泉窑青釉荷叶盖罐的盖沿，像刚被风吹起的一角。'],
  [0,52,58,'江心 · 圣莲岛','站在岛上，两岸的楼和山都看得见。夏天沿荷塘走，低头看看荷叶上滚动的水珠。'],
  [6,26,35,'涪江 · 湖畔','沿水边的栈道慢走，找一处能望见对岸的地方。傍晚的光落在水面上，适合拍倒影。']
 ];
 const pins=$('#riverPins'),line=$('#riverPath'),pic=$('#riverPhoto'),use=$('#riverUse');
 const landmark=id=>landmarks.find(item=>item[0]===id),label=id=>id===6?'观音湖':places[id].short;
 let route=3,current=1,previousLine='';
 const stops=()=>route===-1?roadStops():routes[route];
 for(const [id,x,y] of landmarks){
  const b=document.createElement('button');b.dataset.riverPin=id;b.style.left=x+'%';b.style.top=y+'%';
  b.setAttribute('aria-label',places[id].short+'，看风物');b.innerHTML='<i></i><span>'+label(id)+'</span>';
  b.onclick=()=>choose(id);pins.append(b);
 }
 function trace(ids){
  const path=ids.map((id,k)=>{
   const [,x,y]=landmark(id);
   if(!k)return 'M'+x*9+' '+y*6;
   const [,a,b]=landmark(ids[k-1]);
   return 'Q'+(a+x)*4.5+' '+((b+y)*3-44)+' '+x*9+' '+y*6;
  }).join(' ');
  if(previousLine===path)return;
  previousLine=path;
  [line,$('#riverUnder')].forEach(p=>p.setAttribute('d',path));
  line.getAnimations().forEach(animation=>animation.cancel());
  if(!reduced.matches&&ids.length>1)line.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:950,easing:'ease-out'});
 }
 function display(){
  const [,,,bank,note]=landmark(current),included=trip.includes(current);
  all('[data-river-pin]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.riverPin===current));
  all('[data-way]').forEach(b=>b.setAttribute('aria-current',+b.dataset.way===current?'location':'false'));
  if(pic.dataset.id!==String(current)){
   pic.dataset.id=current;pic.src=photo(current);pic.alt=media[current][0];pic.classList.toggle('pottery',current===3);
   if(!reduced.matches){
    pic.animate([{opacity:.45,transform:'scale(1.035)'},{opacity:1,transform:'scale(1)'}],{duration:440,easing:'ease-out'});
    $('#riverCopy').animate([{opacity:0,translate:'0 6px'},{opacity:1,translate:'0 0'}],{duration:300});
   }
  }
  $('#riverName').textContent=places[current].short;$('#riverBank').textContent=bank;
  $('#riverHint').textContent=note;$('#riverTime').textContent='计划停留 '+clock.stay[current]+' 分钟';
  $('#riverAdd').textContent=included?'移出行程':'＋ 加入行程';$('#riverAdd').setAttribute('aria-pressed',included);
  $('#riverLocate').textContent=localMap?'高德定位':'高德搜索 ↗';
 }
 function choose(id){
  current=id;display();
  if(!reduced.matches){
   const dot=$('[data-river-pin="'+id+'"] i');
   dot.animate([{boxShadow:'0 0 0 0 #fff5ba'},{boxShadow:'0 0 0 25px #fff5ba00'}],{duration:800});
  }
 }
 function sync(){
  const ids=stops(),mine=route===-1,same=mine||String(ids)===String(trip);
  all('[data-river-route]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.riverRoute===route));
  trace(ids);
  const way=$('#riverWay');way.replaceChildren();
  ids.forEach((id,j)=>{
   if(j)way.append(' → ');
   const btn=document.createElement('button');btn.dataset.way=id;btn.textContent=label(id);
   btn.onclick=()=>choose(id);way.append(btn);
  });
  if(!ids.length)way.textContent='点图中地名，把想去的地方加入行程。';
  const outside=mine?trip.filter(id=>!ids.includes(id)).map(id=>places[id].short):[];
  $('#riverNote').textContent=mine?(outside.length?'图外另有'+outside.join('、')+'。':'可在行程里调整顺序和时间。'):reasons[route];
  use.textContent=same?'查看我的行程 →':'用这条路线替换行程';
  use.dataset.same=same;display();
 }
 all('[data-river-route]').forEach(b=>b.onclick=()=>{
  route=+b.dataset.riverRoute;const ids=stops();current=ids[0]??current;sync();
 });
 $('#riverAdd').onclick=()=>toggle(current);
 $('#riverInfo').onclick=()=>go(current);
 $('#riverLocate').onclick=()=>localMap?locateStop(current):window.open(map(places[current]),'_blank','noopener,noreferrer');
 $('#riverCounty').onclick=()=>go(5);
 $('#riverPost').onclick=()=>openPost(plates.findIndex(p=>p[1]===current));
 use.onclick=()=>{
  if(use.dataset.same==='true'){jump($('#mine'));return}
  remember();trip=routes[route].slice();render();jump($('#mine'));LoopesUI.toast.success('已选用「'+titles[route]+'」，可撤销',1800);
 };
 return sync;
})();
