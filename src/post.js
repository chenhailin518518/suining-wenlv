// Render the postcard locally, including the original credit. Ignore out-of-date image loads.
const openPost=(()=>{
 const assets=/*CARD_IMAGES*/{},select=$('#postPlace'),input=$('#postText'),link=$('#postSave'),preview=$('#postView'),status=$('#postStatus');
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');canvas.width=1620;canvas.height=1080;
 const titles=['广德寺','灵泉寺','灵泉山','观音湖','圣莲岛','荷花','宋瓷','宋瓷博物馆','遂宁小吃'];
 let ticket=0,timer,objectUrl='',loaded,loadedKey='';
 plates.forEach((p,i)=>select.add(new Option(p[2],i)));
 function reset(){
  if(objectUrl)URL.revokeObjectURL(objectUrl);objectUrl='';
  preview.src='media/0s.jpg';preview.alt='遂宁插画明信片预览';link.removeAttribute('href');link.setAttribute('aria-disabled','true');
 }
 function draw(img,page,msg){
  const [id]=plates[page],ink='#123e3e',red='#a93a24',paper='#fff8e8',font='"Microsoft YaHei",sans-serif';
  function print(text,x,y,style,color=ink,max=1500){ctx.font=style;ctx.fillStyle=color;ctx.fillText(text,x,y,max)}
  ctx.fillStyle=paper;ctx.fillRect(0,0,1620,1080);
  const w=1516,h=731,scale=Math.max(w/img.width,h/img.height);
  if(id===3){
   ctx.fillStyle='#183639';ctx.fillRect(52,52,w,h);
   const fit=h/img.height;ctx.drawImage(img,810-img.width*fit/2,52,fit*img.width,h);
  }else ctx.drawImage(img,(img.width-w/scale)/2,(img.height-h/scale)*(id===4 ? .12 : .47),w/scale,h/scale,52,52,w,h);
  ctx.lineWidth=2;ctx.strokeStyle='#fff7e3ab';ctx.strokeRect(66,66,w-28,h-28);
  ctx.save();ctx.translate(111,58);ctx.fillStyle='#fffbebf5';ctx.fillRect(-38,-6,76,84+titles[page].length*59);
  [...titles[page]].forEach((c,j)=>print(c,-29,61+j*59,'58px SuiningBrush'));
  ctx.fillStyle=red;ctx.fillRect(-21,74+titles[page].length*59,42,42);print('印',-17,108+titles[page].length*59,'34px SuiningBrush',paper);ctx.restore();
  print('慢游遂宁',51,925,'106px SuiningBrush');print('四 川   ·   涪 江 两 岸',67,985,'30px '+font,red);
  ctx.beginPath();ctx.moveTo(530,842);ctx.lineTo(530,1000);ctx.strokeStyle='#bca982';ctx.stroke();
  const lines=[''];ctx.font='44px KaiTi,"SimSun",serif';
  for(const ch of msg){const j=lines.length-1;if(j===0&&ctx.measureText(lines[j]+ch).width>730)lines.push(ch);else lines[j]+=ch}
  lines.forEach((s,i)=>print(s,587,lines.length===1?913:876+65*i,'44px KaiTi,"SimSun",serif',ink,730));
  print('示意插画  /  慢游遂宁',588,1005,'25px '+font,'#53584c',755);
  ctx.save();ctx.translate(1462,916);ctx.rotate(-.21);ctx.strokeStyle=red;ctx.lineWidth=3.4;ctx.globalAlpha=.88;
  for(const r of [99,91]){ctx.beginPath();ctx.arc(0,0,r,0,2*Math.PI);ctx.stroke()}
  ctx.beginPath();for(const y of [-27,31]){ctx.moveTo(-87,y);ctx.lineTo(87,y)}ctx.stroke();
  ctx.textAlign='center';print('四 川',0,-42,'28px '+font,red);print('遂 宁',0,19,'50px SuiningBrush',red);print('旅 行 记',0,66,'25px '+font,red);ctx.restore();
 }
 async function renderCard(id){
  const page=+select.value,p=plates[page],key=p[4]||'p'+p[0];
  try{
   if(loadedKey!==key){
    const img=new Image();img.src='data:image/jpeg;base64,'+assets[key];
    await Promise.all([img.decode(),document.fonts.load('100px SuiningBrush','慢游遂宁')]);
    if(ticket!==id)return;loaded=img;loadedKey=key;
   }
   draw(loaded,page,input.value.trim()||input.placeholder);
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
   if(ticket!==id)return;if(!blob)throw Error();reset();objectUrl=URL.createObjectURL(blob);
   link.href=objectUrl;link.download='慢游遂宁-'+titles[page]+'-明信片.png';link.removeAttribute('aria-disabled');
   preview.alt='明信片 · '+p[2]+'。'+(input.value.trim()||input.placeholder)+' 示意插画';preview.src=objectUrl;
   status.textContent='仅在本机制作，留言不上传。';
  }catch{if(ticket===id){reset();status.textContent='这张插画暂时无法排版，请换一张再试。'}}
 }
 function update(delay=0){
  const id=++ticket;clearTimeout(timer);link.removeAttribute('href');link.setAttribute('aria-disabled','true');
  status.textContent='正在排版…';timer=setTimeout(()=>renderCard(id),delay);
 }
 select.onchange=()=>update();input.oninput=()=>update(110);
 modal.addEventListener('close',()=>{ticket++;clearTimeout(timer);reset();input.value=''});
 $('#makePost').onclick=()=>openPost(platePage);
 return page=>{preview.src='media/'+(plates[page][4]||'p'+plates[page][0])+'.jpg';select.value=String(page);openDialog('遂宁明信片','post');update()};
})();
