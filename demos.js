/* =====================================================================
   INTERACTIVE MODELS — one function per model, registered by id.

   content.js lists them for each project, e.g.
       demos: [{ id: "maglev-wake", title: "...", caption: "..." }]
   and the project page calls  SITE_DEMOS[id](host, K):
       host  an empty <div> to build the model into
       K     helpers tied to the page:
               K.loop(el, step)  run step(dt) every frame while el is on screen
                                 (returns {play(), pause(), playing})
               K.redraw(fn)      run fn again after a resize or theme change
               K.clean(fn)       run fn when the visitor leaves the page
               K.reduce          true when the visitor asked for less motion

   Every model is a simplified re-implementation written for this site.
   The comment above each one says which part of the report it follows.
   ===================================================================== */
(function(){
const D = window.SITE_DEMOS = window.SITE_DEMOS || {};
const root = document.documentElement;
const css = n => getComputedStyle(root).getPropertyValue(n).trim();
const MONO = '"IBM Plex Mono", ui-monospace, monospace', SANS = '"IBM Plex Sans", system-ui, sans-serif';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t;
const ease = u => u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
const TAU = 2 * Math.PI;

/* ---------- canvas helpers ---------- */
function fit(cv){const r=cv.getBoundingClientRect(),d=Math.min(2,window.devicePixelRatio||1),W=Math.max(1,Math.round(r.width*d)),H=Math.max(1,Math.round(r.height*d));
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,r.width,r.height);return{c,w:r.width,h:r.height}}
function txt(c,s,x,y,o){o=o||{};c.font=(o.weight?o.weight+' ':'')+(o.size||11)+'px '+(o.sans?SANS:MONO);c.fillStyle=o.color||css('--muted');
  c.textAlign=o.align||'left';c.textBaseline=o.base||'alphabetic';c.fillText(s,x,y)}
function line(c,pts,col,lw,dash){c.save();c.strokeStyle=col;c.lineWidth=lw||2;c.lineJoin='round';c.lineCap='round';if(dash)c.setLineDash(dash);c.beginPath();
  let pen=false;for(const p of pts){if(!p||!isFinite(p[1])){pen=false;continue}pen?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]);pen=true}c.stroke();c.restore()}
function dot(c,x,y,r,fill,stroke,lw){c.beginPath();c.arc(x,y,r,0,TAU);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=lw||1.5;c.strokeStyle=stroke;c.stroke()}}
function arrow(c,x0,y0,x1,y1,col,lw,head){lw=lw||2;head=head||8;const a=Math.atan2(y1-y0,x1-x0),L=Math.hypot(x1-x0,y1-y0);if(L<3)return;
  c.save();c.strokeStyle=c.fillStyle=col;c.lineWidth=lw;c.lineCap='round';c.beginPath();c.moveTo(x0,y0);c.lineTo(x1-Math.cos(a)*head*.7,y1-Math.sin(a)*head*.7);c.stroke();
  c.beginPath();c.moveTo(x1,y1);c.lineTo(x1-head*Math.cos(a-.42),y1-head*Math.sin(a-.42));c.lineTo(x1-head*Math.cos(a+.42),y1-head*Math.sin(a+.42));c.closePath();c.fill();c.restore()}
/* Axes with light grid. o: {x:[a,b], y:[a,b], xt:[ticks], yt:[ticks], xf, yf, xl, yl, pad:[l,r,t,b]} */
function plot(c,w,h,o){const p=o.pad||[44,12,20,34],pl=p[0],pr=p[1],pt=p[2],pb=p[3];
  const X=v=>pl+(v-o.x[0])/(o.x[1]-o.x[0])*(w-pl-pr),Y=v=>pt+(o.y[1]-v)/(o.y[1]-o.y[0])*(h-pt-pb);
  c.save();c.lineWidth=1;c.strokeStyle=css('--line');
  (o.yt||[]).forEach(t=>{const y=Math.round(Y(t))+.5;c.beginPath();c.moveTo(pl,y);c.lineTo(w-pr,y);c.stroke();txt(c,o.yf?o.yf(t):String(t),pl-6,y+4,{align:'right'})});
  (o.xt||[]).forEach(t=>{const x=Math.round(X(t))+.5;c.beginPath();c.moveTo(x,pt);c.lineTo(x,h-pb);c.stroke();txt(c,o.xf?o.xf(t):String(t),x,h-pb+14,{align:'center'})});
  c.restore();
  if(o.yl)txt(c,o.yl,pl,pt-7);
  if(o.xl)txt(c,o.xl,(pl+w-pr)/2,h-3,{align:'center'});
  const clip=f=>{c.save();c.beginPath();c.rect(pl,pt-1,w-pl-pr,h-pt-pb+2);c.clip();f();c.restore()};
  return{X,Y,pl,pr,pt,pb,clip,x0:pl,x1:w-pr,y0:h-pb,y1:pt}}
const ticks=(a,b,n)=>{const span=b-a,raw=span/n,mag=Math.pow(10,Math.floor(Math.log10(raw))),st=[1,2,2.5,5,10].map(m=>m*mag).find(s=>span/s<=n)||raw;
  const out=[];for(let v=Math.ceil(a/st-1e-9)*st;v<=b+1e-9;v+=st)out.push(+v.toFixed(10));return out};

/* ---------- control helpers (HTML strings + a small binder) ---------- */
const slider=(k,label,min,max,step,val)=>`<label class="ctl"><span class="ctl-l"><span>${label}</span><output data-o="${k}"></output></span><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${val}"></label>`;
const seg=(k,label,opts,val)=>`<div class="ctl"><span class="ctl-l"><span>${label}</span></span><div class="seg" role="group" aria-label="${label}" data-seg="${k}">${opts.map(([v,l])=>`<button type="button" data-v="${v}" aria-pressed="${String(v)===String(val)}">${l}</button>`).join('')}</div></div>`;
const readout=items=>`<div class="readout">${items.map(([k,l])=>`<div><b data-r="${k}">–</b><span>${l}</span></div>`).join('')}</div>`;
function bind(host){
  const $=s=>host.querySelector(s);
  return{$,
    el:k=>$(`[data-k="${k}"]`),
    val:k=>+$(`[data-k="${k}"]`).value,
    setVal:(k,v)=>{$(`[data-k="${k}"]`).value=v},
    out:(k,t)=>{const o=$(`[data-o="${k}"]`);if(o)o.textContent=t},
    set:(k,t)=>{const o=$(`[data-r="${k}"]`);if(o)o.textContent=t},
    on:(k,f,ev)=>$(`[data-k="${k}"]`).addEventListener(ev||'input',f),
    seg:(k,f)=>{const g=$(`[data-seg="${k}"]`);g.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
      g.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));f(b.dataset.v)})},
    segSet:(k,v)=>host.querySelectorAll(`[data-seg="${k}"] button`).forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.v===String(v))))}}
/* Press-and-hold buttons: hold(btn, on, off) */
function hold(btn,start,stop){let down=false;
  const s=e=>{if(down)return;down=true;start();if(e&&e.pointerId!==undefined)try{btn.setPointerCapture(e.pointerId)}catch(_){}},x=()=>{if(!down)return;down=false;stop()};
  btn.addEventListener('pointerdown',e=>{e.preventDefault();s(e)});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>btn.addEventListener(ev,x));
  btn.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();s()}});
  btn.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')x()});btn.addEventListener('blur',x);
  btn.addEventListener('contextmenu',e=>e.preventDefault())}
const fmt=(x,d)=>(Math.abs(x)<1e-12?0:x).toFixed(d);
const sgn=(x,d)=>(x>=0?'+':'−')+Math.abs(x).toFixed(d);

/* Real symmetric eigen-decomposition (Jacobi). Returns {vals, vecs} with vecs[i][k] = component i of eigenvector k. */
function jacobi(A){const n=A.length,a=A.map(r=>r.slice()),v=a.map((_,i)=>a.map((_,j)=>i===j?1:0));
  for(let sweep=0;sweep<60;sweep++){let off=0;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)off+=a[i][j]*a[i][j];if(off<1e-22)break;
    for(let p=0;p<n;p++)for(let q=p+1;q<n;q++){if(Math.abs(a[p][q])<1e-300)continue;
      const th=(a[q][q]-a[p][p])/(2*a[p][q]),t=Math.sign(th||1)/(Math.abs(th)+Math.sqrt(th*th+1)),cs=1/Math.sqrt(t*t+1),sn=t*cs;
      for(let k=0;k<n;k++){const akp=a[k][p],akq=a[k][q];a[k][p]=cs*akp-sn*akq;a[k][q]=sn*akp+cs*akq}
      for(let k=0;k<n;k++){const apk=a[p][k],aqk=a[q][k];a[p][k]=cs*apk-sn*aqk;a[q][k]=sn*apk+cs*aqk}
      for(let k=0;k<n;k++){const vkp=v[k][p],vkq=v[k][q];v[k][p]=cs*vkp-sn*vkq;v[k][q]=sn*vkp+cs*vkq}}}
  return{vals:a.map((r,i)=>r[i]),vecs:v}}
/* psi(t) = exp(-iHt) psi0 for real symmetric H; psi0 as [re[], im[]] */
function evolve(E,psi0,t){const n=E.vals.length,re=new Array(n).fill(0),im=new Array(n).fill(0);
  for(let k=0;k<n;k++){let cr=0,ci=0;for(let i=0;i<n;i++){cr+=E.vecs[i][k]*psi0[0][i];ci+=E.vecs[i][k]*psi0[1][i]}
    const ph=-E.vals[k]*t,c=Math.cos(ph),s=Math.sin(ph),ar=cr*c-ci*s,ai=cr*s+ci*c;
    for(let i=0;i<n;i++){re[i]+=E.vecs[i][k]*ar;im[i]+=E.vecs[i][k]*ai}}
  return[re,im]}
/* ---------------------------------------------------------------------
   GAP-CROSSING VEHICLE · side view drawn to the report's main dimensions
   (Figure 20) and checked with its numbers.
   From the report: wheel spacing L = 230 to 446 mm, legs that plant
   l0 = 84 mm inside the wheels (so the widest gap is L - l0 = 362 mm),
   rope rods l4 = 120 mm outside the wheels, a rope 23 mm longer than the
   distance D between the rods (D = 683, R = 706 mm measured), a 2.8 kg
   vehicle and a 1.7 kg load, drums 28 mm across.
   This model's own estimates: each frame is 1.4 kg with its center of
   mass 20 mm outside its wheel and 150 mm up; a planted leg tilts the
   vehicle about 6 degrees about that frame's wheel, which moves the center
   of mass back over the supports. The frames extend in a straight line:
   the bending of the slide is not modelled.
   Coordinates: mm, the near table ends at x = 0 and the far one starts
   at x = 350, y up from the tabletops. Each frame is drawn in its own
   coordinates: x inward from its wheel center, y up.
   --------------------------------------------------------------------- */
D['gap-cross']=function(host,K){
  host.innerHTML=`<div class="demo">
    <div class="demo-top"><span class="label live">Live model</span><span class="note" data-k="phase">Side view · report dimensions</span></div>
    <canvas data-k="cv" class="cv-wide cv-gap" role="img" aria-label="Side view of the gap-crossing vehicle between two tables 350 mm apart"></canvas>
    <div class="status" data-k="status" role="status"></div>
    <div class="btnrow"><button class="btn primary" type="button" data-k="play">Play the plan</button><button class="btn" type="button" data-k="reset">Reset</button><button class="btn" type="button" data-k="dims" aria-pressed="false">Dimensions</button><span class="note">Or hold the buttons below to drive it yourself.</span></div>
    <div class="controls">
      <div class="ctl"><span class="ctl-l"><span>Drive</span></span><div class="btnrow"><button class="btn" type="button" data-hold="x" data-dir="-1" aria-label="Drive back">◀ Back</button><button class="btn" type="button" data-hold="x" data-dir="1" aria-label="Drive forward">Forward ▶</button></div></div>
      <div class="ctl"><span class="ctl-l"><span>Linear actuator</span></span><div class="btnrow"><button class="btn" type="button" data-hold="S" data-dir="-1">Retract</button><button class="btn" type="button" data-hold="S" data-dir="1">Extend</button></div></div>
      <div class="ctl"><span class="ctl-l"><span>Load on the rope</span></span><div class="btnrow"><button class="btn" type="button" data-hold="q" data-dir="-1">◀ Rear</button><button class="btn" type="button" data-hold="q" data-dir="1">Front ▶</button></div></div>
      <div class="ctl"><span class="ctl-l"><span>Servo legs</span></span><div class="btnrow"><button class="btn" type="button" data-leg="0" aria-pressed="false">Rear leg</button><button class="btn" type="button" data-leg="1" aria-pressed="false">Front leg</button></div></div>
    </div>
    ${readout([['margin','Stability margin'],['L','Wheel spacing L'],['tilt','Tilt'],['T','Rope tension'],['th','Rope angle θ'],['tq','Worm-gear torque']])}
  </div>`;
  const U=bind(host),cv=U.el('cv'),stEl=U.el('status'),phEl=U.el('phase'),playB=U.el('play'),dimB=U.el('dims');
  const GAP=350,SMIN=230,SMAX=446,ROD=120,SLACK=23,RMIN=25,MF=1.4,ML=1.7,MT=2*MF+ML,G=9.81,XMIN=-300,XMAX=440;
  const DEG=Math.PI/180,LEG={px:87.7,py:37,len:40.78,r:5,up:-60*DEG,down:-6*DEG}; // folds back under the plate; stops just before the deepest point, so the tilt only grows as it lowers
  const RATE={x:120,S:100,q:.4},LEGRATE=1.5;
  const onT=x=>x<=0||x>=GAP;
  const NAME=['rear','front'];
  // leg linkage: bearing center (bx, by) and how far its bottom reaches below the wheel's contact line
  function leg(u){const a=lerp(LEG.up,LEG.down,u),bx=LEG.px+LEG.len*Math.sin(a),by=LEG.py-LEG.len*Math.cos(a);return{a,bx,by,depth:LEG.r-by}}
  /* Statics. A planted leg tilts the vehicle about its own frame's wheel and lets the other frame hang;
     if the center of mass is beyond the leg and the other wheel is on a table, the vehicle tips up
     about that wheel instead and stands on it and the leg. */
  function solve(st){st=st||s;const S=st.S,xr=st.xr,L0=leg(st.u[0]),L1=leg(st.u[1]),rw=xr,fw=xr+S,rOn=onT(rw),fOn=onT(fw);
    const pr=L0.depth>0&&rOn&&onT(rw+L0.bx),pf=L1.depth>0&&fOn&&onT(fw-L1.bx),x={S,xr,q:st.q,L0,L1,rOn,fOn,pr,pf};
    if(pr&&pf)return pose(x,0,0,'both');
    if(!pr&&!pf)return pose(x,rOn?0:fOn?1:0,0,'hang');
    const i=pr?0:1,Lg=i?L1:L0,own=pose(x,i,Math.atan2(Lg.depth,Lg.bx),'hang');
    if(own.ok||!(i?rOn:fOn))return own;
    const other=pose(x,1-i,Math.atan2(Lg.depth,S-Lg.bx),'rigid');
    return other.ok?other:own}
  /* One pose: rotation al about the base frame's wheel. 'hang': the other frame is held out straight and
     its wheel counts as a support if it rests on a table; 'rigid': the other frame stands on its leg;
     'both': both legs are down. */
  function pose(x,base,al,mode){const {S,xr,q,L0,L1,rOn,fOn,pr,pf}=x,rw=xr,fw=xr+S,both=pr&&pf;
    const oth=1-base,othOn=oth?fOn:rOn,lift=S*Math.sin(al);
    const othSup=mode==='both'?othOn:mode==='hang'&&othOn&&lift<=.5;
    const be=base?-al:al,cs=Math.cos(be),sn=Math.sin(be),Pv=[base?S:0,0],Pw=[base?fw:rw,0];
    const fr=(i,x,y)=>[i?S-x:x,y];
    const W=p=>{const dx=p[0]-Pv[0],dy=p[1]-Pv[1];return[Pw[0]+cs*dx-sn*dy,Pw[1]+sn*dx+cs*dy]};
    // rope between the rods: |P - r1| = rr, |P - r2| = R - rr, the lower point
    const r1=fr(0,-ROD,191),r2=fr(1,-ROD,191),Dd=Math.hypot(r2[0]-r1[0],r2[1]-r1[1]),R=S+2*ROD+SLACK,rr=lerp(RMIN,R-RMIN,q);
    const ex=(r2[0]-r1[0])/Dd,ey=(r2[1]-r1[1])/Dd,a=(rr*rr-(R-rr)*(R-rr)+Dd*Dd)/(2*Dd),hh=Math.sqrt(Math.max(0,rr*rr-a*a));
    const P=[r1[0]+a*ex+hh*ey,r1[1]+a*ey-hh*ex];
    const u1=[(r1[0]-P[0])/rr,(r1[1]-P[1])/rr],u2=[(r2[0]-P[0])/(R-rr),(r2[1]-P[1])/(R-rr)];
    const bx=ML*G*sn,by=ML*G*cs,det=u1[0]*u2[1]-u2[0]*u1[1];
    const T1=(bx*u2[1]-u2[0]*by)/det,T2=(u1[0]*by-bx*u1[1])/det,th=Math.acos(clamp(u1[0]*u2[0]+u1[1]*u2[1],-1,1))/DEG;
    // center of mass in the world
    const Pl=W(P),cV=[(MF*(-20)+MF*(S+20)+ML*P[0])/MT,(2*MF*150+ML*P[1])/MT],cW=W(cV),cx=cW[0],cy=cW[1]-ML*37/MT;
    const T=[Pw[0]-(cs*Pv[0]-sn*Pv[1]),Pw[1]-(sn*Pv[0]+cs*Pv[1])];   // world = T + rotation(be) * vehicle
    const sup=[];
    if(base?fOn:rOn)sup.push([Pw[0],NAME[base]+' wheel']);
    if(pr)sup.push([W(fr(0,L0.bx,-L0.depth))[0],'rear leg']);
    if(pf)sup.push([W(fr(1,L1.bx,-L1.depth))[0],'front leg']);
    if(othSup)sup.push([W(fr(oth,0,0))[0],NAME[oth]+' wheel']);
    let ok=false,m=-1,piv=null,dir=0,edge='';
    if(sup.length){const xs=sup.map(p=>p[0]),lo=Math.min(...xs),hi=Math.max(...xs);
      if(sup.length>1&&cx>=lo-.3&&cx<=hi+.3){ok=true;m=Math.min(cx-lo,hi-cx)}
      else if(cx>=(lo+hi)/2){piv=hi;dir=1;m=hi-cx;edge=sup.find(p=>p[0]===hi)[1]}
      else{piv=lo;dir=-1;m=cx-lo;edge=sup.find(p=>p[0]===lo)[1]}}
    return{S,xr,base,oth,al,be,T,cV,fr,W,L:[L0,L1],pr,pf,both,sup,cx,cy,ok,m,piv,dir,edge,P,Pl,r1,r2,R,Dd,T1,T2,th}}
  const wheelAt=(k,i)=>k.W(k.fr(i,0,0));
  const PLAN=[
    ['Phase 1 · drive up to the gap',{x:-245}],
    ['Phase 1 · winch the load back onto the rear frame',{q:0}],
    ['Phase 1 · lower the rear leg: three-point support, nose up about 6°',{l0:1}],
    ['Phase 1 · creep to the edge on the rear wheels and the leg',{x:-87.5}],
    ['Phase 1 · extend to L = 446 mm: the front wheel reaches over the far table',{S:SMAX}],
    ['Phase 2 · raise the rear leg: the front wheel comes down on the far table',{l0:0}],
    ['Phase 2 · winch the load across: the rope peaks near 33 N mid-way',{q:1}],
    ['Phase 2 · drive until the front leg is over the far table',{x:-6}],
    ['Phase 3 · lower the front leg: tail up about 6°',{l1:1}],
    ['Phase 3 · retract: the rear frame swings across',{S:SMIN}],
    ['Phase 3 · drive until the rear wheel is over the far table',{x:365}],
    ['Phase 4 · raise the front leg: the rear wheel lands',{l1:0}],
    ['Phase 4 · center the load and drive on',{q:.5,x:420}]];
  let s,held=null,msg='',dims=false;
  const camT=()=>{const w=cv.getBoundingClientRect().width,Wv=w<560?840:1260;return clamp(s.xr+s.S/2,-440+Wv/2,820-Wv/2)};
  function init(){s={xr:-280,S:SMIN,q:.5,u:[0,0],uT:[0,0],tip:null,step:-1,paused:false,wait:0,cam:0,view:null,settle:null};s.cam=camT();held=null;msg='';syncLegs();playB.textContent='Play the plan'}
  function syncLegs(){host.querySelectorAll('[data-leg]').forEach(b=>b.setAttribute('aria-pressed',String(!!s.uT[+b.dataset.leg])))}
  // a move is refused if it would push a wheel that hangs below the tabletop through the side of a table
  function tryMove(f){const k0=solve(),n=Object.assign({},s,{u:s.u.slice()});f(n);const k1=solve(n);
    for(const i of [0,1]){const a=wheelAt(k0,i),b=wheelAt(k1,i);
      if(b[1]<-.5&&((a[0]<GAP&&b[0]>=GAP)||(a[0]>0&&b[0]<=0))){msg=`Blocked: the ${NAME[i]} wheel hangs below the tabletop and hits the side of the ${b[0]>=GAP?'far':'near'} table.`;return false}}
    s.xr=n.xr;s.S=n.S;s.q=n.q;return true}
  function moveX(d){const k=solve();if(!(k.base?onT(k.xr+k.S):onT(k.xr))){msg='No wheel is on a table, so it cannot drive.';return false}
    return tryMove(n=>{n.xr=clamp(n.xr+d,XMIN,XMAX)})}
  function moveS(d){const k=solve();if(k.both){msg='Both legs are down, so neither frame can slide.';return false}
    const ns=clamp(s.S+d,SMIN,SMAX),dd=ns-s.S;if(!dd)return true;
    const rear=dd>0?k.pf:!k.pr;           // extending moves the front frame unless its leg is planted; retracting moves the rear frame unless its leg is planted
    return tryMove(n=>{n.S=ns;if(rear)n.xr-=dd})}
  function moveQ(d){s.q=clamp(s.q+d,0,1);return true}
  const MOVE={x:moveX,S:moveS,q:moveQ},KEY={x:'xr',S:'S',q:'q'};
  const towards=(cur,tgt,r)=>Math.abs(tgt-cur)<=r?tgt-cur:Math.sign(tgt-cur)*r;
  function stopPlan(){s.step=-1;s.paused=false;playB.textContent='Play the plan'}
  function step(dt){
    if(s.tip){const t=s.tip;t.w+=6*dt;t.a=Math.min(1.15,t.a+t.w*dt);draw(t.k);if(t.a>=1.15){t.done=true;status(t.k);return false}return}
    for(let i=0;i<2;i++)s.u[i]+=towards(s.u[i],s.uT[i],LEGRATE*dt);
    if(held){msg='';MOVE[held.k](held.dir*RATE[held.k]*dt)}
    if(s.step>=0&&!s.paused){const g=PLAN[s.step][1];let busy=false;
      for(const k of ['x','S','q'])if(g[k]!==undefined&&Math.abs(s[KEY[k]]-g[k])>1e-6){busy=true;if(!MOVE[k](towards(s[KEY[k]],g[k],RATE[k]*dt))){stopPlan();break}}
      if(s.step>=0)['l0','l1'].forEach((k,i)=>{if(g[k]!==undefined){if(s.uT[i]!==g[k]){s.uT[i]=g[k];syncLegs()}if(Math.abs(s.u[i]-g[k])>1e-6)busy=true}});
      if(s.step>=0&&!busy){s.wait+=dt;if(s.wait>.55){s.wait=0;s.step++;if(s.step>=PLAN.length){stopPlan();msg='Across: all four phases done.'}}}}
    const k=solve(),tg=[k.be,k.T[0],k.T[1]];
    if(!k.ok){s.tip={k,a:0,w:.4,done:false};held=null;stopPlan();s.settle=null;s.view=tg}
    // when the stance changes (a wheel drops onto a table), ease the drawing into the new pose
    if(!s.view)s.view=tg;
    if(!s.settle&&(Math.abs(tg[0]-s.view[0])>.01||Math.hypot(tg[1]-s.view[1],tg[2]-s.view[2])>6))s.settle={from:s.view.slice(),t:0};
    if(s.settle){s.settle.t=Math.min(1,s.settle.t+dt/.4);const e=ease(s.settle.t);s.view=tg.map((v,j)=>lerp(s.settle.from[j],v,e));if(s.settle.t>=1)s.settle=null}else s.view=tg;
    s.cam=lerp(s.cam,camT(),1-Math.exp(-4*dt));
    draw(k);status(k);
    const legsIdle=Math.abs(s.u[0]-s.uT[0])<1e-6&&Math.abs(s.u[1]-s.uT[1])<1e-6;
    if(!held&&(s.step<0||s.paused)&&legsIdle&&!s.tip&&!s.settle&&Math.abs(s.cam-camT())<.5)return false}
  const Lp=K.loop(cv,step,false);
  const run=()=>{if(!Lp.playing)Lp.play()};
  const supText=k=>{const n=k.sup.map(p=>p[1]);return n.length>1?n.slice(0,-1).join(', ')+' and '+n[n.length-1]:n[0]||'nothing'};
  function status(k){k=k||solve();
    if(s.tip){const t=s.tip,kk=t.k;stEl.className='status bad';phEl.textContent='Tipped';
      if(!t.done){stEl.textContent='Tipping…';return}
      stEl.textContent=!kk.sup.length?'Fell: nothing was resting on a table. Reset to try again.':kk.sup.length<2?`Tipped ${kk.dir>0?'forward':'backward'} over the ${kk.edge}: it was the only support on a table, and one axle cannot hold the vehicle up. Reset to try again.`:
        `Tipped ${kk.dir>0?'forward':'backward'}: the center of mass passed the ${kk.edge}, the ${kk.dir>0?'front':'rear'}most support on a table. Reset to try again.`;
      U.set('margin','tipped');return}
    stEl.className='status'+(msg.startsWith('Blocked')||msg.startsWith('Both')||msg.startsWith('No wheel')?' bad':'');
    stEl.textContent=msg||(s.step>=0?PLAN[s.step][0]:`Stable: the center of mass is ${Math.round(k.m)} mm inside the supports (${supText(k)}).`);
    phEl.textContent=s.step>=0?`Step ${s.step+1} of ${PLAN.length}${s.paused?' · paused':''}`:'Side view · report dimensions';
    const T=Math.max(k.T1,k.T2);
    U.set('margin',k.ok?`${Math.round(k.m)} mm`:'tipping');U.set('L',`${Math.round(k.S)} mm`);
    U.set('tilt',k.al>1e-3?`${fmt(k.al/DEG,1)}°`:'0°');U.set('T',`${fmt(T,1)} N`);U.set('th',`${fmt(k.th,1)}°`);
    U.set('tq',`${fmt(T*1.4/G,2)} kg·cm`)}
  /* ---------- drawing ---------- */
  function draw(k){k=k||solve();const {c,w,h}=fit(cv);
    const ink=css('--ink'),mut=css('--muted'),ln=css('--line'),soft=css('--soft'),acc=css('--accent'),good=css('--good'),warn=css('--warn'),surf=css('--surface'),blue=css('--blue');
    const nar=w<560,Wv=nar?840:1260,Y0=-140,Y1=350,sc=Math.min(w/Wv,h/(Y1-Y0)),ox=w/2-s.cam*sc,oy=h/2+(Y0+Y1)/2*sc;
    const P=(x,y)=>[ox+x*sc,oy-y*sc],mm=v=>Math.max(1,v*sc);
    // tables
    const xa=-ox/sc-20,xb=(w-ox)/sc+20,[a0,t0]=P(xa,0),[g0]=P(0,0),[g1]=P(GAP,0),[a1]=P(xb,0),th=30*sc;
    c.fillStyle=soft;c.fillRect(a0,t0,g0-a0,th);c.fillRect(g1,t0,a1-g1,th);
    c.strokeStyle=ink;c.lineWidth=1.5;c.beginPath();c.moveTo(a0,t0);c.lineTo(g0,t0);c.lineTo(g0,t0+th);c.lineTo(a0,t0+th);c.moveTo(a1,t0+th);c.lineTo(g1,t0+th);c.lineTo(g1,t0);c.lineTo(a1,t0);c.stroke();
    c.save();c.setLineDash([3,4]);c.strokeStyle=ln;c.beginPath();c.moveTo(g0,t0+th);c.lineTo(g0,h);c.moveTo(g1,t0+th);c.lineTo(g1,h);c.stroke();c.restore();
    const dy=P(0,-85)[1];arrow(c,(g0+g1)/2,dy,g0+2,dy,mut,1,6);arrow(c,(g0+g1)/2,dy,g1-2,dy,mut,1,6);
    txt(c,dims?'gap 350 mm · widest L − l0 = 362 mm':'350 mm gap',(g0+g1)/2,dy-6,{align:'center',size:nar?10:11});
    // vehicle
    c.save();
    if(s.tip){const t=s.tip;if(k.sup.length<2&&k.piv==null){c.translate(0,t.a*260*sc)}else{const [px,py]=P(k.piv,0);c.translate(px,py);c.rotate(k.dir*t.a);c.translate(-px,-py)}}
    const vw=s.tip||!s.view?[k.be,k.T[0],k.T[1]]:s.view,vc=Math.cos(vw[0]),vs=Math.sin(vw[0]);
    const Wd=p=>[vw[1]+vc*p[0]-vs*p[1],vw[2]+vs*p[0]+vc*p[1]];          // vehicle -> world, as drawn
    const V=(i,x,y)=>{const p=Wd(k.fr(i,x,y));return P(p[0],p[1])};
    const path=(i,pts)=>{pts.forEach((p,j)=>{const q=V(i,p[0],p[1]);j?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});c.closePath()};
    const box=(i,x0,x1,y0,y1,fill,stroke,lw)=>{c.beginPath();path(i,[[x0,y0],[x1,y0],[x1,y1],[x0,y1]]);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw||1;c.stroke()}};
    const bar=(p0,p1,wd,fill,edge)=>{c.save();c.lineCap='butt';if(edge){c.strokeStyle=edge;c.lineWidth=mm(wd)+2;c.beginPath();c.moveTo(p0[0],p0[1]);c.lineTo(p1[0],p1[1]);c.stroke()}
      c.strokeStyle=fill;c.lineWidth=mm(wd);c.beginPath();c.moveTo(p0[0],p0[1]);c.lineTo(p1[0],p1[1]);c.stroke();c.restore()};
    const circ=(q,r,fill,stroke,lw)=>{c.beginPath();c.arc(q[0],q[1],Math.max(1.5,r*sc),0,TAU);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw||1;c.stroke()}};
    const S=k.S,DARK='#20272e';
    // slide rail: a straight bar from frame to frame, with the telescoping slide in the middle
    bar(V(0,-16,227),V(1,-16,227),18,soft,mut);bar(V(0,S/2-100,227),V(0,S/2+100,227),8,ln);
    // linear actuator: cylinder on the rear frame, rod clamped to the front frame
    bar(V(0,260,251),V(1,-39,251),5,mut);bar(V(0,3.5,251),V(0,260,251),12,ln,ink);box(1,-46,-32,244,258,mut);
    for(const i of [0,1]){const Lg=k.L[i];
      // V-shaped side column with its cut-out, and the boss around the rope rod
      c.beginPath();path(i,[[-135,245],[-14,245],[-14,96],[-38,37],[-57,37]]);path(i,[[-107,236],[-44,236],[-44,124],[-50,113],[-60,110],[-68,118]]);
      c.save();c.globalAlpha=.32;c.fillStyle=mut;c.fill('evenodd');c.restore();c.strokeStyle=ink;c.lineWidth=1;c.stroke();
      c.save();c.globalAlpha=.32;circ(V(i,-ROD,191),9,mut);c.restore();
      box(i,-135,21,238,245,surf,ink);                                   // top plate
      box(i,-57,111,25,37,surf,ink);                                      // lower plate
      bar(V(i,-16,98),V(i,92,48),9,surf,ink);                             // diagonal brace
      box(i,-133,-100,200,226,ln,ink);box(i,-100,-90,196,232,mut);         // worm-gear motor and its bracket
      circ(V(i,-69,215),14,surf,ink);circ(V(i,-69,215),4,ink);             // rope drum, 28 mm
      circ(V(i,-ROD,191),4,ink);                                          // rope support rod
      if(i===0){box(0,-122,-64,245,277,DARK,ink);box(0,-112,-80,262,272,warn);box(0,-62,-6,245,257,good,ink)}
      else{box(1,-134,-38,245,277,DARK,ink);box(1,-124,-50,271,281,good,ink)} // stepper drivers and boards on top
      box(i,-52,-4,37,60,blue,ink);                                       // servo
      const pv=V(i,LEG.px,LEG.py),bc=V(i,Lg.bx,Lg.by),ca=Lg.a-125*DEG,crank=V(i,LEG.px+13*Math.sin(ca),LEG.py-13*Math.cos(ca));
      line(c,[V(i,-14,52),crank],mut,mm(3));                              // servo rod to the leg's crank
      bar(pv,bc,6,soft,ink);bar(pv,crank,5,soft,ink);circ(pv,2.5,ink);
      circ(bc,LEG.r,surf,k.L[i].depth>0&&(i?k.pf:k.pr)?good:ink,1.5);      // bearing at the foot
      // wheel, 40 mm, spokes turn as it rolls
      const wc=V(i,0,20),wx=wheelAt(k,i)[0],rot=-wx/20;
      circ(wc,20,DARK,ink);c.save();c.strokeStyle='#8b959e';c.lineWidth=Math.max(1,1.6*sc);c.beginPath();
      for(let j=0;j<10;j++){const an=rot+j*TAU/10;c.moveTo(wc[0]+Math.cos(an)*4*sc,wc[1]+Math.sin(an)*4*sc);c.lineTo(wc[0]+Math.cos(an)*16*sc,wc[1]+Math.sin(an)*16*sc)}c.stroke();c.restore();
      circ(wc,3,'#8b959e')}
    // rope: drum -> rod -> load -> rod -> drum
    const Pd=Wd(k.P),Pc=P(Pd[0],Pd[1]);
    line(c,[V(0,-69,201),V(0,-ROD,191),Pc,V(1,-ROD,191),V(1,-69,201)],acc,Math.max(1.3,2.2*sc));
    // load: 1.7 kg steel cube in its container, hanging plumb under the rope
    const lb=P(Pd[0]-32,Pd[1]-5),lw=64*sc;line(c,[Pc,P(Pd[0],Pd[1]-5)],ink,1);
    c.fillStyle=surf;c.fillRect(lb[0],lb[1],lw,lw);c.strokeStyle=ink;c.lineWidth=1;c.strokeRect(lb[0],lb[1],lw,lw);
    c.fillStyle=mut;c.fillRect(lb[0]+6*sc,lb[1]+6*sc,52*sc,52*sc);
    if(!nar)txt(c,'1.7 kg',lb[0]+lw/2,lb[1]+lw/2+4,{align:'center',size:10,color:surf});
    // center of mass
    const cd=Wd(k.cV),[mx,my]=P(cd[0],cd[1]-ML*37/MT),col=k.ok&&!s.tip?good:warn;
    c.save();c.setLineDash([4,4]);c.strokeStyle=col;c.lineWidth=1;c.beginPath();c.moveTo(mx,my);c.lineTo(mx,t0);c.stroke();c.restore();
    dot(c,mx,my,7,surf,col,2);line(c,[[mx-11,my],[mx+11,my]],col,1.5);line(c,[[mx,my-11],[mx,my+11]],col,1.5);
    // dimensions from Figure 20, drawn on the vehicle
    if(dims&&!s.tip){const dl=(p0,p1,label,above)=>{c.save();c.strokeStyle=ink;c.lineWidth=1;c.beginPath();c.moveTo(p0[0],p0[1]);c.lineTo(p1[0],p1[1]);c.stroke();
        const an=Math.atan2(p1[1]-p0[1],p1[0]-p0[0]),nx=-Math.sin(an)*4,ny=Math.cos(an)*4;
        [p0,p1].forEach(p=>{c.beginPath();c.moveTo(p[0]-nx,p[1]-ny);c.lineTo(p[0]+nx,p[1]+ny);c.stroke()});c.restore();
        const mxp=(p0[0]+p1[0])/2,myp=(p0[1]+p1[1])/2;c.save();c.font='500 '+(nar?10:11)+'px '+MONO;const tw=c.measureText(label).width+8;
        c.fillStyle=surf;c.fillRect(mxp-tw/2,myp+(above?-17:4),tw,14);c.restore();txt(c,label,mxp,myp+(above?-6:15),{align:'center',size:nar?10:11,color:ink})};
      c.save();c.setLineDash([2,3]);c.strokeStyle=mut;c.lineWidth=1;[0,1].forEach(i=>{const a=V(i,0,40),b=V(i,0,300);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()});c.restore();
      dl(V(0,0,296),V(1,0,296),`L = ${Math.round(S)} mm`,true);
      c.save();c.setLineDash([5,4]);line(c,[V(0,-ROD,191),V(1,-ROD,191)],mut,1);c.restore();
      dl(V(0,-ROD,172),V(0,0,172),'l4 = 120',false);
      txt(c,`D = ${Math.round(k.Dd)} · rope R = ${Math.round(k.R)} mm`,(V(0,-ROD,191)[0]+V(1,-ROD,191)[0])/2,V(0,S/2,197)[1],{align:'center',size:nar?10:11,color:ink});
      [0,1].forEach(i=>{const Lg=k.L[i];if(Lg.depth>0)dl(V(i,0,-14),V(i,Lg.bx,-14),'l0 = 84',false)})}
    c.restore();
    // supports on a table
    if(!s.tip&&k.sup.length){const xs=k.sup.map(p=>p[0]),lo=Math.min(...xs),hi=Math.max(...xs);
      c.save();c.globalAlpha=.6;c.strokeStyle=good;c.lineWidth=4;c.beginPath();c.moveTo(P(lo,0)[0],t0-2);c.lineTo(P(hi,0)[0],t0-2);c.stroke();c.restore();
      xs.forEach(x=>{const [sx]=P(x,0);c.fillStyle=good;c.beginPath();c.moveTo(sx,t0+1);c.lineTo(sx-5,t0+9);c.lineTo(sx+5,t0+9);c.closePath();c.fill()})}
    if(!nar||!dims)txt(c,'center of mass',mx+13,my-9,{color:col,size:nar?10:11})}
  // wiring
  playB.addEventListener('click',()=>{
    if(s.step>=0&&!s.paused){s.paused=true;playB.textContent='Resume';status();return}
    if(s.step>=0&&s.paused){s.paused=false;playB.textContent='Pause';run();return}
    init();s.step=0;playB.textContent='Pause';run()});
  U.el('reset').addEventListener('click',()=>{init();draw();status()});
  dimB.addEventListener('click',()=>{dims=!dims;dimB.setAttribute('aria-pressed',String(dims));draw(s.tip?s.tip.k:null)});
  host.querySelectorAll('[data-hold]').forEach(b=>hold(b,()=>{if(s.tip)return;stopPlan();held={k:b.dataset.hold,dir:+b.dataset.dir};run()},()=>{held=null}));
  host.querySelectorAll('[data-leg]').forEach(b=>b.addEventListener('click',()=>{if(s.tip)return;stopPlan();const i=+b.dataset.leg;s.uT[i]=s.uT[i]?0:1;msg='';syncLegs();run()}));
  init();K.redraw(()=>draw(s.tip?s.tip.k:null));draw();status();
};
/* ---------------------------------------------------------------------
   GAP-CROSSING VEHICLE · the report's two sizing checks (§2.4.5), with its
   numbers as the defaults.
   Load transfer (Figures 24-26): rods D = 683 mm apart, rope R = 706 mm,
   load m where the segments meet, l = the rear segment. Equilibrium of the
   load gives the two tensions; the worm-gear torque is T x 14 mm (28 mm
   drum) and the rod shear 2T cos(37°/2), from the 37° wrap of Figure 25.
   Inclination (Figure 23): 1/2 M g l3 - m g l4 - F_link l5 = 0,
   F_rod / sin127° = F_link / sin117°, T = F_rod x 27 mm x sin84.5°,
   against the TD8135 servo's 32.7 kg·cm. The linkage is drawn from
   Figure 23 with the report's angles and moved as a four-bar: frame A-S,
   servo horn S-H 27 mm, rod H-B 107 mm, leg A-B 34 mm with the foot fixed
   to it. The animation starts where Figure 23 does, with the foot touching
   the table, and the servo keeps turning counterclockwise: the foot pushes
   down and the frame pivots up about the wheel axle (the wheel stays on the
   table). The foot carries F_link throughout, and virtual work gives the
   servo torque, T = F_link x (how far the foot pushes down per radian of
   horn); it falls to zero where the lift peaks, with the leg nearly straight.
   --------------------------------------------------------------------- */
