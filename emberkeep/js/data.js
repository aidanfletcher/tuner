// data.js: everything the game knows. No logic beyond small effect functions.
'use strict';
const STATS=['hp','pow','skl','spd','def','res'],STATN={hp:'Health',pow:'Power',skl:'Skill',spd:'Speed',def:'Defense',res:'Resist'};
// base stats, growth % per level
const CLASSES={
 Duelist:{wep:'sword',rng:[1,1],mov:5,base:[18,5,8,9,4,3],gr:[65,45,60,65,25,25],cloth:'blue',art:'Flurry',artD:'Strike with one extra blow.',cd:3,role:'Fast blade. Strikes twice at slower foes.',
  up:{Bladedancer:{d:'After a kill, acts again once per turn.',f:'dance'},Swordsaint:{d:'+20 critical chance.',f:'saint'}}},
 Warden:{wep:'lance',rng:[1,1],mov:4,base:[22,6,5,3,9,2],gr:[85,53,44,32,68,28],cloth:'crimson',art:'Shield Wall',artD:'You and neighbours gain +6 Defense and Resistance until your next turn.',cd:3,role:'Armoured wall. Slow, very hard to hurt.',
  up:{Bulwark:{d:'Takes 3 less damage from everything.',f:'bulwark'},Vanguard:{d:'+1 movement, +4 damage when attacking first.',f:'vanguard'}}},
 Reaver:{wep:'axe',rng:[1,1],mov:5,base:[23,8,5,6,5,1],gr:[90,68,44,46,44,18],cloth:'green',art:'Cleave',artD:'Hits the target and every foe beside you.',cd:3,role:'Heavy hitter. Big damage, thin defense.',
  up:{Warbringer:{d:'Heals for a third of damage dealt.',f:'drain'},Stormbreaker:{d:'+6 damage below half health.',f:'rage'}}},
 Ranger:{wep:'bow',rng:[2,2],mov:5,base:[18,6,8,7,4,3],gr:[60,50,60,50,25,25],cloth:'olive',art:'Pinning Shot',artD:'The target cannot move on its next turn.',cd:2,role:'Bow at two tiles. Double damage to flyers.',
  up:{Hawkeye:{d:'Range extends to 3.',f:'far'},Trapper:{d:'Ignores rough ground. In cover, +20 avoid and +4 damage.',f:'trap'}}},
 Emberseer:{wep:'ember',rng:[1,2],mov:4,base:[16,7,6,6,2,7],gr:[50,61,45,45,15,48],cloth:'purple',art:'Firestorm',artD:'Burns the target and the four tiles around it.',cd:3,mag:{b:5},role:'Master of black magic. Spells strike Resistance, not Defense.',
  up:{Pyrelord:{d:'Firestorm burns a full 3x3 square.',f:'pyre'},Archivist:{d:'+50% insight from battles, neighbours gain +4 Resistance.',f:'archive'}}},
 Mender:{wep:'light',rng:[1,2],mov:5,base:[17,4,6,6,3,8],gr:[50,41,45,42,20,56],cloth:'white',art:'Radiance',artD:'Heals every ally within two tiles.',cd:3,mag:{w:5},role:'Master of white magic. Heals with a touch of the staff, and learns spells for the rest.',
  up:{Luminary:{d:'Heals restore 6 more.',f:'lumi'},Dawnpriest:{d:'+6 damage against the Hushed.',f:'dawn'}}},
 Tinker:{wep:'hammer',rng:[1,1],mov:4,base:[21,8,7,5,6,2],gr:[78,63,54,42,50,24],cloth:'teal',art:'Raise Block',artD:'Builds a stone block on an empty tile beside you.',cd:2,role:'Hammer that cracks armour, and builds walls mid-battle.',
  up:{Architect:{d:'Blocks last longer and can be raised every turn.',f:'arch'},Gunner:{d:'Attacks from 1 or 2 tiles away.',f:'gun'}}},
 Lancer:{wep:'lance',rng:[1,1],mov:7,mount:'horse',base:[20,6,6,7,5,2],gr:[70,50,50,50,43,24],cloth:'crimson',art:'Charge',artD:'Strikes with +2 damage for every tile ridden this turn, up to +8.',cd:3,role:'Rides further than anyone on open ground. Woods and rubble stop the horse.',
  up:{Cataphract:{d:'+4 Defense, and lances no longer do extra damage.',f:'barded'},Hussar:{d:'Every attack gains +1 damage for each tile ridden this turn, up to +4.',f:'hussar'}}},
 Wildrider:{wep:'bow',rng:[2,2],mov:6,mount:'stag',base:[18,5,7,8,4,4],gr:[55,45,55,55,25,35],cloth:'olive',art:'Fleet Shot',artD:'Shoots, then rides on up to three tiles.',cd:3,role:'Bow from the back of a great stag. At home in woods and rubble.',
  up:{'Wild Hunt':{d:'+5 damage against foes who are already wounded.',f:'hunt'},Greenwarden:{d:'Heals 6 at the start of a turn spent in cover.',f:'grove'}}},
 Skyrider:{wep:'lance',rng:[1,1],mov:7,fly:1,mount:'gryphon',base:[18,6,6,8,5,5],gr:[60,45,45,55,30,40],cloth:'navy',art:'Gust',artD:'Shoves a foe two tiles. Off the edge means gone.',cd:3,role:'Gryphon rider. Fast, light, and flies over anything. Fears bows.',
  up:{Stormrider:{d:'May move again after attacking.',f:'canto'},Skywarden:{d:'Bows no longer do double damage. +3 Defense.',f:'skyw'}}},
 Drakerider:{wep:'axe',rng:[1,1],mov:6,fly:1,mount:'dragon',from:1,base:[25,8,5,4,7,1],gr:[90,69,44,40,56,25],cloth:'purple',art:'Dragonfire',artD:'Breathes fire along a line of three tiles. Checked by Resistance, not Defense.',cd:4,role:'Dragon rider. Flies, hits hard and shrugs off blades. Fears bows and magic.',
  up:{Wyrmlord:{d:'Dragonfire reaches five tiles and is ready a turn sooner.',f:'wyrm'},Dreadwing:{d:'Foes beside the dragon have −20 to hit.',f:'dread'}}},
 Bearsworn:{wep:'hammer',rng:[1,1],mov:5,mount:'bear',base:[25,8,5,4,6,2],gr:[86,66,46,42,50,24],cloth:'green',art:'Roar',artD:'Every foe within two tiles is shaken until your next turn: −15 to hit and −15 to avoid.',cd:3,role:'Hammer from the back of a bear. Goes through woods as easily as grass, and hits back hard.',
  up:{Ironhide:{d:'+3 Defense, and fire no longer does extra damage.',f:'iron'},Winterheart:{d:'Heals 5 at the start of every turn.',f:'winter'}}},
 Prowler:{wep:'sword',rng:[1,1],mov:7,mount:'leopard',from:1,base:[17,6,8,9,3,3],gr:[58,47,55,62,27,30],cloth:'teal',art:'Pounce',artD:'Attacks from out of nowhere. The target cannot strike back.',cd:3,role:'Fast, quiet and fragile. The leopard leaps over gaps and walls.',
  up:{Ghostpaw:{d:'+15 avoid, everywhere.',f:'ghost'},Nightstalker:{d:'+25 critical chance against a foe with no friend beside it.',f:'night'}}},
 Fangrider:{wep:'axe',rng:[1,1],mov:6,mount:'sabre',from:1,base:[21,8,6,7,4,1],gr:[78,62,48,50,38,20],cloth:'crimson',art:'Rend',artD:'A deep bite. The target has 5 less Defense for the rest of the battle.',cd:3,role:'Axe and sabre teeth together. Bites through armour.',
  up:{Packleader:{d:'Allies within two tiles deal 3 more damage.',f:'pack'},Bonebiter:{d:'Attacks ignore two thirds of a foe’s Defense instead of one third.',f:'bone'}}},
 Mahout:{wep:'bow',rng:[2,3],mov:4,mount:'elephant',from:2,base:[24,6,6,3,6,3],gr:[84,52,50,26,48,30],cloth:'rose',art:'Stampede',artD:'The elephant runs three tiles in a straight line and tramples every foe on the way.',cd:4,role:'Archer in a tall basket. Shoots two or three tiles, and flattens the woods on the way there.',
  up:{'Siege Howdah':{d:'Range extends to 4.',f:'siege'},Matriarch:{d:'Allies within two tiles take 3 less damage.',f:'matron'}}},
 Tuskguard:{wep:'lance',rng:[1,1],mov:4,mount:'mammoth',from:2,base:[27,8,4,2,9,3],gr:[95,65,42,28,62,32],cloth:'blue',art:'Earthshaker',artD:'The ground jumps. Every foe within two tiles is hurt, and moves 2 less on its next turn.',cd:4,role:'A wall with tusks. Nothing holds a mammoth in place.',
  up:{Avalanche:{d:'Every attack gains +2 damage for each tile walked this turn.',f:'aval'},'Glacier Guard':{d:'Neighbours gain +4 Defense.',f:'glac'}}},
 Sage:{wep:'light',rng:[1,2],mov:5,base:[15,5,6,6,2,8],gr:[45,43,45,42,15,47],cloth:'navy',mag:{b:4,w:4},art:'Wellspring',artD:'Gets back one cast of every spell.',cd:5,role:'Learns white and black magic together, but never the greatest spells of either.',
  up:{Magus:{d:'Black magic deals 4 more damage.',f:'magus'},Hierophant:{d:'The first white spell each turn does not end the turn.',f:'hiero'}}},
 Spellblade:{wep:'sword',rng:[1,1],mov:5,base:[18,5,6,7,4,5],gr:[58,52,48,50,28,42],cloth:'navy',mag:{b:2},art:'Runed Edge',artD:'Strikes for 3 more damage, against Defense or Resistance, whichever is lower.',cd:3,role:'A sword, and the simpler half of black magic.',
  up:{Hexblade:{d:'Learns black magic up to the third circle.',f:'hexb',mag:{b:3}},Runeknight:{d:'Takes 4 less damage from magic.',f:'runek'}}},
 Templar:{wep:'hammer',rng:[1,1],mov:4,base:[22,7,5,4,7,5],gr:[80,60,48,39,52,46],cloth:'white',mag:{w:2},art:'Smite',artD:'A hammer blow. The most hurt ally within two tiles heals for half the damage.',cd:3,role:'A hammer, a prayer, and the simpler half of white magic.',
  up:{Hospitaller:{d:'Learns white magic up to the third circle.',f:'hosp',mag:{w:3}},Crusader:{d:'+3 damage for each ally standing beside you.',f:'crus'}}},
};
// ---- mounts: what each can and cannot do, the Stables level that teaches it, and the price
const MOUNTS={
 horse:{n:'Horse',cls:'Lancer',l:1,cost:{food:10,ore:6},d:'Seven tiles on open ground, the furthest of anyone on foot or hoof.',good:'Fastest over meadow and path.',bad:'Cannot enter thickets or rubble. High ground costs 3. Lances strike riders with double might.'},
 stag:{n:'Great stag',cls:'Wildrider',l:1,cost:{food:12,ore:4},d:'Walks through a forest as if it had been invited.',good:'Thickets, rubble and high ground cost only 1, and cover gives 10 more avoid.',bad:'Lances strike riders with double might.'},
 gryphon:{n:'Gryphon',cls:'Skyrider',l:1,cost:{food:14,ore:6,lumen:4},d:'Half eagle, half lion, entirely sure of itself.',good:'Flies over woods, rubble and open sky.',bad:'Arrows do double might. Gets nothing from cover, high ground or shrines.'},
 dragon:{n:'Dragon',cls:'Drakerider',l:2,cost:{food:24,ore:14,lumen:10},d:'It has agreed to carry you. It has not agreed to anything else.',good:'Flies over anything, with thick scales and fire of its own.',bad:'Arrows do double might, and magic slips past the scales. Gets nothing from cover, high ground or shrines.'},
 bear:{n:'Bear',cls:'Bearsworn',l:1,cost:{food:16,ore:6},d:'It is not tame. It simply likes you.',good:'Thickets and rubble cost only 1. Hits 3 harder when striking back.',bad:'All that fur burns. Fire magic does double might.'},
 leopard:{n:'Leopard',cls:'Prowler',l:1,cost:{food:14,lumen:4},d:'You will not hear it. Neither will they.',good:'All ground costs 1, and it can leap over a single tile of wall or open sky.',bad:'Lightly built, and storm magic does double might.'},
 sabre:{n:'Sabre-toothed tiger',cls:'Fangrider',l:2,cost:{food:20,ore:10,lumen:4},d:'Two teeth as long as your arm, and it knows exactly what they are for.',good:'Its bite ignores a third of a foe’s Defense. High ground costs 1.',bad:'Rubble cuts its paws and costs 3. Lances strike it with double might.'},
 elephant:{n:'Elephant',cls:'Mahout',l:2,cost:{food:26,ore:8,lumen:6},d:'It remembers every road it has ever walked, and is happy to make new ones.',good:'Tramples thickets and rubble flat as it walks, so everyone behind has open ground.',bad:'Slow, and cannot climb high ground. Frost magic does double might.'},
 mammoth:{n:'Woolly mammoth',cls:'Tuskguard',l:2,cost:{food:28,ore:14,lumen:6},d:'The last of the great snows, on four legs.',good:'Thickets and rubble cost only 1. Cannot be slowed, held or frozen.',bad:'Slow. High ground costs 3, and fire magic does double might.'},
};
const EASY={f:1,r:1};// what a mount pays for rough ground, where it differs from walking. 99 is never
const GAIT={horse:{f:99,r:99,h:3},stag:{...EASY,h:1},bear:EASY,leopard:{...EASY,h:1},sabre:{r:3,h:1},elephant:{...EASY,h:99},mammoth:{...EASY,h:3}};
// ---- magic. Every person is born with a list of spells they could learn: see newBook in sim.js
const EL={fire:{n:'Fire',c:'#ff8a30',r:'ember'},frost:{n:'Frost',c:'#90e0ff',r:'frost'},storm:{n:'Storm',c:'#c4b8ff',r:'storm'},dark:{n:'Dark',c:'#d79aff',r:'voidlit'},light:{n:'Light',c:'#ffe9a0',r:'gold'}};
const WEAKTO={bear:'fire',mammoth:'fire',elephant:'frost',dragon:'frost',leopard:'storm',gryphon:'storm'};
const SCHOOL={b:{n:'Black magic',d:'Offensive spells. They strike a foe’s Resistance, not its Defense, and always land once.',i:'black'},w:{n:'White magic',d:'Healing, shelter, and rearranging where people are standing.',i:'white'}};
const PASSION=[{n:'No passion for magic',d:'Can still be taught, but the list of spells is short and stops at the third circle.'},{n:'Passion for magic',d:'A good list of spells, up to the fourth circle.'},{n:'Burning passion for magic',d:'The longest list, up to the fifth circle, learned sooner. Every spell can be cast once more per battle.'}];
// s school, t circle, m might or strength, r range, c casts per battle, k how it is aimed. Within a circle the weaker comes first
const SPELLS={
 icicle:{n:'Icicle',s:'b',t:1,el:'frost',m:2,r:[1,2],c:4,k:'foe',ail:'slow',d:'The target moves 2 less on its next turn.'},
 spark:{n:'Spark',s:'b',t:1,el:'storm',m:3,r:[1,2],c:4,k:'foe',crit:10,d:'+10 critical chance.'},
 cinder:{n:'Cinder',s:'b',t:1,el:'fire',m:4,r:[1,2],c:4,k:'foe',d:'A small, honest flame.'},
 gloomdart:{n:'Gloom Dart',s:'b',t:1,el:'dark',m:5,r:[1,2],c:4,k:'foe',hit:-10,d:'Heavy for its size, but −10 to hit.'},
 siphon:{n:'Siphon',s:'b',t:2,el:'dark',m:5,r:[1,2],c:3,k:'foe',drain:1,d:'The caster heals for half the damage.'},
 rime:{n:'Rime Chain',s:'b',t:2,el:'frost',m:6,r:[1,2],c:3,k:'foe',ail:'pin',d:'The target cannot move on its next turn.'},
 fireball:{n:'Fireball',s:'b',t:2,el:'fire',m:7,r:[1,2],c:3,k:'foe',area:1,sp:.6,d:'The four tiles around the target burn too.'},
 thunder:{n:'Thunderbolt',s:'b',t:2,el:'storm',m:8,r:[1,3],c:3,k:'foe',crit:15,d:'Reaches 3 tiles, with +15 critical chance.'},
 blizzard:{n:'Blizzard',s:'b',t:3,el:'frost',m:8,r:[1,2],c:2,k:'foe',area:1,sp:.65,ail:'slow',d:'Strikes the target and the four tiles around it, and slows everyone in it.'},
 hexbolt:{n:'Unravel',s:'b',t:3,el:'dark',m:9,r:[1,2],c:3,k:'foe',ail:'hexed',d:'The target has 5 less Resistance for the rest of the battle.'},
 flamewave:{n:'Flame Wave',s:'b',t:3,el:'fire',m:10,r:[1,4],c:2,k:'line',d:'Rolls out four tiles in a straight line. It never misses.'},
 chain:{n:'Chain Lightning',s:'b',t:3,el:'storm',m:11,r:[1,2],c:2,k:'foe',jump:2,sp:.6,d:'Jumps on to two more foes near the target.'},
 inferno:{n:'Inferno',s:'b',t:4,el:'fire',m:12,r:[1,2],c:2,k:'foe',area:2,sp:.6,burn:1,d:'Fills a 3 by 3 square, and leaves the open ground burning.'},
 glacier:{n:'Glacier',s:'b',t:4,el:'frost',m:13,r:[1,2],c:2,k:'foe',ail:'stun',d:'Freezes the target solid. It loses its next turn.'},
 tempest:{n:'Tempest',s:'b',t:4,el:'storm',m:14,r:[0,0],c:2,k:'burst',rad:2,sp:.7,d:'Strikes every foe within two tiles of the caster. It never misses.'},
 soulrend:{n:'Soul Rend',s:'b',t:4,el:'dark',m:15,r:[1,2],c:2,k:'foe',drain:1,d:'The caster heals for half the damage.'},
 zero:{n:'Absolute Zero',s:'b',t:5,el:'frost',m:16,r:[1,2],c:1,k:'foe',area:1,sp:.65,ail:'stun',d:'The target and the four tiles around it freeze solid for a turn.'},
 eclipse:{n:'Eclipse',s:'b',t:5,el:'dark',m:17,r:[1,3],c:1,k:'foe',area:2,sp:.65,ail:'hexed',d:'Swallows a 3 by 3 square. Everyone in it has 5 less Resistance from then on.'},
 meteor:{n:'Meteor',s:'b',t:5,el:'fire',m:19,r:[2,4],c:1,k:'foe',area:2,sp:.7,burn:1,d:'Falls on a 3 by 3 square, up to four tiles away, and leaves it burning.'},
 skybreaker:{n:'Skybreaker',s:'b',t:5,el:'storm',m:22,r:[1,4],c:1,k:'foe',crit:25,d:'One bolt, four tiles, +25 critical chance.'},
 tailwind:{n:'Tailwind',s:'w',t:1,m:0,r:[1,3],c:3,k:'ally',buff:'haste',d:'An ally who has yet to act moves 2 further this turn.',i:'swift'},
 lantern:{n:'Guiding Light',s:'w',t:1,m:0,r:[0,3],c:3,k:'ally',buff:'focus',d:'+20 to hit and +3 damage for two turns.',i:'skill'},
 warding:{n:'Warding',s:'w',t:1,m:6,r:[0,3],c:3,k:'ally',sh:1,d:'A barrier that soaks up damage.',i:'shield'},
 mend:{n:'Mend',s:'w',t:1,m:10,r:[0,2],c:4,k:'ally',heal:1,d:'Heals one ally, or the caster.',i:'mend'},
 blink:{n:'Blink',s:'w',t:2,m:0,r:[1,4],c:3,k:'hop',d:'The caster steps through the air to any free tile within 4, and can still act.',i:'star'},
 sanctify:{n:'Sanctify',s:'w',t:2,m:0,r:[0,2],c:2,k:'tile',d:'Raises an old shrine on open ground. It shelters whoever stands there, and heals 5 a turn.',i:'sun'},
 bark:{n:'Barkskin',s:'w',t:2,m:4,r:[0,3],c:3,k:'ally',buff:'skin',d:'+4 Defense and +4 Resistance for three turns.',i:'shield'},
 restore:{n:'Restore',s:'w',t:2,m:18,r:[0,2],c:3,k:'ally',heal:1,cure:1,d:'Heals one ally deeply and lifts anything holding them.',i:'mend'},
 beckon:{n:'Beckon',s:'w',t:3,m:0,r:[2,5],c:2,k:'ally',pull:1,d:'Pulls an ally from up to 5 tiles away to the caster’s side.',i:'undo'},
 renew:{n:'Renewal',s:'w',t:3,m:8,r:[0,3],c:3,k:'ally',buff:'regen',d:'Heals 8 at the start of each of the next three turns.',i:'grow'},
 aegis:{n:'Aegis',s:'w',t:3,m:10,r:[0,0],c:2,k:'around',rad:2,sh:1,d:'A barrier on everyone within two tiles.',i:'shield'},
 circle:{n:'Hearth Ring',s:'w',t:3,m:14,r:[0,0],c:2,k:'around',rad:2,heal:1,d:'Heals everyone within two tiles.',i:'mend'},
 encore:{n:'Encore',s:'w',t:4,m:0,r:[1,2],c:1,k:'ally',again:1,d:'An ally who has already acted may act again.',i:'undo'},
 grace:{n:'Grace',s:'w',t:4,m:99,r:[0,4],c:2,k:'ally',heal:1,cure:1,d:'Heals one ally completely, up to four tiles away.',i:'mend'},
 dawnshield:{n:'Dawnshield',s:'w',t:4,m:8,r:[0,0],c:1,k:'around',rad:2,sh:1,buff:'skin',d:'Everyone within two tiles gets a barrier, and +4 Defense and Resistance for three turns.',i:'sun'},
 lastlight:{n:'Last Light',s:'w',t:5,m:12,r:[0,0],c:1,k:'around',rad:99,heal:1,save:1,d:'Heals everyone on the field, and the next ally to fall in this battle is saved.',i:'ember'},
 miracle:{n:'Miracle',s:'w',t:5,m:30,r:[0,0],c:1,k:'around',rad:99,heal:1,cure:1,d:'Heals everyone on the field deeply and lifts anything holding them.',i:'sun'},
};
const SPELLK=Object.keys(SPELLS);
// ---- what the Stables and the Sanctum teach: class -> room, level needed, price
const LESSON={...Object.fromEntries(Object.values(MOUNTS).map(m=>[m.cls,{room:'stable',l:m.l,cost:m.cost}])),
 Emberseer:{room:'sanctum',l:1,cost:{lumen:8,gloam:1}},Mender:{room:'sanctum',l:1,cost:{lumen:8,food:6}},Spellblade:{room:'sanctum',l:1,cost:{lumen:6,ore:6}},Templar:{room:'sanctum',l:1,cost:{lumen:6,ore:8}},Sage:{room:'sanctum',l:2,cost:{lumen:16,gloam:3}}};
