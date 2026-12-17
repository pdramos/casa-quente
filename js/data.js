/* Casa Quente — static data: countries, guides, plan rules, assistant knowledge.
   Advice is general, simplified first-aid/safety guidance. It is NOT medical advice. */

const COUNTRIES = [
  // code, name, main emergency number, note, uses Fahrenheit
  ['US','United States','911','Text-to-911 only works in some areas: call if you can',1],['CA','Canada','911','Text-to-911 is mainly for registered deaf or hard-of-hearing users: call if you can',0],['MX','Mexico','911','',0],
  ['GB','United Kingdom','999','112 also works',0],['IE','Ireland','112','999 also works',0],
  ['DE','Germany','112','police 110',0],['FR','France','112','SAMU 15, police 17, fire 18',0],['ES','Spain','112','',0],['PT','Portugal','112','',0],
  ['IT','Italy','112','ambulance 118',0],['NL','Netherlands','112','',0],['BE','Belgium','112','',0],['LU','Luxembourg','112','',0],
  ['AT','Austria','112','ambulance 144',0],['CH','Switzerland','112','ambulance 144, police 117, fire 118',0],
  ['SE','Sweden','112','',0],['NO','Norway','113','ambulance; 112 police',0],['DK','Denmark','112','',0],['FI','Finland','112','',0],['IS','Iceland','112','',0],
  ['PL','Poland','112','ambulance 999',0],['CZ','Czechia','112','ambulance 155',0],['SK','Slovakia','112','',0],['HU','Hungary','112','',0],['RO','Romania','112','',0],
  ['BG','Bulgaria','112','',0],['GR','Greece','112','',0],['HR','Croatia','112','',0],['RS','Serbia','112','',0],['EE','Estonia','112','',0],['LV','Latvia','112','',0],['LT','Lithuania','112','',0],
  ['UA','Ukraine','112','ambulance 103',0],['RU','Russia','112','ambulance 103',0],['BY','Belarus','112','ambulance 103',0],['GE','Georgia','112','',0],['AM','Armenia','112','',0],['MD','Moldova','112','',0],['SI','Slovenia','112','',0],['MT','Malta','112','',0],['CY','Cyprus','112','',0],['AL','Albania','112','',0],['MK','North Macedonia','112','',0],['ME','Montenegro','112','',0],['TR','Türkiye','112','',0],['KZ','Kazakhstan','112','ambulance 103',0],
  ['JP','Japan','119','fire / ambulance; police 110',0],['KR','South Korea','119','fire / ambulance; police 112',0],['CN','China','120','ambulance; fire 119, police 110',0],
  ['IN','India','112','ambulance 108 in many states',0],['AU','Australia','000','112 from mobile',0],['NZ','New Zealand','111','',0],
  ['CL','Chile','131','ambulance; 133 police',0],['AR','Argentina','911','ambulance 107 in some areas',0],['BR','Brazil','192','ambulance (SAMU); 193 fire',0],
  ['ZA','South Africa','10177','ambulance; 112 from mobile',0],['OTHER','Other country','112','112 works on many mobile phones worldwide. If it fails, try your local number',0]
].map(a=>({code:a[0],name:a[1],em:a[2],note:a[3],f:!!a[4]}));