D['gap-check']=function(host,K){
  host.innerHTML=`<div class="demo">
    <div class="demo-top"><span class="label live">Live model</span><span class="note" data-k="note"></span></div>
    ${seg('tab','Check',[['rope','Rope and winch'],['servo','Servo leg']],'rope')}
    <canvas data-k="cv" class="cv-wide cv-check" role="img" aria-label="The report's rope-tension and servo-torque checks, drawn live"></canvas>
    <div class="controls" data-k="c-rope">${slider('l','Load position l (rear rope)',25,681,1,353)}${slider('R','Rope length R',690,780,1,706)}${slider('m','Load m',.5,3,.1,1.7)}</div>
    <div class="btnrow" data-k="b-rope" style="margin-top:10px"><button class="btn primary" type="button" data-k="rplay">Pause</button><span class="note">The two worm-gear motors turn together: one winds rope in, the other lets it out.</span></div>
    <div class="controls" data-k="c-servo" style="display:none">${slider('sv','Servo turned since the foot touched',0,30,.1,0)}${slider('M','Vehicle mass M',2,4,.1,2.8)}${slider('ms','Load m',0,2.6,.1,1.7)}</div>
    <div class="btnrow" data-k="b-servo" style="display:none;margin-top:10px"><button class="btn primary" type="button" data-k="splay">Play</button><span class="note">From the moment the foot touches: the servo keeps turning and props the frame up.</span></div>
    <div data-k="r-rope">${readout([['t1','T1 rear rope'],['t2','T2 front rope'],['q1','Rear motor, of 11'],['q2','Front motor, of 11'],['th','Angle θ'],['pk','Peak on the run'],['wq','Motor at the peak'],['sh','Rod shear']])}</div>
    <div data-k="r-servo" style="display:none">${readout([['m1','½Mg · l3'],['m2','mg · l4'],['fl','F_link at the foot'],['ti','Frame lifted by'],['fr','F_rod, this angle'],['tq','Servo torque, of 32.7'],['sf','Safety factor']])}</div>
  </div>`;
  const U=bind(host),cv=U.el('cv'),noteEl=U.el('note'),G=9.81,D0=683,DEG=Math.PI/180;
  let tab='rope';
  // ---------- rope ----------
  // Where the far segment would have to pull outward, it goes slack and the load hangs from the near rod.
  function rope(l,R,m){const W=m*G,a=(l*l-(R-l)*(R-l)+D0*D0)/(2*D0);
    if(a<=0)return{a:0,h:l,u1:[0,1],u2:null,T1:W,T2:0,th:NaN,slack:2};
    if(a>=D0)return{a:D0,h:R-l,u1:null,u2:[0,1],T1:0,T2:W,th:NaN,slack:1};
    const h=Math.sqrt(Math.max(0,l*l-a*a)),u1=[-a/l,h/l],u2=[(D0-a)/(R-l),h/(R-l)],det=u1[0]*u2[1]-u2[0]*u1[1];
    return{a,h,u1,u2,T1:-u2[0]*W/det,T2:u1[0]*W/det,th:Math.acos(clamp(u1[0]*u2[0]+u1[1]*u2[1],-1,1))/DEG,slack:0}}
  function ropeAll(){const R=U.val('R'),m=U.val('m'),l=clamp(U.val('l'),25,R-25),pts=[];let pk={T:0};
    for(let x=25;x<=R-25+1e-9;x+=(R-50)/240){const r=rope(x,R,m);pts.push([x,r.T1,r.T2,r.th]);const T=Math.max(r.T1,r.T2);if(T>pk.T)pk={T,l:x,th:r.th}}
    return{R,m,l,cur:rope(l,R,m),pts,pk}}
  function drawRope(c,w,h){const o=ropeAll(),r=o.cur,ink=css('--ink'),mut=css('--muted'),acc=css('--accent'),blue=css('--blue'),good=css('--good'),surf=css('--surface'),ln=css('--line');
    const nar=w<560,L=nar?{x:0,y:0,w,h:h*.54}:{x:0,y:0,w:w*.48,h},B=nar?{x:0,y:h*.56,w,h:h*.44}:{x:w*.5,y:0,w:w*.5,h};
    // geometry, true to scale, with the two worm-gear motors above the rods
    const top=nar?78:112,hb=Math.sqrt(Math.pow(o.R/2,2)-Math.pow(D0/2,2))+100,sc=Math.min((L.w-(nar?64:96))/D0,(L.h-top-34)/hb),x0=L.x+(L.w-D0*sc)/2,y0=L.y+top+Math.max(0,(L.h-top-34-hb*sc)/2);
    const P=(x,y)=>[x0+x*sc,y0-y*sc],r1=P(0,0),r2=P(D0,0),pl=P(r.a,-r.h);
    c.save();c.setLineDash([4,4]);line(c,[r1,r2],mut,1);c.restore();
    txt(c,`D = ${D0} mm`,(r1[0]+r2[0])/2,y0-6,{align:'center'});
    // each segment runs from the load over its support rod and back to its motor's 28 mm drum,
    // which sits inward and above the rod; torque = T × 14 mm, against the 11 kg·cm rating
    [[0,r.T1,ink,'rear'],[1,r.T2,blue,'front']].forEach(([i,T,col,nm])=>{const rod=i?r2:r1,dc=P(i?D0-158:158,64),rd=nar?12:17,q=T*1.4/G,fr=Math.min(1,q/11);
      {const dx=rod[0]-dc[0],dy=rod[1]-dc[1],dl=Math.hypot(dx,dy),nx=-dy/dl*(i?-1:1),ny=dx/dl*(i?-1:1),tp=[dc[0]+nx*rd,dc[1]+ny*rd];line(c,[rod,tp],acc,2)}
      c.fillStyle=css('--soft');c.strokeStyle=ink;c.lineWidth=1;c.fillRect(dc[0]-rd*1.35,dc[1]-rd*1.35,rd*2.7,rd*2.7);c.strokeRect(dc[0]-rd*1.35,dc[1]-rd*1.35,rd*2.7,rd*2.7);
      c.save();c.strokeStyle=col;c.globalAlpha=.85;c.lineWidth=1.5+5*fr;c.lineCap='round';c.beginPath();c.arc(dc[0],dc[1],rd*1.35+5,-Math.PI/2-1,-Math.PI/2+1);c.stroke();c.restore();
      dot(c,dc[0],dc[1],rd,surf,ink,1.5);const an=(i?-1:1)*o.l/14;for(let k=0;k<3;k++){const a=an+k*TAU/3;line(c,[dc,[dc[0]+Math.cos(a)*rd*.85,dc[1]+Math.sin(a)*rd*.85]],ink,1.4)}dot(c,dc[0],dc[1],2.2,ink);
      // load gauge
      const gw=nar?70:116,gx=i?Math.min(L.x+L.w-gw-4,dc[0]-rd*1.4):Math.max(L.x+4,dc[0]+rd*1.4-gw),gy=dc[1]-rd*1.35-22,gh=nar?7:9;
      c.fillStyle=css('--soft');c.fillRect(gx,gy,gw,gh);c.fillStyle=fr>.8?css('--warn'):col;c.fillRect(gx,gy,gw*fr,gh);c.strokeStyle=ln;c.lineWidth=1;c.strokeRect(gx+.5,gy+.5,gw-1,gh-1);
      const win=(ldir>0)===(i===1),act=ldir===0?'':nar?(win?' · in':' · out'):(win?' · winds in':' · lets out'),al={align:i?'right':'left'},ax=gx+(i?gw:0);
      txt(c,nar?`${fmt(q,2)} kg·cm`:`${fmt(q,2)} of 11 kg·cm`,ax,gy-6,{...al,size:nar?10.5:11.5,color:col,weight:600});
      txt(c,`${nm}${nar?'':' motor'}${act}`,ax,gy-(nar?19:22),{...al,size:10,color:ink});
      U.set(i?'q2':'q1',`${fmt(q,2)} kg·cm`)});
    // a slack segment hangs in a loose curve of its own length
    const loose=(q,len)=>{const ch=Math.hypot(q[0]-pl[0],q[1]-pl[1])/sc,sag=Math.sqrt(Math.max(0,3*ch*(len-ch)/8))*sc,mx=(q[0]+pl[0])/2,my=(q[1]+pl[1])/2;
      c.save();c.strokeStyle=acc;c.lineWidth=1.5;c.setLineDash([5,4]);c.beginPath();c.moveTo(pl[0],pl[1]);c.quadraticCurveTo(mx,my+2*sag,q[0],q[1]);c.stroke();c.restore();
      txt(c,'slack',mx,my+sag+14,{align:'center',size:10.5,color:css('--accent-ink')})};
    if(r.slack===2){line(c,[r1,pl],acc,2);loose(r2,o.R-o.l)}else if(r.slack===1){line(c,[pl,r2],acc,2);loose(r1,o.l)}else line(c,[r1,pl,r2],acc,2);
    dot(c,r1[0],r1[1],5,surf,ink,2);dot(c,r2[0],r2[1],5,surf,ink,2);
    if(!nar){txt(c,'rod',r1[0]-9,r1[1]+4,{align:'right',size:10});txt(c,'rod',r2[0]+9,r2[1]+4,{size:10})}
    // load
    const bw=Math.max(14,60*sc);c.fillStyle=surf;c.fillRect(pl[0]-bw/2,pl[1]+3,bw,bw);c.strokeStyle=ink;c.lineWidth=1;c.strokeRect(pl[0]-bw/2,pl[1]+3,bw,bw);
    c.fillStyle=mut;c.fillRect(pl[0]-bw/2+3,pl[1]+6,bw-6,bw-6);
    // forces at the junction, 1 N = k px
    const k=Math.min(2.6,(nar?60:78)/Math.max(o.pk.T,1));
    if(r.u1)arrow(c,pl[0],pl[1],pl[0]+r.u1[0]*r.T1*k,pl[1]-r.u1[1]*r.T1*k,ink,2,8);if(r.u2)arrow(c,pl[0],pl[1],pl[0]+r.u2[0]*r.T2*k,pl[1]-r.u2[1]*r.T2*k,blue,2,8);
    arrow(c,pl[0]+bw/2+8,pl[1]+bw*.4,pl[0]+bw/2+8,pl[1]+bw*.4+o.m*G*k,mut,1.5,7);
    txt(c,`mg = ${fmt(o.m*G,1)} N`,pl[0]+bw/2+14,pl[1]+bw*.4+o.m*G*k*.6,{size:10.5});
    // angle between the segments
    if(!r.slack){const a1=Math.atan2(-r.u1[1],r.u1[0]),a2=Math.atan2(-r.u2[1],r.u2[0]);c.save();c.strokeStyle=good;c.lineWidth=1.5;c.beginPath();c.arc(pl[0],pl[1],22,a2,a1,true);c.stroke();c.restore();
      txt(c,`θ = ${fmt(r.th,1)}°`,pl[0],pl[1]-28,{align:'center',color:good,weight:500})}
    if(r.slack===2)txt(c,`l = ${Math.round(o.l)}`,r1[0]+7,(r1[1]+pl[1])/2+4,{size:10.5});else txt(c,`l = ${Math.round(o.l)}`,(r1[0]+pl[0])/2-4,(r1[1]+pl[1])/2+16,{align:'right',size:10.5});
    if(r.slack===1)txt(c,`R − l = ${Math.round(o.R-o.l)}`,r2[0]-7,(r2[1]+pl[1])/2+4,{align:'right',size:10.5});else txt(c,`R − l = ${Math.round(o.R-o.l)}`,(r2[0]+pl[0])/2+4,(r2[1]+pl[1])/2+16,{size:10.5});
    // chart, like Figure 26
    c.save();c.translate(B.x,B.y);
    const yMax=Math.max(10,Math.ceil(o.pk.T*1.15/5)*5),p=plot(c,B.w,B.h,{x:[0,o.R],y:[0,yMax],xt:ticks(0,o.R,nar?4:5),yt:ticks(0,yMax,5),xl:'l, rear rope (mm)',yl:'tension (N)',pad:[38,40,22,34]});
    const X=p.X,Y=p.Y,TY=t=>Y(yMax*(t-90)/90);
    [90,120,150,180].forEach(t=>txt(c,t+'°',B.w-p.pr+6,TY(t)+4,{size:10,color:good}));
    p.clip(()=>{line(c,o.pts.map(q=>[X(q[0]),Y(q[1])]),ink,2);line(c,o.pts.map(q=>[X(q[0]),Y(q[2])]),blue,2);line(c,o.pts.map(q=>[X(q[0]),TY(q[3])]),good,1.5,[5,4])});
    const xl=X(o.l);c.save();c.strokeStyle=mut;c.lineWidth=1;c.setLineDash([2,3]);c.beginPath();c.moveTo(xl,p.y1);c.lineTo(xl,p.y0);c.stroke();c.restore();
    dot(c,xl,Y(r.T1),4.5,ink);dot(c,xl,Y(r.T2),4.5,blue);if(!r.slack)dot(c,xl,TY(r.th),4,good);
    dot(c,X(o.pk.l),Y(o.pk.T),3,surf,acc,2);txt(c,isFinite(o.pk.th)?`peak ${fmt(o.pk.T,1)} N at θ ${fmt(o.pk.th,1)}°`:`peak ${fmt(o.pk.T,1)} N`,X(o.pk.l),Y(o.pk.T)+17,{align:'center',size:10.5,color:css('--accent-ink')});
    txt(c,'T1',p.x0+6,p.y1+12,{color:ink,weight:500});txt(c,'T2',p.x0+28,p.y1+12,{color:blue,weight:500});txt(c,nar?'θ':'θ, right axis',p.x0+50,p.y1+12,{color:good,size:10.5});
    c.restore();
    const T=Math.max(r.T1,r.T2);
    U.set('t1',r.slack===1?'0 N, slack':`${fmt(r.T1,1)} N`);U.set('t2',r.slack===2?'0 N, slack':`${fmt(r.T2,1)} N`);U.set('th',r.slack?'–':`${fmt(r.th,1)}°`);U.set('pk',`${fmt(o.pk.T,1)} N`);
    U.set('wq',`${fmt(o.pk.T*1.4/G,2)} kg·cm`);U.set('sh',`${fmt(2*o.pk.T*Math.cos(18.5*DEG),1)} N`);
    U.out('l',`${Math.round(o.l)} mm`);U.out('R',`${Math.round(o.R)} mm`);U.out('m',`${fmt(o.m,1)} kg`);
    noteEl.textContent=r.slack?'Load next to a rod: the other rope goes slack':'Figures 24–26 · rods 683 mm apart'}
  // ---------- servo ----------
  // Figure 23 in mm about the wheel center; x outward (servo side), y up
  const LK=(()=>{const B=[-62,12],dir=a=>[Math.cos(a*DEG),Math.sin(a*DEG)],H=[B[0]+107*dir(25.7)[0],B[1]+107*dir(25.7)[1]];
    const S=[H[0]+27*dir(290.2)[0],H[1]+27*dir(290.2)[1]],A=[B[0]+34*dir(142.7)[0],B[1]+34*dir(142.7)[1]];
    const F=[B[0]+27.5*dir(-90.3)[0],B[1]+27.5*dir(-90.3)[1]];
    return{A,S,psi0:Math.atan2(H[1]-S[1],H[0]-S[0])/DEG,dF:-90.3-Math.atan2(B[1]-A[1],B[0]-A[0])/DEG,Fy0:F[1]}})();
  // the horn angle where the foot touches is Figure 23's; sv counts on from there
  function kin(sv){const {A,S}=LK,ps=(LK.psi0+sv)*DEG,H=[S[0]+27*Math.cos(ps),S[1]+27*Math.sin(ps)];
    const dx=H[0]-A[0],dy=H[1]-A[1],d=Math.hypot(dx,dy),a=(34*34-107*107+d*d)/(2*d),hh=Math.sqrt(Math.max(0,34*34-a*a));
    const B=[A[0]+(a*dx+hh*dy)/d,A[1]+(a*dy-hh*dx)/d],fa=Math.atan2(B[1]-A[1],B[0]-A[0])+LK.dF*DEG,F=[B[0]+27.5*Math.cos(fa),B[1]+27.5*Math.sin(fa)];
    const rod=Math.atan2(H[1]-B[1],H[0]-B[0]),gap=(p,q)=>{let x=Math.abs(p-q)/DEG%360;return x>180?360-x:x};
    return{H,B,F,rod,angH:gap(rod+Math.PI,Math.atan2(S[1]-H[1],S[0]-H[0])),angB:gap(rod,Math.atan2(A[1]-B[1],A[0]-B[0]))}}
  // frame tilt about the wheel axle (negative = the leg side rises) that keeps the 5 mm foot on the table, 20.5 mm below the axle
  const FY=LK.Fy0;
  function tilt(F){let ph=0;for(let i=0;i<20;i++){const f=F[0]*Math.sin(ph)+F[1]*Math.cos(ph)-FY,df=F[0]*Math.cos(ph)-F[1]*Math.sin(ph);ph-=f/df}return ph}
  function pose(sv){const k=kin(sv),ph=tilt(k.F),e=.01,a=kin(sv-e).F,b=kin(sv+e).F,dX=(b[0]-a[0])/(2*e*DEG),dY=(b[1]-a[1])/(2*e*DEG);
    // mm the foot pushes down per radian of horn, with the frame held at this tilt
    return Object.assign(k,{ph,push:-(dX*Math.sin(ph)+dY*Math.cos(ph))})}
  let LIFT=0;{let best=0;for(let v=0;v<=60;v+=.05){const q=-tilt(kin(v).F);if(q>best){best=q;LIFT=v}}}
  LIFT=Math.round(LIFT*10)/10;{const el=U.el('sv');el.max=LIFT}
  const KS=Array.from({length:61},(_,i)=>{const sv=LIFT*i/60;return Object.assign({sv},pose(sv))});
  let sv=0,sph=0;
  function servo(){const M=U.val('M'),m=U.val('ms'),m1=.5*M*G*.223,m2=m*G*.120,Fl=(m1-m2)/.0585,k=pose(sv),T=Math.max(0,Fl)*k.push/(G*10);
    return{M,m,m1,m2,Fl,k,kgcm:T,Fr:T*G*10/(27*Math.sin(k.angH*DEG))}}
  function drawServo(c,w,h){const o=servo(),k=o.k,ink=css('--ink'),mut=css('--muted'),acc=css('--accent'),blue=css('--blue'),good=css('--good'),warn=css('--warn'),surf=css('--surface'),soft=css('--soft'),ln=css('--line');
    const nar=w<560,L=nar?{x:0,y:0,w,h:h*.5}:{x:0,y:0,w:w*.5,h},B=nar?{x:0,y:h*.52,w,h:h*.48}:{x:w*.52,y:0,w:w*.48,h};
    const up=o.Fl>0,ph=k.ph,cs=Math.cos(ph),sn=Math.sin(ph);
    // left: the linkage of Figure 23 on the table; the frame turns about the wheel axle as the foot pushes
    {const sc=Math.min((L.w-24)/192,(L.h-(nar?46:66))/92),ox=L.x+(L.w-192*sc)/2+120*sc,gy=L.y+L.h-(nar?34:62),oy=gy-20.5*sc,
      R=p=>[p[0]*cs-p[1]*sn,p[0]*sn+p[1]*cs],P=p=>{const q=R(p);return[ox+q[0]*sc,oy-q[1]*sc]},{A,S}=LK;
      c.save();c.setLineDash([10,3,2,3]);line(c,[[L.x+8,gy],[L.x+L.w-8,gy]],mut,1);c.restore();
      const rr=(x0,x1,y0,y1,fill)=>{const q=[P([x0,y0]),P([x1,y0]),P([x1,y1]),P([x0,y1])];c.beginPath();q.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=ink;c.lineWidth=1;c.stroke()};
      // where the frame sat when the foot touched
      if(Math.abs(ph)>.002){c.save();c.globalAlpha=.35;c.setLineDash([3,3]);c.strokeStyle=mut;c.lineWidth=1;const a=[ox-113*sc,oy-20.7*sc],b=[ox+58.6*sc,oy-10*sc];c.strokeRect(a[0],a[1],b[0]-a[0],b[1]-a[1]);c.restore()}
      rr(-113,58.6,10,20.7,surf);rr(A[0]-7,A[0]+7,20.7,A[1],soft);rr(10,50,20.7,41.4,blue);
      {const q=P([25,30]);txt(c,'servo',q[0],q[1]+4,{align:'center',size:10,color:surf})}
      const wc=P([0,0]);dot(c,wc[0],wc[1],20.5*sc,'#20272e',ink,1);dot(c,wc[0],wc[1],3,'#8b959e');
      const pA=P(A),pB=P(k.B),pH=P(k.H),pS=P(S),pF=P(k.F);
      line(c,[pA,pB],ink,5);line(c,[pB,pF],ink,5);line(c,[pB,pH],mut,3);line(c,[pS,pH],acc,5);
      dot(c,pA[0],pA[1],4,surf,ink,1.5);dot(c,pB[0],pB[1],3.5,ink);dot(c,pH[0],pH[1],3,ink);dot(c,pS[0],pS[1],4.5,surf,acc,2);dot(c,pF[0],pF[1],5*sc,surf,ink,1.5);
      txt(c,'leg',(pB[0]+pF[0])/2+8,(pB[1]+pF[1])/2+4,{size:10});txt(c,'rod 107',(pB[0]+pH[0])/2-4,(pB[1]+pH[1])/2-8,{align:'center',size:10});
      txt(c,'horn',pH[0]+8,pH[1]-6,{size:10,color:css('--accent-ink')});
      // the horn keeps turning counterclockwise
      {const a0=-(LK.psi0+sv)*DEG-ph+Math.PI,rr=13,e=a0-.7;c.save();c.strokeStyle=acc;c.lineWidth=1.6;c.beginPath();c.arc(pS[0],pS[1],rr,a0+.7,e,true);c.stroke();c.restore();
        const tip=[pS[0]+rr*Math.cos(e),pS[1]+rr*Math.sin(e)],tg=[Math.sin(e),-Math.cos(e)];arrow(c,tip[0]-tg[0]*5,tip[1]-tg[1]*5,tip[0]+tg[0]*3,tip[1]+tg[1]*3,acc,1.6,6)}
      // the report's two angles, live
      const arcAt=(p,a0,a1)=>{c.save();c.strokeStyle=mut;c.lineWidth=1;c.beginPath();let d=a1-a0;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;c.arc(p[0],p[1],13,-a0-ph,-(a0+d)-ph,d>0);c.stroke();c.restore()};
      arcAt(pB,k.rod,Math.atan2(A[1]-k.B[1],A[0]-k.B[0]));txt(c,`${fmt(k.angB,0)}°`,pB[0]-4,pB[1]-17,{align:'center',size:10,color:mut});
      arcAt(pH,k.rod+Math.PI,Math.atan2(S[1]-k.H[1],S[0]-k.H[0]));txt(c,`${fmt(k.angH,1)}°`,pH[0]-22,pH[1]+16,{align:'center',size:10,color:mut});
      txt(c,up?`${fmt(o.kgcm,2)} kg·cm`:'no load',pS[0],P([43,10])[1]+16,{align:'center',size:10.5,color:blue,weight:500});
      if(up){const fb=[pF[0],gy],len=clamp(o.Fl*1.2,14,(nar?30:42));arrow(c,fb[0],fb[1]+len+2,fb[0],fb[1]+2,good,2.2,8);
        txt(c,`F_link ${fmt(o.Fl,1)} N`,fb[0]+8,fb[1]+len*.7,{size:10.5,color:good,weight:500})}
      txt(c,Math.abs(ph)>.002?`frame lifted ${fmt(-ph/DEG,1)}°`:'foot just touching the table',L.x+8,L.y+16,{size:10.5,color:ink,weight:500});
      if(!nar)txt(c,`F_link = (½Mg·l3 − mg·l4) / l5 = (${fmt(o.m1,2)} − ${fmt(o.m2,2)}) / 0.0585 = ${fmt(o.Fl,1)} N`,L.x+L.w/2,L.y+L.h-8,{align:'center',size:10.5})}
    // right: servo torque and frame lift against how far the servo has turned since contact
    {const curve=KS.map(q=>[q.sv,Math.max(0,o.Fl)*q.push/(G*10),-q.ph/DEG]),top=Math.max(...curve.map(q=>q[1])),yMax=Math.max(2,Math.ceil(top*1.25)),tMax=5;
      c.save();c.translate(B.x,B.y);
      const p=plot(c,B.w,B.h,{x:[0,LIFT],y:[0,yMax],xt:[0,10,20,30].filter(v=>v<=LIFT+.5),yt:ticks(0,yMax,nar?4:5),xf:v=>v+'°',xl:'servo turned since the foot touched',yl:'servo torque (kg·cm)',pad:[34,34,22,34]}),X=p.X,Y=p.Y,TY=t=>Y(yMax*t/tMax);
      [0,1,2,3,4,5].forEach(t=>txt(c,t+'°',p.x1+6,TY(t)+4,{size:10,color:good}));
      p.clip(()=>{line(c,curve.map(q=>[X(q[0]),TY(q[2])]),good,1.6,[5,4]);line(c,curve.map(q=>[X(q[0]),Y(q[1])]),blue,2.4)});
      txt(c,nar?'torque':'servo torque',X(LIFT*.2)+6,Y(curve[Math.round(60*.2)][1])-8,{size:10.5,color:blue,weight:500});
      txt(c,nar?'lift':'frame lifted (right axis)',X(LIFT*.55),TY(curve[33][2])+16,{align:'center',size:10.5,color:good});
      txt(c,nar?`limit 32.7 kg·cm${up&&top>0?` (${fmt(32.7/top,0)}×)`:''}`:`servo limit 32.7 kg·cm, ${up&&top>0?fmt(32.7/top,0)+'× the peak':'far above'}`,p.x0+(p.x1-p.x0)*.3,p.y0-8,{size:10,color:warn});
      dot(c,X(0),Y(curve[0][1]),3.5,surf,ink,1.5);txt(c,nar?'Figure 23':'touch, Figure 23',X(0)+8,Y(curve[0][1])-4,{size:10.5,color:ink});
      const xs=X(sv),ys=Y(o.kgcm);c.save();c.strokeStyle=mut;c.lineWidth=1;c.setLineDash([2,3]);c.beginPath();c.moveTo(xs,p.y1);c.lineTo(xs,p.y0);c.stroke();c.restore();
      dot(c,xs,TY(-ph/DEG),3.5,good,surf,1.5);dot(c,xs,ys,5,acc,surf,2);
      c.restore()}
    U.set('m1',`${fmt(o.m1,2)} N·m`);U.set('m2',`${fmt(o.m2,2)} N·m`);U.set('fl',`${fmt(o.Fl,1)} N`);U.set('ti',`${fmt(-ph/DEG,1)}°`);U.set('fr',up?`${fmt(o.Fr,1)} N`:'–');
    U.set('tq',up?`${fmt(o.kgcm,2)} kg·cm`:'0');U.set('sf',up?(o.kgcm>.05?`${fmt(32.7/o.kgcm,1)}×`:'pivot takes it'):'leg unloaded');
    U.out('sv',`${fmt(sv,1)}°`);U.out('M',`${fmt(o.M,1)} kg`);U.out('ms',`${fmt(o.m,1)} kg`);
    noteEl.textContent=!up?'The load outweighs the frame: the leg carries nothing':sv<.05?'Figure 23 · the foot touches: 4.46 kg·cm in the report':sv>LIFT-.3?'Fully up: the foot sits under the leg pivot, which takes the load':'The servo keeps turning and props the frame up'}
  let ldir=0;
  function draw(){const {c,w,h}=fit(cv);(tab==='rope'?drawRope:drawServo)(c,w,h)}
  const sAt=t=>t<.6?0:t<3.4?LIFT*ease((t-.6)/2.8):t<4.8?LIFT:t<7.4?LIFT*(1-ease((t-4.8)/2.6)):0;
  const sloop=K.loop(cv,dt=>{if(tab!=='servo')return false;sph=(sph+dt)%7.8;sv=sAt(sph);U.setVal('sv',sv);draw()},false),sbtn=U.el('splay');
  sloop.onstop=()=>{sbtn.textContent='Play'};
  sbtn.addEventListener('click',()=>{if(sloop.playing){sloop.pause();sbtn.textContent='Play'}else{if(sv>=LIFT-.05)sph=0;sbtn.textContent='Pause';sloop.play()}});
  let seen=false;
  U.seg('tab',v=>{tab=v;const sh=(k,on)=>{(U.el(k)||host.querySelector(`[data-k="${k}"]`)).style.display=on?'':'none'};
    sh('c-rope',v==='rope');sh('r-rope',v==='rope');sh('c-servo',v==='servo');sh('r-servo',v==='servo');U.el('b-servo').style.display=v==='servo'?'flex':'none';
    if(v==='servo'&&!seen&&!K.reduce){seen=true;sph=0;sv=0;sbtn.textContent='Pause';sloop.play()}
    if(v!=='servo'){sloop.pause();sbtn.textContent='Play'}
    U.el('b-rope').style.display=v==='rope'?'flex':'none';if(v==='rope'&&rrun)rloop.play();draw()});
  U.on('R',()=>{const R=U.val('R'),l=U.el('l');l.max=R-25;if(+l.value>R-25)l.value=R-25;draw()});
  U.on('sv',()=>{sloop.pause();sbtn.textContent='Play';sv=U.val('sv');draw()});
  ['m','M','ms'].forEach(k=>U.on(k,draw));
  // run the load along the rope, end to end, like the motors do
  let lPrev=U.val('l'),rrun=!K.reduce,rhold=0;const rbtn=U.el('rplay');
  const rloop=K.loop(cv,dt=>{if(tab!=='rope')return false;const R=U.val('R'),lo=25,hi=R-25;let l=U.val('l');
    if(rhold>0){rhold-=dt;return}if(ldir===0)ldir=1;l+=ldir*150*dt;if(l>=hi){l=hi;ldir=-1;rhold=.7}if(l<=lo){l=lo;ldir=1;rhold=.7}U.setVal('l',l);lPrev=l;draw()},rrun);
  rbtn.textContent=rrun?'Pause':'Run the winch';
  rbtn.addEventListener('click',()=>{rrun=!rloop.playing;if(rrun)rloop.play();else rloop.pause();rbtn.textContent=rrun?'Pause':'Run the winch'});
  U.on('l',()=>{const l=U.val('l');ldir=l>lPrev?1:l<lPrev?-1:ldir;lPrev=l;rrun=false;rloop.pause();rbtn.textContent='Run the winch';draw()});
  K.redraw(draw);draw();
};