const FLAGOF=c=>c.adv?CLASSES[c.cls].up[c.adv].f:null;
const WTIER=[{n:'Iron',m:4},{n:'Steel',m:7,ore:10,lum:0},{n:'Lumensteel',m:10,ore:18,lum:6},{n:'Dawnforged',m:14,ore:28,lum:14}];
const WNAME={sword:'sword',lance:'lance',axe:'axe',bow:'bow',ember:'ember staff',light:'light staff',hammer:'hammer'};
const TRAITS={
 Burly:{d:'Digs 40% faster.',dig:1.4},Curious:{d:'+30% research.',library:1.3},'Green Thumb':{d:'+30% food grown.',garden:1.3},'Steady Hands':{d:'+30% in the infirmary and forge.',infirmary:1.3,forge:1.3},
 Tireless:{d:'+15% at every kind of work.',all:1.15},Warm:{d:'Bonds grow 50% faster.',bond:1.5},Stubborn:{d:'+3 Defense below half health.',b:'stub'},Swift:{d:'+1 movement in battle.',b:'swift'},
 'Keen Eye':{d:'+10 critical chance.',b:'keen'},Lucky:{d:'+12 avoid.',b:'luck'},Grim:{d:'+3 damage when no ally is near.',b:'grim'},Loyal:{d:'+2 damage beside a friend.',b:'loyal'},
};
// names are put together from real Roman and Greek parts, so there are hundreds: [stems, endings by gender]
const NAMES=[[['Val','Aur','Cass','Flav','Jul','Oct','Sev','Max','Luc','Corn','Tull','Marc','Fab','Aem','Quint','Serv','Drus','Sil','Cael','Liv','Pomp','Lael','Sab','Tib','Gal'],{f:['ia','ina','illa','entia','ania','ula'],m:['ius','inus','ulus','entius','anius','erio'],n:['ix','ens','ax','is']}],
 [['Alex','Andr','Arist','Dem','Kall','Xen','Phil','Nik','Leon','Lys','Pol','Eur','Men','Hipp','Arch','Tel','Dam','Erat','Anax','Zen','Ther','Chrys'],{f:['andra','ippe','okleia','onike','odora','ione','aste','eia'],m:['andros','ippos','okles','okrates','omachos','odoros','eus','ides'],n:['is','yx','eon','ane']}]];
