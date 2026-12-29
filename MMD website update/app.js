/* Molecular Materials & Devices: slide navigation, small interactions and the 3D scenes. */
{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let secs=$$('main section:not([hidden])');let cur=0,paused=still;

/* ---------- uptake bars: percent of starting weight ---------- */
const bars=[['Our polymer A',89.5,1],['Our polymer B',8.55,1],['Light blue gown',.9],['Surgical mask',.8],['Dark blue gown',.6],['N-95 mask',.4],['N-94 mask',.4]];
if($('#bars'))$('#bars').innerHTML=bars.map(([n,v,o])=>`<div class="bar ${o?'n':''}"><span>${n}</span><div><i style="width:${v*.8}%"></i><b>${v}%</b></div></div>`).join('');

/* ---------- slides ---------- */
const go=i=>secs[Math.max(0,Math.min(secs.length-1,i))].scrollIntoView();
const mark=()=>{const m=scrollY+innerHeight*.45;cur=0;secs.forEach((s,i)=>{if(s.offsetTop<=m)cur=i});
 $('#where').textContent=`${cur+1} of ${secs.length}: ${secs[cur].dataset.name}`;
 const key=secs[cur].id;
 $$('#nav a').forEach(a=>{if(!a.hash||a.pathname!==location.pathname||a.classList.contains('cta')&&!document.getElementById('contact'))return;a.hash==='#'+key?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')})};
addEventListener('scroll',mark,{passive:true});addEventListener('resize',mark);mark();
$('#prev').onclick=()=>go(cur-1);$('#next').onclick=()=>go(cur+1);
addEventListener('keydown',e=>{if(e.target.closest('input,button,a')&&!/Arrow|Page/.test(e.key))return;
 const d={ArrowRight:1,ArrowDown:1,PageDown:1,ArrowLeft:-1,ArrowUp:-1,PageUp:-1}[e.key];
 if(!d||e.altKey||e.ctrlKey||e.metaKey)return;
 const s=secs[cur],tall=s.offsetHeight>innerHeight+40;
 if(tall&&/Down|Up/.test(e.key))return; e.preventDefault();go(cur+d)});
const pb=$('#pause');const setP=p=>{paused=p;pb.textContent=p?'Play motion':'Pause motion';pb.setAttribute('aria-pressed',p)};setP(paused);pb.onclick=()=>setP(!paused);
$('#full').onclick=()=>{const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();p?.catch(()=>{})};
const mb=$('.menu'),nv=$('#nav');mb.onclick=()=>mb.setAttribute('aria-expanded',nv.classList.toggle('open'));
nv.onclick=()=>{nv.classList.remove('open');mb.setAttribute('aria-expanded',false)};
$$('[data-h]').forEach(b=>b.tagName==='BUTTON'&&(b.onclick=()=>{$$('button[data-h]').forEach(x=>x.setAttribute('aria-pressed',x===b));$$('#vials img').forEach(i=>i.classList.toggle('on',i.dataset.h===b.dataset.h))}));
if($('#copy'))$('#copy').onclick=async e=>{try{await navigator.clipboard.writeText('mmdinc26@gmail.com');e.target.textContent='Email address copied'}catch{e.target.textContent='Select the address above to copy it'}};

/* ---------- contact form ---------- */
if($('#form')){const f=$('#form'),say=$('#formSay'),btn=f.querySelector('button');
 f.onsubmit=async e=>{e.preventDefault();say.className='say2';let bad=null;
  for(const el of f.querySelectorAll('[required]')){const ok=el.value.trim()&&(el.type!=='email'||/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(el.value.trim()));el.setAttribute('aria-invalid',!ok);if(!ok&&!bad)bad=el}
  if(bad){say.textContent=bad.name==='email'?'Enter a valid email address.':'Fill in your name, email and message.';say.classList.add('bad');bad.focus();return}
  if(f._honey.value)return;
  btn.disabled=true;btn.textContent='Sending…';say.textContent='';
  const body={name:f.name.value.trim(),email:f.email.value.trim(),organization:f.organization.value.trim(),message:f.message.value.trim(),_subject:'New message from mmd-inc.com',_template:'table',_captcha:'false'};
  try{const res=await fetch('https://formsubmit.co/ajax/mmdinc26@gmail.com',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(body)});
   const d=await res.json().catch(()=>({}));if(!res.ok||String(d.success)==='false')throw 0;
   f.reset();say.textContent='Message sent. We will reply by email.'}
  catch{say.textContent='The message could not be sent. Email us at mmdinc26@gmail.com instead.';say.classList.add('bad')}
  btn.disabled=false;btn.textContent='Send message'}}

/* ---------- clinic switch ---------- */
const clinic={p:false,s:false};
const say=()=>{if(!$('#clinicSay'))return;$('#clinicSay').textContent=clinic.p&&clinic.s?'Both sides capture iodine. This is what our paper recommends.':clinic.p?'The patient releases less iodine into the room.':clinic.s?'Iodine still fills the room, but it is held before it reaches the wearer.':'Ordinary gowns and masks do not stop the iodine.'};
if($('#tp')){$('#tp').onchange=e=>{clinic.p=e.target.checked;say();clinic.dress?.()};$('#ts').onchange=e=>{clinic.s=e.target.checked;say();clinic.dress?.()}};say();

/* ---------- reactor plates switch ---------- */
const shield={on:still,auto:true,set(v){shield.on=v;$$('[data-sh]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.sh==='1')===v))}};
$$('[data-sh]').forEach(b=>b.onclick=()=>{shield.auto=false;shield.set(b.dataset.sh==='1')});shield.set(shield.on);

/* ---------- 3D ---------- */
let R;try{R=new THREE.WebGLRenderer({canvas:$('#gl'),alpha:true,antialias:true})}catch(e){}
if(!R){$('#gl').remove();$$('.stage').forEach(s=>{s.classList.add('flat');s.innerHTML='<svg viewBox="0 0 64 56" aria-hidden="true"><use href="#mark"/></svg>'})}
else{
R.localClippingEnabled=true;R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.98;R.setPixelRatio(Math.min(devicePixelRatio,innerWidth<821?1.5:2));
const V=(x,y,z)=>new THREE.Vector3(x,y,z),rnd=(a,b)=>a+Math.random()*(b-a),C=h=>new THREE.Color(h).convertSRGBToLinear();
/* studio light boxes become the reflections on every surface */
const env=(()=>{const s=new THREE.Scene();s.background=C('#8d86a0');const b=(w,h,x,y,z,k)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(k,k,k),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
 b(9,9,0,9,1,4);b(4,9,-9,2,3,3);b(4,9,9,1,2,2);b(14,3,0,-8,3,.5);const g=new THREE.PMREMGenerator(R),t=g.fromScene(s,.03).texture;return t})();
const mat=(c,o={})=>new THREE.MeshPhysicalMaterial({color:C(c),roughness:.38,metalness:0,clearcoat:.5,clearcoatRoughness:.25,envMapIntensity:.65,...o});
const mesh=(g,m,p,par)=>{const x=new THREE.Mesh(g,m);if(p)x.position.copy(p);par&&par.add(x);return x};
const rod=(a,b,r,m,par,r2=r)=>{const d=b.clone().sub(a),x=mesh(new THREE.CylinderGeometry(r2,r,d.length(),20),m,a.clone().add(b).multiplyScalar(.5),par);x.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return x};
/* ---- shared shader pieces ---- */
const NOISE=`float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return ns(p)*.55+ns(p*2.1+3.)*.28+ns(p*4.3+7.)*.17;}
`;
const SAME='vec3 place(vec3 q){return q;}';
const RIBBON=`vec3 place(vec3 q){float u=q.x,v=q.y,t=uT*.45,tw=u*.42+sin(t*.8)*.35+.5;
 vec3 c=vec3(u,sin(u*.62+t)*.85,cos(u*.5+t*.8)*.8);float r=v+sin(u*2.1+t*2.+v*1.5)*.05;
 return c+vec3(0.,cos(tw),sin(tw))*r+vec3(0.,-sin(tw),cos(tw))*(sin(v*2.6+u*1.3+t*2.2)*.16+q.z);}`;
const GOWN=`uniform vec3 uG;uniform float uSw;vec3 bz(float l,float s){vec3 a=vec3(s*.33,1.4,0.),b=vec3(s*.66,1.16,0.),c=vec3(s*.86,.3,.16);return mix(mix(a,b,l),mix(b,c,l),l);}
vec3 place(vec3 q){float t=uT,a=q.x,h=q.y;
 if(q.z<.5){float w=1.-h,k=clamp(h/.84,0.,1.),n=smoothstep(.82,1.,h);
  float r=mix(mix(uG.x,.46,pow(k,.5)),.19,n),y=mix(uG.y,1.42,k)+.19*sqrt(n);
  r+=(sin(a*7.+sin(h*3.+t*.5)*.7)*.055+sin(a*13.+2.)*.018)*w*w+sin(a*5.+h*9.)*.008*w;
  vec3 p=vec3(cos(a)*r,y,sin(a)*r*mix(.62,.85,n));p.x+=sin(t*.8+h*2.2)*.07*w*uSw;p.z+=cos(t*.65+h*2.6)*.08*w*uSw;p.y+=sin(a*3.+t*1.1)*.025*w*w*uSw;return p;}
 float s=q.z<1.5?-1.:1.,l=h*uG.z;vec3 p=bz(l,s),T=normalize(bz(l+.02,s)-p),N=normalize(cross(T,vec3(0,0,1))),B=cross(N,T);
 float r=mix(.2,.21,h)+sin(h*19.+a*2.)*.01+sin(a*4.+h*5.)*.012*h;p+=(N*cos(a)+B*sin(a))*r;float g=l*l*uSw;p.x+=sin(t*.9+s)*.05*g;p.z+=cos(t*.75+s*2.)*.07*g;return p;}`;
const ROLL=`uniform float uL;vec3 place(vec3 q){float x=q.x;if(x<uL)return vec3(x,sin(x*1.2+q.z*.6+uT*.6)*.015,q.y);float g=x-uL,R0=.92,an=0.;an=g/(R0*.82);float R=R0-an*.02;return vec3(uL+sin(an)*R,R0-cos(an)*R,q.y);}`;

/* textile bump: a drawn plain weave */
const weave=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');for(let i=0;i<2;i++)for(let j=0;j<2;j++){const v=(i+j)%2,g=v?x.createLinearGradient(i*32,0,i*32+32,0):x.createLinearGradient(0,j*32,0,j*32+32);g.addColorStop(0,'#222');g.addColorStop(.5,'#eee');g.addColorStop(1,'#222');x.fillStyle=g;x.fillRect(i*32,j*32,32,32)}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t})();
let uid=0;
/* fabric: shape comes from place(), amber spreads through it as uDye rises */
const fabric=(color,place,U,{rep=[60,20],at='position*1.4',dye='',...o}={})=>{const b=weave.clone();b.needsUpdate=true;b.repeat.set(...rep);
 const m=mat(color,{roughness:.78,clearcoat:0,side:2,bumpMap:b,bumpScale:.012,envMapIntensity:.6,...o}),id='f'+uid++;U.uDye=U.uDye||{value:.5};U.uA={value:C('#f08a10')};
 m.customProgramCacheKey=()=>id;m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader='uniform float uT;varying vec3 vQ;varying vec3 vO;\n'+place+'\n'+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 p0=place(position);vec3 objectNormal=normalize(cross(place(position+vec3(.012,0,0))-p0,place(position+vec3(0,.012,0))-p0));').replace('#include <begin_vertex>',`vec3 transformed=p0;vO=position;vQ=${at};`);
  s.fragmentShader='uniform float uT,uDye;uniform vec3 uA;varying vec3 vQ;varying vec3 vO;\n'+NOISE+(dye.head||'')+'\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  ${dye.body||`float n=fbm(vQ+vec3(0.,0.,uT*.035));float e=.78-uDye*.62,k=smoothstep(e,e+.1,n);float rim=k*(1.-smoothstep(e+.1,e+.24,n));diffuseColor.rgb=mix(diffuseColor.rgb,mix(uA,uA*.62,rim),k*.93);`}`)};return m};
const sheet=(nu,nv,u0,u1,v0,v1,z=0)=>{const g=new THREE.PlaneGeometry(1,1,nu,nv),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,u0+(p.getX(i)+.5)*(u1-u0),v0+(p.getY(i)+.5)*(v1-v0),z);return g};
const add=(g,m,par)=>{const x=mesh(g,m,null,par);x.frustumCulled=false;return x};

/* vapor: thousands of soft particles that condense to small amber grains where they are caught */
const vapors=[];
const vapor=(par,n,fn,{place=SAME,U={uT:{value:0}},size=.17,vio='#8b46e8',amt=1,swirl=.55,hold='#f9a11b'}={})=>{if(innerWidth<821)n=Math.round(n*.55);const f=[],t=[],s=[];for(let i=0;i<n;i++){const p=fn(i);f.push(p.from.x,p.from.y,p.from.z);t.push(p.to.x,p.to.y,p.to.z);s.push(Math.random(),p.dur||8,p.stay?1:0,rnd(.5,1.4))}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(f,3));g.setAttribute('aTo',new THREE.Float32BufferAttribute(t,3));g.setAttribute('aS',new THREE.Float32BufferAttribute(s,4));
 const u={...U,uPx:{value:1},uAmt:{value:amt},uSz:{value:size},uW:{value:swirl},uV:{value:new THREE.Color(vio)},uC:{value:new THREE.Color(hold)}};
 const m=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,vertexShader:`uniform float uT,uPx,uAmt,uSz,uW;attribute vec3 aTo;attribute vec4 aS;varying float vA,vC;
 ${place}
 void main(){float k=fract(uT/aS.y+aS.x),tr=aS.z>.5?.46:1.,p=clamp(k/tr,0.,1.),e=p*p*(3.-2.*p),sd=aS.x*40.;vec3 to=aS.z>.5?place(aTo):aTo,w=mix(position,to,e);
 float am=uW*sin(3.1416*p)*(aS.z>.5?1.:1.3);w+=am*vec3(sin(w.y*1.7+uT*.5+sd*.12)+.5*sin(w.z*3.1-uT*.7+sd),cos(w.x*1.5-uT*.4+sd*.1)+.5*sin(w.x*2.9+uT*.6+sd),sin(w.x*1.9+uT*.45)+.5*cos(w.y*2.7+sd))*.6;
 vC=smoothstep(.93,1.,p)*aS.z;vA=smoothstep(0.,.1,k)*(aS.z>.5?1.-smoothstep(.93,1.,k):1.-smoothstep(.45,1.,k))*uAmt;
 vec4 mv=modelViewMatrix*vec4(w,1.);gl_Position=projectionMatrix*mv;gl_Position.z-=.00022*vC*gl_Position.w;gl_PointSize=uSz*aS.w*mix(.22,1.,smoothstep(.0,.4,p))*mix(1.,.15,vC)*uPx/-mv.z;}`,
 fragmentShader:`uniform vec3 uV,uC;varying float vA,vC;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;vec3 c=mix(uV,mix(uC*1.08,uC*.72,smoothstep(.2,1.,d)),vC);float a=mix(exp(-d*d*3.6)*.3*(1.-d),smoothstep(1.,.8,d),vC);gl_FragColor=vec4(c,a*vA);}`});
 const x=new THREE.Points(g,m);x.frustumCulled=false;x.renderOrder=3;par.add(x);x.u=u;x.onBeforeRender=(r,sc,cam)=>{};vapors.push(u);return x};
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*x*(x*(x*6-15)+10)};
const shadowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(20,5,45,.42)');g.addColorStop(.5,'rgba(20,5,45,.15)');g.addColorStop(1,'rgba(20,5,45,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
const shadow=(par,x,y,z,w,d)=>{const m=mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}),V(x,y,z),par);m.rotation.x=-Math.PI/2;return m};

/* an empty garment that moves in the air */
const garment=(color,{hem=.74,len=0,sleeve=1,dye=0,trim='#ffffff',sway=1}={})=>{const g=new THREE.Group(),U={uT:{value:0},uSw:{value:sway},uG:{value:V(hem,len,sleeve)},uDye:{value:dye}};
 const m=fabric(color,GOWN,U,{bumpScale:.006,rep:[130,64],at:'vec3(cos(position.x),position.y*1.9+position.z*3.,sin(position.x))*1.5'});
 add(sheet(120,54,-Math.PI/2*3,Math.PI/2,0,1,0),m,g);for(const z of[1,2])add(sheet(36,40,0,Math.PI*2,0,1,z),m,g);
 const collar=mesh(new THREE.TorusGeometry(.185,.022,12,48),mat(trim,{roughness:.6}),V(0,1.61,0),g);collar.rotation.x=Math.PI/2;collar.scale.y=.85;
 g.U=U;g.m=m;g.spot=()=>Math.random()<.72?V(rnd(0,6.28),rnd(.05,.95),0):V(rnd(0,6.28),rnd(.15,1),Math.random()<.5?1:2);return g};
/* pleated face mask */
const faceMask=(color,dye)=>{const g=new THREE.Group(),U={uT:{value:0},uDye:{value:dye}};const P='vec3 place(vec3 q){float x=q.x,y=q.y;return vec3(sin(x*1.15)*.25,y*.15*(1.-.22*x*x),cos(x*1.15)*.21+(1.-y*y)*.035-.12+abs(fract(y*2.+.25)-.5)*.022);}';
 const m=fabric(color,P,U,{rep:[26,16],at:'position*1.3'});add(sheet(50,60,-1,1,-1,1),m,g);const l=mat('#ffffff',{roughness:.7});for(const s of[-1,1]){const c=new THREE.CatmullRomCurve3([V(s*.226,.105,-.035),V(s*.29,.1,-.17),V(s*.3,0,-.23),V(s*.29,-.1,-.17),V(s*.226,-.105,-.035)]);mesh(new THREE.TubeGeometry(c,30,.007,8),l,null,g)}g.U=U;g.m=m;return g};

const VIO=C('#b98cff'),AMB=C('#ff8200');
const dum=new THREE.Object3D(),col=new THREE.Color();
const swarm=(par,n,size,route,vio=VIO)=>{const m=new THREE.InstancedMesh(new THREE.SphereGeometry(size,18,14),mat('#ffffff',{roughness:.22}),n*2);m.frustumCulled=false;par.add(m);
 const P=[...Array(n)].map((_,i)=>({...route(i),t:-rnd(0,6),ph:rnd(0,9),ax:V(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize()}));const pos=V();
 return(dt,T)=>{P.forEach((p,i)=>{p.t+=dt;const d=p.dur||3,k=Math.max(0,Math.min(1,p.t/d)),e=k*k*(3-2*k),life=d+(p.stay?p.hold||7:0);
  if(p.t>life+.6){Object.assign(p,route(i),{t:-rnd(0,1.2)})}
  pos.copy(p.from).lerp(p.to,e);const w=(p.wob??.35)*(1-(p.stay?e:0))*Math.min(1,Math.max(0,p.t));
  pos.x+=Math.sin(T*1.1+p.ph)*w;pos.y+=Math.cos(T*.9+p.ph*2)*w;pos.z+=Math.sin(T*.8+p.ph*3)*w;
  const s=p.t<0?0:p.stay?Math.min(1,p.t*2)*Math.max(0,Math.min(1,(life+.6-p.t)/.6)):Math.sin(Math.PI*Math.min(1,p.t/(life+.6)))**.5||0;
  const caught=p.stay?Math.max(0,Math.min(1,(p.t-d*.9)/.5)):0;col.copy(vio).lerp(AMB,caught);
  const a=T*.8*(1-caught)+p.ph;for(const q of[0,1]){const o=(q?1:-1)*size*.82;dum.position.set(pos.x+Math.cos(a)*o,pos.y+Math.sin(a)*o,pos.z+p.ax.z*o*.4);dum.scale.setScalar(Math.max(.0001,s));dum.updateMatrix();m.setMatrixAt(i*2+q,dum.matrix);m.setColorAt(i*2+q,col)}});
  m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}};


/* ---- people ---- */
const bzj=(l,s)=>{const a=V(s*.33,1.4,0),b=V(s*.66,1.16,0),c=V(s*.86,.3,.16);return a.lerp(b,l).lerp(b.clone().lerp(c,l),l)};
const headGeo=(()=>{const g=new THREE.SphereGeometry(.25,48,36),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const k=Math.max(0,-y/.25);p.setXYZ(i,x*(.87-.2*k*k),y*1.13,z*(.95-.07*k*k)+k*k*.02)}g.computeVertexNormals();return g})();
/* worn: 'gown','coat','scrubs','casual' */
const human=({skin='#c98f6b',hair='short',hairColor='#2a1a14',wear='gown',color='#9fd3e3',pants='#33405e',mask=null,legs=true,smile=1,clip=null}={})=>{
 const g=new THREE.Group(),sk=mat(skin,{roughness:.55,clearcoat:.12}),hr=mat(hairColor,{roughness:.6,clearcoat:.3}),dk=mat('#20141c',{roughness:.25}),cut={gown:{len:-.3,hem:.66,sleeve:.5},coat:{len:-.32,hem:.64,sleeve:.93},scrubs:{len:.36,hem:.5,sleeve:.5},casual:{len:.4,hem:.49,sleeve:.93}}[wear];
 const G=garment(color,{...cut,sway:.3});g.add(G);g.G=G;G.U.uDye.value=0;
 const hd=new THREE.Group();hd.position.set(0,2,.03);g.add(hd);g.head=hd;mesh(headGeo,sk,null,hd);
 rod(V(0,1.5,-.01),V(0,1.84,.01),.115,sk,g,.1);
 for(const x of[-1,1]){const ear=mesh(new THREE.SphereGeometry(.05,16,12),sk,V(x*.215,-.005,-.01),hd);ear.scale.set(.5,1,.75);
  const w=mesh(new THREE.SphereGeometry(.034,20,14),mat('#ffffff',{roughness:.2}),V(x*.083,.035,.207),hd);w.scale.set(1.15,.85,.5);mesh(new THREE.SphereGeometry(.02,16,12),dk,V(x*.081,.034,.222),hd).scale.z=.5;
  const br=mesh(new THREE.TorusGeometry(.05,.0075,8,16,1.5),hr,V(x*.084,.06,.213),hd);br.rotation.z=.82;br.rotation.y=x*.3}
 const ns=mesh(new THREE.SphereGeometry(.03,18,14),sk,V(0,-.03,.243),hd);ns.scale.set(.8,1.3,.8);
 const mo=mesh(new THREE.TorusGeometry(.05,.008,8,20,smile>0?1.7:1.4),mat('#8c3f3a'),V(0,smile>0?-.075:-.165,.216),hd);mo.rotation.z=smile>0?-2.42:.87;
 if(hair!=='none'){const cp=mesh(new THREE.SphereGeometry(.262,48,28,0,7,0,1.5),hr,V(0,.035,-.028),hd);cp.scale.set(.9,1.12,1.02);cp.rotation.x=-.42;
  if(hair==='bun'){mesh(new THREE.SphereGeometry(.1,24,18),hr,V(0,.27,-.16),hd)}
  if(hair==='long'){const b=mesh(new THREE.SphereGeometry(.27,36,28),hr,V(0,-.1,-.17),hd);b.scale.set(.98,1.42,.5)}
  if(hair==='curly')for(let i=0;i<34;i++){const a=rnd(0,6.28),e=rnd(.15,1.35),q=V(Math.cos(a)*Math.sin(e)*.24,Math.cos(e)*.28+.03,Math.sin(a)*Math.sin(e)*.25-.04);if(q.z<.14||q.y>.2)mesh(new THREE.SphereGeometry(rnd(.06,.085),14,12),hr,q,hd)}}
 for(const x of[-1,1]){const st=cut.sleeve,P=[];for(let k=0;k<=8;k++)P.push(bzj(Math.max(.1,st-.15)+(1-Math.max(.1,st-.15))*k/8,x));mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),16,.078,16),sk,null,g);const e=bzj(1,x),hn=mesh(new THREE.SphereGeometry(.09,24,18),sk,e.clone().add(V(x*.005,-.08,.02)),g);hn.scale.set(.72,1.35,.95);const th=mesh(new THREE.SphereGeometry(.035,14,12),sk,e.clone().add(V(-x*.05,-.06,.08)),g);th.scale.y=1.6}
 if(legs){const pm=wear==='gown'?sk:mat(pants,{roughness:.75,clearcoat:0}),sh=mat(wear==='gown'?'#ffffff':'#2a2038',{roughness:.5});for(const x of[-1,1]){rod(V(x*.17,-1.16,0),V(x*.2,.75,0),wear==='gown'?.085:.125,pm,g,wear==='gown'?.13:.2);const f=mesh(new THREE.SphereGeometry(.13,24,16),sh,V(x*.18,-1.2,.08),g);f.scale.set(.85,.62,1.65)}}
 if(wear==='coat'){const sh=mat('#7fb7dd',{roughness:.7,side:2}),q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute([-.13,1.585,.14,.13,1.585,.14,0,1.12,.36],3));q.setAttribute('normal',new THREE.Float32BufferAttribute([0,.4,.9,0,.4,.9,0,.4,.9],3));q.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,.5,1],2));mesh(q,sh,V(0,0,.035),g);
  const st=mat('#2b1c40',{roughness:.3});mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0,1.6,-.16),V(-.17,1.56,0),V(-.2,1.3,.31),V(-.08,1.02,.385),V(.1,1.0,.385),V(.21,1.3,.31),V(.17,1.56,0),V(0,1.6,-.16)]),80,.016,10),st,null,g);const d=mesh(new THREE.CylinderGeometry(.052,.052,.03,28),mat('#d8d2e6',{metalness:.7,roughness:.2}),V(.01,.93,.405),g);d.rotation.x=1.4;rod(V(.01,1.0,.39),V(.01,.95,.4),.012,st,g);mesh(new THREE.BoxGeometry(.15,.1,.012),mat('#ffffff'),V(.24,1.02,.345),g).rotation.y=.35}
 if(wear==='scrubs'){const b=mesh(new THREE.BoxGeometry(.1,.14,.012),mat('#ffffff'),V(.2,1.06,.335),g);b.rotation.y=.3;mesh(new THREE.BoxGeometry(.1,.035,.014),mat('#43188a'),V(.2,1.11,.337),g).rotation.y=.3}
 const K=faceMask(mask||'#ffffff',0);K.position.set(0,-.085,.095);K.scale.set(.94,1.05,1);hd.add(K);K.visible=!!mask;g.K=K;
 g.traverse(o=>{if(clip&&o.material){o.material.clippingPlanes=clip}});
 g.tick=T=>{G.U.uT.value=T;K.U.uT.value=T};g.base=[G.m.color.clone(),K.m.color.clone(),K.visible];g.ph=rnd(0,6);
 /* k: 0 ordinary clothing, 1 polymer apparel */
 g.dress=k=>{G.m.color.copy(g.base[0]).lerp(POLY,k);K.m.color.copy(g.base[1]).lerp(POLY,k);G.U.uDye.value=k*.4;K.U.uDye.value=k*.4;K.visible=g.base[2]||k>.3};
 return g};
