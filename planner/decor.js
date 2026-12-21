import {createItem,intersects} from './model.js?v=decor-20261126';
const types=['tree','bench','lamp','planter','tree','lamp'];
// Place decor inside the shell and near visible circulation, never behind its walls.
export function addDecorSet(state){
 const items=[...state.items],added=[];
 const club=items.find(i=>i.type==='clubhouse'||i.type==='reception');
 const target={x:club?club.x+club.w+2:state.width/2,y:club?club.y+club.h*.6:state.depth*.65};
 for(const type of types){
  if(items.length>=100)break;
  const item=createItem(type),spots=[];
  for(let y=1;y<=state.depth-item.h-1;y+=.5)for(let x=1;x<=state.width-item.w-1;x+=.5){
   const candidate={...item,x,y};
   if(items.every(other=>!intersects(candidate,other,other.type==='court'?1:.2)))spots.push(candidate);
  }
  spots.sort((a,b)=>score(a)-score(b));
  function score(i){return Math.hypot(i.x+i.w/2-target.x,i.y+i.h/2-target.y)+(i.y<state.depth*.2?state.depth:0)+(club&&i.x+i.w>club.x-3&&i.x<club.x+club.w&&i.y<club.y+club.h&&i.y+i.h>club.y-7?1000:0);}
  if(spots[0]){items.push(spots[0]);added.push(spots[0]);}
 }
 return {items,added};
}
