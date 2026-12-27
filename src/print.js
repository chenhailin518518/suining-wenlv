// Chrome treats sibling file URLs as cross-origin. Fetch embedded copies only when printing offline.
let offlineArt;
async function printable(id){
 if(location.protocol!=='file:')return 'media/'+id+'.jpg';
 if(!offlineArt)offlineArt=new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src='media/print.js';
  script.onload=()=>resolve(window.suiningPrint);script.onerror=()=>{offlineArt=null;reject(new Error('Missing offline art'))};
  document.head.append(script);
 });
 return 'data:image/jpeg;base64,'+(await offlineArt)[id];
}
