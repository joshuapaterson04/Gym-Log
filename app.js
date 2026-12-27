{
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SHELL=$('#shell').innerHTML;
let S=STORE.loadLog();
S.sessions=S.sessions||[];S.pain=S.pain||[];S.rehab=S.rehab||[];
document.body.insertAdjacentHTML('afterbegin',SHELL);
let wi=-1,mwi=-1,armed=null,day=null,D=null,ask=null,selM=null,editPlan=null,q='';
if(!S.programs){S.programs=[{id:'p1',name:'Example upper/lower',days:S.program||[]}];S.active='p1';delete S.program}
const live=()=>S.programs.filter(p=>!p.archived);
if(!live().some(p=>p.id===S.active))S.active=live()[0].id;
let P=[],EX={},DAYOF={},INPROG=new Set();
const actProg=()=>S.programs.find(p=>p.id===S.active);
function initProg(){P=actProg().days;EX={};DAYOF={};INPROG=new Set();
S.programs.filter(p=>p.id!==S.active).forEach(p=>p.days.forEach(d=>d.ex.forEach(x=>{EX[x.id]=x;DAYOF[x.id]=p.name+' · '+d.day})));
const on={};P.forEach(d=>d.ex.forEach(x=>{EX[x.id]=x;(on[x.id]=on[x.id]||[]).push(d.day);DAYOF[x.id]=on[x.id].join(', ');Object.keys(mOf(x)).forEach(m=>INPROG.add(m))}));
S.pins=Array.isArray(S.pins)?S.pins.filter(id=>EX[id]):[];
$('#progSel').innerHTML=live().map(p=>`<option value="${esc(p.id)}"${p.id===S.active?' selected':''}>${esc(p.name)}</option>`).join('');
$('#exNote').hidden=S.active!=='p1';
$('#pEx').innerHTML='<option value="">None / not sure</option>'+P.map(d=>`<optgroup label="${esc(d.day)}">${d.ex.map(x=>`<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('')}</optgroup>`).join('')}
let tt;const st=m=>{const t=$('#toast');if(!m){t.classList.remove('on');return}t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),3500)};
const today=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
const ymd=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
const mon=s=>{const x=new Date(s+'T12:00:00');x.setDate(x.getDate()-(x.getDay()+6)%7);return ymd(x)};
const fd=s=>new Date(s+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'});
const days=(a,b)=>Math.round((new Date(b+'T12:00:00')-new Date(a+'T12:00:00'))/864e5);
const kg=n=>(Math.round(n*10)/10)+' kg';
/* how an exercise is recorded: 'wr' weight and reps, 'r' reps only, 'watts' average watts, 'tick' done or not, 'tickw' tick with optional watts */
const kindOf=x=>x.k||'wr',KINDS=[['wr','Weight and reps'],['r','Reps only'],['watts','Average watts'],['tick','Tick when done'],['tickw','Tick, watts optional']];
const rng=v=>String(v).replace('-','–');
const val=e=>!e?null:e.watts?{v:+e.watts,u:'W'}:e.w!==undefined?{v:+e.w,u:'kg'}:e.r&&e.r.length?{v:Math.max(...e.r),u:'reps'}:null;
const fv=(v,u)=>u==='kg'?kg(v):Math.round(v*10)/10+' '+u;
const fmtE=e=>e.done?'Done'+(e.watts?', '+e.watts+' W average':''):e.watts?e.watts+' W average':e.w===undefined?e.r.join(', ')+' reps':e.ws?e.ws.map((w,i)=>Math.round(w*10)/10+'×'+e.r[i]).join(', ')+' kg':kg(+e.w)+' × '+e.r.join(', ');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const byDate=()=>[...S.sessions].sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:(a.id<b.id?1:-1));
const scheme=x=>{if(x.tgt)return x.tgt;if(!x.s.length)return '';const n=x.s.filter(v=>v!=='F'),f=x.s.length-n.length;const parts=[];if(n.length)parts.push(n.every(v=>v===n[0])?n.length+'×'+rng(n[0]):n.map(rng).join(', '));if(f)parts.push(f+'× to failure');return parts.join(' + ')};
function last(id){for(const s of byDate())if(s.ex[id])return {...s.ex[id],date:s.date};return null}
function weeks(){return [...new Set(S.sessions.filter(s=>Object.keys(s.ex).length).map(s=>mon(s.date)))].sort()}
function tops(id){const m={},lv=val(last(id));if(!lv)return [];for(const s of S.sessions){const e=val(s.ex[id]);if(!e||e.u!==lv.u)continue;const k=mon(s.date);m[k]=Math.max(m[k]??-1,e.v)}return Object.keys(m).sort().map(k=>({k,w:m[k],u:lv.u}))}
const WD=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
function nextDay(){if(actProg().byDay){const t=today(),n=new Date().getDay();for(let i=0;i<7;i++){const d=P.find(p=>p.day.startsWith(WD[(n+i)%7])&&!(i===0&&S.sessions.some(s=>s.date===t&&s.day===p.day)));if(d)return d.day}}
const l=byDate()[0];if(!l)return P[0]?.day;const i=P.findIndex(d=>d.day===l.day);return i<0?P[0]?.day:P[(i+1)%P.length].day}
const DK='gymlog-draft';
function loadDraft(){try{return JSON.parse(localStorage.getItem(DK))}catch(e){return null}}
function keepDraft(){try{localStorage.setItem(DK,JSON.stringify(D))}catch(e){}}
function dropDraft(){try{localStorage.removeItem(DK)}catch(e){}}
/* starting weight: 2.5 kg above the last logged week. A lift already done this week keeps this week's weight, bodyweight (0) stays at 0, and jump loads never climb */
const STEP=2.5,HOLD=new Set(['wcmj']);
function nextW(x){const wk=mon(today()),L=byDate().filter(s=>s.ex[x.id]&&s.ex[x.id].w!==undefined);if(!L.length)return {w:x.w??''};
const k=mon(L[0].date),E_=L.filter(s=>mon(s.date)===k).map(s=>s.ex[x.id]),top=k===wk?+E_[0].w:Math.max(...E_.map(e=>+e.w));if(k===wk||!top||HOLD.has(x.id))return {w:top};
const goals=x.s.filter(v=>v!=='F').map(v=>parseInt(v,10)),low=goals.length?Math.min(...goals):0;return {w:top+STEP,from:top,miss:E_.some(e=>+e.w===top&&e.r.some((n,i)=>n<low||e.ws&&e.ws[i]<top))}}
const upNote=(x,e)=>{const n=nextW(x);if(n.from===undefined||+e.w!==n.w)return '';return `<div class="upn"><span>${n.miss?`Up 2.5 kg, but you didn't get every set at ${esc(kg(n.from))}.`:`Up 2.5 kg from ${esc(kg(n.from))}.`}</span>${n.miss?`<button class="lnk" type="button" data-stay="${esc(x.id)}" data-w="${n.from}">Stay at ${esc(kg(n.from))}</button>`:''}</div>`};
function freshDraft(d){const ex={};P.find(p=>p.day===d).ex.forEach(x=>{ex[x.id]={w:nextW(x).w,r:x.s.map(v=>typeof v==='number'?v:''),watts:'',done:false,skip:false}});return {p:S.active,day:d,date:today(),ex}}
function save(msg){render();try{STORE.saveLog(S);if(msg)st(msg)}catch(e){st('Could not save: this phone\'s storage is full or blocked. Save a backup.')}}
let heroOn=false;
function ringSet(id,p,label){p=Math.max(0,Math.min(1,p||0));document.querySelectorAll('.ring[data-go='+id+']').forEach(b=>{b.querySelector('.rv').style.strokeDasharray=(p>0?Math.max(1,p*100):0)+' 200';b.querySelector('.rv').style.opacity=p>0?1:0;b.classList.toggle('full',p>=1);b.setAttribute('aria-label',label)})}
/* the gym ring fills a set at a time: "Set done" taps, reps typed into blank boxes and ticks all count. Skipped exercises drop out, and a bike or jog counts as one */
function setsIn(x,e){const K=kindOf(x),solo=K==='watts'||K.startsWith('tick'),N=solo?x.rest?setsOf(x)||1:1:x.s.length;if(!e)return [0,N];if(e.skip)return [0,0];
const typed=solo?0:x.s.filter((v,i)=>typeof v!=='number'&&String(e.r[i]??'')!=='').length;return [e.done||+e.watts>0?N:Math.min(N,Math.max(e.c||0,typed)),N]}
function gymSets(T){const t=today(),dr=D&&D.date===t?D:null,tot=(p,all)=>p.ex.reduce((a,x)=>{const [n,N]=setsIn(x,!all&&dr&&dr.day===p.day?dr.ex[x.id]:null);return [a[0]+(all?N:n),a[1]+N]},[0,0]);
const did=p=>S.sessions.some(s=>s.date===t&&s.day===p.day),add=L=>L.map(p=>tot(p,did(p))).reduce((a,b)=>[a[0]+b[0],a[1]+b[1]],[0,0]),plan=add(T);if(plan[0])return plan;
/* training something that isn't on today's plan still fills it */
const other=add(P.filter(p=>!T.includes(p)&&(did(p)||dr&&dr.day===p.day)));return other[0]?other:plan}
function hero(){if(!heroOn)return;const t=today(),byD=actProg().byDay,T=byD?P.filter(p=>p.day.startsWith(WD[new Date().getDay()])):P.filter(p=>p.day===nextDay()),done=T.filter(p=>S.sessions.some(s=>s.date===t&&s.day===p.day)).length;
const names=T.map(p=>p.title||p.day),line=names.map((n,i)=>i?n[0].toLowerCase()+n.slice(1):n).join(', then ');
/* the start date is remembered on this phone too, so the day is right before the saved data arrives */
if(ready.meta)try{localStorage.setItem('gymlog-day1',cfg.day1||'')}catch(e){}
let d1=cfg.day1;if(!ready.meta)try{d1=localStorage.getItem('gymlog-day1')}catch(e){}
const n=d1?days(d1,t)+1:0;$('#hDay').textContent=!d1?new Date().toLocaleDateString('en-GB',{weekday:'long'}):n<1?(1-n)+(n===0?' day':' days'):n>75?'75 Hard':'Day '+n;
$('#hOf').textContent=!d1?'':n<1?'to go':n>75?'complete':'of 75';$('#hSes').textContent=(done&&done===T.length?'Done: ':'')+(line||'Rest');$('#tDay').textContent=$('#hDay').textContent;$('#tDay').className=$('#hDay').textContent.length>6?'lg':'';$('#tOf').textContent=$('#hOf').textContent;$('#tSes').textContent=$('#hSes').textContent;
$('#hNow').setAttribute('aria-label','Set the 75 Hard start date. '+$('#hDay').textContent+' '+$('#hOf').textContent);
const gs=gymSets(T);ringSet('workout',gs[1]?gs[0]/gs[1]:0,gs[1]?`Training today: ${gs[0]} of ${gs[1]} sets done`:'Training today: rest');const D=dayOf(t),w=D.water.reduce((a,x)=>a+x.ml,0);ringSet('hydration',w/wGoal(),`Water: ${Math.round(w/wGoal()*100)}% of today's goal`);
const k=sum(D.food).kcal;ringSet('diet',cfg.tgt?k/cfg.tgt.kcal:0,cfg.tgt?`Food: ${Math.round(k/cfg.tgt.kcal*100)}% of today's calories`:'Food: no target set')}
/* a ring opens its tab: the page zooms into the ring under a tint of its colour, then the tab zooms up to meet you */
let zooming=false;
function zoomTo(b,t){if(zooming)return;const page=titled?TITLE:document.body;if(calm()||!b.animate){if(titled)closeTitle();go(t);return}if(t===curT&&!titled){go(t);return}if(sw)endMove(sw.p>.5);zooming=true;
const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,B=document.body,H=document.documentElement,veil=document.createElement('div');
veil.id='veil';veil.setAttribute('aria-hidden','true');veil.style.background=`color-mix(in srgb,${getComputedStyle(b).getPropertyValue('--c')} 26%,#121316)`;H.appendChild(veil);H.classList.add('zooming');
const end=()=>{veil.remove();H.classList.remove('zooming');B.style.transformOrigin='';zooming=false};
page.style.transformOrigin=titled?`${x}px ${y}px`:`${x}px ${y+scrollY}px`;
veil.animate([{opacity:0},{opacity:0,offset:.5},{opacity:1}],{duration:220,easing:'ease-in',fill:'both'});
const inn=page.animate([{transform:'translate(0,0) scale(1)'},{transform:`translate(${innerWidth/2-x}px,${innerHeight/2-y}px) scale(8)`}],{duration:220,easing:'cubic-bezier(.55,0,.8,.5)',fill:'both'});
inn.oncancel=()=>{closeTitle();tab(t);end()};
inn.onfinish=()=>{inn.oncancel=null;closeTitle();const y1=Math.min(scrollY,$('.top').offsetHeight);tab(t);location.hash=t;scrollTo(0,y1);
B.style.transformOrigin=`50% ${y1+innerHeight*.45}px`;const out=B.animate([{transform:'scale(.86)'},{transform:'scale(1)'}],{duration:260,easing:'cubic-bezier(.16,.9,.3,1)',fill:'both'});inn.cancel();
veil.animate([{opacity:1},{opacity:0}],{duration:200,easing:'ease-out',fill:'both'});out.onfinish=out.oncancel=()=>{out.onfinish=out.oncancel=null;out.cancel();end()}}}
/* title page: shown on a fresh open, never on the reload that follows a save */
const TITLE=$('#title');let titled=false,hotSeen=false;
const back=on=>['.top','nav','main'].forEach(q=>{$(q).inert=on});
function openTitle(){titled=true;TITLE.hidden=false;document.documentElement.classList.add('titled');back(true)}
function closeTitle(){if(!titled)return;titled=false;TITLE.hidden=true;TITLE.style.transform='';TITLE.style.transformOrigin='';document.documentElement.classList.remove('titled');back(false);try{sessionStorage.setItem('gymlog-open','1')}catch(e){}}
{let g=null,off=false;const H=()=>innerHeight,put=y=>{TITLE.style.transform=`translate3d(0,${y}px,0)`};
const leave=(from,v)=>{tab('workout');if(calm()){closeTitle();return}off=true;const a=TITLE.animate([{transform:`translate3d(0,${from}px,0)`},{transform:`translate3d(0,${-H()}px,0)`}],{duration:Math.max(170,Math.min(380,(H()+from)/Math.max(2.2,v))),easing:'cubic-bezier(.2,.7,.3,1)',fill:'both'});a.onfinish=a.oncancel=()=>{a.onfinish=a.oncancel=null;closeTitle();a.cancel();off=false;location.hash='workout'}};
TITLE.addEventListener('pointerdown',e=>{if(!e.isPrimary||off||zooming)return;g={id:e.pointerId,y:e.clientY,x:e.clientX,cy:e.clientY,on:false,h:[[e.timeStamp,e.clientY]]}});
TITLE.addEventListener('pointermove',e=>{if(!g||e.pointerId!==g.id)return;g.cy=e.clientY;g.h.push([e.timeStamp,e.clientY]);while(g.h.length>2&&e.timeStamp-g.h[0][0]>90)g.h.shift();const dy=g.cy-g.y;
if(!g.on){if(Math.abs(dy)<7||Math.abs(dy)<Math.abs(e.clientX-g.x)*.7)return;g.on=true;tab('workout');try{TITLE.setPointerCapture(g.id)}catch(_){}}
put(dy<0?dy:(1-1/(dy*.4/H()+1))*H())});
const up=(e,ok)=>{if(!g||e.pointerId!==g.id)return;const k=g;g=null;if(!k.on)return;TITLE.dataset.t=performance.now();const dy=k.cy-k.y,a=k.h[0],b=k.h[k.h.length-1],dt=b[0]-a[0],v=e.timeStamp-b[0]>70||dt<=0?0:(a[1]-b[1])/dt;
if(ok&&dy<0&&(v>.2||(-dy>H()*.16&&v>-.12)))leave(dy,v);else{const from=TITLE.style.transform;TITLE.style.transform='';if(!calm())TITLE.animate([{transform:from},{transform:'none'}],{duration:320,easing:'cubic-bezier(.2,.9,.3,1)'})}};
TITLE.addEventListener('pointerup',e=>up(e,true));TITLE.addEventListener('pointercancel',e=>up(e,false));
TITLE.addEventListener('wheel',e=>{if(e.deltaY>20&&!off&&!zooming)leave(0,0)},{passive:true});
TITLE.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||off||performance.now()-(+TITLE.dataset.t||-1e9)<300)return;if(b.id==='tGo')leave(0,0);else zoomTo(b,b.dataset.go)})}
$('.top').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.go)zoomTo(b,b.dataset.go);else sheet('75 Hard start date',`<form id="d1F"><div class="card"><label for="d1">Day 1</label><input id="d1" type="date" value="${esc(cfg.day1||'')}"><p class="note">Leave it blank to show the weekday instead.</p></div><button class="btn main" type="submit">Save</button></form>`)});