const POLY=C('#c5822f');
/* a thyroid gland that glows through the neck */
const thyroid=(par,c='#8b1fff')=>{const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:C(c),toneMapped:false});for(const x of[-1,1]){const l=mesh(new THREE.SphereGeometry(.042,18,14),m,V(x*.042,.012,0),g);l.scale.set(.75,1.5,.5);l.rotation.z=x*-.22}mesh(new THREE.SphereGeometry(.03,14,12),m,V(0,-.02,.004),g).scale.set(1.3,.6,.5);
 const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:new THREE.Color(c),transparent:true,depthWrite:false,toneMapped:false}));halo.scale.setScalar(.8);g.add(halo);g.halo=halo;g.m=m;g.position.set(0,1.655,.125);par.add(g);return g};
const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.25,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
const rbox=(w,h,d,rad,m,p,par)=>{const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+rad,y);s.lineTo(x+w-rad,y);s.quadraticCurveTo(x+w,y,x+w,y+rad);s.lineTo(x+w,y+h-rad);s.quadraticCurveTo(x+w,y+h,x+w-rad,y+h);s.lineTo(x+rad,y+h);s.quadraticCurveTo(x,y+h,x,y+h-rad);s.lineTo(x,y+rad);s.quadraticCurveTo(x,y,x+rad,y);const b=Math.min(.03,d/3),g=new THREE.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:4,curveSegments:10});g.translate(0,0,-d/2+b);return mesh(g,m,p,par)};