const PAST=['was a bell-ringer before the ground fell','kept bees on a shelf no wider than a table','sailed tea between islands that no longer exist','was a schoolteacher with eleven students and one book','grew up in a lighthouse with no sea','carried letters between people who had stopped writing','mended roofs in a town that blew away','played the fiddle at other people’s weddings','was the last apprentice of the last clockmaker','drew maps, and then had to keep redrawing them','cooked for forty on a ship built for ten','guarded a gate long after the wall was gone','dug wells until there was no down','was a judge, briefly and badly','collected songs from dying villages','counted birds for a king who loved birds'];
const PRON={f:['she','her','her'],m:['he','him','his'],n:['they','them','their']};
// ---- rooms
const ROOMS={
 heart:{n:'Ember Heart',d:'The last ember of the sun. It holds the island up and powers every room.',cost:{},up:[{lumen:8,ore:8},{lumen:18,ore:20}],slots:1,job:'run',eff:l=>`${[6,9,13][l-1]} power. +1 while tended.`},
 quarters:{n:'Quarters',d:'Bunks and a shared lantern.',cost:{stone:10},up:[{stone:18,ore:4},{stone:30,ore:10}],slots:0,eff:l=>`Beds for ${[3,4,6][l-1]}.`},
 garden:{n:'Glow Garden',d:'Vegetables that think the lamps are summer.',cost:{stone:12},up:[{stone:20,lumen:4},{stone:34,lumen:9}],slots:2,power:1,job:'grow',eff:l=>`${[3,4.6,6.5][l-1]} food a day per gardener.`},
 library:{n:'Library',d:'Every book that anyone thought to save.',cost:{stone:14},up:[{stone:24,ore:6},{stone:40,ore:14}],slots:2,power:1,job:'study',eff:l=>`${[5,7.5,11][l-1]} insight a day per scholar.`},
 hearth:{n:'Hearth Hall',d:'Soup, songs and arguments. Bonds grow here in the evenings.',cost:{stone:14,ore:2},up:[{stone:24,ore:6},{stone:40,ore:12}],slots:0,power:1,tech:'masonry',eff:l=>`Bonds grow ${l*50}% faster. +${l*2} health in battle for all.`},
 stable:{n:'Stables',d:'Warm straw, a tall door, and something large breathing in the dark.',cost:{stone:16,ore:3},up:[{stone:24,ore:8,lumen:4},{stone:38,ore:16,lumen:8}],slots:0,power:1,tech:'husbandry',eff:l=>`${['Horse, stag, gryphon, bear and leopard','Adds dragon, sabre-tooth, elephant and mammoth','Every mount at half price'][l-1]}. Mounted fighters gain +${l*2} health in battle.`},
 sanctum:{n:'Sanctum',d:'Two candles, one white and one black. Neither has ever gone out.',cost:{stone:16,lumen:3},up:[{stone:24,lumen:8,ore:4},{stone:38,lumen:16,ore:8}],slots:0,power:1,tech:'arcana',eff:l=>`${['Teaches the Emberseer, Mender, Spellblade and Templar','Adds the Sage, who learns both kinds of magic','Every lesson at half price, and every spell can be cast once more per battle'][l-1]}.`},
 infirmary:{n:'Infirmary',d:'Clean sheets, sharp needles.',cost:{stone:14,ore:3},up:[{stone:24,lumen:5},{stone:38,lumen:10}],slots:1,power:1,tech:'herblore',job:'mend',eff:l=>`Heals ${[5,8,12][l-1]} a day, double with a healer. ${l} field medicine per battle.`},
 star:{n:'Star Room',d:'A brass telescope pointed at whatever comes next.',cost:{stone:12,ore:6},up:[{stone:20,lumen:6},{stone:32,lumen:12}],slots:1,power:1,tech:'windlore',job:'watch',eff:l=>`See ${l} hex${l>1?'es':''} further on the chart. +${l*4} hit in battle. With someone on watch: 1 more hex and +4 more hit.`},
 forge:{n:'Forge',d:'Where ore becomes an argument.',cost:{stone:16,ore:6},up:[{stone:26,ore:12},{stone:40,ore:20}],slots:1,power:1,tech:'smithing',job:'craft',eff:l=>`Upgrades weapons. A smith here works at ${[100,160,240][l-1]}% speed.`},
 drill:{n:'Drill',d:'Chews rock day and night so you don’t have to.',cost:{stone:16,ore:5},up:[{stone:26,ore:10},{stone:42,ore:18}],slots:1,power:1,tech:'drillcraft',job:'run',eff:l=>`${[3,5,8][l-1]} stone and ${[1.5,2.6,4][l-1]} ore a day while run.`},
 workshop:{n:'Workshop',d:'A bench, a grid, and a drawer of things that might be useful.',cost:{stone:12,ore:2},up:[{stone:22,ore:8},{stone:36,ore:16}],slots:1,power:1,job:'craft',eff:l=>`Crafts charms and supplies at ${[100,160,240][l-1]}% speed.`},
 barracks:{n:'Drill Yard',d:'A straw man who has forgiven everyone.',cost:{stone:18,ore:6},up:[{stone:28,ore:12},{stone:42,ore:20}],slots:2,power:1,tech:'discipline',job:'train',eff:l=>`${[14,22,32][l-1]} experience a day for each trainee.`},
 ballista:{n:'Ballista',d:'Fires from the keep into battles below.',cost:{stone:18,ore:10},up:[{stone:28,ore:18},{stone:40,ore:28}],slots:1,power:1,tech:'ballistics',job:'watch',eff:l=>`${l} shot${l>1?'s':''} per battle for ${8+l*4} damage. +4 when crewed.`},
 still:{n:'Lumen Still',d:'Drips light into jars.',cost:{stone:16,ore:8},up:[{stone:28,ore:14},{stone:40,ore:22}],slots:1,power:1,tech:'stills',job:'run',eff:l=>`${[1.6,2.6,4][l-1]} lumen a day while run.`},
 engine:{n:'Wind Engine',d:'Persuades the island to move with purpose.',cost:{stone:20,ore:12},up:[{stone:30,ore:18},{stone:44,ore:28}],slots:1,power:1,tech:'windengine',job:'run',eff:l=>`${l*25}% of moves cost no lumen, and the Hush gains ${l*12}% slower. With someone at the controls: 15% more free moves, and 8% slower still.`},
 ward:{n:'Ward Loom',d:'Weaves a skin of light around your people.',cost:{stone:20,ore:10,lumen:8},up:[{stone:32,lumen:16},{stone:44,lumen:26}],slots:1,power:1,tech:'wards',job:'watch',eff:l=>`Everyone starts battle with a ${3+l*3} point barrier. +3 with a weaver at the loom.`},
};
const ROOMORD=['quarters','garden','library','workshop','hearth','stable','sanctum','infirmary','star','forge','drill','barracks','ballista','still','engine','ward'];
// ---- research
const AGES=[{n:'Age of Embers',s:'Camp',d:'A handful of people, a hole in the ground, and one warm light.'},{n:'Age of Sails',s:'Village',d:'Roofs instead of canvas. Somebody has planted flowers.'},{n:'Age of Lumen',s:'Stronghold',d:'Stone towers. From far away, people have begun to steer toward you.'},{n:'Age of Dawn',s:'Citadel',d:'A white city on a flying rock. The oldest books said this was possible, and nobody believed them.'}];
const TECHS=[
 {id:'masonry',a:0,c:16,n:'Honest Masonry',d:'Unlocks the Hearth Hall. Digging is 25% faster.',q:'“A wall is a promise made of stone.”',i:'hearth'},
 {id:'herblore',a:0,c:18,n:'Herblore',d:'Unlocks the Infirmary.',q:'“Most plants are trying to kill you. A few are trying to apologise.”',i:'infirmary'},
 {id:'husbandry',a:0,c:21,n:'Beast-Speech',d:'Unlocks the Stables, where anyone can learn to ride.',q:'“Ask first. Then hold out the apple.”',i:'stable'},
 {id:'arcana',a:0,c:21,n:'Two Candles',d:'Unlocks the Sanctum, where anyone can be taught magic.',q:'“Light one to see by. Light the other to be seen.”',i:'sanctum'},
 {id:'windlore',a:0,c:18,n:'Windlore',d:'Unlocks the Star Room.',q:'“The wind has been everywhere. Ask it.”',i:'star'},
 {id:'smithing',a:0,c:23,n:'Smithing',d:'Unlocks the Forge and Steel weapons.',q:'“Hit it until it agrees.”',i:'forge'},
 {id:'commons',a:0,c:18,n:'Common Tongue',d:'Everything in a shop costs 25% less. Bonds grow 25% faster.',q:'“We found eleven words for home and used them all.”',i:'bond'},
 {id:'drillcraft',a:0,c:25,n:'Drillcraft',d:'Unlocks the Drill.',q:'“Down is just forward, if you’re stubborn.”',i:'drill'},
 {id:'storeys',a:1,c:63,r:['masonry'],n:'Second Storeys',d:'Rooms can be raised to level 2.',q:'“Then someone asked what was above the ceiling.”',i:'stone'},
 {id:'discipline',a:1,c:63,r:['herblore'],n:'Drill & Discipline',d:'Unlocks the Drill Yard.',q:'“Again.”',i:'barracks'},
 {id:'ballistics',a:1,c:70,r:['smithing'],n:'Ballistics',d:'Unlocks the Ballista.',q:'“It is difficult to argue with a six-foot arrow.”',i:'ballista'},
 {id:'windengine',a:1,c:80,r:['windlore'],n:'Wind Engines',d:'Unlocks the Wind Engine.',q:'“We stopped drifting. We started leaving.”',i:'engine'},
 {id:'stills',a:1,c:70,r:['drillcraft'],n:'Distillation',d:'Unlocks the Lumen Still.',q:'“You can bottle light. It hums.”',i:'still'},
 {id:'council',a:1,c:77,r:['commons'],n:'War Council',d:'Field 6 fighters in battle instead of 5.',q:'“Everyone was invited. That was the trick of it.”',i:'war'},
 {id:'greatworks',a:2,c:195,r:['storeys'],n:'Great Works',d:'Rooms can be raised to level 3.',q:'“Build it for people you will never meet.”',i:'stone'},
 {id:'lumensteel',a:2,c:220,r:['ballistics'],n:'Lumensteel',d:'Unlocks Lumensteel weapons.',q:'“The blade was cold, and the dark was afraid of it.”',i:'forge'},
 {id:'wards',a:2,c:180,r:['stills'],n:'Wardweaving',d:'Unlocks the Ward Loom.',q:'“Thread, light, patience.”',i:'ward'},
 {id:'deeproots',a:2,c:165,r:['drillcraft'],n:'Deep Roots',d:'Grafts add an extra layer of rock. Digging is 50% faster.',q:'“The island drank the smaller island and was larger.”',i:'dig'},
 {id:'radiant',a:2,c:210,r:['discipline'],n:'Radiant Medicine',d:'Field medicine heals fully. The first ally to fall in each battle is always saved.',q:'“Not today, said the surgeon, to no one we could see.”',i:'infirmary'},
 {id:'charts',a:2,c:155,r:['windengine'],n:'Star Charts',d:'The Hush gains on you 20% slower.',q:'“Every star is a place someone once steered by.”',i:'star'},
 {id:'dawnforge',a:3,c:406,r:['lumensteel'],n:'Dawnforging',d:'Unlocks Dawnforged weapons.',q:'“We hammered the morning flat and gave it an edge.”',i:'forge'},
 {id:'sunlens',a:3,c:348,r:['wards'],n:'Sun Lens',d:'Ballista damage +50%. Barriers +4.',q:'“One ember, one lens, one long line of light.”',i:'ballista'},
 {id:'ancestry',a:3,c:319,r:['radiant'],n:'Living Memory',d:'All experience gained +30%.',q:'“Say their names while you practise.”',i:'bond'},
 {id:'everbloom',a:3,c:290,r:['greatworks'],n:'Everbloom',d:'Gardens grow 50% more. Food is never a worry again.',q:'“The first tree in a hundred years. Nobody spoke.”',i:'garden'},
 {id:'overburn',a:3,c:348,r:['charts'],n:'Overburn',d:'The Ember Heart gives 4 more power.',q:'“It had been waiting for us to ask.”',i:'heart'},
 {id:'dawn',a:3,c:551,r:['greatworks'],n:'The Dawn Engine',d:'Everyone deals 4 more damage to the Hushed.',q:'“Then let there be.”',i:'sun'},
];
const TECH=Object.fromEntries(TECHS.map(t=>[t.id,t]));
// ---- the Hushed: base, growth per threat level
const FOES={
 husk:{n:'Husk',wep:'sword',rng:[1,1],mov:4,b:[16,5,5,4,3,1],g:[3.1,.78,.62,.63,.59,.55],look:{cls:'Duelist',cape:'purple'},d:'What is left when the Hush takes a swordsman.'},
 pike:{n:'Hollow Pike',wep:'lance',rng:[1,1],mov:4,b:[17,5,5,4,4,1],g:[3.2,.78,.62,.59,.7,.55],look:{cls:'Skyless',weapon:'lance',cape:'purple',horns:1},d:'Stands very still until it doesn’t.'},
 brute:{n:'Gloombrute',wep:'axe',rng:[1,1],mov:4,b:[22,8,2,2,3,0],g:[4.2,1.06,.5,.45,.56,.22],look:{cls:'Reaver',weapon:'axe',bulk:1.3,hood:'crimson',horns:1},d:'Hits like a falling house. Misses like one too.'},
 archer:{n:'Whisper Archer',wep:'bow',rng:[2,2],mov:4,b:[14,5,6,5,2,2],g:[2.7,.78,.69,.63,.42,.65],look:{cls:'Ranger',weapon:'bow',hood:'olive'},d:'You hear the arrow after it lands.'},
 wisp:{n:'Hush Cantor',wep:'void',rng:[1,2],mov:4,b:[13,5,5,5,1,5],g:[2.5,.85,.62,.63,.28,1.2],mag:1,look:{cls:'Emberseer',weapon:'staff',cloth:'purple',cape:'void'},d:'Sings without sound, and knows a spell or two. Its magic strikes Resistance, not Defense.'},
 hound:{n:'Gloomhound',wep:'fang',rng:[1,1],mov:6,b:[14,5,5,8,2,1],g:[2.7,.75,.62,.87,.42,.43],look:{rig:'hound'},d:'Fast, and never alone.'},
 moth:{n:'Pall Moth',wep:'fang',rng:[1,1],mov:6,fly:1,b:[14,5,6,7,2,4],g:[2.7,.75,.62,.77,.39,.99],look:{rig:'moth'},d:'Flies over gaps. Arrows ruin it.'},
 knight:{n:'Hollow Knight-Errant',wep:'lance',rng:[1,1],mov:3,arm:1,b:[20,7,4,1,8,0],g:[3.6,.9,.56,.35,1.01,.18],look:{cls:'Warden',weapon:'lance',metal:'black',cape:'purple',helm:0},d:'Armour with nobody in it. Try magic, or a hammer.'},
 outrider:{n:'Hollow Outrider',wep:'lance',rng:[1,1],mov:6,f:'hussar',b:[18,5,5,5,4,1],g:[3.2,.78,.62,.67,.63,.55],look:{cls:'Lancer',weapon:'lance',mount:'horse',metal:'black',cape:'purple'},d:'Still riding to a battle that ended years ago. The further it gallops, the harder it hits. Trees stop it.'},
 drake:{n:'Ashen Drake',wep:'axe',rng:[1,1],mov:5,fly:1,b:[23,8,4,3,6,1],g:[3.9,.95,.56,.5,.77,.27],look:{cls:'Drakerider',weapon:'axe',mount:'dragon'},d:'The rider let go of the reins long ago. Keep a bow close.'},
 dirge:{n:'Pale Chorister',wep:'void',rng:[1,2],mov:4,heal:1,b:[14,3,5,5,1,6],g:[2.6,.62,.62,.63,.28,1.3],look:{cls:'Mender',weapon:'staff',cloth:'black',cape:'frost',orb:'frost'},d:'Hums the wounds of the Hushed closed again. Reach it first.'},
 ursine:{n:'Hollow Bear',wep:'hammer',rng:[1,1],mov:5,b:[20,6,4,3,4,1],g:[3.4,.8,.56,.45,.56,.24],look:{cls:'Bearsworn',weapon:'hammer',mount:'bear',horns:1},d:'The bear still remembers honey. The rider remembers nothing.'},
 prowl:{n:'Shade Leopard',wep:'sword',rng:[1,1],mov:6,b:[14,5,6,8,2,1],g:[2.5,.7,.69,.78,.31,.43],look:{cls:'Prowler',weapon:'sword',mount:'leopard'},d:'Walls and gaps do not stop it. Keep your healers in the middle.'},
 gnaw:{n:'Gnawing Sabre',wep:'axe',rng:[1,1],mov:5,b:[17,6,5,5,3,1],g:[2.9,.78,.6,.62,.45,.39],look:{cls:'Fangrider',weapon:'axe',mount:'sabre'},d:'Bites through plate. A lance keeps it honest.'},
 howdah:{n:'Mourning Howdah',wep:'bow',rng:[2,3],mov:3,b:[20,5,5,1,4,1],g:[3.3,.68,.6,.25,.53,.48],look:{cls:'Mahout',weapon:'bow',mount:'elephant',cape:'purple'},d:'It walks a funeral road that is not there any more, and shoots at whoever is on it.'},
 tusker:{n:'Buried Mammoth',wep:'lance',rng:[1,1],mov:4,b:[23,7,4,1,6,0],g:[3.8,.85,.53,.22,.77,.15],look:{cls:'Tuskguard',weapon:'lance',mount:'mammoth',metal:'black'},d:'It was under the ice for a very long time. Fire is the kindest thing.'},
 rustler:{n:'Sky Rustler',wep:'lance',rng:[1,1],mov:6,human:1,b:[17,5,5,5,3,1],g:[3,.78,.62,.7,.5,.43],look:{cls:'Lancer',hum:1,mount:'horse',skin:'skin3',hair:'hairblk',style:3,cloth:'red',beard:1,scarf:'black',seed:3},d:'Somebody’s horse. Not theirs.'},
 raider:{n:'Sky Raider',wep:'axe',rng:[1,1],mov:5,human:1,b:[18,6,5,5,3,1],g:[3.2,.85,.62,.67,.53,.43],look:{cls:'Reaver',hum:1,skin:'skin2',hair:'hairblk',style:7,cloth:'red',beard:1,scarf:'black'},d:'Not hollow. Just hungry.'},
 cutter:{n:'Raider Bow',wep:'bow',rng:[2,2],mov:5,human:1,b:[15,5,6,6,3,1],g:[2.8,.78,.69,.7,.42,.43],look:{cls:'Ranger',hum:1,skin:'skin3',hair:'hairred',style:3,cloth:'red',scarf:'black'},d:'Steals first, aims second.'},
};
const BOSSES=[
 {id:'b0',n:'The Shepherd of Husks',t:'Gate of the Verdant Shelf',wep:'lance',rng:[1,1],mov:4,b:[46,9,8,6,7,5],look:{cls:'Warden',weapon:'lance',metal:'black',cape:'crimson',horns:1},line:'“Stop walking. Everyone stops, in the end. It is not so bad.”',win:'The Shepherd folds up like an empty coat. Behind it, the gate has no lock at all.'},
 {id:'b1',n:'Autumn’s Executioner',t:'Gate of Amberfall',wep:'axe',rng:[1,1],mov:4,b:[104,18,11,11,11,8],look:{cls:'Reaver',weapon:'axe',bulk:1.35,hood:'red',horns:1,cape:'red'},line:'“Every leaf thought it was the exception.”',win:'It drops the axe and looks at its hands, as if it had just remembered having them.'},
 {id:'b2',n:'The Choir Beneath',t:'Gate of Frostmere',wep:'void',rng:[1,2],spells:['icicle','rime','blizzard'],mov:4,b:[150,22,17,16,14,18],look:{cls:'Emberseer',weapon:'staff',cloth:'navy',cape:'frost',crown:1},line:'“We were a cathedral. Listen. We still are.”',win:'For one breath you hear it properly, four hundred voices in tune. Then the ice lets them go.'},
 {id:'b3',n:'The Cinder King',t:'Gate of the Cinder Straits',wep:'sword',rng:[1,1],mov:5,b:[200,28,22,22,21,17],look:{cls:'Duelist',weapon:'sword',cloth:'red',cape:'ember',crown:1,hood:'black',bulk:1.2},line:'“I burned my kingdom to keep it warm. You would have done the same.”',win:'His crown is still hot when it hits the ground. Nobody picks it up.'},
 {id:'b4',n:'The Hush',t:'The place where the sun was',wep:'void',rng:[1,2],spells:['siphon','eclipse'],mov:4,b:[230,30,24,24,23,22],look:{cls:'Emberseer',weapon:'staff',cloth:'void',cape:'voidlit',crown:1,horns:1},line:'“You are very loud,” it says, almost kindly. “Aren’t you tired?”',win:''},
];
const REGFOES=[['husk','husk','pike','hound','archer','raider','cutter'],['husk','pike','brute','hound','archer','raider','cutter','wisp','rustler','outrider','ursine','dirge'],['pike','wisp','moth','archer','knight','hound','tusker','outrider','prowl','dirge'],['brute','knight','wisp','moth','gnaw','archer','howdah','drake','prowl','dirge'],['knight','wisp','brute','moth','gnaw','archer','tusker','drake','howdah','dirge']];
const TRI={sword:'axe',axe:'lance',lance:'sword',hammer:'lance'}; // key beats value
const TILES={
 g:{n:'Meadow',c:1},p:{n:'Path',c:1},f:{n:'Thicket',c:2,av:20,df:1},r:{n:'Rubble',c:2,av:10,df:0},h:{n:'High ground',c:2,av:10,df:1,at:2},w:{n:'Ruined wall',c:99},v:{n:'Open sky',c:99},s:{n:'Old shrine',c:1,av:10,df:1,heal:5},b:{n:'Raised block',c:99},x:{n:'Embers',c:1,burn:3},
};
// ---- bond scenes: A and B are the two names
const BONDTALK={C:[
 [['A','You snore.'],['B','I do not.'],['A','You snore in rhythm. I’ve started falling asleep to it.'],['B','…That is the worst compliment I have ever had.']],
 [['A','What did you do, before all this?'],['B','I was bad at a great many things.'],['A','And now?'],['B','Now I’m bad at them on a flying rock.']],
 [['A','You saved me a bowl.'],['B','You always come in last.'],['A','Nobody’s ever noticed that before.'],['B','It’s soup. Don’t cry in it.']],
 [['A','I counted the stars last night. There are fewer.'],['B','Then we’ll count them again tomorrow, in case you’re wrong.'],['A','And if I’m not?'],['B','Then two of us will know. That’s better than one.']],
 [['A','Your stance is wrong.'],['B','My stance is alive.'],['A','Hm. Fair. Show me the wrong way, then.']],
 [['A','Do you ever look over the edge?'],['B','Once.'],['A','What did you see?'],['B','Laundry. Someone’s whole washing line, just falling. I think about it a lot.']],
 [['A','I made you this. It’s a cup.'],['B','It has a hole in it.'],['A','I said it was a cup. I didn’t say it was a good one.']],
],B:[
 [['A','When the Hush was close, I heard my mother calling me in for supper.'],['B','What did you do?'],['A','I nearly went.'],['B','Next time, tell me. I’ll call louder.']],
 [['A','If I fall out there, give my things to somebody who’ll use them.'],['B','You have a spoon and half a book.'],['A','It’s a good spoon.'],['B','You’re not falling. I refuse to finish that book alone.']],
 [['B','You stood in front of me today.'],['A','There was a lot of arrow and not much of you.'],['B','Don’t do it again.'],['A','I’m absolutely going to do it again.']],
 [['A','I wrote home. There’s no home. I wrote anyway.'],['B','What did you say?'],['A','That the food is fine and I have a friend.']],
 [['B','Teach me that thing you do, before a fight. Where you go quiet.'],['A','It’s not a trick. I’m just listing everyone’s names.'],['B','Am I on it?'],['A','You’re early on it.']],
 [['A','What’s the first thing you’ll do, when the sun comes up?'],['B','Squint.'],['A','And then?'],['B','Find you, and complain about it.']],
],A:[
 [['A','I used to think the end of the world would be louder.'],['B','And what do you think now?'],['A','That it isn’t the end. That I’d like to be old. That I’d like you to be there, being annoying about it.'],['B','I have been practising.']],
 [['B','You came back for me. Everyone said not to.'],['A','Everyone was wrong.'],['B','You could have died.'],['A','I know. I did the sum. It came out the same every time.']],
 [['A','I had a door once. Red. I used to dream about it.'],['B','Used to?'],['A','Last night I dreamed about this place. The ladder, the noise, that awful cup.'],['B','I still have the cup.']],
 [['A','Whatever’s past the last gate, I’m not frightened of it.'],['B','Liar.'],['A','I’m terrified. But I’m not alone, and it is, and I think that’s going to matter.']],
 [['B','Here. It’s the other half of the book.'],['A','Where did you…'],['B','I wrote it. I didn’t know how it ended, so I put us in.']],
]};
// ---- events on the chart. c = a random crew member
const EVENTS=[
 {id:'bell',t:'The Bell in the Fog',i:'bell',x:c=>`A buoy drifts past with a bronze bell on it, ringing by itself. ${c.name} swears it is ringing in a pattern.`,o:[
  {t:'Study the pattern',f:(G,c)=>{give({insight:14});addXp(c,20);return`It is a weather report, two hundred years old. ${c.name} translates all of it. +14 insight.`}},
  {t:'Melt it down',f:()=>{give({ore:9});return'It rings once more as it goes in the fire. +9 ore. Nobody hums that evening.'}}]},
 {id:'stow',t:'Stowaway',i:'person',x:()=>'Someone has been living behind the turnips. They are thin, polite, and holding one of your spoons as if it might be needed as a weapon.',o:[
  {t:'Offer them a bunk',need:G=>G.crew.length<beds(),no:'You have no spare bed.',f:()=>{const n=newCrew(null,avgLv()-1);G.crew.push(n);return`${n.name} ${n.past}. ${cap(PRON[n.g][0])} give${n.g==='n'?'':'s'} back the spoon. A ${n.cls} joins the keep.`}},
  {t:'Feed them and set them down safely',f:()=>{give({food:-4});allMorale(6);return'You leave them on a green island with a packed lunch. The crew is quietly proud of you. Everyone’s bonds grow.'}}]},
 {id:'whale',t:'Something Enormous',i:'cloud',x:()=>'A shape the size of a town swims beneath the clouds. It has an eye like a lake, and it is looking at you with what might be interest.',o:[
  {t:'Keep the lamps lit and wait',f:()=>{G.hush-=.8;return'It swims alongside for a night, and its wake pushes you far ahead of the Hush.'}},
  {t:'Collect what falls from its back',f:(G,c)=>{give({stone:14,lumen:4});c.hp=Math.max(1,c.hp-6);return`Barnacles the size of carts, and crystals between them. +14 stone, +4 lumen. ${c.name} is bruised but thrilled.`}}]},
 {id:'cook',t:'The Last Restaurant',i:'food',x:()=>'A tiny island with one table, one lamp and one very old cook. “Sit,” she says. “I have been keeping it warm for forty years.”',o:[
  {t:'Everybody sit',f:()=>{allMorale(12);healAll(8);return'Nobody can agree afterwards what they ate, only that they were happy. Bonds grow and everyone feels better.'}},
  {t:'Ask for the recipes',f:()=>{give({food:16,insight:6});return'She writes them on your sleeve. +16 food, +6 insight.'}}]},
 {id:'duel',t:'A Matter of Honour',i:'war',x:c=>`A lone swordswoman stands on a rock barely larger than her boots. “Your best against me,” she calls. “I have been so bored.”`,o:[
  {t:'Accept the duel',f:G=>{const b=[...G.crew].sort((a,b)=>b.lv-a.lv)[0];if(b.st.spd+b.st.skl+Math.random()*14>17+G.region*5){addXp(b,70);return`${b.name} wins by a breath. She laughs, bows, and teaches the trick of it. +70 experience.`}b.hp=Math.max(1,b.hp-10);addXp(b,35);return`${b.name} loses, badly, and learns a great deal on the way down. +35 experience, −10 health.`}},
  {t:'Decline, and share a meal instead',f:()=>{give({food:-3,ore:7});return'She talks for six hours and leaves you a spare breastplate. −3 food, +7 ore.'}}]},
 {id:'lib',t:'Falling Library',i:'library',x:()=>'Books are raining past the window. Someone above you is losing a library, slowly, a shelf at a time.',o:[
  {t:'Everyone grab a net',f:()=>{give({insight:18});return'You save sixty-one. Eleven are the same cookbook. +18 insight.'}},
  {t:'Climb up and help them',f:(G,c)=>{give({lumen:-2,insight:9});G.crew.length>1&&allMorale(8);return'You brace their floor with your own beams. They cannot pay you, so they read to you. −2 lumen, +9 insight, and bonds grow.'}}]},
 {id:'ghost',t:'The Empty Ship',i:'engine',x:()=>'A sky-ship hangs perfectly still. Its table is set for dinner, and the soup is hot.',o:[
  {t:'Take the engine and go',f:()=>{give({ore:12,lumen:3});G.hush+=.5;return'+12 ore, +3 lumen. The delay costs you, and the soup is still steaming when you leave.'}},
  {t:'Eat the soup',f:(G,c)=>{if(Math.random()<.6){healAll(12);return'It is excellent soup. Everyone feels better. You wash the bowls, to be polite.'}c.hp=Math.max(1,c.hp-8);return`${c.name} has a very strange night and will not discuss it. −8 health.`}},
  {t:'Leave it be',f:()=>'Some doors are open because someone means to come back.'}]},
 {id:'kids',t:'Paper Birds',i:'bird',x:()=>'Hundreds of folded paper birds drift by, each with a child’s handwriting inside. They are questions, mostly. “Is it dark where you are?”',o:[
  {t:'Answer as many as you can',f:()=>{allMorale(10);return'You write until the ink runs out. “No,” you tell them. “Not here.” Bonds grow.'}},
  {t:'Follow them to their source',f:()=>{give({lumen:5});G.hush+=.4;return'A school on a rock, forty children, one tired teacher and a crate of lumen they insist you take. +5 lumen.'}}]},
 {id:'storm',t:'Lightning Orchard',i:'storm',x:()=>'Trees of glass stand on a black island, and lightning walks between them picking fruit.',o:[
  {t:'Send someone in with a jar',f:(G,c)=>{if(Math.random()<.35+c.st.spd*.035){give({lumen:9});addXp(c,25);return`${c.name} comes back smoking slightly and grinning. +9 lumen.`}c.hp=Math.max(1,c.hp-12);give({lumen:4});return`${c.name} is thrown clear across the orchard. +4 lumen, −12 health.`}},
  {t:'Watch from a distance',f:()=>{give({insight:9});return'You learn a great deal about lightning, chiefly that it is choosy. +9 insight.'}}]},
 {id:'map',t:'The Mapmaker’s Debt',i:'star',x:()=>'A mapmaker’s balloon is caught in your chimney. “I can pay,” she says, “but only in directions.”',o:[
  {t:'Free the balloon',f:()=>{revealSites(5);return'She marks five places on your chart in green ink.'}},
  {t:'Ask her for a shortcut',f:()=>{G.hush-=.6;return'“There’s always one,” she sighs. The Hush falls behind.'}}]},
 {id:'seed',t:'A Seed the Size of a Door',i:'garden',x:()=>'It lands in your courtyard with a thump and begins, faintly, to purr.',o:[
  {t:'Plant it',f:()=>{give({food:22});return'By morning it has fruited, and then politely died. +22 food.'}},
  {t:'Crack it open',f:()=>{give({lumen:4,stone:8});return'The shell is harder than rock, and the middle glows. +4 lumen, +8 stone.'}}]},
 {id:'mirror',t:'The Other Keep',i:'heart',x:c=>`Another island passes at dusk. It is yours. ${c.name} is on the wall over there too, older, waving.`,o:[
  {t:'Wave back',f:(G,c)=>{addXp(c,45);return`The older ${c.name} shouts something. Yours will not say what, but trains until midnight. +45 experience.`}},
  {t:'Signal with lamps',f:()=>{give({insight:16});return'They answer in your own code, with research you have not done yet. +16 insight.'}}]},
 {id:'toll',t:'Raiders at the Rope',i:'war',x:()=>'Three patched ships throw lines over your wall. “It’s a toll,” explains their captain, who has clearly just thought of the word.',o:[
  {t:'Pay them in ore and food',need:G=>G.res.ore>=6&&G.res.food>=6,no:'You need 6 ore and 6 food.',f:()=>{give({ore:-6,food:-6});return'They are so surprised that they give you a receipt.'}},
  {t:'Refuse',fight:'raid',f:()=>'The captain sighs and draws an axe.'}]},
 {id:'well',t:'The Wishing Well',i:'lumen',x:()=>'A well floats by with no ground around it. Far down inside, something glitters.',o:[
  {t:'Throw in 3 lumen',need:G=>G.res.lumen>=3,no:'You need 3 lumen.',f:G=>{give({lumen:-3});const k=Math.random();if(k<.5){give({insight:26});return'The well tells you a secret. +26 insight.'}healAll(99);return'Warm light pours up over the rim. Everyone is fully healed.'}},
  {t:'Climb down and take the coins',f:(G,c)=>{give({coin:22});c.hp=Math.max(1,c.hp-5);return`+22 coin. ${c.name} reports that the well said “rude”.`}}]},
 {id:'song',t:'A Song Nobody Taught You',i:'bond',x:()=>'At dusk the whole crew realises that they are humming the same tune, and that none of them know it.',o:[
  {t:'Sing it properly',f:()=>{allMorale(14);return'It has a verse for each of you. Bonds grow deeply.'}},
  {t:'Write it down',f:()=>{give({insight:12});return'Written out, it is a proof of something. +12 insight.'}}]},
];
const RELICS=['a brass orrery with one planet too many','a child’s wooden sword, worn smooth','a clock that runs only when nobody is watching','a map of a river, labelled “home”','a jar of blue sand that is always warm','a crown made for a very small head','letters tied in red thread, never sent','a key the size of an arm','a painted sun, with a face, laughing'];
const TIPS={
 dig:['Dig','Tap Dig, then drag across rock to mark it. Anyone without a post will go and dig it out.'],
 build:['Build','Rooms are three blocks wide and two tall. Pick one and tap a dug-out space. If the rock is still there, your crew will clear it first.'],
 power:['Power','Every room draws power from the Ember Heart. Tap a room to move power around, as you would aboard a ship under fire.'],
 chart:['The chart','Tap a neighbouring hex to move. Each move costs a lumen and part of a day, and uncovers more of the chart. The dark edge is the Hush. If it catches you, it will raid the keep.'],
 battle:['Battle','Tap a fighter, then a blue tile to move or a red foe to attack. You will see the odds before you commit.'],
 tri:['Weapons','Sword beats axe, axe beats lance, lance beats sword. Arrows shred anything with wings, and lances punish horses, stags and sabre-tooths. Blades are stopped by Defense, magic by Resistance.'],
 mount:['Riders','Horses race over open ground but cannot enter thickets or rubble. Stags run through both. Gryphons and dragons fly over everything, and fear arrows. Every beast has its own gift and its own fear, so tap its name. Build the Stables to train more riders.'],
 magic:['Magic','Black magic hurts, white magic helps. Spells strike Resistance, while blades strike Defense. Each spell can be cast a few times per battle, and stronger ones come with experience. Everyone is born with their own list, and a flame beside a name means a passion for magic: a longer list, with greater spells in it.'],
 jobs:['Jobs','Each person takes the open job with their best priority: 1 first, then 2, then 3. A blank means never. Skills grow with practice.'],
 craft:['Crafting','Place materials on the grid. If the pattern makes something, you learn it for good.'],
 shop:['Shops','Pay in coin, which you win in battles, find in ruins, or get by selling what you can spare. Tap a picture to read about anything before you buy it. A shop stays open after you leave, until the Hush reaches it.'],
 bond:['Bonds','Fighters who end turns close together grow closer. Bonded pairs hit harder and dodge better near each other.'],
};

