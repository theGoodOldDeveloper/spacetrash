"use strict";
/* ---------- i18n ---------- */
const T = {
  hu:{title:"Űrszemét-követő",subtitle:"Föld körül keringő törmelék és műholdak valós időben",
    search:"Keresés névre vagy NORAD-azonosítóra…",layers:"Rétegek",showOrbit:"Kiválasztott pálya mutatása",
    hint:"Húzás: forgatás · Görgő / csippentés: nagyítás · Kattints egy pontra a részletekért",
    focus:"Fókusz",deselect:"Bezár",now:"Most",pause:"⏸ Szünet",play:"▶ Lejátszás",
    alt:"Magasság",spd:"Sebesség",lat:"Szélesség",lon:"Hosszúság",inc:"Inklináció",per:"Keringési idő",id:"NORAD-azonosító",cls:"Pályaosztály",
    km:"km",kms:"km/s",min:"perc",
    loading:"Adatok betöltése…",live:"Élő adat (CelesTrak)",error:"Az élő adatok nem érhetők el (CelesTrak)",mixed:"Egyes rétegek adatai nem érhetők el",failed:"hiba",
    objects:"objektum",none:"Nincs találat",
    debris:"Törmelék",satellites:"Aktív műholdak",g_starlink:"Starlink",g_oneweb:"OneWeb",g_gps:"GPS",g_galileo:"Galileo",g_geo:"Geostacionárius műholdak",g_weather:"Meteorológiai műholdak",
    g_cosmos2251:"Kozmosz-2251 törmelék",g_iridium33:"Iridium-33 törmelék",g_fengyun1c:"Fengyun-1C törmelék",g_cosmos1408:"Kozmosz-1408 törmelék",g_stations:"Űrállomások (referencia)",
    LEO:"LEO (alacsony)",MEO:"MEO (közepes)",GEO:"GEO (geoszinkron)",HEO:"HEO / egyéb",locale:"hu-HU"},
  en:{title:"Space Debris Tracker",subtitle:"Debris and satellites orbiting Earth, in real time",
    search:"Search by name or NORAD ID…",layers:"Layers",showOrbit:"Show selected orbit",
    hint:"Drag: rotate · Wheel / pinch: zoom · Click a point for details",
    focus:"Focus",deselect:"Close",now:"Now",pause:"⏸ Pause",play:"▶ Play",
    alt:"Altitude",spd:"Speed",lat:"Latitude",lon:"Longitude",inc:"Inclination",per:"Orbital period",id:"NORAD ID",cls:"Orbit class",
    km:"km",kms:"km/s",min:"min",
    loading:"Loading data…",live:"Live data (CelesTrak)",error:"Live data unavailable (CelesTrak)",mixed:"Some layers failed to load",failed:"failed",
    objects:"objects",none:"No results",
    debris:"Debris",satellites:"Active satellites",g_starlink:"Starlink",g_oneweb:"OneWeb",g_gps:"GPS",g_galileo:"Galileo",g_geo:"Geostationary satellites",g_weather:"Weather satellites",
    g_cosmos2251:"Cosmos 2251 debris",g_iridium33:"Iridium 33 debris",g_fengyun1c:"Fengyun-1C debris",g_cosmos1408:"Cosmos 1408 debris",g_stations:"Space stations (reference)",
    LEO:"LEO (low)",MEO:"MEO (medium)",GEO:"GEO (geosynchronous)",HEO:"HEO / other",locale:"en-GB"}
};
let lang = (navigator.language||"").toLowerCase().startsWith("hu") ? "hu" : "en";
try { const s = localStorage.getItem("lang"); if (s && T[s]) lang = s; } catch(e){}
const t = k => T[lang][k] ?? k;

