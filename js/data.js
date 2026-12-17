/* Casa Quente — static data: countries, guides, plan rules, assistant knowledge.
   Advice is general, simplified first-aid/safety guidance. It is NOT medical advice. */

const COUNTRIES = [
  // code, name, main emergency number, note, uses Fahrenheit
  ['US','United States','911','',1],['CA','Canada','911','',0],['MX','Mexico','911','',0],
  ['GB','United Kingdom','999','112 also works',0],['IE','Ireland','112','999 also works',0],
  ['DE','Germany','112','',0],['FR','France','112','SAMU 15, police 17',0],['ES','Spain','112','',0],['PT','Portugal','112','',0],
  ['IT','Italy','112','',0],['NL','Netherlands','112','',0],['BE','Belgium','112','',0],['LU','Luxembourg','112','',0],
  ['AT','Austria','112','ambulance 144',0],['CH','Switzerland','144','ambulance; 112 also works',0],
  ['SE','Sweden','112','',0],['NO','Norway','113','ambulance; 112 police',0],['DK','Denmark','112','',0],['FI','Finland','112','',0],['IS','Iceland','112','',0],
  ['PL','Poland','112','',0],['CZ','Czechia','112','',0],['SK','Slovakia','112','',0],['HU','Hungary','112','',0],['RO','Romania','112','',0],
  ['BG','Bulgaria','112','',0],['GR','Greece','112','',0],['HR','Croatia','112','',0],['RS','Serbia','112','',0],['EE','Estonia','112','',0],['LV','Latvia','112','',0],['LT','Lithuania','112','',0],
  ['UA','Ukraine','112','',0],['RU','Russia','112','',0],['TR','Türkiye','112','',0],['KZ','Kazakhstan','112','',0],
  ['JP','Japan','119','fire / ambulance; police 110',0],['KR','South Korea','119','fire / ambulance; police 112',0],['CN','China','120','ambulance; fire 119, police 110',0],
  ['IN','India','112','',0],['AU','Australia','000','112 from mobile',0],['NZ','New Zealand','111','',0],
  ['CL','Chile','131','ambulance; 133 police',0],['AR','Argentina','107','ambulance; 911 police',0],['BR','Brazil','192','ambulance (SAMU); 193 fire',0],
  ['ZA','South Africa','10177','ambulance; 112 from mobile',0],['OTHER','Other country','112','112 works on most mobile phones worldwide',0]
].map(a=>({code:a[0],name:a[1],em:a[2],note:a[3],f:!!a[4]}));