// ---- jobs, in the order of the priority table
const JOBS={
 dig:{n:'Dig & build',d:'Digs marked rock and raises new rooms.'},grow:{n:'Grow',d:'Tends the Glow Gardens.'},study:{n:'Study',d:'Turns library hours into insight.'},craft:{n:'Craft',d:'Works the Workshop and the Forge.'},
 mend:{n:'Mend',d:'Nurses the wounded in the Infirmary.'},run:{n:'Machines',d:'Runs the Drill and Lumen Still, which make nothing on their own. Tending the Ember Heart gives +1 power, and steering the Wind Engine gives more free moves and slows the Hush.'},watch:{n:'Watch',d:'Someone in the Star Room sees 1 hex further and gives +4 hit in battle. At the Ballista, +4 damage a shot. At the Ward Loom, +3 barrier for everyone.'},train:{n:'Train',d:'Gains experience in the Drill Yard.'}};
const JOBK=Object.keys(JOBS);
const ADJ={garden:'hearth',library:'star',forge:'drill',infirmary:'garden',barracks:'forge',still:'engine',workshop:'forge',star:'library',drill:'forge',engine:'still'}; // +20% beside
// ---- crafting. Patterns are 3x3; letters are materials
const MATK={S:'stone',O:'ore',L:'lumen',F:'food',G:'gloam'};
const RESN={coin:['Coin','Old gold pieces with the sun stamped on them. Everyone still takes them. Win battles, search ruins and sell what you can spare, then spend it at havens and trading ships.'],food:['Food','Everyone eats half a portion a day. When it runs out, people go hungry and stop healing.'],stone:['Stone','Dug from the island. Every room is made of it.'],ore:['Ore','Copper-bright metal for machines and weapons. Look for orange veins.'],lumen:['Lumen','Solid light. It fuels every move on the chart and the finest work.'],gloam:['Gloam','What the Hushed leave behind when they fall. Useless alone, strange in the right recipe.'],insight:['Insight','Understanding. It flows into whatever you are researching.']};
const ITEMS={
 poultice:{n:'Poultice',k:'use',pat:'.F.FSF...',d:'Heals 14 health to you or a neighbour.',w:6,know:1,c:'green'},
 flask:{n:'Fire Flask',k:'use',pat:'.O.OLO.S.',d:'Thrown up to 3 tiles. 12 damage to the target and everything beside it.',w:9,know:1,c:'ember'},
 smoke:{n:'Smoke Pot',k:'use',pat:'.S.SGS...',d:'You and neighbours gain +40 avoid for a turn.',w:7,c:'stone'},
 oil:{n:'Hushbane Oil',k:'use',pat:'.G.FLF.S.',d:'+6 damage on your attacks for 3 turns.',w:8,c:'purple'},
 bread:{n:'Hearth Bread',k:'keep',pat:'...FFF.S.',d:'Eaten together, right away. Everyone heals 6 and bonds grow.',w:5,c:'gold'},
 band:{n:'Iron Band',k:'charm',pat:'.O.O.O.O.',d:'+2 Defense.',st:{def:2},w:10,know:1,c:'steel'},
 pendant:{n:'Lumen Pendant',k:'charm',pat:'O.O.L....',d:'+3 Resistance.',st:{res:3},w:10,c:'frost'},
 loop:{n:'Hunter’s Loop',k:'charm',pat:'.O.O.OF.F',d:'+3 Skill.',st:{skl:3},w:12,c:'copper'},
 knot:{n:'Swift Knot',k:'charm',pat:'F.F.L.F.F',d:'+3 Speed.',st:{spd:3},w:14,c:'teal'},
 heart:{n:'Heartstone',k:'charm',pat:'.L.LFL.S.',d:'+7 Health.',st:{hp:7},w:14,c:'red'},
 fang:{n:'Gloam Fang',k:'charm',pat:'.G.GOG.G.',d:'+4 Power, −2 Resistance.',st:{pow:4,res:-2},w:16,c:'purple'},
 boots:{n:'Feather Boots',k:'charm',pat:'G.GF.FO.O',d:'+1 movement.',mov:1,w:18,c:'white'},
 hook:{n:'Climber’s Hook',k:'charm',pat:'OO..O.OO.',d:'Rough ground never slows you.',climb:1,w:12,c:'iron'},
 lamp:{n:'Miner’s Lamp',k:'charm',pat:'.O.OLOSSS',d:'Digs 50% faster.',work:{dig:1.5},w:12,c:'gold'},
 lens:{n:'Scholar’s Lens',k:'charm',pat:'OL.LO...S',d:'Studies 40% faster.',work:{study:1.4},w:12,c:'blue'},
 mirror:{n:'Sunward Mirror',k:'charm',pat:'LOLOGOLOL',d:'+5 Resistance, +3 Defense.',st:{res:5,def:3},w:26,c:'gold'},
 crown:{n:'Ember Crown',k:'charm',pat:'LGLOLOOOO',d:'+2 to everything.',st:{hp:2,pow:2,skl:2,spd:2,def:2,res:2},w:34,c:'ember'},
};
// ---- the chart: terrain, sites and wonders
const HEXT={o:{n:'Open sky',d:'Clear air. An ordinary move.',c:1},c:{n:'Cloudbank',d:'Slow and blind. Costs 2 lumen, and hides what is behind it.',c:2},s:{n:'Thunderhead',d:'Lightning. Someone will be hurt passing through, but there is often lumen in it.',c:1},u:{n:'Updraft',d:'A rising wind. Moving here is free.',c:0}};
const SITES={
 fight:{n:'Hushed patrol',d:'A small island with something walking on it. Winning brings ore, lumen and gloam.'},nest:{n:'Hush nest',d:'A hard fight against a captain. Rich rewards.'},rescue:{n:'Signal fire',d:'Somebody is alive down there, and not alone. Reach them in time and they will join you.'},
 event:{n:'Something odd',d:'It could be anything. It usually is.'},haven:{n:'Haven',d:'A living town with every kind of shop, and a bed for the night.'},rock:{n:'Drifting rock',d:'Unclaimed land. Graft it to the underside of your island for more room to dig.'},
 ruin:{n:'Old-world ruin',d:'Broken towers from before. Search them for insight and forgotten recipes.'},gate:{n:'The Gate',d:'The only way out of this region, and something is guarding it.'},wonder:{n:'Wonder',d:'There is only one of these in all the sky.'}};