/* ---------- workout ---------- */
function painFor(id){const t=today();return S.pain.filter(p=>p.ex===id&&days(p.date,t)<=14).sort((a,b)=>a.date<b.date?1:-1)[0]}
const wattBox=(x,e,l)=>`<div class="wattb"><label for="a-${esc(x.id)}">${l||'Average watts'}</label><input id="a-${esc(x.id)}" type="number" inputmode="numeric" min="0" max="2000" data-x="${esc(x.id)}" data-k="watts" value="${esc(e.watts??'')}"></div>`;
const tickBox=(x,e)=>`<button class="tick" type="button" data-tick="${esc(x.id)}" aria-pressed="${!!e.done}"><i>✓</i>${e.done?'Completed':'Mark as completed'}</button>${kindOf(x)==='tickw'?wattBox(x,e,'Average watts, if you biked (optional)'):''}`;
function workout(){$('#dayChips').innerHTML=P.map(d=>`<button class="chip" data-d="${esc(d.day)}" aria-pressed="${d.day===day}">${esc(d.day)}</button>`).join('');
$('#wDate').value=D.date;const prog=P.find(p=>p.day===day);
$('#exList').innerHTML=prog.ex.map(x=>{const e=D.ex[x.id],l=last(x.id),pn=painFor(x.id);
return `<div class="card${e.skip?' off':''}"><div class="exh"><h3>${esc(x.name)}</h3><span class="tgt">${esc(scheme(x))}</span></div>
<div class="meta">${x.note?esc(x.note)+' · ':''}${l?'Last: '+esc(fmtE(l))+' ('+esc(fd(l.date))+')':'No history yet'}${pn?`<span class="painflag">Pain logged: ${esc(pn.joint)} (${esc(pn.side)}) ${esc(pn.level)}/10 on ${esc(fd(pn.date))}</span>`:''}</div>
${e.skip?'':kindOf(x).startsWith('tick')?tickBox(x,e):kindOf(x)==='watts'?wattBox(x,e):`<div class="sets${kindOf(x)==='r'?' rs':''}">${kindOf(x)==='r'?'':`<div class="wbox"><label for="w-${esc(x.id)}">Weight (kg)</label><input id="w-${esc(x.id)}" type="number" inputmode="decimal" step="0.5" min="0" data-x="${esc(x.id)}" data-k="w" value="${esc(e.w)}"></div>`}
${x.s.map((v,i)=>`<div class="set${v==='F'?' f':''}${i<(e.c||0)?' ok':''}"><label for="r-${esc(x.id)}-${i}">${v==='F'?'Set '+(i+1)+' fail':'Set '+(i+1)}</label><input id="r-${esc(x.id)}-${i}" type="number" inputmode="numeric" min="0" data-x="${esc(x.id)}" data-k="r" data-i="${i}" value="${esc(e.r[i])}" placeholder="${v==='F'?'reps':typeof v==='string'?esc(rng(v)):''}"></div>`).join('')}</div>`}
${!e.skip&&kindOf(x)==='wr'?upNote(x,e):''}
${e.skip?`<div class="foot"><button class="skip" data-skip="${esc(x.id)}">Do this exercise</button></div>`:ask===x.id?`<div class="sure"><p><strong>Are you sure you want to skip ${esc(x.name)}?</strong> It won't be logged today.</p><div class="slide" data-sl="${esc(x.id)}"><span><i>slide to skip</i></span><div class="knob" tabindex="0" role="button" aria-label="Slide to skip ${esc(x.name)}, or press Enter">›</div></div><div class="foot"><button class="skip" data-cancel>Cancel</button></div></div>`:`<div class="foot fs"><div class="setl">${setBtn(x,e)}</div><button class="skipbtn" data-ask="${esc(x.id)}">Skip</button></div>`}</div>`}).join('')}
function recent(){const r=byDate().slice(0,12);$('#recent').innerHTML=r.length?r.map(s=>{const done=Object.keys(s.ex).map(id=>(EX[id]?EX[id].name:id)+(val(s.ex[id])?' '+fv(val(s.ex[id]).v,val(s.ex[id]).u):' ✓')).join(' · '),sk=(s.skipped||[]).map(id=>EX[id]?EX[id].name:id).join(', ');
return `<div class="ent"><div><strong>${esc(s.day)}</strong> · ${esc(fd(s.date))}</div><button class="btn sm${armed===s.id?' warn':''}" data-del="${esc(s.id)}">${armed===s.id?'Tap again to delete':'Delete'}</button><small>${esc(done||'Nothing lifted')}${sk?'\nSkipped: '+esc(sk):''}</small></div>`}).join(''):'<p class="empty">Nothing logged yet.</p>'}

/* ---------- progress: lift list ---------- */
const STAR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z" stroke-linejoin="round"/></svg>';
function pcard(x){const t=tops(x.id),l=last(x.id),pin=S.pins.includes(x.id),cur=t.length?t[t.length-1]:null,pv=t.length>1?t[t.length-2]:null,d=pv?cur.w-pv.w:null;
const fr=l&&l.r&&x.s.includes('F')?'Last failure sets: '+x.s.map((v,i)=>v==='F'?l.r[i]:null).filter(v=>v!==null).join(', ')+' reps':'';
return `<div class="card pc"><div class="exh"><div><h3>${esc(x.name)}</h3><div class="meta">${esc(DAYOF[x.id])} · ${esc(scheme(x))}</div></div><button class="pin" data-pin="${esc(x.id)}" aria-pressed="${pin}" aria-label="${pin?'Unpin':'Pin'} ${esc(x.name)}">${STAR}</button></div>
${cur?`<div class="stats"><b>${esc(fv(cur.w,cur.u))}</b>${d===null?'<span class="delta">First week</span>':`<span class="delta${d<0?' dn':''}">${d>0?'+':''}${esc(fv(d,cur.u))} vs ${esc(fd(pv.k))}</span>`}</div><div class="mini"><svg data-c="${esc(x.id)}" role="img" aria-label="${esc(x.name)} top weight per week"></svg></div>${fr?`<small>${esc(fr)}</small>`:''}`:'<p class="empty">Nothing logged yet</p>'}</div>`}
const ro=new ResizeObserver(es=>es.forEach(e=>{const s=e.target.querySelector('svg');if(s)drawChart(s,s.dataset.c)}));
function plist(){const seen=new Set(),all=[...P.flatMap(d=>d.ex).filter(x=>!kindOf(x).startsWith('tick')),...Object.values(EX).filter(x=>tops(x.id).length)].filter(x=>!seen.has(x.id)&&seen.add(x.id)),m=q.trim().toLowerCase(),hit=x=>!m||x.name.toLowerCase().includes(m)||DAYOF[x.id].toLowerCase().includes(m);
const pinned=S.pins.map(id=>EX[id]).filter(hit),rest=all.filter(x=>!S.pins.includes(x.id)&&hit(x));
$('#pinList').innerHTML=pinned.map(pcard).join('');$('#allList').innerHTML=rest.map(pcard).join('');
$('#pinH').hidden=!pinned.length;$('#allH').hidden=!rest.length;$('#noRes').hidden=!!(pinned.length||rest.length);
ro.disconnect();document.querySelectorAll('.mini').forEach(b=>ro.observe(b))}
function drawChart(svg,id){const W=svg.clientWidth,H=svg.clientHeight;if(!W)return;const t=tops(id);if(!t.length)return;
const L=40,R=16,T=22,B=26,ws=t.map(p=>p.w),lo=Math.max(0,Math.floor((Math.min(...ws)-5)/5)*5),hi=Math.ceil((Math.max(...ws)+5)/5)*5;
const x=i=>t.length===1?(L+W-R)/2:L+i*(W-L-R)/(t.length-1),y=v=>T+(hi-v)*(H-T-B)/(hi-lo||1);
const gs=Math.max(5,Math.ceil((hi-lo)/4/5)*5),gy=[];for(let v=lo;v<=hi;v+=gs)gy.push(v);
const step=Math.ceil(t.length/(W<420?3:6)),pts=t.map((p,i)=>x(i)+','+y(p.w)).join(' ');
svg.innerHTML=gy.map(v=>`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="currentColor" opacity=".12"/><text x="${L-8}" y="${y(v)+4}" text-anchor="end" font-size="12" fill="currentColor" opacity=".6">${v}</text>`).join('')
+`<polyline points="${pts}" fill="none" stroke="var(--red)" stroke-width="3" stroke-linejoin="round"/>`
+t.map((p,i)=>`<circle cx="${x(i)}" cy="${y(p.w)}" r="5" fill="var(--card)" stroke="var(--red)" stroke-width="3"/>`+((i%step===0||i===t.length-1)?`<text x="${x(i)}" y="${H-8}" text-anchor="middle" font-size="12" fill="currentColor" opacity=".6">${esc(fd(p.k))}</text>`:'')+((i===t.length-1||t.length<=5)?`<text x="${x(i)}" y="${y(p.w)-11}" text-anchor="middle" font-size="13" font-weight="600" fill="currentColor">${p.w}</text>`:'')).join('')}
function week(){const w=weeks();if(!w.length){$('#wkT').textContent='No weeks yet';$('#wkBody').innerHTML='<p class="empty">Finish a workout to start.</p>';$('#prev').disabled=$('#next').disabled=true;return}
if(wi<0||wi>=w.length)wi=w.length-1;const k=w[wi];$('#wkT').textContent='Week of '+fd(k);$('#prev').disabled=wi===0;$('#next').disabled=wi===w.length-1;
const ss=S.sessions.filter(s=>mon(s.date)===k).sort((a,b)=>a.date<b.date?-1:1),ids=[];ss.forEach(s=>Object.keys(s.ex).forEach(id=>{if(!ids.includes(id))ids.push(id)}));
$('#wkBody').innerHTML=ids.map(id=>{const t=tops(id),i=t.findIndex(p=>p.k===k),cur=i<0?null:t[i].w,pv=i>0?t[i-1]:null,d=pv?cur-pv.w:null;
const lines=ss.filter(s=>s.ex[id]).map(s=>fd(s.date)+': '+fmtE(s.ex[id])).join('\n');
return `<div class="ent"><div><strong>${esc(EX[id]?EX[id].name:id)}</strong></div><div>${i<0?'<span class="delta">Done</span>':d===null?'<span class="delta">First week</span>':`<span class="delta${d<0?' dn':''}">${d>0?'+':''}${esc(fv(d,t[i].u))} vs ${esc(fd(pv.k))}</span>`}</div><small>${esc(lines)}</small></div>`}).join('')}

/* ---------- progress: muscle chart ---------- */
/* Shapes are drawn for the figure's left half around x=100 and mirrored; the back view is shifted 200 to the right. */
const MUS=[
{id:'neck',n:'Neck',f:['M97 44 C93 51 89 57 87 62 L93 64 C96 57 98 50 99 46Z'],w:['f',80,46],sug:['Heavy shrugs or farmer\'s carry (works the neck and traps together)','Plate neck curls and extensions, 2×15, light and slow']},
{id:'traps',n:'Traps',f:['M88 44 C86 52 80 58 62 64 C72 66 82 64 90 60 C90 54 89 48 88 44Z'],b:['M100 42 L92 44 C90 54 82 60 64 66 C74 70 82 78 88 92 C92 104 96 118 100 132Z'],w:['b',90,90],sug:['Deadlift or farmer\'s carry','Barbell or dumbbell shrugs, 3×12']},
{id:'sideDelt',n:'Side delts',f:['M60 64 C48 64 38 72 35 84 C33 96 36 106 42 112 C42 102 44 92 50 82 C54 74 58 68 60 64Z'],w:['f',38,92],sug:['Overhead press','Lateral raise, 3×15']},
{id:'frontDelt',n:'Front delts',f:['M66 64 C56 64 46 70 42 80 C40 90 42 100 46 108 C50 98 56 88 62 82 C66 76 70 70 72 66Z'],w:['f',53,84],sug:['Overhead press or incline bench','Front raise, 3×12']},
{id:'upperChest',n:'Upper chest',f:['M99 64 C90 62 78 64 70 68 C64 72 60 78 58 84 C72 86 86 84 99 82Z'],w:['f',80,73],sug:['Incline bench press at about 30°','Low-to-high cable fly, 3×12']},
{id:'chest',n:'Main chest',f:['M99 85 C86 87 70 89 57 87 C55 90 54 92 54 94 C58 106 70 114 86 116 C92 116 97 114 99 112Z'],w:['f',80,100],sug:['Flat bench press or dips','Cable or machine fly, 3×12']},
{id:'biceps',n:'Biceps',f:['M50 110 C40 114 32 124 31 138 C31 148 36 156 44 156 C52 150 56 136 56 122 C55 115 53 111 50 110Z'],w:['f',43,134],sug:['Chin-up (palms facing you)','Incline dumbbell curl, 3×10']},
{id:'forearms',n:'Forearms',f:['M33 156 C27 166 25 180 27 194 C29 202 33 208 37 210 L46 210 C48 196 52 180 52 168 C52 160 49 154 45 152Z'],b:['M33 156 C27 166 25 180 27 194 C29 202 33 208 37 210 L46 210 C48 196 52 180 52 168 C52 160 49 154 45 152Z'],w:['f',39,182],sug:['Farmer\'s carry or heavy deadlifts','Wrist curls and reverse curls, 2×15']},
{id:'abs',n:'Abs',f:['M99 118 C94 118 89 119 88 121 C87 126 87 131 88 135 L99 135Z','M99 138 L88 138 C87 143 87 148 88 152 L99 152Z','M99 155 L88 155 C87 160 87 165 88 169 L99 169Z','M99 172 L88 172 C88 184 91 196 95 204 L99 206Z'],w:['f',93,145],sug:['Front squat or ab wheel rollout','Cable crunch, 3×12']},
{id:'obliques',n:'Obliques',f:['M86 118 C78 116 70 116 66 120 C64 132 66 146 70 158 C74 172 80 186 88 196 C88 184 86 170 86 156 C86 144 86 130 86 118Z','M64 119 L57 118 L63 127Z','M64 130 L58 130 L64 138Z','M66 141 L60 142 L66 149Z'],w:['f',75,150],sug:['Suitcase carry (heavy dumbbell in one hand), 3×30 m each side','Pallof press, 3×10 each side']},
{id:'quads',n:'Quads',f:['M70 202 C60 220 56 244 58 264 C60 282 66 296 72 304 C74 290 74 272 74 254 C74 234 76 216 80 204Z','M82 204 C78 222 76 244 76 266 C76 282 78 294 82 300 C86 292 90 276 90 258 C90 238 88 220 86 206Z','M90 252 C94 262 96 276 94 290 C92 298 88 302 84 302 C88 292 90 280 90 266Z'],w:['f',66,250],sug:['Back squat or leg press','Leg extension, 3×12']},
{id:'adductors',n:'Adductors',f:['M88 206 C92 220 94 236 92 250 C94 240 98 228 99 216 L99 208Z'],w:['f',95,226],sug:['Sumo deadlift or wide-stance squat','Copenhagen plank, 3×20 s each side']},
{id:'calves',n:'Calves',b:['M69 306 C61 320 59 338 63 354 C67 364 74 366 80 360 C80 342 80 324 80 308Z','M82 308 C91 318 97 334 95 352 C93 362 88 368 82 364 C82 346 82 328 82 308Z'],w:['b',72,334],sug:['Jumping or sled pushes','Standing calf raise, 3×12']},
{id:'tibialis',n:'Tibialis (front of shin)',f:['M75 312 C72 330 73 352 77 378 L84 378 C86 352 86 330 84 312Z'],w:['f',80,340],sug:['Backward sled drag or backward walking on an incline treadmill','Tibialis raises with your back against a wall, 2×20']},
{id:'rearDelt',n:'Rear delts',b:['M60 64 C48 64 38 72 35 84 C33 96 36 106 42 112 C46 100 52 88 58 80 C62 74 64 70 64 66Z'],w:['b',43,90],sug:['Barbell or cable row (elbows wide)','Face pull or reverse fly, 3×15']},
{id:'upperBack',n:'Upper back',b:['M84 82 C76 74 66 72 60 78 C56 88 58 98 64 106 C72 104 80 102 88 100 C88 94 86 88 84 82Z'],w:['b',72,90],sug:['Chest-supported row','Face pull, 3×15']},
{id:'lats',n:'Lats',b:['M62 108 C58 118 58 132 62 148 C66 164 72 178 80 190 C86 180 92 168 96 152 C94 140 92 126 88 104 C80 106 70 108 62 108Z'],w:['b',74,142],sug:['Pull-up or lat pulldown','Straight-arm pulldown, 3×12']},
{id:'lowerBack',n:'Lower back',b:['M99 134 C93 144 89 160 89 178 C89 190 92 200 97 208 L99 208Z'],w:['b',94,172],sug:['Deadlift or Romanian deadlift','Back extension, 3×12']},
{id:'triceps',n:'Triceps',b:['M46 110 C36 114 30 126 30 140 C30 150 34 157 40 157 L52 157 C55 146 57 132 57 120 C55 113 51 110 46 110Z'],w:['b',42,134],sug:['Close-grip bench or dips','Overhead cable extension, 3×12']},
{id:'glutes',n:'Glutes',b:['M99 204 C88 200 76 200 70 208 C63 218 63 234 69 246 C78 254 92 254 99 250Z'],w:['b',84,226],sug:['Squat, deadlift or hip thrust','Cable kickback, 3×12']},
{id:'hamstrings',n:'Hamstrings',b:['M64 250 C56 268 57 286 66 304 L80 306 C80 288 80 270 82 254Z','M86 254 C86 272 86 290 88 306 L95 304 C98 286 99 268 98 254Z'],w:['b',76,278],sug:['Romanian deadlift','Leg curl, 3×12']}];
const MM={};MUS.forEach(m=>MM[m.id]=m);
const SIL=['M100 58 L88 58 C76 62 62 62 54 66 C44 70 36 78 34 90 C34 102 38 112 46 116 C52 122 58 116 62 118 C64 136 68 154 72 170 C74 180 72 190 68 200 L100 210Z','M44 108 C36 114 30 126 30 140 C30 150 32 156 35 158 L51 158 C55 148 58 134 58 120 C56 114 51 110 44 108Z','M33 152 C26 164 24 182 27 198 C29 206 32 211 36 213 L47 213 C49 199 53 182 53 168 C53 158 50 152 46 150Z','M68 196 C58 214 54 240 56 262 C58 282 64 296 70 306 L94 306 C96 280 98 250 100 214 L100 206Z','M70 302 C63 316 60 334 62 350 C64 362 70 370 73 378 C74 384 75 388 75 392 L86 392 C86 386 87 381 88 376 C91 364 94 352 95 340 C96 326 95 312 94 302Z','M100 38 L89 40 C88 48 86 56 80 62 L100 66Z','M100 6 C88 6 84 17 85 27 C86 39 92 47 100 49Z'];
const FIST={f:'M34 210 C31 216 30 224 31 232 C32 238 34 243 37 246 C39 248 42 247 43 245 C45 247 48 246 48 243 C50 240 51 234 51 228 C51 222 50 216 48 210Z',b:'M34 210 C31 217 30 225 31 233 C32 240 34 245 37 247 C39 248 41 248 42 247 C44 248 46 248 47 247 C50 244 51 238 51 231 C51 223 50 216 47 210Z'};
const THUMB={f:'M48 215 C52 219 54 225 52 231 C51 235 48 237 46 235 C45 230 46 222 48 215Z',b:'M50 217 C53 221 54 227 52 232 C51 228 50 223 50 217Z'};
const FEET={f:'M75 386 C74 393 72 398 70 402 C68 405 68 408 70 409 Q72 410.5 74 409 Q76 411 78 409.5 Q80 411.5 83 410 Q86 412 89.5 410 C91.5 408.5 91 404 89.5 400 C88 396 87 392 87 386Z',b:'M75 384 C74 392 72 398 73 404 C74 409 77 411 81 411 C85 411 88 409 89 404 C90 398 88 392 87 384Z'};
const HD={f:['M35 231 C36 237 37 242 38 246','M39 232 C40 238 41 243 42 246','M43 233 C44 238 45 242 46 244','M47 232 C48 233 49 233 49.5 232','M78 400 L78 408','M83 399 L83 409','M66 336 C66 348 68 358 72 366','M92 330 C92 342 90 354 87 364'],b:['M32 231 Q41 233.5 50 231','M36 233 L37 246','M40 234 L41 247','M44 234 L45 247','M37 214 L36 228','M41 214 L41 229','M45 215 L46 229','M81 366 L81 394','M75 402 C78 405 84 405 87 402']};
const LEGF='M71 302 C66 316 64 332 65 348 C66 362 71 371 74 378 C75 384 75 388 75 392 L86 392 C86 386 87 381 88 376 C91 364 93 350 93 338 C93 324 93 312 92 302Z';
const silOf=v=>SIL.map((d,i)=>i===4&&v==='f'?LEGF:d);
const HAIR={f:'M100 5 C88 5 84 14 85 22 Q90 12 100 12Z',b:'M100 5 C88 5 84 16 85 30 Q92 37 100 37Z'};
const DET={f:['M96 73 C86 74 74 77 64 82','M96 96 C84 99 72 103 62 100','M96 106 C88 108 80 111 72 111','M50 72 C45 82 43 94 44 104','M60 70 C55 78 51 88 49 98','M66 222 C61 242 61 262 66 284','M83 214 C81 236 81 260 83 286','M44 126 C42 136 42 144 44 150','M38 170 C36 182 36 194 39 204'],
b:['M70 116 C73 136 77 156 82 176','M78 112 C82 132 86 150 90 166','M50 72 C45 82 43 94 44 104','M44 132 C46 144 50 150 54 148','M78 214 C76 226 78 236 84 242','M66 316 C64 330 65 342 70 352','M88 318 C91 330 91 344 87 354','M76 120 C80 100 86 84 92 72']};
const mir=d=>`<path d="${d}"/><path d="${d}" transform="matrix(-1 0 0 1 200 0)"/>`;
function figure(v){return `<g class="sil">${silOf(v).map(mir).join('')}<ellipse cx="85" cy="28" rx="2.4" ry="5"/><ellipse cx="115" cy="28" rx="2.4" ry="5"/>${mir(FIST[v])}${mir(THUMB[v])}${mir(FEET[v])}</g><g class="sil2">${silOf(v).map(mir).join('')}</g><g class="hair">${mir(HAIR[v])}</g>`
+MUS.filter(m=>m[v]).map(m=>`<g class="m n" data-m="${m.id}" tabindex="0" role="button" aria-label="${esc(m.n)}">${m[v].map(mir).join('')}</g>`).join('')
+`<g class="det">${DET[v].map(mir).join('')}${HD[v].map(mir).join('')}</g>`+`<text x="100" y="428" text-anchor="middle" font-size="13" font-weight="600" fill="currentColor" opacity=".6">${v==='f'?'Front':'Back'}</text>`}
$('#body').innerHTML=`<g>${figure('f')}</g><g transform="translate(200 0)">${figure('b')}</g><g id="warns"></g>`;
const mOf=x=>Array.isArray(x.m)?Object.fromEntries(x.m.map((m,i)=>[m,i?0.5:1])):(x.m||{});
function mweeks(){const w=new Set(weeks());w.add(mon(today()));return [...w].sort()}
function mstate(k){const v={},sk={},src={};for(const s of S.sessions){if(mon(s.date)!==k)continue;
for(const id in s.ex){const x=EX[id];if(!x)continue;const n=s.ex[id].r?s.ex[id].r.length:(s.ex[id].n||0);for(const [m,f] of Object.entries(mOf(x))){v[m]=(v[m]||0)+n*f;(src[m]=src[m]||new Set()).add(x.name)}}
(s.skipped||[]).forEach(id=>{const x=EX[id];if(x)Object.keys(mOf(x)).forEach(m=>(sk[m]=sk[m]||new Set()).add(x.name))})}
const out={};MUS.forEach(m=>{const s=v[m.id]||0;out[m.id]={sets:s,src:src[m.id]?[...src[m.id]]:[],sk:sk[m.id]?[...sk[m.id]]:[],c:!INPROG.has(m.id)?'y':s>=10?'g3':s>=5?'g2':s>0?'g1':sk[m.id]?'r':'n'}});return out}
let MS={};
function anatomy(){const w=mweeks();if(mwi<0||mwi>=w.length)mwi=w.length-1;const k=w[mwi];
$('#mT').textContent=k===mon(today())?'Muscles this week':'Week of '+fd(k);$('#mPrev').disabled=mwi===0;$('#mNext').disabled=mwi===w.length-1;
MS=mstate(k);document.querySelectorAll('#body .m').forEach(g=>{g.setAttribute('class','m '+MS[g.dataset.m].c+(g.dataset.m===selM?' sel':''))});
$('#warns').innerHTML=MUS.filter(m=>MS[m.id].c==='y').map(m=>{const [v,x,y]=m.w,X=x+(v==='b'?200:0);
return `<g class="wi" data-w="${m.id}" transform="translate(${X} ${y})" tabindex="0" role="button" aria-label="${esc(m.n)} is not in your programme: see an exercise"><circle r="14" fill="transparent"/><path class="tri" d="M0 -8 L8 6 L-8 6Z" fill="#16171a" stroke="#f4c534" stroke-width="1.2" stroke-linejoin="round"/><text y="4.5" text-anchor="middle" font-size="10" font-weight="700" fill="#f4c534">!</text></g>`}).join('');
minfo()}
function minfo(){const el=$('#mInfo');if(!selM){el.textContent='Tap a muscle to see what worked it this week.';return}const m=MM[selM],s=MS[selM];
if(s.c==='y'){el.innerHTML=`<b>${esc(m.n)}</b>: not in your programme.<div class="sug"><p><b>Compound:</b> ${esc(m.sug[0])}</p><p><b>Isolation:</b> ${esc(m.sug[1])}</p></div>`;return}
const where=[...new Set(P.filter(d=>d.ex.some(x=>selM in mOf(x))).map(d=>d.day))].join(', ');
if(s.sets>0)el.innerHTML=`<b>${esc(m.n)}</b>: ${esc(Math.round(s.sets*2)/2)} weekly sets so far (${s.sets>=10?'in the 10+ band':s>=5?'5–9 band':'under 5'}), from ${esc(s.src.join(', '))}.${s.sk.length?' Skipped: '+esc(s.sk.join(', '))+'.':''}`;
else if(s.c==='r')el.innerHTML=`<b>${esc(m.n)}</b>: skipped this week (${esc(s.sk.join(', '))}).`;
else el.innerHTML=`<b>${esc(m.n)}</b>: not worked yet this week. It's trained on ${esc(where)}.`}
const pickM=t=>{const w=t.closest('.wi'),g=t.closest('.m');if(w)selM=w.dataset.w;else if(g)selM=g.dataset.m;else return false;anatomy();return true};
$('#body').addEventListener('click',e=>pickM(e.target));
$('#body').addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&pickM(e.target))e.preventDefault()});

