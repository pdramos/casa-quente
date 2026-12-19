/* Casa Quente — winter emergency companion. Vanilla JS, offline-first, data stays on the device. */
'use strict';
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const HOUR=3600e3;
const LS='cq_v2', LSW='cq_weather';

/* ---------------- state ---------------- */
function guessCountry(){try{const r=(navigator.language||'').split('-')[1];if(r&&COUNTRIES.some(c=>c.code===r.toUpperCase()))return r.toUpperCase()}catch(e){}return 'US'}
function defaults(){return {onboarded:false,units:'auto',win:6,demo:true,hideInstall:false,sim:false,demoProfile:false,hideNudge:false,text:1,checks:{},circle:[],
  p:{name:'',country:guessCountry(),city:'',lat:null,lon:null,age:'',conditions:[],meds:'',allergies:'',blood:'',address:'',housing:'apartment',people:2,infant:false,child:false,older:false,heating:'electric',pets:false,car:false,contacts:[{name:'',phone:''},{name:'',phone:''},{name:'',phone:''}]}}}
/* Anything read back from localStorage may be old, edited or corrupted: coerce it to a safe shape so the app can never start blank. */
const isObj=x=>x&&typeof x==='object'&&!Array.isArray(x), str=x=>typeof x==='string'?x:(x==null?'':String(x)), num=(x,d)=>Number.isFinite(+x)&&x!==''&&x!==null?+x:d;
function sane(s,d){
  if(!isObj(s))return d;
  const o={...d,...s}, p={...d.p,...(isObj(s.p)?s.p:{})};
  for(const k of ['name','city','meds','allergies','blood','address','age','housing','heating'])p[k]=str(p[k]).slice(0,120);
  p.lat=p.lat==null?null:num(p.lat,null); p.lon=p.lon==null?null:num(p.lon,null); if(p.lat==null||p.lon==null){p.lat=null;p.lon=null}
  if(!COUNTRIES.some(c=>c.code===p.country))p.country=guessCountry();
  p.people=Math.min(20,Math.max(1,num(p.people,2)));
  p.conditions=Array.isArray(p.conditions)?p.conditions.map(str):[];
  p.contacts=(Array.isArray(p.contacts)?p.contacts.filter(isObj):[]).map(c=>({name:str(c.name).slice(0,80),phone:str(c.phone).slice(0,40)}));
  while(p.contacts.length<3)p.contacts.push({name:'',phone:''});
  o.p=p;
  o.circle=(Array.isArray(o.circle)?o.circle.filter(isObj):[]).map((c,i)=>({...c,id:num(c.id,Date.now()+i),name:str(c.name).slice(0,80),phone:str(c.phone).slice(0,40),age:str(c.age).slice(0,10),addr:str(c.addr).slice(0,160),alone:!!c.alone,note:str(c.note).slice(0,200),demo:!!c.demo,last:num(c.last,Date.now())}));
  o.checks=isObj(o.checks)?o.checks:{};
  o.win=num(o.win,6)>0?num(o.win,6):6;
  if(!['auto','c','f'].includes(o.units))o.units='auto';
  o.onboarded=!!o.onboarded; o.demo=o.demo!==false; o.hideInstall=!!o.hideInstall; o.sim=!!o.sim; o.demoProfile=!!o.demoProfile; o.hideNudge=!!o.hideNudge; o.text=[0,1,2].includes(+o.text)?+o.text:1;
  return o;
}
function load(){try{const d=defaults(),s=JSON.parse(localStorage.getItem(LS)||'null');return s?sane(s,d):d}catch(e){return defaults()}}
let S=load();
const save=()=>{try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}};
let V={tab:'home',stack:[]}, W=null, OB=null, editingProfile=false, chatLog=[];
try{W=JSON.parse(localStorage.getItem(LSW)||'null')}catch(e){}
const validW=w=>!!(w&&isObj(w)&&isObj(w.cur)&&Number.isFinite(+w.cur.app)&&Array.isArray(w.hours)&&w.hours.length&&w.hours.every(h=>h&&Number.isFinite(+h.app)&&Number.isFinite(+h.temp)));
if(!validW(W))W=null;
if(S.sim)W=simWeather();

const country=()=>COUNTRIES.find(c=>c.code===S.p.country)||COUNTRIES[COUNTRIES.length-1];
const emNum=()=>country().em;
const useF=()=>S.units==='f'||(S.units==='auto'&&country().f);
const fmt=c=>c==null?'—':useF()?Math.round(c*9/5+32)+'°F':Math.round(c)+'°C';
const ago=ts=>{const h=(Date.now()-ts)/HOUR;return h<1?'just now':h<24?Math.floor(h)+' h ago':Math.floor(h/24)+' d ago'};
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),2400)}

/* ---------------- weather & risk ---------------- */
/* Demo mode: a made-up severe blizzard followed by a thaw, so every hazard and the EXTREME level can be shown anywhere, any day. Clearly labelled as simulated. */
function simWeather(){
  const p=S.p, now=Date.now(), hours=[];
  for(let i=0;i<48;i++){
    const cold=i<30, temp=cold?-13-Math.min(i,10)*0.6+Math.sin(i/3)*1.5:5;
    hours.push({t:new Date(now+i*HOUR).toISOString().slice(0,13)+':00',temp,app:cold?temp-11:temp-2,prec:cold?(i<24?1.6:0):(i>=36?2.5:0.2),snow:cold&&i<24?1.7:0,code:cold?(i>=6&&i<9?66:75):(i>=36?63:3),wind:cold?52:18});
  }
  return {at:now,lat:p.lat==null?0:p.lat,lon:p.lon==null?0:p.lon,sim:true,cur:{temp:-14,app:-26,code:75,wind:52},hours};
}
async function fetchWeather(){
  if(S.sim){W=simWeather();return W}
  const p=S.p; if(p.lat==null)return null;
  try{
    const url=`https://api.open-meteo.com/v1/forecast?latitude=${(+p.lat).toFixed(2)}&longitude=${(+p.lon).toFixed(2)}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m&hourly=temperature_2m,apparent_temperature,precipitation,snowfall,weather_code,wind_speed_10m&forecast_hours=48&timezone=auto`;
    const r=await fetch(url); if(!r.ok)throw 0; const j=await r.json();
    const h=j.hourly; if(j.current==null||j.current.apparent_temperature==null||j.current.temperature_2m==null)throw 0; const hours=h.time.map((t,i)=>({t,temp:h.temperature_2m[i],app:h.apparent_temperature[i],prec:h.precipitation[i],snow:h.snowfall[i],code:h.weather_code[i],wind:h.wind_speed_10m[i]})).filter(x=>x.temp!=null&&x.app!=null); if(!hours.length)throw 0;
    W={at:Date.now(),lat:p.lat,lon:p.lon,cur:{temp:j.current.temperature_2m,app:j.current.apparent_temperature,code:j.current.weather_code,wind:j.current.wind_speed_10m},hours};
    localStorage.setItem(LSW,JSON.stringify(W)); return W;
  }catch(e){ return validW(W)&&W.lat===p.lat?W:null; }
}
const LEVELS=[['LOW','low'],['ELEVATED','elevated'],['HIGH','high'],['EXTREME','extreme']];
function vulnerable(){const p=S.p,a=+p.age;return p.infant||p.older||(a&&(a<5||a>=65))||(p.conditions||[]).some(c=>['heart','breathing','device','mobility'].includes(c))}
function analyze(w){
  if(!w)return null;
  const hrs=w.hours, n12=hrs.slice(0,12), n24=hrs.slice(0,24);
  const minApp=Math.min(w.cur.app,...n12.map(h=>h.app));
  const snow24=n24.reduce((a,h)=>a+(h.snow||0),0);
  const ice=n24.some(h=>[56,57,66,67].includes(h.code));
  const gust=Math.max(w.cur.wind,...n24.map(h=>h.wind));
  let thaw=false; {const cold=hrs.slice(0,24).some(h=>h.temp<=0);const warmRain=hrs.slice(12).some(h=>h.temp>=4&&h.prec>=1&&[61,63,65,80,81,82].includes(h.code));thaw=cold&&warmRain;}
  let lvl=minApp>=3?0:minApp>=-7?1:minApp>=-20?2:3;
  const reasons=[]; if(minApp<3)reasons.push(`Feels like ${fmt(minApp)} in the next 12 hours`);
  const haz=[];
  if(snow24>=1)haz.push({e:'❄️',t:snow24>=10?'Heavy snow ('+Math.round(snow24)+' cm)':'Snow ('+snow24.toFixed(1)+' cm)',sev:snow24>=10?2:1});
  if(ice)haz.push({e:'🧊',t:'Freezing rain / ice',sev:2});
  if(gust>=50)haz.push({e:'💨',t:'Strong wind ('+Math.round(gust)+' km/h)',sev:1});
  if(thaw)haz.push({e:'🌊',t:'Thaw + rain: flood watch',sev:1});
  if(minApp<-7)haz.push({e:'🥶',t:'Dangerous cold',sev:2});
  const sev=haz.reduce((m,h)=>Math.max(m,h.sev),0);
  if(sev>=1)lvl=Math.max(lvl,1); if(sev>=2)lvl=Math.max(lvl,2);
  haz.forEach(h=>reasons.push(h.t));
  const vul=vulnerable(); if(vul&&lvl<3&&lvl>0&&(minApp<-4||sev>=1)){lvl++;reasons.push('Raised one level for your household');}
  else if(vul&&lvl===0&&minApp<8){lvl=1;reasons.push('Raised for your household');}
  return {lvl,name:LEVELS[lvl][0],cls:LEVELS[lvl][1],minApp,snow24,haz,reasons};
}
function actionFor(a){
  if(!a)return 'Add your town to see your cold risk.';
  return ['No big cold danger now. Finish your plan while it is calm.','Get ready. Put on layers, find a light, charge your phone. Check on anyone who lives alone.','Stay inside. Check on neighbors. Do not travel unless you must. Make sure your heating is safe.','Danger. Go outside as little as you can. Check on babies, older people and anyone ill now. Find your nearest warm shelter.'][a.lvl];
}

