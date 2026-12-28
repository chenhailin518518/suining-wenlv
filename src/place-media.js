function escapeMedia(value){
 return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function mediaLink(source,label=source.label){
 return anchor(escapeMedia(source.url),escapeMedia(label));
}
function coverLabel(i){
 return places[i].name+' · 主题示意图';
}
function photoButton(i){
 return '<button type="button" class="photoEntry" data-place-photo="'+i+'" aria-label="放大查看'+escapeMedia(places[i].short)+'插画"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9V4h5m8 0h5v5M8 20H3v-5m18 0v5h-5"/></svg></button>';
}
function filmButton(dataAttr,i,name,label){
 return '<button type="button" class="placeFilm" '+dataAttr+'="'+i+'" aria-label="播放'+escapeMedia(name)+label+'"><svg aria-hidden="true"><use href="#play"/></svg><span>'+label+'</span></button>';
}
function mediaControls(i,album=true){
 if(!placeMedia[i])return '';
 return album&&i<7&&photoEntry(i)||photoButton(i);
}
function routeArt(i){
 const r=routeMedia[i];
 return placeCoverArt(r.cover)+photoButton(r.cover);
}
function detailMedia(i){
 const m=placeMedia[i];if(!m)return '';
 return '<div class="placeMediaCredits"><strong>主题示意图</strong>'+
  (m.note?'<p>'+escapeMedia(m.note)+'</p>':'')+
  '<div>'+mediaLink(m.photoSource,'查看发布方实景资料')+(m.footage?mediaLink(m.footage,'发布方视频（需联网）'):'')+'</div></div>';
}
function showScenicPhoto(i){
 const m=placeMedia[i], img=$('#scenicImage'), status=$('#scenicStatus');
 openDialog(places[i].name+' · 示意图','scenic-photo');
 const credit=$('#scenicCredit');
 credit.innerHTML=(m.note?'<p>'+escapeMedia(m.note)+'</p>':'')+mediaLink(m.photoSource);
 status.textContent='';img.hidden=false;img.alt=coverLabel(i);img.src='media/'+m.photo;
}
$('#scenicImage').addEventListener('error',e=>{
 if(!modal.open||$('#scenicFull').hidden||!e.target.getAttribute('src'))return;
 e.target.hidden=true;$('#scenicStatus').textContent='示意图暂未加载，可查看原文。';
});
$('main').addEventListener('click',e=>{
 const photo=e.target.closest('[data-place-photo]');
 if(photo)showScenicPhoto(+photo.dataset.placePhoto);
});
$('main').addEventListener('error',e=>{
 if(!e.target.matches?.('.placeCover'))return;
 e.target.hidden=true;e.target.previousElementSibling.hidden=false;
},true);
$('#districtFilms').innerHTML=[3,6,7,8,9].map((i,j)=>{
 const r=routeMedia[i];
 const originals=places.flatMap((p,id)=>p.district===j+1&&placeMedia[id]?.footage?[mediaLink(placeMedia[id].footage,p.short+'视频')]:[]);
 return '<article class="districtFilm"><div class="districtFilmPhoto imageFrame">'+routeArt(i)+'</div>'+
 '<div class="districtFilmText"><h4>'+districts[j+1]+'</h4><a data-route-view="'+i+'" href="#plan">'+escapeMedia(r.title)+' →</a>'+
 (originals.length?'<details><summary>发布方视频（需联网）</summary>'+originals.join('')+'</details>':'')+'</div></article>';
}).join('');
$('#districtFilms').addEventListener('click',e=>{
 const link=e.target.closest('[data-route-view]');
 if(link&&plainClick(e)){e.preventDefault();viewRoute(+link.dataset.routeView)}
});