const build={
chain(S){const g=new THREE.Group();S.add(g);g.rotation.z=.36;const C1=mat('#fbf9ff',{roughness:.12,clearcoat:1}),B=mat('#cfc0f0',{roughness:.2}),D=mat('#ff9d14',{roughness:.15,clearcoat:1}),sites=[],sg=new THREE.SphereGeometry(.23,36,28);
 const strand=(y,z,ph,n=28)=>{const at=[...Array(n)].map((_,i)=>{const x=i*.56-n*.28;return V(x,y+(i%2?.25:-.25)+Math.sin(x*.55+ph)*.7,z+Math.cos(x*.45+ph)*.85)});at.forEach((p,i)=>{mesh(sg,C1,p,g);const q=at[i+1];if(!q)return;if(i%4===1){const u=q.clone().sub(p).cross(V(0,0,1)).normalize().multiplyScalar(.1);rod(p.clone().add(u),q.clone().add(u),.055,D,g);rod(p.clone().sub(u),q.clone().sub(u),.055,D,g);sites.push(p.clone().add(q).multiplyScalar(.5))}else rod(p,q,.07,B,g)})};
 strand(1.9,-1.5,.4);strand(0,.5,2.2);strand(-2,-.6,4.3);
 const near=r=>{const s=sites[Math.floor(Math.random()*sites.length)],d=V(rnd(-1,1),rnd(-1,1),rnd(-.4,1)).normalize().multiplyScalar(rnd(.28,r));return s.clone().add(d)};
 const v=vapor(g,5200,i=>{if(i%7===0)return{from:V(rnd(-7,7),rnd(3,5),rnd(-3,2)),to:V(rnd(-7,7),rnd(-5,-3),rnd(-3,1)),dur:rnd(12,20)};const t=near(.6);return{from:t.clone().add(V(rnd(-2,2),rnd(2,4.5)*(i%2?1:-1),rnd(0,3))),to:t,dur:rnd(10,18),stay:1}},{size:.44,vio:'#c9a2ff',swirl:.7});
 const sw=swarm(g,34,.17,i=>{const t=sites[i%sites.length].clone().add(V(rnd(-.1,.1),(i%2?1:-1)*.36,.3));return{from:t.clone().add(V(rnd(-3,3),rnd(3,5)*(i%2?1:-1),rnd(0,3))),to:t,dur:rnd(3,5),stay:1,hold:rnd(9,18)}});
 for(let i=0;i<120;i++)sw(.1,i*.1);
 return{cam:[0,0,9.8],at:[0,0,0],tick(dt,T,mx,my){v.u.uT.value=T;sw(dt,T);g.rotation.y=Math.sin(T*.15)*.2+mx*.22;g.rotation.x=Math.sin(T*.12)*.1+my*.12}}},

clinic(S){const g=new THREE.Group();S.add(g);const fy=.5,fh=2.3,fw=1.84,clip=[new THREE.Plane(V(0,1,0),-fy-.02)];
 const F=[['#bfe6e0',-1.98],['#ffe0ad',0],['#dccff7',1.98]].map(([c,x])=>{const f=new THREE.Group();f.position.set(x,fy+fh/2,-1);g.add(f);rbox(fw+.14,fh+.14,.1,.16,mat('#43188a',{roughness:.3}),V(0,0,-.1),f);rbox(fw,fh,.06,.1,mat(c,{roughness:.9,clearcoat:0}),V(0,0,-.03),f);rbox(fw+.14,.12,.62,.05,mat('#43188a',{roughness:.3}),V(0,-fh/2-.03,.24),f);return f});
 const put=(o,x,y,z,k,ry)=>{o.position.set(x,y,z);o.scale.setScalar(k);o.rotation.y=ry;g.add(o);return o};
 const people=[put(human({skin:'#e3b08c',hair:'bun',hairColor:'#6b3a1e',wear:'scrubs',color:'#2f9c95',pants:'#2f9c95',mask:'#e9f6f4',clip}),-2.36,.8,-.72,.78,.18),put(human({skin:'#8a5a3c',hair:'short',wear:'scrubs',color:'#3f78b5',pants:'#3f78b5',mask:'#e9f6f4',clip}),-1.6,.88,-.8,.78,-.05),
  put(human({skin:'#c98f6b',hair:'short',wear:'casual',color:'#4f6fa8',smile:-1,clip}),.32,.88,-.84,.78,-.12),put(human({skin:'#d9a27c',hair:'long',hairColor:'#23140f',wear:'casual',color:'#c2476a',smile:-1,clip}),-.42,.76,-.68,.76,.1),put(human({skin:'#d09a75',hair:'curly',hairColor:'#23140f',wear:'casual',color:'#f2c14b',smile:-1,clip}),.0,.3,-.42,.6,0),
  put(human({skin:'#7a4d33',hair:'short',hairColor:'#17100d',wear:'coat',color:'#ffffff',mask:'#e6eefb',clip}),1.98,.58,-.72,.88,-.15)];
 const neck=people.map(p=>thyroid(p,'#ff2b4e'));neck.forEach(n=>n.traverse(o=>{if(o.material&&o.material.depthTest)o.renderOrder=4}));
 /* bed */
 const bed=new THREE.Group();bed.position.set(.1,-3.02,.75);g.add(bed);const w=mat('#ffffff',{roughness:.4}),st=mat('#b9b3cc',{metalness:.6,roughness:.25}),sheetM=mat('#f4f0fc',{roughness:.85,clearcoat:0});
 rbox(4,.16,1.5,.06,w,V(0,.62,0),bed);rbox(3.9,.26,1.4,.1,sheetM,V(0,.84,0),bed);const back=rbox(1.5,.22,1.36,.1,sheetM,V(-1.5,1.42,0),bed);back.rotation.z=-1.12;const pil=mesh(new THREE.SphereGeometry(.5,36,24),w,V(-1.6,1.98,0),bed);pil.scale.set(.32,.62,1);pil.rotation.z=.4;
 rbox(.12,1.7,1.6,.05,mat('#43188a',{roughness:.3}),V(-2.12,1.1,0),bed);rbox(.12,1,1.6,.05,mat('#43188a',{roughness:.3}),V(2.05,.82,0),bed);for(const x of[-1.75,1.75])for(const z of[-.55,.55]){rod(V(x,.12,z),V(x,.6,z),.045,st,bed);const wh=mesh(new THREE.TorusGeometry(.085,.035,12,24),mat('#2b1c40'),V(x,.1,z),bed)}
 for(const y of[1.12,1.3])rod(V(-.25,y,.76),V(1.25,y,.76),.028,st,bed);for(const x of[-.25,.5,1.25])rod(V(x,.9,.76),V(x,1.3,.76),.028,st,bed);
 const bl=new THREE.PlaneGeometry(2.9,1.56,80,44),bp=bl.attributes.position;for(let i=0;i<bp.count;i++){const x=bp.getX(i),z=bp.getY(i),e=1-Math.pow(Math.abs(z)/.78,6),leg=Math.exp(-((Math.abs(z)-.24)**2)/.03)*.2,ft=Math.exp(-((x-1.05)**2)/.035)*.18*Math.exp(-(z*z)/.13),kn=Math.exp(-((x+.05)**2)/.2)*.1;bp.setXYZ(i,x+.5,.94+Math.max(0,e)*.06+(leg*(x<1.2?1:0)*Math.min(1,(1.35-x)*3)+ft+kn*Math.exp(-(z*z)/.2))*Math.max(0,e)-(1-Math.max(0,e))*.3+Math.sin(x*9+z*4)*.008,z)}bl.computeVertexNormals();mesh(bl,mat('#9fc9ea',{roughness:.9,clearcoat:0,side:2}),null,bed);
 rod(V(-2.55,0,-.5),V(-2.55,2.75,-.5),.028,st,bed);rod(V(-2.55,2.72,-.5),V(-2.2,2.72,-.5),.02,st,bed);const bag=rbox(.26,.42,.1,.06,mat('#cfe8f7',{transparent:true,opacity:.75,roughness:.1}),V(-2.2,2.42,-.5),bed);
 const lean=new THREE.Group();lean.position.set(-1.0,.72,.05);lean.rotation.z=.2;bed.add(lean);const pt=human({skin:'#d9a883',hair:'short',hairColor:'#5b5560',wear:'gown',color:'#7cc4de',legs:false,smile:-1});pt.rotation.y=.62;lean.add(pt);pt.scale.setScalar(.9);pt.position.y=.1;pt.head.rotation.y=-.12;const th=thyroid(pt);shadow(g,.1,-3.01,.75,6,3);
 g.updateMatrixWorld(true);const src=k=>pt.localToWorld(k%3===0?V(rnd(-.07,.07),rnd(1.86,1.95),.28):k%3===1?V(rnd(-.06,.06),1.66,.16):V(rnd(-.45,.45),rnd(.7,1.4),rnd(0,.3)));
 const loc=(o,q)=>o.worldToLocal(q.clone()),U={uT:{value:0}};
 const hits=people.map(o=>vapor(o.G,650,i=>{const a=rnd(.3,2.84);return{from:loc(o.G,src(i)),to:Math.random()<.75?V(a,rnd(.3,.97),0):V(rnd(0,6.28),rnd(.1,.6),i%2?1:2),dur:rnd(7,12),stay:1}},{place:GOWN,U:o.G.U,size:.26,swirl:.3,hold:'#d4164a'}));
 const own=vapor(pt.G,1500,i=>({from:i%2?V(rnd(-.08,.08),1.6,.05):V(rnd(-.2,.2),rnd(.8,1.4),0),to:Math.random()<.75?V(rnd(.2,2.94),rnd(.35,.97),0):V(rnd(0,6.28),rnd(.1,1),i%2?1:2),dur:rnd(6,10),stay:1}),{place:GOWN,U:pt.G.U,size:.16,amt:0,swirl:.08});
 const room=vapor(g,1700,i=>{const f=loc(g,src(i));return{from:f,to:V(rnd(-2.9,2.9),rnd(-.6,2.6),rnd(-.4,1.2)),dur:rnd(8,13)}},{U,size:.36,swirl:.45,amt:.8});
 const red=new THREE.Color('#d4164a'),amb=new THREE.Color('#f9a11b');let p=0,s=0;
 const tags=['Nurses','Family','Doctor'].map((n,i)=>({at:V([-1.98,0,1.98][i],fy-.17,-.6),name:n})).concat([{at:V(-1.15,-3.3,.9),name:'Patient after treatment',plain:1}]);
 return{cam:[0,.35,11.5],at:[0,-.12,0],tags,tick(dt,T,mx,my,E){const k=dt?Math.min(1,dt*2):1;p+=((clinic.p?1:0)-p)*k;s+=((clinic.s?1:0)-s)*k;U.uT.value=T;[...people,pt].forEach(o=>{o.tick(T);o.head.rotation.x=Math.sin(T*.6+o.ph)*.03});people.forEach(o=>o.dress(s));pt.dress(p);
  const out=1-.8*p;hits.forEach(h=>{h.u.uAmt.value=.25+.75*out;h.u.uC.value.copy(red).lerp(amb,s)});own.u.uAmt.value=p;room.u.uAmt.value=out*.8;const pu=.5+.5*Math.sin(T*3);th.halo.scale.setScalar(.8+.35*pu);neck.forEach((n,i)=>{const v=(1-s)*(1-.6*p)*ease((E-1.5-i*.25)/1.5);n.visible=v>.04;n.halo.material.opacity=v*(.55+.45*pu);n.halo.scale.setScalar(.45+.3*pu);n.children.forEach(c=>{if(c.isMesh)c.visible=v>.5})});
  tags.forEach((t,i)=>{if(i<3){t.state=clinic.s?'ok':clinic.p?'mid':'bad';t.note=clinic.s?'Iodine held by apparel':clinic.p?'Less exposed':'Exposed'}});g.rotation.y=mx*.09}}},

core(S){const g=new THREE.Group();S.add(g);const U={uT:{value:0},uDye:{value:.5}},N=11,d=.52,A=.16,half=(N-1)*d/2;
 const m=fabric('#f7f2ff','vec3 place(vec3 q){return q;}',U,{rep:[60,3],at:'position*1.15',bumpScale:.006,roughness:.5,clearcoat:.35});
 m.onBeforeCompile=(o=>s=>{o(s);s.vertexShader=s.vertexShader.replace(/vec3 p0=place\(position\);vec3 objectNormal=[^;]+;/,'vec3 p0=position;vec3 objectNormal=normal;')})(m.onBeforeCompile);
 const tubes=[];for(const ax of[0,1])for(let i=0;i<N;i++){const pts=[];for(let k=0;k<=N*4+8;k++){const x=-half-d+k*d/4,z=Math.cos(Math.PI*(x+half)/d)*A*((i+ax)%2?1:-1),y=-half+i*d;pts.push(ax?V(y,x,z):V(x,y,z))}mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),150,.165,14),m,null,g)}
 const spot=()=>{const ax=Math.random()<.5,i=Math.floor(rnd(0,N)),x=rnd(-half,half),y=-half+i*d,z=Math.cos(Math.PI*(x+half)/d)*A*((i+(ax?1:0))%2?1:-1),a=rnd(.5,2.64),r=.17;return ax?V(y+Math.cos(a)*r,x,z+Math.sin(a)*r):V(x,y+Math.cos(a)*r,z+Math.sin(a)*r)};
 const v=vapor(g,6500,()=>{const t=spot();return{from:V(t.x*1.1+rnd(-1.4,1.4),t.y*1.1+rnd(-1.2,1.2),rnd(2.4,4.6)),to:t,dur:rnd(9,17),stay:1}},{U,size:.36,swirl:.45,amt:.9});
 return{cam:[-.1,.2,12],at:[-.25,0,.4],tick(dt,T,mx,my,E){U.uT.value=T;U.uDye.value=.1+.5*ease(E/7);g.rotation.y=-.62+Math.sin(T*.17)*.22+mx*.3;g.rotation.x=.2+my*.12}}},