/* ---------------------------------------------------------------------
   MAGLEV · method of images for a dipole over a thin conducting plate.
   Lift  F_L / F0 = 1 - 1/sqrt(1 + r^2),  r = v / w,  w = 2 / (mu0 sigma delta)
   (report, closed form); drag from the energy balance F_D v = F_L w,
   so F_D = F_L / r. "Kick" re-runs the report's discrete simulation
   (VP260ImageMethod.m): 200 image pairs, tau = 1 ms, v = 60 m/s, w = 8 m/s.
   --------------------------------------------------------------------- */
const liftFrac=r=>1-1/Math.sqrt(1+r*r);
D['maglev-wake']=function(host,K){
  host.innerHTML=`<div class="demo">
    <div class="demo-top"><span class="label live">Live model</span>${seg('mode','View',[['glide','Glide'],['kick','Kick']],'glide')}</div>
    <canvas data-k="scene" class="cv-wide" role="img" aria-label="Magnet above a conducting plate with its trail of image dipoles"></canvas>
    <div class="legend" data-k="leg1"><span><i style="background:var(--ink)"></i>repelling image</span><span><i style="background:transparent;border:1.5px solid var(--muted);height:8px;width:8px;border-radius:50%"></i>cancelling image</span><span><i style="background:var(--blue)"></i>lift</span><span><i style="background:var(--accent)"></i>drag</span></div>
    <canvas data-k="chart" class="cv-chart" role="img" aria-label="Chart"></canvas>
    <div class="controls" data-k="cg">${slider('r','Speed ratio v / w',0,10,0.05,1.5)}</div>
    <div class="btnrow" data-k="ck" hidden><button class="btn primary" type="button" data-k="kick">Kick it up</button>${seg('damp','Vertical damping',[['0','Off'],['2','On']],'0')}<button class="btn" type="button" data-k="reset">Reset</button></div>
    <div data-k="rg">${readout([['v','Speed over 5 mm Al'],['L','Lift × F₀'],['Dr','Drag × F₀'],['LD','Lift ÷ drag']])}</div>
    <div data-k="rk" hidden>${readout([['z','Height'],['dz','Δ from cruise'],['az','Vertical accel.'],['t','Time']])}</div>
  </div>`;
  const U=bind(host),sc=U.el('scene'),ch=U.el('chart');let mode='glide',phase=0;
  const WAL=2/(1.26e-6*3.77e7*0.005); // 5 mm aluminium: w ≈ 8.42 m/s
  /* ---------- glide ---------- */
  const DA=.2,NP=34;
  function glideScene(){const {c,w,h}=fit(sc),r=U.val('r');
    const ink=css('--ink'),mut=css('--muted'),ln=css('--line'),soft=css('--soft'),blue=css('--blue'),acc=css('--accent'),surf=css('--surface');
    const ux=w/16,uy=h/7,u=Math.min(ux,uy),X=x=>w*0.8+x*u,Y=y=>h*0.5-y*u; // magnet at (0,1); room above it for the lift arrow
    // plate
    c.fillStyle=soft;c.fillRect(0,Y(0),w,Math.max(3,.18*u));c.strokeStyle=ln;c.beginPath();c.moveTo(0,Y(0)+.5);c.lineTo(w,Y(0)+.5);c.stroke();
    // scrolling hatch on the plate shows the motion
    c.save();c.strokeStyle=mut;c.globalAlpha=.35;const sp=.9*u,off=((phase*r*DA*u)%sp+sp)%sp;for(let x=w+sp-off;x>-sp;x-=sp){c.beginPath();c.moveTo(x,Y(0)+1);c.lineTo(x-4,Y(0)+.18*u-1);c.stroke()}c.restore();
    txt(c,'thin aluminium plate',8,Y(0)-6);
    c.save();c.globalAlpha=.55;txt(c,'image wake (field model, inside the plate)',8,h-8);c.restore();
    // image pairs
    for(let n=NP-1;n>=0;n--){const a=(n+phase)*DA,x1=-r*a,x2=-r*(a+DA),y=-(1+a),al=Math.exp(-a/2.6);if(Y(y)>h+8)continue;
      c.save();c.globalAlpha=al;line(c,[[X(x1),Y(y)],[X(x2),Y(y)]],ln,1);
      dot(c,X(x2),Y(y),4.2,surf,mut,1.5);dot(c,X(x1),Y(y),4.2,ink);c.restore()}
    // magnet
    const mx=X(0),my=Y(1),bw=.9*u,bh=.55*u;c.fillStyle=ink;c.fillRect(mx-bw/2,my-bh/2,bw,bh/2);c.fillStyle=surf;c.fillRect(mx-bw/2,my,bw,bh/2);c.strokeStyle=ink;c.lineWidth=1.5;c.strokeRect(mx-bw/2,my-bh/2,bw,bh);
    txt(c,'N',mx,my-bh/4+4,{align:'center',color:surf,weight:600});txt(c,'S',mx,my+bh/4+4,{align:'center',color:ink,weight:600});
    arrow(c,mx+bw/2+8,my,mx+bw/2+8+1.1*u,my,mut,1.2,6);txt(c,'v',mx+bw/2+12+1.1*u,my+4);
    const L=liftFrac(r),Dg=r>0?L/r:0,F=Math.max(12,Math.min(2.2*u,my-bh/2-24));
    arrow(c,mx,my-bh/2,mx,my-bh/2-F*L,blue,3,9);arrow(c,mx-bw/2,my,mx-bw/2-F*Dg,my,acc,3,9);
    if(L>.12)txt(c,'lift',mx+7,Math.max(14,my-bh/2-F*L+10),{color:blue});if(Dg>.08)txt(c,'drag',mx-bw/2-F*Dg,my-8,{color:acc,align:'right'});
    txt(c,r<.3?'slow: each pair cancels itself':r>4?'fast: the wake flattens into a mirror image':'',8,16)}
  function glideChart(){const {c,w,h}=fit(ch),r=U.val('r');const P=plot(c,w,h,{x:[0,10],y:[0,1],xt:[0,2,4,6,8,10],yt:[0,.25,.5,.75,1],yf:t=>t.toFixed(2),xl:'speed ratio v / w',yl:'force × F₀'});
    const pts=f=>Array.from({length:201},(_,i)=>{const x=i/20;return[P.X(x),P.Y(f(x))]});
    P.clip(()=>{line(c,pts(liftFrac),css('--blue'),2.2);line(c,pts(x=>x?liftFrac(x)/x:0),css('--accent'),2.2)});
    const x=P.X(r);line(c,[[x,P.y1],[x,P.y0]],css('--ink'),1);dot(c,x,P.Y(liftFrac(r)),4.5,css('--blue'),css('--surface'));dot(c,x,P.Y(r?liftFrac(r)/r:0),4.5,css('--accent'),css('--surface'))}
  function glideRead(){const r=U.val('r'),L=liftFrac(r),v=r*WAL;U.out('r',fmt(r,2));
    U.set('v',`${fmt(v,1)} m/s · ${Math.round(v*3.6)} km/h`);U.set('L',fmt(L,3));U.set('Dr',r?fmt(L/r,3):'0.000');U.set('LD',r?`${fmt(r,2)} : 1`:'–')}
  /* ---------- kick (report's discrete simulation) ---------- */
  const V=60,W=8,Z0=.1,N=200,TAU=.001,G=9.8;let k,F0;
  function kInit(){k={x:0,z:Z0,vz:0,t:0,X1:new Float64Array(N),X2:new Float64Array(N),Zc:new Float64Array(N),Tc:new Float64Array(N),head:0,hist:[],az:0,damp:+(host.querySelector('[data-seg="damp"] [aria-pressed="true"]')||{dataset:{v:0}}).dataset.v};
    for(let n=0;n<N;n++){k.X1[n]=-n*V*TAU;k.X2[n]=-(n+1)*V*TAU;k.Zc[n]=Z0;k.Tc[n]=-n*TAU}F0=FL();k.hist.push([0,0])}
  function FL(){let F=0;for(let n=0;n<N;n++){const dz=k.z+k.Zc[n]+W*(k.t-k.Tc[n]),d2=dz*dz;
      const r1=Math.sqrt((k.X1[n]-k.x)**2+d2),r2=Math.sqrt((k.X2[n]-k.x)**2+d2);
      F+=(15*d2*dz/r1**7-9*dz/r1**5)-(15*d2*dz/r2**7-9*dz/r2**5)}return F}
  function kStep(){const F=FL();k.az=G*(F-F0)/F0-k.damp*k.vz;k.vz+=k.az*TAU;k.x+=V*TAU;k.z+=k.vz*TAU;k.t+=TAU;
    const i=k.head=(k.head+N-1)%N;k.X1[i]=k.x;k.X2[i]=k.x-V*TAU;k.Zc[i]=k.z;k.Tc[i]=k.t}
  function kickScene(){const {c,w,h}=fit(sc),ink=css('--ink'),mut=css('--muted'),ln=css('--line'),soft=css('--soft'),surf=css('--surface'),blue=css('--blue');
    const u=Math.min(w/1.25,h/.5),X=x=>w*.82+(x-k.x)*u,Y=y=>h*.34-y*u;
    c.fillStyle=soft;c.fillRect(0,Y(0),w,4);txt(c,'plate',8,Y(0)-6);
    const tr=k.hist.slice(-400);line(c,tr.map(([t,dz])=>[X(k.x-(k.t-t)*V),Y(Z0+dz/1000)]),blue,1.5);
    for(let j=0;j<N;j++){const n=(k.head+j)%N,y=-(k.Zc[n]+W*(k.t-k.Tc[n]));const x1=X(k.X1[n]);if(x1<-10)break;const al=Math.exp(-j/30);
      c.save();c.globalAlpha=al;line(c,[[X(k.X1[n]),Y(y)],[X(k.X2[n]),Y(y)]],ln,1);dot(c,X(k.X2[n]),Y(y),3.4,surf,mut,1.2);dot(c,X(k.X1[n]),Y(y),3.4,ink);c.restore()}
    const mx=X(k.x),my=Y(k.z),bw=Math.max(16,.06*u),bh=bw*.6;c.fillStyle=ink;c.fillRect(mx-bw/2,my-bh/2,bw,bh/2);c.fillStyle=surf;c.fillRect(mx-bw/2,my,bw,bh/2);c.strokeStyle=ink;c.lineWidth=1.5;c.strokeRect(mx-bw/2,my-bh/2,bw,bh);
    c.save();c.setLineDash([3,4]);line(c,[[0,Y(Z0)],[w,Y(Z0)]],ln,1);c.restore();txt(c,'cruise height 100 mm',8,Y(Z0)-5);
    txt(c,'60 m/s →',w-8,16,{align:'right'});txt(c,'wake continues 12 m behind',8,h-8)}
  function kickChart(){const {c,w,h}=fit(ch);const t1=Math.max(4,k.t),t0=t1-4;let m=10;k.hist.forEach(p=>{if(p[0]>=t0)m=Math.max(m,Math.abs(p[1]))});m=Math.ceil(m/10)*10;
    const P=plot(c,w,h,{x:[t0,t1],y:[-m,m],xt:ticks(t0,t1,4),yt:ticks(-m,m,4),xf:t=>t.toFixed(1),xl:'time (s)',yl:'height change (mm)'});
    P.clip(()=>line(c,k.hist.filter(p=>p[0]>=t0-.01).map(([t,v])=>[P.X(t),P.Y(v)]),css('--blue'),2))}
  function kickRead(){U.set('z',`${fmt(k.z*1000,1)} mm`);U.set('dz',`${sgn((k.z-Z0)*1000,1)} mm`);U.set('az',`${sgn(k.az,1)} m/s²`);U.set('t',`${fmt(k.t,2)} s`)}
  /* ---------- shared ---------- */
  function draw(){if(mode==='glide'){glideScene();glideChart();glideRead()}else{kickScene();kickChart();kickRead()}}
  const L=K.loop(sc,dt=>{if(mode==='glide'){phase=(phase+dt*1.2)%1;glideScene();return}
    const n=Math.round(dt/TAU);for(let i=0;i<n;i++){kStep();if(i%20===0)k.hist.push([k.t,(k.z-Z0)*1000])}
    if(k.hist.length>3000)k.hist.splice(0,1000);draw();if(K.reduce&&k.t>k.stopAt)return false});
  U.on('r',()=>{glideChart();glideRead();if(!L.playing)glideScene()});
  U.seg('mode',m=>{mode=m;['cg','rg','leg1'].forEach(x=>U.el(x).hidden=m!=='glide');['ck','rk'].forEach(x=>U.el(x).hidden=m!=='kick');
    if(m==='kick'&&!k)kInit();if(m==='kick'&&K.reduce)L.pause();if(m==='glide'&&K.reduce)L.pause();if(!K.reduce)L.play();draw()});
  U.el('kick').addEventListener('click',()=>{if(!k)kInit();k.vz+=.3;k.stopAt=k.t+6;L.play()});
  U.seg('damp',v=>{if(k)k.damp=+v});
  U.el('reset').addEventListener('click',()=>{kInit();draw()});
  K.redraw(draw);draw();
};

/* Size the lab train (report, section 5). n magnets under a chassis of mass M ride on wheels
   that hold them z above the plate. The lift there is n·F0·liftFrac(v/w); once it reaches the
   weight the train floats, at the height where lift = weight (F0 ∝ 1/z⁴). Drag from the
   thin-plate ratio F_D/F_L = w/v, so above lift-off drag × speed = weight × w. */