/* ---------- data model ---------- */
const MU = 398600.4418, RE = 6371, SC = 1/1000;
const GROUPS = [
  {id:"cosmos2251", url:"cosmos-2251-debris", color:0xff6b4a, size:3},
  {id:"iridium33",  url:"iridium-33-debris",  color:0xffd23f, size:3},
  {id:"fengyun1c",  url:"fengyun-1c-debris",  color:0x4ad9ff, size:3},
  {id:"cosmos1408", url:"cosmos-1408-debris", color:0xb07cff, size:3},
  {id:"stations",   url:"stations",           color:0x6dff8a, size:7},
  // active satellites
  {id:"starlink", url:"starlink", sat:true, off:true, color:0xe6ecff, size:2.5},
  {id:"oneweb",   url:"oneweb",   sat:true, color:0xff8ad8, size:3},
  {id:"gps",      url:"gps-ops",  sat:true, color:0x7dffd0, size:5},
  {id:"galileo",  url:"galileo",  sat:true, color:0xffa94d, size:5},
  {id:"geo",      url:"geo",      sat:true, color:0xc9f56b, size:3},
  {id:"weather",  url:"weather",  sat:true, color:0x8aa7ff, size:3.5},
];
const objects = []; // {name,id,g,rec|kep}
let status = "loading";

function parseTLE(text, g){
  const L = text.split(/\r?\n/).map(s=>s.trimEnd()).filter(Boolean), out=[];
  for (let i=1;i<L.length;i++){
    if (L[i].startsWith("1 ") && L[i+1] && L[i+1].startsWith("2 ")){
      try{
        const rec = satellite.twoline2satrec(L[i], L[i+1]);
        if (rec.error) continue;
        out.push({name:L[i-1].replace(/^0 /,"").trim(), id:L[i].substring(2,7).trim(), g, rec});
      }catch(e){}
      i+=2;
    }
  }
  return out;
}
function rnd(a,b){return a+Math.random()*(b-a)}
// Production: same-origin tle/<group>.tle (nginx caches CelesTrak for 2 h, see deploy/).
// Opened as file:// (local dev, no proxy): fall back to CelesTrak directly.
const TLE_URL = g => location.protocol==="file:"
  ? `https://celestrak.org/NORAD/elements/gp.php?GROUP=${g.url}&FORMAT=tle`
  : `tle/${g.url}.tle`;
async function fetchGroup(g){
  const ctl = new AbortController(), to = setTimeout(()=>ctl.abort(), 60000);
  try{
    const r = await fetch(TLE_URL(g), {signal:ctl.signal});
    if(!r.ok) throw new Error(r.status);
    const o = parseTLE(await r.text(), g);
    if(!o.length) throw new Error("empty");
    return o;
  } finally { clearTimeout(to); }
}

/* propagation: returns {p:{x,y,z} km ECI, v:km/s} or null */
function propagate(o, date){
  if (o.rec){
    const pv = satellite.propagate(o.rec, date);
    if (!pv.position || !pv.velocity) return null;
    const v=pv.velocity; return {p:pv.position, v:Math.hypot(v.x,v.y,v.z)};
  }
  return null;
}

/* ---------- three.js scene ---------- */
const canvas = document.getElementById("gl");
const renderer = new THREE.WebGLRenderer({canvas, antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 2000);
function resize(){ renderer.setSize(innerWidth, innerHeight, false); camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix(); }
addEventListener("resize", resize); resize();

const ER = RE*SC;
scene.add(new THREE.AmbientLight(0xffffff, .75));
const sun = new THREE.DirectionalLight(0xffffff, .9); sun.position.set(5,2,4); scene.add(sun);

const earthMat = new THREE.MeshLambertMaterial({color:0x2a5d9f});
const earth = new THREE.Mesh(new THREE.SphereGeometry(ER,64,48), earthMat);
scene.add(earth);
new THREE.TextureLoader().setCrossOrigin("anonymous").load(
  "assets/earth-blue-marble.jpg",
  tex=>{ earthMat.map=tex; earthMat.color.set(0xffffff); earthMat.needsUpdate=true; },
  undefined, ()=>{ /* keep plain blue + grid */ earth.add(new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.SphereGeometry(ER*1.001,24,16)), new THREE.LineBasicMaterial({color:0x6fa8ff,transparent:true,opacity:.25}))); });

