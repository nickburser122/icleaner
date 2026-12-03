(()=>{
const stage=window.STAGE,mob=!!window.MOB;
if(mob){document.documentElement.style.setProperty('--w','390px');document.documentElement.style.setProperty('--h','780px')}
const f=document.getElementById('f'),bar=document.getElementById('bar'),wait=ms=>new Promise(r=>setTimeout(r,ms));
f.addEventListener('load',async()=>{
try{
const d=f.contentDocument,w=f.contentWindow;
await wait(500);
d.getElementById('aSample').click();
await wait(1800);
if(stage==='review'){bar.textContent='review open: '+d.getElementById('review').classList.contains('on');bar.id='done';return}
d.getElementById('rvGo').click();
await wait(1800);
const log=[];
if(stage==='sort'||stage==='sorted'){
d.getElementById('openSort').click();await wait(500);
if(stage==='sorted'){
const add=()=>[...d.querySelectorAll('#sortAdd [data-column]')];
add()[0]&&add()[0].click();await wait(250);
add()[1]&&add()[1].click();await wait(250);
const dir=d.querySelectorAll('.sort-rule [data-dir="-1"]');dir[dir.length-1]&&dir[dir.length-1].click();await wait(250);
const up=d.querySelectorAll('.sort-rule [data-move="-1"]');up[up.length-1]&&up[up.length-1].click();await wait(500);
if(window.APPLY){d.getElementById('sortApply').click();await wait(700)}
}
log.push('applied='+w.eval('JSON.stringify(App.ui.sorts)')+' draft='+w.eval('JSON.stringify(draftSort&&draftSort.list)'));
log.push('btn='+(d.getElementById('openSort')||{}).textContent+' | foot='+d.getElementById('tableFoot').textContent.slice(0,120));
log.push(w.eval('App.view.slice(0,6).map(i=>App.rows[i].cells.slice(0,5).join(" | ")).join("\\n")'));
}
if(stage==='header'){
const th=d.querySelectorAll('#thd th[data-k]');th[1].click();await wait(200);
const ev=new w.MouseEvent('click',{bubbles:true,shiftKey:true});th[2].dispatchEvent(ev);await wait(200);
log.push('sorts='+w.eval('JSON.stringify(App.ui.sorts)'));
}
bar.textContent=log.join('\n')||'ok';
}catch(e){bar.textContent='ERROR '+e.message+' '+e.stack}
bar.id='done';
});
f.src='index.html';
})();