D['maglev-design']=function(host,K){
  host.innerHTML=`<div class="demo">
    <div class="demo-top"><span class="label live">Live model</span><span class="note">side view · gap and plate drawn larger than scale</span></div>
    <canvas data-k="train" class="cv-train" role="img" aria-label="Side view of the lab train over the conducting plate, with the forces on it"></canvas>
    <div class="controls">
      ${slider('v','Train speed',0,25,0.1,6)}
      ${slider('M','Train mass',50,400,5,100)}${slider('n','Magnets',4,16,2,8)}${slider('m','Magnet moment',0.004,0.03,0.0005,0.01)}
      ${slider('z','Gap on the wheels',0.6,3,0.05,1.35)}${slider('d','Plate thickness',1,10,0.5,5)}
      ${seg('mat','Plate',[['3.77e7','Aluminium'],['5.96e7','Copper']],'3.77e7')}
    </div>
    <div class="btnrow"><button class="btn primary" type="button" data-k="go">Start from rest</button></div>
    ${readout([['v0','Lift-off speed'],['g','Gap now'],['drag','Drag now'],['P','Power now']])}
    <div class="status" data-k="st" role="status"></div>
    <canvas data-k="chart" class="cv-chart short" role="img" aria-label="Lift and drag on the train against speed, with its weight"></canvas>
    <div class="legend"><span><i style="background:var(--blue)"></i>lift on the train</span><span><i style="background:none;border-top:2px dashed var(--blue);height:0;border-radius:0"></i>lift if held at the wheel gap</span><span><i style="background:var(--accent)"></i>drag</span><span><i style="background:var(--ink)"></i>weight</span></div>
  </div>`;
  const U=bind(host),tr=U.el('train'),ch=U.el('chart');let sig=3.77e7;const MU=1.26e-6,G=9.8,VMAX=25,SCROLL=30;
  function calc(){const M=U.val('M')/1000,n=U.val('n'),m=U.val('m'),z=U.val('z')/1000,d=U.val('d')/1000;
    const F0=3*MU*m*m/(32*Math.PI*z**4),w=2/(MU*sig*d),W=M*G,x=W/(n*F0);
    return{M,n,m,z,d,F0,w,W,x,v0:x<1?w*Math.sqrt(1/((1-x)*(1-x))-1):Infinity}}
  // on its wheels (gap z) until the lift there reaches the weight, then it rises until lift = weight
  function at(s,v){const Lz=s.n*s.F0*liftFrac(v/s.w),fl=Lz>=s.W,L=fl?s.W:Lz;
    return{Lz,fl,L,N:s.W-L,gap:fl?s.z*Math.pow(Lz/s.W,.25):s.z,D:v>0?L*s.w/v:0}}
  let phase=0,wa=0,rise=null,ramp=null;
  function drawTrain(){const {c,w,h}=fit(tr),s=calc(),v=U.val('v'),A=at(s,v),nar=w<560;
    const ink=css('--ink'),mut=css('--muted'),ln=css('--line'),soft=css('--soft'),blue=css('--blue'),acc=css('--accent'),surf=css('--surface');
    const q=nar?.7:1.1,GS=nar?7:9,yP=h*.8,dpx=clamp(s.d*1000*2.6*q,4,26),up=rise==null?(A.gap-s.z)*1000:rise,zpx=s.z*1000*GS,gpx=Math.min(nar?48:64,zpx+up*GS);
    // the plate, with a hatch that scrolls past
    const cu=sig>4e7;c.fillStyle=cu?'rgba(201,112,58,.32)':soft;c.fillRect(0,yP,w,dpx);
    line(c,[[0,yP],[w,yP]],mut,1.2);line(c,[[0,yP+dpx],[w,yP+dpx]],ln,1);
    c.save();c.strokeStyle=mut;c.globalAlpha=.4;c.lineWidth=1;const hs=28,ho=((phase%hs)+hs)%hs;
    for(let x=-ho;x<w+hs;x+=hs){c.beginPath();c.moveTo(x,yP+1);c.lineTo(x-Math.min(9,dpx),yP+dpx-1);c.stroke()}c.restore();
    txt(c,`${fmt(s.d*1000,1)} mm ${cu?'copper':'aluminium'} plate`,8,Math.min(h-5,yP+dpx+15));
    // the train
    const Lc=Math.min(w*(nar?.58:.44),440),xc=w*(nar?.58:.56),x0=xc-Lc/2,x1=xc+Lc/2;
    const k=Math.ceil(s.n/2),sp=Lc/k,ms=clamp(Math.cbrt(s.m/.01),.75,1.4),mw=Math.min(26*q*ms,sp*.72),mh=14*q*ms,ct=10*q;
    const mB=yP-gpx,cB=mB-mh,cT=cB-ct;
    // eddy currents under each magnet: stronger with speed, lagging behind at low speed
    if(v>0){const lf=liftFrac(v/s.w);c.save();c.strokeStyle=acc;c.lineWidth=1.4;c.globalAlpha=Math.min(.9,.15+.9*lf);
      for(let i=0;i<k;i++){const ex=x0+sp*(i+.5)-mw*1.1*s.w/(v+s.w),ey=yP+dpx/2,rx=mw*.8,ry=Math.max(1.5,dpx*.3);
        c.beginPath();c.ellipse(ex,ey,rx,ry,0,0,TAU);c.stroke();arrow(c,ex+2,ey-ry,ex-4,ey-ry,acc,1.4,4)}c.restore()}
    for(let i=0;i<k;i++){const mx=x0+sp*(i+.5);c.fillStyle=ink;c.fillRect(mx-mw/2,cB,mw,mh/2);c.fillStyle=surf;c.fillRect(mx-mw/2,cB+mh/2,mw,mh/2);c.strokeStyle=ink;c.lineWidth=1.3;c.strokeRect(mx-mw/2,cB,mw,mh)}
    c.fillStyle=surf;c.strokeStyle=ink;c.lineWidth=1.6;c.fillRect(x0,cT,Lc,ct);c.strokeRect(x0,cT,Lc,ct);
    // support wheels hold the magnets at the set gap until the train lifts off
    const rw=nar?6:8,wy=yP-(gpx-zpx)-rw;
    [[x0,x0-rw-5],[x1,x1+rw+5]].forEach(([xa,xw])=>{line(c,[[xa,cT+ct/2],[xw,wy]],ink,1.8);dot(c,xw,wy,rw,surf,ink,1.6);line(c,[[xw,wy],[xw+rw*Math.cos(wa),wy+rw*Math.sin(wa)]],ink,1.3)});
    // load: one block per 50 g
    const nb=Math.max(1,Math.round(s.M*1000/50)),bw=26*q,bh=14*q,per=4,lx=xc-Lc*.2;
    for(let i=0;i<nb;i++){const row=Math.floor(i/per),inRow=Math.min(per,nb-row*per),bx=lx-inRow*bw/2+(i%per)*bw,by=cT-(row+1)*bh;
      c.fillStyle=soft;c.strokeStyle=mut;c.lineWidth=1;c.fillRect(bx+1,by,bw-2,bh-1);c.strokeRect(bx+1,by,bw-2,bh-1)}
    txt(c,`${U.val('M')} g`,lx,cT-Math.ceil(nb/per)*bh-6,{align:'center',color:ink});
    // mast and metal board; the drive coils sit on both sides of it along the track
    const mxs=xc+Lc*.22,fH=32*q,mH=54*q,fT=cT-mH-fH,fW=Lc*.34,fy=fT+fH/2;
    line(c,[[mxs,cT],[mxs,fT+fH]],ink,2.2);c.fillStyle=surf;c.strokeStyle=ink;c.lineWidth=1.5;c.fillRect(mxs-fW/2,fT,fW,fH);c.strokeRect(mxs-fW/2,fT,fW,fH);
    const cs=46*q,co=((phase%cs)+cs)%cs,win=fW*1.25;c.save();c.strokeStyle=mut;c.lineWidth=1.3;
    for(let x=mxs-win-cs-co;x<mxs+win+cs;x+=cs){const f=1-Math.abs(x-mxs)/win;if(f<=0)continue;c.globalAlpha=.7*Math.sqrt(f);c.beginPath();c.ellipse(x,fy,cs*.24,fH*.75,0,0,TAU);c.stroke()}c.restore();
    txt(c,'···',mxs-win-6,fy+4,{align:'right'});txt(c,'···',Math.min(mxs+win+6,w-18),fy+4);
    txt(c,nar?'drive coils':'drive coils on both sides of the board',mxs,fy-fH*.75-8,{align:'center'});
    // gap, dimensioned on the left
    const dx=x0-2*rw-26,mx0=x0+sp/2-mw/2;line(c,[[mx0-3,mB],[dx-4,mB]],ln,1);line(c,[[dx,mB],[dx,yP]],ink,1.3);line(c,[[dx-4,mB],[dx+4,mB]],ink,1.3);
    txt(c,`${nar?'':'gap '}${fmt(A.gap*1000,2)} mm`,dx+4,mB-6,{align:'right',color:ink,size:10});
    if(!nar)txt(c,`${s.n} magnets, ${k} a side`,x1+2*rw+14,cB+mh);
    // state, top right
    txt(c,`${fmt(v,1)} m/s →`,w-8,16,{align:'right',color:ink});
    txt(c,!isFinite(s.v0)?'too heavy to lift off':v<=0?'at rest on its wheels':A.fl?'floating':'rolling on its wheels',w-8,31,{align:'right',color:A.fl?blue:mut,weight:A.fl?600:400});
    // free-body diagram, top left, forces in units of the weight
    const u=nar?24:38,bx=60,bW=nar?30:44,bH=nar?12:16,bt=28+u,bb=bt+bH;txt(c,'forces on the train',8,14,{color:ink});
    c.fillStyle=surf;c.strokeStyle=ink;c.lineWidth=1.3;c.fillRect(bx-bW/2,bt,bW,bH);c.strokeRect(bx-bW/2,bt,bW,bH);
    if(A.L>.01*s.W){arrow(c,bx,bt,bx,bt-u*A.L/s.W,blue,2.6,8);txt(c,'lift',bx+7,Math.min(bt-u*A.L/s.W+10,bt-3),{color:blue,size:10})}
    arrow(c,bx,bb,bx,bb+u,ink,2.6,8);txt(c,'weight',bx+7,bb+u-2,{color:ink,size:10});
    if(A.N>.01*s.W){const qn=Math.max(6,u*A.N/s.W/2);[-1,1].forEach(sd=>arrow(c,bx+sd*bW*.36,bb+qn,bx+sd*bW*.36,bb,mut,1.6,5));txt(c,'wheels',bx-bW*.36-4,bb+qn+11,{size:10,align:'right'})}
    if(A.D>.01*s.W){const Ld=Math.min(u*A.D/s.W,bx-bW/2-6);arrow(c,bx-bW/2,bt+bH/2,bx-bW/2-Ld,bt+bH/2,acc,2.6,8);txt(c,'drag',bx-bW/2-Ld,bt-4,{color:acc,size:10})}}
  function drawChart(){const s=calc(),v=U.val('v'),A=at(s,v),{c,w,h}=fit(ch),Fm=s.n*s.F0,blue=css('--blue'),acc=css('--accent'),ink=css('--ink');
    const ymax=Math.max(s.W*1.8,Math.min(Fm*liftFrac(VMAX/s.w)*1.08,s.W*4));
    const P=plot(c,w,h,{x:[0,VMAX],y:[0,ymax],xt:ticks(0,VMAX,5),yt:ticks(0,ymax,4),yf:t=>t>=10?t.toFixed(0):t.toFixed(1),xl:'speed (m/s)',yl:'force (N)'});
    const pts=f=>Array.from({length:251},(_,i)=>{const x=VMAX*i/250;return[P.X(x),P.Y(f(x))]});
    P.clip(()=>{line(c,pts(x=>Fm*liftFrac(x/s.w)),blue,1.4,[5,4]);line(c,pts(x=>at(s,x).L),blue,2.4);line(c,pts(x=>at(s,x).D),acc,2.2);line(c,[[P.x0,P.Y(s.W)],[P.x1,P.Y(s.W)]],ink,1.2,[6,4])});
    txt(c,`weight ${fmt(s.W,2)} N`,P.x1-4,P.Y(s.W)-6,{align:'right',color:ink});
    if(isFinite(s.v0)&&s.v0<=VMAX){const x=P.X(s.v0);line(c,[[x,P.y1],[x,P.y0]],css('--muted'),1,[3,3]);txt(c,'lift-off',x+5,P.y1+12)}
    const x=P.X(v);line(c,[[x,P.y1],[x,P.y0]],ink,1);dot(c,x,P.Y(A.L),4.5,blue,css('--surface'));if(A.D<ymax)dot(c,x,P.Y(A.D),4.5,acc,css('--surface'))}
  function outs(){const s=calc(),v=U.val('v'),A=at(s,v);
    U.out('v',`${fmt(v,1)} m/s`);U.out('M',`${U.val('M')} g`);U.out('n',String(U.val('n')));U.out('m',`${fmt(U.val('m'),4)} A·m²`);U.out('z',`${fmt(U.val('z'),2)} mm`);U.out('d',`${fmt(U.val('d'),1)} mm`);
    U.set('v0',isFinite(s.v0)?`${fmt(s.v0,2)} m/s`:'never');U.set('g',`${fmt(A.gap*1000,2)} mm`);U.set('drag',`${fmt(A.D,2)} N`);U.set('P',`${fmt(A.D*v,1)} W`);
    const st=U.el('st');st.className='status';
    if(!isFinite(s.v0)){st.className='status bad';st.textContent=`Too heavy: even at infinite speed the ${s.n} magnets lift only ${fmt(s.n*s.F0,2)} N, less than the ${fmt(s.W,2)} N weight. Add magnets, use stronger ones or set the wheels for a smaller gap.`}
    else if(v<=0)st.textContent=`At rest on its wheels. It lifts off at ${fmt(s.v0,2)} m/s, when the eddy currents carry the whole ${fmt(s.W,2)} N weight: ${fmt(s.x*100,1)}% of the most these magnets can lift at this gap.`;
    else if(!A.fl)st.textContent=`Rolling on its wheels: the magnets carry ${Math.round(A.L/s.W*100)}% of the weight and the wheels the rest. It lifts off at ${fmt(s.v0,2)} m/s.`;
    else st.textContent=`Floating ${fmt((A.gap-s.z)*1000,2)} mm higher than on its wheels. The lift now equals the weight, so the drag is weight × w ÷ v and falls as the train speeds up; the power stays at weight × w = ${fmt(s.W*s.w,1)} W.`}
  function update(){outs();drawChart();if(!loop.playing)rise=null;drawTrain()}
  const loop=K.loop(tr,dt=>{const s=calc();
    if(ramp){ramp.t+=dt;const f=Math.min(1,ramp.t/ramp.T);U.setVal('v',(ramp.to*f).toFixed(1));if(f>=1)ramp=null;outs();drawChart()}
    const v=U.val('v'),A=at(s,v),up=(A.gap-s.z)*1000;rise=rise==null?up:rise+(up-rise)*(1-Math.exp(-dt/.15));
    phase+=v*SCROLL*dt;if(!A.fl)wa+=v*SCROLL*dt/6;drawTrain()});
  // from rest to the set speed at the report's 1.7 m/s² (4.3 m/s in 2.5 s)
  U.el('go').addEventListener('click',()=>{const s=calc(),cur=U.val('v'),to=cur>.5?cur:isFinite(s.v0)?Math.min(VMAX,Math.max(2,s.v0*1.5)):10;
    if(K.reduce){U.setVal('v',to.toFixed(1));update();return}ramp={t:0,T:clamp(to/1.7,1.2,6),to};U.setVal('v',0);rise=0;outs();drawChart();loop.play()});
  ['v','M','n','m','z','d'].forEach(k=>U.on(k,()=>{if(k==='v')ramp=null;update()}));
  U.seg('mat',v=>{sig=+v;update()});K.redraw(update);update();
};

/* ---------------------------------------------------------------------
   ROLLERCOASTER · loops from the report.
   §2 Flip Flap: circle r = 3.81 m entered at 15.65 m/s.
   §4 Kanonen: the fitted curve x = a(C(t) - c), y = b(S(t) - d) + h,
      t in [0, √2], mirrored about the top (a = 23.462716, b = 22.169594,
      c = 0.528818979, d = 0.71397220, h = 11.220002; C, S Fresnel integrals).
   §5 constant normal acceleration: dθ/ds = aₙ / v², v0 = 15 m/s, aₙ = 2g.
   Felt through the seat (normal): G = (v² κ + g cos θ) / g.
   Your loop: θ(s) = π (s/S)^(p+1) up to the top, mirrored for the way down,
      so the curvature grows as s^p (p = 0 a circle, p = 1 a clothoid),
      scaled to the chosen height and stretched sideways by the width factor.
   --------------------------------------------------------------------- */
const RC=(function(){let cache=null;const g=9.81,ds=0.02;
  function resample(P){const out=[P[0]];let need=ds,cur=P[0];
    for(let i=1;i<P.length;i++){let a=cur;const b=P[i];let seg=Math.hypot(b[0]-a[0],b[1]-a[1]);
      while(seg>=need){const f=need/seg,q=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];out.push(q);a=q;seg=Math.hypot(b[0]-a[0],b[1]-a[1]);need=ds}
      need-=seg;cur=b}return out}
  function track(raw,entry,exit,name){const P=resample(raw),n=P.length,x=new Float64Array(n),y=new Float64Array(n),th=new Float64Array(n),k=new Float64Array(n);
    for(let i=0;i<n;i++){x[i]=P[i][0];y[i]=P[i][1]}
    for(let i=0;i<n;i++){const a=Math.max(0,i-1),b=Math.min(n-1,i+1);th[i]=Math.atan2(y[b]-y[a],x[b]-x[a])}
    for(let i=1;i<n;i++){while(th[i]-th[i-1]>Math.PI)th[i]-=TAU;while(th[i]-th[i-1]<-Math.PI)th[i]+=TAU}
    for(let i=0;i<n;i++){const a=Math.max(0,i-2),b=Math.min(n-1,i+2);k[i]=(th[b]-th[a])/((b-a)*ds)}
    // exact zero curvature on the straights (finite differences smear the corner)
    let sE=0,sX=0,d=1e9,dx=1e9;for(let i=0;i<n;i++){const e=Math.hypot(x[i]-entry[0],y[i]-entry[1]);if(e<d&&i<n/2){d=e;sE=i}const f=Math.hypot(x[i]-exit[0],y[i]-exit[1]);if(f<dx&&i>n/2){dx=f;sX=i}}
    for(let i=0;i<sE;i++){k[i]=0;th[i]=0}for(let i=sX+1;i<n;i++){k[i]=0;th[i]=th[sX]}
    return{name,x,y,th,k,n,iE:sE,iX:sX,ds}}
  const at=(T,A,s)=>A[clamp(Math.round(s/ds),0,T.n-1)];
  function build(){
    // circle (Flip Flap Railway)
    const r=3.81,c=[];for(let x=-9;x<0;x+=.01)c.push([x,0]);for(let a=0;a<=TAU+1e-9;a+=.0004)c.push([r*Math.sin(a),r-r*Math.cos(a)]);for(let x=.01;x<=9;x+=.01)c.push([x,0]);
    const circle=track(c,[0,0],[0,0],'circle');
    // Kanonen fit
    const A=23.462716,c0=0.528818979,B=22.169594,d0=0.71397220,H=11.220002,M=20000,T=Math.SQRT2,half=[];let C=0,S=0;
    for(let i=0;i<=M;i++){if(i){const tm=T*(i-.5)/M,dt=T/M;C+=Math.cos(Math.PI*tm*tm/2)*dt;S+=Math.sin(Math.PI*tm*tm/2)*dt}half.push([A*(C-c0),B*(S-d0)+H])}
    const xt=half[M][0],e0=half[0],kn=[];for(let x=e0[0]-12;x<e0[0];x+=.01)kn.push([x,e0[1]]);half.forEach(p=>kn.push(p));
    for(let i=M-1;i>=0;i--)kn.push([2*xt-half[i][0],half[i][1]]);const ex=[2*xt-e0[0],e0[1]];for(let x=ex[0]+.01;x<=ex[0]+12;x+=.01)kn.push([x,ex[1]]);
    const kan=track(kn,e0,ex,'kanonen');
    // constant normal acceleration (report §5): integrate until the loop closes
    const v0=15,an=2*g,q=[];for(let x=-9;x<0;x+=.01)q.push([0+x,0]);let x=0,y=0,th=0;const h=.002;
    while(th<TAU){const k=an/(v0*v0-2*g*y);th+=k*h;x+=Math.cos(th)*h;y+=Math.sin(th)*h;q.push([x,y])}
    const qe=[x,y];for(let z=.01;z<=9;z+=.01)q.push([qe[0]+z,qe[1]]);
    const con=track(q,[0,0],qe,'constant');
    return{circle,kan,con}}
  function custom(p,H,ax){const M=6000,half=[[0,0]];let x=0,y=0;
    for(let i=1;i<=M;i++){const t=(i-.5)/M,th=Math.PI*Math.pow(t,p+1);x+=Math.cos(th)/M;y+=Math.sin(th)/M;half.push([x,y])}
    const k=H/y,xt=x*k*ax,pts=[];for(let z=-9;z<0;z+=.01)pts.push([z,0]);half.forEach(([a,b])=>pts.push([a*k*ax,b*k]));
    for(let i=M-1;i>=0;i--)pts.push([2*xt-half[i][0]*k*ax,half[i][1]*k]);const ex=[2*xt,0];for(let z=.01;z<=9;z+=.01)pts.push([ex[0]+z,0]);
    return track(pts,[0,0],ex,'custom')}
  return{get:()=>cache||(cache=build()),custom,at,g,ds}})();

/* single rider through one loop: returns time series, entry aligned at t = 0 */
function rideLoop(T,v0,pre,post){const g=RC.g,ds=T.ds,y0=T.y[T.iE],sE=T.iE*ds,sX=T.iX*ds,dt=.002;
  let s=sE-v0*pre,t=-pre;const out={t:[],s:[],G:[],v:[]};
  while(s<sX+post*v0&&out.t.length<20000){const i=clamp(Math.round(s/ds),0,T.n-1),v2=v0*v0-2*g*(T.y[i]-y0);if(v2<=0)break;const v=Math.sqrt(v2);
    out.t.push(t);out.s.push(s);out.v.push(v);out.G.push((v2*T.k[i]+g*Math.cos(T.th[i]))/g);s+=v*dt;t+=dt}
  return out}

D['coaster-loops']=function(host,K){
  host.innerHTML=`<div class="demo">
    <div class="demo-top"><span class="label live">Live model</span><span class="note">side views to scale · one rider each</span></div>
    <canvas data-k="tr" class="cv-loops" role="img" aria-label="The three loops from the report and your own loop, side by side at real scale with a rider on each"></canvas>
    <div class="legend"><span><i style="background:var(--c3)"></i>Circle · Flip Flap 1895</span><span><i style="background:var(--blue)"></i>Clothoid · Kanonen fit</span><span><i style="background:var(--accent)"></i>Constant aₙ = 2 g</span><span><i style="background:var(--good)"></i>Your loop</span></div>
    <canvas data-k="ch" class="cv-chart" role="img" aria-label="g-force felt through the seat against time for each loop"></canvas>
    <div class="controls"><div class="ctl"><span class="ctl-l"><span>Animation</span></span><div class="btnrow"><button class="btn" type="button" data-k="pp">Pause</button></div></div>${slider('t','Time from loop entry',-0.15,6,0.01,-0.15)}</div>
    <p class="ctl-head">Shape your loop</p>
    <div class="controls">${slider('lp','Shape',0,2,0.05,0.5)}${slider('lh','Height',5,30,0.5,12)}${slider('lw','Width',0.6,1.4,0.02,0.9)}${slider('lv','Speed over the top',3,16,0.1,9)}</div>
    <div style="overflow-x:auto"><table class="mini"><thead><tr><th>Loop</th><th>Entry speed</th><th>Jump at entry</th><th>Peak</th><th>At the top</th><th>Fastest change</th></tr></thead><tbody data-k="tb"></tbody></table></div>
  </div>`;
  const U=bind(host),cv=U.el('tr'),ch=U.el('ch'),tS=U.el('t'),pp=U.el('pp');
  const T=RC.get(),g=RC.g;
  const kTopY=Math.max(...T.kan.y),kanV=Math.sqrt(8.43*8.43+2*g*(kTopY-T.kan.y[T.kan.iE])); // crosses the top at 8.43 m/s, the report's front-seat speed
  const L=[{T:T.circle,v0:15.65,col:'--c3',name:'Circle',sub:'r = 3.81 m'},{T:T.kan,v0:kanV,col:'--blue',name:'Clothoid',sub:'Kanonen fit'},{T:T.con,v0:15,col:'--accent',name:'Constant aₙ',sub:'2 g, our design'},{col:'--good',name:'Your loop',sub:''}];
  function stats(o){const r=o.r,n=r.t.length;let i0=r.t.findIndex(t=>t>=0),pk=-9,top=0,ymax=-1e9,rate=0,inst=false;
    for(let i=0;i<n;i++){pk=Math.max(pk,r.G[i]);const y=RC.at(o.T,o.T.y,r.s[i]);if(y>ymax){ymax=y;top=r.G[i]}if(i){const d=Math.abs(r.G[i]-r.G[i-1]);if(d>.25)inst=true;else rate=Math.max(rate,d/.002)}}
    o.jump=r.G[Math.min(n-1,i0+2)]-r.G[Math.max(0,i0-2)];o.pk=pk;o.top=top;o.rate=inst?'instant':`${fmt(rate,1)} g/s`}
  let tEnd=0;
  function yours(){const Y=L[3],p=U.val('lp'),H=U.val('lh'),vt=U.val('lv');Y.T=RC.custom(p,H,U.val('lw'));Y.v0=Math.sqrt(vt*vt+2*g*H);Y.sub=`${fmt(H,1)} m tall`;Y.r=rideLoop(Y.T,Y.v0,.15,.15);stats(Y);
    U.out('lp',p<.03?'circle':Math.abs(p-1)<.03?'clothoid':`p = ${fmt(p,2)}, ${p<1?'rounder':'sharper top'}`);U.out('lh',`${fmt(H,1)} m`);U.out('lw',`× ${fmt(U.val('lw'),2)}`);U.out('lv',`${fmt(vt,1)} m/s`);
    tEnd=Math.max(...L.map(o=>o.r.t[o.r.t.length-1]));tS.max=tEnd.toFixed(2);if(t>tEnd)t=tEnd;
    U.el('tb').innerHTML=L.map(o=>`<tr><td><span style="color:var(${o.col})">●</span> ${o.name}</td><td class="num">${fmt(o.v0,1)} m/s</td><td class="num">${sgn(o.jump,2)} g</td><td class="num">${fmt(o.pk,2)} g</td><td class="num">${fmt(o.top,2)} g</td><td class="num">${o.rate}</td></tr>`).join('')}
  L.slice(0,3).forEach(o=>{o.r=rideLoop(o.T,o.v0,.15,.15);stats(o)});
  let t=-.15;yours();const sAt=(o,t)=>{const r=o.r,i=clamp(Math.round((t-r.t[0])/.002),0,r.t.length-1);return i};
  function draw(){U.out('t',`${t>=0?'+':'−'}${fmt(Math.abs(t),2)} s`);
    const {c,w,h}=fit(cv),ink=css('--ink'),mut=css('--muted'),ln=css('--line');
    // layout: entry heights aligned, loops side by side
    const boxes=L.map(o=>{const Tk=o.T,y0=Tk.y[Tk.iE];let x0=1e9,x1=-1e9,y1=0;const a=Math.max(0,Tk.iE-Math.round(3.5/Tk.ds)),b=Math.min(Tk.n-1,Tk.iX+Math.round(3.5/Tk.ds));
      for(let i=a;i<=b;i+=5){x0=Math.min(x0,Tk.x[i]);x1=Math.max(x1,Tk.x[i]);y1=Math.max(y1,Tk.y[i]-y0)}return{a,b,x0,x1,y0,y1}});
    const gap=2.5,pad=10,lab=30,rows=w<560?[[0,1],[2,3]]:[[0,1,2,3]],rh=h/rows.length;
    const Wr=rows.map(r=>r.reduce((s,j)=>s+boxes[j].x1-boxes[j].x0,0)+gap*(r.length-1)),Hr=rows.map(r=>Math.max(...r.map(j=>boxes[j].y1)));
    const sc=Math.min(...rows.map((r,i)=>Math.min((w-2*pad)/Wr[i],(rh-pad-lab-14)/Hr[i])));
    rows.forEach((r,ri)=>{let ox=(w-Wr[ri]*sc)/2;const base=rh*(ri+1)-lab;r.forEach(j=>{const o=L[j],b=boxes[j],Tk=o.T,X=x=>ox+(x-b.x0)*sc,Y=y=>base-(y-b.y0)*sc,col=css(o.col);
      c.strokeStyle=ln;c.lineWidth=1;c.beginPath();c.moveTo(X(b.x0)-4,base+3);c.lineTo(X(b.x1)+4,base+3);c.stroke();
      const pts=[];for(let i=b.a;i<=b.b;i+=3)pts.push([X(Tk.x[i]),Y(Tk.y[i])]);line(c,pts,col,2.2);
      txt(c,o.name,X((b.x0+b.x1)/2),base+16,{align:'center',color:ink,size:11.5});txt(c,o.sub,X((b.x0+b.x1)/2),base+28,{align:'center',size:10.5});
      const i=sAt(o,t),s=o.r.s[i],k=clamp(Math.round(s/Tk.ds),0,Tk.n-1),px=X(Tk.x[k]),py=Y(Tk.y[k]),th=Tk.th[k],ix=-Math.sin(th),iy=-Math.cos(th);
      dot(c,px+ix*5,py+iy*5,5.5,col,css('--surface'),2);
      const G=o.r.G[i];txt(c,`${fmt(G,1)} g`,px+ix*21,py+iy*21+4,{align:'center',color:ink,weight:500});
      ox+=(b.x1-b.x0+gap)*sc})});
    // chart
    const gHi=Math.max(8,Math.ceil(Math.max(...L.map(o=>o.pk))/2)*2),gLo=Math.min(-1,Math.floor(Math.min(...L.map(o=>Math.min(...o.r.G)))));
    const C=fit(ch),P=plot(C.c,C.w,C.h,{x:[-.15,tEnd],y:[gLo,gHi],xt:ticks(0,tEnd,6),yt:ticks(Math.ceil(gLo/2)*2,gHi,5),xf:v=>v.toFixed(1),yf:v=>v+' g',xl:'time from loop entry (s)',yl:'felt through the seat'});
    P.clip(()=>{line(C.c,[[P.X(0),P.y1],[P.X(0),P.y0]],ln,1,[3,3]);L.forEach(o=>{const r=o.r,pts=[];for(let i=0;i<r.t.length;i+=3)pts.push([P.X(r.t[i]),P.Y(r.G[i])]);line(C.c,pts,css(o.col),2)})});
    const x=P.X(t);line(C.c,[[x,P.y1],[x,P.y0]],ink,1);L.forEach(o=>{const i=sAt(o,t);dot(C.c,x,P.Y(o.r.G[i]),4,css(o.col),css('--surface'))})}
  let hold=0;
  const loop=K.loop(cv,dt=>{if(t>=tEnd){hold+=dt;if(hold>1.2){hold=0;t=-.15}}else t=Math.min(tEnd,t+dt);tS.value=t;draw()});
  const sync=()=>{pp.textContent=loop.playing?'Pause':'Play'};sync();
  pp.addEventListener('click',()=>{loop.playing?loop.pause():loop.play();sync()});
  U.on('t',()=>{t=+tS.value;loop.pause();sync();draw()});
  ['lp','lh','lw','lv'].forEach(k=>U.on(k,()=>{yours();draw()}));
  K.redraw(draw);draw();
};