const atmo = new THREE.Mesh(new THREE.SphereGeometry(ER*1.12,48,32), new THREE.ShaderMaterial({
  vertexShader:"varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader:"varying vec3 n;void main(){float i=pow(max(0.,0.72-dot(n,vec3(0,0,1.))),3.);gl_FragColor=vec4(.3,.6,1.,1.)*i;}",
  blending:THREE.AdditiveBlending, side:THREE.BackSide, transparent:true, depthWrite:false}));
scene.add(atmo);

(function stars(){
  const n=1500, p=new Float32Array(n*3);
  for(let i=0;i<n;i++){ const u=Math.random()*2-1, a=Math.random()*Math.PI*2, r=Math.sqrt(1-u*u)*900;
    p[i*3]=r*Math.cos(a); p[i*3+1]=u*900; p[i*3+2]=r*Math.sin(a); }
  const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.BufferAttribute(p,3));
  scene.add(new THREE.Points(g,new THREE.PointsMaterial({color:0x9fb4e8,size:1.3,sizeAttenuation:false})));
})();

function discTex(ring){
  const c=document.createElement("canvas"); c.width=c.height=64; const x=c.getContext("2d");
  x.beginPath(); x.arc(32,32,ring?26:30,0,7);
  if(ring){x.lineWidth=5;x.strokeStyle="#fff";x.stroke();} else {x.fillStyle="#fff";x.fill();}
  return new THREE.CanvasTexture(c);
}
const dot = discTex(false);

/* ---------- groups -> Points ---------- */
const layers = {}; // id -> {g, objs, pts, pos, visible, count, live}
function buildLayer(g, objs, live){
  const L = layers[g.id] || (layers[g.id] = {g, visible:!g.off});
  if (L.pts) { scene.remove(L.pts); L.pts.geometry.dispose(); }
  L.objs=objs; L.live=live;
  L.pos=new Float32Array(objs.length*3);
  const geo=new THREE.BufferGeometry(); geo.setAttribute("position",new THREE.BufferAttribute(L.pos,3));
  geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(),500);
  L.pts=new THREE.Points(geo,new THREE.PointsMaterial({color:g.color,size:g.size,sizeAttenuation:false,map:dot,alphaTest:.4,transparent:true,depthWrite:false}));
  L.pts.frustumCulled=false; L.pts.visible=L.visible; L.pts.userData.layer=L;
  scene.add(L.pts);
}

async function loadAll(){
  status="loading"; renderStatus();
  const res = await Promise.allSettled(GROUPS.map(fetchGroup));
  let live=0;
  res.forEach((r,i)=>{
    const g=GROUPS[i];
    if(r.status==="fulfilled"){ buildLayer(g,r.value,true); live++; }
    else { console.warn(g.url, r.reason); buildLayer(g,[],false); }
  });
  status = live===GROUPS.length ? "live" : live===0 ? "error" : "mixed";
  rebuildObjectList(); renderLayers(); renderStatus(); dirty=true;
}
function rebuildObjectList(){ objects.length=0; for(const id in layers) objects.push(...layers[id].objs); }

/* ---------- time ---------- */
let simTime = Date.now(), speed = 1, paused = false, dirty = true, nextUpd = 0;
const gmst = d => satellite.gstime(d);

function updatePositions(){
  const d=new Date(simTime), t0=performance.now();
  for(const id in layers){
    const L=layers[id]; if(!L.visible) continue;
    const o=L.objs, P=L.pos;
    for(let i=0;i<o.length;i++){
      const r=propagate(o[i], d);
      if(r){ P[i*3]=r.p.x*SC; P[i*3+1]=r.p.z*SC; P[i*3+2]=-r.p.y*SC; }
      else { P[i*3]=P[i*3+1]=P[i*3+2]=0; }
    }
    L.pts.geometry.attributes.position.needsUpdate=true;
  }
  earth.rotation.y = gmst(d);
  updateSelected(d);
  dirty=false;
  nextUpd = performance.now() + (performance.now()-t0)*2.5; // keep CPU duty ≲30%
}

