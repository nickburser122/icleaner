const DELIMS=[{d:'\t',label:'Tab'},{d:',',label:'Comma'},{d:';',label:'Semicolon'},{d:'|',label:'Pipe'},{d:'ws',label:'2+ spaces'}];
function modal(a){const m=new Map();let bv=0,bc=0;for(const x of a){const n=(m.get(x)||0)+1;m.set(x,n);if(n>bc||(n===bc&&x>bv)){bc=n;bv=x}}return{value:bv,count:bc}}
function splitRecords(text,d){
const s=String(text||'');
if(d==='ws')return s.split(/\r?\n/).map(l=>l.replace(/\u00A0/g,' ').trim()).filter(Boolean).map(l=>l.split(/ {2,}/).map(x=>x.trim()));
const out=[];
if(!s.includes('"')&&!s.includes('\r')&&!s.includes('\u00a0')){
for(const line of s.split('\n')){
const fields=line.split(d);let nonempty=false;
for(let j=0;j<fields.length;j++){fields[j]=fields[j].trim();if(fields[j])nonempty=true}
if(nonempty)out.push(fields);
}
return out;
}
let row=[],cur='',q=false;
for(let i=0;i<s.length;i++){
const ch=s[i];
if(q){if(ch==='"'){if(s[i+1]==='"'){cur+='"';i++}else q=false}else cur+=ch;continue}
if(ch==='"'&&cur===''){q=true;continue}
if(ch===d){row.push(cur);cur='';continue}
if(ch==='\n'){row.push(cur);out.push(row);row=[];cur='';continue}
if(ch==='\r')continue;
cur+=ch;
}
if(cur!==''||row.length){row.push(cur);out.push(row)}
return out.map(r=>r.map(x=>x.replace(/\u00A0/g,' ').trim())).filter(r=>r.some(x=>x!==''));
}
function sniff(text,keep){
let best=null;
for(const c of DELIMS){
if(c.d==='ws'?!/[ \u00a0]{2}/.test(text):!text.includes(c.d))continue;
const recs=splitRecords(text,c.d);
if(recs.length<2)continue;
const counts=recs.map(r=>r.length);
const m=modal(counts);
if(m.value<2)continue;
const consistency=m.count/counts.length;
const score=consistency*Math.min(m.value,20)*Math.log2(m.count+1)*(c.d==='ws'?.85:1);
if(!best||score>best.score){best={d:c.d,label:c.label,score};if(keep){keep.d=c.d;keep.recs=recs}}
}
return best||{d:'\t',label:'Tab',score:0};
}
self.onmessage=function(e){
const d=e.data||{};
try{
const recs={},k={};
const s=d.sn?sniff(d.text,k):null;
if(k.recs)recs[k.d]=k.recs;
const list=d.delims||[];
for(let i=0;i<list.length;i++){
const dl=list[i];
if(!recs[dl])recs[dl]=splitRecords(d.text,dl);
}
self.postMessage({id:d.id,sn:s,recs});
}catch(err){
self.postMessage({id:d.id,err:true});
}
};
