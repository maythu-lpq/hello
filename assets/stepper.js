/**
 * stepper.js — Reaction Stepper (pages/stepper-ch8.html, -ch9, -ch10): curved-arrow mechanisms one step at a time.
 * Atoms with the same id glide between steps; a bond that was just made is drawn green.
 * "Hide arrows" lets the student draw the arrows on paper first. Data: assets/stepper-data.js
 */
(function () {

const { SRC, ZH } = window.STEPPER, VO = window.STEPPER_VOICE;
const CHAP = +document.querySelector('.stp').dataset.ch;            // each chapter has its own page
const RX = window.STEPPER.RX.filter(r => r.ch === CHAP), CMP = [window.STEPPER.CMP[CHAP - 8]];
const GROUP = { 'electrophilic-addition': 'Electrophilic addition', 'syn-addition': 'Syn addition', 'anti-addition': 'Anti addition', 'oxidative-cleavage': 'Oxidative cleavage', 'polymerization-metathesis': 'Polymers and metathesis' };
const PART = { acetylide: 'Acetylide ions', alkylation: 'Acetylide ions', acetcarbonyl: 'Acetylide ions', dehydrohalogenation: 'Making alkynes', lindlar: 'Reduction to alkenes', dissolving: 'Reduction to alkenes', alkynex2: 'Adding X₂ and HX', alkynehx: 'Adding X₂ and HX', mercuric: 'Adding water', alkynebh: 'Adding water', tautomer: 'Adding water', alkyneox: 'Oxidation', grignard: 'Grignard reagents', gester: 'Grignard reagents', gepoxide: 'Grignard reagents', hydride: 'Hydride reagents' };
const part = r => PART[r.id] || GROUP[SRC[r.id][0]];
const PARTS = [...new Set(RX.map(part))];
const ORDER = PARTS.flatMap(p => RX.filter(r => part(r) === p));   // same order as the list
const $=i=>document.getElementById('stp-'+i),still=matchMedia("(prefers-reduced-motion:reduce)").matches;
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let cur=RX[0],st=0,hide=false,peek=false,snd=false,timer=0,raf=0,done=new Set(store.get("ochem_stepper_done")||[]),AC;

/* ---- molecule drawing ---- */
const split=s=>s.split(";").map(x=>x.trim()).filter(Boolean);
const atoms=f=>{const o={};for(const s of split(f.a)){const [id,x,y,l=".",fl=""]=s.split(" ");const left=l[0]=="<",lab=l=="."?"":l.replace("<","");o[id]={id,x:+x,y:+y,lab,left,fl,op:1};const w=lab.replace(/\d/g,"").length*11.5+(lab.match(/\d/g)||[]).length*8,m=/^[A-Z][a-z]$/.test(lab)||lab.length<2?w:(left?11.5:/^[A-Z][a-z]/.test(lab)?21:11.5);Object.assign(o[id],left?{L:w-m/2,Rr:m/2}:{L:m/2,Rr:w-m/2})}return o};
const bonds=f=>split(f.b).map(s=>{const m=s.match(/^(\w+)([-=#^_~])(\w+)$/);if(!m)throw Error("bond "+s);return{a:m[1],k:m[2],b:m[3]}});
const order={"-":1,"^":1,"_":1,"=":2,"#":3,"~":0};
const arrows=f=>split(f.w).map(s=>{const m=s.match(/^([\w.]+)([>)])([\w.]+)\/(-?\d+)$/);if(!m)throw Error("arrow "+s);return{s:m[1],half:m[2]==")",e:m[3],k:+m[4]}});
const n1=x=>x.toFixed(1);
const trim=(p,ux,uy)=>{if(!p.lab)return 0;const ex=(ux>0?p.Rr:p.L)+4;return Math.min(Math.abs(ux)>.01?ex/Math.abs(ux):99,Math.abs(uy)>.01?13/Math.abs(uy):99)};
function bondSVG(p,q,k,nw,op){let dx=q.x-p.x,dy=q.y-p.y,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,s=trim(p,ux,uy),e=trim(q,-ux,-uy);if(s+e>L-4){s*=.6;e*=.6}
 const x1=p.x+ux*s,y1=p.y+uy*s,x2=q.x-ux*e,y2=q.y-uy*e,nx=-uy,ny=ux,c="bd"+(nw?" nb":"")+(k=="~"?" pt":"");
 const l=d=>`<line class="${c}" x1="${n1(x1+nx*d)}" y1="${n1(y1+ny*d)}" x2="${n1(x2+nx*d)}" y2="${n1(y2+ny*d)}"/>`;
 let o="";if(k=="=")o=l(3.5)+l(-3.5);else if(k=="#")o=l(0)+l(6)+l(-6);else if(k=="^")o=`<path fill="${nw?"#7ff0bd":"#fff"}" d="M${n1(x1)} ${n1(y1)}L${n1(x2+nx*5.5)} ${n1(y2+ny*5.5)}L${n1(x2-nx*5.5)} ${n1(y2-ny*5.5)}z"/>`;
 else if(k=="_")for(let i=1;i<7;i++){const t=i/6,w=5.5*t,x=x1+(x2-x1)*t,y=y1+(y2-y1)*t;o+=`<line class="${c}" style="stroke-width:2" x1="${n1(x+nx*w)}" y1="${n1(y+ny*w)}" x2="${n1(x-nx*w)}" y2="${n1(y-ny*w)}"/>`}
 else o=l(0);return op<1?`<g opacity="${n1(op)}">${o}</g>`:o}
function gap(p,A,B,extra=[]){const g=B.filter(b=>b.a==p.id||b.b==p.id).map(b=>{const q=A[b.a==p.id?b.b:b.a];return Math.atan2(q.y-p.y,q.x-p.x)}).concat(extra).sort((a,b)=>a-b);if(!g.length)return -Math.PI/4;let best=0,at=0;g.forEach((a,i)=>{const n=i+1<g.length?g[i+1]:g[0]+2*Math.PI;if(n-a>best+.05){best=n-a;at=a+(n-a)/2}});return at}
function geo(w,A){const pt=r=>{if(r.includes(".")){const [a,b]=r.split(".");return{x:(A[a].x+A[b].x)/2,y:(A[a].y+A[b].y)/2,bond:1}}return A[r]};
 const s=pt(w.s),e=pt(w.e),dx=e.x-s.x,dy=e.y-s.y,L=Math.hypot(dx,dy)||1,cx=(s.x+e.x)/2-dy/L*w.k*1.35,cy=(s.y+e.y)/2+dx/L*w.k*1.35;
 const off=(p,d)=>{const X=cx-p.x,Y=cy-p.y,l=Math.hypot(X,Y)||1;return[p.x+X/l*d,p.y+Y/l*d,Math.atan2(Y,X)]};
 const S=off(s,s.bond?7:s.fl.match(/[:*]/)?(s.lab?23:16):15),E=off(e,e.bond?3:e.lab?15:9);return{S,E,cx,cy}}
function draw(A,B,f,old,full){let o="";
 if(f.s==1)o+=`<rect x="60" y="184" width="240" height="34" rx="6" fill="#a9a3b5"/><rect x="60" y="184" width="240" height="7" rx="3" fill="#dcd8e4"/><text x="180" y="204" text-anchor="middle" style="fill:#2b0a32;font-size:15px">Metal surface</text>`;
 const W=arrows(f),show=full&&(!hide||peek);
 for(const b of B){const p=A[b.a],q=A[b.b],k=[b.a,b.b].sort().join();o+=bondSVG(p,q,b.k,old&&f.s!=2&&old.$[b.a]&&old.$[b.b]&&b.k!="~"&&(!(k in old)||old[k]<order[b.k])&&order[b.k]>(old[k]||0),Math.min(p.op,q.op))}
 for(const p of Object.values(A)){let g="";
  if(p.lab){g+=`<text x="${n1(p.x-p.L)}" y="${n1(p.y)}">`+p.lab.replace(/(\d+)/g,'<tspan dy="5" font-size="13">$1</tspan><tspan dy="-5">\u200b</tspan>')+"</text>"}
  const src=W.find(w=>w.s==p.id),lone=/[:*]/.test(p.fl);let la=null;
  if(lone){la=src?geo(src,A).S[2]:gap(p,A,B);const d=p.lab?15:11,x=p.x+Math.cos(la)*d,y=p.y+Math.sin(la)*d,nx=-Math.sin(la)*4,ny=Math.cos(la)*4;g+=p.fl.includes("*")?`<circle cx="${n1(x)}" cy="${n1(y)}" r="3" fill="#fff"/>`:`<circle cx="${n1(x+nx)}" cy="${n1(y+ny)}" r="2.4" fill="#fff"/><circle cx="${n1(x-nx)}" cy="${n1(y-ny)}" r="2.4" fill="#fff"/>`}
  const m=p.fl.match(/[+-]+/);if(m){let x,y;if(p.lab){const c=[[p.x+p.Rr+9,p.y-11],[p.x-p.L-9,p.y-11],[p.x+p.Rr+9,p.y+12],[p.x-p.L-9,p.y+12]];if(p.fl.includes("l"))c.reverse().splice(0,0,c[2]);
    const dirs=B.filter(b=>b.a==p.id||b.b==p.id).map(b=>{const q=A[b.a==p.id?b.b:b.a];return Math.atan2(q.y-p.y,q.x-p.x)}).concat(W.filter(w=>w.s==p.id||w.e==p.id).map(w=>{const z=geo(w,A);return Math.atan2(z.cy-p.y,z.cx-p.x)}),la==null?[]:[la]);
    const bad=z=>{const t=Math.atan2(z[1]-p.y,z[0]-p.x);return dirs.reduce((s,q)=>{const e=Math.abs(Math.atan2(Math.sin(t-q),Math.cos(t-q)));return s+(e<.55?1-e:0)},0)};
    let k=c[0];for(const z of c)if(bad(z)<bad(k)-.05)k=z;[x,y]=k}else{const ex=W.filter(w=>w.e==p.id||w.s==p.id).map(w=>{const z=geo(w,A);return Math.atan2(z.cy-p.y,z.cx-p.x)});if(la!=null)ex.push(la);const a=gap(p,A,B,ex);x=p.x+Math.cos(a)*18;y=p.y+Math.sin(a)*18}
   const c=m[0][0]=="+"?"#ff9ec4":"#9fd0ff";g+=`<circle cx="${n1(x)}" cy="${n1(y)}" r="7.5" fill="${c}"/><path stroke="#2b0a32" stroke-width="2" d="M${n1(x-4)} ${n1(y)}h8${m[0][0]=="+"?`m-4 -4v8`:""}"/>`;if(m[0].length>1)g+=`<circle cx="${n1(x+16)}" cy="${n1(y)}" r="7.5" fill="${c}"/><path stroke="#2b0a32" stroke-width="2" d="M${n1(x+12)} ${n1(y)}h8m-4 -4v8"/>`}
  o+=p.op<1?`<g opacity="${n1(p.op)}">${g}</g>`:g}
 if(full&&f.n.includes("|"))for(const s of f.n.split("|")){const m=s.match(/^(\d+) (\d+) (.+)$/);o+=`<text class="n" x="${m[1]}" y="${m[2]}">${m[3]}</text>`}
 if(show)W.forEach((w,i)=>{const{S,E,cx,cy}=geo(w,A),l=Math.hypot(E[0]-cx,E[1]-cy)||1,ux=(E[0]-cx)/l,uy=(E[1]-cy)/l,bx=E[0]-ux*10,by=E[1]-uy*10,side=w.k>0?-1:1;
  const h=w.half?`${n1(E[0])},${n1(E[1])} ${n1(bx-uy*6.5*side)},${n1(by+ux*6.5*side)} ${n1(bx)},${n1(by)}`:`${n1(E[0])},${n1(E[1])} ${n1(bx-uy*5.5)},${n1(by+ux*5.5)} ${n1(bx+uy*5.5)},${n1(by-ux*5.5)}`;
  o+=`<g class="aw" style="--d:${(i*.35).toFixed(2)}s"><path class="ar" pathLength="1" d="M${n1(S[0])} ${n1(S[1])}Q${n1(cx)} ${n1(cy)} ${n1(bx+ux*3)} ${n1(by+uy*3)}"/><polygon class="ah" points="${h}"/></g>`});
 $("svg").innerHTML=o;marks()}
const ordMap=f=>{const o=Object.fromEntries(bonds(f).map(b=>[[b.a,b.b].sort().join(),order[b.k]]));o.$=atoms(f);return o};
function box(r){let x0=999,x1=0,y0=999,y1=0;const add=(x,y,l=0,q=0)=>{x0=Math.min(x0,x-l);x1=Math.max(x1,x+q);y0=Math.min(y0,y);y1=Math.max(y1,y)};
 for(const f of r.steps){const A=atoms(f);for(const p of Object.values(A))add(p.x,p.y,(p.L||0)+6,(p.Rr||0)+(/[+-]/.test(p.fl)?18:4)+(p.fl.includes("++")?16:0));for(const w of arrows(f)){const{S,E,cx,cy}=geo(w,A);add((S[0]+2*cx+E[0])/4,(S[1]+2*cy+E[1])/4)}if(f.s==1){add(60,218);add(300,218)}if(f.n.includes("|"))for(const s of f.n.split("|")){const m=s.match(/^(\d+) (\d+) (.+)$/);add(+m[1],+m[2],m[3].length*4,m[3].length*4)}}
 let w=x1-x0+28,H=y1-y0+44;const W2=Math.max(w,290),H2=Math.max(H,170);return[x0-14-(W2-w)/2,y0-22-(H2-H)/2,W2,H2].map(v=>v.toFixed(0)).join(" ")}
function scene(from){cancelAnimationFrame(raf);const f=cur.steps[st],A=atoms(f),B=bonds(f),prev=st?ordMap(cur.steps[st-1]):null;
 if(from==null||still){draw(A,B,f,prev,true);return}
 const O=atoms(cur.steps[from]),t0=performance.now();
 const tick=t=>{const u=Math.min(1,Math.max(0,(t-t0)/600)),e=u*u*(3-2*u);if(u>=1){draw(A,B,f,prev,true);return}
  const M={};for(const k in A){const a=A[k],o=O[k];M[k]=o?{...a,x:o.x+(a.x-o.x)*e,y:o.y+(a.y-o.y)*e}:{...a,op:e}}draw(M,B,f,prev,false);raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick)}

/* ---- language + voice ---- */
const isZh=()=>document.documentElement.dataset.lang==='zh';
const txt=(r,i,zh)=>{const f=r.steps[i],z=ZH[r.id][i+1];return zh?{t:z[0],d:z[1]}:{t:f.t,d:f.d}};
const capOf=(r,i)=>{const n=r.steps[i].n;if(!n||n.includes("|"))return"";return isZh()&&ZH[r.id][i+1][2]||n.replace(/^\d+ \d+ /,"")};
let voice='off',shown=new Set(),now=-1;
const marks=()=>{$("svg").classList.toggle('vo',voice!=='off');$("svg").querySelectorAll('.aw').forEach((g,i)=>{g.classList.toggle('show',shown.has(i));g.classList.toggle('now',i===now)})};
function speak(){VO.stop();shown=new Set();now=-1;$("say").textContent='';marks();if(voice==='off')return;
 const f=cur.steps[st],A=atoms(f),B=bonds(f),W=arrows(f),hid=hide&&!peek&&f.w;
 const list=(voice==='both'?['en','zh']:[voice]).flatMap(l=>{const x=txt(cur,st,l==='zh');return VO.lines(x.t,x.d,A,B,W,l,hid)});
 VO.say(list,l=>{now=-1;if(l.arrow!=null){shown.add(l.arrow);now=l.arrow}$("say").textContent=l.text;marks()},()=>{now=-1;W.forEach((_,i)=>shown.add(i));marks();$("say").textContent='';
  if(timer){if(st<cur.steps.length-1)go(st+1);else{timer=0;ui()}}})}
function setVoice(v){const was=timer;stop();voice=v;["off","en","zh","both"].forEach(k=>$("v-"+k).setAttribute('aria-pressed',k===v));
 const miss=v!=='off'&&(v==='both'?['en','zh']:[v]).filter(l=>!VO.voiceFor(l));
 $("vmsg").textContent=!VO.ok?'This browser cannot speak. Try Chrome or Safari.':miss&&miss.length&&speechSynthesis.getVoices().length?(miss.includes('zh')?'No Chinese voice on this device. Add one in your phone settings: Text-to-speech.':'No English voice on this device.'):'';
 if(!VO.ok)voice='off';scene(null);ui();speak()}

/* ---- viewer ---- */
const beep=(a,b)=>{if(!snd)return;try{AC=AC||new(window.AudioContext||webkitAudioContext)();AC.resume();const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+.18);g.gain.setValueAtTime(.08,t);g.gain.exponentialRampToValueAtTime(.0001,t+.25);o.connect(g).connect(AC.destination);o.start();o.stop(t+.26)}catch(e){}};
function ui(){const f=cur.steps[st],n=cur.steps.length;const zh=isZh(),x=txt(cur,st,zh);$("cap").textContent=capOf(cur,st);$("tipt").textContent=zh?ZH[cur.id][0]:cur.tip;$("stt").textContent=zh?`第 ${st+1} 步，共 ${n} 步：${x.t}`:`Step ${st+1} of ${n}: ${f.t}`;
 const cover=hide&&!peek&&f.w;$("std").textContent=cover?(zh?"電子要往哪裡移動？先在紙上畫箭頭，再按「顯示箭頭」。":"Where do the electrons go? Draw the arrows on paper first, then press Show arrows."):x.d;
 $("dots").innerHTML=cur.steps.map((_,i)=>`<i class="${i<=st?"on":""}"></i>`).join("");$("prev").disabled=st==0;
 $("next").textContent=cover?"Show arrows":st<n-1?"Next step":"Next reaction";$("play").textContent=timer?"Pause":"Play all";$("hide").setAttribute("aria-pressed",hide)}
function go(i){const o=st;st=i;peek=false;scene(Math.abs(o-i)==1?o:null);ui();beep(420,640);speak()}
function stop(){if(timer>0)clearInterval(timer);timer=0;VO.stop()}
function learn(){const d=done.has(cur.id);$("learn").textContent=d?"Learned. Undo":"Mark as learned"}
function open(id,hash=true){const r=RX.find(x=>x.id==id);if(!r)return;stop();cur=r;st=0;peek=false;$("name").textContent=r.name;$("rgt").textContent=r.rgt;$("svg").setAttribute("viewBox",box(r));const [pg,sec]=SRC[r.id];$("src").innerHTML=`📖 Source: <a href="${pg}.html">wiki/${pg}.md</a> (Section ${sec})`;$("tags").innerHTML=r.tags.map(t=>`<span>${t}</span>`).join("");scene(null);ui();learn();list();speak();$("pick").value=id;if(hash)try{history.replaceState(null,"","#"+id)}catch(e){}}
const flat=s=>s.toLowerCase().replace(/[₀-₉]/g,c=>c.charCodeAt(0)-8320).replace(/[⁺⁻]/g,"");
function list(){const q=flat($("q").value.trim()),hit=RX.filter(r=>flat(r.name+" "+r.rgt+" "+r.tags.join(" ")).includes(q));
 $("list").innerHTML=hit.length?PARTS.map(c=>{const x=hit.filter(r=>part(r)==c);return x.length?`<h3>${c}</h3>`+x.map(r=>`<button data-id="${r.id}" aria-current="${r==cur}">${r.name}${done.has(r.id)?"<i>Learned</i>":""}</button>`).join(""):""}).join(""):"<p>No reaction matches. Try a reagent such as HBr.</p>"}
$("pick").innerHTML=PARTS.map(c=>`<optgroup label="${c}">${RX.filter(r=>part(r)==c).map(r=>`<option value="${r.id}">${r.name}</option>`).join("")}</optgroup>`).join("");
$("pick").onchange=e=>open(e.target.value);$("q").oninput=list;$("list").onclick=e=>{const b=e.target.closest("button");if(b)open(b.dataset.id)};
const next=()=>{if(hide&&!peek&&cur.steps[st].w){peek=true;scene(null);ui();speak();return}if(st<cur.steps.length-1)go(st+1);else open(ORDER[(ORDER.indexOf(cur)+1)%ORDER.length].id)};
$("next").onclick=()=>{stop();next()};$("prev").onclick=()=>{stop();if(st)go(st-1)};
$("play").onclick=()=>{if(timer){stop();shown=new Set(arrows(cur.steps[st]).keys());marks();ui();return}stop();hide=false;if(voice!=="off"){timer=-1;if(st==cur.steps.length-1)go(0);else{scene(null);speak()}ui();return}if(st==cur.steps.length-1)go(0);else scene(null);timer=setInterval(()=>{if(st<cur.steps.length-1)go(st+1);if(st==cur.steps.length-1)stop();ui()},5000);ui()};
$("hide").onclick=()=>{stop();hide=!hide;peek=false;scene(null);ui();speak()};
["off","en","zh","both"].forEach(k=>$("v-"+k).onclick=()=>setVoice(k));$("again").onclick=()=>{if(voice==="off")setVoice(isZh()?"zh":"en");else{stop();ui();speak()}};
new MutationObserver(()=>ui()).observe(document.documentElement,{attributes:true,attributeFilter:["data-lang"]});addEventListener("pagehide",()=>VO.stop());
$("snd").onclick=()=>{snd=!snd;$("snd").setAttribute("aria-pressed",snd);beep(500,800)};
$("learn").onclick=()=>{done.has(cur.id)?done.delete(cur.id):done.add(cur.id);store.set("ochem_stepper_done",[...done]);learn();list()};
addEventListener("keydown",e=>{if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;if(e.key=="ArrowRight"){stop();next()}if(e.key=="ArrowLeft"&&st){stop();go(st-1)}});

/* ---- compare ---- */
$("cmp").innerHTML=CMP.map(([t,h,r])=>`<h3>${t}</h3><table class="stp-table"><thead><tr>${h.map(x=>`<th>${x}</th>`).join("")}</tr></thead><tbody>${r.map(x=>`<tr>${x.map((c,i)=>`<td data-l="${h[i]}">${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`).join("");
const route=()=>{const h=location.hash.slice(1);if(RX.some(r=>r.id==h))open(h,false)};
open(RX[0].id,false);route();addEventListener("hashchange",route);
})();