/* ---------------- ui helpers ---------------- */
const IC={
 home:'<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/>',
 guides:'<path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v15H5.5C4.7 19 4 18.3 4 17.5z"/><path d="M20 5.5c0-.8-.7-1.5-1.5-1.5H13v15h5.5c.8 0 1.5-.7 1.5-1.5z"/>',
 plan:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8 12 3 3 5-6"/>',
 circle:'<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.5-3 2.7-5 5.5-5s5 2 5.5 5"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14.2c2.4 0 4 1.5 4.5 4.3"/>',
 more:'<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>'
};
const TABS=[['home','Home'],['guides','Guides'],['plan','My plan'],['circle','Circle'],['more','More']];
function setLayer(html){const l=$('#layer');l.querySelector('#sheetwrap')?.remove();if(html){const d=document.createElement('div');d.id='sheetwrap';d.innerHTML=html;l.appendChild(d)}}
const sheet=h=>{setLayer(`<div class="scrim" data-act="closesheet"></div><div class="sheet" role="dialog" aria-modal="true" tabindex="-1"><div class="grab"></div>${h}</div>`);$('.sheet')?.focus({preventScroll:true})};
const topbar=(t,sub,back)=>`<div class="topbar"><div style="display:flex;align-items:center;gap:10px">${back?'<div class="iconbtn" data-act="back">‹</div>':''}<div>${sub&&back?`<div class="eyebrow">${sub}</div>`:''}<h1>${t}</h1>${sub&&!back?`<div class="sub">${sub}</div>`:''}</div></div></div>`;
function overdueCount(){return S.circle.filter(c=>(Date.now()-c.last)/HOUR>=S.win).length}

/* ---------------- render core ---------------- */
function render(){
  const sc=$('#screen'), tb=$('#tabbar');
  if(!S.onboarded){tb.classList.add('hidden');renderOb(sc);return}
  const top=V.stack[V.stack.length-1];
  tb.classList.toggle('hidden',!!top);
  if(!top){
    tb.innerHTML=TABS.map(([k,l])=>{const bad=k==='circle'?overdueCount():0;return `<button data-act="tab" data-v="${k}" class="${V.tab===k?'on':''}"><svg viewBox="0 0 24 24">${IC[k]}</svg>${l}${bad?`<span class="dot">${bad}</span>`:''}</button>`}).join('');
  }
  const name=top?top.name:V.tab; const fn=SCREENS[name];
  sc.innerHTML=fn(top?top.arg:null); if(!(top&&top.keep))sc.scrollTop=0;
  if(SCREENS_AFTER[name])SCREENS_AFTER[name](top?top.arg:null);
}
/* Screen change: slide in from the side the user is heading to. View Transitions where supported, a small animation otherwise. */
function vt(fn,dir){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return fn();
  const de=document.documentElement;
  if(document.startViewTransition){de.dataset.dir=dir;const t=document.startViewTransition(fn);t.finished.finally(()=>delete de.dataset.dir)}
  else{fn();const sc=$('#screen');sc.animate&&sc.animate([{transform:`translateX(${dir==='back'?-20:20}px)`,opacity:0},{transform:'none',opacity:1}],{duration:240,easing:'cubic-bezier(.2,.8,.2,1)'})}
}
const go=(name,arg,keep)=>{V.stack.push({name,arg,keep});vt(render,'fwd')};
const back=()=>{V.stack.pop();vt(render,'back')};
const setTab=t=>{V.tab=t;V.stack=[];render()};

/* ---------------- onboarding ---------------- */
const OB_STEPS=['welcome','where','you','home','contacts'];
function renderOb(sc){
  if(!OB)OB={step:editingProfile?1:0,p:JSON.parse(JSON.stringify(S.p)),results:null,busy:false};
  const p=OB.p, st=OB_STEPS[OB.step], short=!editingProfile, n=short?1:OB_STEPS.length-1;
  const dots=OB.step>0&&!short?`<div class="dots">${OB_STEPS.slice(1).map((_,i)=>`<i class="${i<OB.step?'on':''}"></i>`).join('')}</div>`:'';
  const chip=(key,val,label,multi)=>{const on=multi?(p[key]||[]).includes(val):p[key]===val;return `<div class="chip ${on?'on':''}" data-act="chip" data-key="${key}" data-val="${val}" data-multi="${multi?1:0}">${label}</div>`};
  const tog=(key,label)=>`<div class="chip ${p[key]?'on':''}" data-act="flag" data-key="${key}">${label}</div>`;
  let body='';
  if(st==='welcome') body=`<div class="welcome"><img src="icons/icon-192.png" alt=""><h1>Casa Quente</h1><p class="muted" style="font-size:1.05rem">Help for winter emergencies.<br>Works without internet.</p>
    <div style="margin-top:26px">
      <div class="feat"><div class="e">📡</div><div><b>Live cold risk</b><div class="small muted">Cold warnings for where you live</div></div></div>
      <div class="feat"><div class="e">🆘</div><div><b>SOS and emergency card</b><div class="small muted">The right number for your country, one tap away</div></div></div>
      <div class="feat"><div class="e">🤝</div><div><b>Check on your neighbors</b><div class="small muted">See who has not checked in</div></div></div>
      <div class="feat"><div class="e">📴</div><div><b>Works offline</b><div class="small muted">Your profile stays on this phone</div></div></div>
    </div>
    <button class="btn ghost" style="margin-top:14px" data-act="startdemo">▶ See a demo (pretend blizzard)</button></div>`;
  if(st==='where') body=`<h1>Where are you?</h1><p class="muted">We use this for local weather, your emergency number and your units.</p>
    <label class="f">Country</label><select data-bind="country">${COUNTRIES.map(c=>`<option value="${c.code}" ${p.country===c.code?'selected':''}>${esc(c.name)}</option>`).join('')}</select>
    <label class="f">City or town</label><div style="display:flex;gap:8px"><input type="search" id="cityq" placeholder="e.g. Chicago" value="${esc(p.city)}" autocomplete="off"><button class="btn sm" style="min-height:50px" data-act="findcity">Search</button></div>
    <div id="cityres">${(OB.results||[]).map((r,i)=>`<div class="li" data-act="pickcity" data-i="${i}"><div class="ico">📍</div><div class="t"><b>${esc(r.name)}</b><span>${esc([r.admin1,r.country].filter(Boolean).join(', '))}</span></div></div>`).join('')}${OB.results&&!OB.results.length?'<p class="muted">No results. Try another spelling.</p>':''}</div>
    <div style="margin-top:12px"><button class="btn ghost" data-act="geoloc">📍 Use my current location</button></div>
    ${p.lat!=null?`<div class="card ok" style="margin-top:14px">✅ Location set: <b>${esc(p.city||'Current location')}</b></div>`:''}
    <div class="card flat" style="margin-top:14px"><div class="small muted">Emergency number for ${esc((COUNTRIES.find(c=>c.code===p.country)||COUNTRIES[COUNTRIES.length-1]).name)}</div><div style="font-size:2rem;font-weight:800">${esc((COUNTRIES.find(c=>c.code===p.country)||COUNTRIES[COUNTRIES.length-1]).em)}</div><div class="small muted">${esc((COUNTRIES.find(c=>c.code===p.country)||COUNTRIES[COUNTRIES.length-1]).note)}</div></div>`;
  if(st==='you') body=`<h1>About you</h1><p class="muted">We use this to set your cold-risk level and fill in your emergency card. You can skip any question.</p>
    <label class="f">First name</label><input type="text" data-bind="name" value="${esc(p.name)}" autocomplete="given-name">
    <label class="f">Age</label><input type="number" inputmode="numeric" data-bind="age" value="${esc(p.age)}" placeholder="e.g. 17">
    <label class="f">Health conditions</label><div class="chips">${chip('conditions','heart','❤️ Heart',1)}${chip('conditions','breathing','🫁 Asthma / COPD',1)}${chip('conditions','diabetes','🩸 Diabetes',1)}${chip('conditions','mobility','🦽 Limited mobility',1)}${chip('conditions','device','🔌 Powered medical device',1)}</div>
    <label class="f">Medications</label><textarea data-bind="meds" placeholder="Name and dose">${esc(p.meds)}</textarea>
    <label class="f">Allergies</label><input type="text" data-bind="allergies" value="${esc(p.allergies)}" placeholder="e.g. penicillin">
    <label class="f">Blood type (optional)</label><select data-bind="blood">${['','A+','A-','B+','B-','AB+','AB-','O+','O-'].map(b=>`<option ${p.blood===b?'selected':''} value="${b}">${b||'Unknown'}</option>`).join('')}</select>`;
  if(st==='home') body=`<h1>Your home</h1><p class="muted">This shapes your 72-hour plan.</p>
    <label class="f">Where you live</label><div class="chips">${chip('housing','apartment','🏢 Apartment')}${chip('housing','house','🏠 House')}${chip('housing','other','🏕 Other')}</div>
    <label class="f">People in your household</label><div style="display:flex;align-items:center;gap:16px"><button class="iconbtn" data-act="people" data-d="-1">−</button><b style="font-size:1.6rem;min-width:30px;text-align:center">${p.people}</b><button class="iconbtn" data-act="people" data-d="1">+</button></div>
    <label class="f">Also at home</label><div class="chips">${tog('infant','👶 Baby (under 2)')}${tog('child','🧒 Child')}${tog('older','👵 Older adult 65+')}${tog('pets','🐾 Pets')}${tog('car','🚗 I drive')}</div>
    <label class="f">Main heating</label><select data-bind="heating">${[['electric','Electric heaters / AC'],['heatpump','Heat pump'],['gas','Gas'],['wood','Wood or pellet stove / fireplace'],['oil','Oil boiler'],['district','Central / district heating'],['none','No heating']].map(([v,l])=>`<option value="${v}" ${p.heating===v?'selected':''}>${l}</option>`).join('')}</select>
    <label class="f">Address (for your emergency card)</label><input type="text" data-bind="address" value="${esc(p.address)}" placeholder="Street, number, floor" autocomplete="street-address">`;
  if(st==='contacts') body=`<h1>Emergency contacts</h1><p class="muted">Up to three people to call. They appear on your emergency card and in SOS.</p>
    ${[0,1,2].map(i=>`<div class="card"><label class="f" style="margin-top:0">Contact ${i+1}</label><input type="text" data-ci="${i}" data-cf="name" placeholder="Name" value="${esc(p.contacts[i]?.name||'')}"><div style="height:8px"></div><input type="tel" inputmode="tel" data-ci="${i}" data-cf="phone" placeholder="Phone number" value="${esc(p.contacts[i]?.phone||'')}"></div>`).join('')}`;
  const last=OB.step===n;
  sc.innerHTML=`<div class="ob">${dots}${body}<div class="foot">
    ${OB.step>(editingProfile?1:0)?'<button class="btn ghost" style="max-width:110px" data-act="obback">Back</button>':''}
    <button class="btn ${st==='welcome'?'red':''}" data-act="obnext">${st==='welcome'?'Get started':last?(short?'Start':'Finish'):'Continue'}</button></div>
    ${OB.step>0&&!last&&st!=='where'?'<p class="small faint" style="text-align:center;margin-top:12px">You can skip this and change it later.</p>':''}</div>`;
}
async function findCity(){
  const q=$('#cityq')?.value.trim(); if(!q)return;
  const cc=OB.p.country; OB.p.city=q;
  const base=`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=5&language=en`;
  try{
    let j=cc!=='OTHER'?await fetch(base+'&countryCode='+cc).then(r=>r.json()):{};
    if(!j.results)j=await fetch(base).then(r=>r.json());
    OB.results=j.results||[]; if(OB.results.length===1)pickCity(0);
  }catch(e){toast('No connection. Check internet and try again.');OB.results=null}
  render();
}
function pickCity(i){const r=OB.results[i];OB.p.city=r.name;OB.p.lat=r.latitude;OB.p.lon=r.longitude;
  if(r.country_code&&COUNTRIES.some(c=>c.code===r.country_code))OB.p.country=r.country_code; OB.results=null;}
