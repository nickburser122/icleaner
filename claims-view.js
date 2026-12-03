const STATUS_AR={pending:'قيد الانتظار',approved:'موافقة',protocol:'يتم اتباع البروتوكول',rejected:'رفض'};
const STATUS_EN={pending:'Pending',approved:'Approved',protocol:'Follow ST Protocol',rejected:'Rejected'};
const STATUS_HEADER=/^(?:(?:claim|approval|authorization|authorisation|decision) status|claim (?:approval|decision)|approval|status)$/i;
const labelKey=value=>String(value||'').normalize('NFKC').trim().replace(/[\s_–—-]+/g,' ');
const claimStatusColumn=ds=>ds?.columns.find(c=>/^claim (?:status|approval|decision)$/i.test(labelKey(c.label)))||ds?.columns.find(c=>/^status$/i.test(labelKey(c.label)))||ds?.columns.find(c=>STATUS_HEADER.test(labelKey(c.label)));
const isClaimStatus=(c,ds=App.ds)=>!!c&&c.id===claimStatusColumn(ds)?.id;
const statusCache=new Map();
function statusKind(raw){
const key=String(raw??'');
if(statusCache.has(key))return statusCache.get(key);
const s=key.normalize('NFKC').toLowerCase().replace(/[\u0640\u064b-\u065f]/g,'').replace(/s\s*\.\s*t\b/g,'st').replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/^(?:(?:claim|request|authorization|approval) )?(?:status|decision)\s+|^(?:this |the )?(?:claim|request|case)\s+(?!(?:approval|decision) pending\b)(?:(?:has been|was|is)\s+)?|^(?:currently|still)\s+/,'').replace(/\s+(?:status|claim)$/,'');
let kind='';
if(/^(?:pending(?: (?:approval|review|decision|authorization|response|confirmation))?|(?:approval|decision|review) pending|(?:under|in) (?:(?:clinical|medical|manual) )?review|awaiting (?:approval|review|decision|authorization|response|confirmation|processing)|waiting(?: for (?:approval|review|decision|authorization|response|confirmation|processing))?|on hold (?:pending|for) (?:approval|review|decision)|not yet approved|in (?:the )?queue|queued for (?:review|approval)|قيد الانتظار|بانتظار (?:الموافقة|المراجعة|القرار)|في الانتظار|معلق|معلقة)$/.test(s))kind='pending';
else if(/^(?:(?:fully |finally )?(?:approved|accepted|authorized|authorised|granted)|approval (?:granted|confirmed)|(?:has been )?approved by (?:the )?(?:reviewer|insurer|payer|team)|موافقة|موافق عليه|تمت الموافقة|معتمد)$/.test(s))kind='approved';
else if(/^(?:(?:follow(?:ing)?|apply|use|adhere to|please follow|must follow|continue (?:with|following)|proceed (?:with|according to)) (?:the )?(?:st|step therapy) protocol|(?:st|step therapy) protocol(?: (?:to be followed|required|applies|must be followed))|(?:follow|apply|use) protocol (?:st|step therapy)|يتم اتباع البروتوكول|اتبع البروتوكول|اتباع البروتوكول)$/.test(s))kind='protocol';
else if(/^(?:(?:fully |finally )?(?:rejected|denied|declined|not approved|disapproved)|(?:rejected|denied|declined) by (?:the )?(?:reviewer|insurer|payer|team)|(?:rejected|denied|declined) (?:due to|because of|reason) .+|رفض|مرفوض|تم الرفض|غير موافق عليه)$/.test(s))kind='rejected';
if(statusCache.size>=5000)statusCache.clear();
statusCache.set(key,kind);
return kind;
}
function viewCell(col,raw,ds=App.ds,enabled=App.ui?.translateStatus!==false){
return enabled&&isClaimStatus(col,ds)?STATUS_AR[statusKind(raw)]||raw:raw;
}
function presetDefaultEnabled(){try{return localStorage.getItem('icleaner-id-status-default')!=='off'}catch{return true}}
function makeFilterKey(v){return String(v??'').trim().toLowerCase()}
function hasPendingFilter(){return Boolean(claimStatusColumn(App.ds)&&App.ui.hidePending)}
function filterTotal(ui=App.ui){return Object.values(ui.filters).filter(v=>v.length).length+Number(ui.changedOnly)+Number(ui.hidePending&&!!claimStatusColumn(App.ds))}
function stripPendingFilter(){
const s=claimStatusColumn(App.ds),v=s&&App.ui.filters[s.id];
if(!v)return;
const keep=v.filter(k=>statusKind(k)!=='pending');
if(keep.length)App.ui.filters[s.id]=keep;else delete App.ui.filters[s.id];
}
function restoreView(part){
if(!App.ds)return;
const d=defaultUI(App.ds);
if((part==='translation'||part==='all')&&App.ui.translateStatus!==d.translateStatus){App.ui.translateStatus=d.translateStatus;App.tally={};idxRebuild()}
if(part==='sort'||part==='all'){App.ui.sortKey=d.sortKey;App.ui.sortDir=d.sortDir}
if(part==='filters'||part==='all'){App.ui.filters={};App.ui.changedOnly=false;App.ui.hidePending=d.hidePending}
if(part==='all'){clearTimeout(sT);App.ui.q='';qInput.value='';qClear.classList.remove('show')}
refreshClaimView();
}
function refreshClaimView(){tw.scrollTop=0;saveUI();renderAll()}
function toggleTranslation(){if(!claimStatusColumn(App.ds))return;App.ui.translateStatus=!App.ui.translateStatus;App.tally={};idxRebuild();refreshClaimView()}
function updateViewActions(){
const status=claimStatusColumn(App.ds);
$('translateToggle').hidden=!status;
$('translateToggle').setAttribute('aria-pressed',String(!!status&&App.ui.translateStatus));
$('translateState').textContent=App.ui.translateStatus?'On':'Off';
$('swTranslate').disabled=!status;
$('swTranslate').checked=!!status&&App.ui.translateStatus;
$('swNewPreset').checked=presetDefaultEnabled();
}
let draftFilters=null;
const FILTER_BATCH=100;
const fvCalm=matchMedia('(prefers-reduced-motion:reduce)');
const fvEmpty=Object.assign(document.createElement('p'),{className:'d-hint filter-empty',textContent:'No matching values.'});
function openFilters(id){
const cols=App.ds.columns;
if(!cols.length)return;
const status=claimStatusColumn(App.ds);
const first=cols.find(c=>c.id===id)?.id||Object.keys(App.ui.filters)[0]||status?.id||cols[0].id;
draftFilters={filters:Object.fromEntries(Object.entries(App.ui.filters).map(([k,v])=>[k,new Set(v)])),col:first,hidePending:App.ui.hidePending,changedOnly:App.ui.changedOnly,limit:FILTER_BATCH};
$('filterSearch').value='';
$('filterPending').hidden=!status;
$('filterPendingToggle').checked=draftFilters.hidePending;
$('filterChanged').hidden=!App.changed.size&&!draftFilters.changedOnly;
$('filterChangedToggle').checked=draftFilters.changedOnly;
buildFilterColumns();renderFilterValues();$('filterOptions').scrollTop=0;openModal('filterModal');
revealFilterColumn(true,true);
}
function revealFilterColumn(center,instant){
const strip=$('filterColumns'),b=strip.querySelector('[aria-pressed="true"]');
if(!b)return;
const s=strip.getBoundingClientRect(),r=b.getBoundingClientRect();
if(!center&&r.left>=s.left+12&&r.right<=s.right-12)return;
strip.scrollBy({left:r.left-s.left-(strip.clientWidth-r.width)/2,behavior:instant||fvCalm.matches?'auto':'smooth'});
}
function buildFilterColumns(){
$('filterColumns').innerHTML=App.ds.columns.map(c=>'<button type="button" class="filter-col" data-column="'+esc(c.id)+'"><span>'+esc(c.label)+'</span><em></em></button>').join('');
syncFilterColumns();
}
function syncFilterColumns(){
for(const b of $('filterColumns').children){
const n=draftFilters.filters[b.dataset.column]?.size||0,em=b.lastChild;
b.setAttribute('aria-pressed',String(b.dataset.column===draftFilters.col));
if(n)em.textContent=n;
em.classList.toggle('on',!!n);
}
}
function syncFilterHeading(){
const id=draftFilters.col,n=draftFilters.filters[id]?.size||0;
$('filterColumnLabel').textContent=App.ds.columns[colIdx(id)].label+(n?' · '+nf(n)+' selected':'');
$('filterClearColumn').disabled=!n;
}
function fvRow(v){
let el=draftFilters.rows.get(v.k);
if(!el){
el=document.createElement('label');
el.className='scheck filter-value';
el.innerHTML='<input type="checkbox"><span dir="auto">'+esc(v.label)+(v.label!==v.raw&&v.k?'<small dir="auto">'+esc(v.raw)+'</small>':'')+'</span><em>'+nf(v.n)+'</em>';
el.firstChild.value=v.k;
draftFilters.rows.set(v.k,el);
}
return el;
}
function fvPatch(box,els){
const keep=new Set(els);
for(const n of [...box.children])if(!keep.has(n))n.remove();
let cur=box.firstChild;
for(const el of els){if(el===cur)cur=cur.nextSibling;else box.insertBefore(el,cur)}
}
function filterValues(id){
const ci=colIdx(id),col=App.ds.columns[ci],m=new Map();
for(const row of App.rows){
const raw=row.cells[ci]??'',k=makeFilterKey(raw),entry=m.get(k);
if(entry)entry.n++;else m.set(k,{k,raw,n:1});
}
for(const k of draftFilters.filters[id]||[])if(!m.has(k))m.set(k,{k,raw:k,n:0});
return [...m.values()].sort((a,b)=>Number(!a.k)-Number(!b.k)||coll.compare(a.raw,b.raw)).map(v=>({...v,label:v.k?viewCell(col,v.raw):'(Blank)'}));
}
function renderFilterValues(){
const id=draftFilters.col,sel=draftFilters.filters[id],list=$('filterList');
const query=makeFilterKey($('filterSearch').value);
const fresh=draftFilters.valueColumn!==id;
if(fresh){draftFilters.valueColumn=id;draftFilters.values=filterValues(id);draftFilters.rows=new Map()}
const values=draftFilters.values.filter(v=>makeFilterKey(v.label).includes(query)||v.k.includes(query));
const els=values.slice(0,draftFilters.limit).map(v=>{const el=fvRow(v);el.firstChild.checked=!!sel?.has(v.k);return el});
fvPatch(list,els.length?els:[fvEmpty]);
if(fresh&&!fvCalm.matches)list.animate([{opacity:.25,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:240,easing:'cubic-bezier(.22,1,.36,1)'});
$('filterMore').hidden=values.length<=draftFilters.limit;
syncFilterHeading();
}
function bindClaimView(){
$('translateToggle').addEventListener('click',toggleTranslation);
$('swTranslate').addEventListener('change',toggleTranslation);
$('swNewPreset').addEventListener('change',e=>{try{localStorage.setItem('icleaner-id-status-default',e.target.checked?'on':'off')}catch{e.target.checked=presetDefaultEnabled();toast('Could not save the default in this browser','x')}});
$('filterColumns').addEventListener('click',e=>{
const b=e.target.closest('[data-column]');if(!b)return;
draftFilters.col=b.dataset.column;draftFilters.limit=FILTER_BATCH;$('filterSearch').value='';
syncFilterColumns();renderFilterValues();$('filterOptions').scrollTop=0;
revealFilterColumn(true);
});
$('filterOptions').addEventListener('change',e=>{
if(!e.target.matches('.filter-value input'))return;
const sel=draftFilters.filters[draftFilters.col]||=new Set(),k=e.target.value;
if(e.target.checked)sel.add(k);else sel.delete(k);
if(e.target.checked&&draftFilters.hidePending&&isClaimStatus(App.ds.columns[colIdx(draftFilters.col)])&&statusKind(k)==='pending'){draftFilters.hidePending=false;$('filterPendingToggle').checked=false}
syncFilterHeading();syncFilterColumns();
if(fvCalm.matches)revealFilterColumn();
});
$('filterColumns').addEventListener('transitionend',e=>{if(e.propertyName==='max-width')revealFilterColumn()});
$('filterSearch').addEventListener('input',()=>{draftFilters.limit=FILTER_BATCH;renderFilterValues();$('filterOptions').scrollTop=0});
$('filterMore').addEventListener('click',()=>{draftFilters.limit+=FILTER_BATCH;renderFilterValues();if($('filterMore').hidden)$('filterApply').focus()});
$('filterClearColumn').addEventListener('click',()=>{delete draftFilters.filters[draftFilters.col];syncFilterColumns();renderFilterValues();$('filterSearch').focus()});
$('filterPendingToggle').addEventListener('change',e=>{
draftFilters.hidePending=e.target.checked;
const s=claimStatusColumn(App.ds),sel=s&&draftFilters.filters[s.id];
if(!e.target.checked||!sel)return;
let hit=false;
for(const k of [...sel])if(statusKind(k)==='pending'){sel.delete(k);hit=true}
if(hit){syncFilterColumns();renderFilterValues()}
});
$('filterChangedToggle').addEventListener('change',e=>{draftFilters.changedOnly=e.target.checked});
$('filterClearAll').addEventListener('click',()=>{draftFilters.filters={};draftFilters.hidePending=draftFilters.changedOnly=false;$('filterPendingToggle').checked=$('filterChangedToggle').checked=false;syncFilterColumns();renderFilterValues()});
$('filterApply').addEventListener('click',()=>{
App.ui.filters=Object.fromEntries(Object.entries(draftFilters.filters).filter(([,s])=>s.size).map(([id,s])=>[id,[...s]]));
App.ui.hidePending=draftFilters.hidePending;App.ui.changedOnly=draftFilters.changedOnly;
closeModal('filterModal');refreshClaimView();$('openFilters')?.focus({preventScroll:true});
});
$('filterClose').addEventListener('click',()=>closeModal('filterModal'));
$('filterCancel').addEventListener('click',()=>closeModal('filterModal'));
}