/* ---------- recovery ---------- */
const JOINTS=['Shoulder','Elbow','Wrist','Neck','Upper back','Lower back','Hip','Knee','Ankle','Other'];
const lvlC=l=>l>=6?'p-hi':l>=3?'p-mid':'p-lo';
function recovery(){const t=today(),recent=S.pain.filter(p=>days(p.date,t)<=14),grp={};
recent.forEach(p=>{const k=p.joint+' ('+p.side+')';(grp[k]=grp[k]||[]).push(p)});
const ks=Object.keys(grp).sort((a,b)=>Math.max(...grp[b].map(p=>p.level))-Math.max(...grp[a].map(p=>p.level)));
$('#watch').innerHTML=ks.length?ks.map(k=>{const ps=grp[k].sort((a,b)=>a.date<b.date?1:-1),l=ps[0],pv=ps[1],tr=pv?(l.level>pv.level?'getting worse':l.level<pv.level?'easing off':'about the same'):'';
return `<div class="ent"><div><strong>${esc(k)}</strong></div><span class="pill ${lvlC(l.level)}">${esc(l.level)}/10</span><small>${esc(ps.length)} time${ps.length>1?'s':''} in 2 weeks${tr?', '+esc(tr):''}. Latest ${esc(fd(l.date))}, ${esc(l.when.toLowerCase())}${l.ex&&EX[l.ex]?', '+esc(EX[l.ex].name):''}.</small></div>`}).join(''):'<p class="empty">No pain logged in the last 2 weeks.</p>';
const all=[...S.pain].sort((a,b)=>a.date<b.date?1:-1);
$('#painList').innerHTML=all.length?all.map(p=>`<div class="ent"><div><strong>${esc(p.joint)} (${esc(p.side)})</strong> · ${esc(fd(p.date))} <span class="pill ${lvlC(p.level)}">${esc(p.level)}/10</span></div><button class="btn sm${armed==='p'+p.id?' warn':''}" data-pdel="${esc(p.id)}">${armed==='p'+p.id?'Tap again to delete':'Delete'}</button><small>${esc(p.when)}${p.ex&&EX[p.ex]?' · '+esc(EX[p.ex].name):''}${p.note?' · '+esc(p.note):''}</small></div>`).join(''):'<p class="empty">Nothing logged. Use the form above when something hurts.</p>';
const wk=mon(t),plans=[...S.rehab].sort((a,b)=>(b.active?1:0)-(a.active?1:0));
$('#plans').innerHTML=plans.length?plans.map(r=>{const log=r.log||[],n=log.filter(d=>mon(d)===wk).length,lastD=[...log].sort().pop(),doneToday=log.includes(t);
return `<div class="plan${r.active?'':' arch'}"><div class="exh"><h3>${esc(r.title)}</h3><span class="pill p-mid">${esc(r.joint)}</span></div>
<div class="meta">${r.freq?esc(r.freq)+' · ':''}${n} this week${lastD?' · last done '+esc(fd(lastD)):''}${r.active?'':' · finished'}</div>
${r.items.length?`<ul>${r.items.map(i=>`<li>${esc(i)}</li>`).join('')}</ul>`:''}${r.note?`<p class="note" style="margin:0 0 8px">${esc(r.note)}</p>`:''}
<div class="row">${r.active?`<button class="btn sm ok" data-rdone="${esc(r.id)}"${doneToday?' disabled':''}>${doneToday?'Done today':'Mark done today'}</button>`:''}<button class="btn sm" data-redit="${esc(r.id)}">Edit</button><button class="btn sm" data-rarch="${esc(r.id)}">${r.active?'Finish plan':'Restart'}</button><button class="btn sm${armed==='r'+r.id?' warn':''}" data-rdel="${esc(r.id)}">${armed==='r'+r.id?'Tap again to delete':'Delete'}</button></div></div>`}).join(''):'<p class="empty">No rehab plans yet. Tap New plan to add one.</p>'}
function planForm(r){editPlan=r?r.id:null;$('#rf').hidden=false;$('#newPlan').hidden=true;$('#rTitle').value=r?r.title:'';$('#rJoint').value=r?r.joint:'Shoulder';$('#rFreq').value=r?r.freq:'';$('#rItems').value=r?r.items.join('\n'):'';$('#rNote').value=r?r.note:'';$('#rSave').textContent=r?'Save changes':'Save plan';$('#rTitle').focus()}
function closePlan(){editPlan=null;$('#rf').hidden=true;$('#newPlan').hidden=false}

function render(){hero();workout();recent();plist();week();anatomy();recovery()}
const okDraft=dr=>{const p=dr&&dr.ex&&(!dr.p||dr.p===S.active)&&P.find(p=>p.day===dr.day);return !!p&&p.ex.every(x=>dr.ex[x.id]&&dr.ex[x.id].r&&dr.ex[x.id].r.length===x.s.length)&&(!dr.p||dr.t||dr.date===today())};
function setDay(d){day=d;const dr=loadDraft();D=okDraft(dr)&&dr.day===d?dr:freshDraft(d);keepDraft()}
/* ---------- moving between tabs, paged like a photo app: the page sticks to the finger, a light flick is enough, and a spring that keeps the finger's speed finishes the move. p runs 0 to 1 and drives both pages, the marker and the colour ---------- */
const TABS=['workout','recovery','hydration','diet','progress'],ACC={workout:[230,0,0],recovery:[176,107,255],hydration:[63,156,240],diet:[255,138,31],progress:[255,255,255]};
const MAIN=$('main'),NAV=$('nav'),MARK=$('#navI'),calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
let curT=null,sw=null,raf=0,NB=[];
const measure=()=>{NB=[...NAV.querySelectorAll('button')].map(b=>[b.offsetLeft,b.offsetWidth])};
/* the colour is set on the tab bar alone, so a frame never restyles the whole page */
const tint=(a,b,k)=>NAV.style.setProperty('--acc',`rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*k)).join(' ')})`);
function markAt(f){f=Math.max(0,Math.min(TABS.length-1,f));const a=NB[Math.floor(f)],c=NB[Math.ceil(f)],k=f%1;if(!a)return;MARK.style.transform=`translate3d(${a[0]+(c[0]-a[0])*k}px,0,0) scaleX(${(a[1]+(c[1]-a[1])*k)/100})`}
let selT=null;function select(t){if(t===selT)return;selT=t;NAV.querySelectorAll('button').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===t))}
function tab(t){if(!TABS.includes(t))t='workout';if(t===curT)return;if(sw)endMove(false);curT=t;$('#fs').dataset.s=t;tint(ACC[t],ACC[t],0);select(t);TABS.forEach(s=>$('#s-'+s).hidden=s!==t);if(!NB.length)measure();markAt(TABS.indexOf(t))}
function startMove(t,p=0){const a=TABS.indexOf(curT),b=TABS.indexOf(t),y0=scrollY,y1=Math.min(y0,$('.top').offsetHeight),T=$('#s-'+t);
sw={to:t,a,b,dir:b>a?1:-1,W:MAIN.clientWidth,y1,p,F:$('#s-'+curT),T};MAIN.classList.add('moving');T.style.top=16+y0-y1+'px';T.classList.add('incoming');T.hidden=false;drawMove(p)}
function drawMove(p){const s=sw;s.p=p;s.F.style.transform=`translate3d(${-s.dir*p*s.W}px,0,0)`;s.T.style.transform=`translate3d(${s.dir*(1-p)*s.W}px,0,0)`;markAt(s.a+(s.b-s.a)*p);tint(ACC[curT],ACC[s.to],p);select(p>.5?s.to:curT)}
function endMove(done){cancelAnimationFrame(raf);const s=sw;sw=null;if(!s)return;[s.F,s.T].forEach(e=>{e.style.transform='';e.style.top='';e.classList.remove('incoming')});MAIN.classList.remove('moving');
if(done){if(document.activeElement&&s.F.contains(document.activeElement))document.activeElement.blur();s.F.hidden=true;curT=s.to;$('#fs').dataset.s=curT}else s.T.hidden=true;
select(curT);markAt(done?s.b:s.a);tint(ACC[curT],ACC[curT],0);if(done){location.hash=curT;scrollTo(0,s.y1)}}
/* critically damped spring from the current place at speed v (pages a second): no bounce, no sudden change of speed */
function settle(done,v=0,w=17){if(calm()){endMove(done);return}sw.goal=done;const to=done?1:0,A=sw.p-to,B=v+w*A;let t0=0;cancelAnimationFrame(raf);
const step=n=>{if(!sw)return;if(!t0)t0=n-8;const t=(n-t0)/1000,x=(A+B*t)*Math.exp(-w*t);if(Math.abs(x)<.0015||(A&&Math.sign(x)!==Math.sign(A))||t>1){drawMove(to);endMove(done);return}drawMove(Math.max(0,Math.min(1,to+x)));raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)}
function go(t){if(sw)endMove(sw.p>.5);if(t===curT){const h=$('.top').offsetHeight;if(scrollY>h)scrollTo({top:h,behavior:calm()?'auto':'smooth'});return}startMove(t);settle(true,2.5,14)}
{let d=null,swiped=-1e9,paint=0;
const own=t=>{if(t.closest('.slide,textarea,input[type=range]'))return true;for(let e=t;e&&e!==MAIN;e=e.parentElement)if(e.scrollWidth>e.clientWidth+1&&/auto|scroll/.test(getComputedStyle(e).overflowX))return true;return false};
const flat=()=>{const s=$('#s-'+curT);s.style.transform=''};
/* x is how far the current page sits from its place: left is negative */
function follow(){paint=0;if(!d||!d.on)return;const x=d.off+d.cx-d.x,t=TABS[TABS.indexOf(curT)+(x<0?1:-1)];
if(sw&&sw.to!==t)endMove(false);
if(!t){const W=MAIN.clientWidth,r=(1-1/(Math.abs(x)*.55/W+1))*W;$('#s-'+curT).style.transform=`translate3d(${Math.sign(x)*r}px,0,0)`;d.edge=r*Math.sign(x);return}
if(d.edge){flat();d.edge=0}if(!sw){if(!x)return;startMove(t)}drawMove(Math.min(1,Math.abs(x)/sw.W))}
MAIN.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;if(!e.isPrimary){if(d&&d.on)release(false);return}
/* catch a page that is still moving */
if(sw){cancelAnimationFrame(raf);if(sw.goal?sw.p>.2:sw.p>.5){const back=curT,p=sw.p;endMove(true);startMove(back,1-p)}d={id:e.pointerId,x:e.clientX,y:e.clientY,cx:e.clientX,off:-sw.dir*sw.p*sw.W,on:true,caught:true,h:[[e.timeStamp,e.clientX]]};try{MAIN.setPointerCapture(d.id)}catch(_){}return}
if(own(e.target)){d=null;return}d={id:e.pointerId,x:e.clientX,y:e.clientY,cx:e.clientX,off:0,on:false,h:[[e.timeStamp,e.clientX]]}});
MAIN.addEventListener('pointermove',e=>{if(!d||e.pointerId!==d.id)return;d.cx=e.clientX;d.h.push([e.timeStamp,e.clientX]);while(d.h.length>2&&e.timeStamp-d.h[0][0]>90)d.h.shift();
if(!d.on){const ax=Math.abs(d.cx-d.x),ay=Math.abs(e.clientY-d.y);if(ax<4&&ay<8)return;if(ay>ax){d=null;return}d.on=true;d.x+=Math.sign(d.cx-d.x)*4;try{MAIN.setPointerCapture(d.id)}catch(_){}}
if(!paint)paint=requestAnimationFrame(follow)});
function release(ok,now){const g=d;if(!g)return;if(g.on){cancelAnimationFrame(paint);follow()}d=null;if(!g.on)return;if(!g.caught||Math.abs(g.cx-g.x)>5)swiped=performance.now();
if(g.edge){const s=$('#s-'+curT);s.style.transform='';if(!calm())s.animate([{transform:`translate3d(${g.edge}px,0,0)`},{transform:'none'}],{duration:320,easing:'cubic-bezier(.2,.9,.3,1)'});return}
if(!sw)return;const a=g.h[0],b=g.h[g.h.length-1],dt=b[0]-a[0],px=now-b[0]>70||dt<=0?0:(b[1]-a[1])/dt,v=-px*sw.dir;/* px a ms, towards the new page */
const done=ok&&(v>.12?true:v<-.12?false:sw.p>.23);settle(done,Math.max(-9,Math.min(9,v*1000/sw.W)))}
/* phones start scrolling on any slant, which would cancel a swipe that is not straight: claim the touch at its first move if it is more sideways than up or down */
MAIN.addEventListener('touchmove',e=>{if(!d||!e.cancelable||e.touches.length>1)return;const t=e.touches[0];if(d.on||Math.abs(t.clientX-d.x)>=Math.abs(t.clientY-d.y))e.preventDefault()},{passive:false});
MAIN.addEventListener('pointerup',e=>{if(d&&e.pointerId===d.id)release(true,e.timeStamp)});MAIN.addEventListener('pointercancel',e=>{if(d&&e.pointerId===d.id)release(false,e.timeStamp)});
MAIN.addEventListener('click',e=>{if(performance.now()-swiped<250){e.preventDefault();e.stopPropagation()}},true)}
new ResizeObserver(()=>{measure();if(!sw&&curT)markAt(TABS.indexOf(curT))}).observe(NAV);