function obNext(){
  if(OB.step===1&&OB.p.lat==null){toast('Search for your city or use your location');return}
  if(OB.step<(editingProfile?OB_STEPS.length-1:1)){OB.step++;render();return}
  S.p=OB.p; S.p.contacts=[0,1,2].map(i=>S.p.contacts[i]||{name:'',phone:''}); S.onboarded=true; save(); OB=null; const was=editingProfile; editingProfile=false; V={tab:was?'more':'home',stack:[]}; W=null; render(); refreshWeather();
}

/* ---------------- screens ---------------- */
const SCREENS={}, SCREENS_AFTER={};
/* Sections that open and close. The state is remembered across re-renders, so a section you opened stays open. */
const ic=n=>`<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]||''}</svg>`;
/* colour family of each guide: ice = cold and water, red = fire and fumes, amber = power and travel, green = people */
const TONE={hypothermia:'ice',frostbite:'ice',thinice:'ice',ice:'ice',flood:'ice',co:'red',heater:'red',blackout:'amber',stuckcar:'amber',driving:'amber',vulnerable:'green'};
const OPEN={};
function acc(key,title,body,def,cls){const o=key in OPEN?OPEN[key]:!!def;return `<details class="${cls||'acc'}" data-k="${key}" ${o?'open':''}><summary>${title}</summary><div class="accb">${body}</div></details>`}
document.addEventListener('toggle',e=>{const d=e.target;if(d&&d.tagName==='DETAILS'&&d.dataset.k)OPEN[d.dataset.k]=d.open},true);
const TEXT_NAMES=['Normal','Large','Extra large'];
function applyText(){document.documentElement.dataset.text=String(S.text)}


let wxBusy=false;
async function refreshWeather(){wxBusy=true; if(!W&&!V.stack.length&&V.tab==='home')render(); try{await fetchWeather()}finally{wxBusy=false} if(!V.stack.length&&V.tab==='home')render()}
const pill=()=>{const on=navigator.onLine,rdy=!!(navigator.serviceWorker&&navigator.serviceWorker.controller);return `<span class="pill ${on?'':'off'}" role="status">${on?'●':'○'} ${rdy?'Works offline':'Saving for offline…'} · ${W?(W.sim?'Demo data':'Forecast '+ago(W.at)):'No forecast yet'}</span>`};

/* Home: one status, one big emergency button, one way to ask, three common situations. Everything else is one tap away. */
const bigbtn=(icon,t,sub,attrs,tone)=>`<div class="bigbtn" ${attrs}><div class="bi t-${tone||'amber'}">${icon}</div><div class="bt"><b>${t}</b>${sub?`<span>${sub}</span>`:''}</div><span class="chev">›</span></div>`;
SCREENS.home=()=>{
  const a=analyze(W), p=S.p, hello=p.name?`Hi ${esc(String(p.name).trim().split(/\s+/)[0].slice(0,18))}`:'Welcome';
  const stand=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
  let hero;
  if(W&&a){
    const hrs=W.hours; const bars=hrs.filter((_,i)=>i%2===0).slice(0,24); const mn=Math.min(...bars.map(h=>h.temp)),mx=Math.max(...bars.map(h=>h.temp)),rng=Math.max(1,mx-mn);
    const detail=`${a.haz.length?`<div class="chips" style="margin:6px 0 4px">${a.haz.map(h=>`<span class="badge b-gray" style="font-size:.8rem;padding:5px 10px">${h.e} ${esc(h.t)}</span>`).join('')}</div>`:''}
      <div class="fc">${bars.map(h=>`<div class="${h.temp<=0?'neg':''}" style="height:${8+Math.round((h.temp-mn)/rng*62)}px" title="${fmt(h.temp)}"></div>`).join('')}</div>
      <div class="fclabels"><span>Now</span><span>+24 h</span><span>+48 h</span></div>
      <div class="small faint" style="margin-top:6px">${W.sim?'<b style="color:var(--amber)">SIMULATED forecast for the demo</b>':'Updated '+ago(W.at)+' · Open-Meteo'}</div>`;
    hero=`<div class="hero l-${a.cls}"><span class="lvl">${a.name} COLD RISK</span>
      <div class="herotop"><div><div class="temp">${fmt(W.cur.temp)}</div><div class="loc">📍 ${esc(p.city||'Current location')} · feels ${fmt(W.cur.app)}</div></div><div class="wx">${wxIcon(W.cur.code)}</div></div>
      <div class="why"><b>${esc(actionFor(a))}</b></div>
      ${acc('hero','Forecast and warnings',detail,false,'more')}</div>`;
  } else if(wxBusy&&p.lat!=null) hero=`<div class="hero sk" aria-busy="true"><i></i><i></i><i></i></div>`;
  else hero=`<div class="hero"><span class="lvl">NO WEATHER DATA</span><p class="muted">${navigator.onLine?'Could not load the forecast.':'You are offline.'}</p><button class="btn ghost sm" data-act="refresh">Try again</button></div>`;
  const plan=buildPlan(p), total=plan.reduce((n,s)=>n+s.items.length,0), done=plan.reduce((n,s)=>n+s.items.filter(i=>S.checks[i.id]).length,0), pct=total?Math.round(done/total*100):0;
  const od=overdueCount();
  $('#app').dataset.risk=(W&&a)?a.cls:'none';
  const segs=plan.map(x=>{const d=x.items.filter(i=>S.checks[i.id]).length;return `<i class="${d===x.items.length?'on':d?'part':''}"></i>`}).join('');
  const tools=`<div class="tiles">
    <div class="tile" data-act="tool" data-n="light"><span class="e">🔦</span><span>Screen light</span></div>
    <div class="tile" data-act="tool" data-n="sos"><span class="e">🛟</span><span>SOS flash</span></div>
    <div class="tile" data-act="tool" data-n="siren"><span class="e">🚨</span><span>Siren</span></div>
    <div class="tile" data-act="tool" data-n="cpr"><span class="e t-redtx">${ic('heart-pulse')}</span><span>CPR beat</span></div>
    <div class="tile" data-act="open" data-n="card"><span class="e">🪪</span><span>Emergency card</span></div>
    <div class="tile" data-act="open" data-n="train"><span class="e">🎮</span><span>Training</span></div>
  </div>`;
  return `<div class="topbar"><div class="brand"><img src="icons/icon-192.png" alt=""><div><h1 style="font-size:1.35rem">${hello}</h1><div class="ready"><i></i>Offline-ready · ${GUIDES.length} guides</div></div></div><div class="topact"><div class="iconbtn txt" data-act="textsize" aria-label="Change text size">Aa</div><div class="iconbtn" data-act="open" data-n="settings" aria-label="Settings">⚙️</div></div></div>
  ${navigator.onLine?'':pill()}
  ${S.sim?`<div class="demobar"><span>🎬 <b>Demo mode</b>: simulated blizzard</span><button class="btn sm ghost" data-act="exitdemo">Exit</button></div>`:''}
  ${hero}
  <button class="sosbtn" data-act="sos"><span class="sosico">🛟</span><span class="sostx">Emergency<small>Call ${esc(emNum())} · share my location · show my card</small></span><span class="chev">›</span></button>
  ${bigbtn('🤖','Ask what to do','Type what is happening','data-act="open" data-n="ask"')}
  ${od?`<div class="card danger" data-act="tab" data-v="circle" style="cursor:pointer"><b>⚠️ ${od} ${od===1?'person has':'people have'} not checked in</b><div class="small muted">Tap to see who to call first.</div></div>`:''}
  <h2>What is happening?</h2>
  ${bigbtn('🥶','Someone is too cold','Shivering, confused, numb','data-act="open" data-n="guide" data-id="hypothermia"','ice')}
  ${bigbtn('🔌','The power is out','Stay warm and safe','data-act="open" data-n="guide" data-id="blackout"')}
  ${bigbtn('💨','Heater or gas problem','Dizzy, headache, alarm','data-act="open" data-n="guide" data-id="co"','red')}
  <button class="btn ghost" data-act="tab" data-v="guides" style="margin-top:2px">All guides</button>
  ${(!S.hideNudge&&!S.demoProfile&&!p.name&&!(p.contacts||[]).some(c=>c.phone))?`<div class="card ok" style="margin-top:14px"><b>🪪 Finish your emergency card</b><p class="small muted">Add your name, health notes and contacts so responders can help you faster.</p><div class="btnrow"><button class="btn sm green" data-act="finishprofile">Finish now</button><button class="btn sm ghost" data-act="hidenudge">Later</button></div></div>`:''}
  <h2>Before the storm</h2>
  <div class="card" style="cursor:pointer" data-act="tab" data-v="plan"><div class="eyebrow">Ready for 72 hours</div><div style="display:flex;justify-content:space-between;align-items:baseline"><b style="font-size:1.1rem">Your plan</b><span class="muted num">${done} of ${total}</span></div><div class="segs">${segs}</div><div class="small muted">${pct===100?'All set. Check it again each winter.':'Tap to continue'}</div></div>
  ${acc('home-tools','More tools',tools,false)}
  ${ios&&!stand&&!S.hideInstall?`<div class="card flat"><b>📲 Install on iPhone</b><p class="small muted">In Safari tap <b>Share</b> then <b>Add to Home Screen</b>.</p><button class="btn ghost sm" data-act="hideinstall">Dismiss</button></div>`:''}
  <p class="small faint privacy">${ic('shield-check')}<span>Your profile and contacts stay on this phone.</span></p>
  <p class="small faint" style="text-align:center;margin-top:6px">Casa Quente gives general advice. It does not replace emergency services or a doctor.</p>`;
};
function wxIcon(c){return c===0?'☀️':c<=3?'⛅':c<=48?'🌫️':c<=57?'🌧️':c<=67?'🌧️':c<=77?'🌨️':c<=82?'🌦️':c<=86?'🌨️':'⛈️'}

