'use strict';
const Garden = (() => {
  const key = 'rawafid.kg1.honeybee-garden.v1';
  const schoolDays = [
    {name:'Monday', offset:0}, {name:'Tuesday', offset:1}, {name:'Wednesday', offset:2},
    {name:'Thursday', offset:3}, {name:'Saturday', offset:5}
  ];
  const mission = (id, title, words) => ({id, title, words});
  const rotation = [
    [
      [
        mission('listen', 'Listening ears', 'We listen when someone speaks.'),
        mission('kind', 'Gentle hands', 'We touch our friends gently.'),
        mission('tidy', 'Tidy-up team', 'We put our toys back where they belong.')
      ], [
        mission('walk', 'Walking feet', 'We walk when we are inside.'),
        mission('hand-up', 'Hands up', 'We raise a hand and wait to speak.'),
        mission('chair', 'Chairs tucked in', 'We push our chairs in when we stand up.')
      ], [
        mission('hello', 'Hello, friends!', 'We wave or say hello when we arrive.'),
        mission('wash', 'Soapy hands', 'We wash our hands with soap before snack.'),
        mission('books', 'Books back home', 'We return each book to the shelf.')
      ], [
        mission('rug', 'Find your spot', 'We sit on our own spot for circle time.'),
        mission('please', 'Say thank you', 'We say “thank you” when someone helps us.'),
        mission('caps', 'Caps on markers', 'We put the cap back when we finish coloring.')
      ], [
        mission('line', 'Wait in line', 'We stand behind a friend and wait our turn.'),
        mission('invite', 'Come play!', 'We invite a friend to join our game.'),
        mission('bin', 'Paper in the bin', 'We put our paper scraps in the bin.')
      ]
    ], [
      [
        mission('freeze', 'Freeze at the signal', 'We stop moving when our teacher gives the signal.'),
        mission('ask', 'Ask before borrowing', 'We ask before taking a friend’s toy.'),
        mission('bag', 'Bags on hooks', 'We hang our bags on our hooks.')
      ], [
        mission('soft-voice', 'Indoor voices', 'We use a soft voice with a friend nearby.'),
        mission('crayons', 'Helping hands', 'We help a friend pick up dropped crayons.'),
        mission('tray', 'Carry with two hands', 'We hold our tray with both hands.')
      ], [
        mission('space', 'Give friends space', 'We leave room for our friends to move.'),
        mission('check-in', 'Are you okay?', 'We ask “Are you okay?” when a friend looks sad.'),
        mission('snack', 'Sit for snack', 'We sit at the table while we eat.')
      ], [
        mission('come', 'Come when called', 'We go to our teacher when we hear our name.'),
        mission('trade', 'Take turns with toys', 'We offer a toy to trade and wait for a yes.'),
        mission('wipe', 'Wipe our table', 'We use a cloth to wipe up a small spill.')
      ], [
        mission('door', 'Wait at the door', 'We wait at the door until our teacher says to go.'),
        mission('breathe', 'Take a calm breath', 'We take a slow breath when we feel upset.'),
        mission('dough', 'Playdough lids', 'We close the playdough tub when we finish.')
      ]
    ]
  ];
  const dayMs = 86400000;
  const firstMonday = Date.UTC(2026, 10, 30);
  function slotFor(day) {
    // Use the local calendar date as a UTC day number so DST cannot shift the rotation.
    const distance = (Date.parse(day + 'T00:00:00Z') - firstMonday) / dayMs;
    const slot = ((distance % 14) + 14) % 14;
    return {week:Math.floor(slot / 7), index:schoolDays.findIndex(d => d.offset === slot % 7)};
  }
  function dayMissions(state, day) {
    const {week, index} = slotFor(day);
    if (index < 0) return [];
    if (state.legacyMissionDays.includes(day)) return rotation[0][0];
    return rotation[week][index];
  }
  function nextSchoolDay(day) {
    let stamp = Date.parse(day + 'T00:00:00Z');
    let next;
    do {
      stamp += dayMs;
      next = new Date(stamp).toISOString().slice(0, 10);
    } while (slotFor(next).index < 0);
    return next;
  }
  const flowers = [
    {id:'sunflower', name:'Golden sunflower'},
    {id:'tulip', name:'Red tulip'},
    {id:'cosmos', name:'Pink cosmos'},
    {id:'bluebell', name:'Violet bluebell'},
    {id:'daisy', name:'White daisy'}
  ];
  function flowerFor(day){
    const {index}=slotFor(day);
    // Older versions also allowed classes to earn a flower on rest days.
    if(index<0)return flowers.find(f=>f.id==='cosmos');
    const weeks=Math.floor((Date.parse(day+'T00:00:00Z')-firstMonday)/(7*dayMs));
    const position=(weeks+index)%flowers.length;
    return flowers[(position+flowers.length)%flowers.length];
  }
  function flowerAsset(flower,stage){
    if(stage.id==='seed'||flower.id==='cosmos')return 'flower-'+stage.id;
    return 'flower-'+flower.id+'-'+stage.id;
  }
  const stages = [
    {id:'seed', name:'Seed', message:name=>'Our '+name+' seed is ready to grow.'},
    {id:'sprout', name:'Sprout', message:name=>'Our '+name+' has sprouted!'},
    {id:'bud', name:'Bud', message:name=>'Our '+name+' is budding!'},
    {id:'bloom', name:'Bloom', message:name=>'Our '+name+' is in bloom!'}
  ];
  const gifts = [
    {id:'bow', name:'Petal bow', cost:3}, {id:'crown', name:'Honey crown', cost:8},
    {id:'scarf', name:'Leaf scarf', cost:5}, {id:'wand', name:'Star wand', cost:6},
    {id:'hat', name:'Sun hat', cost:7}, {id:'flower', name:'Daisy flower', cost:4}
  ];
  const sizes = ['Tiny','Little','Big'];
  const targets = [{id:'quiet',name:'Quiet reading',level:23},{id:'circle',name:'Circle time',level:40},{id:'partners',name:'Partner talk',level:59}];
  function fresh() {return {days:{}, legacyMissionDays:[], students:[], target:'quiet'};}
  function localDay(d = new Date()){
    return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
  }
  function load(){
    const raw=localStorage.getItem(key);
    if (!raw) return fresh();
    const state = JSON.parse(raw);
    // A flower already started on the original board keeps its original three rules.
    state.legacyMissionDays ??= Object.keys(state.days).filter(day => state.days[day].length);
    // All purchases are worn unless the child explicitly put a gift away.
    // The original single selection never represented an intentional removal.
    for (const student of state.students) {
      if (!Array.isArray(student.putAwayGifts)) {
        student.putAwayGifts = Array.isArray(student.wearing)
          ? student.gifts.filter(id => !student.wearing.includes(id))
          : [];
      }
      delete student.wearing;
    }
    return state;
  }
  function mark(state, day, id, earned) {
    if (!dayMissions(state, day).some(m=>m.id===id)) return false;
    const done=state.days[day] || [];
    if(done.includes(id)===earned) return false;
    const result=earned ? [...done,id] : done.filter(m=>m!==id);
    if(result.length) state.days[day]=result;
    else delete state.days[day];
    return true;
  }
  function purchase(student,id){
    const gift=gifts.find(g=>g.id===id);
    if(!student||!gift||student.points<gift.cost||student.gifts.includes(id)) return false;
    student.points-=gift.cost;
    student.gifts.push(id);
    return true;
  }
  function isWorn(student,id){
    return Boolean(student?.gifts?.includes(id) && !student.putAwayGifts?.includes(id));
  }
  function setWorn(student,id,wear){
    if(!student?.gifts.includes(id) || isWorn(student,id)===wear) return false;
    if(wear) student.putAwayGifts=student.putAwayGifts.filter(item=>item!==id);
    else student.putAwayGifts.push(id);
    return true;
  }
  function addStudent(state,name,size,id){
    const trimmed=name.trim().slice(0,45);
    if(!trimmed || !sizes.includes(size)) return false;
    state.students.push({id,name:trimmed,size,points:0,gifts:[],putAwayGifts:[]});
    return true;
  }
  return {key,schoolDays,rotation,slotFor,dayMissions,nextSchoolDay,flowers,flowerFor,flowerAsset,stages,gifts,sizes,targets,fresh,localDay,load,mark,purchase,isWorn,setWorn,addStudent};
})();
