/* Emergency tools: screen light, SOS flash (Morse), siren, CPR beat, wake lock. Web-only: no camera torch on iOS Safari. */
const Tools=(()=>{
  let wake=null, ctx=null, osc=null, gain=null, lfo=null, timer=null, cleanup=null;
  const layer=()=>document.getElementById('layer');
  async function lock(){try{if('wakeLock' in navigator)wake=await navigator.wakeLock.request('screen')}catch(e){}}
  function unlock(){try{wake&&wake.release()}catch(e){}wake=null}
  function overlay(bg,html){
    close();
    const d=document.createElement('div');
    d.className='full'; d.id='tool'; d.style.background=bg; d.innerHTML=html; layer().appendChild(d);
    lock(); return d;
  }
  function close(){
    if(timer){clearTimeout(timer);timer=null}
    if(cleanup){cleanup();cleanup=null}
    const t=document.getElementById('tool'); if(t)t.remove();
    unlock();
  }
  function closeBtn(dark){return `<button id="toolx" class="btn sm" style="position:absolute;top:calc(16px + env(safe-area-inset-top,0px));right:16px;width:auto;${dark?'background:#fff;color:#000':'background:#000a;color:#fff'}">✕ Close</button>`}

  /* constant light: use the screen as a lantern */
  function light(){
    const d=overlay('#fff',closeBtn(true)+'<div style="color:#999;font-size:.9rem;position:absolute;bottom:calc(24px + env(safe-area-inset-bottom,0px))">Screen light. Turn phone brightness to maximum.</div>');
    d.querySelector('#toolx').onclick=close;
  }

  /* Morse S.O.S. flashing */
  function sos(){
    const d=overlay('#000',closeBtn(false)+'<div id="sosmsg" style="color:#555;font-size:1rem;position:absolute;bottom:calc(24px + env(safe-area-inset-bottom,0px));padding:0 20px">Flashing S.O.S. (··· −−− ···). Hold the screen toward rescuers. Warning: flashing lights.</div>');
    d.querySelector('#toolx').onclick=close;
    const U=300, pattern=[1,1,1,0,3,1,3,1,3,0,3,1,1,1,1,0]; // 1=on unit(s) coded below
    // build sequence of [on, ms]
    const seq=[]; const dot=1,dash=3;
    const letters=[[dot,dot,dot],[dash,dash,dash],[dot,dot,dot]];
    letters.forEach((l,li)=>{l.forEach((u,i)=>{seq.push([true,u*U]); if(i<l.length-1)seq.push([false,U]);}); seq.push([false,(li<2?3:7)*U]);});
    let i=0;
    (function step(){ if(!document.getElementById('tool'))return; const [on,ms]=seq[i%seq.length]; d.style.background=on?'#fff':'#000'; i++; timer=setTimeout(step,ms); })();
  }

  /* siren */
  function siren(){
    const d=overlay('radial-gradient(circle,#7a0f0f,#2a0505)',closeBtn(false)+`<div style="font-size:5rem" class="pulse">🚨</div><h2 style="margin:10px 0">Siren on</h2><p style="color:#ffb3b3;max-width:300px">Turn media volume up. On iPhone the silent switch can mute sound. Use it to attract attention if you are lost or trapped.</p><button id="sirstop" class="btn red" style="max-width:260px;margin-top:16px">Stop siren</button>`);
    d.querySelector('#toolx').onclick=close; d.querySelector('#sirstop').onclick=close;
    try{
      ctx=new (window.AudioContext||window.webkitAudioContext)(); ctx.resume&&ctx.resume();
      osc=ctx.createOscillator(); gain=ctx.createGain(); lfo=ctx.createOscillator(); const lg=ctx.createGain();
      osc.type='sawtooth'; osc.frequency.value=900; lfo.type='triangle'; lfo.frequency.value=0.9; lg.gain.value=380;
      lfo.connect(lg); lg.connect(osc.frequency); osc.connect(gain); gain.gain.value=0.35; gain.connect(ctx.destination);
      osc.start(); lfo.start();
      cleanup=()=>{try{osc.stop();lfo.stop();ctx.close()}catch(e){}osc=lfo=ctx=null};
    }catch(e){ d.querySelector('p').textContent='Sound is not available on this device.'; }
  }
  /* CPR beat: 110 pushes a minute (guidance says 100 to 120). Sound, a pulsing circle and a 2-minute swap reminder. */
  function cpr(){
    const em=(typeof emNum==='function')?emNum():'112', BPM=110, GAP=60000/BPM;
    const d=overlay('#140d0d',closeBtn(false)+`<div class="cpr">
      <div class="eyebrow neg">Adult · hands-only CPR</div>
      <h2 class="cprh">Not responding and not breathing normally?</h2>
      <a class="gcall" href="tel:${em}">Call ${em} first. Use speaker.</a>
      <div class="cprbeat" id="cprbeat" aria-hidden="true"><b>PUSH</b><span id="cprtime">0:00</span></div>
      <p class="cprswap hidden" id="cprswap" role="status">2 minutes. Swap with someone else if you can.</p>
      <ol class="cprsteps"><li>Heel of one hand on the centre of the chest, other hand on top.</li><li>Push hard and fast, in time with the beat. Let the chest come back up each time.</li><li>Do not stop until help takes over or they breathe normally.</li></ol>
      <button id="cprmute" class="btn ghost" aria-pressed="false">Sound on. Tap to mute.</button>
      <p class="cprnote">${BPM} pushes a minute. General guidance: do what the emergency operator tells you.</p></div>`);
    d.style.justifyContent='flex-start'; d.style.overflow='auto';
    d.querySelector('#toolx').onclick=close;
    const beat=d.querySelector('#cprbeat'), tm=d.querySelector('#cprtime'), swap=d.querySelector('#cprswap'), mute=d.querySelector('#cprmute');
    let on=true, n=0, t0=Date.now(), iv=null;
    try{ctx=new (window.AudioContext||window.webkitAudioContext)(); ctx.resume&&ctx.resume()}catch(e){ctx=null; on=false; mute.textContent='Sound is not available on this device.'; mute.disabled=true}
    mute.onclick=()=>{on=!on; mute.textContent=on?'Sound on. Tap to mute.':'Sound off. Tap to turn on.'; mute.setAttribute('aria-pressed',String(!on)); if(on&&ctx&&ctx.resume)ctx.resume()};
    function tick(){
      n++; beat.classList.remove('hit'); void beat.offsetWidth; beat.classList.add('hit');
      if(on&&ctx){try{const o=ctx.createOscillator(), g=ctx.createGain(); o.type='square'; o.frequency.value=880; g.gain.setValueAtTime(.0001,ctx.currentTime); g.gain.exponentialRampToValueAtTime(.4,ctx.currentTime+.005); g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.09); o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime+.1)}catch(e){}}
      const sec=Math.floor((Date.now()-t0)/1000); tm.textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');
      const inSwap=sec>=120&&sec%120<10; swap.classList.toggle('hidden',!inSwap);
    }
    tick(); iv=setInterval(tick,GAP);
    cleanup=()=>{clearInterval(iv); try{ctx&&ctx.close()}catch(e){} ctx=null};
  }
  return {light,sos,siren,cpr,close,lock,unlock};
})();