paper(S){const g=new THREE.Group();S.add(g);g.rotation.set(0,-.55,0);const n=8,D=[...Array(n)].map(()=>V(0,0,-9)),U={uT:{value:0},uL:{value:0},uDye:{value:1},uD:{value:D}};
 const quilt=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#777';x.fillRect(0,0,128,128);x.strokeStyle='#111';x.lineWidth=7;x.beginPath();for(const o of[-128,0,128]){x.moveTo(o,0);x.lineTo(o+128,128);x.moveTo(o+128,0);x.lineTo(o,128)}x.stroke();const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t})();
 const m=fabric('#fffdfa',ROLL,U,{at:'position',bumpScale:.03,roughness:.9,dye:{head:`uniform vec3 uD[${n}];`,body:`float k=0.,rm=0.;for(int i=0;i<${n};i++){float r=uD[i].z;if(r>0.){float d=length(vO.xy-uD[i].xy)+(fbm(vec3(vO.xy*3.2,float(i)*5.))-.5)*.42*min(1.,r*2.);float a=1.-smoothstep(r-.05,r+.02,d);k=max(k,a);rm=max(rm,a*smoothstep(r-.2,r-.02,d));}}diffuseColor.rgb=mix(diffuseColor.rgb,mix(uA*1.12,uA*.6,rm),k*.94);`}});
 quilt.repeat.set(26,8);m.bumpMap=quilt;const L=13;add(sheet(420,24,-2.9,L-2.9,-1.45,1.45),m,g);
 const core=mesh(new THREE.CylinderGeometry(.3,.3,2.95,40,1,true),mat('#c98b45',{side:2,roughness:.8}),V(0,0,0),g);core.rotation.x=Math.PI/2;const sh=shadow(g,0,-.03,0,9,5);
 const drops=D.map((d,i)=>{const b=mesh(new THREE.SphereGeometry(.11,28,20),mat('#7a2fe0',{roughness:.05,clearcoat:1}),V(0,5,0),g);return{b,x:-2.1+(i%4)*1.05+rnd(-.2,.2),z:(i<4?-.62:.62)+rnd(-.22,.22),o:((i*5)%8)*.85,r:rnd(.36,.58)}});
 const v=vapor(g,1500,i=>{const q=drops[i%n],a=rnd(0,6.28),r=Math.sqrt(Math.random())*q.r;return{from:V(q.x+rnd(-.8,.8),rnd(1.2,2.8),q.z+rnd(-.8,.8)),to:V(q.x+Math.cos(a)*r,.03,q.z+Math.sin(a)*r),dur:rnd(7,12),stay:1}},{size:.36,amt:0,swirl:.3});
 return{cam:[.2,4.4,9.4],at:[.1,.45,0],tick(dt,T,mx,my,E){const un=ease(E/3.2),l=-2.2+un*4.5;U.uT.value=v.u.uT.value=T;U.uL.value=l;core.position.set(l,.92,0);sh.position.x=-.5;g.rotation.y=-.55+mx*.16+Math.sin(T*.2)*.05;v.u.uAmt.value=ease((E-4)/3)*.9;
  drops.forEach((q,i)=>{const t=E-3-q.o,c=t<0?-1:t%15,f=Math.min(1,c/.75);q.b.visible=c>=0&&f<1;q.b.position.set(q.x,3.6-3.55*f*f,q.z);q.b.scale.set(1,1+f*.35,1);const r=c<.75?0:q.r*(1-Math.exp(-(c-.75)*.9))*(1-ease((c-13)/2));D[i].set(q.x,q.z,r)})}}},