// ---- shops. A haven has every counter; a trading ship has the ones it cares about. Prices are in coin
const COUNTERS={supply:{n:'Supplies',i:'food',d:'food, stone, ore, lumen, healing and embers'},arms:{n:'Arms',i:'sword',d:'finished weapons, charms and battle supplies'},folk:{n:'Recruits',i:'person',d:'people looking for a home'},curio:{n:'Curios',i:'star',d:'recipes, maps, tonics, lessons and room upgrades'}};
const SHOPS={
 haven:{n:'Haven',c:['supply','arms','folk','curio'],a:['red','cream'],l:'Lamps, music, somebody frying onions. “Coin on the counter, boots off the rug.”'},
 smith:{n:'Anvil & Daughter',c:['arms','supply'],a:['steel','red'],l:'“Dad made half of these. The good half is mine.”'},
 hire:{n:'The Open Hand',c:['folk','supply'],a:['teal','cream'],l:'“Everybody aboard is running from something or to something. We do not ask which.”'},
 odd:{n:'Livia’s Curiosities',c:['curio','supply'],a:['purple','gold'],l:'“That one bites. That one sings. That one I am not allowed to sell you, so be quick.”'},
 bazaar:{n:'The Grand Bazaar',c:['arms','folk','curio','supply'],a:['gold','crimson'],l:'Forty stalls lashed to one very tired balloon. Everyone shouts their prices at once.'}};