const GUIDES = [
 {id:'hypothermia',icon:'🥶',title:'Hypothermia',tag:'Cold exposure',color:'ice',
  summary:'Body temperature dropping too low. Can become life-threatening.',
  signs:['Shivering, cold pale skin','Slurred speech, confusion, clumsiness','Drowsiness or very low energy','DANGER: shivering stops, can\'t stay awake, weak breathing'],
  call:'Call emergency services if the person is confused, very drowsy, stops shivering or is unresponsive.',
  do:['Move them to a warm, dry place. Handle gently.','Remove wet clothing and wrap in dry blankets, covering head and neck.','Warm the chest, neck and groin first, not the arms and legs.','Use warm (not hot) dry compresses. Insulate them from the cold ground.','If fully awake and able to swallow: warm, sweet, non-alcoholic drinks.','Stay with them and keep monitoring.'],
  dont:['Do not use a hot bath or hot shower.','Do not rub or massage their arms and legs.','Do not give alcohol.','Do not apply heating pads directly to the skin.','Do not leave them alone.'],
  extra:'If they stop breathing, follow the dispatcher\'s CPR instructions.',
  kw:'cold shivering shiver freezing hypothermia frozen numb confused drowsy sleepy slurred body temperature too cold'},
 {id:'frostbite',icon:'🧊',title:'Frostbite',tag:'Cold injury',color:'ice',
  summary:'Skin and tissue freezing, usually fingers, toes, nose and ears.',
  signs:['Numbness, tingling or stinging','Skin white, grey-yellow or waxy','Skin feels hard or stiff','Later: blisters, black skin'],
  call:'Seek medical care for any frostbite. Call emergency services if skin is hard, black or the person also has hypothermia.',
  do:['Get inside. Remove wet clothing, rings and tight items.','Warm gently in warm (not hot) water, about 37–39 °C (98–104 °F), for 20–30 minutes, or use body heat such as armpits.','Cover loosely with dry sterile gauze. Place gauze between fingers and toes.','Raise the area and get medical help.'],
  dont:['Do not rub the area or use snow.','Do not use direct heat (heater, heating pad, fire).','Do not thaw if it could freeze again.','Do not pop blisters.','Do not walk on frostbitten feet if you can avoid it.'],
  kw:'frostbite frostnip fingers toes nose ears numb white waxy hard skin blister'},
 {id:'co',icon:'☠️',title:'Carbon monoxide (CO)',tag:'Silent killer',color:'red',
  summary:'Invisible, odorless gas from heaters, generators, stoves and cars. It causes many winter-storm deaths.',
  signs:['Headache, dizziness, nausea','Weakness, confusion, chest pain','Feeling better when you leave the house','Several people or pets sick at once, or a CO alarm sounding'],
  call:'ALWAYS call emergency services. Do it from outside.',
  do:['Get everyone, including pets, outside into fresh air right now.','Call emergency services from outside. Do not go back in.','Count heads. Make sure everybody is out.','Tell responders what was running (heater, generator, car).','Get checked by a doctor even if you feel better.'],
  dont:['Never use a generator, grill, camp stove or charcoal inside a home, garage or near windows.','Never heat a home with an oven or stove.','Never run a car in an attached garage, even with the door open.','Do not ignore a CO alarm, even if you feel fine.'],
  extra:'Prevent it: install CO alarms near bedrooms and test them, keep generators at least 6 m (20 ft) from the house, clear snow from vents, chimneys and exhaust pipes, and service heaters every year.',
  kw:'carbon monoxide co gas heater generator charcoal grill barbecue brazier stove fumes dizzy headache nausea alarm smell burning exhaust garage fireplace'},
 {id:'blackout',icon:'🔦',title:'Power outage in the cold',tag:'Blackout',color:'amber',
  summary:'How to stay warm, safe and connected when the lights go out.',
  signs:[],
  call:'Call emergency services if someone depends on powered medical equipment and has no backup, or shows signs of hypothermia.',
  do:['Dress in layers, add hat, socks and gloves. Get everyone into one small room and close the doors.','Block drafts with towels and blankets. Cover windows at night.','Use flashlights or battery lanterns, not candles.','Keep fridge and freezer doors closed: a fridge keeps food safe ~4 hours, a full freezer ~48 hours.','Save phone battery: low-power mode, lower brightness, charge power banks.','Eat regularly and drink fluids. Move around to stay warm.','Check on neighbors, especially older people and families with babies.','Leave a lamp switched on so you notice when power returns.'],
  dont:['Do not heat with oven, stove, grill or generator indoors (CO).','Do not leave candles or open flames unattended.','Do not use a power outage as a reason to stay if the home gets dangerously cold: go to a warm shelter.'],
  extra:'Powered medical devices (oxygen, ventilators): contact your utility and health provider in advance and have a backup plan.',
  kw:'power outage blackout no electricity lights out grid heating down candles generator fridge freezer batteries flashlight dark'},
 {id:'stuckcar',icon:'🚗',title:'Stuck in a car in snow',tag:'Travel',color:'amber',
  summary:'Your car is your shelter. Stay with it and make yourself easy to find.',
  signs:[],
  call:'Call emergency services and share your exact location. Send a GPS pin if you can.',
  do:['Stay in the car. It protects you from wind and is easier for rescuers to find.','Turn on hazard lights. Tie something bright to the antenna or a window.','Run the engine about 10 minutes each hour for heat, only after making sure the exhaust pipe is clear of snow, and crack a window.','Keep moving arms and legs. Huddle with others. Cover up with floor mats, maps or clothing.','Keep your phone warm and saved for calls.','Drink fluids and eat if you have food.'],
  dont:['Do not leave the car to walk unless help is clearly visible and close.','Do not run the engine with a blocked tailpipe (CO).','Do not fall asleep with the engine running.','Do not overexert yourself shoveling.'],
  extra:'Winter car kit: blankets, warm clothes, water, snacks, power bank, flashlight, shovel, ice scraper, sand or cat litter, first-aid kit, jumper cables.',
  kw:'car stuck stranded snow vehicle road trapped drive driving highway blizzard tailpipe exhaust'},
 {id:'driving',icon:'🛣️',title:'Driving on snow and ice',tag:'Travel',color:'amber',
  summary:'If you can avoid driving in a winter storm, do. If you can\'t, slow down and plan.',
  signs:[],call:'',
  do:['Clear all snow and ice from windows, lights, mirrors and roof.','Slow down. Leave 8–10 seconds behind the car in front.','Brake, accelerate and steer gently and early.','Brake before the turn, not in it.','If the car skids: ease off the pedals and steer gently where you want to go.','Keep the fuel tank at least half full. Tell someone your route and arrival time.'],
  dont:['Do not use cruise control on ice.','Do not slam the brakes in a skid.','Do not tailgate snowplows. Do not pass them.'],
  kw:'driving drive icy roads black ice skid slide brake winter tires snow chains'},
 {id:'ice',icon:'🧤',title:'Ice, falls and shoveling',tag:'Injury prevention',color:'ice',
  summary:'Falls and overexertion are the most common winter injuries.',
  signs:[],
  call:'Call emergency services for chest pain, shortness of breath, or a suspected head or back injury.',
  do:['Walk like a penguin: small shuffling steps with feet slightly out. Wear shoes with grip.','Keep hands out of pockets and carry less.','Shovel in short bursts. Push the snow instead of lifting. Warm up first and take breaks.','Stop immediately if you feel chest pain, dizziness or unusual shortness of breath.','Use salt, sand or cat litter on steps and paths.'],
  dont:['Do not shovel hard if you have heart problems or are out of shape: ask for help.','Do not climb on icy roofs or ladders.','Do not stand under heavy roof snow or icicles.'],
  kw:'ice icy slip fall slipping shovel shoveling heart attack back pain roof icicle sidewalk walking'},
 {id:'flood',icon:'🌊',title:'Thaw and flooding',tag:'After the snow',color:'ice',
  summary:'Fast warming plus rain melts snow quickly. Rivers, streets and basements can flood.',
  signs:['Rain falling on deep snow','Rivers rising, ice jams, water in the street','Water entering the basement'],
  call:'Call emergency services if you or others are trapped or in fast-moving water.',
  do:['Move to higher ground and follow local authority orders.','Move valuables, documents and medicines upstairs.','Turn off electricity at the main switch only if you can reach it safely and dry.','Clear storm drains and gutters near your home ahead of time.','Stay away from rivers, ice and swollen streams.'],
  dont:['Do not walk or drive through flood water: 15 cm (6 in) can knock you down and 30 cm (1 ft) can float a car.','Do not touch electrical equipment while wet or standing in water.','Do not return home until authorities say it is safe.'],
  kw:'flood flooding thaw melt melting river basement water rising rain on snow ice jam burst pipe pipes frozen'},
 {id:'vulnerable',icon:'👶',title:'Babies, older adults and pets',tag:'Extra care',color:'violet',
  summary:'Some people lose heat faster or don\'t feel the cold. Check on them more often.',
  signs:[],
  call:'Call emergency services if a baby is unusually sleepy, floppy, cold to touch or feeding poorly, or if an older adult is confused or shivering uncontrollably.',
  do:['Babies: dress in one more layer than an adult. Use a sleep sack, not loose blankets. Check the back of the neck: it should feel warm, not hot or cold.','Older adults: many feel the cold less. Keep rooms at about 18 °C (64 °F) or above, check in at least twice a day, and keep medication and warm drinks at hand.','Pets: bring them inside. Check paws for ice and salt. Keep water unfrozen.','Keep emergency contacts on a card by the phone.'],
  dont:['Do not put babies to sleep with hats, hot water bottles or loose bedding.','Do not assume an older person who says "I\'m fine" is fine: check in again.'],
  kw:'baby infant toddler child kid old elderly grandmother grandfather senior pet dog cat animal vulnerable'},
 {id:'heater',icon:'🔥',title:'Heater and fire safety',tag:'Prevention',color:'red',
  summary:'Heating equipment is a leading cause of winter home fires.',
  signs:[],call:'If there is a fire, get out, stay out and call emergency services.',
  do:['Keep anything flammable at least 1 m (3 ft) from heaters, fireplaces and stoves.','Plug electric heaters straight into the wall, not into extension cords.','Use a fireplace screen. Make sure ashes are cold before disposal in a metal container.','Test smoke alarms and CO alarms monthly.','Turn heaters off when you leave the room or go to sleep.'],
  dont:['Do not dry clothes on a heater.','Do not refuel a heater while it is hot or indoors.','Do not use outdoor heaters inside.'],
  kw:'heater fire smoke alarm fireplace space heater electric blanket burn candle chimney flames'}
];

