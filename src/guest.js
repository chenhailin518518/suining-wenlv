// Static Pages edition. All editable guest records remain in the browser.
function persist(field,key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch{storage=false}}
function persistTrip(){persist('trip',key,trip);persist('planDays',planKey,planDays)}
function showStorage(){ $('#memory').textContent=storage?'访客记录保存在当前浏览器。':'浏览器未能保存，请在离开前导出行程。' }
function refreshStars(){ all('[data-save-key]').forEach(b=>{b.setAttribute('aria-pressed',saved.has(b.dataset.saveKey));b.textContent=starText(b.dataset.saveKey)}) }
function updateProfilePanel(){}
function restoreAccount(){}
async function service(){throw Error('offline')}