/* ---------- programme builder and upload ---------- */
const LIB=[[/incline/i,{upperChest:1,chest:.5,frontDelt:.5,triceps:.5}],[/close.?grip/i,{triceps:1,chest:.5,frontDelt:.5}],[/bench|chest press|push.?up/i,{chest:1,upperChest:.5,frontDelt:.5,triceps:.5}],[/dip/i,{chest:1,triceps:1,frontDelt:.5}],[/fly|flye|pec dec/i,{chest:1,upperChest:.5}],[/upright row/i,{sideDelt:1,traps:.5}],[/lateral|side raise/i,{sideDelt:1}],[/rear delt|face pull|reverse fl/i,{rearDelt:1,upperBack:.5}],[/front raise/i,{frontDelt:1}],[/overhead press|shoulder press|military|ohp|arnold/i,{frontDelt:1,sideDelt:.5,triceps:.5}],[/pull.?up|chin.?up|pull.?down/i,{lats:1,biceps:.5,upperBack:.5}],[/row/i,{upperBack:1,lats:1,rearDelt:.5,biceps:.5}],[/romanian|rdl|stiff|good morning/i,{hamstrings:1,glutes:1,lowerBack:.5}],[/deadlift/i,{glutes:1,lowerBack:1,hamstrings:.5,quads:.5,traps:.5,forearms:.5}],[/front squat/i,{quads:1,glutes:.5,abs:.5}],[/split squat|lunge|step.?up/i,{quads:1,glutes:1,adductors:.5}],[/squat|leg press|hack/i,{quads:1,glutes:1,adductors:.5}],[/leg extension/i,{quads:1}],[/leg curl|hamstring curl|nordic/i,{hamstrings:1}],[/hip thrust|glute bridge|glute kickback/i,{glutes:1,hamstrings:.5}],[/adduct|copenhagen/i,{adductors:1}],[/calf/i,{calves:1}],[/tibialis|tib raise/i,{tibialis:1}],[/back extension|hyperextension/i,{lowerBack:1,glutes:.5}],[/hammer|reverse curl|wrist/i,{forearms:1,biceps:.5}],[/curl/i,{biceps:1,forearms:.5}],[/pushdown|push.?down|extension|skull|kickback/i,{triceps:1}],[/shrug/i,{traps:1}],[/farmer|carry/i,{forearms:1,traps:1,obliques:.5}],[/pallof|woodchop|side plank|suitcase|oblique/i,{obliques:1,abs:.5}],[/crunch|leg raise|plank|ab wheel|sit.?up|rollout/i,{abs:1}],[/neck/i,{neck:1}]];
const COMMON=['Bench press','Incline bench press','Incline DB press','Close-grip bench press','Dips','Cable fly','Overhead press','Lateral raise','Face pull','Pull-up','Lat pulldown','Barbell row','Seated cable row','Deadlift','Romanian deadlift','Back squat','Front squat','Leg press','Bulgarian split squat','Leg extension','Leg curl','Hip thrust','Standing calf raise','EZ-bar curl','Hammer curl','Triceps pushdown','Overhead cable extension','Shrugs',"Farmer's carry",'Pallof press','Hanging leg raise','Cable crunch','Back extension','Tibialis raise'];
const guessM=n=>{const k=String(n||'').trim().toLowerCase(),ex=Object.values(EX).find(v=>v.name.trim().toLowerCase()===k);if(ex)return {...mOf(ex)};for(const [r,m] of LIB)if(r.test(k))return {...m};return {}};
function parseSets(t){t=String(t||'').trim();if(!t)return null;const out=[];
for(const part of t.split(/[+,]/)){const p=part.trim();if(!p)continue;const m=p.match(/^(\d+)\s*[x×*]\s*(\d+\s*[-–]\s*\d+|\d+|f|failure|amrap)$/i),cl=v=>v.replace(/\s/g,'').replace('–','-');
if(m){const r=/^\d+$/.test(m[2])?+m[2]:/^\d/.test(m[2])?cl(m[2]):'F';for(let i=0;i<+m[1];i++)out.push(r)}else if(/^(f|failure|amrap)$/i.test(p))out.push('F');else if(/^\d+$/.test(p))out.push(+p);else if(/^\d+\s*[-–]\s*\d+$/.test(p))out.push(cl(p));else return null}
return out.length&&out.length<=20&&out.every(v=>typeof v==='string'||v>0)?out:null}
const setsStr=s=>{const n=s.filter(v=>v!=='F'),f=s.length-n.length;let o=n.length&&n.every(v=>v===n[0])?n.length+'x'+n[0]:n.join(', ');if(f)o+=(o?'+':'')+(f>1?f+'xF':'F');return o};
const cleanM=(m,name)=>{const o={};if(m&&typeof m==='object')for(const [k,v] of Object.entries(m))if(MM[k]&&+v>0)o[k]=+v>=.75?1:.5;return Object.keys(o).length?o:guessM(name)};
const cleanProg=j=>({name:String(j.name||'My programme').slice(0,60),days:(Array.isArray(j.days)?j.days:[]).slice(0,14).map((d,i)=>({day:String(d.day||'Day '+(i+1)).slice(0,40),ex:(Array.isArray(d.ex)?d.ex:Array.isArray(d.exercises)?d.exercises:[]).slice(0,30).map(x=>({name:String(x.name||'').slice(0,60),sets:typeof x.sets==='string'?x.sets:Array.isArray(x.s)?setsStr(x.s):'',w:+x.w||0,note:String(x.note||'').slice(0,100),m:cleanM(x.m,x.name)}))})).filter(d=>d.ex.length)});
function localParse(t){const days=[];let cur=null;
for(let line of t.split(/\r?\n/)){line=line.replace(/^[\s\-*•\d.)]+(?=[A-Za-z])/,'').trim();if(!line)continue;
const sm=line.match(/(\d+\s*[x×*]\s*(?:\d+(?:\s*[-–]\s*\d+)?|f|amrap|failure)(?:\s*\+\s*(?:\d+\s*[x×*]\s*)?(?:f|amrap|failure))?)/i);
if(!sm){const dn=line.replace(/[:#]/g,'').trim();if(dn){cur={day:dn.slice(0,40),ex:[]};days.push(cur)}continue}
const wm=line.match(/(\d+(?:\.\d+)?)\s*(kg|lbs?)\b/i);let w=wm?+wm[1]:0;if(wm&&/lb/i.test(wm[2]))w=Math.round(w*0.4536*2)/2;
let name=line.slice(0,sm.index);if(wm)name=name.replace(wm[0],'');name=name.replace(/[-–|,:;@]+\s*$/,'').trim();if(!name)continue;
let note=line.slice(sm.index+sm[0].length);if(wm)note=note.replace(wm[0],'');note=note.replace(/^[\s\-–|,:;@]+/,'').trim();
if(!cur){cur={day:'Day 1',ex:[]};days.push(cur)}
cur.ex.push({name,sets:sm[1].replace(/\s+/g,'').replace(/amrap|failure/ig,'F'),w,note:note.slice(0,100),m:guessM(name)})}
return {name:'My programme',days:days.filter(d=>d.ex.length)}}
let E=null,edArm=false;
const blankEx=()=>({id:null,name:'',sets:'',w:'',note:'',m:{}});
const mSum=m=>{const k=Object.keys(m);return k.length?k.map(id=>(MM[id]?MM[id].n:id)+(m[id]<1?' (½)':'')).join(', '):'none yet'};
function openEd(src){E=src?{id:src.id||null,name:src.name||'',days:src.days.map(d=>({day:d.day,title:d.title,ex:d.ex.map(x=>({id:x.id||null,name:x.name||'',k:kindOf(x),n:x.n,tgt:x.tgt,rest:x.rest??'',sets:x.sets!=null?x.sets:/^(tick|watts)/.test(kindOf(x))?x.tgt||'':setsStr(x.s||[]),w:x.w??'',note:x.note||'',m:{...mOf(x)},touched:!!x.id}))}))}:{id:null,name:'',days:[{day:'Day 1',ex:[blankEx()]}]};
edArm=false;$('#edT').textContent=E.id?'Edit programme':'New programme';$('#edDel').hidden=!E.id||live().length<2;$('#edDel').textContent='Delete programme';$('#edMsg').textContent='';$('#edName').value=E.name;
$('#exLib').innerHTML=[...new Set([...Object.values(EX).map(x=>x.name),...COMMON])].map(n=>`<option value="${esc(n)}">`).join('');
edRender();$('#ed').hidden=false;$('#ed').scrollTop=0;document.body.style.overflow='hidden';$('#edName').focus()}
function closeEd(){E=null;$('#ed').hidden=true;document.body.style.overflow=''}
function edRender(){$('#edDays').innerHTML=E.days.map((d,di)=>`<div class="dayc"><div class="exh"><div style="flex:1"><label for="dn-${di}">Day name</label><input id="dn-${di}" data-di="${di}" value="${esc(d.day)}"></div>${E.days.length>1?`<button class="btn sm" data-rmday="${di}" type="button" style="margin-top:22px">Remove day</button>`:''}</div>
${d.ex.map((x,xi)=>`<div class="exr"><div class="exg"><div class="nm"><label for="en-${di}-${xi}">Exercise</label><input id="en-${di}-${xi}" list="exLib" data-di="${di}" data-xi="${xi}" data-k="name" value="${esc(x.name)}" placeholder="Bench press"></div><div><label for="es-${di}-${xi}">Sets</label><input id="es-${di}-${xi}" data-di="${di}" data-xi="${xi}" data-k="sets" value="${esc(x.sets)}" placeholder="3x10+F"></div><div><label for="ew-${di}-${xi}">Start kg</label><input id="ew-${di}-${xi}" type="number" inputmode="decimal" step="0.5" min="0" data-di="${di}" data-xi="${xi}" data-k="w" value="${esc(x.w)}"></div><button class="btn sm" type="button" data-rmex="${di}-${xi}">Remove</button></div>
<input data-di="${di}" data-xi="${xi}" data-k="note" value="${esc(x.note)}" placeholder="Note (optional), e.g. 30 s between reps" aria-label="Note" style="margin-top:8px">
<label for="er-${di}-${xi}" style="margin-top:8px">Rest after each set (seconds)</label><input id="er-${di}-${xi}" type="number" inputmode="numeric" min="0" max="900" step="15" data-di="${di}" data-xi="${xi}" data-k="rest" value="${esc(x.rest??'')}" placeholder="No timer">
<label for="ek-${di}-${xi}" style="margin-top:8px">Record</label><select id="ek-${di}-${xi}" data-di="${di}" data-xi="${xi}" data-k="k">${KINDS.map(([v,l])=>`<option value="${v}"${v===(x.k||'wr')?' selected':''}>${l}</option>`).join('')}</select>
<details><summary>Muscles: <span id="ms-${di}-${xi}">${esc(mSum(x.m))}</span></summary><div class="mchips">${MUS.map(m=>`<button type="button" class="mc${x.m[m.id]===1?' d':x.m[m.id]?' i':''}" data-mc="${di}-${xi}-${m.id}">${esc(m.n)}</button>`).join('')}</div></details></div>`).join('')}
<button class="btn sm" type="button" data-addex="${di}" style="margin-top:10px">+ Add exercise</button></div>`).join('')}
function refreshChips(di,xi){const x=E.days[di].ex[xi];document.querySelectorAll(`[data-mc^="${di}-${xi}-"]`).forEach(b=>{const id=b.dataset.mc.split('-')[2];b.className='mc'+(x.m[id]===1?' d':x.m[id]?' i':'')});const t=$('#ms-'+di+'-'+xi);if(t)t.textContent=mSum(x.m)}
function applyProg(msg){dropDraft();initProg();ask=null;setDay(nextDay());wi=-1;mwi=-1;$('#newBox').hidden=true;$('#progNew').setAttribute('aria-expanded','false');save(msg)}
async function readUpload(){const msg=m=>{$('#upMsg').textContent=m};const f=$('#upFile').files[0];let text=$('#upText').value.trim();
if(f){if(f.type.startsWith('image/')||/pdf/i.test(f.type))return msg('Only text can be read here. Copy the programme and paste it instead.');text=(await f.text()).trim()}
if(!text)return msg('Choose a file or paste your programme first.');
if(text.startsWith('{')){try{const j=JSON.parse(text);if(j&&Array.isArray(j.days)){msg('');openEd(cleanProg(j));return}}catch(e){}}
const j=localParse(text);if(!j.days.length)return msg("Couldn't find any exercises. Put each one on its own line, like: Bench press 4x6 95kg");
msg('');openEd(j);$('#edMsg').textContent='Check it over, then save.'}

/* ---------- events ---------- */
document.querySelector('nav').addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(b.dataset.t)});
addEventListener('hashchange',()=>tab(location.hash.slice(1)));
$('#progSel').addEventListener('change',e=>{S.active=e.target.value;applyProg('Switched to '+actProg().name+'.')});
$('#progEdit').addEventListener('click',()=>openEd(actProg()));
$('#progNew').addEventListener('click',()=>{const b=$('#newBox');b.hidden=!b.hidden;$('#progNew').setAttribute('aria-expanded',String(!b.hidden))});
$('#optBuild').addEventListener('click',()=>openEd(null));
$('#optUp').addEventListener('click',()=>{const u=$('#upBox');u.hidden=!u.hidden;$('#optUp').setAttribute('aria-pressed',String(!u.hidden))});
$('#upGo').addEventListener('click',()=>{readUpload().catch(()=>{$('#upMsg').textContent="Couldn't read that file.";$('#upGo').disabled=false})});
$('#edX').addEventListener('click',closeEd);$('#edCancel').addEventListener('click',closeEd);
$('#ed').addEventListener('keydown',e=>{if(e.key==='Escape')closeEd()});
$('#edName').addEventListener('input',e=>{E.name=e.target.value});
$('#edDays').addEventListener('input',e=>{const t=e.target,di=t.dataset.di;if(di===undefined)return;const d=E.days[+di];if(t.dataset.xi===undefined){d.day=t.value;return}
const xi=+t.dataset.xi,x=d.ex[xi];x[t.dataset.k]=t.value;if(t.dataset.k==='name'&&!x.touched){x.m=guessM(t.value);refreshChips(+di,xi)}});
$('#edDays').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
if(b.dataset.mc){const [di,xi,id]=b.dataset.mc.split('-');const x=E.days[+di].ex[+xi];x.touched=true;const v=x.m[id];if(!v)x.m[id]=1;else if(v===1)x.m[id]=.5;else delete x.m[id];refreshChips(+di,+xi)}
else if(b.dataset.addex){const di=+b.dataset.addex;E.days[di].ex.push(blankEx());edRender();$('#en-'+di+'-'+(E.days[di].ex.length-1)).focus()}
else if(b.dataset.rmex){const [di,xi]=b.dataset.rmex.split('-').map(Number);E.days[di].ex.splice(xi,1);if(!E.days[di].ex.length)E.days[di].ex.push(blankEx());edRender()}
else if(b.dataset.rmday){E.days.splice(+b.dataset.rmday,1);edRender()}});
$('#edAddDay').addEventListener('click',()=>{E.days.push({day:'Day '+(E.days.length+1),ex:[blankEx()]});edRender();$('#dn-'+(E.days.length-1)).focus()});
$('#edSave').addEventListener('click',()=>{const msg=m=>{$('#edMsg').textContent=m};const name=(E.name||'').trim();if(!name)return msg('Give the programme a name.');
const byName={};Object.values(EX).forEach(x=>{byName[x.name.trim().toLowerCase()]=x.id});
const days=[];for(const d of E.days){const dn=String(d.day||'').trim(),ex=[],used=new Set();
for(const x of d.ex){const nm=String(x.name||'').trim();if(!nm&&!String(x.sets||'').trim())continue;if(!nm)return msg('An exercise on '+(dn||'a day')+' has no name.');
const nk=/^(tick|watts)/.test(x.k||''),s=nk?[]:parseSets(x.sets);if(!s)return msg('Check the sets for '+nm+'. Use 5x5, 3x6-8, 3x10+F or 10, 8, F.');
let id=x.id||byName[nm.toLowerCase()]||uid();if(used.has(id))id=uid();used.add(id);
const o={id,name:nm,w:String(x.w??'').trim()===''?null:Math.max(0,+x.w),s,m:x.m};if(x.k&&x.k!=='wr')o.k=x.k;if(nk){if(String(x.sets||'').trim())o.tgt=String(x.sets).trim();if(x.n)o.n=x.n}if(+x.rest>0)o.rest=Math.min(900,Math.round(+x.rest));if(String(x.note||'').trim())o.note=String(x.note).trim();ex.push(o)}
if(ex.length){if(!dn)return msg('Every day needs a name.');days.push(d.title?{day:dn,title:d.title,ex}:{day:dn,ex})}}
if(!days.length)return msg('Add at least one exercise.');
if(new Set(days.map(d=>d.day.toLowerCase())).size!==days.length)return msg('Two days have the same name.');
if(E.id)Object.assign(S.programs.find(p=>p.id===E.id),{name,days});else{const id=uid();S.programs.push({id,name,days});S.active=id}
closeEd();applyProg('Programme saved.')});
$('#edDel').addEventListener('click',()=>{if(!edArm){edArm=true;$('#edDel').textContent='Tap again to delete';return}
const pr=S.programs.find(p=>p.id===E.id);pr.archived=true;if(S.active===pr.id)S.active=live()[0].id;closeEd();applyProg('Programme deleted. Its logged sessions are kept.')});
$('#dayChips').addEventListener('click',e=>{const c=e.target.closest('[data-d]');if(c&&c.dataset.d!==day){ask=null;setDay(c.dataset.d);workout();hero()}});
$('#wDate').addEventListener('input',e=>{D.date=e.target.value;keepDraft();hero()});
$('#exList').addEventListener('input',e=>{const t=e.target,id=t.dataset.x;if(!id)return;D.t=1;if(t.dataset.k==='w')D.ex[id].w=t.value;else if(t.dataset.k==='watts')D.ex[id].watts=t.value;else D.ex[id].r[+t.dataset.i]=t.value;keepDraft();hero()});
function doSkip(id){D.t=1;D.ex[id].skip=true;ask=null;keepDraft();workout();hero()}
$('#exList').addEventListener('click',e=>{const b=e.target.closest('[data-skip]'),a=e.target.closest('[data-ask]'),c=e.target.closest('[data-cancel]'),k=e.target.closest('[data-tick]'),sy=e.target.closest('[data-stay]'),sb=e.target.closest('[data-set]'),ub=e.target.closest('[data-undo]');
if(sb){setDone(sb.dataset.set);return}if(ub){const id=ub.dataset.undo;D.ex[id].c=Math.max(0,(D.ex[id].c||0)-1);keepDraft();if(R&&R.name===EX[id].name)stopRest();workout();hero();return}
if(sy){D.t=1;D.ex[sy.dataset.stay].w=+sy.dataset.w;keepDraft();workout()}
if(k){const id=k.dataset.tick,x=P.find(p=>p.day===day).ex.find(x=>x.id===id),en=D.ex[id];D.t=1;en.done=!en.done;keepDraft();k.setAttribute('aria-pressed',en.done);k.lastChild.textContent=en.done?'Completed':'Mark as completed';hero()}
if(b){D.ex[b.dataset.skip].skip=false;keepDraft();workout();hero()}if(a){ask=a.dataset.ask;workout()}if(c){ask=null;workout()}});
$('#exList').addEventListener('keydown',e=>{const k=e.target.closest('.knob');if(k&&(e.key==='Enter'||e.key===' ')){e.preventDefault();doSkip(k.parentElement.dataset.sl)}});
$('#exList').addEventListener('pointerdown',e=>{const k=e.target.closest('.knob');if(!k)return;e.preventDefault();const tr=k.parentElement,lab=tr.querySelector('span'),max=tr.clientWidth-k.offsetWidth-8,x0=e.clientX;let dx=0;k.classList.remove('back');try{k.setPointerCapture(e.pointerId)}catch(_){}
const mv=ev=>{dx=Math.max(0,Math.min(max,ev.clientX-x0));k.style.transform='translateX('+dx+'px)';lab.style.opacity=String(1-dx/max)};
const up=()=>{k.removeEventListener('pointermove',mv);k.removeEventListener('pointerup',up);k.removeEventListener('pointercancel',up);if(dx>=max*.92)doSkip(tr.dataset.sl);else{k.classList.add('back');k.style.transform='';lab.style.opacity=''}};
k.addEventListener('pointermove',mv);k.addEventListener('pointerup',up);k.addEventListener('pointercancel',up)});
$('#finish').addEventListener('click',()=>{const prog=P.find(p=>p.day===day),out={},skipped=[];let miss=[];
for(const x of prog.ex){const e=D.ex[x.id];if(e.skip){skipped.push(x.id);continue}const K=kindOf(x);
if(K.startsWith('tick')){if(!e.done){miss.push(x.name);continue}out[x.id]={done:true,n:x.n||0};if(+e.watts>0)out[x.id].watts=+e.watts;continue}
if(K==='watts'){if(!(+e.watts>0)){miss.push(x.name);continue}out[x.id]={watts:+e.watts};continue}
const r=e.r.map(v=>v===''?null:+v);if((K!=='r'&&e.w==='')||r.some(v=>v===null)){miss.push(x.name);continue}out[x.id]=K==='r'?{r}:{w:+e.w,r}}
if(miss.length){st('Fill in, tick or skip: '+miss.join(', '));return}
if(!D.date){st('Pick a date.');return}
stopRest();const s={id:uid(),date:D.date,day,ex:out};if(skipped.length)s.skipped=skipped;S.sessions.push(s);dropDraft();wi=-1;mwi=-1;setDay(nextDay());save('Saved. Next up: '+day+'.');scrollTo({top:0,behavior:'smooth'})});
$('#recent').addEventListener('click',e=>{const d=e.target.closest('[data-del]');if(!d)return;const id=d.dataset.del;if(armed!==id){armed=id;recent();return}armed=null;S.sessions=S.sessions.filter(s=>s.id!==id);wi=-1;mwi=-1;save('Deleted.')});
$('#q').addEventListener('input',e=>{q=e.target.value;plist()});
$('.pleft').addEventListener('click',e=>{const b=e.target.closest('[data-pin]');if(!b)return;const id=b.dataset.pin,i=S.pins.indexOf(id);if(i<0)S.pins.unshift(id);else S.pins.splice(i,1);save()});
$('#prev').addEventListener('click',()=>{wi--;week()});$('#next').addEventListener('click',()=>{wi++;week()});
$('#mPrev').addEventListener('click',()=>{mwi--;anatomy()});$('#mNext').addEventListener('click',()=>{mwi++;anatomy()});
$('#pJoint').innerHTML=JOINTS.map(j=>`<option>${esc(j)}</option>`).join('');$('#rJoint').innerHTML=$('#pJoint').innerHTML;
$('#pLvl').addEventListener('input',e=>$('#pLvlV').textContent=e.target.value);
$('#pf').addEventListener('submit',e=>{e.preventDefault();S.pain.push({id:uid(),date:$('#pDate').value,joint:$('#pJoint').value,side:$('#pSide').value,level:+$('#pLvl').value,when:$('#pWhen').value,ex:$('#pEx').value,note:$('#pNote').value.trim()});$('#pNote').value='';save('Pain logged.')});
$('#painList').addEventListener('click',e=>{const d=e.target.closest('[data-pdel]');if(!d)return;const k='p'+d.dataset.pdel;if(armed!==k){armed=k;recovery();return}armed=null;S.pain=S.pain.filter(p=>p.id!==d.dataset.pdel);save('Deleted.')});
$('#newPlan').addEventListener('click',()=>planForm(null));$('#rCancel').addEventListener('click',closePlan);
$('#rf').addEventListener('submit',e=>{e.preventDefault();const v={title:$('#rTitle').value.trim(),joint:$('#rJoint').value,freq:$('#rFreq').value.trim(),items:$('#rItems').value.split('\n').map(s=>s.trim()).filter(Boolean),note:$('#rNote').value.trim()};
if(editPlan){Object.assign(S.rehab.find(r=>r.id===editPlan),v)}else S.rehab.push({id:uid(),active:true,log:[],...v});closePlan();save('Plan saved.')});
$('#plans').addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const g=k=>S.rehab.find(r=>r.id===t.dataset[k]);
if(t.dataset.rdone){const r=g('rdone');r.log=r.log||[];if(!r.log.includes(today()))r.log.push(today());save('Nice, logged for today.')}
else if(t.dataset.redit)planForm(g('redit'));
else if(t.dataset.rarch){const r=g('rarch');r.active=!r.active;save(r.active?'Plan restarted.':'Plan finished.')}
else if(t.dataset.rdel){const k='r'+t.dataset.rdel;if(armed!==k){armed=k;recovery();return}armed=null;S.rehab=S.rehab.filter(r=>r.id!==t.dataset.rdel);save('Plan deleted.')}});
/* ---------- rest timer: a bar at the bottom, or a full circle. It runs from an end time kept on the phone, so it stays right while other apps are open or the page reloads ---------- */
const mmss=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0'),setsOf=x=>x.s.length||x.n||+(String(x.tgt||'').match(/^(\d+)×/)||[])[1]||0;
const REST=document.createElement('div');REST.id='rest';REST.hidden=true;
REST.innerHTML=`<div class="rbar" role="group" aria-label="Rest timer"><button class="rmain" type="button" data-r="big" aria-label="Open the full timer"><span class="rt1" data-f="time"></span><span class="rn"><b data-f="head"></b><span data-f="next"></span></span></button><button class="btn sm" type="button" data-r="plus">+15 s</button><button class="btn sm" type="button" data-r="skip">Skip</button><div class="rb"><i></i></div></div>
<div class="rfull" hidden role="dialog" aria-label="Rest timer"><div><h4 data-f="name"></h4><p data-f="done"></p></div><button class="rw" type="button" data-r="small" aria-label="Back to workout"><svg viewBox="0 0 200 200" aria-hidden="true"><circle class="r0" cx="100" cy="100" r="90"/><circle class="r1" cx="100" cy="100" r="90" pathLength="100"/></svg><span class="rc"><span class="rk" data-f="head"></span><span class="rtime" data-f="time"></span><span class="ru" data-f="next"></span></span></button><div class="rbtn"><button class="btn" type="button" data-r="minus">−15 s</button><button class="btn" type="button" data-r="skip">Skip</button><button class="btn" type="button" data-r="plus">+15 s</button></div><button class="lnk" type="button" data-r="small">Back to workout</button></div>`;
document.documentElement.appendChild(REST);
const RK='gymlog-rest',FULL=REST.querySelector('.rfull');let R=null,rTick=0,beeper=null;
const keepR=()=>{try{R?localStorage.setItem(RK,JSON.stringify(R)):localStorage.removeItem(RK)}catch(e){}};
const put_=(k,v)=>REST.querySelectorAll('[data-f='+k+']').forEach(e=>{if(e.textContent!==v)e.textContent=v});
/* sound needs a tap to unlock; "ambient" keeps music from another app playing */
function unlock(){try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch(e){}try{beeper=beeper||new (window.AudioContext||window.webkitAudioContext)();if(beeper.state==='suspended')beeper.resume()}catch(e){}}
function beep(){try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}try{const t=beeper.currentTime;[0,.22,.44].forEach((d,i)=>{const o=beeper.createOscillator(),g=beeper.createGain();o.frequency.value=i===2?1175:880;g.gain.setValueAtTime(.0001,t+d);g.gain.exponentialRampToValueAtTime(.35,t+d+.015);g.gain.exponentialRampToValueAtTime(.0001,t+d+.18);o.connect(g).connect(beeper.destination);o.start(t+d);o.stop(t+d+.2)})}catch(e){}}
function drawRest(){if(!R)return;const left=(R.end-Date.now())/1000,over=left<=0;if(left<-180){stopRest();return}
if(over&&!R.rang){R.rang=true;keepR();if(!document.hidden&&left>-3)beep()}
const p=over?1:Math.min(1,left/R.total);REST.classList.toggle('over',over);REST.querySelector('.rb i').style.transform=`scaleX(${p})`;REST.querySelector('.r1').style.strokeDasharray=p*100+' 200';
put_('time',over?'+'+mmss(Math.floor(-left)):mmss(Math.ceil(left)));put_('head',over?'Go':'Rest');put_('next',R.next);put_('name',R.name);put_('done',R.done);REST.querySelectorAll('[data-r=skip]').forEach(b=>{const t=over?'Done':'Skip';if(b.textContent!==t)b.textContent=t})}
let lock=null;const awake=async on=>{try{if(on&&!lock&&navigator.wakeLock){lock=await navigator.wakeLock.request('screen');lock.addEventListener('release',()=>{lock=null});if(!R)lock.release()}else if(!on&&lock)lock.release()}catch(e){lock=null}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&R)awake(true)});
function showRest(){awake(true);REST.hidden=false;document.documentElement.classList.add('resting');clearInterval(rTick);rTick=setInterval(drawRest,200);drawRest()}
function bigRest(on){if(on===!FULL.hidden)return;if(on){FULL.hidden=false;if(!calm())FULL.animate([{transform:'translateY(100%)'},{transform:'none'}],{duration:300,easing:'cubic-bezier(.2,.8,.25,1)'});FULL.querySelector('.rw').focus({preventScroll:true})}
else if(calm())FULL.hidden=true;else{const a=FULL.animate([{transform:'none'},{transform:'translateY(100%)'}],{duration:220,easing:'cubic-bezier(.5,0,.9,.5)',fill:'forwards'});a.onfinish=()=>{FULL.hidden=true;a.cancel()}}}
function stopRest(){R=null;awake(false);keepR();clearInterval(rTick);FULL.hidden=true;REST.hidden=true;document.documentElement.classList.remove('resting')}
function setDone(id){const ex=P.find(p=>p.day===day).ex,x=ex.find(v=>v.id===id),e=D.ex[id],N=setsOf(x);D.t=1;e.c=Math.min(N,(e.c||0)+1);keepDraft();
const nx=e.c<N?null:ex.slice(ex.indexOf(x)+1).find(v=>!D.ex[v.id].skip&&!((D.ex[v.id].c||0)>=setsOf(v)&&setsOf(v)));workout();hero();
if(e.c>=N&&!nx){stopRest();st('Last set done. Finish your workout below.');return}
const sec=nx?Math.max(x.rest,Math.min(180,nx.rest||0)):x.rest;unlock();
R={end:Date.now()+sec*1000,total:sec,name:x.name,done:`Set ${e.c} of ${N} done`,next:nx?'Next: '+nx.name:`Next: set ${e.c+1} of ${N}`+(kindOf(x)==='wr'&&+e.w>0?', '+kg(+e.w):'')};keepR();showRest()}
REST.addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(!b||!R)return;const k=b.dataset.r;unlock();if(k==='big')bigRest(true);else if(k==='small')bigRest(false);else if(k==='skip')stopRest();
else{const now=Date.now(),d=k==='plus'?15:-15;R.end=Math.max(now,Math.max(R.end,now)+d*1000);R.total=Math.max(R.total,(R.end-now)/1000);R.rang=R.end<=now?R.rang:false;keepR();drawRest()}});
REST.addEventListener('keydown',e=>{if(e.key==='Escape')bigRest(false)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)drawRest()});
try{const r=JSON.parse(localStorage.getItem(RK));if(r&&r.end>Date.now()-180000){R=r;showRest()}else localStorage.removeItem(RK)}catch(e){}
const setBtn=(x,e)=>{const N=setsOf(x),c=e.c||0;return !x.rest||!N?'':c>=N?`<span class="alld">✓ All sets done</span><button class="lnk" type="button" data-undo="${esc(x.id)}">Undo</button>`:`<button class="setb" type="button" data-set="${esc(x.id)}">Set ${c+1} done<span>rest ${mmss(x.rest)}</span></button>${c?`<button class="lnk" type="button" data-undo="${esc(x.id)}">Undo</button>`:''}`};
$('#pDate').value=today();
initProg();
const dr=loadDraft();setDay(okDraft(dr)?dr.day:nextDay());render();tab(location.hash.slice(1));

