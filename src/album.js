// Let the outgoing frame dissolve over the incoming local video poster.
function fadeScene(){
 const source=video.readyState>=2&&video.classList.contains('playing')?video:poster;
 if(source===poster&&!poster.naturalWidth)return;
 const frame=document.createElement('canvas');
 frame.width=source.videoWidth||source.naturalWidth;frame.height=source.videoHeight||source.naturalHeight;
 if(!frame.width||!frame.height)return;
 try{frame.getContext('2d').drawImage(source,0,0)}catch{return}
 frame.className='fadeFrame';frame.setAttribute('aria-hidden','true');
 frame.style.objectPosition=getComputedStyle(source).objectPosition;
 hero.querySelector('.fadeFrame')?.remove();hero.append(frame);
 frame.animate([{opacity:1},{opacity:0}],{duration:540,easing:'ease-out',fill:'forwards'}).finished.then(()=>frame.remove());
}
function swipePhotos(el,changePhoto){
 let first=null,suppress=0;
 el.addEventListener('touchstart',e=>{
  first=e.touches.length===1&&!e.target.closest('input,form,a,.dock,.round,#quiet,.sceneTitle')?e.touches[0]:null;
 },{passive:true});
 el.addEventListener('touchcancel',()=>first=null,{passive:true});
 el.addEventListener('touchend',e=>{
  if(!first)return;
  const dx=e.changedTouches[0].clientX-first.clientX,dy=e.changedTouches[0].clientY-first.clientY;first=null;
  if(Math.abs(dx)<52||Math.abs(dx)<Math.abs(dy)*1.6)return;
  suppress=performance.now()+350;changePhoto(dx>0?-1:1);
 },{passive:true});
 el.addEventListener('click',e=>{if(e.sourceCapabilities?.firesTouchEvents&&performance.now()<suppress){e.stopImmediatePropagation();e.preventDefault()}},true);
}
swipePhotos(hero,d=>showShot(current+d));
// Photo index, destination index and field notes. The album links to the source pages for real photographs.
const plates=[
 [1,1,'卧龙山麓的屋脊','从高处看广德寺，先找出屋脊排成的中轴。进了山门，沿着这条线去看圣旨坊和碑亭。'],
 [2,2,'灵泉山上的观音阁','从城西过江，换到灵泉山看另一座寺院。沿石阶上行，古柏之间可以望见观音阁。'],
 [9,2,'从山脚往上走','灵泉寺的路随着山势抬升。想慢慢看古柏和楼阁，可以把这一站的停留时间留长一些。','hill'],
 [6,6,'观音湖畔','把目光从山上移回水边。沿湿地公园的步道走一段，看江岸的树影和远处的城。'],
 [0,0,'江心的圣莲岛','从岸上看，圣莲岛是涪江里的一片绿。到了岛上，沿荷塘慢走，才看得清一片片荷叶。'],
 [8,0,'荷塘近处','夏天来圣莲岛，除了看花，也可以看看叶缘怎样起伏。去宋瓷博物馆时，记住这道弧线。','lotus'],
 [3,3,'把荷叶做成罐盖','再看龙泉窑青釉荷叶盖罐，盖沿像一片微微卷起的荷叶。它在一九九一年出土于遂宁金鱼村。'],
 [10,3,'河东看宋瓷','从灵泉山下来，河东还有一站适合留给宋瓷。出门前先核对当天的开放与展陈信息。','museum'],
 [4,4,'街头的一口“冲”','细细的菜丝拌上芥末，入口先有一股直往鼻子里钻的劲儿。找这道遂宁小吃，记住一个字就够了。']
];
let platePage=0;
const album=$('#album'),fullPlate=$('#fullPlate');
const padded=n=>String(n).padStart(2,'0');
function photoEntry(id){
 if(!plates.some(p=>p[0]===id))return '';
 return '<button class="photoEntry" data-photo="'+id+'" aria-label="放大查看'+media[id][0]+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9V4h5m8 0h5v5m0 6v5h-5M8 20H3v-5"/></svg></button>';
}
function paintPlate(n,large=false){
 platePage=(n+plates.length)%plates.length;
 const [id,place,title,caption,asset]=plates[platePage], [name,credit,source]=media[id];
 const src=asset?'media/'+asset+'.jpg':photo(id),num=padded(platePage+1),total=padded(plates.length);
 const img=$('#platePhoto');img.src=src;img.alt=name;
 $('#seePlate').setAttribute('aria-label','看大图，'+name);$('#folioNumber').textContent=num+' / '+total;
 $('#plateTitle').textContent=title;$('#plateCaption').textContent=caption;
 $('#plateCredit').innerHTML=anchor(source,'看实景 · '+credit);$('#visitPlate').textContent='去看'+places[place].short+' →';
 all('#plateIndex button').forEach((b,i)=>b.setAttribute('aria-pressed',i===platePage));

 if(large){resetZoom();
  fullPlate.src=src;fullPlate.alt=name;$('#fullCredit').innerHTML=anchor(source,'看实景 · '+credit);
  $('#fullIndex').textContent=num+' / '+total;$('#title').textContent=title;
 }
 if(!reduced.matches){
  const target=large?fullPlate:img;
  target.getAnimations().filter(a=>a.id==='unfold').forEach(a=>a.cancel());
  target.animate([{opacity:.36,clipPath:'inset(0 6% 0 0)'},{opacity:1,clipPath:'inset(0 0 0 0)'}],{duration:430,easing:'cubic-bezier(.2,.7,.2,1)',id:'unfold'});
  if(!large)$('.plateWords').animate([{opacity:.2,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:340});
 }
}
function openPlate(n){
 openDialog(plates[n][2],'plate');paintPlate(n,true);
}
function turnPlate(d){paintPlate(platePage+d,modal.open)}
$('#plateIndex').innerHTML=plates.map(([id],i)=>'<button aria-label="第'+(i+1)+'张，'+media[id][0]+'"></button>').join('');
all('#plateIndex button').forEach((b,i)=>b.onclick=()=>paintPlate(i));
all('[data-turn]').forEach(b=>b.onclick=()=>turnPlate(+b.dataset.turn));
$('#visitPlate').onclick=()=>go(plates[platePage][1]);
$('#seePlate').onclick=()=>openPlate(platePage);
$('#visit').addEventListener('click',e=>{
 const b=e.target.closest('[data-photo]');if(b)openPlate(plates.findIndex(p=>p[0]===+b.dataset.photo));
});
document.addEventListener('keydown',e=>{
 if(e.target===photoPort&&photoPort.classList.contains('zoomed'))return; if(e.altKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
 if(modal.open?$('#lightbox').hidden:!album.contains(e.target))return;
 e.preventDefault();turnPlate(e.key==='ArrowRight'?1:-1);
});
swipePhotos($('#seePlate'),turnPlate);swipePhotos(fullPlate,d=>{if(!photoPort.classList.contains('zoomed'))turnPlate(d)});
paintPlate(0);
// Fit the actual photo ratio on phones. Zoom is local to this viewer, with native touch scrolling.
const photoPort=$('#photoPort'),enlarge=$('#enlarge');
let pan=null;
function fitPhoto(){
 if(!modal.open||$('#lightbox').hidden||!fullPlate.naturalWidth)return;
 const height=Math.max(100,Math.min(window.innerHeight-210,photoPort.clientWidth*fullPlate.naturalHeight/fullPlate.naturalWidth));
 photoPort.style.height=height+'px';
 if(photoPort.classList.contains('zoomed')){
  photoPort.scrollLeft=photoPort.clientWidth/2;photoPort.scrollTop=photoPort.clientHeight/2;
 }
}
function resetZoom(){
 photoPort.classList.remove('zoomed');pan=null;
 enlarge.textContent='放大两倍';enlarge.setAttribute('aria-pressed','false');
 photoPort.scrollTop=photoPort.scrollLeft=0;
 requestAnimationFrame(fitPhoto);
}
fullPlate.addEventListener('load',fitPhoto);window.addEventListener('resize',fitPhoto);
modal.addEventListener('close',resetZoom);
enlarge.onclick=()=>{
 if(photoPort.classList.contains('zoomed')){resetZoom();return}
 photoPort.classList.add('zoomed');enlarge.textContent='还原画幅';enlarge.setAttribute('aria-pressed','true');fitPhoto();photoPort.focus({preventScroll:true});
};
photoPort.addEventListener('pointerdown',e=>{
 if(e.pointerType!=='mouse'||e.button!==0||!photoPort.classList.contains('zoomed'))return;
 pan={x:e.clientX+photoPort.scrollLeft,y:e.clientY+photoPort.scrollTop};photoPort.setPointerCapture(e.pointerId);
});
photoPort.addEventListener('pointermove',e=>{
 if(!pan||!photoPort.hasPointerCapture(e.pointerId))return;
 photoPort.scrollLeft=pan.x-e.clientX;photoPort.scrollTop=pan.y-e.clientY;
});
photoPort.addEventListener('lostpointercapture',()=>pan=null);