const GUIDES = [
 {id:'hypothermia',icon:'🥶',src:[['NHS','Hypothermia','https://www.nhs.uk/conditions/hypothermia/'],['NWS','Cold weather safety','https://www.weather.gov/safety/cold'],['Ready.gov','Winter weather','https://www.ready.gov/winter-weather']],title:'Hypothermia',tag:'Cold exposure',color:'ice',
  summary:'Body temperature dropping too low. Can become life-threatening.',
  signs:['Shivering, cold pale skin','Slurred speech, confusion, clumsiness','Drowsiness or very low energy','DANGER: shivering stops, can\'t stay awake, weak breathing'],
  call:'Call emergency services if you think someone has hypothermia. Do not drive them yourself. Stay with them and keep them talking.',
  do:['Move them to a warm, dry place. Lay them flat and handle gently.','Remove wet clothing and wrap in dry blankets, covering head and neck.','Warm the chest, neck, head and groin first, not the arms and legs.','Use warm (not hot) dry compresses. Insulate them from the cold ground.','Only if fully awake and able to swallow: a warm, sweet, non-alcoholic drink.','Stay with them and keep monitoring.'],
  dont:['Do not use a hot bath or hot shower.','Do not rub or massage their arms and legs.','Do not give alcohol.','Do not apply heating pads directly to the skin.','Do not leave them alone.'],
  extra:'Check breathing for up to 60 seconds. If they are not breathing, tell the dispatcher and follow their CPR instructions until help arrives.',
  kw:'cold shivering shiver freezing hypothermia frozen numb confused drowsy sleepy slurred body temperature too cold'},
 {id:'frostbite',icon:'🧊',src:[['NHS','Frostbite','https://www.nhs.uk/conditions/frostbite/'],['Ready.gov','Winter weather','https://www.ready.gov/winter-weather']],title:'Frostbite',tag:'Cold injury',color:'ice',
  summary:'Skin and tissue freezing, usually fingers, toes, nose and ears.',
  signs:['Numbness, tingling or stinging','Skin white, grey-yellow or waxy','Skin feels hard or stiff','Later: blisters, black skin'],
  call:'Seek medical care for any frostbite. Call emergency services if skin is hard or black, there are blisters, or the person is shivering, confused or has slurred speech (hypothermia).',
  do:['Get inside. Remove wet clothing, rings and tight items.','Frostbitten skin is numb and burns easily: test the water on unaffected skin first. Warm gently in warm (not hot) water, about 37–39 °C (98–104 °F), for 20–30 minutes, or use body heat such as armpits.','Cover loosely with dry sterile gauze. Place gauze between fingers and toes.','Raise the area and get medical help.'],
  dont:['Do not rub the area or use snow.','Do not use direct heat (heater, heating pad, fire).','Do not rewarm if it could freeze again, or if you must walk on it before reaching help.','Do not pop blisters.','Do not walk on frostbitten feet if you can avoid it.'],
  kw:'frostbite frostnip fingers toes nose ears numb white waxy hard skin blister'},
 {id:'co',icon:'💨',src:[['NHS','Carbon monoxide poisoning','https://www.nhs.uk/conditions/carbon-monoxide-poisoning/'],['Ready.gov','Power outages and generators','https://www.ready.gov/power-outages']],title:'Carbon monoxide (CO)',tag:'Invisible gas',color:'red',
  summary:'Invisible, odorless gas from heaters, generators, stoves and cars. It causes many winter-storm deaths.',
  signs:['Headache, dizziness, nausea','Weakness, confusion, chest pain','Feeling better when you leave the house','Several people or pets sick at once, or a CO alarm sounding'],
  call:'ALWAYS call emergency services. Do it from outside.',
  do:['Get everyone, including pets, outside into fresh air right now.','Call emergency services from outside. Do not go back in.','Count heads. Make sure everybody is out.','Tell responders what was running (heater, generator, car).','Get checked by a doctor even if you feel better.'],
  dont:['Never use a generator, grill, camp stove or charcoal inside a home, garage or near windows.','Never heat a home with an oven or stove.','Never run a car in an attached garage, even with the door open.','Do not ignore a CO alarm, even if you feel fine.'],
  extra:'Prevent it: install CO alarms near bedrooms and test them, run generators outdoors at least 6 m (20 ft) from any window, door or vent with the exhaust pointing away, clear snow from vents, chimneys and exhaust pipes, and service heaters every year. CO can kill people who are asleep before they feel any symptoms.',
  kw:'carbon monoxide co gas heater generator charcoal grill barbecue brazier stove fumes dizzy headache nausea alarm smell burning exhaust garage fireplace'},
 {id:'blackout',icon:'🔌',src:[['Ready.gov','Power outages','https://www.ready.gov/power-outages'],['Red Cross','Winter storms','https://www.redcross.org/get-help/how-to-prepare-for-emergencies/types-of-emergencies/winter-storm.html']],title:'Power outage in the cold',tag:'Blackout',color:'amber',
  summary:'How to stay warm and keep your phone charged when the power is out.',
  signs:[],
  call:'Call emergency services if someone depends on powered medical equipment and has no backup, or shows signs of hypothermia.',
  do:['Dress in layers, add hat, socks and gloves. Get everyone into one small room and close the doors.','Block drafts with towels and blankets. Cover windows at night.','Use flashlights or battery lanterns, not candles.','Keep fridge and freezer doors closed: a fridge keeps food safe ~4 hours, a full freezer ~48 hours.','Save phone battery: low-power mode, lower brightness, charge power banks.','Eat regularly and drink fluids. Move around to stay warm.','Check on neighbors, especially older people and families with babies.','Leave a lamp switched on so you notice when power returns.'],
  dont:['Do not heat with oven, stove, grill or generator indoors (CO).','Do not leave candles or open flames unattended.','If the home gets dangerously cold, go to a warm shelter.'],
  extra:'Powered medical devices (oxygen, ventilators): contact your utility and health provider in advance and have a backup plan.',
  kw:'power outage blackout no electricity lights out grid heating down candles generator fridge freezer batteries flashlight dark'},
 {id:'stuckcar',icon:'🚗',src:[['Ready.gov','Winter weather','https://www.ready.gov/winter-weather'],['Red Cross','Winter storms','https://www.redcross.org/get-help/how-to-prepare-for-emergencies/types-of-emergencies/winter-storm.html']],title:'Stuck in a car in snow',tag:'Travel',color:'amber',
  summary:'Your car is your shelter. Stay with it and make yourself easy to find.',
  signs:[],
  call:'Call emergency services and share your exact location. Send a GPS pin if you can.',
  do:['Stay in the car. It protects you from wind and is easier for rescuers to find.','Turn on hazard lights. Tie something bright to the antenna or a window.','Run the engine about 10 minutes each hour for heat, only after making sure the exhaust pipe is clear of snow, and crack a window.','Keep moving arms and legs. Huddle with others. Cover up with floor mats, maps or clothing.','Keep your phone warm and saved for calls.','Drink fluids and eat if you have food.'],
  dont:['Do not leave the car to walk unless help is clearly visible and close.','Do not run the engine with a blocked tailpipe (CO).','Do not fall asleep with the engine running.','Do not overexert yourself shoveling.'],
  extra:'Winter car kit: blankets, warm clothes, water, snacks, power bank, flashlight, shovel, ice scraper, sand or cat litter, first-aid kit, jumper cables.',
  kw:'car stuck stranded snow vehicle road trapped drive driving highway blizzard tailpipe exhaust'},
 {id:'driving',icon:'🛣️',src:[['NWS','Winter weather safety','https://www.weather.gov/safety/winter'],['Ready.gov','Winter weather','https://www.ready.gov/winter-weather']],title:'Driving on snow and ice',tag:'Travel',color:'amber',
  summary:'If you can avoid driving in a winter storm, do. If you can\'t, slow down and plan.',
  signs:[],call:'',
  do:['Clear all snow and ice from windows, lights, mirrors and roof.','Slow down. Leave 8–10 seconds behind the car in front.','Brake, accelerate and steer gently and early.','Brake before the turn, not in it.','If the car skids: ease off the pedals and steer gently where you want to go.','Keep the fuel tank at least half full. Tell someone your route and arrival time.'],
  dont:['Do not use cruise control on ice.','Do not slam the brakes in a skid.','Do not tailgate snowplows. Do not pass them.'],
  kw:'driving drive icy roads black ice skid slide brake winter tires snow chains'},
 {id:'ice',icon:'🧤',src:[['NWS','Winter weather safety','https://www.weather.gov/safety/winter'],['Ready.gov','Winter weather','https://www.ready.gov/winter-weather']],title:'Ice, falls and shoveling',tag:'Injury prevention',color:'ice',
  summary:'Falls and overexertion are the most common winter injuries.',
  signs:[],
  call:'Call emergency services for chest pain, shortness of breath, or a suspected head or back injury.',
  do:['Walk like a penguin: small shuffling steps with feet slightly out. Wear shoes with grip.','Keep hands out of pockets and carry less.','Shovel in short bursts. Push the snow instead of lifting. Warm up first and take breaks.','Stop immediately if you feel chest pain, dizziness or unusual shortness of breath.','Use salt, sand or cat litter on steps and paths.'],
  dont:['Do not shovel hard if you have heart problems or are out of shape: ask for help.','Do not climb on icy roofs or ladders.','Do not stand under heavy roof snow or icicles.'],
  kw:'ice icy slip fall slipping shovel shoveling heart attack back pain roof icicle sidewalk walking'},
 {id:'thinice',icon:'🛟',src:[],title:'Thin ice and falling through',tag:'Water rescue',color:'red',
  summary:'Ice is never guaranteed safe. A fall through ice is an emergency: cold water can disable a person within minutes.',
  signs:['Ice that is grey, slushy, cracked or near moving water','Someone has fallen through or is holding the edge of the ice'],
  call:'If someone falls through the ice, call emergency services immediately and say exactly where you are.',
  do:['Stay off frozen lakes, rivers and ponds unless local authorities say the ice is safe.','If someone is in the water: call emergency services first. Shout to them to kick and keep their arms on the ice.','Reach from the shore with a pole, ladder, branch or rope, or throw something that floats. Stay on solid ground.','Once they are out, get them to a warm place and treat for hypothermia (see the Hypothermia guide). Get medical help even if they say they feel fine.','If YOU fall in: stay calm, kick your legs to bring your body flat, reach onto the ice and crawl out the way you came, then roll away from the hole.'],
  dont:['Do not walk onto the ice to rescue someone: many rescuers fall in too.','Do not go onto ice alone, near moving water or where it looks grey, slushy or cracked.','Do not let children or pets play on frozen water.'],
  kw:'thin ice frozen lake pond river fell through ice skating skate cracked ice drowning water rescue'},
 {id:'flood',icon:'🌊',src:[['NWS','Turn around, don\'t drown','https://www.weather.gov/safety/flood-turn-around-dont-drown'],['Ready.gov','Floods','https://www.ready.gov/floods']],title:'Thaw and flooding',tag:'After the snow',color:'ice',
  summary:'Fast warming plus rain melts snow quickly. Rivers, streets and basements can flood.',
  signs:['Rain falling on deep snow','Rivers rising, ice jams, water in the street','Water entering the basement'],
  call:'Call emergency services if you or others are trapped or in fast-moving water.',
  do:['Move to higher ground and follow local authority orders.','Move valuables, documents and medicines upstairs.','Turn off electricity at the main switch only if you can reach it safely and dry.','Clear storm drains and gutters near your home ahead of time.','Stay away from rivers, ice and swollen streams.','Know where your main water shut-off is. Never thaw a frozen pipe with a flame.'],
  dont:['Do not walk or drive through flood water: 15 cm (6 in) can knock you down and 30 cm (1 ft) can float a car.','Do not touch electrical equipment while wet or standing in water.','Do not return home until authorities say it is safe.'],
  kw:'flood flooding thaw melt melting river basement water rising rain on snow ice jam burst pipe pipes frozen'},
 {id:'vulnerable',icon:'👶',src:[['NHS','Keep warm, keep well','https://www.nhs.uk/live-well/seasonal-health/keep-warm-keep-well/'],['Ready.gov','Winter weather','https://www.ready.gov/winter-weather']],title:'Babies, older adults and pets',tag:'Extra care',color:'violet',
  summary:'Some people lose heat faster or don\'t feel the cold. Check on them more often.',
  signs:[],
  call:'Call emergency services if a baby is unusually sleepy, floppy, cold to touch, has a weak cry or is feeding poorly, or if an older adult is confused or shivering uncontrollably.',
  do:['Babies: dress in one more layer than an adult and use a sleep sack, not loose blankets. Check the back of the neck: it should feel warm, not hot or cold. Aim for a baby room of about 16–20 °C (61–68 °F) and do not overdress indoors: overheating is also dangerous.','Babies in a blackout: if you hold the baby skin to skin, stay awake. Never sleep with a baby on a sofa, armchair or in a pile of blankets.','Older adults: many feel the cold less. Keep rooms at about 18 °C (64 °F) or above, check in at least twice a day, and keep medication and warm drinks at hand.','Pets: bring them inside. Check paws for ice and salt. Keep water unfrozen.','Keep emergency contacts on a card by the phone.'],
  dont:['Do not put babies to sleep with hats, hot water bottles or loose bedding.','Do not fall asleep holding a baby on a sofa or armchair.','Do not assume an older person who says "I\'m fine" is fine: check in again.'],
  kw:'baby infant toddler child kid old elderly grandmother grandfather senior pet dog cat animal vulnerable'},
 {id:'heater',icon:'🔥',src:[['Ready.gov','Home fires','https://www.ready.gov/home-fires'],['Ready.gov','Winter weather','https://www.ready.gov/winter-weather']],title:'Heater and fire safety',tag:'Prevention',color:'red',
  summary:'Heating equipment is a leading cause of winter home fires.',
  signs:[],call:'If there is a fire, get out, stay out and call emergency services.',
  do:['Keep anything flammable at least 1 m (3 ft) from heaters, fireplaces and stoves.','Plug electric heaters straight into the wall, not into extension cords.','Use a fireplace screen. Make sure ashes are cold before disposal in a metal container.','Test smoke alarms and CO alarms monthly.','Turn heaters off when you leave the room or go to sleep.'],
  dont:['Do not dry clothes on a heater.','Do not refuel a heater while it is hot or indoors.','Do not use outdoor heaters inside.'],
  kw:'heater fire smoke alarm fireplace space heater electric blanket burn candle chimney flames'}
];