/* ---------- camera ---------- */
// start far enough that the whole Earth fits the (possibly narrow, portrait) viewport
const fitDist = () => Math.max(22, ER*1.5/(Math.tan(22.5*Math.PI/180)*Math.min(1,camera.aspect)));
const cam = {az:.6, el:.35, dist:fitDist()};
let userZoomed = false;                       // keep auto-fitting until the user zooms
addEventListener("resize", () => { if(!userZoomed) cam.dist = fitDist(); });
function placeCamera(){
  const c=Math.cos(cam.el);
  camera.position.set(cam.dist*c*Math.sin(cam.az), cam.dist*Math.sin(cam.el), cam.dist*c*Math.cos(cam.az));
  camera.lookAt(0,0,0);
}
const ptrs=new Map(); let downPos=null, pinch0=0;
canvas.addEventListener("pointerdown",e=>{canvas.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});downPos={x:e.clientX,y:e.clientY};
  if(ptrs.size===2){userZoomed=true;const [a,b]=[...ptrs.values()];pinch0=Math.hypot(a.x-b.x,a.y-b.y);}});
canvas.addEventListener("pointermove",e=>{
  const p=ptrs.get(e.pointerId); if(!p) return;
  if(ptrs.size===1){ cam.az-=(e.clientX-p.x)*.005*(cam.dist/22>.3?1:.5); cam.el=Math.max(-1.5,Math.min(1.5,cam.el+(e.clientY-p.y)*.005)); }
  p.x=e.clientX;p.y=e.clientY;
  if(ptrs.size===2){const [a,b]=[...ptrs.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);cam.dist=clampDist(cam.dist*pinch0/d);pinch0=d;}
});
canvas.addEventListener("pointerup",e=>{
  ptrs.delete(e.pointerId);
  if(downPos && Math.hypot(e.clientX-downPos.x,e.clientY-downPos.y)<5 && ptrs.size===0) pick(e.clientX,e.clientY);
  downPos=null;
});
// a plain tap on the scene closes the open menu on narrow screens
canvas.addEventListener("click",()=>{ if(narrow.matches) sideEl.classList.add("collapsed"); });
canvas.addEventListener("pointercancel",e=>ptrs.delete(e.pointerId));
canvas.addEventListener("wheel",e=>{e.preventDefault();userZoomed=true;cam.dist=clampDist(cam.dist*Math.exp(e.deltaY*.0012));},{passive:false});
const clampDist=d=>Math.max(ER*1.15,Math.min(120,d));

/* ---------- picking ---------- */
const ray=new THREE.Raycaster(), earthSphere=new THREE.Sphere(new THREE.Vector3(),ER), tmp=new THREE.Vector3();
function pick(cx,cy){
  const m=new THREE.Vector2(cx/innerWidth*2-1, -(cy/innerHeight*2-1));
  ray.setFromCamera(m,camera);
  ray.params.Points.threshold = camera.position.length()*0.0075;
  const hitE = ray.ray.intersectSphere(earthSphere,tmp) ? tmp.distanceTo(ray.ray.origin) : Infinity;
  let best=null;
  for(const id in layers){
    const L=layers[id]; if(!L.visible) continue;
    for(const h of ray.intersectObject(L.pts)){
      if(h.distance>hitE) continue;                 // behind Earth
      if(!best || h.distanceToRay<best.dr) best={dr:h.distanceToRay, o:L.objs[h.index]};
    }
  }
  if(best) select(best.o); else if(selected) select(null);
}

/* ---------- selection ---------- */
let selected=null;
const orbitLine=new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.8}));
orbitLine.frustumCulled=false; orbitLine.visible=false; scene.add(orbitLine);
const marker=new THREE.Points(new THREE.BufferGeometry().setAttribute("position",new THREE.BufferAttribute(new Float32Array(3),3)),
  new THREE.PointsMaterial({color:0xffffff,size:22,sizeAttenuation:false,map:discTex(true),alphaTest:.3,transparent:true,depthTest:false}));
