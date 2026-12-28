const pages = new Map(all('main > [data-page]').map(page=>[page.id,page]));
const homeParts = [$('#intro'),$('#explore')];
const homeTitle = document.title;
let activePage = '';
let appliedHash = '';
function plainClick(event){return event.button===0&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey}
function destination(hash){
 if(hash.startsWith('#walk='))return {id:'mine',anchor:null};
 const target=document.getElementById(hash.slice(1));
 const page=target?.closest('[data-page]');
 if(page&&pages.has(page.id))return {id:page.id,anchor:target===page?null:target};
 if(target?.closest('#explore'))return {id:'top',anchor:target};
 return {id:'top',anchor:null};
}
function focusPage(el){
 if(!el.matches('a[href],button,input,select,textarea,[tabindex]'))el.tabIndex=-1;
 el.focus({preventScroll:true});
}
function showPage(id,{anchor=null,focus=undefined,block='start',position=null}={}){
 const page=pages.get(id),home=id==='top';
 const changed=activePage!==id;
 const fromMenu=navPanel.contains(document.activeElement);
 if(document.body.classList.contains('quiet'))setQuiet(false,false);
 if(changed)all('dialog[open]').forEach(dialog=>dialog.close());
 setOpen(false,fromMenu);
 if(changed){
  activePage=id;
  homeParts.forEach(el=>el.hidden=!home);
  pages.forEach((el,name)=>el.hidden=name!==id);
  $('#pageTrail').hidden=home;
  $('#pageName').textContent=page?.dataset.page||'';
  document.title=page?page.dataset.page+' · 慢游遂宁':homeTitle;
 }
 const target=anchor?.getClientRects().length?anchor:null;
 const hash=location.hash;
 all('.siteHeader a[href^="#"]').forEach(link=>{
  const current=link.hash==='#explore'?hash==='#explore':link.hash==='#'+id&&hash!=='#explore';
  link.classList.toggle('active',current);
  if(current)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');
 });
 if(position!==null)window.scrollTo({top:position,behavior:'instant'});
 else if(target)target.scrollIntoView({block,behavior:'instant'});
 else window.scrollTo({top:0,behavior:'instant'});
 if(focus!==false)focusPage(focus||target||page?.querySelector('h2')||$('#intro h1'));
 if(id==='tips')syncFAQ();
 if(id==='guide'&&changed)void refreshGuideStatus();
 onScroll();
}
function navigate(hash,options={}){
 const dest=destination(hash);
 if(location.hash!==hash){
  history.replaceState({...history.state,suiningY:scrollY},'');
  history.pushState(null,'',hash);
 }
 appliedHash=location.hash;
 showPage(dest.id,{anchor:dest.anchor,...options});
}
function jump(el,focus=el,block='start'){
 const hash='#'+(el.closest('[data-page]')?.id||'top');
 navigate(hash,{anchor:el.id===hash.slice(1)?null:el,focus,block});
}
function initNavigation(){
 history.scrollRestoration='manual';
 document.addEventListener('click',event=>{
  if(event.defaultPrevented||!plainClick(event))return;
  const link=event.target.closest('a[href^="#"]');
  if(!link||link.target||link.hasAttribute('download'))return;
  if(link.matches('.skip')){
   event.preventDefault();
   focusPage(pages.get(activePage)?.querySelector('h2')||$('#intro h1'));
   window.scrollTo({top:0,behavior:'instant'});onScroll();return;
  }
  const hash=link.hash;
  if(!hash||!['#top','#explore'].includes(hash)&&!pages.has(hash.slice(1)))return;
  event.preventDefault();
  if(link.hasAttribute('data-clear'))resetPlaces();
  navigate(hash);
 });
 function fromLocation(focus){
  appliedHash=location.hash;
  const dest=destination(appliedHash);
  showPage(dest.id,{anchor:dest.anchor,focus,position:history.state?.suiningY??null});
 }
 window.addEventListener('popstate',()=>fromLocation(undefined));
 window.addEventListener('hashchange',()=>{if(appliedHash!==location.hash)fromLocation(undefined)});
 fromLocation(false);
}