/* ---------- hydration and diet plan: kept in the page's database, under the viewer's own private path ---------- */
let base=null,DB=null,ready={},days_={},foods={},wts={},cfg={},dDate=today(),fcat='Recent',fq='',FF=null,dview='log',lastToday=today(),dbMsg='Loading…';
const CATS=['Meat and fish','Dairy and eggs','Bread, rice and pasta','Fruit and veg','Snacks and sweets','Sauces and oils','Drinks','Supplements','Ready meals','Recipes','Other'];
const num=v=>{const n=parseFloat(String(v??'').replace(',','.'));return Number.isFinite(n)&&n>=0?n:null};
const r0=n=>Math.round(n).toLocaleString('en-GB'),r1=n=>Math.round(n*10)/10;
const hm=()=>new Date().toTimeString().slice(0,5);
const shift=(d,n)=>{const x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return ymd(x)};
const dayOf=d=>{const o=days_[d]||{};return {date:d,water:o.water||[],food:o.food||[]}};
const canSave=k=>{if(DB&&ready[k])return true;st(dbMsg==='Loading…'?'Still loading. Try again in a moment.':dbMsg);return false};
/* one write at a time per document; a newer edit replaces one still waiting */
const waiting={},busyW={};
async function put(path,data){waiting[path]={data};if(busyW[path])return;busyW[path]=true;
try{while(waiting[path]){const j=waiting[path];delete waiting[path];const ref=DB.doc(base+path);if(j.data===null)await ref.delete();else await ref.set(j.data)}}
catch(e){delete waiting[path];st(e&&e.code==='quota_exceeded'?'Storage is full, so that was not saved.':'That did not save. Check your connection and try again.');
try{const s=await DB.doc(base+path).get(),[c,id]=path.split('/');const m=c==='days'?days_:c==='foods'?foods:c==='weights'?wts:c==='goals'?goals:null;if(m){if(s.exists)m[id]=s.data();else delete m[id]}else cfg=s.data()||{};renderNew()}catch(_){}}
finally{busyW[path]=false}}
function saveDay(d,o){days_[d]=o;put('days/'+d,o);renderNew()}
function saveCfg(o){cfg={...cfg,...o};put('meta/settings',cfg);renderNew()}
function saveFood(f){foods[f.id]=f;put('foods/'+f.id,f)}
function sub(k,q,map){const t=setTimeout(()=>{if(!ready[k]){dbMsg='Your food and water data can\'t be reached right now.';renderNew()}},10000);
q.onSnapshot(s=>{const seen={};s.docs.forEach(d=>{seen[d.id]=1;if(!busyW[k+'/'+d.id])map[d.id]=d.data()});
if(!s.metadata.fromCache){clearTimeout(t);ready[k]=true;Object.keys(map).forEach(id=>{if(!seen[id]&&!busyW[k+'/'+id])delete map[id]})}renderNew()},
()=>{clearTimeout(t);ready[k]=false;dbMsg='Your food and water data can\'t be reached. Reopen the log.';renderNew()})}
async function openDb(){const d=DB=STORE.db;base='me/';
sub('days',d.collection(base+'days').orderBy('date','desc').limit(1000),days_);
sub('foods',d.collection(base+'foods'),foods);sub('goals',d.collection(base+'goals'),goals);
sub('weights',d.collection(base+'weights').orderBy('date','desc').limit(200),wts);
d.doc(base+'meta/settings').onSnapshot(s=>{if(!busyW['meta/settings'])cfg=s.exists?withProt(s.data()):{};if(!s.metadata.fromCache)ready.meta=true;renderNew()},()=>{ready.meta=false})}

/* hydration */
{const v='f',body=silOf(v).map(mir).join('')+mir(FIST[v])+mir(THUMB[v])+mir(FEET[v])+'<ellipse cx="85" cy="28" rx="2.4" ry="5"/><ellipse cx="115" cy="28" rx="2.4" ry="5"/>';
const wave=(y,a)=>{let p='M0 '+y;for(let x=0;x<400;x+=50)p+=` q12.5 ${-a} 25 0 t25 0`;return p+' V460 H0Z'};
$('#wman').innerHTML=`<defs><clipPath id="wclip">${body}</clipPath></defs><g class="sil">${body}</g><g class="sil2">${body}</g><g clip-path="url(#wclip)"><g id="wlevel" style="transform:translateY(420px)"><path class="wave" style="animation-duration:8s" d="${wave(-2,7)}" fill="var(--water2)"/><path class="wave" d="${wave(2,5)}" fill="var(--water)"/></g></g><g class="mo">${MUS.filter(m=>m.f).map(m=>m.f.map(mir).join('')).join('')}</g><g class="hair">${mir(HAIR[v])}</g>`}
const wGoal=()=>cfg.water||3800,L1=ml=>(Math.round(ml/10)/100).toLocaleString('en-GB')+' L';
function hydration(){const d=dayOf(today()),tot=d.water.reduce((a,w)=>a+w.ml,0),g=wGoal(),p=Math.min(1,tot/g);
$('#hyN').textContent=L1(tot);$('#hyG').textContent='of '+L1(g)+' ('+Math.round(tot/g*100)+'%)';
$('#hyBar i').style.width=p*100+'%';$('#hyBar').setAttribute('aria-valuenow',Math.round(p*100));
$('#wlevel').style.transform='translateY('+(tot?410-p*408:420)+'px)';
const now=hm(),mins=t=>+t.slice(0,2)*60+ +t.slice(3),hr=d.water.filter(w=>{const x=mins(now)-mins(w.t);return x>=0&&x<60}).reduce((a,w)=>a+w.ml,0);
$('#hyMsg').textContent=!ready.days?dbMsg:tot>=g+1000?'You\'re well past your goal. No need to drink more unless you\'re thirsty.':hr>1000?'That\'s over 1 L in the last hour. Sip the rest more slowly.':tot>=g?'Goal hit for today.':L1(g-tot)+' to go';
$('#hyList').innerHTML=d.water.length?[...d.water].reverse().map(w=>`<div class="ent"><div><strong>${esc(w.ml)} ml</strong> · ${esc(w.t)}</div><button class="btn sm" data-wdel="${esc(w.id)}">Remove</button></div>`).join(''):'<p class="empty">Nothing yet today.</p>'}
function addWater(ml){if(!canSave('days'))return;const t=today(),d=dayOf(t);saveDay(t,{...d,water:[...d.water,{id:uid(),ml,t:hm()}]});st('Added '+ml+' ml.')}
$('#s-hydration').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.ml)addWater(+b.dataset.ml);
else if(b.dataset.wdel&&canSave('days')){const d=dayOf(today());saveDay(today(),{...d,water:d.water.filter(w=>w.id!==b.dataset.wdel)})}
else if(b.id==='hyGoal')sheet('Daily water goal',`<form id="gF"><label for="gL">Goal in litres</label><input id="gL" type="number" inputmode="decimal" step="0.1" min="0.5" max="6" value="${esc(wGoal()/1000)}"><p class="note">3.8 L is one US gallon.</p><button class="btn main" type="submit">Save goal</button></form>`)});
$('#hyF').addEventListener('submit',e=>{e.preventDefault();const n=Math.round(num($('#hyMl').value)||0);if(n<1||n>3000){st('Enter an amount from 1 to 3,000 ml.');return}addWater(n);$('#hyMl').value=''});

/* sheet */
function sheet(title,html){FF=null;$('#fs').innerHTML=`<div class="edin"><div class="exh"><h2 id="fsT">${esc(title)}</h2><button class="btn sm" type="button" data-close>Close</button></div><div id="fsB">${html}</div></div>`;$('#fs').hidden=false;$('#fs').scrollTop=0;document.body.style.overflow='hidden'}
let job=0;
function closeSheet(){FF=null;job++;$('#fs').hidden=true;$('#fs').innerHTML='';document.body.style.overflow=''}
$('#fs').addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet()});

/* food maths: a food holds its numbers per 100 g, per 100 ml or per serving */
const unitOf=f=>f.basis==='100ml'?'ml':'g';
function calc(f,q,u){const k=f.basis==='serving'?(u==='serv'?q:f.serv?q/f.serv:0):(u==='serv'?q*(f.serv||0):q)/100;return {kcal:Math.round(f.kcal*k),p:r1(f.p*k),c:r1(f.c*k),f:r1(f.f*k)}}
const sum=l=>l.reduce((a,x)=>({kcal:a.kcal+x.kcal,p:a.p+x.p,c:a.c+x.c,f:a.f+x.f}),{kcal:0,p:0,c:0,f:0});
const macs=x=>`P ${r1(x.p)} · C ${r1(x.c)} · F ${r1(x.f)}`;
const per=f=>f.basis==='serving'?f.src==='shop'||f.src==='sub'?'whole item, '+r0(f.serv)+' g':'per serving':'per 100 '+unitOf(f);

