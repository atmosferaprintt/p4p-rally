import {createItem,validate} from './model.js';
// Envelope sizes follow the supplied concept plans. Furnishing remains editable.
export function architecturalPreset(count=7){
 const state={width:count===3?55.7:count===5?57.7:69.7,depth:count===3?25.4:48.8,height:null,mode:'indoor',floor:'stone',lighting:true,wallColor:'#bfb3a0',items:[]};
 const add=(type,x,y,w,h)=>{const i=createItem(type,x,y);if(w)i.w=w;if(h)i.h=h;state.items.push(i);return i;};
 if(count===3){
  for(const x of [2,15,43])add('court',x,2);
  add('clubhouse',28,12.4,13,10);
  add('prayer',28,2,4,5);add('wc',33,2,4,4);add('office',38,2,4,4);
 }else{
  const right=state.width-12.5,center=count===5?17:30;
  for(const x of count===5?[2,right]:[2,15,right])for(const y of [2,26])add('court',x,y);
  add('court',center,13,20.5,10.5);
  add('bleachers',center,2,20.5,7.2).rotation=180;
  add('clubhouse',center,34,20.5,12);
  add('changing',center,26,8,5);add('showers',center+9,26,5,4);add('prayer',center+15,26,5,5);
 }
 // Decor is placed only in clear circulation pockets; it is a normal movable module.
 const tryAdd=(type,x,y)=>{const i=createItem(type,x,y),trial={...state,items:[...state.items,i]};if(!validate(trial).issues.some(e=>e.ids.includes(i.id)&&['boundary','overlap','court-object-clearance','court-boundary-clearance'].includes(e.id)))state.items.push(i);};
 if(count===3){for(const x of [26.7,41.1])for(const y of [8,20])tryAdd('tree',x,y);tryAdd('bench',28,9);tryAdd('bench',34,9);}
 else{for(const x of [13,26,54])for(const y of [4,12,20,28,36,44])tryAdd('tree',x,y);for(let x=3;x<state.width-3;x+=6)tryAdd('bench',x,24);const center=count===5?17:30;for(const x of [center,center+9,center+18])tryAdd('tree',x,32);}
 const club=state.items.find(i=>i.type==='clubhouse');state.entryX=club.x+club.w/2;return state;
}