D['coaster-seat']=function(host,K){
  host.innerHTML=`<div class="demo">
    <div class="demo-top"><span class="label live">Live model</span><span class="note">Kanonen fit · 20 point masses, 9.5 m train</span></div>
    <canvas data-k="tr" class="cv-wide" role="img" aria-label="The Kanonen loop with the train; the chosen seat is highlighted"></canvas>
    <canvas data-k="tc" class="cv-chart" role="img" aria-label="g-force felt by the chosen seat against time, with the front and back seats for comparison" style="cursor:pointer"></canvas>
    <div class="legend"><span><i style="background:var(--accent)"></i>chosen seat</span><span><i style="background:var(--muted)"></i>front seat</span><span><i style="background:repeating-linear-gradient(90deg,var(--muted) 0 4px,transparent 4px 7px)"></i>back seat</span></div>
    <canvas data-k="ch" class="cv-chart" role="img" aria-label="g-force at the top of the loop for each seat" style="cursor:pointer"></canvas>
    <div class="legend"><span><i style="background:var(--accent)"></i>felt through the seat (negative = lifted against the restraint)</span><span><i style="background:var(--muted)"></i>|a| / g, the report's measure</span></div>
    <div class="controls">${slider('seat','Seat',1,20,1,10)}<div class="ctl"><span class="ctl-l"><span>Animation</span></span><div class="btnrow"><button class="btn" type="button" data-k="pp">Pause</button></div></div>${slider('t','Time from loop entry',0,6,0.01,0)}</div>
    ${readout([['pk','Peak in the loop'],['G','Felt at the top'],['v','Speed over the top'],['A','|a| / g at the top']])}
  </div>`;
  const U=bind(host),cv=U.el('tr'),tc=U.el('tc'),ch=U.el('ch'),pp=U.el('pp'),tS=U.el('t');
  const T=RC.get().kan,g=RC.g,ds=T.ds,N=20,SP=.5;
  let iTop=0;for(let i=0;i<T.n;i++)if(T.y[i]>T.y[iTop])iTop=i;const sTop=iTop*ds,kTop=T.k[iTop];
  const Y=s=>RC.at(T,T.y,s),SIN=s=>Math.sin(RC.at(T,T.th,s));
  const U_=sf=>{let u=0;for(let j=0;j<N;j++)u+=g*Y(sf-j*SP);return u/N};
  function pass(E){let t=0,s=sTop;while(s<sTop+(N-1)*SP){const v2=2*(E-U_(s));if(v2<=0)return 1e9;s+=Math.sqrt(v2)*.002;t+=.002}return t}
  let lo=U_(sTop)+.01,hi=lo+2000;for(let i=0;i<50;i++){const m=(lo+hi)/2;pass(m)>1.3?lo=m:hi=m}const E=(lo+hi)/2;
  const seats=Array.from({length:N},(_,j)=>{const sf=sTop+j*SP,v2=2*(E-U_(sf));let st=0;for(let q=0;q<N;q++)st+=SIN(sf-q*SP);const at=-g*st/N,an=v2*kTop;
    return{v:Math.sqrt(v2),at,felt:(an-g)/g,A:Math.hypot(an,at)/g}});
  // the whole run: one speed for the rigid train, felt g for every seat at every step (t = 0 when the front seat enters the loop)
  const dt=.002,sE=T.iE*ds,s0=sE-1,s1=T.iX*ds+(N-1)*SP+1,run={t:[],sf:[],v:[]};
  {let s=s0,t=0;while(s<s1&&run.t.length<20000){const v=Math.sqrt(Math.max(1e-6,2*(E-U_(s))));run.t.push(t);run.sf.push(s);run.v.push(v);s+=v*dt;t+=dt}}
  const nK=run.t.length,kE=Math.max(0,run.sf.findIndex(s=>s>=sE)),tSh=run.t[kE];for(let k=0;k<nK;k++)run.t[k]-=tSh;
  const tA=run.t[0],tB=run.t[nK-1],kAt=t=>clamp(Math.round((t-tA)/dt),0,nK-1);
  const GS=seats.map((_,q)=>{const a=new Float32Array(nK);for(let k=0;k<nK;k++){const i=clamp(Math.round((run.sf[k]-q*SP)/ds),0,T.n-1);a[k]=(run.v[k]*run.v[k]*T.k[i]+g*Math.cos(T.th[i]))/g}return a});
  seats.forEach((st,q)=>{let m=-9;for(let k=0;k<nK;k++)m=Math.max(m,GS[q][k]);st.pk=m;st.kTop=clamp(run.sf.findIndex(s=>s>=sTop+q*SP),0,nK-1)});
  tS.min=tA.toFixed(2);tS.max=tB.toFixed(2);
  let t=tA,hold=0,QP=null,TP=null;
  function draw(){const j=U.val('seat')-1,st=seats[j],k=kAt(t),sf=run.sf[k],v=run.v[k],Gn=GS[j][k];
    U.out('seat',`${j+1}${j===0?' · front':j===N-1?' · back':j===9||j===10?' · middle':''}`);U.out('t',`${t>=0?'+':'−'}${fmt(Math.abs(t),2)} s`);
    U.set('pk',`${fmt(st.pk,2)} g`);U.set('G',`${sgn(st.felt,2)} g`);U.set('v',`${fmt(st.v,2)} m/s`);U.set('A',`${fmt(st.A,2)} g`);
    const {c,w,h}=fit(cv),ink=css('--ink'),mut=css('--muted'),ln=css('--line'),acc=css('--accent'),surf=css('--surface');
    const a=Math.max(0,T.iE-Math.round(6/ds)),b=Math.min(T.n-1,T.iX+Math.round(6/ds));let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=a;i<=b;i+=5){x0=Math.min(x0,T.x[i]);x1=Math.max(x1,T.x[i]);y0=Math.min(y0,T.y[i]);y1=Math.max(y1,T.y[i])}
    const sc=Math.min((w-20)/(x1-x0),(h-36)/(y1-y0)),ox=(w-(x1-x0)*sc)/2,X=x=>ox+(x-x0)*sc,Yp=y=>h-14-(y-y0)*sc;
    const pts=[];for(let i=a;i<=b;i+=3)pts.push([X(T.x[i]),Yp(T.y[i])]);line(c,pts,mut,2.2);
    c.save();c.setLineDash([2,4]);line(c,[[X(x0),Yp(T.y[iTop])],[X(x1),Yp(T.y[iTop])]],ln,1);c.restore();txt(c,'top',X(x1),Yp(T.y[iTop])-5,{align:'right'});
    const P=[];for(let q=0;q<N;q++){const s=sf-q*SP,i=clamp(Math.round(s/ds),0,T.n-1),th=T.th[i];P.push([X(T.x[i])-Math.sin(th)*4,Yp(T.y[i])-Math.cos(th)*4,th])}
    line(c,P,ink,3);P.forEach((p,q)=>{if(q!==j)dot(c,p[0],p[1],q===0?4:3,q===0?ink:surf,ink,1.2)});dot(c,P[j][0],P[j][1],6.5,acc,surf,2);
    const pj=P[j];txt(c,`${fmt(Gn,1)} g`,pj[0]-Math.sin(pj[2])*20,pj[1]-Math.cos(pj[2])*20+4,{align:'center',color:ink,weight:500});
    txt(c,`train speed ${fmt(v,1)} m/s`,8,16,{color:ink});
    // felt g against time for the chosen seat, with the front and back seats
    const C2=fit(tc),R=TP=plot(C2.c,C2.w,C2.h,{x:[tA,tB],y:[-.5,4.5],xt:ticks(0,tB,6),yt:[0,1,2,3,4],xf:v=>v.toFixed(1),yf:v=>v+' g',xl:'time from loop entry (s)',yl:'felt through the seat, over time'});
    const ser=(A,col,lw,dash)=>{const q=[];for(let i=0;i<nK;i+=3)q.push([R.X(run.t[i]),R.Y(A[i])]);q.push([R.X(run.t[nK-1]),R.Y(A[nK-1])]);line(C2.c,q,col,lw,dash)};
    R.clip(()=>{line(C2.c,[[R.x0,R.Y(0)],[R.x1,R.Y(0)]],mut,1);ser(GS[0],mut,1.4);ser(GS[N-1],mut,1.4,[5,4]);ser(GS[j],acc,2.4)});
    const cx=R.X(t),cy=R.Y(Gn),rt=cx>R.x1-70,kt=st.kTop,tx=R.X(run.t[kt]),ty=R.Y(GS[j][kt]);dot(C2.c,tx,ty,3.5,surf,acc,2);if(Math.abs(cx-tx)>44)txt(C2.c,'top',tx,ty-9,{align:'center',color:ink,size:11});
line(C2.c,[[cx,R.y1],[cx,R.y0]],ink,1);dot(C2.c,cx,cy,5,acc,surf,2);
    txt(C2.c,`${sgn(Gn,2)} g`,cx+(rt?-9:9),cy-9,{align:rt?'right':'left',color:ink,weight:500});
    // felt g at the top, seat by seat
    const C=fit(ch),Q=QP=plot(C.c,C.w,C.h,{x:[.5,N+.5],y:[-.5,1.75],xt:[1,5,10,15,20],yt:[-.5,0,.5,1,1.5],xf:v=>C.w<520?String(v):v===1?'1 front':v===20?'20 back':String(v),yf:v=>v.toFixed(1)+' g',xl:C.w<520?'seat (1 = front, 20 = back)':'seat',yl:'at the top of the loop, seat by seat'});
    Q.clip(()=>{line(C.c,[[Q.x0,Q.Y(0)],[Q.x1,Q.Y(0)]],mut,1);line(C.c,seats.map((s,q)=>[Q.X(q+1),Q.Y(s.A)]),mut,2,[5,4]);line(C.c,seats.map((s,q)=>[Q.X(q+1),Q.Y(s.felt)]),acc,2.2);
      seats.forEach((s,q)=>dot(C.c,Q.X(q+1),Q.Y(s.felt),q===j?5.5:2.5,acc,q===j?surf:null,2))});
    line(C.c,[[Q.X(j+1),Q.y1],[Q.X(j+1),Q.y0]],ink,1)}
  const loop=K.loop(cv,d=>{if(t>=tB){hold+=d;if(hold>.8){hold=0;t=tA}}else t=Math.min(tB,t+d);tS.value=t;draw()});
  const sync=()=>{pp.textContent=loop.playing?'Pause':'Play'};sync();
  const toTop=()=>{t=run.t[seats[U.val('seat')-1].kTop];tS.value=t};
  pp.addEventListener('click',()=>{loop.playing?loop.pause():loop.play();sync()});
  U.on('seat',()=>{if(!loop.playing)toTop();draw()});
  U.on('t',()=>{t=+tS.value;loop.pause();sync();draw()});
  ch.addEventListener('pointerdown',e=>{if(!QP)return;const r=ch.getBoundingClientRect(),q=clamp(Math.round(.5+(e.clientX-r.left-QP.x0)/(QP.x1-QP.x0)*N),1,N);U.setVal('seat',q);if(!loop.playing)toTop();draw()});
  tc.addEventListener('pointerdown',e=>{if(!TP)return;const r=tc.getBoundingClientRect();t=clamp(tA+(e.clientX-r.left-TP.x0)/(TP.x1-TP.x0)*(tB-tA),tA,tB);tS.value=t;loop.pause();sync();draw()});
  if(K.reduce)toTop();K.redraw(draw);draw();
};

/* ---------------------------------------------------------------------
   ROLLERCOASTER · the report's point-mass train (§4.6, Figure 7), drawn
   after Sihao's sketch. s is distance along the track from the top of the
   Kanonen fit, positive in the direction of travel; the train's position is
   the s of its front, so the end is at s - 9.5. n masses M/n sit 9.5/(n-1)
   apart; each feels gravity along the track, -g sin θ, and the rigid train
   takes their average (Eq. 24). As n grows the sum becomes the integral,
   which is simply -g (y_front - y_end) / 9.5. Speed from energy of the
   continuous train, calibrated like the next model: 1.3 s for the train to
   pass the top.
   --------------------------------------------------------------------- */
D['coaster-chain']=function(host,K){
  host.innerHTML=`<div class="demo">
    <div class="demo-top"><span class="label live">Live model</span><span class="note">Kanonen fit · 9.5 m train · slowed 3×</span></div>
    <canvas data-k="cv" class="cv-wide cv-chain" role="img" aria-label="The top of the Kanonen loop with the train as a chain of point masses, each with the pull of gravity along the track"></canvas>
    <canvas data-k="ch" class="cv-chart" role="img" aria-label="The train's acceleration along the track against its position, from n point masses and from the continuous train, with its speed"></canvas>
    <div class="legend"><span><i style="background:var(--accent)"></i>from n point masses</span><span><i style="background:var(--muted)"></i>continuous train (n → ∞)</span><span><i style="background:repeating-linear-gradient(90deg,var(--blue) 0 4px,transparent 4px 7px)"></i>speed, right axis</span></div>
    <div class="controls">${slider('n','Point masses n',2,40,1,10)}${slider('sf','Train position: its front at s',-3,12.5,.01,-3)}</div>
    <div class="btnrow" style="margin-top:10px"><button class="btn primary" type="button" data-k="pp">Pause</button></div>
    ${readout([['ds','Spacing Δs'],['an','Train a_t, n masses'],['ac','Train a_t, continuous'],['v','Train speed']])}
  </div>`;
  const U=bind(host),cv=U.el('cv'),ch=U.el('ch'),pp=U.el('pp'),sS=U.el('sf');
  const T=RC.get().kan,g=RC.g,ds=T.ds,L=9.5,S0=-3,S1=12.5,SLOW=1/3;
  let iTop=0;for(let i=0;i<T.n;i++)if(T.y[i]>T.y[iTop])iTop=i;
  const ix=s=>clamp(Math.round(s/ds)+iTop,0,T.n-1),Yh=s=>T.y[ix(s)],TH=s=>T.th[ix(s)];
  const aOne=s=>-g*Math.sin(TH(s));
  const aN=(sf,n)=>{let q=0;for(let i=0;i<n;i++)q+=aOne(sf-i*L/(n-1));return q/n};
  const aC=sf=>-g*(Yh(sf)-Yh(sf-L))/L;
  const ybar=sf=>{let q=0;for(let i=0;i<96;i++)q+=Yh(sf-i*L/95);return q/96};
  function pass(E){let t=0,s=0;while(s<L){const v2=2*(E-g*ybar(s));if(v2<=0)return 1e9;s+=Math.sqrt(v2)*.002;t+=.002}return t}
  let lo=g*ybar(L/2)+.01,hi=lo+2000;for(let i=0;i<50;i++){const m=(lo+hi)/2;pass(m)>1.3?lo=m:hi=m}const E=(lo+hi)/2;
  const V=sf=>Math.sqrt(Math.max(0,2*(E-g*ybar(sf))));
  const GR=[];for(let s=S0;s<=S1+1e-9;s+=.05)GR.push([s,aC(s),V(s)]);
  // track geometry, mirrored so the train climbs on the left and runs right over the top, as in the sketch
  const W=s=>{const i=ix(s);return[-T.x[i],T.y[i]]},dirW=s=>{const t=TH(s);return[-Math.cos(t),Math.sin(t)]},inW=s=>{const t=TH(s);return[Math.sin(t),Math.cos(t)]};
  let sf=S0,hold=0;
  function draw(){const n=U.val('n'),dS=L/(n-1),{c,w,h}=fit(cv),nar=w<560,ink=css('--ink'),mut=css('--muted'),ln=css('--line'),acc=css('--accent'),blue=css('--blue'),surf=css('--surface'),soft=css('--soft');
    const SM=14;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let s=-SM;s<=SM;s+=.25){const p=W(s);x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}
    const sc=Math.min((nar?w-84:w*.4)/(x1-x0),(h-(nar?30:34))/(y1-y0+1.7)),ox=(nar?w/2:w*.47)-(x0+x1)/2*sc,oy=10+(y1+1.7)*sc,P=p=>[ox+p[0]*sc,oy-p[1]*sc];
    const at=(s,off)=>{const p=W(s),q=inW(s);return P([p[0]+q[0]*off,p[1]+q[1]*off])};
    // track and the s axis along it
    const tr=[];for(let s=-SM;s<=SM+1e-9;s+=.1)tr.push(P(W(s)));line(c,tr,ink,4);
    for(let s=-13;s<=13;s++){const a=at(s,0),b=at(s,s%5?-.35:-.6);line(c,[a,b],s%5?mut:ink,1)}
    [-10,-5,0,5,10].forEach(s=>{const p=at(s,-1.25);txt(c,s?String(s):'s = 0',p[0],p[1]+4,{align:'center',size:10.5,color:s?mut:ink,weight:s?400:600})});
    const pt=at(0,-2.3);txt(c,'top',pt[0],pt[1]+4,{align:'center',size:10.5,color:ink});
    {const a=[];for(let s=-8;s<=-2.5;s+=.2)a.push(at(s,2.1));line(c,a,mut,1.2);const e=a[a.length-1],f=a[a.length-3];arrow(c,f[0],f[1],e[0],e[1],mut,1.2,7);
      const m=at(-6.6,3.2);txt(c,nar?'s, travel':'s, direction of travel',m[0],m[1]+4,{align:'left',size:10.5,color:ink})}
    const pm=at(-12.8,-1.3);txt(c,'s (m)',pm[0]-6,pm[1]+16,{align:'center',size:10})
    // the masses, each with gravity's pull along the track
    const k=clamp(dS*.9,.55,1.5)*sc/g,pts=[];for(let i=0;i<n;i++)pts.push(sf-i*dS);
    line(c,pts.map(s=>at(s,.32)),mut,1.2);
    pts.forEach((s,i)=>{const p=at(s,.32),d=dirW(s),a=aOne(s),q=[p[0]+d[0]*a*k,p[1]-d[1]*a*k];if(Math.abs(a)*k>3)arrow(c,p[0],p[1],q[0],q[1],a<0?blue:acc,1.6,6)});
    pts.forEach((s,i)=>dot(c,...at(s,.32),Math.max(2.8,Math.min(6,40/n+2)),i===0||i===n-1?ink:surf,ink,1.4));
    const pf=at(sf,1.1),pe=at(sf-L,1.1);txt(c,'front',pf[0],pf[1]+4,{align:'center',size:10.5,color:ink,weight:600});txt(c,'end',pe[0],pe[1]+4,{align:'center',size:10.5,color:ink,weight:600});
    // the train's own acceleration: the average of the pulls, drawn at its middle
    const an=aN(sf,n),ac=aC(sf),mid=sf-L/2,pm2=at(mid,2.6),dm=dirW(mid),kk=1.6*sc/g;
    if(Math.abs(an)*kk>4)arrow(c,pm2[0],pm2[1],pm2[0]+dm[0]*an*kk,pm2[1]-dm[1]*an*kk,ink,2.6,9);
    txt(c,`train a_t ${sgn(an,1)}`,pm2[0],pm2[1]+(nar?16:18),{align:'center',size:10.5,color:ink,weight:600});
    // close-up of the end mass, as in the corner of the sketch
    {const s=sf-L,th=TH(s),d=dirW(s),a=aOne(s),bw=nar?118:Math.min(210,w*.23),bh=nar?96:Math.min(170,h*.5),bx=nar?w/2-bw/2:12,by=nar?h-bh-6:Math.max(8,h*.08);
      const pe2=at(s,.32);c.save();c.setLineDash([2,4]);line(c,[pe2,[bx+bw,by+bh/2]],mut,1);c.restore();
      c.fillStyle=surf;c.fillRect(bx,by,bw,bh);c.strokeStyle=ln;c.lineWidth=1;c.strokeRect(bx+.5,by+.5,bw-1,bh-1);
      txt(c,nar?'end mass':'end mass, close up',bx+8,by+15,{size:10.5,color:ink,weight:500});
      const cx=bx+bw*.5,cy=by+bh*(nar?.6:.6),R=Math.min(bw,bh)*(nar?.36:.4),u=[d[0],-d[1]];line(c,[[cx-u[0]*R,cy-u[1]*R],[cx+u[0]*R,cy+u[1]*R]],ink,2);
      const gl=R*.85;arrow(c,cx,cy,cx,cy+gl,mut,1.6,7);txt(c,'g',cx+5,cy+gl,{size:10.5});
      const pr=-Math.sin(th)*gl,q=[cx+u[0]*pr,cy+u[1]*pr];if(Math.abs(pr)>3)arrow(c,cx,cy,q[0],q[1],a<0?blue:acc,2,7);
      c.save();c.setLineDash([2,3]);line(c,[[cx,cy+gl],q],mut,1);c.restore();
      const hz=u[0]>=0?1:-1,ang=Math.atan2(u[1]*hz,u[0]*hz);c.save();c.strokeStyle=mut;c.lineWidth=1;c.beginPath();c.arc(cx,cy,16,Math.min(0,ang),Math.max(0,ang));c.stroke();c.restore();
      line(c,[[cx,cy],[cx+hz*24,cy]],mut,1,[2,2]);
      dot(c,cx,cy,4,ink);
      const deg=Math.abs(Math.atan2(Math.sin(th),Math.abs(Math.cos(th))))/Math.PI*180;
      txt(c,`θ = ${fmt(deg,0)}°`,bx+bw-8,by+15,{align:'right',size:10,color:mut});
      if(!nar)txt(c,`a = −g sin θ = ${sgn(a,1)} m/s²`,bx+8,by+31,{size:10.5,color:a<0?blue:css('--accent-ink'),weight:500})}
    // the sum, written out
    if(!nar){const rx=w*.695,ry=Math.max(24,h*.1),lh=18,o={size:10.5,color:ink};
      txt(c,'mass i:  aᵢ = −g sin θᵢ',rx,ry,o);txt(c,`n = ${n}:  a_t = mean of aᵢ = ${sgn(an,2)}`,rx,ry+lh,{...o,color:css('--accent-ink'),weight:500});
      txt(c,`n → ∞:  a_t = −g Δy / 9.5 = ${sgn(ac,2)}`,rx,ry+2*lh,o);txt(c,'Δy = y_front − y_end, in m/s²',rx,ry+3*lh,{size:10,color:mut});
      txt(c,'blue arrows slow the train,',rx,ry+4.5*lh,{size:10,color:blue});txt(c,'orange ones speed it up',rx,ry+5.5*lh,{size:10,color:css('--accent-ink')})}
    // chart: a_t against position, like Figure 7 but with its sign, and the speed
    const C=fit(ch),yA=10,Q=plot(C.c,C.w,C.h,{x:[S0,S1],y:[-yA,yA],xt:[0,4.75,9.5],yt:[-10,-5,0,5,10],xf:v=>v===4.75?'4.75':String(v),yf:v=>String(v),xl:C.w<520?'front at s (m)':'train position: its front at s (m)',yl:'a_t (m/s²)',pad:[34,40,22,34]});
    const VY=v=>Q.Y(-yA+2*yA*v/12);[0,4,8,12].forEach(v=>txt(C.c,String(v),Q.x1+6,VY(v)+4,{size:10,color:blue}));txt(C.c,'m/s',Q.x1+6,Q.y1-8,{size:10,color:blue});
    const mk=[[0,C.w<520?'front':'front at top'],[4.75,'middle'],[9.5,C.w<520?'end':'end at top']];mk.forEach(([x,l])=>txt(C.c,l,Q.X(x),Q.y1+12,{align:'center',size:10,color:ink}));
    const dn=[];for(let s=S0;s<=S1+1e-9;s+=.05)dn.push([Q.X(s),Q.Y(aN(s,n))]);
    Q.clip(()=>{line(C.c,[[Q.x0,Q.Y(0)],[Q.x1,Q.Y(0)]],mut,1);line(C.c,GR.map(r=>[Q.X(r[0]),VY(r[2])]),blue,1.6,[5,4]);line(C.c,GR.map(r=>[Q.X(r[0]),Q.Y(r[1])]),mut,2.4);line(C.c,dn,acc,2)});
    const xs=Q.X(sf);line(C.c,[[xs,Q.y1],[xs,Q.y0]],ink,1);dot(C.c,xs,Q.Y(ac),4,mut,surf,1.5);dot(C.c,xs,Q.Y(an),5,acc,surf,2);dot(C.c,xs,VY(V(sf)),3.5,blue,surf,1.5);
    U.out('n',String(n));U.out('sf',`${sgn(sf,2)} m`);U.set('ds',`${fmt(dS,2)} m`);U.set('an',`${sgn(an,2)} m/s²`);U.set('ac',`${sgn(ac,2)} m/s²`);U.set('v',`${fmt(V(sf),2)} m/s`)}
  const loop=K.loop(cv,dt=>{if(sf>=S1){hold+=dt;if(hold>1){hold=0;sf=S0}}else sf=Math.min(S1,sf+V(sf)*dt*SLOW);sS.value=sf;draw()});
  const sync=()=>{pp.textContent=loop.playing?'Pause':'Play'};sync();
  pp.addEventListener('click',()=>{loop.playing?loop.pause():loop.play();sync()});
  U.on('sf',()=>{sf=U.val('sf');loop.pause();sync();draw()});U.on('n',draw);
  if(K.reduce){sf=0;sS.value=0}K.redraw(draw);draw();
};

/* ---------------------------------------------------------------------
   SPACE ELEVATOR · ascent profile and passenger loads (paper §IV).
   Stage 1: jerk 7 m/s³ up to 100 m/s². Stage 2: 100 m/s² to 10 km.
   Stage 3: constant 1352.7 m/s until r_close, where V(r_close) + v²/2 = V(r_GEO)
   with V(r) = -GM/r - ω²r²/2 (rotating frame). Stage 4: engines off, coast
   (RK4) to the station. Rocket: Hohmann transfer, half the period.
   --------------------------------------------------------------------- */
const SE=(function(){let c=null;function build(){
  const GM=3.986004418e14,R=6.371e6,w=TAU/86164.1,g=9.8,rG=Math.cbrt(GM/(w*w));const V=r=>-GM/r-.5*w*w*r*r,acc=r=>-GM/(r*r)+w*w*r;
  const t1=100/7,v1=3.5*t1*t1,h1=7/6*t1**3,v2=Math.sqrt(v1*v1+2*100*(1e4-h1)),t2=(v2-v1)/100,t12=t1+t2;
  let lo=R,hi=rG;for(let i=0;i<100;i++){const m=(lo+hi)/2;V(m)+v2*v2/2<V(rG)?lo=m:hi=m}const rc=(lo+hi)/2,t3=(rc-(R+1e4))/v2;
  const co=[[0,rc,v2]];let r=rc,v=v2,t=0;const h=5;
  while(rG-r>15e3&&t<2e5){const k1v=acc(r),k1r=v,k2v=acc(r+h/2*k1r),k2r=v+h/2*k1v,k3v=acc(r+h/2*k2r),k3r=v+h/2*k2v,k4v=acc(r+h*k3r),k4r=v+h*k3v;
    r+=h/6*(k1r+2*k2r+2*k3r+k4r);v+=h/6*(k1v+2*k2v+2*k3v+k4v);t+=h;co.push([t,r,v])}
  const t4=t,tEnd=t12+t3+t4,a=(rG+R)/2,Tt=TAU*Math.sqrt(a**3/GM);
  function at(T){if(T<t1)return{r:R+7/6*T**3,v:3.5*T*T,a:7*T,st:1};
    if(T<t12){const u=T-t1;return{r:R+h1+v1*u+50*u*u,v:v1+100*u,a:100,st:2}}
    if(T<t12+t3)return{r:R+1e4+v2*(T-t12),v:v2,a:0,st:3};
    if(T<tEnd){const u=T-t12-t3,i=Math.min(co.length-2,Math.floor(u/h)),f=(u-co[i][0])/h;return{r:lerp(co[i][1],co[i+1][1],f),v:lerp(co[i][2],co[i+1][2],f),a:acc(lerp(co[i][1],co[i+1][1],f)),st:4}}
    return{r:rG,v:0,a:0,st:5}}
  function felt(T,s){const ge=GM/(s.r*s.r)-w*w*s.r;return s.st<=2?(s.a+ge)/g:s.st===3?ge/g:0}
  return{GM,R,w,g,rG,V,t1,t12,t3,t4,tEnd,rc,v2,at,felt,a,e:(rG-R)/(rG+R),Tt}}
  return{get:()=>c||(c=build())}})();

D['elevator-climb']=function(host,K){
  host.innerHTML=`<div class="demo">
    <div class="demo-top"><span class="label live">Live model</span><span class="note" data-k="st">Stage 1 of 4</span></div>
    <canvas data-k="sc" class="cv-wide" role="img" aria-label="Earth, the tether to geostationary orbit, the climber and a rocket on its transfer orbit"></canvas>
    <canvas data-k="ch" class="cv-chart" role="img" aria-label="Net pull on one kilogram along the tether, which sets where the engines stop, where the station sits and why the counterweight keeps the tether taut"></canvas>
    <div class="legend"><span><i style="background:var(--ink)"></i>net pull on 1 kg: gravity minus centrifugal</span><span><i style="background:var(--accent)"></i>climber; shaded area = its ½v² at cruise</span><span><i style="background:var(--blue)"></i>rocket</span></div>
    <div class="controls"><div class="ctl"><span class="ctl-l"><span>Animation</span></span><div class="btnrow"><button class="btn" type="button" data-k="pp">Play</button></div></div>${slider('u','Time',0,1000,1,0)}</div>
    ${readout([['alt','Altitude'],['v','Climb speed'],['G','Passengers feel'],['rk','Rocket']])}
    <div style="overflow-x:auto;margin-top:2px"><table class="mini"><thead><tr><th>Per trip, from the paper</th><th>Rocket</th><th>Elevator</th></tr></thead><tbody>
      <tr><td>Energy per kg of payload</td><td class="num">1.06 × 10¹⁰ J</td><td class="num">3.70 × 10⁸ J</td></tr>
      <tr><td>Trip time</td><td class="num">5.24 h</td><td class="num">≈ 19 h</td></tr>
      <tr><td>Payload per trip</td><td class="num">2.67 × 10⁴ kg</td><td class="num">5.70 × 10⁷ kg</td></tr>
      <tr><td>Payload per second</td><td class="num">0.708 kg/s</td><td class="num">813.5 kg/s</td></tr></tbody></table>
      <p class="note" style="margin-top:6px">The theoretical minimum is 5.79 × 10⁷ J per kg. The rocket estimate assumes a Falcon Heavy (payload 1/55 of launch mass) and 30% engine efficiency.</p></div>
  </div>`;
  const U=bind(host),sc=U.el('sc'),ch=U.el('ch'),pp=U.el('pp'),uS=U.el('u');const M=SE.get();
  const uToT=u=>u<=120?u/120*M.t12:M.t12+(u-120)/880*(M.tEnd-M.t12);
  const stName=['','Stage 1 · jerk to 100 m/s²','Stage 2 · 100 m/s² to 10 km','Stage 3 · cruising at 1.35 km/s','Stage 4 · engines off, coasting','Docked at the station'];
  const hms=t=>t<120?`${fmt(t,1)} s`:`${Math.floor(t/3600)} h ${String(Math.floor(t%3600/60)).padStart(2,'0')} min`;
  function rocket(T){const tt=Math.min(T,M.Tt/2),Mn=TAU*tt/M.Tt;let E=Mn;for(let i=0;i<30;i++)E-= (E-M.e*Math.sin(E)-Mn)/(1-M.e*Math.cos(E));
    const b=M.a*Math.sqrt(1-M.e*M.e);return{x:-(M.a*(Math.cos(E)-M.e)),y:-b*Math.sin(E),done:T>=M.Tt/2}}
  function draw(){const u=+uS.value,T=uToT(u),s=M.at(T),R=M.R,rG=M.rG;
    U.out('u',hms(T));U.el('st').textContent=stName[s.st];
    U.set('alt',`${Math.round((s.r-R)/1e3).toLocaleString('en-US')} km`);U.set('v',s.v>=1000?`${fmt(s.v/1000,2)} km/s`:`${fmt(s.v,s.v<10?2:0)} m/s`);
    U.set('G',s.st===5?'0 g (docked)':`${fmt(M.felt(T,s),s.st<=2?1:2)} g`);
    const rk=rocket(T);U.set('rk',rk.done?'arrived at 5.2 h':`${Math.round((Math.hypot(rk.x,rk.y)-R)/1e3).toLocaleString('en-US')} km up`);
    // scene (km)
    const {c,w,h}=fit(sc),ink=css('--ink'),mut=css('--muted'),ln=css('--line'),soft=css('--soft'),acc=css('--accent'),blue=css('--blue'),surf=css('--surface');
    const x0=-11e6,x1=rG+9e6,y0=-18.6e6,y1=8.6e6,k=Math.min(w/(x1-x0),h/(y1-y0)),ox=(w-(x1-x0)*k)/2-x0*k,oy=(h-(y1-y0)*k)/2+y1*k,X=x=>ox+x*k,Y=y=>oy-y*k;
    c.save();c.setLineDash([4,5]);c.strokeStyle=ln;c.beginPath();c.arc(X(0),Y(0),rG*k,-.55,.55);c.stroke();c.restore();
    // rocket transfer orbit (lower half: prograde)
    const tr=[];for(let i=0;i<=120;i++){const E=Math.PI*i/120,b=M.a*Math.sqrt(1-M.e*M.e);tr.push([X(-(M.a*(Math.cos(E)-M.e))),Y(-b*Math.sin(E))])}line(c,tr,blue,1.2,[5,4]);
    dot(c,X(rk.x),Y(rk.y),4.5,blue,surf,1.5);txt(c,'rocket · Hohmann transfer',X((rG-R)/2),Y(-M.a*Math.sqrt(1-M.e*M.e))+(w<560?-8:16),{align:'center',color:blue});
    // Earth
    dot(c,X(0),Y(0),R*k,soft,mut,1.2);txt(c,'Earth',X(0),Y(0)+4,{align:'center',color:ink});
    arrow(c,X(0)+R*k*.55,Y(0)-R*k*1.25,X(0)-R*k*.55,Y(0)-R*k*1.25,mut,1.2,6);
    // tether, station, counterweight hint
    line(c,[[X(R),Y(0)],[w,Y(0)]],ink,1.5);txt(c,'tether',X(R+6e6),Y(0)-8);
    c.fillStyle=ink;c.fillRect(X(rG)-5,Y(0)-9,10,18);txt(c,'GEO station',X(rG),Y(0)-14,{align:'center',color:ink});txt(c,'35,786 km up',X(rG),Y(0)+24,{align:'center'});
    txt(c,'counterweight at 90,000 km →',w-6,Y(0)+40,{align:'right'});
    // climber
    const cx=X(s.r);c.fillStyle=acc;c.fillRect(cx-5,Y(0)-6,10,12);c.strokeStyle=surf;c.lineWidth=1.5;c.strokeRect(cx-5,Y(0)-6,10,12);
    if(s.st===4&&w>=560)txt(c,'coasting',cx,Y(0)-14,{align:'center',color:acc});
    if(M.rc&&s.st<4){c.save();c.globalAlpha=.6;line(c,[[X(M.rc),Y(0)-7],[X(M.rc),Y(0)+7]],acc,1.5);c.restore();txt(c,'engines off',X(M.rc),Y(0)+24,{align:'center',color:acc})}
    // chart: net pull on 1 kg along the tether (gravity minus the centrifugal push, rotating frame).
    // Its zero puts the station at GEO; the area under it from engine cut-off to GEO equals ½v² at cruise;
    // beyond GEO it turns outward, so the counterweight pulls the tether taut with T = 0.47 N per kg.
    const C=fit(ch),cc=C.c,hMax=100e3,nar=C.w<560,net=hk=>{const r=R+hk*1e3;return M.GM/(r*r)-M.w*M.w*r};
    const P=plot(cc,C.w,C.h,{x:[0,hMax],y:[-.75,1.3],xt:[0,20e3,40e3,60e3,80e3,100e3],yt:[-.5,0,.5,1],xf:v=>v?`${v/1e3}k`:'0',yf:v=>fmt(v,1),xl:'altitude (km)',yl:nar?'net pull on 1 kg (N)':'net pull on 1 kg, toward Earth (N)'});
    const hc=(M.rc-R)/1e3,hg=(rG-R)/1e3,hw=90e3,yz=P.Y(0),fill=(a,b,col,al)=>{cc.save();cc.globalAlpha=al;cc.fillStyle=col;cc.beginPath();cc.moveTo(P.X(a),yz);for(let i=0;i<=80;i++){const hk=a+(b-a)*i/80;cc.lineTo(P.X(hk),P.Y(net(hk)))}cc.lineTo(P.X(b),yz);cc.closePath();cc.fill();cc.restore()};
    P.clip(()=>{fill(hc,hg,acc,.28);fill(hg,hMax,mut,.13);line(cc,[[P.x0,yz],[P.x1,yz]],mut,1);
      const pts=[];for(let i=0;i<=400;i++){const hk=hMax*i/400;pts.push([P.X(hk),P.Y(net(hk))])}line(cc,pts,ink,2)});
    const vm=(hk,col)=>{cc.save();cc.setLineDash([3,3]);line(cc,[[P.X(hk),P.y1],[P.X(hk),P.y0]],col,1);cc.restore()};vm(hc,acc);vm(hg,ink);vm(hw,ink);
    if(!nar)txt(cc,'9.8 at the ground ↑',P.x0+6,P.y1+12);
    txt(cc,'engines off',P.X(hc)+4,P.Y(1.12),{color:acc});txt(cc,'GEO station',P.X(hg)+4,P.Y(.88),{color:ink});txt(cc,'counterweight',P.X(hw)-4,P.Y(.64),{align:'right',color:ink});
    txt(cc,nar?'area = ½v²':'shaded area = ½v² at cruise',(P.X(hc)+P.X(hg))/2,yz+15,{align:'center',color:acc});
    if(!nar){txt(cc,'0 here: the station floats',P.X(hg)+4,P.Y(-.3));txt(cc,`${fmt(-net(hw),2)} N outward per kg: keeps the tether taut`,P.X(hw)-4,P.Y(-.62),{align:'right'})}
    const hs=(s.r-R)/1e3,ns=net(hs);if(ns<1.3)dot(cc,P.X(hs),P.Y(ns),5,acc,surf,2)}
  const loop=K.loop(sc,dt=>{let u=+uS.value;u+=dt*(u<120?60:75);if(u>=1000){uS.value=1000;draw();sync(false);return false}uS.value=u;draw()},false);
  const sync=on=>{pp.textContent=on?'Pause':(+uS.value>=1000?'Replay':'Play')};
  loop.onstop=()=>sync(false);
  pp.addEventListener('click',()=>{if(loop.playing){loop.pause();sync(false)}else{if(+uS.value>=1000)uS.value=0;loop.play();sync(true)}});
  U.on('u',()=>{loop.pause();sync(false);draw()});
  K.redraw(draw);draw();
};