SCREENS.guides=()=>{
  const p=S.p, rec=[]; if(p.infant||p.child||p.older||(+p.age>=65))rec.push('vulnerable'); if(p.heating==='gas'||p.heating==='wood'||p.heating==='oil')rec.push('co'); if(p.car)rec.push('stuckcar');
  const row=g=>`<div class="li" data-act="open" data-n="guide" data-id="${g.id}"><div class="ico t-${TONE[g.id]||'amber'}">${g.icon}</div><div class="t"><b>${esc(g.title)}</b><span>${esc(g.tag)} · ${g.do.length} steps</span></div><span class="chev">›</span></div>`;
  const common=['hypothermia','blackout','co','heater'], first=common.map(id=>GUIDES.find(g=>g.id===id)).filter(Boolean), rest=GUIDES.filter(g=>!common.includes(g.id));
  return `${topbar('Guides','What to do, step by step')}
  <div class="card danger"><b>Is someone in danger right now?</b><a class="btn red" style="margin-top:10px" href="tel:${esc(emNum())}">📞 Call ${esc(emNum())}</a></div>
  <input type="search" id="gsearch" placeholder="Search: cold, power, ice, car…" aria-label="Search the guides" autocomplete="off">
  <div id="gnone" class="muted hidden" style="padding:14px 2px">No guide matches. Try another word, or ask the assistant.</div>
  ${rec.length?`<h2>For you</h2><div class="card" style="padding:4px 14px">${rec.map(id=>row(GUIDES.find(g=>g.id===id))).join('')}</div>`:''}
  <h2>Most common</h2><div class="card" style="padding:4px 14px">${first.map(row).join('')}</div>
  ${acc('guides-more','More situations',rest.map(row).join(''),false)}`;
};
SCREENS.guide=id=>{
  const g=GUIDES.find(x=>x.id===id); const list=a=>a&&a.length?a.map(x=>`<li>${esc(x)}</li>`).join(''):'';
  const k=n=>'g-'+g.id+'-'+n;
  return `${topbar(esc(g.title),esc(g.tag),true)}
  <p style="font-size:1.05rem;margin:0 0 14px">${esc(g.summary)}</p>
  <button class="btn amber" data-act="guided" data-id="${g.id}" style="margin-bottom:14px">▶ Step-by-step mode</button>
  ${g.call?`<div class="callout red"><b>When to call ${esc(emNum())}</b><br>${esc(g.call)}</div><a class="btn red" href="tel:${esc(emNum())}">📞 Call ${esc(emNum())}</a>`:''}
  <h2>What to do <span class="count">${g.do.length} steps</span></h2><div class="card"><ol class="steps" style="margin:0">${list(g.do)}</ol></div>
  ${g.dont.length?`<h2 class="neg">What NOT to do</h2><div class="card dontcard"><ol class="steps dont" style="margin:0">${list(g.dont)}</ol></div>`:''}
  ${g.signs.length?acc(k('signs'),'Warning signs',`<ul style="margin:0;padding-left:20px">${list(g.signs)}</ul>`,false):''}
  ${g.extra?acc(k('extra'),'Good to know',`<p style="margin:0">${esc(g.extra)}</p>`,false):''}
  ${acc(k('src'),'Read more from official sources',`<div class="src">${(g.src&&g.src.length)?g.src.map(x=>`<a href="${esc(x[2])}" target="_blank" rel="noopener noreferrer">${esc(x[0])}: ${esc(x[1])}</a>`).join(''):'<p class="small muted" style="margin:6px 0 0">No external page linked for this guide yet. Do not go onto ice to help. Call for help.</p>'}<p class="small faint" style="margin:8px 0 0">General advice. These links are for reading more, and they have not been checked line by line against this guide. It does not replace a doctor. Follow your local authorities.</p></div>`,false)}`;
};

SCREENS.plan=()=>{
  const plan=buildPlan(S.p), total=plan.reduce((n,s)=>n+s.items.length,0), done=plan.reduce((n,s)=>n+s.items.filter(i=>S.checks[i.id]).length,0), pct=total?Math.round(done/total*100):0;
  const firstOpen=plan.findIndex(s=>s.items.some(i=>!S.checks[i.id]));
  return `${topbar('My 72-hour plan','Built from your answers')}
  <div class="card"><div style="display:flex;justify-content:space-between"><b>${done} of ${total} ready</b><span class="muted">${pct}%</span></div><div class="progress" style="margin-top:10px"><i style="width:${pct}%"></i></div></div>
  ${plan.map((s,ix)=>{const d=s.items.filter(i=>S.checks[i.id]).length;return acc('plan-'+ix,`<span>${s.icon} ${esc(s.title)}</span><span class="muted small cnt">${d}/${s.items.length}</span>`,s.items.map(i=>`<div class="check ${S.checks[i.id]?'done':''}" data-act="check" data-id="${i.id}"><div class="box">✓</div><div class="tx">${esc(i.text)}</div></div>`).join(''),ix===firstOpen,s.danger?'acc warn':'acc')}).join('')}
  <div class="btnrow noprint"><button class="btn ghost" data-act="print">🖨 Print / PDF</button><button class="btn ghost" data-act="open" data-n="settings">Edit profile</button></div>`;
};