/* Emergency phrases. They never go to the AI: the app answers immediately with "call now".
   The server (netlify/functions/ask.mjs) uses the SAME list, generated into redflags.json by scripts/make-guides.mjs. */
const RF_MED=/(can'?t|cannot|unable to|hard to|trouble|difficulty|struggling to)\s+breath|not breathing|stopped breathing|stops? breathing|gasping|no pulse|\bunconscious|unresponsive|not responding|(won'?t|will not|can'?t|cannot|doesn'?t|does not|not|hard to|difficult to)\s+(wake|waking|rouse)|(passed|blacked) out|faint(ed|ing)|collaps(ed|ing)|seizure|convuls|chest (pain|pressure|tight)|heart attack|\bstroke\b|(stopped|stops|no longer|isn'?t|not)\s+shivering|slurr?ed|confus(ed|ion)|incoherent|(blue|grey|gray|purple)\s+(lips|skin|face|fingers|hands|nails)|turning (blue|grey|gray)|severe(ly)? bleeding|bleeding (a lot|heavily|won'?t stop)|chok(e|ing)|floppy|overdos/i;
const RF_ICE=/(fell|fallen|falling|went|gone|broke|breaking)\s+(in|through)\s+(the\s+)?(ice|lake|pond|river)|through the ice|under the ice/i;
const RF_HAZ=/(smell|smells|smelling)\s+(of\s+)?(gas|burning|smoke|fumes)|gas (leak|smell)|(co|carbon monoxide) (alarm|detector)( is| has| keeps| just)?\s*(going off|sounding|beeping|went off)|alarm (is |keeps |just )?(going off|sounding|beeping|went off)|(there'?s|there is) (a )?fire|(is|are|caught|on) fire\b|fire in (the|my|our) (house|home|building|kitchen|room|flat|apartment)|\bsmoke (in|filling|everywhere)/i;
const RF_SELF=/suicid|kill (my|him|her|them)self|killing myself|want(ed)? to die|end (my|it all)|don'?t want to (live|be here)|self[- ]harm|hurt myself/i;
function redFlagKind(t){ return RF_SELF.test(t)?'self':RF_ICE.test(t)?'ice':RF_HAZ.test(t)?'haz':RF_MED.test(t)?'med':null; }

/* simple assistant: scores guides by keyword overlap */
function askAssistant(text){
  const t=text.toLowerCase();
  {const k=redFlagKind(t); if(k) return {flag:true,kind:k};}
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
    thinice:/thin ice|frozen (lake|pond|river)|walk(ing)? on (the )?(ice|lake|pond)|skat(e|ing) on/,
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
    ['k3','Keep the baby warm in layers and a sleep sack. Check the back of the neck. If you hold the baby skin to skin, stay awake: never sleep with a baby on a sofa or in a pile of blankets'],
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
