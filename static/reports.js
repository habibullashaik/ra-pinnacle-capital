(()=>{
const css=document.createElement('style');
css.textContent=`#view{scroll-margin-top:var(--head,160px)}
#navbtn{display:none;background:#D4AF37;color:#0A1830;border:0;border-radius:10px;font-size:22px;padding:6px 14px;cursor:pointer}
@media(max-width:900px){header{flex-wrap:wrap!important;justify-content:space-between!important;padding:8px 14px!important}header>b{flex:1!important;text-align:left!important}#navbtn{display:block}
header nav{display:none!important;width:100%;max-height:70vh;overflow-y:auto;flex-direction:column;align-items:stretch;text-align:center}header.open nav{display:flex!important}.logo{font-size:12px}.logo img{height:28px}.pnl{padding:14px}.pnl svg text{font-size:24px}}
.rep{background:#11254A;color:#EAF0FA;border:1px solid #d4af3766;border-radius:16px;padding:16px;margin:0 auto 24px;max-width:860px}
.rep h3{margin:0 0 10px;text-align:center}.rep .tabs{display:flex;justify-content:center;flex-wrap:wrap;gap:8px;margin-bottom:12px}
.rep button,.rep input{min-height:44px;border-radius:10px;border:1px solid #D4AF37;background:transparent;color:#EAF0FA;padding:8px 16px;width:auto;color-scheme:dark}
.rep button[aria-pressed=true]{background:#D4AF37;color:#0A1830;font-weight:700}
.row{margin:12px 0}.row div{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}.row i{display:block;height:14px;border-radius:8px;margin-top:4px;animation:wide .9s ease backwards;transform-origin:left}@keyframes wide{from{transform:scaleX(0)}}
.big{font-size:32px;font-weight:800;text-align:center;color:#D4AF37}
.cols30{display:flex;align-items:flex-end;gap:3px;height:200px;margin-top:12px}.cols30 i{flex:1;min-width:0;border-radius:5px 5px 0 0;background:linear-gradient(#FFF1B8,#D4AF37 35%,#2F80ED);animation:tall 1s ease backwards;transform-origin:bottom}@keyframes tall{from{transform:scaleY(0)}}`;
css.textContent+=`[data-period].rep,[data-daily].rep{background:#fff;color:#101828}[data-period] h3,[data-daily] h3{color:#101828!important}[data-period] button,[data-daily] button,[data-daily] input{color:#101828;color-scheme:light}
.plot{overflow-x:auto;text-align:center}.plot svg text{font:12px Manrope,sans-serif;fill:#344054}.plot svg .bar{transform-box:fill-box;animation:tall .8s ease backwards}.key{text-align:center;color:#475467!important}.sum{text-align:center;font-size:22px;font-weight:800}`;
css.textContent+=`[data-period].rep,[data-daily].rep,[data-balance].rep{position:relative;overflow:hidden;isolation:isolate;color:#101828;background:linear-gradient(135deg,rgba(255,255,255,.95),rgba(225,236,255,.82));backdrop-filter:blur(16px);border:1px solid #fff;box-shadow:inset 0 1px 0 #fff,0 18px 50px #0007}
[data-balance] h3{color:#101828!important}
[data-period].rep::before,[data-daily].rep::before,[data-balance].rep::before{content:"";position:absolute;z-index:-1;top:0;bottom:0;left:0;width:calc(100% + 400px);opacity:.16;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300'%3E%3Cpath stroke='%2300B050' d='M17 172v86'/%3E%3Crect x='10' y='190' width='14' height='50' fill='%2300B050'/%3E%3Cpath stroke='%2300B050' d='M47 142v96'/%3E%3Crect x='40' y='160' width='14' height='60' fill='%2300B050'/%3E%3Cpath stroke='%23F5222D' d='M77 157v71'/%3E%3Crect x='70' y='175' width='14' height='35' fill='%23F5222D'/%3E%3Cpath stroke='%2300B050' d='M107 102v106'/%3E%3Crect x='100' y='120' width='14' height='70' fill='%2300B050'/%3E%3Cpath stroke='%23F5222D' d='M137 117v81'/%3E%3Crect x='130' y='135' width='14' height='45' fill='%23F5222D'/%3E%3Cpath stroke='%2300B050' d='M167 72v91'/%3E%3Crect x='160' y='90' width='14' height='55' fill='%2300B050'/%3E%3Cpath stroke='%2300B050' d='M197 52v76'/%3E%3Crect x='190' y='70' width='14' height='40' fill='%2300B050'/%3E%3Cpath stroke='%23F5222D' d='M227 67v96'/%3E%3Crect x='220' y='85' width='14' height='60' fill='%23F5222D'/%3E%3Cpath stroke='%23F5222D' d='M257 107v86'/%3E%3Crect x='250' y='125' width='14' height='50' fill='%23F5222D'/%3E%3Cpath stroke='%23F5222D' d='M287 132v101'/%3E%3Crect x='280' y='150' width='14' height='65' fill='%23F5222D'/%3E%3Cpath stroke='%2300B050' d='M317 112v81'/%3E%3Crect x='310' y='130' width='14' height='45' fill='%2300B050'/%3E%3Cpath stroke='%23F5222D' d='M347 147v76'/%3E%3Crect x='340' y='165' width='14' height='40' fill='%23F5222D'/%3E%3Cpath stroke='%2300B050' d='M377 162v91'/%3E%3Crect x='370' y='180' width='14' height='55' fill='%2300B050'/%3E%3C/svg%3E") repeat-x left center/400px 300px;animation:drift 14s linear infinite}
@keyframes drift{to{transform:translateX(-400px)}}
.stat3{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;text-align:center}.stat3 span{flex:1 1 160px;padding:12px;border-radius:12px;background:#ffffffaa}.stat3 b{display:block;font-size:22px}
[data-balance] table{width:100%;font-size:14px;margin-top:10px}[data-balance] td,[data-balance] th{color:#101828;padding:6px}
@media(prefers-reduced-motion:reduce){.rep::before{animation:none!important}}`;
css.textContent+=`[data-period].rep,[data-daily].rep,[data-balance].rep{background:transparent!important;backdrop-filter:none;border:0;box-shadow:none;color:#EAF0FA!important}
.rep h3,.rep button,.rep input,[data-balance] td,[data-balance] th,.key{color:#EAF0FA!important}.rep button[aria-pressed=true]{color:#0A1830!important}.rep input{color-scheme:dark!important}
.plot svg text{fill:#C8D4EA}.plot svg line{stroke:#ffffff26}.stat3 span{background:transparent;border:1px solid #ffffff2e}
[data-period].rep::before,[data-daily].rep::before,[data-balance].rep::before{opacity:.08}`;
document.head.append(css);
const head=document.querySelector('header');
if(head){const b=Object.assign(document.createElement('button'),{id:'navbtn',textContent:'☰',type:'button'});b.setAttribute('aria-label','Menu');
 head.insertBefore(b,head.querySelector('nav'));b.onclick=()=>head.classList.toggle('open');
 head.querySelector('nav').addEventListener('click',e=>{if(e.target.closest('a'))head.classList.remove('open')});
 const set=()=>{if(!head.classList.contains('open'))document.documentElement.style.setProperty('--head',head.offsetHeight+8+'px')};
 new ResizeObserver(set).observe(head);set();
 const go=()=>requestAnimationFrame(()=>{head.classList.remove('open');set();if(location.hash)document.getElementById('view')?.scrollIntoView()});
 addEventListener('hashchange',go);addEventListener('load',go)}

const day=d=>d.toISOString().slice(0,10),utc=s=>new Date(s+'T00:00:00Z');
const today=()=>new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'});
const money=v=>(v<0?'-':'+')+'₹'+Math.abs(v).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
const colr=v=>v<0?'#FF6B6B':'#3DDC97';
const esc=s=>String(s).replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
const pl=r=>r[5]==null?null:Math.round((r[5]-r[4])*r[3]*(r[2]==='Buy'?1:-1)*100)/100;
const short=v=>{const a=Math.abs(v),s=v<0?'-':'';return s+(a>=1e7?+(a/1e7).toFixed(2)+'Cr':a>=1e5?+(a/1e5).toFixed(2)+'L':a>=1e3?+(a/1e3).toFixed(1)+'K':+a.toFixed(0))};
// list: [label, value or null (open trade), full name]
function barChart(box,list){
 const vals=list.map(x=>x[1]||0),rawHi=Math.max(0,...vals),rawLo=Math.min(0,...vals),raw=(rawHi-rawLo||1000)/5,p=10**Math.floor(Math.log10(raw)),step=[1,2,2.5,5,10].find(m=>m*p>=raw)*p;
 const hi=Math.ceil(rawHi/step)*step||(rawLo?0:step),lo=Math.floor(rawLo/step)*step;
 const L=58,W=Math.max(box.clientWidth||320,L+list.length*(list.length===7&&list[0][0]==='Mon'?36:66)),H=320,Y=v=>24+(hi-v)/(hi-lo)*240,w=(W-L-8)/list.length,bw=Math.min(52,w*.62);
 let s='';for(let v=lo;v<=hi+step/2;v+=step)s+=`<line x1="${L}" x2="${W}" y1="${Y(v)}" y2="${Y(v)}" stroke="${Math.abs(v)<step/2?'#667085':'#E4E7EC'}"/><text x="${L-6}" y="${Y(v)+4}" text-anchor="end">${short(v)}</text>`;
 list.forEach(([n,v,full],i)=>{const x=L+w*i+w/2,h=v?Math.max(3,Math.abs(Y(v)-Y(0))):0,top=v<0?Y(0):Y(0)-h;
  s+=`<g><title>${esc(full||n)}: ${v==null?'Open':money(v)}</title><rect class="bar" x="${x-bw/2}" y="${top}" width="${bw}" height="${h}" rx="3" fill="${v<0?'#F5222D':'#00B050'}" style="transform-origin:${v<0?'top':'bottom'};animation-delay:${i*80}ms"/><text x="${x}" y="${v<0?top+h+14:top-6}" text-anchor="middle" font-weight="700" style="fill:${v<0?'#FF6B6B':'#3DDC97'}">${v==null?'Open':v?short(v):'0'}</text><text x="${x}" y="${H-10}" text-anchor="middle">${esc(n.length>10?n.slice(0,9)+'…':n)}</text></g>`});
 box.innerHTML=`<svg width="${W}" height="${H}" style="${list.length<=7?'max-width:100%;height:auto':''}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Profit and loss bar chart">${s}</svg>`;
}
const legend='<p class="key"><span style="color:#00B050">■</span> Profit &nbsp; <span style="color:#F5222D">■</span> Loss</p>';
const total=v=>`<p class="sum" style="color:${v<0?'#FF6B6B':'#3DDC97'}">${v<0?'Net loss':'Net profit'} ${money(v)}</p>`;
const closed=()=>(window.PNL||[]).map(r=>[r,pl(r)]).filter(x=>x[1]!=null);
function period(el){
 let mode='week',off=0;
 const draw=()=>{let list,title;
  if(mode==='week'){const m=utc(today());m.setUTCDate(m.getUTCDate()-(m.getUTCDay()+6)%7+off*7);
   const days=[...Array(7)].map((_,i)=>day(new Date(+m+i*864e5)));
   list=days.map((d,i)=>[['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i],closed().filter(x=>x[0][0]===d).reduce((a,x)=>a+x[1],0),d]);title=days[0]+' to '+days[6]}
  else{const g={};closed().forEach(([r,v])=>{const k=r[0].slice(0,7);g[k]=(g[k]||0)+v});
   list=Object.keys(g).sort().slice(-12).map(k=>[utc(k+'-01').toLocaleDateString('en-IN',{month:'short',year:'2-digit',timeZone:'UTC'}),g[k],k]);title='Last 12 months with trades'}
  el.innerHTML=`<h3>${mode==='week'?'Weekly':'Monthly'} profit and loss</h3><div class="tabs">${['week','month'].map(x=>`<button type="button" data-m="${x}" aria-pressed="${x===mode}">${x==='week'?'Weekly':'Monthly'}</button>`).join('')}${mode==='week'?'<button type="button" data-o="-1">◀ Previous</button><button type="button" data-o="1">Next ▶</button>':''}</div><p class="key">${title}</p><div class="plot"></div>${legend}${total(list.reduce((a,x)=>a+x[1],0))}`;
  if(list.length)barChart(el.querySelector('.plot'),list);else el.querySelector('.plot').textContent='No closed trades yet.';
  el.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{mode=b.dataset.m;draw()});
  el.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{off+=+b.dataset.o;draw()})};draw()}
function daily(el){
 const draw=d=>{const t=(window.PNL||[]).filter(r=>r[0]===d),list=t.map(r=>[r[1],pl(r),`${r[1]} (qty ${r[3]}, bought ${(r[2]==='Buy'?r[4]:r[5])??'-'}, sold ${(r[2]==='Buy'?r[5]:r[4])??'-'})`]);
  el.innerHTML=`<h3>Trade-wise analysis: ${utc(d).toLocaleDateString('en-IN',{weekday:'long',timeZone:'UTC'})}</h3><div class="tabs"><input type="date" value="${d}" aria-label="Choose date"></div><div class="plot"></div>${t.length?legend+total(list.reduce((a,x)=>a+(x[1]||0),0)):''}`;
  if(t.length)barChart(el.querySelector('.plot'),list);else el.querySelector('.plot').textContent='No trades on this date. Choose another date above.';
  el.querySelector('input').onchange=e=>e.target.value&&draw(e.target.value)};draw(today())}
function balance(el){
 const ev={},add=(d,i,v)=>{(ev[d]=ev[d]||[0,0])[i]+=v};(window.PAYS||[]).forEach(p=>add(p[0],0,+p[1]));closed().forEach(([t,v])=>add(t[0],1,v));
 let inv=0,net=0;const rows=Object.keys(ev).sort().map(d=>{inv+=ev[d][0];net+=ev[d][1];return[d,ev[d][0],ev[d][1],inv+net]});
 const rs=v=>(v<0?'-':'')+'₹'+Math.abs(v).toLocaleString('en-IN',{maximumFractionDigits:2});
 el.innerHTML=`<h3>Account balance</h3><div class="stat3"><span>Amount invested<b>${rs(inv)}</b></span><span>Profit / loss<b style="color:${net<0?'#FF6B6B':'#3DDC97'}">${money(net)}</b></span><span>Current balance<b>${rs(inv+net)}</b></span></div><div class="plot"><table><tr><th>Date<th>Added<th>Profit / loss<th>Balance</tr>${rows.reverse().map(([d,i,v,b])=>`<tr><td>${d}<td>${i?rs(i):'-'}<td style="color:${v<0?'#FF6B6B':'#3DDC97'}">${v?money(v):'-'}<td>${rs(b)}</tr>`).join('')}</table></div>`}
function growth(el){
 const g=Object.fromEntries(window.GROWTH||[]),end=utc(today()),list=[];let total=Object.entries(g).reduce((a,[k,n])=>a+n,0);
 let run=total;for(let i=0;i<30;i++){const d=new Date(end-i*864e5),k=day(d);list.unshift([k,g[k]||0,run]);run-=g[k]||0}
 const top=Math.max(1,total);
 el.innerHTML=`<h3>Our growing client family</h3><div class="big">${total}</div><p style="text-align:center">registered clients, ${list[29][1]} new today</p><div class="cols30">${list.map(([k,n,c],i)=>`<i style="height:${c/top*100}%;animation-delay:${i*25}ms" title="${k}: ${c} total, ${n} new"></i>`).join('')}</div><div style="display:flex;justify-content:space-between;font-size:12px"><span>${list[0][0]}</span><span>${list[29][0]}</span></div><h3 style="margin-top:16px">New clients, last 7 days</h3>${list.slice(-7).reverse().map(([k,n])=>`<div class="row"><div><span>${k}</span><b>+${n}</b></div></div>`).join('')}`}
const scan=()=>Object.entries({balance,period,daily,growth}).forEach(([n,f])=>document.querySelectorAll(`[data-${n}]:not([data-done])`).forEach(el=>{el.dataset.done=1;el.className='rep';f(el)}));
scan();new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});
})();