patient(S){const g=new THREE.Group();S.add(g);const mk=(x,poly)=>{const o=human({skin:'#d9a883',hair:'long',hairColor:'#4a2a1a',wear:'gown',color:'#f4f8ff',smile:poly?1:-1,mask:poly?'#ffffff':null});o.position.set(x,-.55,0);o.rotation.y=x<0?.2:-.2;g.add(o);o.th=thyroid(o);
  const d=mesh(new THREE.CylinderGeometry(1.28,1.32,.1,90),mat(poly?'#f29a1f':'#ffffff',{roughness:.5}),V(x,-1.91,0),g);shadow(g,x,-1.85,0,2.2,1.4);return o};
 const L=mk(-1.5,0),R2=mk(1.5,1);R2.dress(1);const UL={uT:{value:0}};
 const src=i=>i%6===0?V(rnd(-.05,.05),rnd(1.88,1.92),.27):i%3===1?V(rnd(-.06,.06),1.66,.14):V(rnd(-.5,.5),rnd(.2,1.4),rnd(-.25,.3));
 vapor(L,2000,i=>{const f=src(i),a=rnd(0,6.28);return{from:f,to:f.clone().add(V((i%2?1:-1)*rnd(.55,1.45),rnd(-.5,1.25),rnd(-1.1,.5))),dur:rnd(5,9)}},{U:UL,size:.32,vio:'#7a35e0',swirl:.2,amt:.72});
 const own=vapor(R2.G,2600,i=>({from:i%2?V(rnd(-.06,.06),1.5,0):V(rnd(-.2,.2),rnd(.4,1.3),0),to:Math.random()<.74?V(rnd(0,6.28),rnd(.04,.97),0):V(rnd(0,6.28),rnd(.1,1),i%2?1:2),dur:rnd(6,11),stay:1}),{place:GOWN,U:R2.G.U,size:.15,swirl:.06,vio:'#6d1fe0'});
 const few=vapor(R2,60,i=>{const f=src(0);return{from:f,to:f.clone().add(V(rnd(-.8,.8),rnd(.1,.9),rnd(.2,.9))),dur:rnd(5,9)}},{U:UL,size:.3,vio:'#6d1fe0',swirl:.2});
 const tags=[{at:V(-1.5,-2.14,.9),name:'Ordinary gown',note:'Iodine escapes into the room',state:'bad'},{at:V(1.5,-2.14,.9),name:'Our apparel',note:'Iodine held in the fabric',state:'ok'}];
 return{cam:[0,.35,9.4],at:[0,-.18,0],tags,tick(dt,T,mx,my){UL.uT.value=T;[L,R2].forEach(o=>{o.tick(T);const p=.5+.5*Math.sin(T*3);o.th.halo.scale.setScalar(.42+.2*p);o.rotation.y=(o===L?.2:-.2)+mx*.25+Math.sin(T*.4)*.06});R2.G.U.uDye.value=.46+.06*Math.sin(T*.4)}}},

