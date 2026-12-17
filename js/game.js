/* Training mode: two short scenarios. Content is fixed (no AI), based on the guides. */
const Game=(()=>{
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  /* ---------- Scenario A: Blackout night (map game) ---------- */
  const HOUSES=[
    {k:'maria',name:'Mrs. Rivera',ico:'👵',desc:'82, lives alone',limit:5},
    {k:'tom',name:'Mr. Okafor',ico:'👴',desc:'78, using a charcoal brazier',limit:3},
    {k:'jo',name:'Jo & baby',ico:'👩‍🍼',desc:'30, with a 5-month-old',limit:5},
    {k:'sam',name:'Sam',ico:'🧑',desc:'17, home alone, fine',limit:99,fine:true}
  ];
  let G=null, host=null, onDone=null;

  function startBlackout(el,done){
    host=el; onDone=done;
    G={hour:1,acted:false,sel:null,over:false,sub:null,learn:[],log:'Power is out and it is freezing. You have 6 hours until sunrise and 1 action per hour. Tap a house.',st:{}};
    HOUSES.forEach(h=>G.st[h.k]={temp:18,ok:!!h.fine,bad:false,risk:0,known:false});
    renderA();
  }
  const col=s=>s.ok?'#1d6b4a':s.bad?'#7a1520':s.temp>=14?'#5b4a14':s.temp>=11?'#7a4414':s.temp>=8?'#1d4f8a':'#142e5a';
  function renderA(){
    const tl=[1,2,3,4,5,6].map(i=>`<i class="${i<G.hour?'past':i===G.hour?'on':''}"></i>`).join('');
    host.innerHTML=`
      <div class="topbar"><div><h1>Blackout night</h1><div class="sub">Hour ${Math.min(G.hour,6)} of 6 · ${G.acted?'action used':'1 action left'}</div></div><div class="iconbtn" data-x="exit">✕</div></div>
      <div class="timeline">${tl}</div>
      <div class="map">${HOUSES.map(h=>{const s=G.st[h.k];return `<div class="house ${G.sel===h.k?'sel':''}" data-k="${h.k}" style="background:${col(s)}"><div class="ico">${s.bad?'🚨':h.ico}</div><div class="nm">${esc(h.name)}</div><div class="small" style="opacity:.8">${esc(h.desc)}</div><div class="tm">${s.ok?'✅ Safe':Math.round(s.temp)+'°C'}</div><div class="hbar"><i style="width:${s.ok?100:Math.max(4,(s.temp-4)/14*100)}%"></i></div></div>`}).join('')}</div>
      <div class="log" id="glog">${G.log}</div>
      <div id="gact" style="margin-top:12px"></div>`;
    host.querySelector('[data-x=exit]').onclick=()=>onDone&&onDone();
    host.querySelectorAll('.house').forEach(e=>e.onclick=()=>{if(G.over||G.sub)return;G.sel=e.dataset.k;renderA();});
    const act=host.querySelector('#gact');
    if(G.over)return;
    if(G.sub){act.innerHTML=G.sub.html;G.sub.bind(act);return;}
    if(G.sel&&!G.acted){
      const h=HOUSES.find(x=>x.k===G.sel);
      act.innerHTML=`<div class="card"><b>${esc(h.name)}</b>: what do you do?<div style="display:grid;gap:8px;margin-top:10px"><button class="btn ghost" data-a="call">📞 Phone them</button><button class="btn ghost" data-a="visit">🚪 Go and knock on the door</button><button class="btn red" data-a="911">🚑 Call emergency services</button></div></div>`;
      act.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>doA(G.sel,b.dataset.a));
    } else if(G.acted){ act.innerHTML='<button class="btn amber" id="nxt">⏭ Next hour</button>'; act.querySelector('#nxt').onclick=nextA; }
    else act.innerHTML='<button class="btn ghost" id="wait">Wait an hour</button>', act.querySelector('#wait').onclick=nextA;
  }
  function done(k,lesson,msg){G.st[k].ok=true;G.learn.push(lesson);G.acted=true;G.sub=null;G.log=msg;renderA();}
  function doA(k,a){
    const s=G.st[k],h=HOUSES.find(x=>x.k===k);
    if(s.ok){G.log=esc(h.name)+' is already fine. Pick someone else.';G.sel=null;renderA();return;}
    if(k==='maria'){
      if(a==='call')return done(k,'Mrs. Rivera: a phone call was enough. Older adults stay safer in one small room, in layers, with warm drinks.','📞 She answers. She is cold but fine. You help her move to one small room with blankets and a hot drink. ✅');
      if(a==='visit')return done(k,'Mrs. Rivera: visiting worked, but it used your only action this hour. A call would have been faster.','🚪 You visit. She is fine and glad to see you. But you could have helped someone else this hour. ✅');
      return done(k,'Mrs. Rivera: she only needed warmth. Save emergency calls for danger signs, like confusion, drowsiness or trouble breathing.','🚑 Responders arrive. She had no emergency, so you used a resource someone else may need. ✅');
    }
    if(k==='jo'){
      if(a==='call')return done(k,'Jo and baby: with a baby, add one more layer than an adult, use a sleep sack, check the back of the neck for warmth, and never sleep with the baby on a sofa or in a pile of blankets.','📞 Jo answers. You talk her through layers and a sleep sack, and remind her never to fall asleep holding the baby on a sofa. ✅');
      if(a==='visit')return done(k,'Jo and baby: visiting helped, but a call was enough.','🚪 You bring a flask of warm water and a blanket. All fine. ✅');
      return done(k,'Jo and baby: the baby was only cold. Call emergency services if a baby is floppy, very sleepy or feeding poorly.','🚑 You called emergency services without danger signs. All fine, but it was more than needed. ✅');
    }
    // Tom: carbon monoxide
    if(a==='call'){s.known=true;G.acted=true;G.log='📞 It rings. And rings. No answer. An older adult who uses a charcoal brazier and does not answer should worry you.';renderA();return;}
    if(a==='911')return done(k,'Mr. Okafor: no answer plus a brazier means suspected carbon monoxide. Calling emergency services with the address was the safest move.','🚑 You tell the dispatcher he uses a charcoal brazier and does not answer. Responders ventilate and treat him. You saved him. ✅');
    G.sub={html:`<div class="card danger"><b>You are at his door.</b> You hear a weak cough. You smell smoke. The door is ajar. What do you do?<div style="display:grid;gap:8px;margin-top:10px"><button class="btn ghost" data-s="in">Rush in and open the windows</button><button class="btn red" data-s="out">Step back outside and call emergency services</button></div></div>`,bind(el){
      el.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{
        if(b.dataset.s==='out')return done(k,'Mr. Okafor: if you suspect carbon monoxide, do not go in. Stay in fresh air, call emergency services and let responders go in. CO can knock you out in minutes.','🚑 You call from outside. Responders ventilate and treat him. You stayed safe. ✅');
        s.bad=true;G.learn.push('Mr. Okafor: rushing into a possible CO space put you in danger too. Get fresh air and call emergency services first.');G.acted=true;G.sub=null;G.log='😵 You feel dizzy within seconds and stumble out. You lost time and are now at risk yourself. You still have to call emergency services. This action was wasted.';renderA();
      });}};renderA();
  }
  function nextA(){
    HOUSES.forEach(h=>{const s=G.st[h.k];if(s.ok||h.fine)return;s.temp-=2.3;s.risk++;if(s.risk>=h.limit&&!s.bad){s.bad=true;G.learn.push(h.name+': help came too late. People who are frail, or caring for someone frail, need regular check-ins before the cold peaks.');}});
    G.hour++;G.acted=false;G.sel=null;
    if(G.hour>6||HOUSES.every(h=>G.st[h.k].ok||G.st[h.k].bad))return endA();
    const bads=HOUSES.filter(h=>G.st[h.k].bad&&!G.st[h.k].ok).map(h=>h.name);
    G.log=bads.length?'🚨 '+bads.join(', ')+' is in serious danger.':'⏱ An hour passes. The cold keeps creeping in…';
    renderA();
  }
  function endA(){
    G.over=true;renderA();
    const n=HOUSES.filter(h=>!h.fine&&G.st[h.k].ok).length;
    host.querySelector('#gact').innerHTML=`<div class="card ${n===3?'ok':'warn'}"><h3>Sunrise. You helped ${n} of 3 neighbors.</h3><ol class="steps">${G.learn.map(l=>'<li>'+esc(l)+'</li>').join('')}</ol></div><div class="btnrow"><button class="btn ghost" id="again">Play again</button><button class="btn" id="done">Done</button></div>`;
    host.querySelector('#again').onclick=()=>startBlackout(host,onDone);
    host.querySelector('#done').onclick=()=>onDone&&onDone(n);
  }

  /* ---------- Scenario B: Stuck in the snow (decision tree) ---------- */
  const TREE={
    start:{t:'Your car slides off the road in a snowstorm. You are unhurt, but stuck. The road is empty. Your phone has 62% battery and one bar of signal. What do you do first?',o:[
      ['Call emergency services and share your exact location','call',2],['Start walking to find help','walk',0],['Dig the car out right away','dig',0]]},
    call:{t:'The dispatcher says a plow will take about 3 hours. It is getting colder. What now?',o:[
      ['Stay in the car, turn on hazard lights and tie something bright to the antenna','stay',2],['Leave the car and wait outside, it is easier to be seen','out',0]],lesson:'Calling first gets help moving. Share your exact location.'},
    walk:{t:'You walk for 20 minutes in the whiteout. Your hands are numb and you cannot see the road. You realize you are lost.',end:true,pts:0,lesson:'Do not leave the car unless help is clearly visible and close. A car is shelter and easier to find. Walking in a storm risks hypothermia and getting lost.'},
    dig:{t:'You exhaust yourself shoveling in wet clothes. You are sweating, then shivering. The snow keeps falling and fills the hole again.',end:true,pts:0,lesson:'Overexertion makes you sweat, and wet clothes make you colder. Staying put and calling for help is safer than digging.'},
    out:{t:'Wind and snow chill you quickly. After an hour, you are shivering and confused.',end:true,pts:0,lesson:'Stay inside the car, out of the wind. It is your shelter.'},
    stay:{t:'It is 1 AM and freezing. You want heat. What do you do?',o:[
      ['Run the engine about 10 minutes per hour, after clearing the tailpipe, with a window cracked','engine',2],['Run the engine all night with all windows closed','closed',0],['Turn the engine off and sleep without moving','nomove',1]],lesson:'Staying visible helps rescuers find you.'},
    engine:{t:'You clear the exhaust pipe, crack a window and run the engine in short bursts. You keep moving your arms and legs and snack. At 3 AM headlights appear: the plow. You were warm, visible and safe.',end:true,pts:2,lesson:'Clear the tailpipe before running the engine, crack a window, run it only in short bursts, and keep moving. This protects you from carbon monoxide and cold.'},
    closed:{t:'Snow blocks the tailpipe and exhaust fumes seep into the car. You feel drowsy and get a headache. Carbon monoxide is building up.',end:true,pts:0,lesson:'A blocked tailpipe can fill the car with carbon monoxide within minutes. Always clear it and crack a window.'},
    nomove:{t:'You survive the night but get dangerously cold. When the plow arrives you are shivering badly. Next time use the heater in short bursts.',end:true,pts:1,lesson:'Do not go without heat for hours. Run the engine in short, safe bursts and keep moving to stay warm.'}
  };
  let T=null;
  function startStuck(el,done){
    host=el;onDone=done;T={node:'start',pts:0,lessons:[]};renderB();
  }
  function renderB(){
    const n=TREE[T.node];
    host.innerHTML=`<div class="topbar"><div><h1>Stuck in the snow</h1><div class="sub">Scenario 2</div></div><div class="iconbtn" data-x="exit">✕</div></div>
      <div class="card"><p style="font-size:1.05rem">${esc(n.t)}</p></div>
      <div id="bopts"></div>`;
    host.querySelector('[data-x=exit]').onclick=()=>onDone&&onDone();
    const box=host.querySelector('#bopts');
    if(n.end){
      T.pts+=n.pts||0; if(n.lesson)T.lessons.push(n.lesson);
      const good=(n.pts||0)>=2;
      box.innerHTML=`<div class="card ${good?'ok':'warn'}"><h3>${good?'You made it safely.':'That went wrong.'}</h3><ol class="steps">${T.lessons.map(l=>'<li>'+esc(l)+'</li>').join('')}</ol></div><div class="btnrow"><button class="btn ghost" id="again">Try again</button><button class="btn" id="done">Done</button></div>`;
      box.querySelector('#again').onclick=()=>startStuck(host,onDone);box.querySelector('#done').onclick=()=>onDone&&onDone(good?1:0);
      return;
    }
    box.innerHTML=n.o.map((o,i)=>`<button class="btn ghost" style="margin-bottom:10px;text-align:left;justify-content:flex-start;min-height:60px" data-i="${i}">${esc(o[0])}</button>`).join('');
    box.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const o=n.o[+b.dataset.i];T.pts+=o[2];if(n.lesson&&o[2]>0)T.lessons.push(n.lesson);T.node=o[1];renderB();});
  }
  return {startBlackout,startStuck};
})();