marker.frustumCulled=false; marker.visible=false; marker.renderOrder=5; scene.add(marker);
let lastInfo=null;

const narrow = matchMedia("(max-width:720px)"), sideEl = document.getElementById("side");
if (narrow.matches) sideEl.classList.add("collapsed");
narrow.addEventListener("change", e => sideEl.classList.toggle("collapsed", e.matches));
document.getElementById("bMenu").onclick = () => sideEl.classList.toggle("collapsed");

function select(o){
  selected=o;
  if (o && narrow.matches) sideEl.classList.add("collapsed");
  document.getElementById("info").style.display=o?"block":"none";
  marker.visible=!!o;
  if(o){ buildOrbit(); dirty=true; }
  else orbitLine.visible=false;
}
function periodMin(o){ return 2*Math.PI/o.rec.no; }
function buildOrbit(){
  const o=selected, T0=simTime, n=180, per=periodMin(o)*60000, arr=new Float32Array((n+1)*3);
  for(let i=0;i<=n;i++){
    const r=propagate(o,new Date(T0+per*i/n)); if(!r){arr.fill(0);break;}
    arr[i*3]=r.p.x*SC; arr[i*3+1]=r.p.z*SC; arr[i*3+2]=-r.p.y*SC;
  }
  orbitLine.geometry.dispose();
  orbitLine.geometry=new THREE.BufferGeometry().setAttribute("position",new THREE.BufferAttribute(arr,3));
  orbitLine.material.color.set(o.g.color);
  orbitLine.visible=document.getElementById("showOrbit").checked;
}
function orbitClass(h,ecc){ return h<2000?"LEO":h<35000?"MEO":(h<36500?"GEO":"HEO"); }
function updateSelected(d){
  if(!selected) return;
  const r=propagate(selected,d); if(!r) return;
  marker.geometry.attributes.position.array.set([r.p.x*SC,r.p.z*SC,-r.p.y*SC]); marker.geometry.attributes.position.needsUpdate=true;
  const geo=satellite.eciToGeodetic(r.p,gmst(d));
  lastInfo={h:geo.height, v:r.v, lat:satellite.degreesLat(geo.latitude), lon:satellite.degreesLong(geo.longitude), p:r.p};
  renderInfo();
}
function renderInfo(){
  if(!selected||!lastInfo) return;
  const o=selected,i=lastInfo, inc=o.rec.inclo*180/Math.PI;
  document.getElementById("iName").textContent=o.name;
  document.getElementById("iGroup").textContent=t("g_"+o.g.id);
  const rows=[["id",o.id],["alt",i.h.toFixed(0)+" "+t("km")],["spd",i.v.toFixed(2)+" "+t("kms")],
    ["lat",i.lat.toFixed(2)+"°"],["lon",i.lon.toFixed(2)+"°"],["inc",inc.toFixed(2)+"°"],
    ["per",periodMin(o).toFixed(1)+" "+t("min")],["cls",t(orbitClass(i.h))]];
  document.getElementById("iTable").innerHTML=rows.map(r=>`<tr><td>${t(r[0])}</td><td>${r[1]}</td></tr>`).join("");
}
document.getElementById("bClose").onclick=()=>select(null);
document.getElementById("bFocus").onclick=()=>{
  if(!lastInfo) return; const p=lastInfo.p, x=p.x, y=p.z, z=-p.y;
  cam.az=Math.atan2(x,z); cam.el=Math.atan2(y,Math.hypot(x,z)); cam.dist=Math.min(cam.dist,Math.max(ER*1.9, Math.hypot(x,y,z)*SC*0+ER*2.2));
};
document.getElementById("showOrbit").onchange=e=>{ if(selected) orbitLine.visible=e.target.checked; };