staff(S){const g=new THREE.Group();S.add(g);const L=[human({skin:'#7a4d33',hair:'short',hairColor:'#17100d',wear:'coat',color:'#ffffff',mask:'#ffffff'}),human({skin:'#e3b08c',hair:'bun',hairColor:'#6b3a1e',wear:'gown',color:'#ffffff',mask:'#ffffff'}),human({skin:'#d9a27c',hair:'long',hairColor:'#23140f',wear:'gown',color:'#ffffff',mask:'#ffffff'})];
 const X=[0,-1.75,1.75];L.forEach((o,i)=>{o.position.set(X[i],-.55,i?-.45:.35);o.rotation.y=[0,.28,-.28][i];o.dress(1);g.add(o);o.updateMatrixWorld(true);
  vapor(o.G,1700,()=>{const a=rnd(-.2,3.34);return{from:V(Math.cos(a)*rnd(2.2,3.6),rnd(-.6,2.9),Math.sin(a)*rnd(1.8,3)),to:Math.random()<.74?V(rnd(-.3,3.44),rnd(.04,.97),0):V(rnd(0,6.28),rnd(.1,1),Math.random()<.5?1:2),dur:rnd(9,16),stay:1}},{place:GOWN,U:o.G.U,size:.3,vio:'#c9a2ff',swirl:.4,amt:.85})});
 mesh(new THREE.CylinderGeometry(2.85,2.9,.1,120),mat('#126473',{roughness:.6}),V(0,-1.91,-.1),g);L.forEach((o,i)=>shadow(g,X[i],-1.85,o.position.z,1.8,1.2));
 const tags=['Doctor','Nurse','Visitor'].map((n,i)=>({at:V(X[i],i?2.12:2.2,i?-.45:.35),name:n}));
 return{cam:[0,.5,9.9],at:[0,-.1,0],tags,tick(dt,T,mx,my,E){L.forEach((o,i)=>{o.tick(T+i*3);o.G.U.uDye.value=.12+.38*ease((E-i*.6)/8);o.head.rotation.y=Math.sin(T*.4+i*2)*.12});g.rotation.y=mx*.16}}},

