const STATUS_AR={pending:'قيد الانتظار',approved:'موافقة',protocol:'يتم اتباع البروتوكول',rejected:'رفض'};
const STATUS_EN={pending:'Pending',approved:'Approved',protocol:'Follow ST Protocol',rejected:'Rejected'};
const STATUS_HEADER=/^(?:(?:claim|approval|authorization|authorisation|decision) status|claim (?:approval|decision)|approval|status)$/i;
const labelKey=value=>String(value||'').normalize('NFKC').trim().replace(/[\s_–—-]+/g,' ');
const claimStatusColumn=ds=>ds?.columns.find(c=>/^claim (?:status|approval|decision)$/i.test(labelKey(c.label)))||ds?.columns.find(c=>/^status$/i.test(labelKey(c.label)))||ds?.columns.find(c=>STATUS_HEADER.test(labelKey(c.label)));
const isClaimStatus=(c,ds=App.ds)=>!!c&&c.id===claimStatusColumn(ds)?.id;
const statusCache=new Map();
const STATUS_LEAD='(?:(?:has been|have been|had been|was|were|is|are|been|got|now|already|fully|finally|final|totally|completely|automatically|auto|system|manually|medically|clinically|technically|administratively) )*';
const STATUS_OK_RE=new RegExp('^(?:'+STATUS_LEAD+'(?:approved|approve|approval(?: (?:granted|confirmed|given|issued|received|obtained))?|accepted|acceptance|accept|authorized|authorised|granted|cleared|passed|allowed)|موافق عليها|موافق عليه|موافقة|موافق|تمت الموافقة|تم الموافقة|تم القبول|تم الاعتماد|مقبولة|مقبول|معتمدة|معتمد|مصرح به|مصرح)(?: (.+))?$');
const STATUS_NO_RE=new RegExp('^(?:'+STATUS_LEAD+'(?:rejected|rejection|reject|denied|denial|deny|declined|decline|refused|refusal|refuse|disapproved|disapproval|disapprove|unapproved|disallowed|unauthorized|unauthorised|turned down|not (?:approved|accepted|authorized|authorised|granted|allowed|covered|cleared|passed)|non ?(?:approved|covered)|no approval|approval (?:denied|rejected|declined|refused|withheld))|تم رفض|تم الرفض|مرفوضة|مرفوض|رفض|غير موافق عليها|غير موافق عليه|غير موافق|غير مقبولة|غير مقبول|غير معتمدة|غير معتمد)(?: (.+))?$');
const STATUS_OK_TAIL=/^(?:(?:by|from|via|per|on|at|dated?|as of) .+|\d[\d ]*)$/;
const STATUS_REASON=/^(?:due to|because|reason)\b/;
const STATUS_OPEN=/\b(?:pending|review\w*|appeal\w*|reopen\w*|overturn\w*|revers\w*|resubmi\w*|protocol|awaiting|waiting|hold|yet|then|later|but)\b/;
const STATUS_FLIP_OK=/\b(?:reject\w*|denied|denial|declin\w*|refus\w*|condition\w*|partial\w*|except\w*|subject|limited|only)\b/;
const STATUS_FLIP_NO=/\b(?:approved|accepted|granted|authori[sz]ed)\b/;
const STATUS_NEG=/\b(?:not|non|never|un) ?(?:approved|accepted|granted|authori[sz]ed)\b/g;
const STATUS_SPLIT=/[\/|,;،؛\n\r]+|\s[-–—]\s|\s(?:and|or|&|و)\s/i;
function okStatus(s){const m=STATUS_OK_RE.exec(s);return!!m&&(!m[1]||(STATUS_OK_TAIL.test(m[1])&&!STATUS_OPEN.test(m[1])&&!STATUS_FLIP_OK.test(m[1])))}
function noStatus(s){const m=STATUS_NO_RE.exec(s);return!!m&&(!m[1]||STATUS_REASON.test(m[1])||(!STATUS_OPEN.test(m[1])&&!STATUS_FLIP_NO.test(m[1].replace(STATUS_NEG,''))))}
function statusOf(text){
const s=String(text).normalize('NFKC').toLowerCase().replace(/[\u0640\u064b-\u065f]/g,'').replace(/s\s*\.\s*t\b/g,'st').replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/^(?:(?:claim|request|authorization|approval) )?(?:status|decision)\s+|^(?:this |the )?(?:claim|request|case)\s+(?!(?:approval|decision) pending\b)(?:(?:has been|was|is)\s+)?|^(?:currently|still)\s+/,'').replace(/\s+(?:status|claim)$/,'');
let kind='';
if(/^(?:pending(?: (?:approval|review|decision|authorization|response|confirmation))?|(?:approval|decision|review) pending|(?:under|in) (?:(?:clinical|medical|manual) )?review|awaiting (?:approval|review|decision|authorization|response|confirmation|processing)|waiting(?: for (?:approval|review|decision|authorization|response|confirmation|processing))?|on hold (?:pending|for) (?:approval|review|decision)|not yet approved|in (?:the )?queue|queued for (?:review|approval)|قيد الانتظار|بانتظار (?:الموافقة|المراجعة|القرار)|في الانتظار|معلق|معلقة)$/.test(s))kind='pending';
else if(okStatus(s)||/^(?:موافقة|موافق عليه|تمت الموافقة|معتمد)$/.test(s))kind='approved';
else if(/^(?:(?:follow(?:ing)?|apply|use|adhere to|please follow|must follow|continue (?:with|following)|proceed (?:with|according to)) (?:the )?(?:st|step therapy) protocol|(?:st|step therapy) protocol(?: (?:to be followed|required|applies|must be followed))|(?:follow|apply|use) protocol (?:st|step therapy)|يتم اتباع البروتوكول|اتبع البروتوكول|اتباع البروتوكول)$/.test(s))kind='protocol';
else if(noStatus(s)||/^(?:رفض|مرفوض|تم الرفض|غير موافق عليه)$/.test(s))kind='rejected';
return kind;
}
function statusKind(raw){
const key=String(raw??'');
if(statusCache.has(key))return statusCache.get(key);
let kind=statusOf(key);
if(!kind){
const parts=key.split(STATUS_SPLIT).filter(p=>p&&p.trim());
if(parts.length>1){const kinds=new Set(parts.map(statusOf));if(kinds.size===1)kind=[...kinds][0]}
}
if(statusCache.size>=5000)statusCache.clear();
statusCache.set(key,kind);
return kind;
}
const mergeOn=(ui=App.ui)=>ui?.protocolAsRejected!==false;
function shownKind(raw,merge=mergeOn()){const k=statusKind(raw);return merge&&k==='protocol'?'rejected':k}
function statusLabel(raw,enabled=App.ui?.translateStatus!==false,merge=mergeOn()){
const k=shownKind(raw,merge);
if(enabled)return STATUS_AR[k]||raw;
return k==='rejected'&&statusKind(raw)==='protocol'?STATUS_EN.rejected:raw;
}
function viewCell(col,raw,ds=App.ds,enabled=App.ui?.translateStatus!==false,merge=mergeOn()){
return isClaimStatus(col,ds)?statusLabel(raw,enabled,merge):raw;
}
function presetDefaultId(){try{const id=localStorage.getItem('icleaner-default-preset');if(['ids','inac','cna','all'].includes(id))return id;return localStorage.getItem('icleaner-id-status-default')==='off'?'inac':'ids'}catch{return 'ids'}}
function headerDefaultEnabled(){try{return localStorage.getItem('icleaner-header-default')==='on'}catch{return false}}
function syncPresetSettings(){
const id=presetDefaultId(),preset=PSET.find(p=>p.id===id);
ddDefaultPreset.setVal(preset?preset.name:'All columns');
ddDefaultPreset.setItems(PSET.map(p=>({v:p.id,label:p.name,sel:p.id===id})).concat({v:'all',label:'All columns',sel:id==='all'}));
$('swHeaderDefault').checked=headerDefaultEnabled();
$('swHeader').disabled=!App.ui;
$('swHeader').checked=!!App.ui?.exHeader;
}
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
if((part==='translation'||part==='all')&&(App.ui.translateStatus!==d.translateStatus||App.ui.protocolAsRejected!==d.protocolAsRejected)){App.ui.translateStatus=d.translateStatus;App.ui.protocolAsRejected=d.protocolAsRejected;App.tally={};idxRebuild()}
if(part==='sort'||part==='all')setSorts(d.sorts);
if(part==='filters'||part==='all'){App.ui.filters={};App.ui.changedOnly=false;App.ui.hidePending=d.hidePending}
if(part==='all'){clearTimeout(sT);App.ui.q='';qInput.value='';qClear.classList.remove('show')}
refreshClaimView();
}
function refreshClaimView(){tw.scrollTop=0;saveUI();renderAll()}
function applyClaimPanel(id,trigger){
const dataset=App.ds,ui=App.ui;
closeModal(id);
tw.scrollTop=0;saveUI();
const refresh=()=>{
if(App.ds!==dataset||App.ui!==ui)return;
const focused=document.activeElement;
const restore=focused===document.body||filterBar.contains(focused);
renderAll();
if(restore&&!document.querySelector('.modal.on')&&!document.body.classList.contains('drawer-open'))$(trigger)?.focus({preventScroll:true});
};
if(motionOff()||document.hidden)refresh();else requestAnimationFrame(()=>setTimeout(refresh,0));
}
function toggleTranslation(){if(!claimStatusColumn(App.ds))return;App.ui.translateStatus=!App.ui.translateStatus;App.tally={};idxRebuild();refreshClaimView()}
function toggleProtocol(){if(!claimStatusColumn(App.ds))return;App.ui.protocolAsRejected=App.ui.protocolAsRejected===false;App.tally={};idxRebuild();refreshClaimView()}
function syncProtocolSwitch(){
const status=claimStatusColumn(App.ds);
$('swProtocol').disabled=!status;
$('swProtocol').checked=!!status&&App.ui.protocolAsRejected!==false;
}
function updateViewActions(){
const status=claimStatusColumn(App.ds);
$('translateToggle').hidden=!status;
$('translateToggle').setAttribute('aria-pressed',String(!!status&&App.ui.translateStatus));
$('translateState').textContent=App.ui.translateStatus?'On':'Off';
$('swTranslate').disabled=!status;
$('swTranslate').checked=!!status&&App.ui.translateStatus;
syncPresetSettings();
syncProtocolSwitch();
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
const SV=p=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';
const SIC={grip:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>',asc:SV('<path d="M12 19V5M6 11l6-6 6 6"/>'),desc:SV('<path d="M12 5v14M6 13l6 6 6-6"/>'),up:SV('<path d="M6 15l6-6 6 6"/>'),down:SV('<path d="M6 9l6 6 6-6"/>'),x:SV('<path d="M7 7l10 10M17 7L7 17"/>')};
const SORT_EASE='cubic-bezier(.22,1,.36,1)';
let draftSort=null,sortDrag=null;
function sortDirLabels(col){
if(isClaimStatus(col)||!RIGHT.has(col.type))return['A → Z','Z → A'];
if(col.type==='date')return['Oldest first','Newest first'];
if(col.type==='duration')return['Shortest','Longest'];
return['1 → 9','9 → 1'];
}
function openSort(){
if(!App.ds?.columns.length)return;
draftSort={list:sortRules().map(s=>({...s})),rows:new Map()};
$('sortSearch').value='';
$('sortRules').innerHTML='';
renderSort(false);renderSortAdd();$('sortBody').scrollTop=0;
openModal('sortModal');
}
function srRow(k){
let li=draftSort.rows.get(k);
if(li)return li;
const col=App.ds.columns[colIdx(k)],[a,z]=sortDirLabels(col);
li=document.createElement('li');
li.className='sort-rule';li.dataset.k=k;
li.innerHTML='<button type="button" class="sort-grip" aria-label="Reorder '+esc(col.label)+' (drag or use arrow keys)">'+SIC.grip+'</button><span class="sort-no"></span><span class="sort-name"><small></small><span dir="auto" title="'+esc(col.label)+'">'+esc(col.label)+'</span></span><span class="sort-seg" role="group" aria-label="Direction for '+esc(col.label)+'"><i aria-hidden="true"></i><button type="button" data-dir="1">'+SIC.asc+'<span>'+a+'</span></button><button type="button" data-dir="-1">'+SIC.desc+'<span>'+z+'</span></button></span><span class="sort-mv"><button type="button" data-move="-1" aria-label="Move up">'+SIC.up+'</button><button type="button" data-move="1" aria-label="Move down">'+SIC.down+'</button></span><button type="button" class="sort-del" aria-label="Remove '+esc(col.label)+'">'+SIC.x+'</button>';
draftSort.rows.set(k,li);
return li;
}
function sortTops(list){const m=new Map();for(const el of list.children)m.set(el,el.offsetTop);return m}
function sortFlip(list,before,skip){
if(fvCalm.matches||document.documentElement.dataset.motion==='reduce')return;
for(const el of list.children){
if(el===skip)continue;
if(!before.has(el)){el.animate([{opacity:0,transform:'translateY(-8px) scale(.97)'},{opacity:1,transform:'none'}],{duration:320,easing:SORT_EASE});continue}
const dy=before.get(el)-el.offsetTop;
if(dy)el.animate([{transform:'translateY('+dy+'px)'},{transform:'none'}],{duration:300,easing:SORT_EASE});
}
}
function renderSort(animate){
const list=$('sortRules'),before=animate?sortTops(list):null,n=draftSort.list.length;
const els=draftSort.list.map((s,i)=>{
const li=srRow(s.k),seg=li.querySelector('.sort-seg');
li.querySelector('.sort-no').textContent=i+1;
li.querySelector('small').textContent=i?'Then by':'Sort by';
seg.dataset.d=s.d;
seg.children[1].setAttribute('aria-pressed',String(s.d===1));
seg.children[2].setAttribute('aria-pressed',String(s.d===-1));
li.querySelector('[data-move="-1"]').disabled=i===0;
li.querySelector('[data-move="1"]').disabled=i===n-1;
return li;
});
fvPatch(list,els);
if(before)sortFlip(list,before);
$('sortEmpty').hidden=n>0;
$('sortCount').textContent=n?n+(n===1?' level':' levels'):'';
$('sortClearAll').disabled=!n;
}
function renderSortAdd(){
const q=makeFilterKey($('sortSearch').value),used=new Set(draftSort.list.map(s=>s.k));
const cols=App.ds.columns.filter(c=>!used.has(c.id)&&makeFilterKey(c.label).includes(q));
$('sortAdd').innerHTML=cols.length?cols.map(c=>'<button type="button" class="filter-col sort-chip" data-column="'+esc(c.id)+'"><span dir="auto">'+esc(c.label)+'</span><small>'+(c.visible?TYPE_LABEL[c.type]:'Hidden')+'</small></button>').join(''):'<p class="d-hint filter-empty">'+(used.size===App.ds.columns.length?'Every column is already in the sort.':'No matching columns.')+'</p>';
}
function sortSyncFromDOM(){
const by=new Map(draftSort.list.map(s=>[s.k,s]));
draftSort.list=[...$('sortRules').children].map(el=>by.get(el.dataset.k)).filter(Boolean);
renderSort(false);
}
function sortStep(li,dir){
const list=li.parentNode,before=sortTops(list);
if(dir<0&&li.previousElementSibling)list.insertBefore(li.previousElementSibling,li.nextElementSibling);
else if(dir>0&&li.nextElementSibling)list.insertBefore(li.nextElementSibling,li);
else return false;
sortFlip(list,before,sortDrag?.li);
return true;
}
function sortRemove(li){
const k=li.dataset.k,i=draftSort.list.findIndex(s=>s.k===k);
if(i<0||li.classList.contains('leaving'))return;
const next=li.nextElementSibling||li.previousElementSibling;
const done=()=>{draftSort.list=draftSort.list.filter(s=>s.k!==k);draftSort.rows.delete(k);li.classList.remove('leaving');renderSort(true);renderSortAdd();(next?.querySelector('.sort-del')||$('sortSearch')).focus({preventScroll:true})};
if(fvCalm.matches||document.documentElement.dataset.motion==='reduce'){done();return}
li.classList.add('leaving');
li.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateX(18px) scale(.97)'}],{duration:180,easing:'cubic-bezier(.4,0,1,1)'}).finished.then(done,done);
}
function bindSort(){
const list=$('sortRules');
list.addEventListener('click',e=>{
const li=e.target.closest('.sort-rule');if(!li)return;
const s=draftSort.list.find(x=>x.k===li.dataset.k);if(!s)return;
const dir=e.target.closest('[data-dir]'),mv=e.target.closest('[data-move]');
if(dir){s.d=+dir.dataset.dir;renderSort(false);return}
if(mv){
if(sortStep(li,+mv.dataset.move))sortSyncFromDOM();
const b=mv.disabled?li.querySelector('[data-move]:not(:disabled)'):mv;b?.focus({preventScroll:true});
return;
}
if(e.target.closest('.sort-del'))sortRemove(li);
});
list.addEventListener('keydown',e=>{
const g=e.target.closest('.sort-grip');if(!g||(e.key!=='ArrowUp'&&e.key!=='ArrowDown'))return;
e.preventDefault();
if(sortStep(g.parentNode,e.key==='ArrowUp'?-1:1))sortSyncFromDOM();
g.focus({preventScroll:true});
});
list.addEventListener('pointerdown',e=>{
const g=e.target.closest('.sort-grip');if(!g||e.button>0||draftSort.list.length<2)return;
e.preventDefault();
const li=g.parentNode,kids=[...list.children],pitch=kids.length>1?kids[1].offsetTop-kids[0].offsetTop:li.offsetHeight;
g.setPointerCapture(e.pointerId);
sortDrag={li,g,id:e.pointerId,y0:e.clientY,top0:li.offsetTop,base:kids[0].offsetTop,pitch,n:kids.length};
li.classList.add('dragging');list.classList.add('sorting');
});
list.addEventListener('pointermove',e=>{
const d=sortDrag;if(!d||e.pointerId!==d.id)return;
const max=d.base+(d.n-1)*d.pitch,want=clamp(d.top0+e.clientY-d.y0,d.base-10,max+10);
const target=clamp(Math.round((want-d.base)/d.pitch),0,d.n-1);
let cur=[...list.children].indexOf(d.li),moved=false;
while(cur!==target&&sortStep(d.li,target<cur?-1:1)){cur+=target<cur?-1:1;moved=true}
if(moved)sortSyncFromDOM();
d.li.style.transform='translateY('+(want-d.li.offsetTop)+'px)';
});
const end=e=>{
const d=sortDrag;if(!d||e.pointerId!==d.id)return;
sortDrag=null;
const from=d.li.style.transform;
d.li.style.transform='';
d.li.classList.remove('dragging');list.classList.remove('sorting');
if(from&&!fvCalm.matches)d.li.animate([{transform:from},{transform:'none'}],{duration:260,easing:SORT_EASE});
sortSyncFromDOM();
};
list.addEventListener('pointerup',end);
list.addEventListener('pointercancel',end);
$('sortAdd').addEventListener('click',e=>{
const b=e.target.closest('[data-column]');if(!b)return;
draftSort.list.push({k:b.dataset.column,d:1});
renderSort(true);renderSortAdd();
const li=draftSort.rows.get(b.dataset.column);
li?.scrollIntoView({block:'nearest',behavior:fvCalm.matches?'auto':'smooth'});
const nb=$('sortAdd').querySelector('[data-column]');(nb||li?.querySelector('[data-dir="1"]'))?.focus({preventScroll:true});
});
$('sortSearch').addEventListener('input',renderSortAdd);
$('sortClearAll').addEventListener('click',()=>{draftSort.list=[];renderSort(true);renderSortAdd();$('sortSearch').focus({preventScroll:true})});
$('sortApply').addEventListener('click',()=>{
setSorts(draftSort.list);
applyClaimPanel('sortModal','openSort');
});
$('sortClose').addEventListener('click',()=>closeModal('sortModal'));
$('sortCancel').addEventListener('click',()=>closeModal('sortModal'));
}
function bindClaimView(){
bindSort();
$('translateToggle').addEventListener('click',toggleTranslation);
$('swTranslate').addEventListener('change',toggleTranslation);
$('swProtocol').addEventListener('change',toggleProtocol);
$('swHeaderDefault').addEventListener('change',e=>{try{localStorage.setItem('icleaner-header-default',e.target.checked?'on':'off')}catch{e.target.checked=headerDefaultEnabled();toast('Could not save the default in this browser','x')}});
$('swHeader').addEventListener('change',e=>{if(!App.ui)return;App.ui.exHeader=e.target.checked;saveUI();renderExport()});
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
applyClaimPanel('filterModal','openFilters');
});
$('filterClose').addEventListener('click',()=>closeModal('filterModal'));
$('filterCancel').addEventListener('click',()=>closeModal('filterModal'));
}