/* Circle: check-ins + responder view */
let circleView='mine';
function priority(p,tempC){
  let s=0; if(p.age>=75)s+=2; else if(p.age>=65)s+=1; if(p.alone)s+=1; if(p.infant)s+=2; const h=(Date.now()-p.last)/HOUR; if(h>=S.win)s+=2; if(h>=2*S.win)s+=1;
  if(tempC!=null){if(tempC<=-7)s+=2;else if(tempC<=3)s+=1} if(p.heat==='brazier'||p.heat==='none')s+=2; return s;
}
const DEMO=[{name:'Mrs. Rivera (demo)',age:86,alone:true,addr:'12 Pine St, apt 2B',heat:'brazier',hrs:9},{name:'Mr. Okafor (demo)',age:79,alone:true,addr:'3 Maple Ave',heat:'none',hrs:7},{name:'Costa family (demo)',age:34,alone:false,infant:true,addr:'40 Oak Rd (baby, 8 months)',heat:'wood',hrs:8},{name:'Mrs. Chen (demo)',age:72,alone:true,addr:'5 Elm Sq',heat:'electric',hrs:2},{name:'Mr. Lee (demo)',age:68,alone:false,addr:'9 Birch Ln',heat:'gas',hrs:1}];
/* The risk flags are shown openly (not a single magic score) so a responder can judge for themselves. Illustrative, not a validated triage tool. */
function flagsOf(p){const f=[];if(p.age)f.push('Age '+p.age);if(p.alone)f.push('Lives alone');if(p.infant)f.push('Infant at home');if(p.heat==='none')f.push('No heating');else if(p.heat==='brazier')f.push('Charcoal brazier (CO risk)');else if(p.heat&&p.heat!=='?')f.push('Heating: '+p.heat);const h=(Date.now()-p.last)/HOUR;if(h>=S.win)f.push(Math.floor(h)+' h without contact');return f}
function handoverRows(){
  const a=analyze(W), temp=a?a.minApp:null;
  const list=S.circle.map(c=>({name:c.name,age:+c.age||0,alone:c.alone,addr:c.addr||'',phone:c.phone||'',note:c.note||'',heat:'?',last:c.last,demo:!!c.demo}));
  if(S.demo)DEMO.forEach(d=>list.push({...d,phone:'',note:'',last:Date.now()-d.hrs*HOUR,demo:true}));
  list.forEach(p=>{p.s=priority(p,temp);p.flags=flagsOf(p)});
  return list.sort((x,y)=>y.s-x.s||x.last-y.last);
}
function handoverText(){
  const L=handoverRows(), when=new Date().toLocaleString();
  return `CASA QUENTE: WELFARE-CHECK HANDOVER\nGenerated ${when}${S.sim?' (SIMULATED DEMO DATA)':''}\nCompiled by a neighbour. Self-reported, NOT verified. Contains personal data: share only with responders you choose.\n\n`+
    L.map((p,i)=>`${i+1}. ${p.name}${p.demo?' [DEMO]':''}\n   ${p.flags.join('; ')||'no flags'}\n   Address: ${p.addr||'not given'}${p.phone?'\n   Phone: '+p.phone:''}${p.note?'\n   Notes: '+p.note:''}\n   Last contact: ${Math.floor((Date.now()-p.last)/HOUR)} h ago`).join('\n\n');
}
function handoverCsv(){
  const q=v=>{v=String(v==null?'':v);if(/^[=+\-@]/.test(v)&&!/^\+?[\d\s()-]+$/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
  const rows=[['Order','Name','Age','Address','Phone','Lives alone','Infant','Heating','Hours since contact','Flags','Notes','Demo data']];
  handoverRows().forEach((p,i)=>rows.push([i+1,p.name,p.age||'',p.addr,p.phone,p.alone?'yes':'no',p.infant?'yes':'no',p.heat,Math.floor((Date.now()-p.last)/HOUR),p.flags.join('; '),p.note,p.demo?'yes':'no']));
  return rows.map(r=>r.map(q).join(',')).join('\r\n');
}
function circlePhones(){return [...new Set([...(S.p.contacts||[]).map(c=>c.phone),...S.circle.map(c=>c.phone)].map(x=>String(x||'').replace(/[^\d+]/g,'')).filter(x=>x.length>=3))]}
function tellCircle(kind){
  const nums=circlePhones(); if(!nums.length){toast('Add a phone number to a contact or a circle person first');return}
  const nm=S.p.name?S.p.name+': ':'', addr=S.p.address||S.p.city||'';
  const msg=kind==='ok'?`${nm}I'm OK. Sent from Casa Quente.`:`HELP. ${nm}I need help${addr?' at '+addr:''}. Please call me. If you cannot reach me, call ${emNum()}. Sent from Casa Quente.`;
  const a=document.createElement('a');a.href='sms:'+nums.join(',')+'?&body='+encodeURIComponent(msg);document.body.appendChild(a);a.click();a.remove();
}
function visitSheet(id){
  const c=S.circle.find(x=>x.id==id); if(!c)return; const em=esc(emNum());
  sheet(`<h2>🚪 Checking on ${esc(c.name)}</h2>
  <div class="callout red small"><b>Safety first.</b> Never go in alone if you smell gas or fumes, hear a CO alarm, or feel dizzy or sick near the door. Stay outside and call <b>${em}</b>.</div>
  <h3 style="margin:14px 0 4px">1. Call first, and ask</h3>
  <ol class="steps"><li>Are you warm? Is anyone cold, confused or very sleepy?</li><li>Is anything burning indoors for heat (stove, brazier, generator)? Is a CO alarm sounding?</li><li>Do you have medicines, food, water and a charged phone?</li><li>Can you get to a warm place? Do you need a lift?</li></ol>
  <h3 style="margin:14px 0 4px">2. No answer?</h3>
  <ol class="steps"><li>Call again in 10 minutes and try a neighbour or relative.</li><li>Knock loudly from outside and look through a window.</li><li>Still no answer and you are worried: call <b>${em}</b> and give the address. Do not force the door.</li></ol>
  <h3 style="margin:14px 0 8px">3. Log the result</h3>
  <div class="btnrow"><button class="btn sm green" data-act="okperson" data-id="${c.id}" data-close="1">✅ They're OK</button><a class="btn sm red" href="tel:${em}">🚑 Needs help: call ${em}</a><button class="btn sm ghost" data-act="closesheet">No answer</button></div>`);
}
SCREENS.circle=()=>{
  const seg=`<div class="btnrow" style="margin-bottom:14px"><button class="btn sm ${circleView==='mine'?'':'ghost'}" data-act="cview" data-v="mine">My circle</button><button class="btn sm ${circleView==='resp'?'':'ghost'}" data-act="cview" data-v="resp">Responder handover</button></div>`;
  const a=analyze(W), temp=a?a.minApp:null;
  if(circleView==='resp'){
    const list=handoverRows();
    return `${topbar('Responder handover','Prototype: a welfare-check list')}${seg}
    <div class="callout amber small"><b>Prototype.</b> Casa Quente does not send this list to anyone. A neighbour makes it and hands it over on paper, by text or as a file. Rows with an amber bar are fictional demo people.</div>
    <div class="btnrow noprint" style="margin:12px 0"><button class="btn sm" data-act="open" data-n="handover">📄 Open handover sheet</button></div>
    <div class="switch"><span>Include DEMO people (fictional)</span><div class="toggle ${S.demo?'on':''}" data-act="demo"></div></div>
    ${list.length?list.map(p=>{const h=(Date.now()-p.last)/HOUR,lv=p.s>=6?['b-red','CHECK FIRST']:p.s>=4?['b-amber','SOON']:['b-green','LATER'];return `<div class="card" style="margin-top:10px;${p.demo?'border-left:4px solid var(--amber)':''}"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b>${esc(p.name)}</b><span class="badge ${lv[0]}">${lv[1]}</span></div><div class="small muted">${esc(p.addr||'no address')}</div><div class="chips" style="margin-top:8px">${p.flags.map(f=>`<span class="badge b-gray" style="font-size:.74rem">${esc(f)}</span>`).join('')}</div></div>`}).join(''):'<p class="muted">No people yet.</p>'}
    <div class="card flat small muted" style="margin-top:12px">Order: highest risk first (age, living alone, infants, risky heating, cold${temp!=null?' '+fmt(temp):''}, hours without contact), then the longest without contact. The flags are shown so a person can judge for themselves. <b>Illustrative only, not a validated triage tool.</b></div>`;
  }
  const phones=circlePhones().length;
  return `${topbar('My circle','Check on people near you')}${seg}
  ${acc('circle-limit',`<span>Check-in time</span><span class="muted small">${S.win} h</span>`,`<b>Check-in limit: ${S.win} h</b><input type="range" id="win" min="1" max="24" value="${S.win}" style="width:100%;margin-top:10px"><div class="small muted">If someone has no contact for longer than this, you will be told to call.</div>`,false)}
  <div class="btnrow" style="margin:12px 0"><button class="btn sm green" data-act="tellok">📩 Tell my circle I'm OK</button><button class="btn sm red" data-act="tellhelp">🆘 Ask them for help</button></div>
  ${phones?'':'<p class="small faint" style="margin:-4px 0 10px">Add a phone number to your emergency contacts or to a person below to use these.</p>'}
  <button class="btn" data-act="addperson">＋ Add a person</button>
  ${S.circle.length?S.circle.map(c=>{const h=(Date.now()-c.last)/HOUR,late=h>=S.win;return `<div class="card" style="margin-top:12px;${late?'border-color:#8a2630;background:#241014':''}"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><div><b>${esc(c.name)}</b> ${c.age?`<span class="muted">· ${esc(c.age)}</span>`:''}<div class="small muted">${esc(c.addr||'')}</div>${c.note?`<div class="small muted">📝 ${esc(c.note)}</div>`:''}</div><span class="badge ${late?'b-red':'b-green'}">${late?'NO CONTACT '+Math.floor(h)+' h':'OK'}</span></div><div class="small muted" style="margin:6px 0 10px">Last contact ${ago(c.last)}</div><div class="btnrow">${c.phone?`<a class="btn sm ${late?'red':'ghost'}" href="tel:${esc(c.phone)}">📞 Call</a><a class="btn sm ghost" href="sms:${esc(c.phone)}">💬 Text</a>`:''}<button class="btn sm ghost" data-act="visit" data-id="${c.id}">🚪 Visiting?</button><button class="btn sm green" data-act="okperson" data-id="${c.id}">✅ They're OK</button></div><div style="text-align:right;margin-top:6px"><span class="small faint" data-act="delperson" data-id="${c.id}" style="cursor:pointer;display:inline-block;padding:14px 6px">Remove</span></div></div>`}).join(''):'<div class="card flat" style="margin-top:12px"><b>Nobody yet.</b><p class="small muted">Add a neighbor or relative who lives alone, is older, or is more vulnerable to the cold.</p></div>'}
  ${S.circle.length&&S.sim?`<button class="btn ghost" style="margin-top:12px" data-act="advance">⏩ Simulate +3 hours (demo)</button>`:''}
  <p class="small faint" style="margin-top:14px">Contacts are stored only on this device.</p>`;
};
SCREENS.handover=()=>{
  const list=handoverRows();
  return `${topbar('Handover sheet','Welfare-check list for responders',true)}
  <div class="callout amber small noprint"><b>Sensitive data.</b> This list has names, addresses and health risks. Share it only with the responders you choose and delete it after the emergency.</div>
  <div class="card"><b>Casa Quente: welfare-check handover</b><div class="small muted">Generated ${esc(new Date().toLocaleString())}${S.sim?' · <b>SIMULATED DEMO DATA</b>':''}</div><div class="small muted">Compiled by a neighbour. Self-reported, not verified.</div></div>
  ${list.length?list.map((p,i)=>`<div class="card" style="margin-top:10px"><div style="display:flex;justify-content:space-between;gap:8px"><b>${i+1}. ${esc(p.name)}</b><span class="small muted">${Math.floor((Date.now()-p.last)/HOUR)} h no contact</span></div><div class="small">${esc(p.addr||'No address given')}${p.phone?' · '+esc(p.phone):''}</div><div class="small muted">${esc(p.flags.join(' · ')||'No flags')}</div>${p.note?`<div class="small">📝 ${esc(p.note)}</div>`:''}</div>`).join(''):'<p class="muted">No people yet. Add someone to your circle first.</p>'}
  <div class="btnrow noprint" style="margin-top:14px"><button class="btn sm" data-act="print">🖨 Print / PDF</button><button class="btn sm ghost" data-act="hocopy">📋 Copy as text</button><button class="btn sm ghost" data-act="hocsv">⬇ CSV file</button></div>
  <button class="btn ghost noprint" style="margin-top:14px;color:#ff8c8c" data-act="clearcircle">Delete my circle data</button>`;
};

SCREENS.more=()=>{
  const row=(i,t,s,act,n)=>`<div class="li" data-act="${act}" data-n="${n}"><div class="ico">${i}</div><div class="t"><b>${t}</b><span>${s}</span></div><span class="chev">›</span></div>`;
  return `${topbar('More')}
  <div class="card" style="padding:4px 14px">${row('💬','Ask what to do','Ask a winter-safety question','open','ask')}${row('🎮','Training','Two short practice scenarios','open','train')}${row('🪪','Emergency card','Show your details to a responder','open','card')}${row('🔦','Emergency tools','Light, SOS flash, siren','open','tools')}</div>
  <div class="card" style="padding:4px 14px">${row('⚙️','Profile & settings','Location, health, household, units','open','settings')}${row('🛡️','Safety & sources','What this app is and is not','open','about')}</div>`;
};
SCREENS.tools=()=>`${topbar('Emergency tools','Work without internet',true)}
  <div class="card"><b>🔦 Screen light</b><p class="small muted">Turns the whole screen white. Browsers cannot switch on the camera flashlight on iPhone.</p><button class="btn" data-act="tool" data-n="light">Turn on</button></div>
  <div class="card"><b>🆘 SOS flash</b><p class="small muted">Flashes the screen in Morse code: three short, three long, three short.</p><button class="btn amber" data-act="tool" data-n="sos">Start flashing</button></div>
  <div class="card"><b>🚨 Siren</b><p class="small muted">A loud, rising tone to help others find you.</p><button class="btn red" data-act="tool" data-n="siren">Start siren</button></div>`;

SCREENS.card=()=>{
  const p=S.p, c=country(), contacts=(p.contacts||[]).filter(x=>x.name||x.phone);
  const kv=(k,v)=>v?`<div class="kv"><span>${k}</span><b style="text-align:right">${esc(v)}</b></div>`:'';
  const cond={heart:'Heart condition',breathing:'Asthma / COPD',diabetes:'Diabetes',mobility:'Limited mobility',device:'Powered medical device'};
  return `${topbar('Emergency card','Stored only on this phone',true)}
  <div class="card">${kv('Name',p.name)}${kv('Age',p.age)}${kv('Blood type',p.blood)}${kv('Conditions',(p.conditions||[]).map(x=>cond[x]).join(', '))}${kv('Medications',p.meds)}${kv('Allergies',p.allergies)}${kv('Address',p.address)}${kv('Location',p.city)}${kv('Emergency number',c.em)}</div>
  <h2>Contacts</h2><div class="card">${contacts.length?contacts.map(x=>`<div class="kv"><span>${esc(x.name||'Contact')}</span>${x.phone?`<a href="tel:${esc(x.phone)}"><b>${esc(x.phone)}</b></a>`:''}</div>`).join(''):'<p class="muted">No contacts yet.</p>'}</div>
  <button class="btn red" data-act="showcard">Show to a responder</button><div style="height:10px"></div>
  <button class="btn ghost" data-act="open" data-n="settings">Edit details</button>`;
};

SCREENS.settings=()=>{
  return `${topbar('Settings','',true)}
  <div class="card"><div class="kv"><span>Location</span><b>${esc(S.p.city||'—')}, ${esc(country().name)}</b></div><div class="kv"><span>Emergency number</span><b>${esc(emNum())}</b></div></div>
  <button class="btn" data-act="editprofile">Edit location, health, household, contacts</button>
  <div class="switch" style="margin-top:10px"><span>Demo: simulate a blizzard<br><span class="small muted">For presentations. Replaces the real forecast.</span></span><div class="toggle ${S.sim?'on':''}" data-act="simtoggle"></div></div>
  <label class="f">Text size</label><div class="chips">${TEXT_NAMES.map((n,i)=>`<div class="chip ${S.text===i?'on':''}" data-act="settext" data-v="${i}">${n}</div>`).join('')}</div>
  <label class="f">Temperature units</label><select id="units"><option value="auto" ${S.units==='auto'?'selected':''}>Auto (by country)</option><option value="c" ${S.units==='c'?'selected':''}>°C</option><option value="f" ${S.units==='f'?'selected':''}>°F</option></select>
  <label class="f" style="margin-top:24px">Data</label>
  <button class="btn ghost" data-act="refresh">Refresh forecast</button><div style="height:10px"></div>
  <button class="btn ghost" style="color:#ff8c8c" data-act="reset">Delete all my data</button>
  <p class="small faint" style="margin-top:12px">Everything is saved only on this device. Deleting removes your profile, plan progress and circle.</p>`;
};
SCREENS.about=()=>`${topbar('Safety & sources','',true)}
  <div class="card warn"><b>Not a replacement for emergency services.</b><p class="small">If someone is in danger, call ${esc(emNum())} first. Casa Quente is a hackathon prototype made by a teen builder. Its advice is general and simplified.</p></div>
  <div class="card"><b>How it works</b><p class="small muted">Weather and forecasts come from Open-Meteo. Cold risk comes from the feels-like temperature, snow, ice, wind and thaw signals in the forecast, raised one level if your household is more vulnerable. Guides are fixed texts, not generated live.</p></div>
  <div class="card"><b>What it does not do</b><ul class="small muted" style="padding-left:18px"><li>It cannot call or alert anyone for you in the background.</li><li>Web apps on iPhone cannot switch on the camera flashlight.</li><li>The responder view uses fictional demo data and does not sync between phones.</li><li>Emergency numbers can change: verify yours.</li></ul></div>
  <div class="card"><b>Privacy</b><p class="small muted">No accounts. Your profile, contacts and plan stay on this phone. What is sent over the internet: your city's approximate coordinates (to Open-Meteo, for the forecast), and, only if you use the AI assistant while online, the messages you type there (to our server and the AI provider, Groq). Do not type names or medical details into the chat.</p></div>`;

/* Assistant */
SCREENS.ask=()=>{
  const sugg=['I feel dizzy near my heater','What if I get stuck in my car in the snow?','My fingers are white and numb','Power is out. How do I stay warm?','Is the river going to flood after the thaw?'];
  if(!chatLog.length)chatLog.push({bot:1,html:`<b>Tell me what is happening.</b> I answer only from our winter-safety guides. <span class="muted">What you type here is sent to an AI service to write the answer, so leave out names and personal details.</span> In an emergency, call <b>${esc(emNum())}</b>.`});
  return `<div class="topbar" style="margin-bottom:6px"><div style="display:flex;align-items:center;gap:10px"><div class="iconbtn" data-act="back">‹</div><div><h1>Ask what to do</h1><div class="sub">${navigator.onLine?'<span style="color:var(--green)">● AI online</span> · answers from our guides':'<span style="color:var(--amber)">● Offline</span> · showing saved guides'}</div></div></div></div>
  <div class="chat" id="chat">${chatLog.map(m=>`<div class="msg ${m.bot?'bot':'me'} ${m.alert?'alert':''}">${m.html}</div>`).join('')}</div>
  <div class="chips" style="margin:6px 0 14px">${sugg.map(q=>`<div class="chip" data-act="askq" data-q="${esc(q)}">${esc(q)}</div>`).join('')}</div>
  <div class="chatbar" style="position:sticky;bottom:-28px;margin:0 -18px -28px;z-index:2"><input type="text" id="askin" placeholder="Describe what is happening…" enterkeyhint="send"><button data-act="asksend">➤</button></div>`;
};
const guideCard=g=>`${g.icon} <b>${esc(g.title)}</b><br>${esc(g.summary)}<ol>${g.do.slice(0,3).map(x=>`<li>${esc(x)}</li>`).join('')}</ol>${g.call?`<div class="small" style="margin:6px 0">📞 ${esc(g.call)}</div>`:''}<div class="btnrow"><button class="btn sm amber" data-act="guided" data-id="${g.id}">▶ Step by step</button><button class="btn sm ghost" data-act="open" data-n="guide" data-id="${g.id}">Full guide</button></div>`;
/* AI assistant: our own server function holds the API key. Returns null on any problem so the app falls back to the verified guides. */
async function askAI(q,guideId,history){
  try{
    const ctl=new AbortController(), t=setTimeout(()=>ctl.abort(),12000);
    const r=await fetch('/api/ask',{method:'POST',signal:ctl.signal,headers:{'content-type':'application/json'},body:JSON.stringify({q:q.slice(0,300),guide:guideId,em:emNum(),history})});
    clearTimeout(t); if(!r.ok)return null; const j=await r.json(); return j.text||null;
  }catch(e){return null}
}
function refreshChat(){ if(V.stack[V.stack.length-1]?.name!=='ask')return; const c=$('#chat'); if(!c)return; c.innerHTML=chatLog.map(m=>`<div class="msg ${m.bot?'bot':'me'} ${m.alert?'alert':''}">${m.html}</div>`).join(''); $('#screen').scrollTop=$('#screen').scrollHeight; }
function emergencyHtml(kind){
  const n=esc(emNum()), call=`<a class="btn red" href="tel:${n}">📞 Call ${n}</a>`;
  if(kind==='haz')return `<b>⚠️ Get out now.</b><br>Get everyone, including pets, outside right now. Do not stop for belongings. Do not use light switches or lighters. Call <b>${n}</b> from outside and do not go back in.<br><br>${call}`;
  if(kind==='self')return `<b>You matter, and you are not alone.</b><br>If you are in danger right now, call <b>${n}</b>. Please talk to someone you trust. A local crisis line can help: <a href="https://findahelpline.com" target="_blank" rel="noopener noreferrer">findahelpline.com</a> lists them by country.<br><br>${call}`;
  if(kind==='ice')return `<b>⚠️ Someone fell through the ice. Call <b>${n}</b> now.</b><br>Do not walk onto the ice. Reach from the shore with a pole, branch or rope, or throw something that floats. Tell them to kick and keep their arms on the ice.<br><br>${call} <button class="btn sm ghost" data-act="open" data-n="guide" data-id="thinice">Open the guide</button>`;
  return `<b>⚠️ This sounds like an emergency.</b><br>Call <b>${n}</b> now and say exactly where you are. Stay with the person. If they are not breathing, tell the dispatcher and follow their CPR instructions.<br><br>${call}<div class="small" style="margin-top:8px">While you wait: keep them warm and still, and follow the dispatcher's instructions.</div>`;
}
function ask(q){
  q=q.trim(); if(!q)return;
  const hist=chatLog.filter(m=>m.me&&m.text).slice(-3).map(m=>({role:'user',content:m.text})); // only your own earlier questions are sent
  chatLog.push({me:1,html:esc(q),text:q});
  const r=askAssistant(q);
  if(r.flag)chatLog.push({bot:1,alert:1,html:emergencyHtml(r.kind)});
  else{
    const g=r.guide||null, msg={bot:1,html:'<span class="muted">Looking this up…</span>'};
    const fallback=g?guideCard(g):`I only cover winter safety. Ask about cold, frostbite, carbon monoxide, power cuts, a stuck car or floods. Or browse the <a href="#" data-act="tab" data-v="guides">Guides</a>. If someone is in danger, call <b>${esc(emNum())}</b>.`;
    chatLog.push(msg);
    if(navigator.onLine&&location.protocol!=='file:'){
      askAI(q,g?g.id:'all',hist).then(t=>{
        if(t){msg.text=t;msg.html=`<span class="src-label">🤖 AI · from our guides${g?' · '+esc(g.title):''}</span><div style="margin:6px 0;white-space:pre-line">${esc(t)}</div><div class="small faint">AI answer from our guides. Not medical advice.</div><div style="height:8px"></div>${g?`<div class="btnrow"><button class="btn sm amber" data-act="guided" data-id="${g.id}">▶ Step by step</button><button class="btn sm ghost" data-act="open" data-n="guide" data-id="${g.id}">Full guide</button></div>`:`<button class="btn sm ghost" data-act="tab" data-v="guides">Browse guides</button>`}`}
        else msg.html=fallback;
        refreshChat();
      });
    } else msg.html=fallback;
  }
  V.stack[V.stack.length-1].keep=false; render(); const c=$('#screen'); c.scrollTop=c.scrollHeight; setTimeout(()=>$('#askin')?.focus(),0);
}

/* Training */
SCREENS.train=()=>`${topbar('Training','Practice before it happens',true)}
  <div class="card" data-act="open" data-n="playA" style="cursor:pointer"><div style="font-size:2rem">🏘️</div><h3 style="margin:6px 0 2px">Blackout night</h3><p class="small muted">Four neighbors, 6 hours, one action per hour. Who needs you first? Learn when to phone, visit or call emergency services, and why carbon monoxide is different.</p><span class="badge b-ice">~3 MIN</span></div>
  <div class="card" data-act="open" data-n="playB" style="cursor:pointer"><div style="font-size:2rem">🚗</div><h3 style="margin:6px 0 2px">Stuck in the snow</h3><p class="small muted">Your car slides off the road in a storm. Pick what you do at each step.</p><span class="badge b-ice">~1 MIN</span></div>
  <p class="small faint">Scenarios use the same guides as the rest of the app.</p>`;
SCREENS.playA=()=>'<div id="gamehost"></div>'; SCREENS_AFTER.playA=()=>Game.startBlackout($('#gamehost'),()=>back());
SCREENS.playB=()=>'<div id="gamehost"></div>'; SCREENS_AFTER.playB=()=>Game.startStuck($('#gamehost'),()=>back());

/* ---------------- sheets ---------------- */
function openSOS(){
  const cs=(S.p.contacts||[]).filter(c=>c.phone);
  sheet(`<div class="eyebrow neg">Stay calm · act fast</div><h2 style="margin:0 0 2px;font-size:1.5rem">Emergency help</h2><p class="muted small">${esc(country().name)}${country().note?' · '+esc(country().note):''}</p>
  <a class="btn red" style="min-height:70px;font-size:1.3rem" href="tel:${esc(emNum())}">📞 Call ${esc(emNum())}</a>
  <div style="height:10px"></div>
  <button class="btn amber" data-act="shareloc">📍 Where am I? Tell or text it</button><div id="locbox"></div>
  <div style="height:10px"></div>
  <button class="btn ghost" data-act="tool" data-n="cpr" style="border-color:#6e2a24">${ic('heart-pulse')} CPR beat (not breathing)</button>
  <div style="height:10px"></div>
  <div class="btnrow"><button class="btn ghost" data-act="showcard">🪪 Show card</button><button class="btn ghost" data-act="tool" data-n="sos">🆘 SOS flash</button></div>
  ${cs.length?`<h3>Your contacts</h3>${cs.map(c=>`<a class="btn ghost" style="margin-bottom:8px;justify-content:space-between" href="tel:${esc(c.phone)}"><span>${esc(c.name||'Contact')}</span><span>📞 ${esc(c.phone)}</span></a>`).join('')}`:''}
  <div class="callout amber small" style="margin-top:12px">If it is life-threatening, call first. Say your location, what happened and how many people need help. Stay on the line.</div>`);
}
function shareLocation(){
  const box=$('#locbox'); box.innerHTML='<p class="small muted">Getting your location…</p>';
  if(!navigator.geolocation){box.innerHTML='<p class="small" style="color:#ff8c8c">Location is not available on this device.</p>';return}
  navigator.geolocation.getCurrentPosition(pos=>{
    const {latitude:la,longitude:lo,accuracy:ac}=pos.coords; const url=`https://maps.google.com/?q=${la.toFixed(5)},${lo.toFixed(5)}`;
    const msg=`EMERGENCY. I need help.${S.p.name?' This is '+S.p.name+'.':''} My location: ${url} (accuracy ~${Math.round(ac)} m)`;
    const first=(S.p.contacts||[]).find(c=>c.phone); const to=first?first.phone:'';
    const dms=(v,pos,neg)=>{const a=Math.abs(v),dg=Math.floor(a),m=Math.floor((a-dg)*60),sc=((a-dg)*60-m)*60;return `${dg}° ${m}' ${sc.toFixed(1)}" ${v>=0?pos:neg}`};
    const plain=`${la.toFixed(5)}, ${lo.toFixed(5)}`, home=[S.p.address,S.p.city].filter(Boolean).join(', ');
    box.innerHTML=`<div class="card flat loc" style="margin-top:10px"><div class="eyebrow">Read this to the operator</div>
      <div class="locnum">${la.toFixed(5)}<br>${lo.toFixed(5)}</div>
      <div class="small muted">Latitude, then longitude · accurate to about ${Math.round(ac)} m</div>
      <div class="small muted" style="margin-top:4px">${dms(la,'N','S')} · ${dms(lo,'E','W')}</div>
      ${home?`<div class="small" style="margin-top:8px"><span class="muted">Saved home:</span> ${esc(home)}</div>`:''}
      <div style="height:12px"></div>
      <a class="btn sm" href="sms:${esc(to)}?&body=${encodeURIComponent(msg)}">💬 Text it${first?' to '+esc(first.name||first.phone):''}</a>
      <div class="btnrow" style="margin-top:8px"><button class="btn sm ghost" data-act="copy" data-t="${esc(plain)}">Copy numbers</button><button class="btn sm ghost" data-act="copy" data-t="${esc(msg)}">Copy message</button></div></div>`;
  },()=>{box.innerHTML='<p class="small" style="color:#ff8c8c">Could not get your location. Allow location access, or tell responders your address.</p>'},{enableHighAccuracy:true,timeout:9000});
}
function showCard(){
  const p=S.p,c=country(); const cond={heart:'Heart condition',breathing:'Asthma / COPD',diabetes:'Diabetes',mobility:'Limited mobility',device:'Powered medical device'};
  const line=(k,v)=>v?`<div style="margin:10px 0"><div style="font-size:.8rem;color:#666;text-transform:uppercase;letter-spacing:.08em">${k}</div><div style="font-size:1.4rem;font-weight:700">${esc(v)}</div></div>`:'';
  setLayer(`<div class="full" style="background:#fff;color:#000;align-items:stretch;text-align:left;overflow:auto;justify-content:flex-start;padding-top:calc(24px + env(safe-area-inset-top,0px))"><div style="display:flex;justify-content:space-between;align-items:center"><div style="font-weight:900;color:#c00;font-size:1.2rem">🆘 MEDICAL / EMERGENCY INFO</div><button class="btn sm" style="background:#000;color:#fff" data-act="closesheet">Close</button></div>
  <div style="font-size:2.2rem;font-weight:900;margin:14px 0">${esc(p.name||'(name not set)')}${p.age?', '+esc(p.age):''}</div>
  ${line('Blood type',p.blood)}${line('Conditions',(p.conditions||[]).map(x=>cond[x]).join(', '))}${line('Medications',p.meds)}${line('Allergies',p.allergies)}${line('Address',p.address||p.city)}
  <div style="margin-top:14px;border-top:2px solid #000;padding-top:10px">${(p.contacts||[]).filter(x=>x.phone).map(x=>`<div style="margin:8px 0;font-size:1.3rem"><b>${esc(x.name||'Contact')}</b> ${esc(x.phone)}</div>`).join('')||'<div>No contacts saved.</div>'}</div>
  <div style="margin-top:16px;color:#666">Local emergency number: <b>${esc(c.em)}</b></div></div>`);
}
function addPersonSheet(){
  sheet(`<h2>Add a person</h2>
  <label class="f">Name</label><input type="text" id="pn_name" placeholder="e.g. Mrs. Silva (next door)">
  <label class="f">Phone</label><input type="tel" id="pn_phone" inputmode="tel" placeholder="Phone number">
  <label class="f">Age (optional)</label><input type="number" id="pn_age" inputmode="numeric">
  <label class="f">Address / floor (optional)</label><input type="text" id="pn_addr">
  <label class="f">Access notes (optional)</label><input type="text" id="pn_note" placeholder="e.g. key under the pot, oxygen at home" maxlength="200">
  <div class="switch"><span>Lives alone</span><div class="toggle on" id="pn_alone" data-act="tgl"></div></div>
  <button class="btn" data-act="saveperson">Save</button>`);
}

/* ---------------- actions ---------------- */
const ACT={
  textsize:()=>{S.text=(S.text+1)%3;save();applyText();render();toast(TEXT_NAMES[S.text]+' text')},
  settext:d=>{S.text=+d.v;save();applyText();render()},
  guided:d=>Guided.open(d.id),
  tab:d=>setTab(d.v), back:()=>back(), open:d=>go(d.n,d.id||null), closesheet:()=>setLayer(''),
  sos:openSOS, shareloc:shareLocation, showcard:showCard,
  tool:d=>{setLayer('');Tools[d.n]()},
  copy:d=>{navigator.clipboard?.writeText(d.t);toast('Copied')},
  refresh:async()=>{toast('Refreshing…');await fetchWeather();render()},
  hideinstall:()=>{S.hideInstall=true;save();render()},
  check:d=>{S.checks[d.id]=!S.checks[d.id];save();render()},
  print:()=>window.print(),
  cview:d=>{circleView=d.v;render()}, demo:()=>{S.demo=!S.demo;save();render()},
  addperson:addPersonSheet, tgl:(d,el)=>el.classList.toggle('on'),
  saveperson:()=>{const n=$('#pn_name').value.trim();if(!n){toast('Enter a name');return}
    S.circle.push({id:Date.now(),name:n,phone:$('#pn_phone').value.trim(),age:$('#pn_age').value,addr:$('#pn_addr').value.trim(),note:$('#pn_note').value.trim().slice(0,200),alone:$('#pn_alone').classList.contains('on'),last:Date.now()});save();setLayer('');render()},
  okperson:d=>{const c=S.circle.find(c=>c.id==d.id);if(c)c.last=Date.now();save();if(d.close)setLayer('');render();toast('Marked as OK')},
  delperson:d=>{if(!confirm('Remove this person from your circle?'))return;S.circle=S.circle.filter(c=>c.id!=d.id);save();render()},
  advance:()=>{S.circle.forEach(c=>c.last-=3*HOUR);save();render()},
  tellok:()=>tellCircle('ok'), tellhelp:()=>tellCircle('help'), visit:d=>visitSheet(d.id),
  hocopy:()=>{navigator.clipboard?.writeText(handoverText());toast('Copied. Share it only with responders you choose.')},
  hocsv:()=>{const b=new Blob(['\ufeff'+handoverCsv()],{type:'text/csv;charset=utf-8'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='casa-quente-handover.csv';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)},
  clearcircle:()=>{if(!confirm('Delete everyone in your circle from this phone?'))return;S.circle=[];save();back()},
  hidenudge:()=>{S.hideNudge=true;save();render()},
  finishprofile:()=>{editingProfile=true;S.onboarded=false;OB=null;V.stack=[];render();OB.step=2;render()},
  simtoggle:()=>{S.sim=!S.sim;save();if(S.sim){W=simWeather();render()}else{W=null;render();refreshWeather()}},
  startdemo:()=>{const d=defaults(),n=Date.now();
    S={...d,onboarded:true,sim:true,demoProfile:true,p:{...d.p,name:'Alex',country:'US',city:'Chicago',lat:41.85,lon:-87.65,age:'17',people:4,older:true,heating:'wood',address:'12 Pine St (demo)',contacts:[{name:'Mum (demo)',phone:'555-0100'},{name:'',phone:''},{name:'',phone:''}]},
      circle:[{id:n,name:'Ana next door (demo)',phone:'555-0101',age:'81',addr:'14 Pine St',alone:true,note:'Key under the blue pot',demo:true,last:n-9*HOUR},{id:n+1,name:'Mr. Pereira (demo)',phone:'555-0102',age:'77',addr:'3 Maple Ave',alone:true,note:'',demo:true,last:n-2*HOUR}]};
    OB=null;W=simWeather();V={tab:'home',stack:[]};save();render()},
  exitdemo:()=>{if(S.demoProfile){localStorage.removeItem(LS);localStorage.removeItem(LSW);S=load();W=null;OB=null;V={tab:'home',stack:[]};render()}else{S.sim=false;S.circle=S.circle.filter(c=>!c.demo);W=null;save();render();refreshWeather()}},
  askq:d=>{if(V.stack[V.stack.length-1]?.name!=='ask')go('ask');ask(d.q)}, asksend:()=>{const i=$('#askin');const v=i.value;i.value='';ask(v)},
  editprofile:()=>{editingProfile=true;S.onboarded=false;OB=null;V.stack=[];render()},
  reset:()=>{if(confirm('Delete all your data on this device?')){localStorage.removeItem(LS);localStorage.removeItem(LSW);S=load();W=null;OB=null;V={tab:'home',stack:[]};render()}},
  /* onboarding */
  obnext:obNext, obback:()=>{OB.step--;render()},
  findcity:findCity, pickcity:d=>{pickCity(+d.i);render()},
  geoloc:()=>{if(!navigator.geolocation){toast('Location not available');return}toast('Locating…');navigator.geolocation.getCurrentPosition(pos=>{OB.p.lat=Math.round(pos.coords.latitude*100)/100;OB.p.lon=Math.round(pos.coords.longitude*100)/100;OB.p.city='Current location';OB.results=null;render()},()=>toast('Could not get your location. Search for your city instead.'),{timeout:9000})},
  chip:d=>{const k=d.key,v=d.val;if(d.multi==='1'){const a=OB.p[k]||[];OB.p[k]=a.includes(v)?a.filter(x=>x!==v):[...a,v]}else OB.p[k]=v;render()},
  flag:d=>{OB.p[d.key]=!OB.p[d.key];render()},
  people:d=>{OB.p.people=Math.min(12,Math.max(1,OB.p.people+ +d.d));render()}
};
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]'); if(!el)return;
  if(el.tagName==='A'&&el.getAttribute('href')&&el.getAttribute('href')!=='#'&&el.dataset.act==='tab')return;
  const fn=ACT[el.dataset.act]; if(!fn)return; e.preventDefault(); e.stopPropagation(); fn(el.dataset,el);
});
document.addEventListener('input',e=>{
  const t=e.target;
  if(t.dataset.bind&&OB){const k=t.dataset.bind;OB.p[k]=t.type==='number'?t.value:t.value; if(k==='country'){OB.results=null;render()}}
  if(t.dataset.ci!==undefined&&OB){const i=+t.dataset.ci;OB.p.contacts[i]=OB.p.contacts[i]||{name:'',phone:''};OB.p.contacts[i][t.dataset.cf]=t.value}
  if(t.id==='gsearch'){const q=t.value.trim().toLowerCase(), sc=$('#screen'); let n=0;
    sc.querySelectorAll('.li[data-id]').forEach(r=>{const g=GUIDES.find(x=>x.id===r.dataset.id);const hay=(g.title+' '+g.tag+' '+g.summary+' '+(Array.isArray(g.kw)?g.kw.join(' '):(g.kw&&g.kw.source?g.kw.source.replace(/[^a-z ]+/gi,' '):''))+' '+g.do.join(' ')).toLowerCase();const ok=!q||hay.includes(q);r.classList.toggle('hidden',!ok);if(ok)n++});
    const more=sc.querySelector('details[data-k=guides-more]'); if(more&&q)more.open=true;
    sc.querySelectorAll('h2').forEach(h=>h.classList.toggle('hidden',!!q)); sc.querySelectorAll('.card:not(.danger)').forEach(k=>k.classList.toggle('bare',!!q));
    $('#gnone').classList.toggle('hidden',n>0); return}
  if(t.id==='win'){S.win=+t.value;save();const b=t.parentElement.querySelector('b');b.textContent='Check-in limit: '+S.win+' h'}
});
document.addEventListener('change',e=>{if(e.target.id==='units'){S.units=e.target.value;save();render()}if(e.target.id==='win')render()});
document.addEventListener('keydown',e=>{if(e.key==='Enter'){if(e.target.id==='askin'){ACT.asksend()}else if(e.target.id==='cityq'){e.preventDefault();findCity()}}});
const offlineBar=()=>$('#offline').classList.toggle('hidden',navigator.onLine);
addEventListener('online',()=>{offlineBar();refreshWeather()});addEventListener('offline',offlineBar);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.onboarded&&(!W||Date.now()-W.at>30*60e3))refreshWeather()});
setInterval(()=>{if(!V.stack.length&&(V.tab==='circle'||V.tab==='home')&&S.onboarded&&!document.querySelector('#sheetwrap,#tool,input:focus')){const sc=$('#screen'),y=sc?sc.scrollTop:0;render();if(sc)sc.scrollTop=y}},60000);

