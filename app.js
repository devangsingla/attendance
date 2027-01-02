const NAMES={UAI201:'Programming Essentials for AI and ML',UES101:'Engineering Drawing',UES102:'Manufacturing Processes',UHU003:'Professional Communication',UMA023:'Diff. Equations & Linear Algebra',UPH013:'Physics'};
const KINDS={L:'Lecture',T:'Tutorial',P:'Lab'};
let all={},batch='',base=[],S;
const key=()=>'att-even27-'+batch;
function load(name){
batch=name;$('app').hidden=!all[name];if(!all[name])return;
base=all[name].map(c=>({id:[c.day,c.time,c.code,c.type].join('-'),d:['Mon','Tue','Wed','Thu','Fri'].indexOf(c.day)+1,n:NAMES[c.code]||c.code,k:KINDS[c.type],t:c.time,p:c.periods}));
S={tt:base,m:{},target:75,split:false,hours:false,edited:false};
try{Object.assign(S,JSON.parse(localStorage.getItem(key()))||{})}catch(e){}
if(!S.edited)S.tt=base;
try{localStorage.setItem('att-batch',name)}catch(e){}
$('msg').textContent='';$('from').value=now();go(now())}
const $=id=>document.getElementById(id),iso=d=>d.toISOString().slice(0,10),at=s=>new Date(s+'T00:00:00Z');
const off={'2027-01-15':'Guru Gobind Singh Ji’s birthday','2027-01-25':'Non-teaching day','2027-01-26':'Republic Day','2027-03-22':'Holi','2027-03-23':'Holi break','2027-04-14':'Ambedkar Jayanti / Vaisakhi','2027-04-15':'Ram Navmi','2027-04-16':'Non-teaching day'};
const swap={'2027-01-30':1,'2027-04-24':5};
const days={};
for(let d=at('2027-01-04');d<=at('2027-05-07');d.setUTCDate(d.getUTCDate()+1)){
const s=iso(d),w=swap[s]||d.getUTCDay();
if(s>='2027-03-01'&&s<='2027-03-19'||off[s]||!swap[s]&&(w<1||w>5))continue;days[s]=w}
const list=Object.keys(days);
const classes=s=>S.tt.filter(c=>c.d===days[s]&&(!c.from||s>=c.from)&&(!c.until||s<c.until)).sort((a,b)=>a.t.localeCompare(b.t));
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
function save(){try{localStorage.setItem(key(),JSON.stringify(S));$('msg').textContent=''}catch(e){$('msg').textContent='This browser can’t save. Copy the backup text.'}draw()}
function draw(){
const s=$('date').value,box=$('day');box.textContent='';
$('note').textContent=!days[s]?(off[s]||(s>='2027-03-01'&&s<='2027-03-17'?'Mid-semester tests':s>='2027-03-18'&&s<='2027-03-19'?'Holi break':'No classes on this date')):swap[s]?'Saturday running '+(swap[s]===1?'Monday':'Friday')+'’s timetable':at(s).toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'});
if(days[s])classes(s).forEach(c=>{const i=el('div',null,'item'),k=s+'|'+c.id,r=el('div',null,'row');
i.append(el('b',c.n),el('span',c.t+' '+c.k,'dim'),r);
[['P','Present'],['A','Absent'],['C','Cancelled']].forEach(([v,t])=>{const b=el('button',t,v);b.setAttribute('aria-pressed',S.m[k]===v);b.onclick=()=>{S.m[k]===v?delete S.m[k]:S.m[k]=v;save()};r.append(b)});box.append(i)});
const g={};list.forEach(d=>classes(d).forEach(c=>{const n=S.split?c.n+', '+c.k.toLowerCase():c.n,x=g[n]||(g[n]={P:0,A:0,C:0,all:0}),w=S.hours?c.p:1,v=S.m[d+'|'+c.id];x.all+=w;if(v)x[v]+=w}));
const out=$('subs');out.textContent='';
Object.keys(g).sort().forEach(n=>{const x=g[n],held=x.P+x.A,pc=held?100*x.P/held:null,total=x.all-x.C,left=Math.floor(total*(100-S.target)/100+1e-9)-x.A;
const i=el('div',null,'item');i.append(el('span',pc===null?'–':pc.toFixed(1)+'%','pct '+(pc===null?'':pc>=S.target?'ok':'no')),el('b',n),el('div',x.P+' attended of '+held+' marked, '+total+' in the semester','dim'),el('div',left>=0?'You can still miss '+left:'Target is out of reach by '+-left,left>=0?'':'no'));out.append(i)});
const tt=$('tt');tt.textContent='';
[...S.tt].sort((a,b)=>a.d-b.d||a.t.localeCompare(b.t)).forEach(c=>{const r=el('div',null,'item row'),b=el('button','Remove');r.append(el('span',['','Mon','Tue','Wed','Thu','Fri'][c.d]+' '+c.t+', '+c.n+' ('+c.k+')'+(c.from?', from '+nice(c.from):'')+(c.until?', stopped '+nice(c.until):'')),b);b.onclick=()=>remove(c.id);b.hidden=!!c.until;tt.append(r)});
$('target').value=S.target;$('split').checked=S.split;$('hours').checked=S.hours;$('bk').value=JSON.stringify({...S,batch})}
const nice=s=>at(s).toLocaleDateString('en-IN',{day:'numeric',month:'short',timeZone:'UTC'});
const since=()=>$('from').value||now();
// Removing ends a class from the chosen date. If it had not started yet, delete it.
function remove(id){const f=since(),start=list[0];
S.tt=S.tt.flatMap(c=>c.id!==id?[c]:f<=(c.from||start)?[]:[{...c,until:f}]);S.edited=true;save()}
const now=()=>{const t=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);return list.find(d=>d>=t)||list[list.length-1]};
const go=s=>{if(s){$('date').value=s;draw()}};
$('date').onchange=draw;$('today').onclick=()=>go(now());
$('prev').onclick=()=>go([...list].reverse().find(d=>d<$('date').value));
$('next').onclick=()=>go(list.find(d=>d>$('date').value));
$('target').onchange=e=>{S.target=Math.min(100,Math.max(1,+e.target.value||75));save()};
['split','hours'].forEach(k=>$(k).onchange=e=>{S[k]=e.target.checked;save()});
$('add').onclick=()=>{const n=$('nn').value.trim();if(!n)return;const f=since();S.tt.push({id:Date.now(),d:+$('nd').value,n,k:$('nk').value,t:$('nt').value,p:+$('np').value||1,...(f>list[0]&&{from:f})});$('nn').value='';S.edited=true;save()};
$('rs').onclick=()=>{try{const o=JSON.parse($('bk').value);if(!Array.isArray(o.tt)||!o.m)throw 0;if(o.batch!==batch){$('msg').textContent='That backup is not for '+batch+'.';return}delete o.batch;S=Object.assign(S,o);save();$('msg').textContent='Restored.'}catch(e){$('msg').textContent='That text isn’t a complete backup. Paste the whole copy.'}};
$('batch').onchange=e=>load(e.target.value);
fetch('timetables.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{all=j;
Object.keys(j).forEach(n=>$('batch').add(new Option(n,n)));
let saved='';try{saved=localStorage.getItem('att-batch')||''}catch(e){}
if(j[saved]){$('batch').value=saved;load(saved)}
}).catch(()=>{$('batch').options[0].textContent='Couldn’t load timetables. Refresh the page.'});