D['elevator-fluid']=function(host,K){
  host.innerHTML=`<div class="demo">
    <div class="demo-top"><span class="label live">Live model</span><span class="note">blood column, heart to feet ≈ 1 m</span></div>
    <canvas data-k="cv" class="cv-wide" role="img" aria-label="Passenger in a fluid-filled cabin and a meter of the blood-pressure load"></canvas>
    <div class="controls">${slider('a','Cabin acceleration',0,120,1,100)}${slider('rho','Liquid around the passenger',0,1100,5,0)}</div>
    <div class="btnrow"><span class="note">Presets:</span><button class="btn" type="button" data-p="0,0">On the ground</button><button class="btn" type="button" data-p="100,0">Climb, in air</button><button class="btn" type="button" data-p="100,1000">Climb, in water</button><button class="btn" type="button" data-p="100,1050">Climb, blood-density liquid</button></div>
    ${readout([['f','Felt acceleration'],['dp','Pressure across the body'],['x','Compared with standing on Earth']])}
    <div class="status" data-k="st" role="status"></div>
  </div>`;
  const U=bind(host),cv=U.el('cv'),RB=1050,g=9.8,Lb=1.02,P0=RB*g*Lb;
  const zones=[[-1,0,'--blue','blood pushed toward the head','toward head'],[0,1,'--good','easier than standing on Earth','easier'],[1,3,'--ink','heavy but manageable','heavy'],[3,5,'--accent','grey-out likely','grey-out'],[5,12,'--warn','blackout likely','blackout']];
  function draw(){const a=U.val('a'),rho=U.val('rho'),ap=a+g,dp=(RB-rho)*ap*Lb,x=dp/P0;
    U.out('a',`${a} m/s²`);U.out('rho',rho<5?'air (≈ 0)':`${rho} kg/m³`);
    U.set('f',`${fmt(ap/g,1)} g`);U.set('dp',`${fmt(dp/1000,1)} kPa`);U.set('x',`${fmt(x,2)} ×`);
    const z=zones.find(q=>x>=q[0]&&x<q[1])||(x<0?zones[0]:zones[4]);const st=U.el('st');st.className='status'+(x>3||x<0?' bad':x<=1?' good':'');
    st.textContent=`${x<0?'Reversed':'Load'} ${fmt(Math.abs(x),2)}× the ground value: ${z[3]}. ${rho>0?`The liquid pushes back with ${fmt(rho*ap*Lb/1000,1)} kPa of its own pressure gradient.`:'Air is too thin to help.'}`;
    const {c,w,h}=fit(cv),ink=css('--ink'),mut=css('--muted'),ln=css('--line'),soft=css('--soft'),surf=css('--surface'),blue=css('--blue');
    // cabin
    const cw=Math.min(w*.32,h*.62),chh=h*.82,cx=w*.28,cy=h*.5,x0=cx-cw/2,y0=cy-chh/2;
    c.save();c.beginPath();c.roundRect?c.roundRect(x0,y0,cw,chh,cw*.18):c.rect(x0,y0,cw,chh);c.fillStyle=soft;c.fill();
    if(rho>5){c.globalAlpha=.12+.5*rho/1100;c.fillStyle=blue;c.fill();c.globalAlpha=1}
    c.lineWidth=2;c.strokeStyle=ink;c.stroke();c.restore();
    if(rho>5){c.save();c.globalAlpha=.5;for(let i=0;i<9;i++){const bx=x0+cw*(.15+.7*((i*37)%9)/9),by=y0+chh*(.12+.76*((i*53)%9)/9);dot(c,bx,by,2.5,null,blue,1)}c.restore()}
    // passenger (upright)
    const s=chh/1.95,hx=cx,hy=y0+chh*.17;dot(c,hx,hy,s*.11,surf,ink,2);
    line(c,[[hx,hy+s*.11],[hx,hy+s*.75]],ink,Math.max(3,s*.12));line(c,[[hx,hy+s*.3],[hx-s*.22,hy+s*.62]],ink,Math.max(2,s*.06));line(c,[[hx,hy+s*.3],[hx+s*.22,hy+s*.62]],ink,Math.max(2,s*.06));
    line(c,[[hx,hy+s*.75],[hx-s*.14,hy+s*1.38]],ink,Math.max(2,s*.08));line(c,[[hx,hy+s*.75],[hx+s*.14,hy+s*1.38]],ink,Math.max(2,s*.08));
    // net push on the blood column
    const L=Math.min(chh*.42,Math.abs(x)*chh*.07),col=css(z[2]),ax=cx+cw*.33;if(Math.abs(x)>.02)arrow(c,ax,cy-(x>0?L/2:-L/2),ax,cy+(x>0?L/2:-L/2),col,3,10);
    txt(c,'blood',ax+8,cy+4,{color:col});
    arrow(c,x0-18,y0+chh*.75,x0-18,y0+chh*.25,mut,1.5,7);txt(c,`a = ${a} m/s²`,x0-24,y0+chh*.2-6,{align:'center'});
    // meter
    const narrow=w<560,mx=w*(narrow?.6:.64),mw=Math.min(36,w*.06),my0=h*.08,my1=h*.92,V=v=>my1-(v+1)/13*(my1-my0);
    zones.forEach(q=>{c.fillStyle=css(q[2]);c.globalAlpha=.22;c.fillRect(mx,V(q[1]),mw,V(q[0])-V(q[1]));c.globalAlpha=1;
      txt(c,narrow?q[4]:q[3],mx+mw+8,(V(q[0])+V(q[1]))/2+4,{color:q[2]==='--ink'?mut:css(q[2]),size:narrow?10:11})});
    c.strokeStyle=ink;c.lineWidth=1.5;c.strokeRect(mx,my0,mw,my1-my0);[0,1,3,5,12].forEach(v=>{line(c,[[mx-5,V(v)],[mx,V(v)]],ink,1);txt(c,v+'×',mx-8,V(v)+4,{align:'right'})});
    const yv=V(clamp(x,-1,12));c.fillStyle=ink;c.beginPath();c.moveTo(mx-2,yv);c.lineTo(mx-12,yv-6);c.lineTo(mx-12,yv+6);c.closePath();c.fill();line(c,[[mx,yv],[mx+mw,yv]],ink,3)}
  U.on('a',draw);U.on('rho',draw);
  host.querySelectorAll('[data-p]').forEach(b=>b.addEventListener('click',()=>{const [a,r]=b.dataset.p.split(',');U.setVal('a',a);U.setVal('rho',r);draw()}));
  K.redraw(draw);draw();
};

/* ---------------------------------------------------------------------
   REDISCOVER CREATIVITY · the design-thinking loop as two diamonds:
   empathize (diverge) then define (converge), ideate (diverge) then
   prototype (converge), then a test that starts the next round.
   Stage notes come from the team's documentation of each phase.
   --------------------------------------------------------------------- */
D['creativity-flow']=function(host,K){
  const ST=[
    {n:'Empathize',seg:[0],r:1,mode:'Diverge: take in everything about him, without judging yet.',
      did:'Met our client, a 7-year-old, in a park. We talked about his week, school and hobbies, played basketball and looked at a model boat in a fountain together.',
      saw:'He loves Lego, tanks and remote-control toys, and wants to build a 1,000-piece tank set next. He finds maths boring. Shooting hoops, he kept trying new strategies.',me:'Led the conversation in a peer-like style and kept it positive.'},
    {n:'Define',seg:[1],r:1,mode:'Converge: fix the many observations into problem statements.',
      did:'Turned the interview into six problem statements, for example: he needs interdisciplinary learning that connects his interest in tanks with his studies.',
      saw:'Each of us spotted different needs: knowledge, motivation, competition, goal-setting. Defining is convergent, but we kept six statements as long as each stayed close to his needs.',me:'Wrote problem statements 2 and 3: he needs help turning ideas into working builds, and with scaffolding his age is no barrier to advanced knowledge.'},
    {n:'Ideate',seg:[2],r:1,mode:'Diverge: as many activities as we could think of, for every statement.',
      did:'Brainstormed for each statement: a tank maths story, a maths hunt at a transport museum, mentors and advanced kits, mini-competitions, weekly goals.',
      saw:'The strongest ideas pointed to one hands-on project built around his tanks.',me:'Proposed one long project with a competition at the end.'},
    {n:'Prototype I',seg:[3],r:1,mode:'Converge: commit to one activity we can test.',
      did:'Planned a project-based activity: design a cannon for a Lego tank in building software, research for two weeks, then build it and hold a launch contest.',
      saw:'The plan followed project-based-learning stages: question, plan, research, produce, present, improve.',me:'Turned the plan into a stage-by-stage experience map.'},
    {n:'Test I',seg:[4],r:1,mode:'Test: try it with him and watch closely.',
      did:'A two-hour session: an entry video, the driving question "How do we build a controllable cannon that fires, on a Lego tank base?", mechanical and electrical lessons, software design and a rough prototype.',
      saw:'The tank video thrilled him and he drew the mechanisms, but the long driving question and the new concepts confused him. Parts were too hard, others not engaging enough.',me:'Designed most of the session, bought the materials, and taught the software-design, rough-prototype and research parts.'},
    {n:'Prototype II',seg:[5,0,1,3],r:2,mode:'Round 2: back to empathy, a sharper definition, a new prototype.',
      did:'Went back to empathy with what the test showed and amended the problem statement around two words, self-efficacy and publication. Switched to step-by-step help: we show, he tries with help, he does it alone.',
      saw:'Flow theory explained the frustration: the challenge had been far above his skill. Smaller goals and a showcase at the end were the fix.',me:'Used the readings to rework the problem statements, and learned to hold back my objections so teammates’ ideas could grow.'},
    {n:'Test II',seg:[4],r:2,mode:'Test again, and the loop closes on a working idea.',
      did:'Dropped the fixed goal and the competition. One broad goal instead: finish the cannon with motors and mount it on the tank, with help given only when needed.',
      saw:'He destroyed and rebuilt his cannon again and again in a state of flow, found and fixed problems himself, and compared his tank with the robots at a contest.',me:'Built alongside him as a friend and brought him to a live robot contest.'}];
  const OUT={1:['6 problem statements','one tank-cannon project','too hard in places'],2:['self-efficacy + publication','scaffolded build + showcase','flow: rebuilt it himself']};
  host.innerHTML=`<div class="demo">
    <div class="demo-top"><span class="label live">Walkthrough</span><span class="note" data-k="no"></span></div>
    <canvas data-k="cv" class="cv-loop" role="img" aria-label="The design-thinking loop: two diamonds that open up and narrow down, then a test that starts the next round"></canvas>
    <div class="stepper" role="group" aria-label="Design-thinking stages">${ST.map((s,i)=>`<button type="button" data-i="${i}" aria-pressed="${i===0}">${i+1}. ${s.n}</button>`).join('')}</div>
    <div class="stage" aria-live="polite" data-k="stage"></div>
    <div class="btnrow"><button class="btn" type="button" data-k="prev">← Previous</button><button class="btn" type="button" data-k="next">Next →</button></div>
  </div>`;
  const U=bind(host),cv=U.el('cv');let cur=0;
  function show(i){cur=clamp(i,0,ST.length-1);const s=ST[cur];
    host.querySelectorAll('.stepper button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.i===cur)));
    U.el('stage').innerHTML=`<h4>${s.n}</h4><p class="mode">${s.mode}</p><p><b>What we did.</b> ${s.did}</p><p><b>What we saw.</b> ${s.saw}</p>${s.me?`<p class="who"><b>My part.</b> ${s.me}</p>`:''}`;
    U.el('no').textContent=`Stage ${cur+1} of ${ST.length} · round ${s.r}`;U.el('prev').disabled=cur===0;U.el('next').disabled=cur===ST.length-1;draw()}
  function draw(){const {c,w,h}=fit(cv),ink=css('--ink'),mut=css('--muted'),ln=css('--line'),acc=css('--accent'),surf=css('--surface'),soft=css('--soft');
    const s=ST[cur],nar=w<560,fs=nar?10:12,m=nar?6:22,span=w-2*m,X=u=>m+u*span;
    const xa=X(0),xb=X(.19),xc=X(.38),xd=X(.57),xe=X(.76),xf=X(.9),yc=h*.42,H1=Math.min(h*.25,(xb-xa)*.8),tr=Math.min(H1*.55,nar?20:30);
    txt(c,`Round ${s.r}`,m,15,{color:acc,size:fs+1,weight:600});
    // the two diamonds, as four halves; rays show opening up or narrowing down
    [[xa,xb,1],[xb,xc,-1],[xc,xd,1],[xd,xe,-1]].forEach(([x0,x1,dir],i)=>{const on=s.seg.includes(i),col=on?acc:mut;
      c.beginPath();if(dir>0){c.moveTo(x0,yc);c.lineTo(x1,yc-H1);c.lineTo(x1,yc+H1)}else{c.moveTo(x0,yc-H1);c.lineTo(x1,yc);c.lineTo(x0,yc+H1)}c.closePath();
      c.save();c.globalAlpha=on?.18:1;c.fillStyle=on?acc:soft;c.fill();c.restore();c.strokeStyle=on?acc:ln;c.lineWidth=on?2:1.2;c.stroke();
      const ap=dir>0?x0:x1,bs=dir>0?x1:x0;for(let k=0;k<5;k++){const yy=yc+H1*.8*(k/2-1);c.save();c.globalAlpha=on?.9:.45;
        if(dir>0)arrow(c,ap+4,yc,bs-5,yy,col,1.2,5);else arrow(c,bs+5,yy,ap-4,yc,col,1.2,5);c.restore()}
      txt(c,dir>0?'diverge':'converge',(x0+x1)/2,yc-H1-8,{align:'center',color:on?acc:mut,size:fs});
      txt(c,['Empathize','Define','Ideate','Prototype'][i],(x0+x1)/2,yc+H1+16,{align:'center',color:on?ink:mut,size:fs,weight:on?600:400})});
    // test, and the arrow into it
    const onT=s.seg.includes(4);arrow(c,xe+3,yc,xf-tr-4,yc,onT?acc:mut,1.5,6);
    dot(c,xf,yc,tr,onT?acc:soft,onT?acc:ln,onT?2:1.2);txt(c,'Test',xf,yc+H1+16,{align:'center',color:onT?ink:mut,size:fs,weight:onT?600:400});
    // the loop back to empathy
    const onL=s.seg.includes(5),yl=h-(nar?16:20);
    c.save();c.strokeStyle=onL?acc:mut;c.lineWidth=onL?2:1.2;c.setLineDash(onL?[]:[5,4]);const xr=xf+tr;c.beginPath();c.moveTo(xr,yc+4);c.bezierCurveTo(xr,yl,xr,yl,xr-30,yl);c.lineTo(xa+30,yl);c.bezierCurveTo(xa,yl,xa,yl,xa,yc+H1*.4);c.stroke();c.restore();
    arrow(c,xa,yc+H1*.6,xa,yc+6,onL?acc:mut,onL?2:1.2,6);
    txt(c,nar?'next round':'what the test taught us starts the next round',(xa+xf)/2,yl-6,{align:'center',color:onL?acc:mut,size:fs});
    // where this step lands
    const o=OUT[s.r],ox=s.seg.includes(4)?xf:s.seg.includes(3)||s.seg.includes(2)?xe:xc,ot=s.seg.includes(4)?o[2]:s.seg.includes(3)||s.seg.includes(2)?o[1]:o[0];
    if(!(s.seg.length===1&&(s.seg[0]===0||s.seg[0]===2))){const tx=clamp(ox,m+60,w-m-60);txt(c,'→ '+ot,tx,yc+H1+16+fs+6,{align:'center',color:acc,size:fs})}}
  host.querySelector('.stepper').addEventListener('click',e=>{const b=e.target.closest('button');if(b)show(+b.dataset.i)});
  U.el('prev').addEventListener('click',()=>show(cur-1));U.el('next').addEventListener('click',()=>show(cur+1));
  K.redraw(draw);show(0);
};

/* ---------------------------------------------------------------------
   TARGET-TRACKING VEHICLE · camera → color mask → blob → gimbal + drive.
   A 160×120 camera (70° wide, 14 cm up, tilted 18° down) is ray-traced from
   the vehicle's pose each frame. Pixels pass the mask if their hue is within
   14° of red with saturation ≥ 0.5 and value ≥ 0.25 (the HSV threshold the
   OpenMV pipeline used). The blob's centroid steers the pan servo (≤ 30°/s);
   its size gives the distance. Two tasks:
   · Hold a position: the mecanum base slides to a set bearing and distance
     from the ball, using the ball's estimated velocity as feed-forward.
   · Follow: the body turns until it lines up with the camera, so the ball
     sits in the middle of the picture, and drives straight in or out to keep
     the set distance.
   --------------------------------------------------------------------- */
D['vision-track']=function(host,K){
  host.innerHTML=`<div class="demo">
    <div class="demo-top"><span class="label live">Live model</span><span class="note" data-k="state">tracking</span></div>
    <div class="vt">
      <div class="vt-cam"><figure><canvas data-k="cam" class="cv-cam" role="img" aria-label="What the onboard camera sees"></canvas><figcaption class="capline">camera · 160 × 120</figcaption></figure>
        <figure><canvas data-k="mask" class="cv-cam" role="img" aria-label="Pixels that pass the red color threshold"></canvas><figcaption class="capline">mask: red, saturated, bright</figcaption></figure></div>
      <canvas data-k="top" class="vt-top" role="img" aria-label="Top view of the arena with the ball, the vehicle and its camera's field of view"></canvas>
    </div>
    <div class="controls">
      ${seg('task','Task',[['hold','Hold a position'],['follow','Follow the ball']],'hold')}
      ${slider('dist','Distance to keep',0.2,0.6,0.01,0.35)}
      ${slider('v','Ball speed',0,0.25,0.01,0.06)}
      ${seg('mode','Ball',[['auto','Moves by itself'],['drag','Drag it']],'auto')}
      <div class="ctl" data-k="compass"><span class="ctl-l"><span>Where the vehicle waits</span></span><div class="compass" role="group" aria-label="Position relative to the ball">
        ${[['NW',-1,1],['N',0,1],['NE',1,1],['W',-1,0],null,['E',1,0],['SW',-1,-1],['S',0,-1],['SE',1,-1]].map(o=>o?`<button type="button" data-slot="${o[1]},${o[2]}" aria-pressed="${o[0]==='S'}" aria-label="${o[0]} of the ball">${o[0]}</button>`:'<span class="c" aria-hidden="true">●</span>').join('')}</div></div>
    </div>
    ${readout([['d','Distance (est. / true)'],['pan','Gimbal pan'],['on','Target in view'],['err','Off its spot']])}
    <div class="btnrow"><button class="btn" type="button" data-k="reset">Reset</button><span class="note" data-k="hint">Drag in the top view to move the ball.</span></div>
  </div>`;
  const U=bind(host),cam=U.el('cam'),mk=U.el('mask'),top=U.el('top');
  const FW=160,FH=120,FOV=70*Math.PI/180,F=FW/2/Math.tan(FOV/2),HC=.14,TILT=18*Math.PI/180,BR=.035,AMIN=150,VMAX=.35,PANR=30*Math.PI/180;
  const off=document.createElement('canvas');off.width=FW;off.height=FH;const oc=off.getContext('2d'),img=oc.createImageData(FW,FH);
  const moff=document.createElement('canvas');moff.width=FW;moff.height=FH;const mc=moff.getContext('2d'),mimg=mc.createImageData(FW,FH);
  const PA=new Float32Array(FW*FH),PB=new Float32Array(FW*FH);for(let j=0;j<FH;j++)for(let i=0;i<FW;i++){PA[j*FW+i]=(i+.5-FW/2)/F;PB[j*FW+i]=(FH/2-j-.5)/F}
  const LD=[.45,-.35,.82];
  let s,mode='auto',task='hold',slot=[0,-1],held=false,frame=0,last=null;
  function init(){s={bx:0,by:0,u:0,trail:[],x:0,y:-.36,psi:Math.PI/2,phi:0,vx:0,vy:0,est:null,ev:[0,0],tEst:0,seen:0,lost:0,state:'track',sweep:1,tOn:0,tAll:0,ex:0,gx:0,gy:0}}
  const ballAt=u=>[.62*Math.sin(u),.42*Math.sin(2*u)];
  // ---- ray tracer: floor, walls and the ball ----
  function render(){const yaw=s.psi+s.phi,ct=Math.cos(TILT),st=Math.sin(TILT),cy=Math.cos(yaw),sy=Math.sin(yaw);
    const Fx=cy*ct,Fy=sy*ct,Fz=-st,Rx=sy,Ry=-cy,Ux=cy*st,Uy=sy*st,Uz=ct,ox=s.x+Math.cos(s.psi)*.06,oy=s.y+Math.sin(s.psi)*.06,oz=HC,d=img.data;
    const bx=s.bx,by=s.by,bz=BR;
    for(let p=0,q=0;p<FW*FH;p++,q+=4){const a=PA[p],b=PB[p],dx=Fx+a*Rx+b*Ux,dy=Fy+a*Ry+b*Uy,dz=Fz+b*Uz;
      let t=1e9,r=200,g=204,bl=208;
      if(dz<0){const tf=-oz/dz,hx=ox+tf*dx,hy=oy+tf*dy;if(Math.abs(hx)<=1&&Math.abs(hy)<=1){t=tf;const gx=Math.abs(hx*4-Math.round(hx*4)),gy=Math.abs(hy*4-Math.round(hy*4)),ln=(gx<.035||gy<.035)?.82:1,fog=1/(1+tf*.25);
        r=150*ln*fog+40;g=146*ln*fog+40;bl=138*ln*fog+40}}
      for(let k=0;k<4;k++){const ax=k<2?0:1,sg=k%2?-1:1,dv=ax?dy:dx,ov=ax?oy:ox;if(dv*sg<=0)continue;const tw=(sg-ov)/dv;if(tw<=0||tw>=t)continue;
        const hz=oz+tw*dz,hu=(ax?ox+tw*dx:oy+tw*dy);if(Math.abs(hu)<=1&&hz>=0){t=tw;const sh=hz<=.3?(ax?182:196):214;r=sh;g=sh+2;bl=sh+6}}
      const lx=ox-bx,ly=oy-by,lz=oz-bz,B2=dx*lx+dy*ly+dz*lz,A2=dx*dx+dy*dy+dz*dz,C2=lx*lx+ly*ly+lz*lz-BR*BR,disc=B2*B2-A2*C2;
      if(disc>0){const tb=(-B2-Math.sqrt(disc))/A2;if(tb>0&&tb<t){t=tb;const hx=ox+tb*dx-bx,hy=oy+tb*dy-by,hz=oz+tb*dz-bz,nl=Math.max(0,(hx*LD[0]+hy*LD[1]+hz*LD[2])/BR),sp=Math.pow(nl,18)*90;
        r=200*(.35+.65*nl)+sp;g=22*(.35+.65*nl)+sp*.8;bl=26*(.35+.65*nl)+sp*.8}}
      const n=(Math.random()-.5)*14;d[q]=r+n;d[q+1]=g+n;d[q+2]=bl+n;d[q+3]=255}
    oc.putImageData(img,0,0)}
  function detect(){const d=img.data,m=mimg.data;let m00=0,m10=0,m01=0,x0=FW,y0=FH,x1=0,y1=0;
    for(let j=0,q=0;j<FH;j++)for(let i=0;i<FW;i++,q+=4){const r=d[q]/255,g=d[q+1]/255,b=d[q+2]/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),c=mx-mn;let h=0;
      if(c>0){h=mx===r?((g-b)/c)%6:mx===g?(b-r)/c+2:(r-g)/c+4;h*=60;if(h<0)h+=360}
      const on=c>0&&(h<=14||h>=346)&&c/mx>=.5&&mx>=.25;
      if(on){m00++;m10+=i;m01+=j;if(i<x0)x0=i;if(i>x1)x1=i;if(j<y0)y0=j;if(j>y1)y1=j;m[q]=m[q+1]=m[q+2]=240}else{m[q]=18;m[q+1]=22;m[q+2]=27}m[q+3]=255}
    mc.putImageData(mimg,0,0);return m00>=AMIN?{a:m00,cx:m10/m00,cy:m01/m00,x0,y0,x1,y1}:m00>0?{a:m00,weak:true,x0,y0,x1,y1}:null}
  // ---- control ----
  const slotDir=()=>{const n=Math.hypot(slot[0],slot[1]);return[slot[0]/n,slot[1]/n]};
  function step(dt){s.tAll+=dt;s.tEst+=dt;
    const v=U.val('v'),dist=U.val('dist');
    if(mode==='auto'){const [px,py]=[.62*Math.cos(s.u),.84*Math.cos(2*s.u)],sp=Math.hypot(px,py)||1;s.u+=v*dt/sp;[s.bx,s.by]=ballAt(s.u)}
    s.trail.push([s.bx,s.by]);if(s.trail.length>150)s.trail.shift();
    // camera at ~30 Hz
    let fresh=false;if(frame++%2===0||!last){render();last=detect();fresh=true}
    const yaw=s.psi+s.phi,cx=s.x+Math.cos(s.psi)*.06,cy=s.y+Math.sin(s.psi)*.06;
    if(last&&!last.weak){s.lost=0;s.state='track';const al=Math.atan((last.cx-FW/2)/F),rp=Math.sqrt(last.a/Math.PI),rho=F*BR/rp,dh=Math.sqrt(Math.max(0,rho*rho-(HC-BR)**2)),bw=yaw-al;
      const e={x:cx+dh*Math.cos(bw),y:cy+dh*Math.sin(bw),d:dh};
      if(fresh&&s.est&&s.tEst>0){const k=.25;s.ev=[s.ev[0]+k*((e.x-s.est.x)/s.tEst-s.ev[0]),s.ev[1]+k*((e.y-s.est.y)/s.tEst-s.ev[1])];s.ev=s.ev.map(q=>clamp(q,-.4,.4))}
      if(fresh||!s.est){s.est=e;s.tEst=0}else s.est.d=dh;
      s.phi+=clamp(-3*al,-PANR,PANR)*dt;s.tOn+=dt}
    else{s.lost+=dt;s.ev=[s.ev[0]*.9,s.ev[1]*.9];if(s.lost>.4){s.state='search';s.phi+=s.sweep*PANR*dt;if(Math.abs(s.phi)>1.05)s.sweep=-Math.sign(s.phi)}}
    s.phi=clamp(s.phi,-1.4,1.4);
    const have=s.est&&s.lost<1.2;let wx=0,wy=0;
    if(task==='hold'){
      // body turns toward the camera's direction; the mecanum base slides to the spot
      const turn=clamp(1.5*s.phi,-.8,.8)*dt;s.psi+=turn;s.phi-=turn;
      let tx=s.x,ty=s.y;if(have){const [ux,uy]=slotDir();tx=s.est.x+ux*dist;ty=s.est.y+uy*dist}
      tx=clamp(tx,-.88,.88);ty=clamp(ty,-.88,.88);s.gx=tx;s.gy=ty;
      wx=(have?s.ev[0]:0)+1.8*(tx-s.x);wy=(have?s.ev[1]:0)+1.8*(ty-s.y);
    }else{
      // line the body up with the camera, then drive straight in or out
      const turn=clamp(3*s.phi,-1.6,1.6)*dt;s.psi+=turn;s.phi-=turn;
      if(s.state==='search'&&s.lost>.8){const t2=s.sweep*.9*dt;s.psi+=t2}
      const hx=Math.cos(s.psi),hy=Math.sin(s.psi);
      if(have){const vr=s.ev[0]*hx+s.ev[1]*hy,ok=Math.abs(s.phi)<.5?1:Math.max(0,1-(Math.abs(s.phi)-.5)*2),vf=clamp(ok*(1.6*(s.est.d-dist)+vr),-VMAX,VMAX);wx=vf*hx;wy=vf*hy;
        s.gx=s.est.x-hx*dist;s.gy=s.est.y-hy*dist}else{s.gx=s.x;s.gy=s.y}
    }
    const wm=Math.hypot(wx,wy);if(wm>VMAX){wx*=VMAX/wm;wy*=VMAX/wm}
    const dvx=wx-s.vx,dvy=wy-s.vy,dm=Math.hypot(dvx,dvy),amax=1.2*dt;s.vx+=dm>amax?dvx/dm*amax:dvx;s.vy+=dm>amax?dvy/dm*amax:dvy;
    s.x=clamp(s.x+s.vx*dt,-.9,.9);s.y=clamp(s.y+s.vy*dt,-.9,.9);
    if(task==='hold'){const [ux,uy]=slotDir();s.ex=Math.hypot(s.bx+ux*dist-s.x,s.by+uy*dist-s.y)}
    else s.ex=Math.abs(Math.hypot(s.bx-cx,s.by-cy)-dist);
    draw()}
  // ---- drawing ----
  let TV=null;
  function draw(){const A=fit(cam),B=fit(mk);A.c.imageSmoothingEnabled=false;A.c.drawImage(off,0,0,A.w,A.h);B.c.imageSmoothingEnabled=false;B.c.drawImage(moff,0,0,B.w,B.h);
    const sx=A.w/FW,sy=A.h/FH;A.c.save();A.c.setLineDash([4,4]);A.c.strokeStyle='rgba(255,255,255,.6)';A.c.beginPath();A.c.moveTo(A.w/2,0);A.c.lineTo(A.w/2,A.h);A.c.stroke();A.c.restore();
    if(last){const col=last.weak?'#ffcc55':'#39ff9a';A.c.strokeStyle=col;A.c.lineWidth=1.5;A.c.strokeRect(last.x0*sx,last.y0*sy,(last.x1-last.x0+1)*sx,(last.y1-last.y0+1)*sy);
      if(!last.weak){const X=last.cx*sx,Y=last.cy*sy;line(A.c,[[X-7,Y],[X+7,Y]],col,1.5);line(A.c,[[X,Y-7],[X,Y+7]],col,1.5);line(A.c,[[A.w/2,A.h-8],[X,A.h-8]],css('--accent'),2.5)}
      txt(A.c,last.weak?`${last.a} px: too small`:`${last.a} px`,6,14,{color:col})}else txt(A.c,'no red pixels',6,14,{color:'#ffcc55'});
    // top view
    const T=fit(top),c=T.c,w=T.w,h=T.h,sc=Math.min(w,h)/2.12,X=x=>w/2+x*sc,Y=y=>h/2-y*sc;TV={X,Y,sc,w,h};
    const ink=css('--ink'),mut=css('--muted'),ln=css('--line'),soft=css('--soft'),good=css('--good'),surf=css('--surface'),acc=css('--accent');
    c.fillStyle=soft;c.fillRect(X(-1),Y(1),2*sc,2*sc);c.strokeStyle=ln;c.lineWidth=1;for(let g=-1;g<=1.001;g+=.25){c.beginPath();c.moveTo(X(g),Y(-1));c.lineTo(X(g),Y(1));c.moveTo(X(-1),Y(g));c.lineTo(X(1),Y(g));c.stroke()}
    c.strokeStyle=ink;c.lineWidth=1.5;c.strokeRect(X(-1),Y(1),2*sc,2*sc);
    const yaw=s.psi+s.phi,cx=s.x+Math.cos(s.psi)*.06,cy=s.y+Math.sin(s.psi)*.06,trk=s.state==='track';
    c.save();c.globalAlpha=trk?.18:.1;c.fillStyle=trk?good:mut;c.beginPath();c.moveTo(X(cx),Y(cy));c.arc(X(cx),Y(cy),.55*sc,-(yaw+FOV/2),-(yaw-FOV/2));c.closePath();c.fill();c.restore();
    c.save();c.setLineDash([3,4]);c.strokeStyle=trk?good:mut;c.beginPath();c.arc(X(cx),Y(cy),.55*sc,-(yaw+FOV/2),-(yaw-FOV/2));c.stroke();c.restore();
    line(c,s.trail.map(p=>[X(p[0]),Y(p[1])]),'rgba(200,30,40,.35)',2);
    const have=s.est&&s.lost<1.2,dist=U.val('dist');
    if(have){c.save();c.setLineDash([2,4]);c.strokeStyle=mut;c.lineWidth=1;c.beginPath();c.arc(X(s.est.x),Y(s.est.y),dist*sc,0,TAU);c.stroke();c.restore()}
    dot(c,X(s.bx),Y(s.by),Math.max(5,BR*sc),'#d0222e',surf,1.5);
    if(have){dot(c,X(s.est.x),Y(s.est.y),Math.max(6,BR*sc+3),null,ink,1.2);const gx=X(s.gx),gy=Y(s.gy);line(c,[[gx-5,gy-5],[gx+5,gy+5]],acc,2);line(c,[[gx-5,gy+5],[gx+5,gy-5]],acc,2)}
    // vehicle
    c.save();c.translate(X(s.x),Y(s.y));c.rotate(-s.psi);const L=.21*sc,W=.17*sc;c.fillStyle=surf;c.strokeStyle=ink;c.lineWidth=1.5;c.fillRect(-L/2,-W/2,L,W);c.strokeRect(-L/2,-W/2,L,W);
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>{c.fillStyle=ink;c.fillRect(a*L*.32-L*.13,b*W*.62-W*.12,L*.26,W*.24);c.strokeStyle=surf;c.lineWidth=1;c.beginPath();c.moveTo(a*L*.32-L*.08,b*W*.62-W*.1*a*b);c.lineTo(a*L*.32+L*.08,b*W*.62+W*.1*a*b);c.stroke()});
    c.strokeStyle=mut;c.lineWidth=1;c.beginPath();c.moveTo(L*.5,0);c.lineTo(L*.85,0);c.stroke();
    c.rotate(-s.phi);c.fillStyle=acc;c.beginPath();c.moveTo(L*.32,0);c.lineTo(L*.12,-W*.2);c.lineTo(L*.12,W*.2);c.closePath();c.fill();c.restore();
    txt(c,'2 × 2 m',X(-1)+4,Y(-1)-5);
    const tru=Math.hypot(s.bx-cx,s.by-cy);U.el('state').textContent=s.state==='track'?(task==='hold'?'holding':'following'):'searching';
    U.set('d',`${s.est&&s.lost<.2?fmt(s.est.d,2):'–'} / ${fmt(tru,2)} m`);U.set('pan',`${sgn(s.phi*180/Math.PI,0)}°`);
    U.set('on',`${s.tAll>.5?Math.round(100*s.tOn/s.tAll):100}%`);U.set('err',`${fmt(s.ex*100,0)} cm`);U.out('v',`${fmt(U.val('v'),2)} m/s`);U.out('dist',`${fmt(dist,2)} m`)}
  // ---- input ----
  const loop=K.loop(top,dt=>step(Math.min(dt,.05)));
  function toWorld(e){const r=top.getBoundingClientRect();return[clamp((e.clientX-r.left-TV.w/2)/TV.sc,-.95,.95),clamp(-(e.clientY-r.top-TV.h/2)/TV.sc,-.95,.95)]}
  top.addEventListener('pointerdown',e=>{if(!TV)return;held=true;if(mode!=='drag'){mode='drag';U.segSet('mode','drag')}[s.bx,s.by]=toWorld(e);top.setPointerCapture(e.pointerId);loop.play();if(K.reduce)step(0)});
  top.addEventListener('pointermove',e=>{if(!held)return;[s.bx,s.by]=toWorld(e);if(!loop.playing)step(0)});
  ['pointerup','pointercancel'].forEach(ev=>top.addEventListener(ev,()=>held=false));
  U.seg('mode',m=>{mode=m;if(m==='auto'){let bu=0,bd=1e9;for(let i=0;i<360;i++){const u=i/360*TAU,[px,py]=ballAt(u),d=Math.hypot(px-s.bx,py-s.by);if(d<bd){bd=d;bu=u}}s.u=bu;loop.play()}});
  const errLabel=host.querySelector('[data-r="err"]').nextElementSibling;
  U.seg('task',t=>{task=t;U.el('compass').hidden=t!=='hold';errLabel.textContent=t==='hold'?'Off its spot':'Off the distance';s.tOn=0;s.tAll=0;loop.play()});
  U.on('v',()=>{s.tOn=0;s.tAll=0;if(!loop.playing)draw()});U.on('dist',()=>{if(!loop.playing)draw()});
  host.querySelectorAll('[data-slot]').forEach(b=>b.addEventListener('click',()=>{slot=b.dataset.slot.split(',').map(Number);host.querySelectorAll('[data-slot]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));s.tOn=0;s.tAll=0;loop.play()}));
  U.el('reset').addEventListener('click',()=>{init();last=null;mode='auto';U.segSet('mode','auto');step(0)});
  init();K.redraw(draw);step(0);
};

/* ---------------------------------------------------------------------
   MOBI-CELL · block model of the three modes on the poster
   (480 × 192 × 192 cm folded). Each part moves between three poses.
   Replace the blocks with the real model once it is exported.
   --------------------------------------------------------------------- */
D['mobi-modes']=function(host,K){
  const MODES=[['1','Driving & working','Everything is folded in, so it drives like the car underneath. The table is up for work.'],
    ['2','Cooking, showering & resting','Support legs down, the kitchen slides out the back, the solar roof lifts, and the shower curtain drops from the roof box.'],
    ['3','Sleeping','The roof box stays up for headroom, the table drops, and the cushions fold out into a bed.']];
  host.innerHTML=`<div class="demo">
    <div class="demo-top"><span class="label live">Live model</span><span class="note">block model · drag to look around</span></div>
    <div class="three-host" data-k="stage"><span class="tip" data-k="tip">loading 3D…</span></div>
    <div class="controls">${seg('mode','Mode',MODES.map(m=>[m[0],m[0]+' · '+m[1]]),'1')}</div>
    <div class="status" data-k="st" role="status">${MODES[0][2]}</div>
    <div class="legend"><span><i style="background:#3f9a5a"></i>kitchen</span><span><i style="background:#e8913a"></i>cushions / bed</span><span><i style="background:#f2d24b"></i>table</span><span><i style="background:#20262c"></i>solar roof</span><span><i style="background:#8fb8e0"></i>shower</span><span><i style="background:#d64545"></i>front storage</span></div>
  </div>`;
  const U=bind(host),stage=U.el('stage'),tip=U.el('tip');
  if(!window.THREE||!THREE.OrbitControls){stage.style.cursor='default';stage.innerHTML='<div class="gallery" style="padding:10px">'+[1,2,3].map(i=>`<figure><img src="media/mobi-cell/mode${i}.webp" alt="Mode ${i}" loading="lazy"><figcaption>Mode ${i}</figcaption></figure>`).join('')+'</div>';
    U.seg('mode',m=>U.el('st').textContent=MODES[+m-1][2]);return}
  const T=THREE,renderer=new T.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));stage.prepend(renderer.domElement);
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,16/9,.1,100);cam.position.set(6.6,4.1,7.2);
  scene.add(new T.HemisphereLight(0xffffff,0x667788,.95));const dl=new T.DirectionalLight(0xffffff,.75);dl.position.set(-4,8,6);scene.add(dl);
  const ctl=new T.OrbitControls(cam,renderer.domElement);ctl.target.set(.2,1.1,0);ctl.enableDamping=true;ctl.enablePan=false;ctl.minDistance=5;ctl.maxDistance=16;ctl.maxPolarAngle=Math.PI*.49;
  ctl.autoRotate=!K.reduce;ctl.autoRotateSpeed=.8;ctl.addEventListener('start',()=>{ctl.autoRotate=false});
  const M=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.55,metalness:.08},o||{}));
  const box=(w,h,d,m)=>{const g=new T.Mesh(new T.BoxGeometry(w,h,d),m);return g},edges=(mesh,c)=>{const e=new T.LineSegments(new T.EdgesGeometry(mesh.geometry),new T.LineBasicMaterial({color:c,transparent:true,opacity:.55}));mesh.add(e);return mesh};
  const root=new T.Group();scene.add(root);
  // ground
  const gnd=new T.Mesh(new T.CircleGeometry(7,48),M(0x9aa5b1,{transparent:true,opacity:.18}));gnd.rotation.x=-Math.PI/2;root.add(gnd);
  // fixed parts
  const white=M(0xe8ecef),chassis=edges(box(4.8,.67,1.92,white),0x7a8692);chassis.position.set(0,.615,0);root.add(chassis);
  [[-1.55,.86],[1.55,.86],[-1.55,-.86],[1.55,-.86]].forEach(([x,z])=>{const w=new T.Mesh(new T.CylinderGeometry(.33,.33,.24,28),M(0x2b2f33));w.rotation.x=Math.PI/2;w.position.set(x,.33,z);root.add(w)});
  const glass=edges(box(3.5,.97,1.92,M(0x9fc3d8,{transparent:true,opacity:.14,depthWrite:false})),0x5f7f99);glass.position.set(.65,1.435,0);root.add(glass);
  const red=box(.8,.26,1.1,M(0xd64545));red.position.set(-1.85,1.08,0);root.add(red);
  [-.45,.45].forEach(z=>{const s=box(.5,.12,.5,M(0x8b949c));s.position.set(-.75,1.12,z);root.add(s);const b=box(.12,.6,.5,M(0x8b949c));b.position.set(-.5,1.45,z);root.add(b)});
  // moving parts with three poses: [x,y,z, rotY, scaleY]
  const P={},add=(k,mesh,poses)=>{P[k]={m:mesh,p:poses};root.add(mesh);mesh.position.set(...poses[0].slice(0,3))};
  add('roof',edges(box(2.1,.36,1.7,M(0xa9b1b8)),0x6b7680),[[1.15,1.74,0],[1.15,2.24,0],[1.15,2.24,0]]);
  add('panel',box(2.2,.05,1.8,M(0x20262c,{roughness:.35,metalness:.3})),[[1.15,1.945,0],[1.15,2.68,0],[1.15,2.445,0]]);
  add('kitchen',edges(box(.62,.46,1.1,M(0x3f9a5a)),0x2a6b3e),[[2.02,1.2,.4],[2.95,1.2,.4],[2.02,1.2,.4]]);
  add('door',box(.04,.95,.9,M(0xdfe4e9,{transparent:true,opacity:.9})),[[2.42,1.43,.5,0],[2.85,1.43,1.0,-1.5],[2.42,1.43,.5,0]]);
  add('cushA',box(1.8,.22,.8,M(0xe8913a)),[[.95,1.07,.5],[.95,1.07,.5],[.95,1.25,.45]]);
  add('cushB',box(1.8,.22,.8,M(0xe8913a)),[[.95,1.3,.5],[.95,1.3,.5],[.95,1.25,-.4]]);
  add('table',box(.85,.04,.62,M(0xf2d24b)),[[.6,1.67,-.45],[.6,1.67,-.45],[.95,1.12,-.4]]);
  add('shower',new T.Mesh(new T.CylinderGeometry(.38,.38,1,28,1,true),M(0x8fb8e0,{transparent:true,opacity:.38,side:T.DoubleSide,depthWrite:false})),[[1.6,1.74,-.45,0,.01],[1.6,1.51,-.45,0,1.1],[1.6,2.24,-.45,0,.01]]);
  [[-2.1,.8],[-2.1,-.8],[2.1,.8],[2.1,-.8]].forEach(([x,z],i)=>add('leg'+i,new T.Mesh(new T.CylinderGeometry(.045,.045,.3,12),M(0x6b7680)),[[x,.27,z,0,.05],[x,.15,z,0,1],[x,.15,z,0,1]]));
  ['a','b','c','d'].forEach((k,i)=>{const x=1.15+(i%2?.98:-.98),z=i<2?.8:-.8;add('post'+k,new T.Mesh(new T.CylinderGeometry(.025,.025,1,8),M(0x3d5fb0)),[[x,1.94,z,0,.01],[x,2.54,z,0,.24],[x,2.43,z,0,.01]])});
  Object.values(P).forEach(o=>{const q=o.p[0];o.m.rotation.y=q[3]||0;o.m.scale.y=q[4]===undefined?1:q[4]});
  let from=null,to=0,u=1;
  function setMode(i){from=Object.fromEntries(Object.entries(P).map(([k,o])=>[k,[o.m.position.x,o.m.position.y,o.m.position.z,o.m.rotation.y,o.m.scale.y]]));to=i;u=K.reduce?.999:0;loop.play()}
  function pose(f){Object.entries(P).forEach(([k,o])=>{const a=from[k],b=o.p[to],r3=b[3]||0,s4=b[4]===undefined?1:b[4];
    o.m.position.set(lerp(a[0],b[0],f),lerp(a[1],b[1],f),lerp(a[2],b[2],f));o.m.rotation.y=lerp(a[3],r3,f);o.m.scale.y=lerp(a[4],s4,f)})}
  function size(){const r=stage.getBoundingClientRect();renderer.setSize(r.width,r.height,false);cam.aspect=r.width/Math.max(1,r.height);cam.updateProjectionMatrix()}
  const ro=new ResizeObserver(()=>{size();renderer.render(scene,cam)});ro.observe(stage);size();
  const loop=K.loop(stage,dt=>{if(u<1&&from){u=Math.min(1,u+dt/1.3);pose(ease(u))}ctl.update();renderer.render(scene,cam)},true);
  K.clean(()=>{ro.disconnect();ctl.dispose();renderer.dispose();renderer.forceContextLoss&&renderer.forceContextLoss()});
  tip.textContent='drag to rotate · scroll to zoom';
  U.seg('mode',m=>{setMode(+m-1);U.el('st').textContent=MODES[+m-1][2]});
  renderer.render(scene,cam);
};