/* ---------- UI ---------- */
function renderLayers(){
  document.getElementById("layers").innerHTML = GROUPS.map((g,i)=>{
    const L=layers[g.id], c="#"+g.color.toString(16).padStart(6,"0");
    const head = (i===0||g.sat&&!GROUPS[i-1].sat) ? `<div class="sub" style="margin:8px 0 2px">${t(g.sat?"satellites":"debris")}</div>` : "";
    return head+`<label class="layer"><input type="checkbox" data-g="${g.id}" ${L&&!L.visible?"":"checked"}>
      <span class="dot" style="background:${c}"></span><span>${t("g_"+g.id)}${L&&!L.live?' <span class="warn">·'+t("failed")+'</span>':""}</span>
      <span class="cnt">${L?L.objs.length.toLocaleString(t("locale")):"…"}</span></label>`;
  }).join("");
  document.querySelectorAll("#layers input").forEach(cb=>cb.onchange=()=>{
    const L=layers[cb.dataset.g]; if(!L) return; L.visible=cb.checked; L.pts.visible=cb.checked; dirty=true;
    if(!cb.checked && selected && selected.g===L.g) select(null);
  });
}
function renderStatus(){
  const total=objects.length.toLocaleString(t("locale"));
  const el=document.getElementById("status");
  el.innerHTML = status==="loading" ? t("loading") :
    `<span class="${status==="live"?"":"warn"}">${t(status)}</span> · ${total} ${t("objects")}`;
}
function applyLang(){
  document.documentElement.lang=lang;
  document.title = lang==="hu" ? "Űrszemét-követő" : "Space Debris Tracker";
  document.querySelectorAll("[data-i18n]").forEach(e=>e.textContent=t(e.dataset.i18n));
  document.querySelectorAll("[data-i18n-ph]").forEach(e=>e.placeholder=t(e.dataset.i18nPh));
  document.querySelectorAll(".lang button[data-lang]").forEach(b=>b.classList.toggle("on",b.dataset.lang===lang));
  document.getElementById("bPause").textContent=paused?t("play"):t("pause");
  renderLayers(); renderStatus(); renderInfo(); renderResults(); updateClock();
}
document.querySelectorAll(".lang button[data-lang]").forEach(b=>b.onclick=()=>{
  lang=b.dataset.lang; try{localStorage.setItem("lang",lang);}catch(e){} applyLang();
});

const qEl=document.getElementById("q"), resEl=document.getElementById("results");
function renderResults(){
  const q=qEl.value.trim().toLowerCase(); if(!q){resEl.innerHTML="";return;}
  const m=[]; for(const o of objects){ if(o.name.toLowerCase().includes(q)||o.id===q){ m.push(o); if(m.length>=8)break; } }
  resEl.innerHTML = m.length ? "" : `<div style="color:var(--dim)">${t("none")}</div>`;
  m.forEach(o=>{ const d=document.createElement("div");
    d.innerHTML=`${o.name.replace(/</g,"&lt;")} <small>#${o.id}</small>`;
    d.onclick=()=>{select(o); dirty=true; setTimeout(()=>document.getElementById("bFocus").click(),0);};
    resEl.appendChild(d); });
}
qEl.oninput=renderResults;

document.getElementById("bPause").onclick=()=>{paused=!paused;applyLang();};
document.getElementById("bNow").onclick=()=>{simTime=Date.now();dirty=true;if(selected)buildOrbit();};
document.getElementById("speed").onchange=e=>speed=+e.target.value;
function updateClock(){
  document.getElementById("clock").textContent=new Date(simTime).toLocaleString(t("locale"),{timeZone:"UTC",hour12:false,
    ...(narrow.matches?{}:{year:"numeric"}),month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit"})+" UTC";
}

/* ---------- main loop ---------- */
let last=performance.now();
function frame(now){
  const dt=Math.min(.1,(now-last)/1000); last=now;
  if(!paused) simTime+=dt*speed*1000;
  if(!paused||dirty){ if(dirty||now>=nextUpd) updatePositions(); }
  updateClock(); placeCamera();
  const s=Math.max(.5,Math.min(1.5,cam.dist/22));
  renderer.render(scene,camera);
  requestAnimationFrame(frame);
}
applyLang();
loadAll();
requestAnimationFrame(frame);