/* ---------- UK food database: McCance and Widdowson's Composition of Foods Integrated Dataset 2021 (Public Health England, Open Government Licence v3.0). Packed in the page, opened the first time it is needed. Per 100 g, or per 100 ml for alcohol ---------- */
const grab=async f=>{const r=await fetch(f);if(!r.ok)throw 0;return r.text()};let UK=null,ukLoad=null,ukErr=false,ukMax=20;
function ukOpen(){return ukLoad||(ukLoad=(async()=>{try{const [t,t2]=await Promise.all([grab('foods.tsv'),grab('shops.tsv')]);
const gen=t.split('\n').map(l=>{const [id,name,cat,k,p,c,f,ml,shop,g]=l.split('\t');return {id:'uk'+id,name,brand:shop||'',cat:CATS[+cat],basis:shop?'serving':ml?'100ml':'100g',kcal:+k,p:+p,c:+c,f:+f,serv:g?+g:null,code:'',src:shop?'shop':'cofid',w:shop?shopW(name,shop):norm(name).split(' ').concat(ALSO[name]?ALSO[name].split(' '):[])}});
/* Open Food Facts, UK and Ireland products (Open Database Licence), most looked-up first */
UK=gen.concat(t2.split('\n').map((l,i)=>{const [code,name,cat,k,p,c,f,ml,brand,g,at]=l.split('\t');return {id:'off'+code,name,brand,cat:CATS[+cat],basis:ml?'100ml':'100g',kcal:+k,p:+p,c:+c,f:+f,serv:g?+g:null,code,src:'off',at,pop:3*(1-i/27000),w:shopW(name,brand)}}));ukErr=false}catch(e){ukErr=true;ukLoad=null}if(dview==='foods')catalogue()})())}
const MENUS=['Greggs','Subway','Tesco','Sainsbury\'s','M&S','Spar'];
const inShop=(f,m)=>f.brand===m||f.src==='off'&&(f.brand||'').startsWith(m);
const norm=s=>s.toLowerCase().replace(/\bm ?(&|and) ?s\b|marks (&|and) spencers?/g,'mands').replace(/\beurospar\b/g,'spar').replace(/([a-z])['’]s\b/g,'$1s').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/(\d)\.(\d)/g,'$1_$2').replace(/[^a-z0-9_%]+/g,' ').trim();
/* the versions people usually mean, listed first; and cuts the dataset names another way */
const UKTOP=new Set(["Milk, semi-skimmed, pasteurised, average","Milk, whole, pasteurised, average","Milk, skimmed, pasteurised, average","Bread, white, average","Bread, wholemeal, average","Butter, salted","Chicken, breast, grilled without skin, meat only", "Chicken, light meat, raw", "Chicken, breast, grilled, meat and skin", "Eggs, chicken, whole, boiled", "Eggs, chicken, whole, raw", "Eggs, chicken, whole, poached", "Eggs, chicken, whole, scrambled, without milk", "Eggs, chicken, whole, fried, without fat", "Rice, white, basmati, boiled in unsalted water", "Rice, white, long grain, boiled in unsalted water", "Rice, white, basmati, raw", "Rice, white, long grain, raw", "Rice, brown, wholegrain, boiled in unsalted water", "Rice, brown, wholegrain, raw", "Pasta, white, dried, boiled in unsalted water", "Pasta, white, dried, raw", "Pasta, white, spaghetti, dried, boiled in unsalted water", "Potatoes, old, baked, flesh and skin", "Potatoes, old, boiled in unsalted water, flesh only", "Potatoes, old, mashed with butter", "Potatoes, old, raw, flesh only", "Bacon rashers, back, grilled", "Bacon rashers, back, raw", "Bacon rashers, streaky, grilled", "Beef, rump steak, grilled, lean only", "Beef, sirloin steak, grilled medium-rare, lean and fat", "Beef, fillet steak, grilled, lean", "Beef, rump steak, raw, lean and fat", "Beef, sirloin steak, raw, lean and fat", "Beef, mince, raw", "Beef, mince, raw, extra lean", "Beef, mince, stewed", "Prawns, king, purchased cooked", "Prawns, king, raw", "Salmon, farmed, flesh only, baked", "Salmon, farmed, flesh only, raw", "Salmon, smoked (cold-smoked)", "Lager, standard", "Lager, premium", "Beer, bitter, average (<4% ABV)", "Sausages, pork, chilled, grilled", "Sausages, pork, raw", "Almonds, whole kernels", "Cashew nuts, kernel only, plain", "Yogurt, Greek style, plain", "Yogurt, whole milk, plain", "Yogurt, low fat, plain", "Carrots, old, raw", "Carrots, old, boiled in unsalted water", "Peas, frozen, boiled in unsalted water", "Tomatoes, standard, raw", "Cheese, cottage, plain", "Bagels, plain", "Bread, naan, retail", "Cod, flesh only, baked", "Cod, flesh only, raw", "Turkey, breast, fillet, grilled, meat only", "Porridge oats, unfortified", "Breakfast cereal, cornflakes, fortified", "Potato crisps, fried in sunflower oil", "Tuna, canned in brine, drained", "Orange juice, chilled", "Bananas, flesh only"]),ALSO={'Chicken, light meat, raw':'breast','Chicken, dark meat, raw':'thigh thighs leg','Chicken, light meat, roasted':'breast'};
/* everyday words the dataset spells another way */
const SAY={greg:'greggs',gregs:'greggs',tinned:'canned',tin:'canned',yoghurt:'yogurt',yoghurts:'yogurt',wholewheat:'wholemeal',wholegrain:'wholemeal',weetabix:'wheat biscuits',coke:'cola',pepsi:'cola',shreddies:'malted wheat',ribena:'blackcurrant',wrap:'tortilla',wraps:'tortilla',spud:'potatoes',spuds:'potatoes',courgettes:'courgette',steak:'steak',egg:'eggs',mayo:'mayonnaise',ketchup:'ketchup',spag:'spaghetti',bol:'bolognese',oj:'orange juice',veg:'vegetables',chilli:'chilli',haddocks:'haddock',shrimp:'prawns',zucchini:'courgette',eggplant:'aubergine',arugula:'rocket',cilantro:'coriander',oats:'oats',beef:'beef'};
const shopW=(n,b)=>{const w=norm(n).split(' ');return [...w,...w.flatMap(x=>SAY[x]?SAY[x].split(' '):[]),...norm(b).split(' '),...(/B\.M\.T/.test(n)?['bmt']:[])]};
const stem=t=>t.length>3?t.replace(/(ies|es|s)$/,m=>m==='ies'?'':m==='es'?'e':'').replace(/(oe|e)$/,m=>m==='oe'?'o':'e'):t;
function ukFind(q){const T=norm(q).split(' ').filter(Boolean).flatMap(t=>(SAY[t]||t).split(' ')).filter(t=>!['and','with','of','the','a','in'].includes(t));if(!T.length||!UK)return [];const S=T.map(stem),raw=norm(q).split(' ').filter(Boolean),said=raw.some(t=>SAY[t]),pick=MENUS.includes(fcat)?fcat:null;
const o=[];for(const f of UK){let s=0,ok=true,early=false;for(let i=0;i<S.length;i++){let b=0;f.w.forEach((w,j)=>{if(w.startsWith(S[i])){if(j<3&&stem(w)===S[i])early=true;const v=(stem(w)===S[i]?5:2.5)+(j===0?5:j<3?1.5:0);if(v>b)b=v}});if(!b){ok=false;break}s+=b}
if(!ok)continue;const n=f.name;s-=n.length/22;if(/average/.test(n))s+=1.6;if(/, (raw|boiled|grilled|baked|roasted)\b/.test(n))s+=.5;if(/unsalted water/.test(n))s+=.8;if(/ salted water|homemade|takeaway|canned|dried|fried|frozen|summer|winter/.test(n))s-=1;if(early&&f.src==='cofid'&&UKTOP.has(n))s+=8;if(f.src==='cofid'&&/coated|fat only|\bskin, |duck|quail|fu yung|powder|instant| rings|low fat|split/i.test(n))s-=2.5;if(f.cat==='Ready meals'&&!f.brand)s-=1.5;if(f.pop!==undefined)s+=f.pop-1.5;if(said&&raw.every(t=>f.w.some(w=>w.startsWith(t))))s+=6;if(pick&&inShop(f,pick))s+=100;o.push([s,f])}
return o.sort((a,b)=>b[0]-a[0]).map(x=>x[1])}
const ukFood=id=>{const f=UK&&UK.find(x=>x.id===id);if(!f)return null;const {w,pop,at,...r}=f;return r},anyFood=id=>foods[id]||ukFood(id);

/* food log */
function dietLog(){const t=today(),d=dayOf(dDate),s=sum(d.food),g=cfg.tgt;
$('#dT').textContent=dDate===t?'Today':dDate===shift(t,-1)?'Yesterday':fd(dDate);$('#dNext').disabled=dDate>=t;$('#dPrev').disabled=dDate<=shift(t,-58);
const bar=(v,m,c)=>`<div class="bar"><i style="width:${m?Math.min(100,v/m*100):0}%;background:${c}"></i></div>`,left=g?g.kcal-s.kcal:0;
$('#dSum').innerHTML=(g?`<div><span class="big">${r0(Math.abs(left))}</span> <span class="note">kcal ${left<0?'over':'left'} · ${r0(s.kcal)} of ${r0(g.kcal)} eaten</span></div><div style="margin-top:10px">${bar(s.kcal,g.kcal,'var(--green)')}</div>`:`<div><span class="big">${r0(s.kcal)}</span> <span class="note">kcal eaten</span></div><button class="lnk" type="button" data-goplan>Set your calorie target</button>`);
for(const [k,n] of [['p','protein'],['c','carbs'],['f','fat']]){const b=$('#mb-'+k),v=s[k],m=g?g[k]:0,q=m?v/m:0,l=Math.round(m-v);b.querySelector('.big').textContent=r0(v)+' g';b.querySelector('.exh .note').textContent=m?`of ${r0(m)} g ${n} (${Math.round(q*100)}%)`:n;
b.querySelector('.mleft').textContent=!m?'':l>0?r0(l)+' g to go':l<0?r0(-l)+' g over':'Done';b.querySelector('i').style.width=Math.min(1,q)*100+'%';b.querySelector('.bar').setAttribute('aria-valuenow',Math.round(Math.min(1,q)*100))}
$('#dList').innerHTML=!ready.days?`<p class="empty">${esc(dbMsg)}</p>`:d.food.length?[...d.food].sort((a,b)=>a.t<b.t?-1:1).map(x=>`<button class="frow" type="button" data-ent="${esc(x.id)}"><b>${esc(x.name)}</b><span>${r0(x.kcal)} kcal</span><small>${esc(x.t)} · ${x.q?esc(x.q)+(x.u==='serv'?' serving'+(x.q===1?'':'s'):' '+esc(x.un||'g'))+' · ':''}${macs(x)}</small></button>`).join(''):'<p class="empty">Nothing logged. Scan something, or pick it from your catalogue.</p>'}

/* catalogue */
function catalogue(){ukOpen();const all=Object.values(foods),m=fq.trim().toLowerCase(),has=new Set(all.map(f=>f.cat));
const tabs=['Recent','Favourites',...MENUS,'All',...CATS.filter(c=>has.has(c))];if(!tabs.includes(fcat))fcat='Recent';
$('#fCats').innerHTML=tabs.map(c=>`<button class="chip" type="button" data-cat="${esc(c)}" aria-pressed="${c===fcat}">${esc(c)}</button>`).join('');
let l=m?all.filter(f=>(f.name+' '+(f.brand||'')).toLowerCase().includes(m)):fcat==='Recent'?[...all].sort((a,b)=>(b.last||0)-(a.last||0)).slice(0,20):fcat==='Favourites'?all.filter(f=>f.fav):MENUS.includes(fcat)?[...all.filter(f=>inShop(f,fcat)),...(UK||[]).filter(f=>inShop(f,fcat)&&!foods[f.id])]:fcat==='All'?all:all.filter(f=>f.cat===fcat);
if(m||fcat!=='Recent'&&!(MENUS.includes(fcat)&&fcat!=='Greggs'&&fcat!=='Subway'))l.sort((a,b)=>(fcat==='Subway'?!!b.sub-!!a.sub:0)||a.name.localeCompare(b.name));
const row=f=>`<button class="frow" type="button" data-food="${esc(f.id)}"><b>${f.fav?'★ ':''}${esc(f.name)}</b><span>${r0(f.kcal)} kcal</span><small>${f.brand?esc(f.brand)+' · ':''}${per(f)} · ${macs(f)}</small></button>`;
const grouped=!m&&fcat==='All'?CATS.filter(c=>has.has(c)).map(c=>`<div class="gh">${esc(c)}</div>`+l.filter(f=>f.cat===c).map(row).join('')).join(''):l.slice(0,!m&&fcat!=='Greggs'&&fcat!=='Subway'&&MENUS.includes(fcat)?ukMax*2:l.length).map(row).join('')+(!m&&fcat!=='Greggs'&&fcat!=='Subway'&&MENUS.includes(fcat)&&l.length>ukMax*2?`<button class="btn" type="button" data-more style="width:100%;margin-top:8px">Show more (${(l.length-ukMax*2).toLocaleString('en-GB')})</button>`:'');
const hits=m?ukFind(m).filter(f=>!foods[f.id]):[];
$('#fList').innerHTML=(ready.foods&&(m?/subway/.test(m):fcat==='Subway')?'<button class="btn pri" type="button" data-sub="" style="width:100%;min-height:52px;margin-bottom:8px">Build your own Subway</button>':'')+(!ready.foods?`<p class="empty">${esc(dbMsg)}</p>`:m?(l.length?`<div class="gh">Your foods</div>${grouped}`:''):grouped||`<p class="empty">${fcat==='Favourites'?'Star a food to keep it here.':MENUS.includes(fcat)?ukErr?'The menu hasn\'t downloaded yet. Connect to the internet once and try again.':'Opening the menu…':'Search the UK food database above. Foods you log, scan or add are kept here, sorted by type.'}</p>`)
+(m?`<div class="gh">${MENUS.includes(fcat)?esc(fcat)+' first, then everything else':'Shops, brands and UK foods'}</div>${UK?hits.length?hits.slice(0,ukMax).map(row).join('')+(hits.length>ukMax?`<button class="btn" type="button" data-more style="width:100%;margin-top:8px">Show more (${hits.length-ukMax})</button>`:''):'<p class="empty">No match. Try fewer words, such as "chicken breast".</p>':`<p class="empty">${ukErr?'The food list hasn\'t downloaded yet. Connect to the internet once and search again.':'Opening the database…'}</p>`}<button class="btn" type="button" data-find style="width:100%;margin-top:12px">Add “${esc(fq.trim())}” myself</button>`:'')
+`<p class="note" style="margin:14px 0 0">UK values: McCance and Widdowson's Composition of Foods 2021, Public Health England. Contains public sector information licensed under the Open Government Licence v3.0. Greggs: its nutrition guide, December 2026. Subway: UK and Ireland nutrition chart, September 2026. Menus change, so check in store if it matters. Shop and brand products: Open Food Facts, Open Database Licence. Volunteers add those from packs, so check yours if a number looks off.</p>`}

/* ---------- build your own Subway: adds up the chart's own numbers for each part, saves the result as one food ---------- */
let SB=null;
const sbAll=()=>(UK||[]).filter(f=>f.src==='shop'&&f.brand==='Subway'),sbId=x=>'uksubway-'+x;
function sbParts(){const a=sbAll(),at=x=>a.findIndex(f=>f.id===sbId(x)),cut=(x,y)=>a.slice(at(x),at(y)+1),fill=cut('lincolnshire-sausage-patty-filling-only','halal-turkey-sausage-patty-filling-only');
return {base:[...cut('gluten-free-bread','wholegrain-bread'),a[at('jacket-potato')]],fill:fill.filter(f=>!/^HALAL/.test(f.name)),halal:fill.filter(f=>/^HALAL/.test(f.name)),cheese:cut('american-style-cheese','vegan-cheeze'),salad:cut('cucumbers','tomatoes'),sauce:cut('chipotle-southwest-sauce','tomato-ketchup'),extra:[...cut('chilli-flakes','crispy-onions'),a[at('butter-salted')]]}}
const sbName=f=>f.name.replace(' (filling only)','').replace(/^HALAL /,'Halal ').replace(' (Salted)',''),sbKind=b=>b==='none'?'salad':/tortilla/.test(b)?'wrap':/potato/.test(b)?'spud':'sub',sbFoot=()=>SB.foot&&sbKind(SB.base)==='sub';
const sbList=()=>{const a=sbAll();return [[SB.base,1],...Object.entries(SB.q)].map(([id,n])=>[a.find(f=>f.id===id),n]).filter(x=>x[0]&&x[1])};
function sbSum(){const m=sbFoot()?2:1,t={kcal:0,p:0,c:0,f:0,serv:0};sbList().forEach(([f,n])=>Object.keys(t).forEach(k=>t[k]+=f[k]*n*m));return {kcal:Math.round(t.kcal),p:r1(t.p),c:r1(t.c),f:r1(t.f),serv:Math.round(t.serv)}}
function sbAuto(){const P=SB.parts,l=[...P.fill,...P.halal].filter(f=>SB.q[f.id]).map(f=>sbName(f).replace(/ \(.*?\)/g,'').replace(/^Maple Cured Streaky /,'').replace(/^Roast (Chicken Breast) Strips/,'$1').replace(/ Patty$/,'')),k=sbKind(SB.base),e=k==='sub'?(SB.foot?'footlong':'6-inch'):k;
return l.length?(l.length>2?l.slice(0,2).join(', ')+' and more':l.join(' and '))+' '+e:'My '+(k==='sub'?e+' sub':'Subway '+k)}
const sbStep=f=>{const n=SB.q[f.id]||0,nm=esc(sbName(f));return `<div class="sbr${n?' on':''}" data-row="${esc(f.id)}"><div><b>${nm}</b><small>${r0(f.kcal)} kcal · P ${r1(f.p)}</small></div><div class="sbq"><button type="button" data-sbm="${esc(f.id)}" aria-label="Less ${nm}"${n?'':' disabled'}>−</button><output aria-live="polite">${n}</output><button type="button" data-sbp="${esc(f.id)}" aria-label="More ${nm}">+</button></div></div>`};
const sbChip=(f,on,a)=>`<button class="chip" type="button" ${a}="${esc(f.id)}" aria-pressed="${on}">${esc(sbName(f))}</button>`;
async function subBuild(food){if(!UK&&!ukErr)busy('Opening the Subway menu…');const me=++job;await ukOpen();if(me!==job)return;if(!UK){st('The menu hasn\'t downloaded yet. Connect to the internet once and try again.');closeSheet();return}
const P=sbParts(),b=food&&food.sub;SB={parts:P,id:food?food.id:null,base:b?b.base:sbId('italian-white-bread'),foot:b?!!b.foot:false,q:b?{...b.q}:{},own:!!food,name:food?food.name:''};
const sec=(t,n,h)=>`<div class="card"><h2>${t}</h2>${n?`<p class="note" style="margin:2px 0 8px">${n}</p>`:''}${h}</div>`;
sheet(food?'Change your Subway':'Build your Subway',`<form id="sbF">
${sec('Size and bread','',`<div class="chips" id="sbS" style="margin:10px 0 14px"><button class="chip" type="button" data-sbs="0">6-inch</button><button class="chip" type="button" data-sbs="1">Footlong</button></div><div class="chips" id="sbB">${P.base.map(f=>sbChip(f,false,'data-sbb')).join('')}<button class="chip" type="button" data-sbb="none">No bread (salad)</button></div><p class="note" id="sbN" style="margin:10px 0 0"></p>`)}
${sec('Fillings','Sliced meats count by the slice, so tap + until it matches yours. Double meat is 2.',P.fill.map(sbStep).join('')+`<details${P.halal.some(f=>SB.q[f.id])?' open':''}><summary>Halal fillings</summary>${P.halal.map(sbStep).join('')}</details>`)}
${sec('Cheese','',P.cheese.map(sbStep).join(''))}
${sec('Salad','',`<div class="chips" id="sbV" style="margin-top:10px"><button class="chip" type="button" data-sball>All of it</button>${P.salad.map(f=>sbChip(f,false,'data-sbv')).join('')}</div>`)}
${sec('Sauces','',P.sauce.map(sbStep).join(''))}
${sec('Extras','',P.extra.map(sbStep).join(''))}
<div class="card"><label for="sbT">Name</label><input id="sbT" maxlength="80" value="${esc(SB.name)}"></div>
${food?'<button class="btn warn" type="button" data-sbdel style="width:100%">Delete this sandwich</button>':''}
<div class="sbbar"><div><b id="sbK"></b><small id="sbM" role="status"></small></div><div class="sbgo"><button class="btn" type="button" data-sblog>${food?'Save and log':'Star and log'}</button><button class="btn pri" type="submit">${food?'Save':'★ Save'}</button></div></div></form>`);sbDraw()}
function sbDraw(){const k=sbKind(SB.base),t=sbSum(),on=(s,f)=>document.querySelectorAll('#sbF '+s).forEach(b=>b.setAttribute('aria-pressed',f(b)));
on('[data-sbb]',b=>b.dataset.sbb===SB.base);on('[data-sbs]',b=>(b.dataset.sbs==='1')===SB.foot);on('[data-sbv]',b=>!!SB.q[b.dataset.sbv]);on('[data-sball]',()=>SB.parts.salad.every(f=>SB.q[f.id]));
$('#sbS').hidden=k!=='sub';$('#sbN').textContent=k==='sub'?SB.foot?'Pick what goes on each half. The total counts it twice.':'':k==='salad'?'Counts only the parts you add below.':'';
document.querySelectorAll('#sbF .sbr').forEach(r=>{const n=SB.q[r.dataset.row]||0;r.classList.toggle('on',n>0);r.querySelector('output').textContent=n;r.querySelector('[data-sbm]').disabled=!n});
$('#sbK').textContent=t.kcal.toLocaleString('en-GB')+' kcal';$('#sbM').textContent=macs(t);if(!SB.own)$('#sbT').value=sbAuto()}
function sbSave(log){if(!sbList().length){st('Add something first.');return}if(!canSave('foods')||log&&!canSave('days'))return;const old=SB.id&&foods[SB.id]||{},t=sbSum(),m=sbFoot(),f={...old,id:SB.id||uid(),name:$('#sbT').value.trim()||sbAuto(),brand:'Subway',cat:'Ready meals',basis:'serving',...t,code:'',src:'sub',fav:SB.id?!!old.fav:true,last:Date.now(),sub:{base:SB.base,foot:SB.foot,q:SB.q},has:sbList().map(([x,n])=>sbName(x)+(n>1?' ×'+n:'')).concat(m?['All doubled for a footlong']:[])};
saveFood(f);SB=null;if(log){amount(f);renderNew();return}closeSheet();renderNew();st(old.id?'Saved.':'Saved to your favourites.')}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;if('sub' in D){subBuild(D.sub?foods[D.sub]:null);return}if(!SB||!$('#sbF'))return;
if(D.sbb)SB.base=D.sbb;else if(D.sbs)SB.foot=D.sbs==='1';else if(D.sbp)SB.q[D.sbp]=Math.min(9,(SB.q[D.sbp]||0)+1);else if(D.sbm){if(!--SB.q[D.sbm]||SB.q[D.sbm]<0)delete SB.q[D.sbm]}
else if(D.sbv){if(SB.q[D.sbv])delete SB.q[D.sbv];else SB.q[D.sbv]=1}else if('sball' in D){const all=SB.parts.salad.every(f=>SB.q[f.id]);SB.parts.salad.forEach(f=>{if(all)delete SB.q[f.id];else SB.q[f.id]=1})}
else if('sblog' in D){sbSave(true);return}else if('sbdel' in D){if(!D.sure){D.sure=1;b.textContent='Tap again to delete';return}if(canSave('foods')){const id=SB.id;delete foods[id];put('foods/'+id,null);SB=null;closeSheet();renderNew()}return}else return;sbDraw()});
document.addEventListener('input',e=>{if(e.target.id==='sbT'&&SB)SB.own=!!e.target.value.trim()});
document.addEventListener('submit',e=>{if(e.target.id==='sbF'){e.preventDefault();sbSave(false)}});

