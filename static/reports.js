(()=>{
const css=document.createElement('style');
css.textContent=`#view{scroll-margin-top:var(--head,160px)}
#menu{display:none;background:#D4AF37;color:#0A1830;border:0;border-radius:10px;font-size:22px;padding:6px 14px;cursor:pointer}
@media(max-width:900px){header{flex-wrap:wrap!important;justify-content:space-between!important;padding:8px 14px!important}header>b{flex:1!important;text-align:left!important}#menu{display:block}
header nav{display:none!important;width:100%;max-height:70vh;overflow-y:auto;flex-direction:column;align-items:stretch;text-align:center}header.open nav{display:flex!important}.logo{font-size:12px}.logo img{height:28px}.pnl{padding:14px}.pnl svg text{font-size:24px}}
.rep{background:#11254A;color:#EAF0FA;border:1px solid #d4af3766;border-radius:16px;padding:16px;margin:0 auto 24px;max-width:860px}
.rep h3{margin:0 0 10px;text-align:center}.rep .tabs{display:flex;justify-content:center;flex-wrap:wrap;gap:8px;margin-bottom:12px}
.rep button,.rep input{min-height:44px;border-radius:10px;border:1px solid #D4AF37;background:transparent;color:#EAF0FA;padding:8px 16px;width:auto;color-scheme:dark}
.rep button[aria-pressed=true]{background:#D4AF37;color:#0A1830;font-weight:700}
.row{margin:12px 0}.row div{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}.row i{display:block;height:14px;border-radius:8px;margin-top:4px;animation:wide .9s ease backwards;transform-origin:left}@keyframes wide{from{transform:scaleX(0)}}
.big{font-size:32px;font-weight:800;text-align:center;color:#D4AF37}
.cols30{display:flex;align-items:flex-end;gap:3px;height:200px;margin-top:12px}.cols30 i{flex:1;min-width:0;border-radius:5px 5px 0 0;background:linear-gradient(#FFF1B8,#D4AF37 35%,#2F80ED);animation:tall 1s ease backwards;transform-origin:bottom}@keyframes tall{from{transform:scaleY(0)}}`;
document.head.append(css);
const head=document.querySelector('header');
if(head){const b=Object.assign(document.createElement('button'),{id:'menu',textContent:'☰',type:'button'});b.setAttribute('aria-label','Menu');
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
const bars=list=>{const top=Math.max(1,...list.map(x=>Math.abs(x[1]||0)));return list.map(([n,v])=>`<div class="row"><div><span>${esc(n)}</span><b style="color:${v==null?'#9FB0CA':colr(v)}">${v==null?'Open':(v<0?'Loss ':'Profit ')+money(v)}</b></div><i style="width:${v==null?0:Math.max(2,Math.abs(v)/top*100)}%;background:${colr(v||0)}"></i></div>`).join('')};
function period(el){
 let mode='week';const draw=()=>{const m={};(window.PNL||[]).forEach(r=>{const v=pl(r);if(v==null)return;let k=r[0].slice(0,7);
   if(mode==='week'){const d=utc(r[0]);d.setUTCDate(d.getUTCDate()+(7-d.getUTCDay())%7);k='Week ending Sun '+day(d)}
   m[k]=(m[k]||0)+v});
  const l=Object.entries(m).sort((a,b)=>b[0].slice(-10).localeCompare(a[0].slice(-10))).slice(0,12);
  el.innerHTML=`<h3>Overall report</h3><div class="tabs">${['week','month'].map(x=>`<button type="button" data-m="${x}" aria-pressed="${x===mode}">${x==='week'?'Weekly':'Monthly'}</button>`).join('')}</div>${bars(l)||'<p>No closed trades yet.</p>'}`;
  el.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{mode=b.dataset.m;draw()})};draw()}
function daily(el){
 const draw=d=>{const t=(window.PNL||[]).filter(r=>r[0]===d).map(r=>[`${r[1]} (${r[2]} ${r[3]})`,pl(r)]);const sum=t.reduce((a,x)=>a+(x[1]||0),0);
  el.innerHTML=`<h3>Daily chart: ${utc(d).toLocaleDateString('en-IN',{weekday:'long',timeZone:'UTC'})}</h3><div class="tabs"><input type="date" value="${d}" aria-label="Choose date"></div>${t.length?bars(t)+`<p class="big" style="color:${colr(sum)}">Day total ${money(sum)}</p>`:'<p>No trades on this date.</p>'}`;
  el.querySelector('input').onchange=e=>e.target.value&&draw(e.target.value)};draw(today())}
function growth(el){
 const g=Object.fromEntries(window.GROWTH||[]),end=utc(today()),list=[];let total=Object.entries(g).reduce((a,[k,n])=>a+n,0);
 let run=total;for(let i=0;i<30;i++){const d=new Date(end-i*864e5),k=day(d);list.unshift([k,g[k]||0,run]);run-=g[k]||0}
 const top=Math.max(1,total);
 el.innerHTML=`<h3>Our growing client family</h3><div class="big">${total}</div><p style="text-align:center">registered clients, ${list[29][1]} new today</p><div class="cols30">${list.map(([k,n,c],i)=>`<i style="height:${c/top*100}%;animation-delay:${i*25}ms" title="${k}: ${c} total, ${n} new"></i>`).join('')}</div><div style="display:flex;justify-content:space-between;font-size:12px"><span>${list[0][0]}</span><span>${list[29][0]}</span></div><h3 style="margin-top:16px">New clients, last 7 days</h3>${list.slice(-7).reverse().map(([k,n])=>`<div class="row"><div><span>${k}</span><b>+${n}</b></div></div>`).join('')}`}
const scan=()=>Object.entries({period,daily,growth}).forEach(([n,f])=>document.querySelectorAll(`[data-${n}]:not([data-done])`).forEach(el=>{el.dataset.done=1;el.className='rep';f(el)}));
scan();new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});
})();
