'use strict';
const Garden = (() => {
  const key = 'rawafid.kg1.honeybee-garden.v1';
  const missions = [
    {id:'listen', title:'Listening ears', words:'We listen when someone speaks.', color:'honey'},
    {id:'kind', title:'Gentle hands', words:'We take turns and use gentle hands.', color:'rose'},
    {id:'tidy', title:'Tidy-up team', words:'We put our toys back where they belong.', color:'mint'}
  ];
  const stages = [
    {id:'seed', name:'Seed', text:'A little seed is ready to grow.'},
    {id:'sprout', name:'Sprout', text:'Our first leaves are here!'},
    {id:'bud', name:'Bud', text:'Our flower has a little bud!'},
    {id:'bloom', name:'Bloom', text:'Our class grew a flower!'}
  ];
  const gifts = [
    {id:'bow', name:'Petal bow', cost:3}, {id:'crown', name:'Honey crown', cost:8},
    {id:'scarf', name:'Leaf scarf', cost:5}, {id:'wand', name:'Star wand', cost:6},
    {id:'hat', name:'Sun hat', cost:7}, {id:'flower', name:'Daisy flower', cost:4}
  ];
  const sizes = ['Tiny','Little','Big'];
  const targets = [{id:'quiet',name:'Quiet reading',level:23},{id:'circle',name:'Circle time',level:40},{id:'partners',name:'Partner talk',level:59}];
  function fresh() {return {days:{}, students:[], target:'quiet'};}
  function localDay(d = new Date()){
    return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
  }
  function load(){
    const raw=localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fresh();
  }
  function mark(state, day, id, earned) {
    if (!missions.some(m=>m.id===id)) return false;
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
    student.wearing=id;
    return true;
  }
  function addStudent(state,name,size,id){
    const trimmed=name.trim().slice(0,45);
    if(!trimmed || !sizes.includes(size)) return false;
    state.students.push({id,name:trimmed,size,points:0,gifts:[],wearing:null});
    return true;
  }
  return {key,missions,stages,gifts,sizes,targets,fresh,localDay,load,mark,purchase,addStudent};
})();
