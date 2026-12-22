/* Campania: 12 comenzi + generatorul de comenzi-surpriză. Grila are 14 × 9 pătrate. */
(function(root){
'use strict';
const col=(x,a=0,b=8)=>{const r=[];for(let y=a;y<=b;y++)r.push([x,y]);return r;};
const LEVELS=[
{id:1,icon:'🧸',coins:40,rival:46,cheap:20,parts:['belt'],
 name:['Prima bandă','The First Conveyor'],
 story:['Ursuleții sunt gata, dar sania e tocmai în celălalt colț al halei, iar cutiile stau în drum.','The teddies are ready, but the sleigh is in the far corner of the hall and crates are in the way.'],
 goal:['Du 6 ursuleți la sanie, ocolind stivele de cutii.','Bring 6 teddies to the sleigh, going around the stacked crates.'],
 know:['O bandă transportoare e o buclă de cauciuc trasă de role. Cu cât drumul e mai scurt, cu atât costă mai puțin și cadourile ajung mai repede.','A conveyor is a loop of rubber pulled by rollers. A shorter route costs less and gets presents there sooner.'],
 hints:[['Alege „Bandă” și trage cu mouse-ul pe podea: banda se desenează singură.','Pick “Conveyor” and drag across the floor: the belt draws itself.'],['Săgețile de pe bandă arată încotro merg cadourile. Ultima săgeată trebuie să intre în sanie.','The arrows show where presents travel. The last arrow must point into the sleigh.'],['Există două drumuri: pe sus și pe jos. Numără pătratele fiecăruia înainte să construiești.','There are two routes, top and bottom. Count the squares of each before you build.']],
 sources:[{x:0,y:4,interval:3,seq:['teddy/red','teddy/green']}],docks:[{x:13,y:6,need:6,m:{kind:'teddy'}}],
 crates:[...col(6,1,6),...col(9,5,8)],
 sol:[['belt',1,4,'EEEESSSEEENNNEEESSEE']]},

{id:2,icon:'🎁',coins:60,rival:52,cheap:33,parts:['belt','fast','wrap','bow'],
 name:['Atelierul de ambalat','The Wrapping Room'],
 story:['Copiii din Bristol vor surprize adevărate: nimeni nu are voie să vadă jucăria înainte de Crăciun!','Children in Bristol want real surprises: nobody may see the toy before Christmas!'],
 goal:['Trimite 7 cadouri împachetate și cu fundă.','Send 7 presents, wrapped and with a bow.'],
 know:['Într-o fabrică, ordinea operațiilor contează. Funda se leagă peste hârtie, deci mașina de fundă vine după cea de ambalat.','In a factory the order of operations matters. The bow goes over the paper, so the bow machine comes after the wrapper.'],
 hints:[['Mașinile au o intrare în spate și o ieșire în față. Rotește-le cu tasta R.','Machines take presents in at the back and out at the front. Rotate with R.'],['Dacă funda e pusă prima, nu are de ce să se prindă.','If the bow comes first there is nothing to tie it to.'],['Bandă → ambalat → fundă → sanie.','Conveyor → wrapper → bow → sleigh.']],
 sources:[{x:0,y:3,interval:3,seq:['ball/blue','teddy/red']}],docks:[{x:13,y:5,need:7,m:{wrapped:true,bow:true}}],
 crates:[[5,4],[5,5],[9,2],[9,3],[8,7]],
 sol:[['belt',1,3,'EE'],['wrap',3,3],['belt',4,3,'EEESSE'],['bow',8,5],['belt',9,5,'EEEE']]},

{id:3,icon:'🚦',coins:75,rival:66,cheap:43,parts:['belt','fast','wrap','bow','sensor'],
 name:['Senzorul care gândește','The Thinking Sensor'],
 story:['Sania de sus pleacă în Scoția și vrea doar cadouri roșii. Sania de jos pleacă în Țara Galilor cu cele verzi.','The top sleigh flies to Scotland and only wants red presents. The bottom one takes green ones to Wales.'],
 goal:['6 cadouri roșii sus și 6 verzi jos, toate împachetate.','6 red presents to the top and 6 green to the bottom, all wrapped.'],
 know:['Un robot nu ghicește: urmează o regulă. DACĂ e roșu, ATUNCI la stânga, ALTFEL la dreapta. Așa gândește orice program.','A robot does not guess: it follows a rule. IF it is red THEN go left, ELSE go right. That is how every program thinks.'],
 hints:[['Apasă pe senzor ca să îi scrii regula.','Click the sensor to write its rule.'],['„Stânga” înseamnă stânga cadoului care merge înainte.','“Left” means the left of the present as it moves forward.'],['E mai ieftin să ambalezi înainte de sortare: îți ajunge o singură mașină.','Wrap before you sort and you only need one machine.']],
 sources:[{x:0,y:4,interval:2.6,seq:['teddy/red','ball/green','ball/red','ball/red','teddy/green','teddy/green']}],
 docks:[{x:13,y:2,need:6,m:{color:'red',wrapped:true}},{x:13,y:6,need:6,m:{color:'green',wrapped:true}}],crates:[[8,4],[9,4],[8,3],[8,5]],
 sol:[['belt',1,4,'E'],['wrap',2,4],['belt',3,4,'E'],['sensor',4,4,'E',{attr:'color',val:'red',yes:'L',no:'R'}],['belt',4,3,'NEEEEEEEEE'],['belt',4,5,'SEEEEEEEEE']]},

{id:4,icon:'🛷',coins:110,rival:76,cheap:67,parts:['belt','fast','wrap','bow','sensor'],
 name:['Trei sănii, două reguli','Three Sleighs, Two Rules'],
 story:['Trei sănii așteaptă, fiecare cu altă cerere. Un senzor știe să răspundă doar DA sau NU.','Three sleighs are waiting, each with its own request. One sensor can only answer YES or NO.'],
 goal:['Roșu: ambalat și cu fundă. Verde: ambalat. Mingile albastre: neambalate!','Red: wrapped with a bow. Green: wrapped. Blue balls: not wrapped!'],
 know:['Cu un răspuns DA/NU alegi între 2 drumuri. Pentru 3 drumuri ai nevoie de 2 întrebări puse una după alta. Se numește arbore de decizie.','One YES/NO answer picks between 2 paths. For 3 paths you need 2 questions in a row. This is a decision tree.'],
 hints:[['Ce sanie poate fi servită prima, fără ambalare?','Which sleigh can be served first, without wrapping?'],['Scoate mingile albastre înainte de mașina de ambalat.','Take the blue balls out before the wrapping machine.'],['Al doilea senzor separă roșu de verde după ambalare. Funda stă doar pe drumul roșu.','The second sensor splits red and green after wrapping. The bow machine sits only on the red path.']],
 sources:[{x:0,y:4,interval:2.3,seq:['teddy/red','ball/blue','teddy/green','ball/blue','teddy/green','teddy/red']}],
 docks:[{x:13,y:1,need:6,m:{color:'red',wrapped:true,bow:true}},{x:13,y:4,need:6,m:{color:'green',wrapped:true}},{x:13,y:7,need:6,m:{color:'blue',plain:true}}],crates:[[8,2],[8,3],[8,5],[8,6]],
 sol:[['belt',1,4,'E'],['sensor',2,4,'E',{attr:'color',val:'blue',yes:'R',no:'F'}],['belt',2,5,'SSEEEEEEEEEEE'],['wrap',3,4],['belt',4,4,'E'],['sensor',5,4,'E',{attr:'color',val:'red',yes:'L',no:'F'}],['belt',5,3,'NNEE'],['bow',7,1],['belt',8,1,'EEEEE'],['belt',6,4,'EEEEEEE']]},

{id:5,icon:'⚖️',coins:60,rival:68,cheap:43,parts:['belt','fast','lever'],
 name:['Balanța fără curent','The Balance With No Power'],
 story:['Un ren curios a ros cablul senzorilor. Spiridușul-șef scoate din pod o invenție de acum 2 000 de ani: pârghia.','A curious reindeer chewed the sensor cable. The chief elf brings down a 2,000-year-old invention: the lever.'],
 goal:['Sortează după masă, doar cu balanțe: mingi (1 kg), trenuri (4 kg), căluți (12 kg).','Sort by mass using only balances: balls (1 kg), trains (4 kg), horses (12 kg).'],
 know:['Balanța compară masă × distanță pe fiecare parte. Cadoul stă la 2 pași de pivot, iar greutatea de 2 kg stă la distanța pe care o alegi tu.','A balance compares mass × distance on each side. The present sits 2 steps from the pivot; the 2 kg weight sits at the distance you choose.'],
 hints:[['Calculează: un tren de 4 kg face 4 × 2 = 8. Unde pui greutatea ca să faci mai puțin de 8?','Work it out: a 4 kg train makes 4 × 2 = 8. Where do you put the weight to make less than 8?'],['Balanța se înclină doar dacă partea cadoului e mai mare. La egalitate, cadoul merge înainte.','It only tips when the present’s side is bigger. If they are equal the present goes straight on.'],['Prima balanță scoate căluții (greutatea la 4–11), a doua scoate trenurile (greutatea la 1–3).','The first balance removes horses (weight at 4–11), the second removes trains (weight at 1–3).']],
 sources:[{x:0,y:4,interval:1.9,seq:['ball/red','train/green','horse/gold','train/blue','ball/green','horse/red']}],
 docks:[{x:13,y:1,need:7,m:{kind:'train'}},{x:13,y:4,need:7,m:{kind:'ball'}},{x:13,y:7,need:7,m:{kind:'horse'}}],crates:[[7,2],[7,3],[7,5],[7,6]],
 sol:[['belt',1,4,'E'],['lever',2,4,'E',{d:8,side:'R'}],['belt',2,5,'SSEEEEEEEEEEE'],['belt',3,4,'E'],['lever',4,4,'E',{d:3,side:'L'}],['belt',4,3,'NNEEEEEEEEE'],['belt',5,4,'EEEEEEEE']]},

{id:6,icon:'🦾',coins:95,rival:58,cheap:52,parts:['belt','fast','wrap','bow','sensor','lever','arm'],
 name:['Peste râul înghețat','Across the Frozen Stream'],
 story:['Un pârâu înghețat taie hala în două. Pe gheață nu se pot monta benzi, dar un braț robotic ajunge dincolo.','A frozen stream cuts the hall in two. Belts cannot stand on ice, but a robot arm can reach across.'],
 goal:['5 ursuleți sus și 5 roboți jos, toți împachetați.','5 teddies to the top and 5 robots to the bottom, all wrapped.'],
 know:['Cu cât brațul se întinde mai departe, cu atât poate ridica mai puțin. Regula lui: masă × distanță ≤ 12.','The further an arm reaches, the less it can lift. Its rule: mass × reach ≤ 12.'],
 hints:[['Un robot are 6 kg. La distanța 2: 6 × 2 = 12, exact la limită!','A robot is 6 kg. At reach 2: 6 × 2 = 12, right on the limit!'],['Brațul lasă cadoul la 2 pătrate în față. Acolo trebuie să fie o bandă.','The arm drops the present 2 squares ahead. A belt must be waiting there.'],['Treci tot cu un singur braț și sortează pe malul celălalt.','Move everything with one arm and sort on the other bank.']],
 sources:[{x:0,y:4,interval:3,seq:['teddy/red','robot/blue','robot/green','teddy/gold']}],
 docks:[{x:13,y:2,need:5,m:{kind:'teddy',wrapped:true}},{x:13,y:6,need:5,m:{kind:'robot',wrapped:true}}],ice:col(7),crates:[[11,4]],
 sol:[['belt',1,4,'E'],['wrap',2,4],['belt',3,4,'EEE'],['arm',6,4,'E',{reach:2}],['belt',8,4,'E'],['sensor',9,4,'E',{attr:'kind',val:'teddy',yes:'L',no:'R'}],['belt',9,3,'NEEEE'],['belt',9,5,'SEEEE']]},

{id:7,icon:'🏗️',coins:110,rival:98,cheap:45,parts:['belt','fast','sensor','lever','arm','crane'],
 name:['Puterea scripeților','Pulley Power'],
 story:['Căluții de lemn și casele de păpuși sunt uriașe, iar gheața e acum lată de două pătrate. Brațul robotic nu mai face față.','Rocking horses and dolls’ houses are huge and the ice is now two squares wide. The robot arm cannot cope.'],
 goal:['5 căluți (12 kg), 5 case (18 kg) și 5 mingi (1 kg), fiecare la sania ei.','5 horses (12 kg), 5 houses (18 kg) and 5 balls (1 kg), each to its own sleigh.'],
 know:['Motorul macaralei trage cu cel mult 60 N. Un cadou de 12 kg apasă cu 120 N. Cu 2 fire de sfoară, greutatea se împarte la 2. Prețul: ridică mai încet.','The crane’s motor pulls with at most 60 N. A 12 kg present weighs 120 N. With 2 strands of rope the weight is shared by 2. The price: it lifts more slowly.'],
 hints:[['Greutatea în newtoni = kilograme × 10. O casă: 18 × 10 = 180 N.','Weight in newtons = kilograms × 10. A house: 18 × 10 = 180 N.'],['180 : 60 = 3 fire pentru casă. Câte pentru căluț?','180 ÷ 60 = 3 strands for a house. How many for a horse?'],['O singură macara cu 3 fire duce orice. Două macarale diferite costă mai mult, dar merg mai repede.','One crane with 3 strands lifts everything. Two different cranes cost more but work faster.']],
 sources:[{x:0,y:4,interval:3,seq:['horse/gold','house/red','ball/blue']}],
 docks:[{x:13,y:1,need:5,m:{kind:'horse'}},{x:13,y:4,need:5,m:{kind:'ball'}},{x:13,y:7,need:5,m:{kind:'house'}}],ice:[...col(6),...col(7)],crates:[],
 sol:[['belt',1,4,'EEEE'],['crane',5,4,'E',{ropes:3,reach:3}],['belt',8,4,'E'],['lever',9,4,'E',{d:15,side:'R'}],['belt',9,5,'SSEEEE'],['belt',10,4,'E'],['lever',11,4,'E',{d:5,side:'L'}],['belt',11,3,'NNEE'],['belt',12,4,'E']]},

{id:8,icon:'🍾',coins:150,rival:54,cheap:92,parts:['belt','fast','wrap','bow','split','sensor'],
 name:['Gâtul sticlei','The Bottleneck'],
 story:['Jucăriile vin una după alta, dar mașina de ambalat e lentă și se face coadă până la ușă. Fabrica rivală râde de noi!','Toys arrive one after another but the wrapper is slow and the queue reaches the door. The rival factory is laughing at us!'],
 goal:['20 de cadouri cu hârtie și fundă, mai repede decât rivalii.','20 presents with paper and a bow, faster than the rivals.'],
 know:['O linie merge doar atât de repede cât mașina ei cea mai lentă. Acel loc se numește „gâtul sticlei”. Soluția: mai multe mașini în paralel.','A line only runs as fast as its slowest machine. That spot is called the bottleneck. The fix: several machines in parallel.'],
 hints:[['Rulează o linie simplă și apasă 🔥: pătratele roșii arată unde stau cadourile la coadă.','Run a simple line and press 🔥: red squares show where presents queue.'],['Un cadou iese la fiecare 1,1 s, dar ambalarea ține cam 3,2 s. De câte mașini ai nevoie?','A present comes out every 1.1 s but wrapping takes about 3.2 s. How many machines do you need?'],['Divizorul 1 : 2 trimite o treime înainte și două treimi în lateral. Pune apoi un divizor 1 : 1.','A 1 : 2 splitter sends one third straight on and two thirds sideways. Then add a 1 : 1 splitter.']],
 sources:[{x:0,y:4,interval:1.1,seq:['ball/red','teddy/blue','ball/green']}],docks:[{x:13,y:4,need:20,m:{wrapped:true,bow:true}}],crates:[[9,2],[9,6]],
 sol:[['belt',1,4,'E'],['split',2,4,'E',{a:1,b:2,side:'R'}],['belt',2,5,'S'],['split',2,6,'S',{a:1,b:1,side:'L'}],['belt',2,7,'SE'],['belt',3,8,'E'],['wrap',4,8],['bow',5,8],['belt',6,8,'NNNN'],['belt',3,6,'E'],['wrap',4,6],['bow',5,6],['belt',3,4,'E'],['wrap',4,4],['bow',5,4],['belt',6,4,'EEEEEEE']]},

{id:9,icon:'🚂',coins:140,rival:64,cheap:75,parts:['belt','fast','wrap','bow','sensor','split','paint','asm'],
 name:['Fabrica de trenuri','The Train Works'],
 story:['Dintr-o ușă vin locomotive fără roți, din cealaltă vin seturi de roți. Trebuie să se întâlnească la timp.','Engines without wheels come through one door and wheel sets through the other. They must meet on time.'],
 goal:['5 trenuri roșii în hârtie verde și 5 trenuri albastre în hârtie aurie.','5 red trains in green paper and 5 blue trains in gold paper.'],
 know:['Stația de asamblare lucrează cu ȘI: pornește doar când are locomotivă ȘI roți. Dacă lipsește una, toată linia așteaptă.','The assembly station works with AND: it starts only with an engine AND wheels. If one is missing the whole line waits.'],
 hints:[['Stația primește piese din spate și din lateral. Adu piesele pe două benzi diferite.','The station takes parts from the back and the sides. Bring them on two different belts.'],['O mașină de ambalat are o singură culoare de hârtie. Câte mașini îți trebuie?','A wrapper holds one paper colour. How many wrappers do you need?'],['Asamblează → sortează după culoare → ambalează pe fiecare drum separat.','Assemble → sort by colour → wrap on each separate path.']],
 sources:[{x:0,y:2,interval:3,seq:['body/red','body/blue']},{x:0,y:6,interval:3,seq:['wheels/gold']}],
 docks:[{x:13,y:2,need:5,m:{kind:'train',color:'red',wrapped:true,paper:'green'}},{x:13,y:6,need:5,m:{kind:'train',color:'blue',wrapped:true,paper:'gold'}}],crates:[[9,4],[10,4]],
 sol:[['belt',1,2,'EESS'],['belt',1,6,'EENN'],['asm',3,4],['belt',4,4,'E'],['sensor',5,4,'E',{attr:'color',val:'red',yes:'L',no:'R'}],['belt',5,3,'NE'],['wrap',7,2,'E',{paper:'green'}],['belt',6,2,'E'],['belt',8,2,'EEEEE'],['belt',5,5,'SE'],['wrap',7,6,'E',{paper:'gold'}],['belt',6,6,'E'],['belt',8,6,'EEEEE']]},

{id:10,icon:'🔍',coins:130,rival:95,cheap:50,parts:['belt','fast','wrap','bow','sensor','lever','split','repair','bin'],faults:[22,58],
 name:['Controlul calității','Quality Control'],
 story:['Unele jucării au căzut de pe raft și sunt stricate. În plus, mașinile sunt obosite și se pot defecta oricând.','Some toys fell off the shelf and are broken. The machines are tired too and may fail at any moment.'],
 goal:['8 roșii sus și 8 verzi jos, împachetate și fără nicio jucărie stricată.','8 red to the top and 8 green to the bottom, wrapped, with no broken toy.'],
 know:['Un defect găsit devreme costă puțin. Dacă jucăria stricată e deja împachetată, repararea nu mai e posibilă. Verifică întâi, ambalează apoi.','A fault found early costs little. Once a broken toy is wrapped it cannot be repaired. Inspect first, wrap second.'],
 hints:[['Senzorul are și raze X: alege regula „stricat”.','The sensor also has X-rays: choose the “broken” rule.'],['Poți repara (12 monede, mai multe cadouri) sau recicla (2 monede, cadouri pierdute). Ce merită?','You can repair (12 coins, more presents) or recycle (2 coins, lost presents). Which is worth it?'],['Când o mașină scoate fum, apasă pe ea și citește simptomele cu grijă.','When a machine smokes, click it and read the symptoms carefully.']],
 sources:[{x:0,y:4,interval:2.4,seq:['teddy/red','ball/green','teddy/green!','ball/red','teddy/red!','teddy/green','ball/red','ball/green']}],
 docks:[{x:13,y:2,need:8,m:{color:'red',wrapped:true}},{x:13,y:6,need:8,m:{color:'green',wrapped:true}}],crates:[[8,4],[9,4]],
 sol:[['belt',1,4,'E'],['sensor',2,4,'E',{attr:'broken',yes:'R',no:'F'}],['bin',2,5],['belt',3,4,'E'],['wrap',4,4],['belt',5,4,'E'],['sensor',6,4,'E',{attr:'color',val:'red',yes:'L',no:'R'}],['belt',6,3,'NEEEEEEE'],['belt',6,5,'SEEEEEEE']]},

{id:11,icon:'⚡',coins:210,rival:72,cheap:152,power:160,parts:['belt','fast','wrap','bow','sensor','lever','split','paint','arm','crane'],
 name:['Siguranța de 16 kW','The 16 kW Fuse'],
 story:['Viscolul a rupt un cablu. Avem doar 16 kW: dacă pornim prea multe mașini, sare siguranța și rămânem pe întuneric.','The blizzard snapped a cable. We only have 16 kW: switch on too many machines and the fuse blows.'],
 goal:['4 roboți roșii cu fundă, 4 roboți aurii și 4 căluți, toți ambalați. Roboții vin nevopsiți!','4 red robots with bows, 4 gold robots and 4 horses, all wrapped. Robots arrive unpainted!'],
 know:['Puterile mașinilor se adună. Un inginer bun întreabă: pot face același lucru cu mai puțină energie? Balanța cu pârghie consumă 0 kW.','Machine powers add up. A good engineer asks: can I do the same job with less energy? The lever balance uses 0 kW.'],
 hints:[['Un braț consumă 2 kW, o macara doar 1,2 kW.','An arm uses 2 kW, a crane only 1.2 kW.'],['Căluțul are 12 kg, robotul 6 kg. O balanță îi separă fără curent.','The horse is 12 kg, the robot 6 kg. A balance splits them with no power.'],['Roboții albi sunt identici, deci un divizor 1 : 1 îi împarte la cele două vopsitorii.','White robots are identical, so a 1 : 1 splitter shares them between two paint shops.']],
 sources:[{x:0,y:4,interval:2.6,seq:['robot/white','horse/red','robot/white']}],
 docks:[{x:13,y:1,need:4,m:{kind:'robot',color:'red',wrapped:true,bow:true}},{x:13,y:4,need:4,m:{kind:'robot',color:'gold',wrapped:true}},{x:13,y:7,need:4,m:{kind:'horse',wrapped:true}}],ice:col(10),crates:[],
 sol:[['belt',1,4,'E'],['lever',2,4,'E',{d:8,side:'R'}],['belt',2,5,'SSEE'],['wrap',5,7],['belt',4,7,'E'],['belt',6,7,'EEE'],['crane',9,7,'E',{ropes:2,reach:2}],['belt',11,7,'EE'],
  ['split',3,4,'E',{a:1,b:1,side:'L'}],['belt',3,3,'NNEE'],['paint',5,1,'E',{color:'red'}],['wrap',6,1],['bow',7,1],['belt',8,1,'E'],['crane',9,1,'E',{ropes:1,reach:2}],['belt',11,1,'EE'],
  ['belt',4,4,'E'],['paint',5,4,'E',{color:'gold'}],['wrap',6,4],['belt',7,4,'EE'],['crane',9,4,'E',{ropes:1,reach:2}],['belt',11,4,'EE']]},

{id:12,icon:'🎅',coins:260,rival:108,cheap:155,faults:[30,75,120],parts:['belt','fast','wrap','bow','sensor','lever','split','paint','repair','asm','arm','crane','bin'],
 name:['24 decembrie, ora 23:00','24 December, 11 p.m.'],
 story:['Ultima oră. Trei uși, patru sănii, un râu înghețat și un ren nerăbdător. Totul depinde de inginera-șefă: tu!','The last hour. Three doors, four sleighs, a frozen stream and an impatient reindeer. It all depends on the chief engineer: you!'],
 goal:['Citește cererea fiecărei sănii și umple-le pe toate patru.','Read what each sleigh asks for and fill all four.'],
 know:['Problemele mari se rezolvă bucată cu bucată. Construiește o linie, testeaz-o, apoi treci la următoarea.','Big problems are solved piece by piece. Build one line, test it, then move to the next.'],
 hints:[['Începe cu trenurile: locomotivă ȘI roți, apoi hârtie aurie și macaraua.','Start with trains: engine AND wheels, then gold paper and the crane.'],['La ușa de jos vin căluți, ursuleți buni și ursuleți stricați. O balanță și un senzor cu raze X îi separă.','The bottom door gives horses, good teddies and broken teddies. A balance and an X-ray sensor separate them.'],['Gheața e lată de 2 pătrate, deci macaralele au nevoie de distanța 3. Sortează roșu/verde pe malul celălalt.','The ice is 2 squares wide, so cranes need reach 3. Sort red/green on the far bank.']],
 sources:[{x:0,y:2,interval:3.6,seq:['body/red']},{x:0,y:4,interval:3.6,seq:['wheels/gold']},{x:0,y:7,interval:2.6,seq:['teddy/red','horse/gold','teddy/green','teddy/red!','teddy/green','teddy/red']}],
 docks:[{x:13,y:1,need:6,m:{kind:'train',wrapped:true,paper:'gold'}},{x:13,y:3,need:6,m:{kind:'teddy',color:'red',wrapped:true,bow:true}},{x:13,y:5,need:6,m:{kind:'teddy',color:'green',wrapped:true}},{x:13,y:7,need:5,m:{kind:'horse',plain:true}}],ice:[...col(8),...col(9)],crates:[],
 sol:[['belt',1,2,'EE'],['belt',1,4,'EENN'],['asm',3,2],['belt',4,2,'E'],['wrap',5,2,'E',{paper:'gold'}],['belt',6,2,'E'],['crane',7,2,'E',{ropes:1,reach:3}],['belt',10,2,'ENEE'],
  ['belt',1,7,'E'],['lever',2,7,'E',{d:8,side:'R'}],['belt',2,8,'EEEEE'],['crane',7,8,'E',{ropes:2,reach:3}],['belt',10,8,'EENE'],['sensor',3,7,'E',{attr:'broken',yes:'L',no:'F'}],['bin',3,6],['belt',4,7,'E'],['wrap',5,7],['belt',6,7,'E'],['crane',7,7,'E',{ropes:1,reach:3}],['belt',10,7,'NNE'],['sensor',11,5,'E',{attr:'color',val:'red',yes:'L',no:'F'}],['belt',11,4,'NE'],['bow',12,3],['belt',12,5,'E']]}
];

/* ——— Comenzi-surpriză: fiecare număr dă mereu aceeași comandă ——— */
function rng(a){return ()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function surprise(diff,seed){
  const R=rng(seed*97+diff*7919+13),pick=a=>a[Math.floor(R()*a.length)],shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const n=[2,2,3,3,4][diff-1],rows={2:[2,6],3:[1,4,7],4:[1,3,5,7]}[n];
  const cols=shuf(['red','green','blue','gold']),kinds=shuf(diff<3?['ball','teddy','train']:['ball','teddy','train','robot','horse','house']);
  const byKind=R()<.5, need=[5,6,6,7,7][diff-1], docks=[],seq=[];
  for(let i=0;i<n;i++){
    const m={},k=byKind?kinds[i]:pick(kinds.slice(0,3)),c=byKind?pick(cols):cols[i];
    if(byKind)m.kind=k;else m.color=c;
    if(R()<.7){m.wrapped=true;if(diff>1&&R()<.5)m.bow=true;if(diff>3&&R()<.5)m.paper=pick(['green','gold','blue']);}
    docks.push({x:13,y:rows[i],need,m});seq.push(k+'/'+c,k+'/'+c);
  }
  if(diff>2)seq.push(seq[Math.floor(R()*seq.length)]+'!');
  const w=diff<3?0:diff<5?1+(R()<.4?1:0):2,ix=6+Math.floor(R()*3),ice=[];for(let i=0;i<w;i++)ice.push(...col(ix+i));
  const crates=[];if(!w)for(let i=0;i<4+diff;i++){const x=5+Math.floor(R()*6),y=Math.floor(R()*9);if(!rows.includes(y)&&y!==4&&!crates.some(q=>q[0]===x&&q[1]===y))crates.push([x,y]);}
  const interval=[2.8,2.6,2.4,2.4,2.2][diff-1],tot=need*n;
  return {id:'S'+diff+'-'+seed,surprise:true,diff,seed,icon:'🎲',coins:[110,140,210,250,300][diff-1],cheap:[60,75,138,145,185][diff-1],
    rival:Math.round(30+tot*(3.3+(diff>2?.7:0))),faults:diff>3?[35,80]:diff>2?[45]:null,
    parts:['belt','fast','wrap','bow','sensor','lever','split','paint','repair','arm','crane','bin'],
    name:['Comanda-surpriză nr. '+seed,'Surprise order no. '+seed],
    story:['O scrisoare sosită în ultima clipă! Nimeni nu a mai construit vreodată fabrica asta.','A last-minute letter! Nobody has ever built this factory before.'],
    goal:['Citește cererile săniilor și proiectează singură totul.','Read the sleigh requests and design everything yourself.'],
    know:['Fă întâi un plan pe hârtie: ce separ prima dată? Ce mașină va fi cea mai lentă?','Make a plan on paper first: what do I separate first? Which machine will be the slowest?'],
    hints:[['Uită-te ce este diferit între sănii: culoarea sau felul jucăriei?','What differs between the sleighs: colour or kind of toy?'],['Dacă toate cer hârtie, ambalează înainte de sortare.','If they all want paper, wrap before you sort.'],['Jucăriile stricate trebuie scoase înainte de ambalare.','Broken toys must be removed before wrapping.']],
    sources:[{x:0,y:4,interval,seq:shuf(seq)}],docks,ice,crates};
}
root.LEVELS=LEVELS;root.surprise=surprise;root.GRID={W:14,H:9};
if(typeof module!=='undefined')module.exports={LEVELS,surprise};
})(typeof window!=='undefined'?window:globalThis);