/* amount */
function amount(f,ent){const hasS=f.basis==='serving'||f.serv,hasG=f.basis!=='serving'||f.serv,u0=ent?ent.u:f.lu&&(f.lu==='serv'?hasS:hasG)?f.lu:hasS?'serv':'g',q0=ent?ent.q:f.lq&&f.lu===u0?f.lq:u0==='serv'?1:100;
sheet(f.name,`<form id="aF" data-fid="${esc(f.id)}" data-ent="${ent?esc(ent.id):''}"><div class="card"><div class="g3"><div><label for="aQ">Amount</label><input id="aQ" type="number" inputmode="decimal" step="any" min="0" value="${esc(q0)}"></div><div><label for="aU">Unit</label><select id="aU">${hasG?`<option value="g"${u0==='g'?' selected':''}>${unitOf(f)}</option>`:''}${hasS?`<option value="serv"${u0==='serv'?' selected':''}>serving${f.serv?' ('+esc(f.serv)+' '+unitOf(f)+')':''}</option>`:''}</select></div><div><label for="aT">Time</label><input id="aT" type="time" value="${esc(ent?ent.t:hm())}"></div><div><span class="lab">Total</span><div class="big" id="aK" style="margin-top:12px"></div></div></div><p class="note" id="aM"></p>${f.src==="off"?`<p class="note" style="margin:6px 0 0">Per 100 ${unitOf(f)}: ${r0(f.kcal)} kcal · ${macs(f)}. From Open Food Facts. If your pack says something else, tap Edit food.</p>`:""}</div>
<button class="btn main" type="submit">${ent?'Save changes':'Add to '+(dDate===today()?'today':fd(dDate))}</button><div class="row" style="margin-top:12px">${ent?'<button class="btn warn" type="button" data-entdel>Remove from log</button>':`<button class="btn" type="button" data-fav>${f.fav?'Remove star':'Star this food'}</button>${f.sub?`<button class="btn" type="button" data-sub="${esc(f.id)}">Change it</button>`:'<button class="btn" type="button" data-fedit>Edit food</button>'}`}</div>
${f.has&&!ent?`<div class="card" style="margin-top:14px"><h2>What's in it</h2>${f.has.map(i=>`<div>${esc(i)}</div>`).join('')}</div>`:''}
${f.ings&&f.ings.length?`<div class="card" style="margin-top:14px"><h2>Ingredients, makes ${esc(f.makes||1)}</h2>${f.ings.map(i=>`<div>${esc(i)}</div>`).join('')}</div>`:''}</form>`);aUpd()}
function aFood(){const F=$('#aF'),e=dayOf(dDate).food.find(x=>x.id===F.dataset.ent);return e&&e.snap||anyFood(F.dataset.fid)}
function aUpd(){const f=aFood(),x=calc(f,num($('#aQ').value)||0,$('#aU').value);$('#aK').textContent=r0(x.kcal)+' kcal';$('#aM').textContent=`Protein ${x.p} g · Carbs ${x.c} g · Fat ${x.f} g`}

/* food form */
const blankF=()=>({id:null,name:'',brand:'',cat:'Other',basis:'100g',kcal:'',p:'',c:'',f:'',serv:'',code:'',src:'manual'});
function foodForm(f,note,links){f={...blankF(),...f};const opt=(v,l,c)=>`<option value="${esc(v)}"${v===c?' selected':''}>${esc(l)}</option>`,inp=(k,l,x='')=>`<div><label for="ff-${k}">${l}</label><input id="ff-${k}" value="${esc(f[k]??'')}" ${x}></div>`,n='type="number" inputmode="decimal" step="any" min="0"';
sheet(f.id?'Edit food':f.src==='recipe'?'Check the recipe':'Check the food',`${note?`<div class="warnb">${esc(note)}</div>`:''}${links&&links.length?`<div class="src">${links.slice(0,3).filter(s=>/^https:\/\//.test(s.url)).map(s=>`<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title||s.url)}</a>`).join('')}</div>`:''}
<form id="ffF"><div class="card"><div class="grid"><div class="g2"><label for="ff-name">Name</label><input id="ff-name" value="${esc(f.name)}" required></div>${inp('brand','Brand (optional)')}<div><label for="ff-cat">Category</label><select id="ff-cat">${CATS.map(c=>opt(c,c,f.cat)).join('')}</select></div></div>
<div style="margin-top:10px"><label for="ff-basis">Numbers are</label><select id="ff-basis">${opt('100g','per 100 g',f.basis)}${opt('100ml','per 100 ml',f.basis)}${opt('serving','per serving',f.basis)}</select></div>
<div class="g3" style="margin-top:10px">${inp('kcal','Calories (kcal)',n)}${inp('p','Protein (g)',n)}${inp('c','Carbs (g)',n)}${inp('f','Fat (g)',n)}${inp('serv','Serving size, g or ml',n+' placeholder="Optional"')}${inp('code','Barcode','inputmode="numeric" placeholder="Optional"')}${f.src==='recipe'?inp('makes','Recipe makes (servings)',n):''}</div>
${f.src==='recipe'?`<div style="margin-top:10px"><label for="ff-ings">Ingredients, one per line</label><textarea id="ff-ings">${esc((f.ings||[]).join('\n'))}</textarea></div>`:''}<p class="note" id="ffW" role="status"></p></div>
<button class="btn main" type="submit">Save food</button>${f.id?'<button class="btn warn" type="button" data-fdel style="margin-top:12px">Delete food</button>':''}</form>`);
FF={f,makes:num(f.makes)};ffCheck()}
function readFF(){if(!FF||!$('#ffF'))return null;const o={...FF.f};['name','brand','cat','basis','kcal','p','c','f','serv','code','makes'].forEach(k=>{const e=$('#ff-'+k);if(e)o[k]=e.value});const i=$('#ff-ings');if(i)o.ings=i.value.split('\n').map(s=>s.trim()).filter(Boolean);return o}
function ffCheck(){const o=readFF();if(!o)return;const k=num(o.kcal),p=num(o.p),c=num(o.c),f=num(o.f);let m='';
if([k,p,c,f].every(v=>v!==null)){const e=4*p+4*c+9*f;if(Math.abs(e-k)>Math.max(25,k*.25))m=`The macros add up to about ${r0(e)} kcal, not ${r0(k)}. Check them against the pack.`;if(o.basis!=='serving'&&(p+c+f>101||k>905))m='That is more than 100 g of food can hold. Check the numbers.'}
$('#ffW').textContent=m}

/* adding food: barcodes from the camera, a photo or typed; labels and recipes by hand */
const canvasOf=async(file,max)=>{const b=await createImageBitmap(file,{imageOrientation:'from-image'}),k=Math.min(1,max/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.round(b.width*k);c.height=Math.round(b.height*k);c.getContext('2d').drawImage(b,0,0,c.width,c.height);b.close();return c};
function goodCode(s){s=String(s||'').replace(/\D/g,'');if(s.length===12)s='0'+s;if(s.length!==13&&s.length!==8)return null;const d=[...s].map(Number),c=d.pop();const t=d.reverse().reduce((a,v,i)=>a+v*(i%2?1:3),0);return (10-t%10)%10===c?s:null}
const busy=t=>sheet('Looking it up',`<div class="busy" role="status">${esc(t)}</div>`);
const labelForm=(code,msg)=>foodForm({code:code||'',src:'label'},msg||'Copy these from the per 100 g column on the pack. Scan its barcode next time and it comes straight up.');
const recipeForm=()=>foodForm({cat:'Recipes',basis:'serving',src:'recipe',makes:4,ings:[]},'Enter the numbers for one serving.');
function scanSheet(mode,msg,code){if(mode==='label')return labelForm(code,msg);if(mode==='recipe')return recipeForm();
sheet('Barcode',`${msg?`<div class="warnb">${esc(msg)}</div>`:''}<div class="cam"><video id="cam" playsinline muted autoplay></video><i></i><p id="camT" role="status">Starting the camera…</p></div><div class="card"><form id="cF" class="inl"><div><label for="cN">Or type the number</label><input id="cN" inputmode="numeric" value="${esc(code||'')}"></div><button class="btn" type="submit">Look up</button></form><div class="row" style="margin-top:12px"><label class="btn pick">Use a photo<input type="file" accept="image/*" data-scan="barcode"></label><button class="btn" type="button" data-typeit data-code="${esc(code||'')}">Type the food in</button></div></div>`);
const v=$('#cam'),t=$('#camT');v.addEventListener('playing',()=>{if(t.isConnected)t.textContent='Hold the barcode inside the box'});
SCAN.live(v,goodCode,c=>{try{navigator.vibrate&&navigator.vibrate(60)}catch(e){}byCode(c)}).catch(e=>{if(t.isConnected)t.textContent=e&&e.name==='NotAllowedError'?'Camera access is off. Allow it in your phone\'s settings, or type the number below.':'The camera can\'t open here. Use a photo or type the number below.'})}
/* a photo is tried at a few sizes and turned on its side */
async function readCode(file){for(const max of [1000,1600,600]){const f=await canvasOf(file,max);for(const [turn,crop] of [[0,1],[1,1],[0,.6]]){const w=f.width*crop,H=f.height*crop,c=document.createElement('canvas');c.width=turn?H:w;c.height=turn?w:H;const g=c.getContext('2d');if(turn){g.translate(c.width,0);g.rotate(Math.PI/2)}g.drawImage(f,(f.width-w)/2,(f.height-H)/2,w,H,0,0,w,H);const k=await SCAN.read(c,goodCode);if(k)return k}}return null}
async function byCode(code){const own=Object.values(foods).find(f=>f.code&&goodCode(f.code)===code);if(own){amount(own);return}
busy('Looking for '+code+'…');const me=++job;await ukOpen();if(me!==job)return;const z=x=>x.replace(/^0+/,''),hit=(UK||[]).find(f=>f.code&&z(f.code)===z(code));if(hit){amount(ukFood(hit.id));return}
/* not in the list on the phone: ask Open Food Facts for this one barcode */
const stop=new AbortController(),tm=setTimeout(()=>stop.abort(),9000);let why='No match for that barcode. Copy the numbers from the pack once and it will scan next time.';
try{const r=await fetch('https://world.openfoodfacts.org/api/v2/product/'+code+'.json?fields=product_name,brands,quantity,serving_quantity,nutriments',{signal:stop.signal});if(me!==job)return;
if(r.ok){const p=(await r.json()).product,n=p&&p.nutriments||{};if(me!==job)return;if(p&&p.product_name){const g=k=>num(n[k+'_100g'])??'',x={name:String(p.product_name).slice(0,80),brand:String(p.brands||'').split(',')[0].slice(0,60),basis:/\d\s*(ml|cl|l)\b/i.test(p.quantity||'')?'100ml':'100g',kcal:g('energy-kcal')===''?'':Math.round(g('energy-kcal')),p:g('proteins')===''?'':r1(g('proteins')),c:g('carbohydrates')===''?'':r1(g('carbohydrates')),f:g('fat')===''?'':r1(g('fat')),serv:num(p.serving_quantity)||'',code,src:'barcode'};
foodForm(x,'From Open Food Facts, which volunteers fill in. Check it against the pack before you save.',[{url:'https://world.openfoodfacts.org/product/'+code,title:'Open Food Facts'}]);return}}}
catch(e){if(me!==job)return;why=navigator.onLine===false?'You\'re offline, so that barcode can\'t be looked up. Copy the numbers from the pack and it will scan next time.':'That barcode couldn\'t be looked up just now. Copy the numbers from the pack and it will scan next time.'}
finally{clearTimeout(tm)}
labelForm(code,why)}
async function scanned(mode,files){if(!files.length)return;busy('Reading the barcode…');const me=++job;let c=null;try{c=await readCode(files[0])}catch(e){}if(me!==job)return;if(c)byCode(c);else scanSheet('barcode','No barcode found in that photo. Fill the frame with it and avoid glare.')}

/* targets and weekly check-in */
const wl=()=>Object.values(wts).filter(w=>w.kg).sort((a,b)=>a.date<b.date?-1:1);
function trend(l){let t=null;return l.map((w,i)=>{t=t===null?w.kg:t+(1-Math.pow(.85,Math.max(1,days(l[i-1].date,w.date))))*(w.kg-t);return {date:w.date,kg:w.kg,t}})}
/* protein is 2 g per kg of body weight, unless a fixed amount is saved in prot; fat is 27% of calories; carbs are what is left */
const pFor=w=>cfg.prot||Math.round(2*w/5)*5;
/* targets saved before protein followed body weight keep their 200 g */
const withProt=c=>c.tgt&&!c.manual&&c.prot===undefined?{...c,prot:200,tgt:{...c.tgt,p:200,c:Math.round((c.tgt.kcal-800-9*c.tgt.f)/4)}}:c;
function targets(exp,kg_,rate){const kcal=Math.max(1800,Math.round((exp+rate*1100)/10)*10),p=pFor(kg_),f=Math.round(kcal*.27/9/5)*5;return {kcal,p,f,c:Math.round((kcal-4*p-9*f)/4)}}
function review(){const t=today(),from=shift(t,-21),L=wl().filter(w=>w.date>=from),D=Object.values(days_).filter(d=>d.date>=from&&d.date<t).map(d=>sum(d.food||[]).kcal).filter(k=>k>=(cfg.tgt?cfg.tgt.kcal:3000)*.5);
const span=L.length?days(L[0].date,L[L.length-1].date):0,o={fd:D.length,wn:L.length,span,ok:D.length>=7&&L.length>=4&&span>=10};if(!o.ok)return o;
const x=L.map(w=>days(L[0].date,w.date)),mx=x.reduce((a,b)=>a+b)/x.length,my=L.reduce((a,w)=>a+w.kg,0)/L.length;let a=0,b=0;x.forEach((v,i)=>{a+=(v-mx)*(L[i].kg-my);b+=(v-mx)**2});
o.slope=a/b;o.eat=D.reduce((p,q)=>p+q,0)/D.length;const est=o.eat-o.slope*7700,step=Math.max(-200,Math.min(200,(est-cfg.exp)/2));o.exp=Math.round((cfg.exp+step)/10)*10;o.tgt=targets(o.exp,trend(L).pop().t,cfg.rate);return o}
function planTab(){const l=trend(wl()),z=l[l.length-1];
$('#wInfo').innerHTML=z?`<div class="stats" style="margin-top:12px"><b>${r1(z.t)} kg</b><span class="note">trend weight${cfg.goal?', goal '+esc(cfg.goal)+' kg':''}</span></div>${cfg.goal&&cfg.rate&&(cfg.goal-z.t)/cfg.rate>0?`<p class="note" style="margin:4px 0 0">At ${esc(cfg.rate)} kg a week, that's around ${esc(new Date(new Date().getTime()+(cfg.goal-z.t)/cfg.rate*6048e5).toLocaleDateString('en-GB',{month:'long',year:'numeric'}))}.</p>`:''}`:`<p class="note">${ready.weights?'Weigh in 3 or 4 mornings a week. The trend line smooths out daily swings.':esc(dbMsg)}</p>`;
wChart(l);
$('#tgtB').innerHTML=cfg.tgt?`<div class="stats"><b>${r0(cfg.tgt.kcal)} kcal</b><span class="note">${cfg.manual?'set by you':'burning about '+r0(cfg.exp)+' a day'}</span></div><p class="note">Protein ${esc(cfg.tgt.p)} g · Carbs ${esc(cfg.tgt.c)} g · Fat ${esc(cfg.tgt.f)} g</p>${cfg.manual?'':'<p class="note">Protein is '+(cfg.prot?'set at '+esc(cfg.prot)+' g':'2 g for each kg you weigh')+', fat is 27% of your calories, and carbs are the rest.</p>'}<div class="row"><button class="btn sm" type="button" data-setup>Recalculate</button><button class="btn sm" type="button" data-manual>Set my own</button></div>`:`<p style="margin-top:0">Answer five questions to get a starting target. Weekly check-ins then adjust it to what your weight really does.</p><button class="btn pri" type="button" data-setup>Set up targets</button>`;
let h='';if(!cfg.tgt)h='<p class="empty">Set up your targets first.</p>';else if(cfg.manual)h='<p class="empty">Check-ins are off because you set your own targets. Recalculate to turn them back on.</p>';
else{const next=shift(cfg.checked||today(),7),o=review();if(today()<next)h=`<p class="empty">Next check-in: ${esc(fd(next))}.</p>`;
else if(!o.ok)h=`<p class="empty">Not enough data to adjust yet. In the last 3 weeks you have ${o.fd} of 7 full days of food and ${o.wn} of 4 weigh-ins${o.wn>=4&&o.span<10?', spread over '+o.span+' of 10 days':''}.</p>`;
else{const g=o.tgt.kcal-cfg.tgt.kcal;h=`<div class="ent"><div>You ate, on average</div><b>${r0(o.eat)} kcal</b></div><div class="ent"><div>Your weight moved</div><b>${o.slope>=0?'+':'−'}${Math.abs(Math.round(o.slope*700)/100)} kg a week</b></div><div class="ent"><div>Your aim</div><b>${cfg.rate>0?'+':''}${esc(cfg.rate)} kg a week</b></div><div class="ent"><div>New target</div><b>${r0(o.tgt.kcal)} kcal (${g>=0?'+':'−'}${r0(Math.abs(g))})</b></div><div class="row" style="margin-top:10px"><button class="btn pri" type="button" data-accept>Use new target</button><button class="btn" type="button" data-keep>Keep current</button></div>`}}
$('#chk').innerHTML=h}
function wChart(l){const s=$('#wch'),W=s.clientWidth,H=170;s.style.display=l.length>1?'block':'none';if(!W||l.length<2){s.innerHTML='';return}
const n0=l[0].date,span=days(n0,l[l.length-1].date)||1,v=l.flatMap(p=>[p.kg,p.t]),lo=Math.floor(Math.min(...v)-.5),hi=Math.ceil(Math.max(...v)+.5),x=d=>38+days(n0,d)/span*(W-54),y=k=>12+(hi-k)/(hi-lo)*(H-40),stp=Math.max(1,Math.ceil((hi-lo)/4)),g=[];for(let k=lo;k<=hi;k+=stp)g.push(k);
s.innerHTML=g.map(k=>`<line x1="38" x2="${W-16}" y1="${y(k)}" y2="${y(k)}" stroke="currentColor" opacity=".12"/><text x="30" y="${y(k)+4}" text-anchor="end" font-size="12" fill="currentColor" opacity=".65">${k}</text>`).join('')+l.map(p=>`<circle cx="${x(p.date)}" cy="${y(p.kg)}" r="3" fill="var(--mute)" opacity=".6"/>`).join('')+`<polyline points="${l.map(p=>x(p.date)+','+y(p.t)).join(' ')}" fill="none" stroke="var(--blue)" stroke-width="3" stroke-linejoin="round"/><text x="38" y="${H-6}" font-size="12" fill="currentColor" opacity=".65">${esc(fd(n0))}</text><text x="${W-16}" y="${H-6}" text-anchor="end" font-size="12" fill="currentColor" opacity=".65">${esc(fd(l[l.length-1].date))}</text>`}
function setupSheet(){const z=trend(wl()).pop(),n='type="number" inputmode="decimal" step="any" required';
sheet('Set up targets',`<form id="sF"><div class="card"><div class="g3"><div><label for="s-kg">Weight (kg)</label><input id="s-kg" ${n} min="35" max="250" value="${z?r1(z.t):''}"></div><div><label for="s-h">Height (cm)</label><input id="s-h" ${n} min="120" max="230" value="${esc(cfg.h||'')}"></div><div><label for="s-age">Age</label><input id="s-age" ${n} min="18" max="100" value="${esc(cfg.age||'')}"></div><div><label for="s-sex">Formula for</label><select id="s-sex"><option value="5">Men</option><option value="-161"${cfg.sex===-161?' selected':''}>Women</option></select></div><div><label for="s-goal">Goal weight (kg)</label><input id="s-goal" ${n} min="40" max="250" value="${esc(cfg.goal||'')}"></div><div><label for="s-rate">Change a week (kg)</label><input id="s-rate" type="number" step="0.01" min="-0.7" max="0.5" required value="${esc(cfg.rate??'')}"></div></div>
<div style="margin-top:10px"><label for="s-act">Activity</label><select id="s-act">${[[1.4,'Light: 1–2 sessions a week'],[1.55,'Moderate: 3–4 sessions a week'],[1.7,'High: 5–6 sessions a week'],[1.85,'Very high: hard training most days, on your feet a lot']].map(([v,t])=>`<option value="${v}"${v===(cfg.act||1.7)?' selected':''}>${t}</option>`).join('')}</select></div><p class="note">This uses the Mifflin–St Jeor formula, which can be a few hundred kcal out for one person. The weekly check-in corrects it.</p></div><button class="btn main" type="submit">Get my targets</button></form>`)}
function manualSheet(){const g=cfg.tgt||{},f=(k,l)=>`<div><label for="m-${k}">${l}</label><input id="m-${k}" type="number" inputmode="numeric" min="0" required value="${esc(g[k]??'')}"></div>`;sheet('Set my own targets',`<form id="mF"><div class="card"><div class="g3">${f('kcal','Calories (kcal)')}${f('p','Protein (g)')}${f('c','Carbs (g)')}${f('f','Fat (g)')}</div></div><button class="btn main" type="submit">Save targets</button></form>`)}

/* ---------- progress: fuel charts and goals ---------- */
let pview='gym',mSel=null,hSel=null;
const PC={p:['Protein','var(--prot)'],c:['Carbs','var(--carb)'],f:['Fat','var(--fat)']};
function span(has){const k=Object.keys(days_).filter(d=>has(days_[d])&&d<=today()).sort();if(!k.length)return [];const o=[];for(let d=k[0],t=today();d<=t;d=shift(d,1))o.push(d);return o}
const nice=v=>{const p=Math.pow(10,Math.floor(Math.log10(v||1)));return [1,2,2.5,5,10].map(k=>k*p).find(k=>v<=k)};
const topBar=(x,y,w,h,c)=>{const r=Math.min(4,w/2,h);return h<=0?'':`<path d="M${x} ${y+h}V${y+r}Q${x} ${y} ${x+r} ${y}H${x+w-r}Q${x+w} ${y} ${x+w} ${y+r}V${y+h}Z" fill="${c}"/>`};
function axis(el,H,T,B,hi,st,fmt){el.setAttribute('width',38);el.setAttribute('height',H);let h='';for(let v=0;v<=hi+1e-9;v+=st)h+=`<text x="32" y="${T+(hi-v)/hi*(H-T-B)+4}" text-anchor="end">${fmt(v)}</text>`;el.innerHTML=h}
/* keep the reader's place on a redraw; start at the latest day */
function place(box,svg,W,H){const end=!box.dataset.w||box.scrollLeft+box.clientWidth>=+box.dataset.w-4;svg.setAttribute('width',W);svg.setAttribute('height',H);if(end)box.scrollLeft=W;box.dataset.w=W}
function hydroChart(){const D=span(d=>(d.water||[]).length),box=$('#hcX');$('#hcW').hidden=!D.length;
if(!D.length){$('#hcS').innerHTML=`<p class="empty">${ready.days?'Log your first drink in Hydration and the graph starts from that day.':esc(dbMsg)}</p>`;$('#hcD').textContent='';return}
const v=D.map(d=>dayOf(d).water.reduce((a,w)=>a+w.ml,0)/1000),g=wGoal()/1000,past=v.slice(0,-1),avg=past.length?past.reduce((a,b)=>a+b,0)/past.length:null,hit=v.filter(x=>x>=g-1e-9).length;
$('#hcS').innerHTML=`<div class="pick3"><div><b>${avg===null?'–':r1(avg)+' L'}</b><span>daily average</span></div><div><b>${hit} of ${D.length}</b><span>days at goal</span></div><div><b>${r1(v.reduce((a,b)=>a+b,0)).toLocaleString('en-GB')} L</b><span>since ${esc(fd(D[0]))}</span></div></div>`;
const cw=box.clientWidth;if(!cw)return;const H=200,T=22,B=26,step=Math.max(30,Math.min(64,(cw-24)/Math.max(1,D.length-1))),W=Math.max(cw,(D.length-1)*step+48),hi=Math.ceil(Math.max(g,...v)+.2),y=k=>T+(hi-k)/hi*(H-T-B),x=i=>D.length===1?W/2:24+i*step,every=Math.ceil(52/step);
axis($('#hcY'),H,T,B,hi,hi>6?2:1,k=>k+' L');
let h='';for(let k=0;k<=hi;k+=hi>6?2:1)h+=`<line x1="0" x2="${W}" y1="${y(k)}" y2="${y(k)}" stroke="var(--line)"/>`;
const L=v.map((k,i)=>x(i)+','+y(k)).join(' ');
h+=`<polygon points="${x(0)},${y(0)} ${L} ${x(D.length-1)},${y(0)}" fill="var(--water)" opacity=".18"/><line x1="0" x2="${W}" y1="${y(g)}" y2="${y(g)}" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="5 5" opacity=".6"/><polyline points="${L}" fill="none" stroke="var(--water)" stroke-width="2" stroke-linejoin="round"/>`;
const s=hSel&&D.includes(hSel)?hSel:D[D.length-1];
h+=D.map((d,i)=>`<g class="${d===s?'on':''}"><circle cx="${x(i)}" cy="${y(v[i])}" r="${d===s?6:4}" fill="var(--water)" stroke="var(--card)" stroke-width="2"/>${(D.length-1-i)%every===0?`<text x="${x(i)}" y="${H-7}" text-anchor="middle">${esc(fd(d))}</text>`:''}<rect class="hit" data-hd="${d}" x="${x(i)-step/2}" y="${T-14}" width="${step}" height="${H-T-B+14}" rx="6"><title>${esc(fd(d))}: ${r1(v[i])} L</title></rect></g>`).join('');
$('#hc').innerHTML=h;place(box,$('#hc'),W,H);
const i=D.indexOf(s);$('#hcD').textContent=`${s===today()?'Today so far':fd(s)}: ${(Math.round(v[i]*100)/100)} L. The dashed line is your ${r1(g)} L goal.`}
function macroChart(){const D=span(d=>(d.food||[]).length),box=$('#mcX');$('#mcW').hidden=!D.length;$('#mcP').parentElement.hidden=!D.length;
if(!D.length){$('#mcB').innerHTML=`<p class="empty">${ready.days?'Log your first food in Diet plan and the chart starts from that day.':esc(dbMsg)}</p>`;return}
if(!mSel||!D.includes(mSel))mSel=D[D.length-1];const S_=D.map(d=>sum(dayOf(d).food)),i=D.indexOf(mSel),z=S_[i],g=cfg.tgt;
$('#mcT').textContent=mSel===today()?'Today':new Date(mSel+'T12:00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'});$('#mcP').disabled=i===0;$('#mcN').disabled=i===D.length-1;
$('#mcB').innerHTML=`<div class="pick3">${Object.entries(PC).map(([k,[n,c]])=>`<div><b>${r0(z[k])} g</b><span><i style="background:${c}"></i>${n}${g?' / '+r0(g[k]):''}</span></div>`).join('')}</div><p class="note" style="margin:8px 0 0">${r0(z.kcal)} kcal${g?' of '+r0(g.kcal):''}</p>`;
const cw=box.clientWidth;if(!cw)return;const H=230,T=20,B=26,col=Math.max(84,Math.min(120,cw/Math.max(1,D.length))),W=Math.max(cw,D.length*col),mx=nice(Math.max(100,...S_.flatMap(s=>[s.p,s.c,s.f]))),st=mx/(mx===250||mx===500||mx===1000||mx===100?5:4),y=k=>T+(mx-k)/mx*(H-T-B),bw=20,x0=n=>(W-D.length*col)/2+n*col;
axis($('#mcY'),H,T,B,mx,st,k=>Math.round(k)+(k===mx?' g':''));
let h='';for(let k=0;k<=mx+1e-9;k+=st)h+=`<line x1="0" x2="${W}" y1="${y(k)}" y2="${y(k)}" stroke="var(--line)"/>`;
h+=D.map((d,n)=>{const s=S_[n],a=x0(n)+(col-3*bw-4)/2,any=s.p+s.c+s.f>0;return `<g class="${d===mSel?'on':''}"><rect class="hit" data-md="${d}" x="${x0(n)+2}" y="2" width="${col-4}" height="${H-4}" rx="8"><title>${esc(fd(d))}: protein ${r0(s.p)} g, carbs ${r0(s.c)} g, fat ${r0(s.f)} g</title></rect><g pointer-events="none">${any?['p','c','f'].map((k,j)=>topBar(a+j*(bw+2),y(s[k]),bw,y(0)-y(s[k]),PC[k][1])+`<text class="vl" x="${a+j*(bw+2)+bw/2}" y="${y(s[k])-5}" text-anchor="middle" style="font-size:11px">${r0(s[k])}</text>`).join(''):`<text x="${x0(n)+col/2}" y="${y(0)-8}" text-anchor="middle">no food</text>`}<text x="${x0(n)+col/2}" y="${H-8}" text-anchor="middle" class="${d===mSel?'vl':''}">${d===today()?'Today':esc(fd(d))}</text></g></g>`}).join('');
$('#mc').innerHTML=h;place(box,$('#mc'),W,H);box.dataset.c=col}
function pickDay(n){const D=span(d=>(d.food||[]).length),i=Math.max(0,Math.min(D.length-1,D.indexOf(mSel)+n));mSel=D[i];macroChart();const b=$('#mcX'),c=+b.dataset.c;b.scrollTo({left:i*c-(b.clientWidth-c)/2,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
$('#mcP').addEventListener('click',()=>pickDay(-1));$('#mcN').addEventListener('click',()=>pickDay(1));
$('#mcX').addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();pickDay(e.key==='ArrowLeft'?-1:1)}});
$('#pFuel').addEventListener('click',e=>{const t=e.target.dataset||{};if(t.md){mSel=t.md;macroChart()}else if(t.hd){hSel=t.hd;hydroChart()}
const b=e.target.closest('button');if(!b)return;const D=b.dataset;if('setup' in D)setupSheet();else if('manual' in D)manualSheet();else if('accept' in D){const o=review();if(o.ok&&canSave('meta')){saveCfg({exp:o.exp,tgt:o.tgt,checked:today()});st('Target updated.')}}else if('keep' in D){if(canSave('meta'))saveCfg({checked:today()})}});
new ResizeObserver(()=>{if(pview==='fuel'){wChart(trend(wl()));hydroChart();macroChart()}}).observe($('#pFuel'));

/* goals: one document each. src '' is updated by hand, 'weight' follows the trend weight, 'lift:<id>' follows the best logged weight */
let goals={};
const SUGG=[];
function gNow(g){if(g.src==='weight'){const z=trend(wl()).pop();return z?r1(z.t):null}if(g.src&&g.src.startsWith('lift:')){const id=g.src.slice(5),b=S.sessions.map(s=>s.ex[id]).filter(e=>e&&e.w!==undefined&&e.r&&e.r.some(r=>r>0)).map(e=>+e.w);return b.length?Math.max(...b):null}return g.now??null}
function goalsTab(){const all=Object.values(goals).sort((a,b)=>(a.done?1:0)-(b.done?1:0)||(a.by||'9').localeCompare(b.by||'9')||(a.at||0)-(b.at||0)),t=today();
const row=g=>{const n=gNow(g),m=typeof g.target==='number',from=g.start??0,p=g.done?1:m&&n!==null&&g.target!==from?Math.max(0,Math.min(1,(n-from)/(g.target-from))):0,left=g.by?days(t,g.by):null;
return `<div class="goal${g.done?' dn':''}"><div class="gtop"><button class="gck" type="button" data-gdone="${esc(g.id)}" aria-pressed="${!!g.done}" aria-label="Mark ${esc(g.name)} as achieved"><i>✓</i></button><div><b>${esc(g.name)}</b><div class="note">${g.done?'Achieved '+esc(fd(g.done)):g.by?'By '+esc(new Date(g.by+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}))+(left<0?' · overdue':left===0?' · today':left<60?` · ${left} day${left===1?'':'s'} left`:` · ${Math.round(left/30.4)} months left`):'No deadline'}</div></div><button class="btn sm" type="button" data-gedit="${esc(g.id)}">Edit</button></div>
${m?`<div class="bar" role="progressbar" aria-label="Progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(p*100)}"><i style="width:${p*100}%"></i></div><div class="gnum"><span>${n===null?'Nothing logged yet':esc(n)+' '+esc(g.unit||'')} of ${esc(g.target)} ${esc(g.unit||'')}</span><span>${Math.round(p*100)}%</span></div>${!g.src&&!g.done?`<div class="row" style="margin-top:8px"><button class="btn sm" type="button" data-gadd="${esc(g.id)}" data-n="-1" aria-label="Take 1 off">−1</button><button class="btn sm" type="button" data-gadd="${esc(g.id)}" data-n="1" aria-label="Add 1">+1</button></div>`:''}`:''}</div>`};
for(const [k,el] of [['long','#gLong'],['short','#gShort']]){const l=all.filter(g=>g.kind===k);$(el).innerHTML=l.length?l.map(row).join(''):`<p class="empty">${ready.goals?'None yet.':esc(dbMsg)}</p>`}
const have=new Set(all.map(g=>g.name.toLowerCase())),s=ready.goals&&ready.meta&&!cfg.noSugg?SUGG.map((g,i)=>[g,i]).filter(([g])=>!have.has(g.name.toLowerCase())):[];
$('#gSug').innerHTML=s.length?`<div class="card"><h2>Ideas</h2>${s.map(([g,i])=>`<div class="ent"><div><strong>${esc(g.name)}</strong></div><button class="btn sm" type="button" data-gsug="${i}">Add</button><small>${g.kind==='long'?'Long-term':'Short-term'}</small></div>`).join('')}<div class="row" style="margin-top:10px"><button class="btn pri" type="button" data-gall>Add all</button><button class="btn" type="button" data-gno>Hide these</button></div></div>`:''}
function saveGoal(g){goals[g.id]=g;put('goals/'+g.id,g);goalsTab()}
function goalForm(g){const f=(k,l,x='')=>`<div><label for="go-${k}">${l}</label><input id="go-${k}" value="${esc(g[k]??'')}" ${x}></div>`,n='type="number" inputmode="decimal" step="any"',seen=new Set(),lifts=P.flatMap(d=>d.ex).filter(x=>kindOf(x)==='wr'&&!seen.has(x.id)&&seen.add(x.id)),o=(v,l)=>`<option value="${esc(v)}"${v===(g.src||'')?' selected':''}>${esc(l)}</option>`;
if(g.src&&g.src.startsWith('lift:')&&!seen.has(g.src.slice(5))&&EX[g.src.slice(5)])lifts.push(EX[g.src.slice(5)]);
sheet(g.id?'Edit goal':'New goal',`<form id="goF" data-gid="${esc(g.id||'')}"><div class="card"><label for="go-name">Goal</label><input id="go-name" required maxlength="100" value="${esc(g.name||'')}" placeholder="Bench 140 kg"><div class="grid" style="margin-top:10px"><div><label for="go-kind">Type</label><select id="go-kind"><option value="long">Long-term</option><option value="short"${g.kind==='short'?' selected':''}>Short-term</option></select></div>${f('by','Deadline (optional)','type="date"')}</div></div>
<div class="card"><h3>Progress bar (optional)</h3><p class="note" style="margin:4px 0 10px">Leave the target blank for a goal you just tick off.</p><label for="go-src">Track it from</label><select id="go-src">${o('','I\'ll update it myself')}${o('weight','My trend weight')}${lifts.map(x=>o('lift:'+x.id,'Heaviest logged: '+x.name)).join('')}</select><div class="g3" style="margin-top:10px">${f('start','Starting from',n)}${f('target','Target',n)}<div id="goNow">${f('now','Now',n)}</div>${f('unit','Unit','maxlength="12" placeholder="kg"')}</div></div><button class="btn main" type="submit">Save goal</button>${g.id?'<button class="btn warn" type="button" data-gdel style="margin-top:12px">Delete goal</button>':''}</form>`);
const sy=()=>{$('#goNow').hidden=!!$('#go-src').value;if($('#go-src').value&&!$('#go-unit').value)$('#go-unit').value='kg'};$('#go-src').addEventListener('change',sy);$('#goNow').hidden=!!g.src}
const addSug=i=>saveGoal({...SUGG[i],id:uid(),at:Date.now()+i});
$('#pGoals').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;if(D.gnew){goalForm({kind:D.gnew});return}if(D.gedit){goalForm(goals[D.gedit]);return}
if(!canSave('goals'))return;if(D.gsug)addSug(+D.gsug);else if('gall' in D){const have=new Set(Object.values(goals).map(g=>g.name.toLowerCase()));SUGG.forEach((g,i)=>have.has(g.name.toLowerCase())||addSug(i))}
else if('gno' in D){if(canSave('meta'))saveCfg({noSugg:true})}else if(D.gdone){const g=goals[D.gdone];saveGoal({...g,done:g.done?null:today()});if(!g.done)st('Goal achieved. Well done.')}
else if(D.gadd){const g=goals[D.gadd];saveGoal({...g,now:Math.max(0,r1((g.now||0)+ +D.n))})}});
$('#fs').addEventListener('submit',e=>{if(e.target.id!=='goF')return;if(!canSave('goals'))return;const v=k=>$('#go-'+k).value.trim(),sn=k=>{const n=parseFloat(v(k));return Number.isFinite(n)?n:null},old=goals[e.target.dataset.gid]||{},t=sn('target');if(!v('name')){st('Give the goal a name.');return}
if(t!==null&&t===(sn('start')??0)){st('The target and starting point are the same.');return}
const g={...old,id:old.id||uid(),at:old.at||Date.now(),name:v('name'),kind:v('kind'),by:v('by')||null,src:t===null?'':v('src'),start:sn('start'),target:t,now:sn('now'),unit:v('unit')};saveGoal(g);closeSheet();st('Goal saved.')});
$('#fs').addEventListener('click',e=>{const b=e.target.closest('[data-gdel]');if(!b)return;if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again to delete';return}if(!canSave('goals'))return;const id=$('#goF').dataset.gid;delete goals[id];put('goals/'+id,null);closeSheet();goalsTab()});
function progView(v){pview=v;$('#pSeg').style.setProperty('--at',['gym','fuel','goals'].indexOf(v));$('#pGym').hidden=v!=='gym';$('#pFuel').hidden=v!=='fuel';$('#pGoals').hidden=v!=='goals';document.querySelectorAll('#pSeg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pv===v));progNew()}
function progNew(){if(pview==='fuel'){planTab();hydroChart();macroChart()}else if(pview==='goals')goalsTab()}
$('#pSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(b)slideProg(b.dataset.pv)});

/* diet events */
function renderNew(){if(lastToday!==today()){if(dDate===lastToday)dDate=today();lastToday=today()}hero();hydration();if(dview==='log')dietLog();if(dview==='foods')catalogue();progNew()}
function view(v){if(v!=='foods')v='log';dview=v;$('#dSeg').style.setProperty('--at',v==='foods'?1:0);$('#dLog').hidden=v!=='log';$('#dFoods').hidden=v!=='foods';document.querySelectorAll('#dSeg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));renderNew()}
/* the main tabs' spring, sampled once, so both slides move the same way */
const GLIDE=Array.from({length:31},(_,i)=>{const t=i/30*.46;return i===30?1:1-(1+11.5*t)*Math.exp(-14*t)});
let endGlide=null;
/* order: the section names in button order; id: name to panel; show: switches at once */
function slideTo(v,from,order,id,seg,show){if(v===from)return;if(endGlide)endGlide();const old=$(id[from]),nw=$(id[v]);if(calm()||!old.animate){show(v);return}
const top=old.offsetTop,W=MAIN.clientWidth,a=order.indexOf(from),b=order.indexOf(v),dir=b>a?1:-1,pill=$(seg+' i');show(v);old.hidden=false;old.classList.add('leaving');old.style.top=top+'px';
const run=(e,f)=>e.animate(GLIDE.map(p=>({transform:f(p)})),{duration:460}),w=pill.offsetWidth+4,A=[run(old,p=>`translate3d(${-dir*p*W}px,0,0)`),run(nw,p=>`translate3d(${dir*(1-p)*W}px,0,0)`),run(pill,p=>`translateX(${(a+(b-a)*p)*w}px)`)];
const end=endGlide=()=>{if(endGlide!==end)return;endGlide=null;A.forEach(x=>{x.onfinish=null;x.cancel()});old.classList.remove('leaving');old.style.top='';old.hidden=true};A[0].onfinish=end}
const slideView=v=>slideTo(v,dview,['log','foods'],{log:'#dLog',foods:'#dFoods'},'#dSeg',view),slideProg=v=>slideTo(v,pview,['gym','fuel','goals'],{gym:'#pGym',fuel:'#pFuel',goals:'#pGoals'},'#pSeg',progView);
document.addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.scan){const f=[...t.files];t.value='';scanned(t.dataset.scan,f,t.dataset.code)}});
$('#s-diet').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;
if(D.v)slideView(D.v);else if(D.cat){fcat=D.cat;ukMax=20;catalogue()}else if(D.food)amount(anyFood(D.food));else if('more' in D){ukMax+=30;catalogue()}
else if(D.ent){const x=dayOf(dDate).food.find(i=>i.id===D.ent);if(x.snap)amount({...x.snap,id:x.fid||''},x);else quick(x)}
else if('find' in D)foodForm({name:fq.trim()});else if(D.add)scanSheet(D.add);else if('goplan' in D){progView('fuel');go('progress');setTimeout(()=>$('#tgtB').parentElement.scrollIntoView({block:'center',behavior:calm()?'auto':'smooth'}),650)}
else if(b.id==='dPrev'){dDate=shift(dDate,-1);dietLog()}else if(b.id==='dNext'){dDate=shift(dDate,1);dietLog()}
else if(b.id==='dMan')foodForm({});else if(b.id==='dQuick')quick()});
$('#fq').addEventListener('input',e=>{fq=e.target.value;ukMax=20;catalogue()});
$('#wF').addEventListener('submit',e=>{e.preventDefault();const k=num($('#wKg').value);if(!k||k<30||k>250){st('Enter your weight in kg.');return}if(!canSave('weights'))return;const t=today();wts[t]={date:t,kg:r1(k)};put('weights/'+t,wts[t]);$('#wKg').value='';renderNew();st('Weight saved.')});
function quick(x){const f=(k,l,r)=>`<div><label for="q-${k}">${l}</label><input id="q-${k}" type="number" inputmode="decimal" step="any" min="0" ${r?'required':''} value="${esc(x?x[k]:'')}"></div>`;sheet(x?'Edit entry':'Quick add',`<form id="qF" data-ent="${x?esc(x.id):''}"><div class="card"><label for="q-name">Name</label><input id="q-name" value="${esc(x?x.name:'')}" placeholder="Quick add"><div class="g3" style="margin-top:10px">${f('kcal','Calories (kcal)',1)}${f('p','Protein (g)')}${f('c','Carbs (g)')}${f('f','Fat (g)')}</div></div><button class="btn main" type="submit">${x?'Save changes':'Add'}</button>${x?'<button class="btn warn" type="button" data-entdel style="margin-top:12px">Remove from log</button>':''}</form>`)}
$('#fs').addEventListener('input',e=>{if($('#aF'))aUpd();if(FF){if(e.target.id==='ff-makes'){const n=num(e.target.value);if(n&&FF.makes){const k=FF.makes/n;['kcal','p','c','f'].forEach(i=>{const el=$('#ff-'+i),v=num(el.value);if(v!==null)el.value=i==='kcal'?Math.round(v*k):r1(v*k)});FF.makes=n}}ffCheck()}});
$('#fs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;
if('close' in D)closeSheet();else if('typeit' in D)foodForm({code:D.code||''});
else if('fav' in D){const f=anyFood($('#aF').dataset.fid);if(canSave('foods')){saveFood({...f,fav:!f.fav});amount(foods[f.id]);renderNew()}}
else if('fedit' in D)foodForm(anyFood($('#aF').dataset.fid));
else if('entdel' in D){const id=($('#aF')||$('#qF')).dataset.ent,d=dayOf(dDate);if(canSave('days')){saveDay(dDate,{...d,food:d.food.filter(x=>x.id!==id)});closeSheet()}}
else if('fdel' in D){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again to delete';return}if(canSave('foods')){const id=FF.f.id;delete foods[id];put('foods/'+id,null);closeSheet();renderNew();st('Deleted. Days you logged it on are unchanged.')}}});
$('#fs').addEventListener('submit',e=>{e.preventDefault();const id=e.target.id;
if(id==='d1F'){if(canSave('meta')){saveCfg({day1:$('#d1').value||null});closeSheet()}}
else if(id==='gF'){const n=num($('#gL').value);if(n&&canSave('meta')){saveCfg({water:Math.round(n*1000)});closeSheet()}}
else if(id==='cF'){const c=goodCode($('#cN').value);if(!c){st('That isn\'t a valid barcode. Check each digit.');return}byCode(c)}
else if(id==='aF'){const f=aFood(),q=num($('#aQ').value),u=$('#aU').value,en=e.target.dataset.ent;if(!q){st('Enter an amount.');return}if(!canSave('days'))return;const d=dayOf(dDate),{id:fid,name,basis,kcal,p,c,f:ft,serv}=f;
const old=d.food.find(x=>x.id===en),x={id:en||uid(),t:$('#aT').value||hm(),fid:old?old.fid:fid,name,q,u,un:unitOf(f),...calc(f,q,u),snap:{name,basis,kcal,p,c,f:ft,serv:serv||null}};
saveDay(dDate,{...d,food:en?d.food.map(y=>y.id===en?x:y):[...d.food,x]});if(!en&&anyFood(fid)&&ready.foods)saveFood({...anyFood(fid),last:Date.now(),lq:q,lu:u});closeSheet();if(!en)view('log');st(en?'Saved.':'Added '+name+'.')}
else if(id==='qF'){if(!canSave('days'))return;const d=dayOf(dDate),en=e.target.dataset.ent,old=d.food.find(x=>x.id===en),x={id:en||uid(),t:old?old.t:hm(),name:$('#q-name').value.trim()||'Quick add',kcal:Math.round(num($('#q-kcal').value)||0),p:num($('#q-p').value)||0,c:num($('#q-c').value)||0,f:num($('#q-f').value)||0};saveDay(dDate,{...d,food:en?d.food.map(y=>y.id===en?x:y):[...d.food,x]});closeSheet();view('log')}
else if(id==='ffF'){const o=readFF(),v={};for(const k of ['kcal','p','c','f']){v[k]=num(o[k]);if(v[k]===null){$('#ffW').textContent='Fill in calories, protein, carbs and fat. Use 0 if there is none.';$('#ff-'+k).focus();return}}
if(!o.name.trim()){st('Give it a name.');return}if(!canSave('foods'))return;const isNew=!o.id,f={...o,...v,id:o.id||uid(),name:o.name.trim(),brand:(o.brand||'').trim(),serv:num(o.serv)||null,code:goodCode(o.code)||'',makes:num(o.makes)||null,last:o.last||Date.now()};
saveFood(f);renderNew();if(isNew)amount(f);else closeSheet();st('Saved to '+f.cat+'.')}
else if(id==='sF'){if(!canSave('meta'))return;const g=k=>parseFloat($('#s-'+k).value),w=g('kg'),h=g('h'),age=g('age'),sex=g('sex'),act=g('act'),rate=g('rate'),exp=Math.round((10*w+6.25*h-5*age+sex)*act/10)*10;
if(g('goal')!==w&&rate&&(g('goal')>w)!==(rate>0)){st('Your goal and weekly change point in opposite directions.');return}
if(!wts[today()]&&ready.weights&&!wl().length){wts[today()]={date:today(),kg:r1(w)};put('weights/'+today(),wts[today()])}
saveCfg({prot:cfg.prot||0,h,age,sex,act,goal:g('goal'),rate,exp,tgt:targets(exp,w,rate),manual:false,checked:today()});closeSheet();st('Targets set.')}
else if(id==='mF'){if(!canSave('meta'))return;const t={};['kcal','p','c','f'].forEach(k=>t[k]=Math.round(num($('#m-'+k).value)||0));saveCfg({tgt:t,manual:true});closeSheet();st('Targets saved.')}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)renderNew()});
heroOn=true;
{let seen=false;try{seen=!!sessionStorage.getItem('gymlog-open')||Date.now()-(+localStorage.getItem('gymlog-saved')||0)<45000;localStorage.removeItem('gymlog-saved')}catch(e){seen=!!location.hash}if(!seen&&!hotSeen&&!R)openTitle()}
renderNew();openDb().catch(()=>{dbMsg='Your food and water data can\'t be reached right now.';renderNew()});

/* backup */
function bkText(){const d=STORE.backedUp();$('#bkT').textContent='Everything you log is kept only on this phone. '+(d?'Last backup: '+fd(d)+'.':'No backup yet.')+' Save one every few weeks, and before you delete the app.'}
bkText();
$('#bkDown').addEventListener('click',async()=>{const name='gym-log-backup-'+today()+'.json',f=new File([JSON.stringify(STORE.backup(S))],name,{type:'application/json'});
if(/iPhone|iPad|Android/.test(navigator.userAgent)&&navigator.canShare&&navigator.canShare({files:[f]}))try{await navigator.share({files:[f]});STORE.markBackup();bkText();st('Backup saved.');return}catch(e){if(e&&e.name==='AbortError')return}
const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);STORE.markBackup();bkText();st('Backup saved.')});
$('#bkFile').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const n=STORE.restore(JSON.parse(await f.text()),S);st('Restored '+n+' workouts.');setTimeout(()=>location.reload(),900)}catch(x){st(x&&x.message==='not a backup'||x instanceof SyntaxError?"That file isn't a gym log backup.":'Could not restore: this phone\'s storage is full or blocked.')}});
/* works offline, and picks up a new version when there is one */
if('serviceWorker' in navigator){const had=!!navigator.serviceWorker.controller,t0=Date.now();navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&Date.now()-t0<15000&&!TT_BUSY())location.reload()});navigator.serviceWorker.register('sw.js').catch(()=>{})}
function TT_BUSY(){return !$('#fs').hidden||!$('#ed').hidden||!!R}
}
