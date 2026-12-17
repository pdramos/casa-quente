/* Guided mode: one step at a time, in big type, for people under stress. Timers for steps that mention minutes, read-aloud, swipe, and the call button always in reach. Works offline. */
const Guided=(()=>{
  let G=null, tick=null, ctx=null;
  const MIN=/(\d{1,2})(?:\s*[–-]\s*(\d{1,2}))?\s*(?:min|minutes)\b/i;
  const root=()=>document.getElementById('guided');
  function build(g){
    const st=g.do.map(t=>{const m=MIN.exec(t);let secs=m?(+(m[2]||m[1]))*60:0;if(secs>3600)secs=0;return {kind:'do',t,secs}});
    if(g.dont&&g.dont.length)st.push({kind:'dont',t:'Do not do these things',list:g.dont,secs:0});
    st.push({kind:'end',t:g.call?'Call '+emNum()+' if:':'You have done the steps.',extra:g.call||'Check again soon. If things get worse, call '+emNum()+'.',secs:0});
    return st;
  }
  function speak(t){try{if(!G||!G.voice||!('speechSynthesis' in window))return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.rate=.95;speechSynthesis.speak(u)}catch(e){}}
  function beep(){try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();ctx.resume&&ctx.resume();[0,.35,.7].forEach(d=>{const o=ctx.createOscillator(),gn=ctx.createGain();o.frequency.value=880;gn.gain.value=.25;o.connect(gn);gn.connect(ctx.destination);o.start(ctx.currentTime+d);o.stop(ctx.currentTime+d+.2)})}catch(e){}try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}}
  const mmss=s=>{s=Math.max(0,Math.ceil(s));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
  function stopTick(){if(tick){clearInterval(tick);tick=null}}
  function ring(left,total){const C=2*Math.PI*54;const off=C*(1-(total?left/total:0));return `<svg class="gring" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54" fill="none" stroke="var(--s3)" stroke-width="8"/><circle id="gring" cx="60" cy="60" r="54" fill="none" stroke="var(--brand)" stroke-width="8" stroke-linecap="round" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 60 60)"/></svg>`}
  function paint(dir){
    const el=root(); if(!el||!G)return; const s=G.steps[G.i], n=G.steps.length, last=G.i===n-1;
    const prog=G.steps.map((_,k)=>`<i class="${k<G.i?'past':k===G.i?'on':''}"></i>`).join('');
    let body='';
    if(s.kind==='do')body=`<div class="gtext">${esc(s.t)}</div>`;
    if(s.kind==='dont')body=`<div class="glabel dont">${esc(s.t)}</div><ol class="steps dont gl">${s.list.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`;
    if(s.kind==='end')body=`<div class="glabel">${esc(s.t)}</div><div class="gtext sm">${esc(s.extra)}</div>`;
    let timer='';
    if(s.secs){const run=G.end&&G.endStep===G.i, left=run?(G.end-Date.now())/1000:(G.doneStep===G.i?0:s.secs);
      timer=`<div class="gtimer">${ring(left,s.secs)}<div class="gtime" id="gtime">${G.doneStep===G.i?'Time is up':mmss(left)}</div></div><button class="btn ${run?'ghost':'amber'}" data-g="timer">${G.doneStep===G.i?'Start again':run?'Stop timer':'Start '+mmss(s.secs)+' timer'}</button>`}
    el.innerHTML=`<div class="ghead"><div class="gprog" aria-hidden="true">${prog}</div><button class="gx" data-g="close" aria-label="Close step-by-step mode">✕</button></div>
      <div class="gmeta">Step ${G.i+1} of ${n} · ${esc(G.title)}</div>
      <div class="gbody" id="gbody" aria-live="polite">${body}${timer}</div>
      <div class="gtools"><button class="btn sm ghost" data-g="voice" aria-pressed="${G.voice?'true':'false'}">${G.voice?'🔊 Reading aloud':'🔇 Read aloud'}</button></div>
      <div class="gnav"><button class="btn ghost" data-g="prev" ${G.i?'':'disabled'}>Back</button><button class="btn ${last?'green':''}" data-g="${last?'close':'next'}">${last?'Done':'Next step'}</button></div>
      <a class="gcall" href="tel:${esc(emNum())}">📞 Call ${esc(emNum())}</a>`;
    const b=document.getElementById('gbody'); if(dir&&b&&b.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches)b.animate([{transform:`translateX(${dir*30}px)`,opacity:0},{transform:'none',opacity:1}],{duration:220,easing:'ease-out'});
    speak(s.kind==='do'?s.t:s.kind==='dont'?'Do not. '+s.list.join('. '):s.t+' '+s.extra);
  }
  function startTimer(){
    const s=G.steps[G.i]; stopTick(); G.end=Date.now()+s.secs*1000; G.endStep=G.i; G.doneStep=-1; paint(0);
    tick=setInterval(()=>{
      if(!G||G.endStep!==G.i){stopTick();return}
      const left=(G.end-Date.now())/1000; const t=document.getElementById('gtime'),r=document.getElementById('gring');
      if(left<=0){stopTick();G.end=0;G.doneStep=G.i;beep();speak('Time is up. Check again.');paint(0);return}
      if(t)t.textContent=mmss(left); if(r){const C=2*Math.PI*54;r.setAttribute('stroke-dashoffset',(C*(1-left/s.secs)).toFixed(1))}
    },250);
  }
  function go(d){if(!G)return;const j=G.i+d;if(j<0||j>=G.steps.length)return;stopTick();G.end=0;G.i=j;paint(d)}
  function close(){stopTick();const el=root();if(el)el.remove();try{speechSynthesis&&speechSynthesis.cancel()}catch(e){}if(typeof Tools!=='undefined')Tools.unlock();G=null}
  function open(id){
    const g=GUIDES.find(x=>x.id===id); if(!g)return; close();
    G={g,title:g.title,steps:build(g),i:0,voice:false,end:0,endStep:-1,doneStep:-1};
    const el=document.createElement('div'); el.id='guided'; el.className='full guided'; el.setAttribute('role','dialog'); el.setAttribute('aria-modal','true'); el.setAttribute('aria-label','Step by step: '+g.title);
    document.getElementById('layer').appendChild(el);
    el.addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(!b||b.disabled)return;const a=b.dataset.g;
      if(a==='close')close(); else if(a==='next')go(1); else if(a==='prev')go(-1);
      else if(a==='voice'){G.voice=!G.voice;if(!G.voice)try{speechSynthesis.cancel()}catch(e){} paint(0);if(G.voice)speak(G.steps[G.i].t||'')}
      else if(a==='timer'){if(G.end&&G.endStep===G.i){stopTick();G.end=0;G.endStep=-1;paint(0)}else startTimer()}});
    let x0=null; el.addEventListener('pointerdown',e=>{x0=e.clientX}); el.addEventListener('pointerup',e=>{if(x0==null)return;const dx=e.clientX-x0;x0=null;if(Math.abs(dx)>70&&!e.target.closest('button,a')){go(dx<0?1:-1)}});
    if(typeof Tools!=='undefined')Tools.lock(); paint(0);
    const f=el.querySelector('[data-g=next]'); f&&f.focus({preventScroll:true});
  }
  return {open,close,isOpen:()=>!!root(),_build:build};
})();