box(S){const g=new THREE.Group();S.add(g);g.position.y=-.1;const half=(r0,r1,h,m,ph,par)=>{const p=[[r0,-h/2],[r1-.07,-h/2],[r1,-h/2+.07],[r1,h/2-.07],[r1-.07,h/2],[r0,h/2],[r0,-h/2]].map(a=>new THREE.Vector2(...a));return mesh(new THREE.LatheGeometry(p,64,ph,Math.PI),m,null,par)};
 const shell=mat('#ffffff',{roughness:.3,side:2}),glass=mat('#ffffff',{transparent:true,opacity:.13,roughness:.05,side:2,depthWrite:false}),U={uT:{value:0},uDye:{value:.3}};
 const lin=fabric('#f7e3c2',SAME,U,{rep:[30,16],at:'position*1.6',bumpScale:.02});lin.onBeforeCompile=(o=>s=>{o(s);s.vertexShader=s.vertexShader.replace(/vec3 p0=place\(position\);vec3 objectNormal=[^;]+;/,'vec3 p0=position;vec3 objectNormal=normal;')})(lin.onBeforeCompile);
 const bk=new THREE.Group(),fr=new THREE.Group(),top=new THREE.Group(),bot=new THREE.Group();g.add(bk,fr,top,bot);half(1.42,1.6,2.5,shell,Math.PI/2,bk);half(1.2,1.4,2.4,lin,Math.PI/2,bk);half(1.42,1.6,2.5,glass,-Math.PI/2,fr);
 const cap=(par,s)=>{mesh(new THREE.CylinderGeometry(1.6,1.6,.2,96),shell,V(0,s*.12,0),par);mesh(new THREE.CylinderGeometry(1.36,1.36,.16,72),lin,V(0,-s*.06,0),par);const r=mesh(new THREE.TorusGeometry(1.6,.045,12,96),mat('#43188a',{roughness:.25}),V(0,s*.03,0),par);r.rotation.x=Math.PI/2};cap(top,1);cap(bot,-1);
 const vial=new THREE.Group();g.add(vial);const prof=[[0,-.62],[.4,-.62],[.46,-.56],[.46,.18],[.42,.3],[.2,.42],[.2,.6]].map(a=>new THREE.Vector2(...a));const vg=mesh(new THREE.LatheGeometry(prof,56),mat('#e9dcff',{transparent:true,opacity:.5,roughness:.05,side:2,depthWrite:false}),null,vial);vg.renderOrder=2;mesh(new THREE.CylinderGeometry(.41,.39,.6,48),mat('#6d2fd0',{roughness:.1,emissive:C('#5a1fc4'),emissiveIntensity:.5}),V(0,-.29,0),vial);mesh(new THREE.CylinderGeometry(.245,.245,.22,40),mat('#43188a',{roughness:.3}),V(0,.68,0),vial);
 const v=vapor(g,3600,i=>{const a=rnd(Math.PI*.5,Math.PI*1.5)+Math.PI/2*1,y=rnd(-1.05,1.05);const q=i%5===0?V(Math.cos(rnd(0,6.28))*rnd(.5,1.1),-1.16,Math.sin(rnd(0,6.28))*rnd(.5,1.1)):V(Math.sin(a)*1.19,y,Math.cos(a)*1.19);return{from:V(rnd(-.1,.1),rnd(.35,.75),rnd(-.1,.1)),to:q,dur:rnd(7,12),stay:1}},{size:.15,swirl:.16,amt:0,vio:'#6d2fd0'});
 shadow(g,0,-1.95,0,5,3.4);
 return{cam:[0,2.1,8.8],at:[0,.1,0],tick(dt,T,mx,my,E){const c=E%18,cl=ease((c-.6)/3)*(1-ease((c-14.5)/3)),o=1-cl;U.uT.value=v.u.uT.value=T;fr.position.z=o*1.9;bk.position.z=-o*1.1;top.position.y=1.32+o*1;bot.position.y=-1.32-o*.35;vial.position.y=o*.15+Math.sin(T)*.03;v.u.uAmt.value=ease((c-3)/2.5)*(1-ease((c-13.5)/1.5));U.uDye.value=.12+.55*ease((c-4)/7)*(1-ease((c-15.5)/2.5));g.rotation.y=-.5+Math.sin(T*.22)*.35+mx*.35;g.rotation.x=.05+my*.08}}},