const WORTH={food:.9,stone:.65,ore:1.4,lumen:2.7,gloam:7}; // coin for one, at the counter
const TONIC={hp:['Dragon Broth',6],pow:['Giant’s Mustard',2],skl:['Steady Tea',2],spd:['Quicksilver Honey',2],def:['Oak Resin',2],res:['Moonwater',2]};
const WONDERS={
 falls:{n:'The Standing Waterfall',d:'It pours upward, from nothing, into nothing. The water is delicious.',b:'+2 food a day, forever.'},
 stairs:{n:'The Giant’s Staircase',d:'Nine hundred steps, each as tall as a house. Whoever built them was in a hurry.',b:'Digging is 20% faster.'},
 swords:{n:'The Orchard of Swords',d:'Thousands of blades planted hilt-up in neat rows. Someone waters them.',b:'+1 Power to everyone.'},
 tree:{n:'The Library Tree',d:'Its leaves are pages. In autumn it must be unbearable.',b:'+15% research.'},
 moon:{n:'The Drowned Moon',d:'It is smaller than you expected, and it is asleep.',b:'+0.6 lumen a day.'},
 giant:{n:'The Sleeping Colossus',d:'Moss to the shoulders. It has a birds’ nest in one hand, and is holding very still for it.',b:'+1 Defense to everyone.'},
 storm:{n:'The Cradle of Storms',d:'All weather is born here, squalling.',b:'+1 Speed to everyone.'},
 hearth:{n:'The First Hearth',d:'A ring of stones, still warm. Somebody once decided not to be alone.',b:'Bonds grow 25% faster.'},
 bell:{n:'The Bell of the World',d:'It rang once, on the day the ground fell. The air around it still trembles.',b:'+5 hit in battle.'},
 choir:{n:'The Glass Choir',d:'Tall panes that sing when light touches them. The dark will not come near.',b:'+1 Resistance to everyone.'},
};
const WONDK=Object.keys(WONDERS);