/* ---------------------------------------------------------------------
   QUANTUM GATES · one qubit on the Bloch sphere (gates are rotations).
   --------------------------------------------------------------------- */
D['quantum-bloch']=function(host,K){
  host.innerHTML=`<div class="demo">
    <div class="demo-top"><span class="label live">Live model</span><span class="note">single qubit · drag the sphere</span></div>
    <div class="bloch-grid">
      <canvas data-k="cv" class="cv-bloch" role="img" aria-label="Bloch sphere showing the qubit state; drag to rotate the view"></canvas>
      <div class="state">
        <div><span class="label">State</span><div data-k="psi" style="margin-top:4px"></div></div>
        <div><div style="display:flex;justify-content:space-between"><span>P(|0⟩)</span><span data-k="p0"></span></div><div class="bar"><i data-k="b0"></i></div></div>
        <div><div style="display:flex;justify-content:space-between"><span>P(|1⟩)</span><span data-k="p1"></span></div><div class="bar"><i data-k="b1"></i></div></div>
        <div><span class="label">Last gate</span><div style="margin-top:6px;display:flex;align-items:center;gap:10px"><span data-k="gn">–</span><div class="matrix" data-k="mat"></div></div></div>
        <div><span class="label">Circuit</span><div class="hist" data-k="hist" style="margin-top:4px">|0⟩</div></div>
      </div>
    </div>
    <div class="gates" role="group" aria-label="Quantum gates"><button type="button" data-g="X">X</button><button type="button" data-g="Y">Y</button><button type="button" data-g="Z">Z</button><button type="button" data-g="H">H</button><button type="button" data-g="S">S</button><button type="button" data-g="T">T</button><button type="button" class="reset" data-k="reset">Reset</button></div>
  </div>`;
  const U=bind(host),cv=U.el('cv'),r2=Math.SQRT1_2;
  const C=(re,im)=>({re,im:im||0}),add=(a,b)=>C(a.re+b.re,a.im+b.im),mul=(a,b)=>C(a.re*b.re-a.im*b.im,a.re*b.im+a.im*b.re);
  const G={X:{m:[[C(0),C(1)],[C(1),C(0)]],ax:[1,0,0],a:Math.PI,t:['0','1','1','0']},Y:{m:[[C(0),C(0,-1)],[C(0,1),C(0)]],ax:[0,1,0],a:Math.PI,t:['0','−i','i','0']},
    Z:{m:[[C(1),C(0)],[C(0),C(-1)]],ax:[0,0,1],a:Math.PI,t:['1','0','0','−1']},H:{m:[[C(r2),C(r2)],[C(r2),C(-r2)]],ax:[r2,0,r2],a:Math.PI,t:['1/√2','1/√2','1/√2','−1/√2']},
    S:{m:[[C(1),C(0)],[C(0),C(0,1)]],ax:[0,0,1],a:Math.PI/2,t:['1','0','0','i']},T:{m:[[C(1),C(0)],[C(0),C(r2,r2)]],ax:[0,0,1],a:Math.PI/4,t:['1','0','0','e^(iπ/4)']}};
  let psi,hist,anim=false,az=-.6,el=.32,trail=[],lastG=null;
  const bloch=p=>{const [a,b]=p,ab=mul(C(a.re,-a.im),b);return[2*ab.re,2*ab.im,(a.re*a.re+a.im*a.im)-(b.re*b.re+b.im*b.im)]};
  const rot=(v,k,t)=>{const c=Math.cos(t),s=Math.sin(t),d=v[0]*k[0]+v[1]*k[1]+v[2]*k[2],cr=[k[1]*v[2]-k[2]*v[1],k[2]*v[0]-k[0]*v[2],k[0]*v[1]-k[1]*v[0]];return v.map((x,i)=>x*c+cr[i]*s+k[i]*d*(1-c))};
  function proj(p,R,cx,cy){const[x,y,z]=p,x1=x*Math.cos(az)-y*Math.sin(az),y1=x*Math.sin(az)+y*Math.cos(az);return[cx+y1*R,cy-(z*Math.cos(el)-x1*Math.sin(el))*R,x1*Math.cos(el)+z*Math.sin(el)]}
  function draw(vec){vec=vec||bloch(psi);const {c,w,h}=fit(cv),R=Math.min(w,h)*.36,cx=w/2,cy=h/2,ink=css('--ink'),mut=css('--muted'),ln=css('--line'),acc=css('--accent');
    c.strokeStyle=ln;c.lineWidth=1.2;c.beginPath();c.arc(cx,cy,R,0,TAU);c.stroke();
    const circ=fn=>{let prev=null;for(let i=0;i<=96;i++){const t=i/96*TAU,p=proj(fn(t),R,cx,cy);if(prev){c.save();c.strokeStyle=ln;if(p[2]<0&&prev[2]<0){c.setLineDash([3,3]);c.globalAlpha=.6}c.beginPath();c.moveTo(prev[0],prev[1]);c.lineTo(p[0],p[1]);c.stroke();c.restore()}prev=p}};
    circ(t=>[Math.cos(t),Math.sin(t),0]);circ(t=>[Math.cos(t),0,Math.sin(t)]);
    const ax=(v,lab)=>{const a=proj(v.map(x=>-x),R,cx,cy),b=proj(v,R,cx,cy),e=proj(v.map(x=>x*1.2),R,cx,cy);line(c,[[a[0],a[1]],[b[0],b[1]]],ln,1);txt(c,lab,e[0],e[1]+4,{align:'center'})};
    ax([0,0,1],'|0⟩');ax([1,0,0],'|+⟩');ax([0,1,0],'|+i⟩');const e=proj([0,0,-1.2],R,cx,cy);txt(c,'|1⟩',e[0],e[1]+4,{align:'center'});
    if(trail.length>1){c.save();c.globalAlpha=.55;line(c,trail.map(p=>{const q=proj(p,R,cx,cy);return[q[0],q[1]]}),acc,1.6);c.restore()}
    const o=proj([0,0,0],R,cx,cy),p=proj(vec,R,cx,cy);line(c,[[o[0],o[1]],[p[0],p[1]]],ink,2.5);dot(c,p[0],p[1],6,acc,css('--surface'),2);dot(c,o[0],o[1],2.5,ink)}
  const fc=z=>{const r=Math.abs(z.re)<5e-4?0:z.re,i=Math.abs(z.im)<5e-4?0:z.im;if(!i)return r.toFixed(3);if(!r)return i.toFixed(3)+'i';return r.toFixed(3)+(i<0?' − ':' + ')+Math.abs(i).toFixed(3)+'i'};
  function panel(){const [a,b]=psi,p0=a.re*a.re+a.im*a.im,p1=1-p0;U.el('psi').innerHTML=`(${fc(a)})|0⟩<br>+ (${fc(b)})|1⟩`;
    U.el('p0').textContent=p0.toFixed(3);U.el('p1').textContent=p1.toFixed(3);U.el('b0').style.width=(p0*100)+'%';U.el('b1').style.width=(p1*100)+'%';
    U.el('hist').textContent='|0⟩ '+(hist.length?'→ '+hist.join(' → '):'');const m=U.el('mat');
    if(lastG){U.el('gn').textContent=lastG+' =';m.innerHTML=G[lastG].t.map(s=>`<span>${s}</span>`).join('');m.hidden=false}else{U.el('gn').textContent='–';m.hidden=true}}
  function apply(name){if(anim)return;const g=G[name],v0=bloch(psi);hist.push(name);if(hist.length>14)hist.shift();lastG=name;
    const n=Math.hypot(...g.ax),k=g.ax.map(x=>x/n);trail=[v0];
    const finish=()=>{psi=[add(mul(g.m[0][0],psi[0]),mul(g.m[0][1],psi[1])),add(mul(g.m[1][0],psi[0]),mul(g.m[1][1],psi[1]))];anim=false;draw();panel()};
    if(K.reduce){finish();return}const t0=performance.now();anim=true;
    const f=now=>{if(!K.alive())return;const u=Math.min(1,(now-t0)/650),v=rot(v0,k,g.a*ease(u));trail.push(v);draw(v);if(u<1)requestAnimationFrame(f);else finish()};requestAnimationFrame(f)}
  host.querySelectorAll('[data-g]').forEach(b=>b.addEventListener('click',()=>apply(b.dataset.g)));
  U.el('reset').addEventListener('click',()=>{if(anim)return;psi=[C(1),C(0)];hist=[];trail=[];lastG=null;draw();panel()});
  let drag=false,lx=0,ly=0;
  cv.addEventListener('pointerdown',e=>{drag=true;lx=e.clientX;ly=e.clientY;cv.setPointerCapture(e.pointerId)});
  cv.addEventListener('pointermove',e=>{if(!drag)return;az-=(e.clientX-lx)*.01;el=clamp(el+(e.clientY-ly)*.01,-1.2,1.2);lx=e.clientX;ly=e.clientY;if(!anim)draw()});
  ['pointerup','pointercancel'].forEach(ev=>cv.addEventListener(ev,()=>drag=false));
  psi=[C(r2),mul(C(r2,r2),C(r2))];hist=['H','T'];lastG='T';
  K.redraw(()=>{if(!anim)draw()});draw();panel();
};

/* ---------------------------------------------------------------------
   RYDBERG BLOCKADE · two atoms driven to a Rydberg state (Rb, n ≈ 70).
   Interaction V = C6 / R^6 with C6/h ≈ 862,690 MHz·µm^6; blockade radius
   R_b = (C6/Ω)^(1/6). Pair dynamics in {|gg⟩, (|gr⟩+|rg⟩)/√2, |rr⟩};
   CZ gate: π on the control, 2π on the target, π on the control, solved
   exactly for the |11⟩ input in {|11⟩,|r1⟩,|1r⟩,|rr⟩}.
   Phase circles: the same evolution drawn as a rotation, the y-z plane of
   the Bloch sphere. One atom: |g⟩ ↔ |r⟩ at Ω. The pair: |gg⟩ ↔ |W⟩, at √2 Ω
   when blockaded; leaking into |rr⟩ pulls it inside the circle. A full turn
   returns the ground state with a minus sign (phase π).
   --------------------------------------------------------------------- */