/* ---------------- icons, accessibility, keyboard ---------------- */
/* Emoji look different on every phone, so after each render they are swapped for one consistent SVG icon set. Anything without a mapping stays as text. */
const EMO_KEYS=Object.keys(EMOJI_ICON).sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
const EMO_SPLIT=new RegExp('('+EMO_KEYS.join('|')+')\\uFE0F?','gu'), EMO_TEST=new RegExp('(?:'+EMO_KEYS.join('|')+')','u');
const SVG_OPEN='<svg class="i" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">';
function iconize(root){
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>/^(TEXTAREA|SCRIPT|STYLE|TITLE|OPTION)$/.test(n.parentNode.nodeName)||!EMO_TEST.test(n.nodeValue)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  const hits=[]; while(w.nextNode())hits.push(w.currentNode);
  hits.forEach(n=>{
    const parts=n.nodeValue.split(EMO_SPLIT), frag=document.createDocumentFragment();
    parts.forEach((t,i)=>{
      if(i%2===0){if(t)frag.appendChild(document.createTextNode(t))}
      else{const k=EMOJI_ICON[t]; if(!k||!ICONS[k]){frag.appendChild(document.createTextNode(t));return}
        const tpl=document.createElement('template'); tpl.innerHTML=SVG_OPEN+ICONS[k]+'</svg>'; frag.appendChild(tpl.content.firstChild)}
    });
    n.parentNode.replaceChild(frag,n);
  });
}
/* Things that are tappable but are not buttons get a role, keyboard focus and a name, so VoiceOver and keyboards can use them. */
function a11y(){
  document.querySelectorAll('[data-act]').forEach(el=>{
    if(/^(BUTTON|A|INPUT|SELECT|TEXTAREA)$/.test(el.tagName))return;
    if(!el.hasAttribute('role'))el.setAttribute('role',el.classList.contains('toggle')?'switch':'button');
    if(!el.hasAttribute('tabindex'))el.setAttribute('tabindex','0');
  });
  document.querySelectorAll('.toggle').forEach(t=>t.setAttribute('aria-checked',t.classList.contains('on')?'true':'false'));
  document.querySelectorAll('.chip[data-act=chip],.chip[data-act=flag]').forEach(c=>c.setAttribute('aria-pressed',c.classList.contains('on')?'true':'false'));
  document.querySelectorAll('[data-act=back]:not([aria-label])').forEach(b=>b.setAttribute('aria-label','Back'));
  document.querySelectorAll('#tabbar button').forEach(b=>{b.removeAttribute('aria-current');if(b.classList.contains('on'))b.setAttribute('aria-current','page');const d=b.querySelector('.dot');if(d)b.setAttribute('aria-label',b.textContent.replace(d.textContent,'').trim()+', '+d.textContent+' overdue')});
  const ch=$('#chat'); if(ch&&!ch.hasAttribute('role'))ch.setAttribute('role','log');
}
let moBusy=false;
const mo=new MutationObserver(()=>{ if(moBusy)return; moBusy=true; mo.disconnect(); try{iconize($('#app'));a11y()}finally{moBusy=false;mo.observe($('#app'),{childList:true,subtree:true,characterData:true})} });
mo.observe($('#app'),{childList:true,subtree:true,characterData:true});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){if($('#tool')){Tools.close();return}if(Guided.isOpen()){Guided.close();return}if($('#sheetwrap')){setLayer('');return}}
  if((e.key==='Enter'||e.key===' ')&&e.target&&e.target.matches&&e.target.matches('[role=button][data-act],[role=switch][data-act]')){e.preventDefault();e.target.click()}
});

/* ---------------- boot ---------------- */
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
applyText(); offlineBar(); render(); iconize($('#app')); a11y(); if(S.onboarded)refreshWeather();

/* iOS: when the keyboard opens, shrink the app to the visible area so the chat bar is never hidden behind it */
if(window.visualViewport){const vv=window.visualViewport,fit=()=>{const a=$('#app');if(!a)return;if(innerWidth<520){a.style.height=vv.height+'px';window.scrollTo(0,0)}else a.style.height='';const sc=$('#screen');if(sc&&document.activeElement&&document.activeElement.id==='askin')sc.scrollTop=sc.scrollHeight};vv.addEventListener('resize',fit);vv.addEventListener('scroll',fit)}