reactor(S){const g=new THREE.Group();S.add(g);g.position.y=-1.35;g.scale.setScalar(1.12);const c=mat('#e9e3f5',{roughness:.75,clearcoat:0,side:2}),pur=mat('#43188a',{roughness:.25}),gl=new THREE.MeshBasicMaterial({color:C('#ffc46b')});
 mesh(new THREE.CylinderGeometry(3,3.1,.12,120),mat('#2b1654',{roughness:.6}),V(0,-.07,0),g);for(const q of[2.8,3.6,4.6]){const t=mesh(new THREE.TorusGeometry(q,.008,6,160),new THREE.MeshBasicMaterial({color:C('#7a4bd0'),transparent:true,opacity:q<3?.9:1.2/q}),V(0,q<3?0:-.12,0),g);t.rotation.x=Math.PI/2}
 /* cooling tower stays bare: it releases only water vapor */
 const tp=[...Array(34)].map((_,i)=>{const y=i/33;return new THREE.Vector2(.5*Math.sqrt(1+((y-.74)/.42)**2*.72),y*2.1)});mesh(new THREE.LatheGeometry(tp,72),c,V(-1.55,0,-1.35),g);
 const rx=-.62,rz=.3,R0=.98,Hc=1.25;mesh(new THREE.CylinderGeometry(R0,R0,Hc,80),c,V(rx,Hc/2,rz),g);mesh(new THREE.SphereGeometry(R0,80,40,0,6.3,0,1.571),c,V(rx,Hc,rz),g);
 const hx=1.45,hz=.2,hw=1.7,hh=1,hd=1.5;mesh(new THREE.BoxGeometry(hw,hh,hd),c,V(hx,hh/2,hz),g);mesh(new THREE.BoxGeometry(.55,.4,.5),c,V(.5,.2,.45),g);for(let k=0;k<5;k++)mesh(new THREE.BoxGeometry(.12,.1,.02),gl,V(hx-.6+k*.3,.2,hz+hd/2+.005),g);
 /* polymer plates: curved patches that follow each surface */
 const tone=['#e8890f','#dc7d08','#f0961f','#d27405'].map(k=>mat(k,{roughness:.42,clearcoat:.35,side:2})),plates=[],off=.055,th=.05;
 const plate=(F,u0,u1,v0,v1,ord)=>{const n=7,pos=[],idx=[],P=(u,v,o)=>F(u0+(u1-u0)*u,v0+(v1-v0)*v,o),mid=P(.5,.5,off),out=P(.5,.5,off+1).sub(mid).normalize();for(const o of[off+th,off])for(let i=0;i<=n;i++)for(let k=0;k<=n;k++){const q=P(i/n,k/n,o).sub(mid);pos.push(q.x,q.y,q.z)}const N=(n+1)**2,id=(i,k,l)=>l*N+i*(n+1)+k;for(let i=0;i<n;i++)for(let k=0;k<n;k++)idx.push(id(i,k,0),id(i+1,k,0),id(i+1,k+1,0),id(i,k,0),id(i+1,k+1,0),id(i,k+1,0));for(let i=0;i<n;i++)for(const[A,B]of[[[i,0],[i+1,0]],[[i,n],[i+1,n]],[[0,i],[0,i+1]],[[n,i],[n,i+1]]])idx.push(id(...A,0),id(...B,0),id(...B,1),id(...A,0),id(...B,1),id(...A,1));
  {const v=k=>V(pos[k*3],pos[k*3+1],pos[k*3+2]),A=v(idx[0]);if(v(idx[1]).sub(A).cross(v(idx[2]).sub(A)).dot(out)<0)for(let i=0;i<idx.length;i+=3)[idx[i+1],idx[i+2]]=[idx[i+2],idx[i+1]]}
  let q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));q.setIndex(idx);q=q.toNonIndexed();q.computeVertexNormals();const a=q.attributes.normal;/* smooth outer face */const pa=q.attributes.position,face=n*n*6;for(let i=0;i<face;i++){const nn=F.n?F.n(V(pa.getX(i),pa.getY(i),pa.getZ(i)).add(mid)):out;a.setXYZ(i,nn.x,nn.y,nn.z)}
  const m=mesh(q,tone[Math.floor(Math.random()*4)],mid,g);m.home=mid;m.dir=out.clone().add(V(0,.25,0));m.ord=ord;plates.push(m)};
 const dome=(u,v,o)=>V(rx+Math.cos(u)*Math.cos(v)*(R0+o),Hc+Math.sin(v)*(R0+o),rz+Math.sin(u)*Math.cos(v)*(R0+o));dome.n=q=>q.sub(V(rx,Hc,rz)).normalize();
 const cyl=(u,v,o)=>V(rx+Math.cos(u)*(R0+o),v,rz+Math.sin(u)*(R0+o));cyl.n=q=>V(q.x-rx,0,q.z-rz).normalize();const gap=.018;
 for(let l=0;l<3;l++)for(let k=0;k<14;k++){const a=k/14*6.2832+l*.224;plate(cyl,a+gap,a+.4488-gap,.02+l*.41,.02+l*.41+.395,l*.1+k/14*.12)}
 [[0,.42,14],[.42,.82,12],[.82,1.2,8]].forEach(([v0,v1,n],l)=>{for(let k=0;k<n;k++){const w=6.2832/n,a=k*w+l*.2;plate(dome,a+gap,a+w-gap,v0+.012,v1-.012,.36+l*.12+k/n*.1)}});
 const capP=mesh(new THREE.SphereGeometry(R0+off+th,40,12,0,6.3,0,.355),tone[0],V(rx,Hc,rz),g);capP.home=V(rx,Hc,rz);capP.dir=V(0,1.2,0);capP.ord=.78;plates.push(capP);
 const face=(o0,U_,V_,nrm,nu,nv,lu,lv,b)=>{const F=(u,v,o)=>o0.clone().addScaledVector(U_,u).addScaledVector(V_,v).addScaledVector(nrm,o);for(let i=0;i<nu;i++)for(let k=0;k<nv;k++)plate(F,i*lu/nu+.014,(i+1)*lu/nu-.014,k*lv/nv+.014,(k+1)*lv/nv-.014,b+(i+k)/(nu+nv)*.22)};
 const x0=hx-hw/2,x1=hx+hw/2,z0=hz-hd/2,z1=hz+hd/2;face(V(x0,.36,z1),V(1,0,0),V(0,1,0),V(0,0,1),5,2,hw,hh-.36,.3);face(V(x1,.02,z1),V(0,0,-1),V(0,1,0),V(1,0,0),4,3,hd,hh-.02,.4);face(V(x0,.02,z0),V(0,0,1),V(0,1,0),V(-1,0,0),4,3,hd,hh-.02,.4);face(V(x1,.02,z0),V(-1,0,0),V(0,1,0),V(0,0,-1),5,3,hw,hh-.02,.45);face(V(x0,hh,z1),V(1,0,0),V(0,0,-1),V(0,1,0),5,4,hw,hd,.6);
 const spot=o=>{const k=Math.random();if(k<.42){const u=rnd(0,6.28),v=Math.asin(rnd(0,1));return dome(u,v,o)}if(k<.64)return cyl(rnd(0,6.28),rnd(.1,Hc),o);if(k<.84)return V(rnd(x0,x1),hh+o,rnd(z0,z1));return V(rnd(x0,x1),rnd(.4,hh),z1+o)},U={uT:{value:0}};
 const free=vapor(g,5200,()=>{const f=spot(.02),d=V(rnd(-.9,1.5),rnd(1.3,3.2),rnd(-1,1));return{from:f,to:f.clone().add(d),dur:rnd(6,11)}},{U,size:.5,vio:'#b98cff',swirl:.35});
 const held=vapor(g,1500,()=>{const t=spot(off+th+.008);return{from:t.clone().add(V(rnd(-.1,.1),rnd(-.05,.1),rnd(-.1,.1))),to:t,dur:rnd(8,14),stay:1}},{U,size:.16,vio:'#f9a11b',swirl:.02,amt:0,hold:'#8f3f00'});
 let k=0;const tags=[{at:V(rx*1.12-.1,-1.42,2.05),name:'Reactor',plain:1},{at:V(hx*1.12,-1.42,2.05),name:'Generator hall',plain:1},{at:V(.2,2.25,0),name:''}];
 return{cam:[.9,3,10.2],at:[.05,.05,0],tags,tick(dt,T,mx,my,E){if(E<.1){shield.auto=true;k=still?1:0}if(shield.auto&&E>4&&!shield.on)shield.set(true);if(shield.auto&&E<4&&shield.on&&!still)shield.set(false);const want=shield.on?1:0;k=dt?k+Math.max(-dt/2.6,Math.min(dt/5,want-k)):want;U.uT.value=T;
  plates.forEach(p=>{const e=ease((k*1.28-p.ord)/.28);p.visible=e>.002;p.position.copy(p.home).addScaledVector(p.dir,(1-e)*1.7);p.scale.setScalar(.25+.75*e)});free.u.uAmt.value=1-.93*ease((k-.15)/.75);held.u.uAmt.value=ease((k-.8)/.2);tags[2].name=k>.45?'With polymer sheets':'Without sheets';tags[2].note=k>.45?'Iodine release held back':'Iodine escapes';tags[2].state=k>.45?'ok':'bad';g.rotation.y=Math.sin(T*.14)*.22+mx*.22}}}
};

const views=$$('.stage').map(el=>{const S=new THREE.Scene();S.environment=env;const k=new THREE.DirectionalLight('#fff',1.5);k.position.set(3,6,5);S.add(k);const f=new THREE.DirectionalLight('#d9c6ff',.5);f.position.set(-5,1,3);S.add(f);
 const cam=new THREE.PerspectiveCamera(36,1,.1,60);return{el,S,cam,o:null,T:20,E:0}});
let W=0,H=0,mx=0,my=0,tx=0,ty=0,last=0;addEventListener('pointermove',e=>{tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1},{passive:true});
const frame=now=>{requestAnimationFrame(frame);const raw=Math.min(.05,(now-last)/1000);last=now;const dt=paused?0:raw;mx+=(tx-mx)*.05;my+=(ty-my)*.05;
 const w=document.documentElement.clientWidth,h=innerHeight;if(w!==W||h!==H){W=w;H=h;R.setSize(W,H,false);$('#gl').style.height=H+'px'}
 $('#gl').style.transform=`translateY(${scrollY}px)`;R.setScissorTest(false);R.setClearColor(0,0);R.clear();R.setScissorTest(true);
 for(const v of views){const r=v.el.getBoundingClientRect();if(r.bottom<0||r.top>H||!r.width){v.on=false;continue}
  if(!v.o){v.o=build[v.el.dataset.scene](v.S);(v.o.tags||[]).forEach(t=>{t.el=document.createElement('div');t.el.className='tag';t.el.innerHTML='<b></b><span></span>';v.el.append(t.el)})}
  const seen=Math.min(r.bottom,H)-Math.max(r.top,0)>Math.min(r.height,H)*.3;if(seen&&!v.on){v.on=true;v.E=0}
  if(still)v.E=11;v.T+=dt;if(v.on)v.E+=dt;v.o.tick(dt,v.T,paused?0:mx,paused?0:my,v.E);
  const a=r.width/r.height,at=V(...v.o.at),z=Math.max(1,.98/a)*(1+.16*(1-ease(v.E/2.6)))*(W>820&&v.o.tags?r.height/(r.height-118):1);v.cam.aspect=a;v.cam.position.set(...v.o.cam).sub(at).multiplyScalar(z).add(at);v.cam.lookAt(at);v.cam.updateProjectionMatrix();
  const px=r.height*R.getPixelRatio()/(2*Math.tan(v.cam.fov*Math.PI/360));vapors.forEach(u=>u.uPx.value=px);
  (v.o.tags||[]).forEach(t=>{const q=t.at.clone().project(v.cam),key=t.name+'|'+(t.note||'')+'|'+(t.state||'');t.el.style.transform=`translate(${((q.x+1)/2*r.width).toFixed(1)}px,${((1-q.y)/2*r.height).toFixed(1)}px) translateX(-50%)`;if(key!==t.key){t.key=key;t.el.className='tag '+(t.state||'')+(t.plain?' plain':'');t.el.children[0].textContent=t.name;t.el.children[1].textContent=t.note||''}});
  R.setViewport(r.left,H-r.bottom,r.width,r.height);R.setScissor(r.left,H-r.bottom,r.width,r.height);R.render(v.S,v.cam)}};
requestAnimationFrame(frame);
}
}