D['quantum-rydberg']=function(host,K){
  host.innerHTML=`<div class="demo">
    <div class="demo-top"><span class="label live">Live model</span>${seg('mode','Show',[['rabi','Two-atom Rabi'],['cz','CZ gate']],'rabi')}</div>
    <canvas data-k="sc" class="cv-chart" role="img" aria-label="Two atoms, their separation and the blockade radius"></canvas>
    <canvas data-k="pc" class="cv-chart" role="img" aria-label="Phase circles: the state of one atom alone and of the pair, rotating between the ground and Rydberg states"></canvas>
    <canvas data-k="ch" class="cv-chart" role="img" aria-label="Chart"></canvas>
    <div class="legend" data-k="lg"></div>
    <div class="controls">${slider('R','Atom spacing R',2,15,0.1,5)}${slider('W','Rabi frequency Ω/2π',0.5,5,0.1,2)}</div>
    <div data-k="rr">${readout([['V','Interaction V/h'],['Rb','Blockade radius'],['f','Pair oscillates at'],['bl','Regime']])}</div>
    <div data-k="rc" hidden>${readout([['ph','Entangling phase'],['lk','Leakage from |11⟩'],['tg','Gate time'],['bl2','Regime']])}
      <div style="overflow-x:auto;margin-top:10px"><table class="mini"><thead><tr><th>Input</th><th>|00⟩</th><th>|01⟩</th><th>|10⟩</th><th>|11⟩</th></tr></thead><tbody><tr><td>Phase picked up</td><td class="num">0</td><td class="num">π</td><td class="num">π</td><td class="num" data-k="p11">π</td></tr></tbody></table></div></div>
  </div>`;
  const U=bind(host),sc=U.el('sc'),ch=U.el('ch'),pc=U.el('pc');const C6=862690;let mode='rabi',tt=0;
  const rb=f=>Math.pow(C6/f,1/6);
  function pair(f,V){const a=f/Math.SQRT2;return jacobi([[0,a,0],[a,0,a],[0,a,V]])}
  function probs(E,t){const [re,im]=evolve(E,[[1,0,0],[0,0,0]],TAU*t);return re.map((x,i)=>x*x+im[i]*im[i])}
  function cz(f,V){const h=f/2;let psi=[[1,0,0,0],[0,0,0,0]];
    const Hc=jacobi([[0,h,0,0],[h,0,0,h],[0,0,0,h],[0,h,h,V]]),Ht=jacobi([[0,0,h,0],[0,0,0,h],[h,0,0,h],[0,h,h,V]]);
    psi=evolve(Hc,psi,TAU*.5/f);psi=evolve(Ht,psi,TAU*1/f);psi=evolve(Hc,psi,TAU*.5/f);
    const a=[psi[0][0],psi[1][0]],pop=a[0]*a[0]+a[1]*a[1];return{ph:Math.atan2(a[1],a[0]),pop}}
  const legR=`<span><i style="background:var(--muted)"></i>both in ground state</span><span><i style="background:var(--accent)"></i>one Rydberg atom</span><span><i style="background:var(--blue)"></i>both Rydberg</span>`;
  const legC=`<span><i style="background:var(--accent)"></i>entangling phase (ideal: π)</span><span><i style="background:var(--warn)"></i>leakage</span>`;
  function scene(P1){const {c,w,h}=fit(sc),R=U.val('R'),f=U.val('W'),Rb=rb(f),ink=css('--ink'),mut=css('--muted'),ln=css('--line'),acc=css('--accent');
    const span=Math.max(R+2*Rb,18),k=Math.min((w-20)/span,(h-28)/(2*Rb+2)),cx=w/2,cy=h/2+4,x1=cx-R*k/2,x2=cx+R*k/2;
    c.save();c.setLineDash([4,4]);c.strokeStyle=R<Rb?acc:ln;c.lineWidth=1.2;c.beginPath();c.arc(x1,cy,Rb*k,0,TAU);c.stroke();c.restore();
    txt(c,`blockade radius ${fmt(Rb,1)} µm`,x1,cy-Rb*k-6,{align:'center',color:R<Rb?acc:mut});
    line(c,[[x1,cy],[x2,cy]],ln,1);txt(c,`R = ${fmt(R,1)} µm`,(x1+x2)/2,cy+18,{align:'center',color:ink});
    const glow=(x,p,lab)=>{dot(c,x,cy,12+10*p,`rgba(255,122,51,${.12+.4*p})`);dot(c,x,cy,6,ink);txt(c,lab,x,cy-16,{align:'center',color:ink})};
    if(mode==='rabi'){glow(x1,P1,'atom 1');glow(x2,P1,'atom 2')}
    else{glow(x1,0,'control');glow(x2,0,'target');
      // pulse sequence
      const bx=Math.min(w-150,w*.62),by=10,bw=34,rows=[['control',[[0,'π'],[2,'π']]],['target',[[1,'2π']]]];
      rows.forEach(([nm,ps],j)=>{const y=by+j*22;txt(c,nm,bx-6,y+14,{align:'right'});line(c,[[bx,y+16],[bx+3*bw+6,y+16]],ln,1);ps.forEach(([i,l])=>{c.fillStyle=css('--soft');c.strokeStyle=ink;c.lineWidth=1;c.fillRect(bx+i*(bw+3),y+3,bw,13);c.strokeRect(bx+i*(bw+3),y+3,bw,13);txt(c,l,bx+i*(bw+3)+bw/2,y+13,{align:'center',color:ink,size:10})})})}}
  let E=null,TM=1;
  // phase circles: the state as a point on the y-z circle of the Bloch sphere, ground at the bottom
  const vec=(ar,ai,br,bi)=>[-2*(ar*bi-ai*br),ar*ar+ai*ai-br*br-bi*bi];
  function phase(V){const {c,w,h}=fit(pc),f=U.val('W'),ink=css('--ink'),mut=css('--muted'),ln=css('--line'),acc=css('--accent'),blue=css('--blue'),surf=css('--surface');
    const nar=w<560,r=Math.min(h*(nar?.25:.29),w*(nar?.125:.15)),cy=h*(nar?.47:.48),t=tt%TM,n=Math.max(2,Math.round(180*t/TM)),reg=V>20*f?2:V>f?1:0;
    const one=s=>{const q=Math.PI*f*s,a=Math.cos(q),b=-Math.sin(q);return{v:vec(a,0,0,b),a:[a,0],rr:0}};
    const two=s=>{const [re,im]=evolve(E,[[1,0,0],[0,0,0]],TAU*s);return{v:vec(re[0],im[0],re[1],im[1]),a:[re[0],im[0]],rr:re[2]*re[2]+im[2]*im[2]}};
    const turns=(fn)=>{let tot=0,prev=null;for(let i=0;i<=n;i++){const v=fn(t*i/n).v,ang=Math.atan2(v[0],v[1]);if(prev!==null){let d=ang-prev;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;tot+=d}prev=ang}return tot/TAU};
    const amp=a=>{const m=Math.hypot(a[0],a[1]),g=Math.atan2(a[1],a[0]);return Math.abs(Math.sin(g))<.2||m<.05?sgn(a[0],2):`${fmt(m,2)} ∠ ${fmt(g/Math.PI,2)}π`};
    const panel=(cx,fn,title,lo,hi,col)=>{
      c.strokeStyle=ln;c.lineWidth=1.2;c.beginPath();c.arc(cx,cy,r,0,TAU);c.stroke();line(c,[[cx,cy-r],[cx,cy+r]],ln,1,[2,3]);
      txt(c,title,cx,cy-r-(nar?18:24),{align:'center',color:ink,weight:500,size:nar?10.5:11.5});
      txt(c,lo,cx,cy+r+14,{align:'center',size:10.5,color:ink});txt(c,hi,cx,cy-r-5,{align:'center',size:10.5,color:acc});
      txt(c,'0',cx-10,cy+r-6,{align:'right',size:9.5});txt(c,'π',cx-8,cy-r+14,{align:'right',size:9.5});
      // the path so far, spiralling out a little each period so the turns stay apart
      const pts=[];for(let i=0;i<=n;i++){const s=t*i/n,v=fn(s).v,k=r*(1+.05*s*f);pts.push([cx+k*v[0],cy+k*v[1]])}
      c.save();c.globalAlpha=.55;line(c,pts,col,1.6);c.restore();
      const o=fn(t),p=[cx+r*o.v[0],cy+r*o.v[1]];arrow(c,cx,cy,p[0],p[1],ink,2,8);dot(c,p[0],p[1],5.5,col,surf,2);dot(c,cx,cy,2.5,ink);
      const tn=turns(fn),y2=cy+r+(nar?28:32);
      txt(c,nar?`${fmt(tn,2)} turns · ${amp(o.a)}`:`${fmt(tn,2)} turns · ground amplitude ${amp(o.a)}`,cx,y2,{align:'center',size:nar?10:10.5,color:ink});
      if(o.rr>.03)txt(c,`both excited |rr⟩ ${fmt(o.rr*100,0)}%`,cx,y2+14,{align:'center',size:10,color:css('--warn')});
      else if(!nar)txt(c,tn>=1?'each full turn: back to the ground state × (−1)':'a full turn = 2π pulse',cx,y2+14,{align:'center',size:10})};
    panel(w*.27,one,nar?'one atom alone':'one atom alone · Ω','|g⟩','|r⟩',mut);
    panel(w*.73,two,reg===2?(nar?'pair, blockaded':'the pair, blockaded · √2 Ω'):reg===1?(nar?'pair, partly blocked':'the pair, partly blockaded'):(nar?'pair, independent':'the pair, not blockaded'),'|gg⟩','|W⟩',acc);
    const mid=reg===2?['√2 ×','faster']:reg===1?['faster,','leaky']:['no','link'],mo={align:'center',size:nar?10:11,color:reg===2?css('--accent-ink'):mut,weight:600};
    if(nar){txt(c,mid[0],w*.5,cy-3,mo);txt(c,mid[1],w*.5,cy+11,mo)}else txt(c,mid.join(' '),w*.5,cy+4,mo)}
  function rabiChart(){const {c,w,h}=fit(ch),f=U.val('W');TM=3/f;const P=plot(c,w,h,{x:[0,TM],y:[0,1],xt:ticks(0,TM,6),yt:[0,.5,1],xf:v=>fmt(v,v<1?2:1),yf:v=>v.toFixed(1),xl:'time (µs)',yl:'probability'});
    const S=[[],[],[]];for(let i=0;i<=300;i++){const t=TM*i/300,p=probs(E,t);for(let j=0;j<3;j++)S[j].push([P.X(t),P.Y(p[j])])}
    P.clip(()=>{line(c,S[0],css('--muted'),2);line(c,S[1],css('--accent'),2.2);line(c,S[2],css('--blue'),2.2)});
    const x=P.X(tt%TM);line(c,[[x,P.y1],[x,P.y0]],css('--ink'),1);const p=probs(E,tt%TM);return p}
  function czChart(){const {c,w,h}=fit(ch),f=U.val('W'),R=U.val('R'),Rb=rb(f);const P=plot(c,w,h,{x:[2,15],y:[0,1],xt:[2,4,6,8,10,12,14],yt:[0,.5,1],yf:v=>v===1?'π · 100%':v===.5?'π/2 · 50%':'0',xl:'atom spacing R (µm)',yl:'phase · leakage'});
    const A=[],L=[];for(let i=0;i<=200;i++){const r=2+13*i/200,o=cz(f,C6/r**6);A.push([P.X(r),P.Y(Math.abs(o.ph)/Math.PI)]);L.push([P.X(r),P.Y(1-o.pop)])}
    P.clip(()=>{line(c,A,css('--accent'),2.2);line(c,L,css('--warn'),2,[5,4])});
    const xb=P.X(Math.min(15,Rb));c.save();c.setLineDash([3,3]);line(c,[[xb,P.y1],[xb,P.y0]],css('--muted'),1);c.restore();txt(c,'R_b',xb+4,P.y1+12);
    const x=P.X(R),o=cz(f,C6/R**6);line(c,[[x,P.y1],[x,P.y0]],css('--ink'),1);dot(c,x,P.Y(Math.abs(o.ph)/Math.PI),4.5,css('--accent'),css('--surface'));return o}
  function draw(){const R=U.val('R'),f=U.val('W'),V=C6/R**6,Rb=rb(f);U.out('R',`${fmt(R,1)} µm`);U.out('W',`${fmt(f,1)} MHz`);
    const reg=V>20*f?'blockaded':V>f?'partly blockaded':'independent atoms';
    if(mode==='rabi'){E=pair(f,V);const p=rabiChart();scene(p[1]/2+p[2]);phase(V);
      U.set('V',V>=1e4?`${(V/1e3).toFixed(0)} GHz`:`${fmt(V,V<10?2:0)} MHz`);U.set('Rb',`${fmt(Rb,2)} µm`);U.set('f',V>20*f?`√2 · Ω = ${fmt(Math.SQRT2*f,2)} MHz`:V<f/20?`Ω = ${fmt(f,2)} MHz each`:'mixed');U.set('bl',reg)}
    else{scene(0);const o=czChart();U.set('ph',`${fmt(Math.abs(o.ph)/Math.PI,3)} π`);U.set('lk',`${fmt((1-o.pop)*100,1)}%`);U.set('tg',`${fmt(2/f,2)} µs`);U.set('bl2',reg);
      U.el('p11').textContent=`${fmt(o.ph/Math.PI,2)} π`}}
  const loop=K.loop(sc,dt=>{if(mode!=='rabi')return false;tt=(tt+dt*TM/4.5)%TM;draw()});
  U.seg('mode',m=>{mode=m;U.el('rr').hidden=m!=='rabi';pc.style.display=m==='rabi'?'':'none';U.el('rc').hidden=m!=='cz';U.el('lg').innerHTML=m==='rabi'?legR:legC;if(m==='rabi'&&!K.reduce)loop.play();draw()});
  U.on('R',draw);U.on('W',()=>{tt=0;draw()});U.el('lg').innerHTML=legR;
  K.redraw(draw);draw();
};

/* ---------------------------------------------------------------------
   QUANTUM · from the Rydberg blockade to a CNOT, step by step.
   Two atoms, levels |0⟩, |1⟩ (ground) and |r⟩ (Rydberg). A laser pulse of
   area θ on one atom rotates its |1⟩, |r⟩ pair:
     |1⟩ → cos(θ/2)|1⟩ − i sin(θ/2)|r⟩,   |r⟩ → −i sin(θ/2)|1⟩ + cos(θ/2)|r⟩
   With the blockade on, a pulse cannot touch an atom whose partner is in |r⟩
   (the doubly excited state is shifted far off resonance). Sequence:
   H(target) · π(control) · 2π(target) · π(control) · Z⊗Z · H(target).
   The three pulses give diag(1,−1,−1,−1) = (Z⊗Z)·CZ; Z⊗Z cancels the single-
   atom signs, leaving CZ, and the two Hadamards make it a CNOT.
   --------------------------------------------------------------------- */
D['quantum-cnot']=function(host,K){
  host.innerHTML=`<div class="demo">
    <div class="demo-top"><span class="label live">Live model</span><span class="note" data-k="st">start</span></div>
    <canvas data-k="circ" class="cv-circ" role="img" aria-label="The gate sequence: Hadamard on the target, three Rydberg pulses, Z on both atoms, Hadamard on the target"></canvas>
    <canvas data-k="sc" class="cv-cnot" role="img" aria-label="The two atoms' energy levels and the four two-qubit amplitudes"></canvas>
    <div class="status" data-k="say" role="status"></div>
    <div class="controls">
      ${seg('in','Input (control, target)',[['0','|00⟩'],['1','|01⟩'],['2','|10⟩'],['3','|11⟩']],'2')}
      ${seg('bl','Blockade',[['1','On: 4 µm apart'],['0','Off: far apart']],'1')}
      ${slider('t','Through the sequence',0,6,0.01,0)}
    </div>
    <div class="btnrow"><button class="btn primary" type="button" data-k="play">Play</button><button class="btn" type="button" data-k="back">Back to start</button></div>
    <canvas data-k="tv" class="cv-truth" style="margin-top:14px" role="img" aria-label="What the sequence does to each input, with the blockade on and off"></canvas>
    <div class="sr-only" data-k="tt"></div>
  </div>`;
  const U=bind(host),circ=U.el('circ'),sc=U.el('sc'),tv=U.el('tv');
  const STEPS=[
    {k:'g',on:'t',lab:'H',say:'Hadamard on the target, one of the gates in Model 1: |0⟩ becomes |+⟩ and |1⟩ becomes |−⟩.'},
    {k:'p',on:'c',th:Math.PI,lab:'π',say:'π pulse on the control. If the control is in |1⟩, the laser lifts it to the Rydberg state |r⟩.'},
    {k:'p',on:'t',th:TAU,lab:'2π',say:'2π pulse on the target: its |1⟩ part goes up to |r⟩ and comes back with a minus sign. If the control is already in |r⟩, the blockade shifts the pair off resonance and the target cannot move at all.'},
    {k:'p',on:'c',th:Math.PI,lab:'π',say:'π pulse on the control brings it back down. Two π pulses make 2π, so the control also returns with a minus sign.'},
    {k:'z',lab:'Z',say:'Z on each atom (Model 1 again) cancels the single-atom minus signs. What is left is one minus sign, on |11⟩ only: a controlled-Z gate.'},
    {k:'g',on:'t',lab:'H',say:'Hadamard on the target again. A controlled-Z between two Hadamards is a CNOT: the target flips only when the control is |1⟩.'}];
  // 9 basis states |a b⟩, a = control, b = target, each 0, 1 or r (= 2); amplitudes as [re, im]
  const idx=(a,b)=>3*a+b,zero=()=>Array.from({length:9},()=>[0,0]);
  function basis(j){const s=zero();s[idx(j>>1,j&1)]=[1,0];return s}
  function pulse(s,on,th,block){const o=s.map(v=>v.slice()),c=Math.cos(th/2),si=Math.sin(th/2);
    for(let other=0;other<3;other++){if(block&&other===2)continue;
      const i1=on==='c'?idx(1,other):idx(other,1),ir=on==='c'?idx(2,other):idx(other,2),[a1,b1]=s[i1],[ar,br]=s[ir];
      // [c, -i s; -i s, c]
      o[i1]=[c*a1+si*br,c*b1-si*ar];o[ir]=[si*b1+c*ar,-si*a1+c*br]}
    return o}
  function hadT(s){const o=zero(),r=Math.SQRT1_2;for(let a=0;a<3;a++){const x=s[idx(a,0)],y=s[idx(a,1)];o[idx(a,0)]=[r*(x[0]+y[0]),r*(x[1]+y[1])];o[idx(a,1)]=[r*(x[0]-y[0]),r*(x[1]-y[1])];o[idx(a,2)]=s[idx(a,2)].slice()}return o}
  const zsign=(a,b)=>(a===1?-1:1)*(b===1?-1:1);
  function zz(s){return s.map((v,i)=>{const g=zsign(Math.floor(i/3),i%3);return[v[0]*g,v[1]*g]})}
  function full(s,st,block){return st.k==='p'?pulse(s,st.on,st.th,block):st.k==='z'?zz(s):hadT(s)}
  function partial(s,st,f,block){if(st.k==='p')return pulse(s,st.on,st.th*f,block);
    if(st.k==='z')return s.map((v,i)=>{const g=zsign(Math.floor(i/3),i%3)<0?Math.cos(Math.PI*f):1;return[v[0]*g,v[1]*g]});
    const e=hadT(s),m=s.map((v,i)=>[(1-f)*v[0]+f*e[i][0],(1-f)*v[1]+f*e[i][1]]),n=Math.sqrt(m.reduce((q,v)=>q+v[0]*v[0]+v[1]*v[1],0))||1;return m.map(v=>[v[0]/n,v[1]/n])}
  let inp=2,block=true,T=0,S=[];
  function chain(j,b){const out=[basis(j)];STEPS.forEach(st=>out.push(full(out[out.length-1],st,b)));return out}
  function stateAt(t){const k=Math.min(5,Math.floor(t)),f=t-k;return t>=6?S[6]:partial(S[k],STEPS[k],f,block)}
  const lab=['0','1','r'],KET=j=>`|${j>>1}${j&1}⟩`;
  function result(j,b){const f=chain(j,b)[6];let best=0,bi=0;for(let q=0;q<4;q++){const v=f[idx(q>>1,q&1)],m=v[0]*v[0]+v[1]*v[1];if(m>best){best=m;bi=q}}
    const v=f[idx(bi>>1,bi&1)];return{to:bi,sign:v[0]<0?'−':''}}
  // both settings side by side: rows are inputs, the filled cell is where each one ends up
  function drawTruth(){const {c,w,h}=fit(tv),ink=css('--ink'),mut=css('--muted'),ln=css('--line'),acc=css('--accent'),blue=css('--blue'),surf=css('--surface'),soft=css('--soft');
    const nar=w<560,gap=nar?14:44,gw=(w-gap)/2,lab=nar?36:52,top=nar?40:46,foot=nar?30:36,cell=Math.min((gw-lab-4)/4,(h-top-foot-16)/4);
    [[true,nar?'Blockade on':'Blockade on · atoms 4 µm apart',nar?'target flips: CNOT':'The target flips when the control is |1⟩: a CNOT'],
     [false,nar?'Blockade off':'Blockade off · atoms far apart',nar?'nothing changes':'Every input comes back as it went in']].forEach(([b,title,say],g)=>{
      const gx=g*(gw+gap),x0=gx+lab+(gw-lab-4*cell)/2,y0=top+14,cur=b===block;
      if(cur){c.save();c.fillStyle=soft;c.fillRect(gx,0,gw,h);c.restore()}
      txt(c,title,gx+gw/2,16,{align:'center',color:b?css('--accent-ink'):ink,weight:600,size:nar?11:12});
      txt(c,cur?'current setting':'',gx+gw/2,30,{align:'center',size:9.5});
      for(let q=0;q<4;q++)txt(c,KET(q),x0+cell*(q+.5),y0-4,{align:'center',size:nar?9.5:10.5,color:mut});
      txt(c,nar?'out →':'output →',x0+4*cell,y0-(nar?16:18),{align:'right',size:9.5});
      for(let j=0;j<4;j++){const y=y0+j*cell,r=result(j,b),moved=r.to!==j;
        txt(c,KET(j),x0-6,y+cell/2+4,{align:'right',size:nar?9.5:10.5,color:j===inp?ink:mut,weight:j===inp?600:400});
        for(let q=0;q<4;q++){c.strokeStyle=ln;c.lineWidth=1;c.strokeRect(x0+q*cell+.5,y+.5,cell-1,cell-1)}
        const cx=x0+r.to*cell,pad=Math.max(3,cell*.14);c.fillStyle=moved?acc:blue;c.globalAlpha=j===inp?1:.75;c.fillRect(cx+pad,y+pad,cell-2*pad,cell-2*pad);c.globalAlpha=1;
        if(r.sign)txt(c,'−',cx+cell/2,y+cell/2+4,{align:'center',color:surf,weight:700,size:12});
        if(moved&&!nar)arrow(c,x0+j*cell+cell/2,y+cell/2,cx+(r.to>j?pad:cell-pad),y+cell/2,acc,1.5,6);
        if(j===inp){c.strokeStyle=ink;c.lineWidth=2;c.strokeRect(x0-1,y+1,4*cell+2,cell-2)}}
      txt(c,nar?'in ↓':'input ↓',x0-6,y0-(nar?16:18),{align:'right',size:9.5});
      txt(c,say,gx+gw/2,y0+4*cell+(nar?16:22),{align:'center',size:nar?10:11,color:b?css('--accent-ink'):ink,weight:500})});
    }
  function table(){U.el('tt').textContent=[true,false].map(b=>`Blockade ${b?'on':'off'}: `+[0,1,2,3].map(j=>{const r=result(j,b);return`${KET(j)} → ${r.sign}${KET(r.to)}`}).join(', ')).join('. ')}
  function recompute(){S=chain(inp,block);table();draw()}
  // ---- drawing ----
  function drawCirc(){const {c,w,h}=fit(circ),ink=css('--ink'),mut=css('--muted'),ln=css('--line'),acc=css('--accent'),soft=css('--soft'),surf=css('--surface'),blue=css('--blue');
    const nar=w<560,x0=nar?62:84,x1=w-14,yC=h*.32,yT=h*.7,sw=(x1-x0)/6,bw=Math.min(sw*.62,54),bh=Math.min(h*.26,30);
    txt(c,'control',x0-10,yC+4,{align:'right',color:ink});txt(c,'target',x0-10,yT+4,{align:'right',color:ink});
    line(c,[[x0,yC],[x1,yC]],ln,1.5);line(c,[[x0,yT],[x1,yT]],ln,1.5);
    // groups under the boxes
    const grp=(a,b,l)=>{const ga=x0+a*sw+4,gb=x0+b*sw-4;line(c,[[ga,h-12],[gb,h-12]],mut,1);txt(c,l,(ga+gb)/2,h-2,{align:'center',size:nar?9:10})};
    grp(0,1,nar?'Model 1':'gate from Model 1');grp(1,4,'Rydberg laser pulses');grp(4,6,nar?'Model 1':'gates from Model 1');
    const k=Math.min(5,Math.floor(T));
    STEPS.forEach((st,i)=>{const cx=x0+(i+.5)*sw,on=i===k&&T<6,done=T>=i+1;
      const box=(y,l,pulseBox)=>{c.fillStyle=on?(pulseBox?'rgba(255,122,51,.18)':'rgba(46,110,200,.15)'):surf;c.strokeStyle=on?(pulseBox?acc:blue):(done?ink:mut);c.lineWidth=on?2:1.2;
        c.fillRect(cx-bw/2,y-bh/2,bw,bh);c.strokeRect(cx-bw/2,y-bh/2,bw,bh);txt(c,l,cx,y+4,{align:'center',color:ink,weight:600,size:12})};
      if(st.k==='z'){box(yC,'Z');box(yT,'Z')}else box(st.on==='c'?yC:yT,st.lab,st.k==='p')});
    const px=x0+Math.min(6,T)*sw;line(c,[[px,6],[px,h-18]],acc,1.5,[4,3])}
  function pops(s){const P=[[0,0,0],[0,0,0]];s.forEach((v,i)=>{const p=v[0]*v[0]+v[1]*v[1];P[0][Math.floor(i/3)]+=p;P[1][i%3]+=p});return P}
  function drawScene(){const {c,w,h}=fit(sc),ink=css('--ink'),mut=css('--muted'),ln=css('--line'),acc=css('--accent'),blue=css('--blue'),soft=css('--soft');
    const s=stateAt(T),P=pops(s),k=Math.min(5,Math.floor(T)),st=STEPS[k],pulsing=st.k==='p'&&T<6&&T>k;
    // phones stack the atoms over the amplitudes; wide screens put them side by side
    const nar=w<560,L=nar?{x:0,y:0,w:w,h:h*.55}:{x:0,y:0,w:w*.46,h:h},B=nar?{x:6,y:h*.57,w:w-12,h:h*.43}:{x:w*.46+20,y:0,w:w*.54-28,h:h};
    // atoms with their level ladders
    const ax=[L.x+L.w*(nar?.3:.27),L.x+L.w*(block?(nar?.62:.66):.86)],ay=L.y+L.h*.56,lw=Math.min(46,L.w*.2),yl=[ay+L.h*.25,ay+L.h*.13,ay-L.h*.3];
    if(!block)txt(c,'… far apart …',(ax[0]+ax[1])/2,ay-4,{align:'center',size:10});
    if(P[0][2]>.02){const R=block?(ax[1]-ax[0])*1.2:lw*.9;c.save();c.beginPath();c.rect(L.x,L.y+20,L.w,L.h-20);c.clip();
      c.globalAlpha=.05+.13*P[0][2];c.fillStyle=acc;c.beginPath();c.arc(ax[0],ay,R,0,TAU);c.fill();
      c.globalAlpha=.25+.5*P[0][2];c.strokeStyle=acc;c.lineWidth=1.2;c.setLineDash([5,4]);c.stroke();c.restore();
      if(block)txt(c,'blockade radius',ax[0],Math.min(L.y+L.h-8,ay+R-8),{align:'center',color:acc,size:10})}
    ['control','target'].forEach((nm,a)=>{const x=ax[a];txt(c,nm,x,L.y+14,{align:'center',color:ink});
      if(pulsing&&(st.on==='c')===(a===0)){const g=c.createLinearGradient(x,L.y+20,x,L.y+L.h);g.addColorStop(0,'rgba(255,122,51,0)');g.addColorStop(.5,'rgba(255,122,51,.28)');g.addColorStop(1,'rgba(255,122,51,0)');c.fillStyle=g;c.fillRect(x-lw*.55,L.y+20,lw*1.1,L.h-24)}
      [0,1,2].forEach(l=>{const y=yl[l];line(c,[[x-lw/2,y],[x+lw/2,y]],l===2?acc:ink,1.6);txt(c,`|${lab[l]}⟩`,x+lw/2+4,y+4,{size:10,color:l===2?acc:mut});
        const p=P[a][l];if(p>.004)dot(c,x,y-7,3+9*Math.sqrt(p),l===2?acc:blue)});
      line(c,[[x-lw*.25,yl[1]-1],[x-lw*.25,yl[2]+1]],ln,1,[2,3])});
    // the blockade at work: the target's laser cannot reach |r⟩ while the control sits there
    if(pulsing&&st.on==='t'&&block&&P[0][2]>.3){const x=ax[1]-lw*.25,y=(yl[1]+yl[2])/2;line(c,[[x-6,y-6],[x+6,y+6]],acc,2.2);line(c,[[x-6,y+6],[x+6,y-6]],acc,2.2);
      txt(c,'blocked',x+10,y+4,{color:acc,size:10,weight:600})}
    // amplitudes of the four two-qubit states, plus what sits in Rydberg states
    const bx0=B.x,bx1=B.x+B.w,by=B.y+B.h*.5,bhh=B.h*.32,bwid=(bx1-bx0)/5,yb=B.y+B.h-6;
    if(nar)line(c,[[0,B.y-4],[w,B.y-4]],ln,1);
    line(c,[[bx0,by],[bx1,by]],ln,1);txt(c,'amplitude',bx0,B.y+14,{color:ink});txt(c,'+1',bx1,by-bhh+4,{align:'right',size:9});txt(c,'−1',bx1,by+bhh+4,{align:'right',size:9});
    let pr=0;s.forEach((v,i)=>{if(Math.floor(i/3)===2||i%3===2)pr+=v[0]*v[0]+v[1]*v[1]});
    [0,1,2,3].forEach(j=>{const v=s[idx(j>>1,j&1)][0],x=bx0+bwid*(j+.5),bw2=bwid*.5;c.fillStyle=v>=0?blue:acc;
      const y1=by-v*bhh;c.fillRect(x-bw2/2,Math.min(by,y1),bw2,Math.abs(y1-by));txt(c,KET(j),x,yb,{align:'center',color:ink,size:nar?10:11});
      if(Math.abs(v)>.05)txt(c,v<0?'−':'+',x,v<0?y1+12:y1-4,{align:'center',color:v<0?acc:blue,size:11,weight:600})});
    const x=bx0+bwid*4.5,bw2=bwid*.5;c.fillStyle=soft;c.strokeStyle=acc;c.lineWidth=1;c.fillRect(x-bw2/2,by-pr*bhh,bw2,pr*bhh);if(pr>.01)c.strokeRect(x-bw2/2,by-pr*bhh,bw2,pr*bhh);
    txt(c,nar?'in |r⟩':'in Rydberg',x,yb,{align:'center',color:acc,size:nar?10:11});txt(c,nar?'(prob.)':'(probability)',x,yb-12,{align:'center',size:9})}
  function draw(){drawCirc();drawScene();drawTruth();const k=Math.min(5,Math.floor(T));
    U.el('st').textContent=T<=0?'start':T>=6?'done':`step ${k+1} of 6`;U.out('t',T>=6?'done':`step ${Math.min(6,Math.floor(T)+1)}`);
    let say=T<=0?`Start in ${KET(inp)}: control ${inp>>1}, target ${inp&1}. Press Play.`:T>=6?(()=>{const r=result(inp,block);return block?`Result: ${KET(inp)} → ${r.sign}${KET(r.to)}. ${(inp>>1)?'The control was |1⟩, so the target flipped.':'The control was |0⟩, so the target stayed.'}`:`Result: ${KET(inp)} → ${r.sign}${KET(r.to)}. Without the blockade the target never sees the control, and the whole sequence cancels out.`})():STEPS[k].say;
    U.el('say').textContent=say}
  const loop=K.loop(sc,dt=>{T=Math.min(6,T+dt/1.6);U.el('t').value=T;draw();if(T>=6){U.el('play').textContent='Play';return false}},false);
  U.el('play').addEventListener('click',()=>{if(T>=6)T=0;U.el('play').textContent='Playing…';loop.play()});
  U.el('back').addEventListener('click',()=>{loop.pause();T=0;U.el('t').value=0;U.el('play').textContent='Play';draw()});
  U.on('t',()=>{loop.pause();U.el('play').textContent='Play';T=U.val('t');draw()});
  U.seg('in',v=>{inp=+v;recompute()});U.seg('bl',v=>{block=v==='1';recompute()});
  K.redraw(draw);recompute();
};

})();
