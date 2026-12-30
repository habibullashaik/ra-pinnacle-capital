(()=>{
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const css=document.createElement('style');
css.textContent=`header{justify-content:center!important}header>b,body>nav>b{flex-basis:100%;margin:0!important;text-align:center}header nav,body>nav{justify-content:center}
nav a{position:relative}nav a:not(.btn)::after{content:"";position:absolute;left:0;bottom:-3px;height:2px;width:0;background:#D4AF37;transition:width .3s}nav a:hover::after{width:100%}
#bar{position:fixed;top:0;left:0;height:3px;background:linear-gradient(90deg,#D4AF37,#FFF1B8);z-index:20}
.glow{position:fixed;width:420px;height:420px;margin:-210px;border-radius:50%;background:radial-gradient(#d4af3722,transparent 65%);pointer-events:none;z-index:4;left:-999px;top:0}
.hero h1,.hero p,.hero .btn,.stats>div{animation:up .9s cubic-bezier(.2,.8,.2,1) backwards}.hero p{animation-delay:.25s}.hero .btn{animation-delay:.4s}
.stats>div:nth-child(1){animation-delay:.5s}.stats>div:nth-child(2){animation-delay:.62s}.stats>div:nth-child(3){animation-delay:.74s}.stats>div:nth-child(4){animation-delay:.86s}
@keyframes up{from{opacity:0;transform:translateY(40px);filter:blur(8px)}}
.float .btn{animation:pulse 2.4s infinite}@keyframes pulse{0%{box-shadow:0 0 0 0 #d4af37aa}70%{box-shadow:0 0 0 16px #d4af3700}100%{box-shadow:0 0 0 0 #d4af3700}}
.pnl{max-width:860px;margin:0 auto 32px;text-align:center;background:#11254A;color:#EAF0FA;border:1px solid #d4af3766;border-radius:16px;padding:24px;box-shadow:0 16px 40px #0005}
.pnl svg{width:100%;height:auto}.pnl .nums{display:flex;flex-wrap:wrap;justify-content:center;gap:12px 36px;margin:12px 0}.pnl .nums b{display:block;font-size:24px}
.pnl .col{transform-box:fill-box;animation:grow 1s cubic-bezier(.2,.8,.2,1) backwards}@keyframes grow{from{transform:scaleY(0)}}
.pnl .line{stroke-dasharray:1;animation:draw 1.8s ease backwards}@keyframes draw{from{stroke-dashoffset:1}}
@media(prefers-reduced-motion:reduce){.glow{display:none}}`;
document.head.append(css);
const bar=document.body.appendChild(Object.assign(document.createElement('div'),{id:'bar'}));
addEventListener('scroll',()=>bar.style.width=scrollY/(document.documentElement.scrollHeight-innerHeight)*100+'%');
const glow=document.body.appendChild(Object.assign(document.createElement('div'),{className:'glow'}));
addEventListener('pointermove',e=>{glow.style.left=e.clientX+'px';glow.style.top=e.clientY+'px'});

const money=v=>(v<0?'-':'')+'₹'+Math.abs(v).toLocaleString('en-IN',{maximumFractionDigits:2});
const col=v=>v<0?'#FF6B6B':'#3DDC97';
function chart(el){
 el.dataset.done=1;el.className='pnl';
 const t=(window.PNL||[]).filter(r=>r[5]!=null).map(r=>({d:r[0],v:(r[5]-r[4])*r[3]*(r[2]==='Buy'?1:-1)}));
 if(!t.length){el.innerHTML='<h3>Profit and loss</h3><p>No closed trades yet. The chart appears once a trade has an exit price.</p>';return}
 const m={};t.forEach(x=>{const k=x.d.slice(0,7);m[k]=(m[k]||0)+x.v});
 const keys=Object.keys(m).sort();let run=0;const tot=keys.map(k=>run+=m[k]);
 const all=[0,...tot,...keys.map(k=>m[k])],hi=Math.max(...all),lo=Math.min(...all),span=hi-lo||1;
 const Y=v=>20+(hi-v)/span*220,w=760/keys.length,X=i=>20+w*i+w/2,bw=Math.min(60,w*.6);
 const win=t.filter(x=>x.v>0).reduce((a,x)=>a+x.v,0),loss=t.filter(x=>x.v<0).reduce((a,x)=>a+x.v,0);
 el.innerHTML=`<h3>Profit and loss</h3><div class="nums">${[['Net',run],['Total profit',win],['Total loss',loss]].map(([n,v])=>`<span>${n}<b style="color:${col(v)}" data-n="${v}">${money(v)}</b></span>`).join('')}</div>
 <svg viewBox="0 0 800 280" role="img" aria-label="Monthly profit and loss with running total"><line x1="20" x2="780" y1="${Y(0)}" y2="${Y(0)}" stroke="#ffffff55"/>
 ${keys.map((k,i)=>`<rect class="col" style="animation-delay:${i*.1}s;transform-origin:${m[k]<0?'top':'bottom'}" x="${X(i)-bw/2}" y="${Math.min(Y(0),Y(m[k]))}" width="${bw}" height="${Math.abs(Y(m[k])-Y(0))}" rx="4" fill="${col(m[k])}"><title>${k}: ${money(m[k])}</title></rect><text x="${X(i)}" y="270" fill="#9FB0CA" font-size="${keys.length>8?9:13}" text-anchor="middle">${k}</text>`).join('')}
 <path class="line" pathLength="1" fill="none" stroke="#D4AF37" stroke-width="3" d="M${tot.map((v,i)=>X(i)+' '+Y(v)).join('L')}"/>${tot.map((v,i)=>`<circle cx="${X(i)}" cy="${Y(v)}" r="5" fill="#D4AF37"><title>Running total: ${money(v)}</title></circle>`).join('')}</svg>
 <p>Bars: monthly result. Gold line: running total. Before charges and taxes.</p>`;
 if(!still)el.querySelectorAll('[data-n]').forEach(b=>{const v=+b.dataset.n,s=performance.now();(function f(n){const p=Math.min(1,(n-s)/1200);b.textContent=money(v*(1-(1-p)**3));if(p<1)requestAnimationFrame(f)})(s)});
}
const scan=()=>document.querySelectorAll('[data-pnl]:not([data-done])').forEach(chart);
scan();new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});
})();