const RED_FLAGS = /(can'?t breathe|cannot breathe|difficulty breathing|not breathing|trouble breathing|unconscious|unresponsive|won'?t wake|not waking|passed out|collapsed|seizure|chest pain|stopped shivering|blue lips|turning blue|severe bleeding|choking)/i;

/* simple assistant: scores guides by keyword overlap */
function askAssistant(text){
  const t=text.toLowerCase();
  if(RED_FLAGS.test(t)) return {flag:true};
  const words=t.replace(/[^a-z0-9' ]/g,' ').split(/\s+/).filter(w=>w.length>2);
  const stop=new Set(['the','and','what','how','can','should','are','for','with','this','that','have','has','was','you','not','but','from','they','when','will','about','our','out','get','got','does','doing','do','my','is','it','in','on','to','of','a','i']);
  let best=null,bestScore=0;
  // strong phrases that identify a situation, so they beat single shared words like "freezing"
  const PHRASES={
    blackout:/power (is |has |went |was )?(out|off|cut|down|gone)|power outage|blackout|no (electricity|power)|lights? (are |went )?out|without (power|electricity)/,
    co:/carbon monoxide|\bco alarm|brazier|generator|dizzy.*(heater|stove|fireplace)|(heater|stove|fireplace).*(dizzy|headache|nausea)/,
    stuckcar:/(stuck|trapped|stranded).*(car|vehicle|snow)|car.*(stuck|ditch|snow)/,
    frostbite:/frostbite|(fingers?|toes?|nose|ears?).*(white|numb|waxy|hard)/,
    hypothermia:/hypothermia|shivering|can'?t stop shiv/,
    flood:/flood|thaw|rain on snow|river/,
    vulnerable:/\b(baby|infant|newborn|toddler|grandm|grandf|elderly|older (person|adult))\b/
  };
  for(const g of GUIDES){
    const kw=(g.kw+' '+g.title.toLowerCase()).split(/\s+/);
    let s=PHRASES[g.id]&&PHRASES[g.id].test(t)?4:0; for(const w of words){ if(stop.has(w))continue; if(kw.includes(w))s+=2; else if(kw.some(k=>k.length>3&&(k.startsWith(w)||w.startsWith(k))&&Math.min(k.length,w.length)>3))s+=1; }
    if(s>bestScore){bestScore=s;best=g;}
  }
  return best&&bestScore>=2 ? {guide:best,score:bestScore} : {none:true};
}

/* Personalised plan. Each item: id, text, [why] */
function buildPlan(p){
  const n=Math.max(1,p.people||1), water=n*3*3; // 3 L / person / day for 3 days
  const S=[];
  const heat=p.heating||'electric';
  S.push({id:'power',title:'Light, power & contact',icon:'🔋',items:[
    ['flash','Flashlights or headlamps, plus spare batteries (avoid candles)'],
    ['bank','Power banks fully charged. Phone above 80% before a storm hits'],
    ['radio','Battery or hand-crank radio for official alerts'],
    ['card','Printed emergency card and contact list (phones die)'],
  ]});
  S.push({id:'warm',title:'Staying warm',icon:'🧣',items:[
    ['layers','Warm layers, hats, gloves and thick socks for everyone'],
    ['blank','Extra blankets or sleeping bags (one per person)'],
    ['room',`Pick ONE small room to stay in and tape up drafts`],
    ...(heat==='none'?[['nohc','No heating: know where your nearest warm shelter is']]:[]),
  ]});
  S.push({id:'supply',title:'Water & food (72 hours)',icon:'🥫',items:[
    ['water',`Water: about ${water} litres in total (3 L per person per day for 3 days)`],
    ['food','No-cook food: bread, crackers, canned food, nuts, fruit'],
    ['opener','Manual can opener'],
    ['thermos','Flask of hot drink, prepared before the cut'],
  ]});
  const heatItems={
    electric:[['e1','Electric heaters need power. Have a non-electric backup plan (layers, shelter)']],
    heatpump:[['e1','Heat pumps need power. Have a non-electric backup plan (layers, shelter)']],
    gas:[['g1','Gas heating: have it serviced yearly. Never use the gas oven for heat'],['g2','Install a CO alarm near bedrooms and test it']],
    wood:[['w1','Sweep the chimney yearly. Stock dry wood. Use a fireplace screen'],['w2','Install a CO alarm near bedrooms and test it'],['w3','Never leave a fire burning while you sleep']],
    oil:[['o1','Keep fuel tank above 1/4 in winter. Service the boiler yearly'],['o2','Install a CO alarm and test it']],
    district:[['d1','Central heating can fail too. Have a warm-room plan with layers and blankets']],
    none:[['n1','No heating: plan where to go (family, shelter) before the cold peaks']]
  }[heat]||[];
  S.push({id:'heat',title:'Safe heating & carbon monoxide',icon:'🔥',danger:true,items:[
    ...heatItems,
    ['nogen','Never use generators, grills, camp stoves or charcoal indoors'],
    ['smoke','Test smoke alarms and CO alarms this week'],
  ]});
  if(p.infant||p.child)S.push({id:'kids',title:'Baby or child',icon:'👶',items:[
    ['k1','Sleep sacks / extra layers. No loose bedding or hot water bottles in the cot'],
    ['k2','Formula, milk, diapers and wipes for 3 days'],
    ['k3','Keep the child close to you. Check the back of the neck for warmth'],
  ]});
  if(p.older||(p.age&&p.age>=65))S.push({id:'older',title:'Older adult',icon:'👵',items:[
    ['o1','Agree a check-in schedule with a neighbor or family (use the Circle tab)'],
    ['o2','Medicine for 7+ days and a written list of doses'],
    ['o3','Keep rooms near 18 °C (64 °F) or higher. Older people may not feel the cold'],
  ]});
  if(p.conditions&&p.conditions.length){
    const it=[['m1','Written list of conditions, medicines and doctor contacts in your emergency card']];
    if(p.conditions.includes('device'))it.push(['m2','Powered medical device: tell your utility company and doctor now, and plan backup power']);
    if(p.conditions.includes('heart'))it.push(['m3','Heart condition: avoid shoveling snow. Ask someone to help']);
    if(p.conditions.includes('breathing'))it.push(['m4','Asthma / COPD: cold air can trigger attacks. Keep inhalers on you and cover your nose and mouth outside']);
    if(p.conditions.includes('diabetes'))it.push(['m5','Diabetes: keep insulin cool but not frozen, plus sugar and supplies for 7 days']);
    if(p.conditions.includes('mobility'))it.push(['m6','Limited mobility: agree who will help you evacuate. Keep walking aids near']);
    S.push({id:'med',title:'Health needs',icon:'⚕️',items:it});
  }
  if(p.pets)S.push({id:'pets',title:'Pets',icon:'🐾',items:[['p1','Food and water for 3 days, plus carrier and leash'],['p2','Bring them inside. Check paws for ice and salt']]});
  if(p.car)S.push({id:'car',title:'Car winter kit',icon:'🚗',items:[
    ['c1','Fuel tank at least half full'],['c2','Blanket, warm clothes, water and snacks in the car'],['c3','Shovel, ice scraper, sand or cat litter'],['c4','Phone charger, flashlight, first-aid kit'],['c5','Know: stay with the car if stuck (see guide)']]});
  if(p.housing==='house')S.push({id:'house',title:'House',icon:'🏠',items:[['h1','Know where the main water, electricity and gas shut-offs are'],['h2','Insulate exposed pipes. Let taps drip in a hard freeze'],['h3','Clear gutters and drains before a thaw']]});
  S.push({id:'people',title:'People',icon:'🤝',items:[['x1','Save two neighbors or relatives as contacts in the Circle tab'],['x2','Agree on a meeting point and a warm place to go']]});
  return S.map(s=>({...s,items:s.items.map(i=>({id:s.id+'_'+i[0],text:i[1]}))}));
}
