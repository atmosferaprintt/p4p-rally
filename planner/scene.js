import {updateQuality} from './quality-view.js';
import {project,frameFor} from './projection.js';
import {renderArchitecture} from './architecture.js?v=1';
const NS='http://www.w3.org/2000/svg';
const node=(tag,attrs={},text)=>{const e=document.createElementNS(NS,tag);for(const[k,v]of Object.entries(attrs))e.setAttribute(k,v);if(text!==undefined)e.textContent=text;return e;};
const points=ps=>ps.map(p=>project(...p).join(',')).join(' ');
export function renderVolume(svg,state,{selected,invalid,definition,name,onSelect,onMove,zoom=1}){
 svg.replaceChildren();svg.classList.add('volume','architecture');
 const frame=frameFor(state,8);svg.setAttribute('viewBox',frame.join(' '));
 const image=renderArchitecture(state,frame,svg.id||'main');svg.dataset.renderer=image?'3d':'fallback';if(image)svg.append(node('image',{x:frame[0],y:frame[1],width:frame[2],height:frame[3],href:image,'pointer-events':'none'}));
 updateQuality(svg,state);
 for(const item of [...state.items].sort((a,b)=>(a.x+a.y+a.w+a.h)-(b.x+b.y+b.w+b.h))){const g=node('g',{'data-id':item.id,class:'item'+(selected===item.id?' selected':'')+(invalid.has(item.id)?' invalid':''),tabindex:0,role:'button','aria-label':name(item),'aria-pressed':selected===item.id});g.append(node('title',{},name(item)));const ps=[[item.x,item.y,.2],[item.x+item.w,item.y,.2],[item.x+item.w,item.y+item.h,.2],[item.x,item.y+item.h,.2]];g.append(node('polygon',{points:points(ps),fill:image?'transparent':definition(item.type).color,stroke:selected===item.id||invalid.has(item.id)?'#778b99':'transparent','stroke-width':.12,class:'outline','pointer-events':'all'}));g.onclick=()=>onSelect(item.id);g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onSelect(item.id)}else if(onMove&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();onMove(item.id,e.key==='ArrowLeft'?-.5:e.key==='ArrowRight'?.5:0,e.key==='ArrowUp'?-.5:e.key==='ArrowDown'?.5:0)}};svg.append(g)}
}
export function moduleIcon(type) {
 const svg=node('svg',{viewBox:'0 0 32 32',fill:'none',stroke:'currentColor','stroke-width':1.3,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'});
 const paths={
 court:['M7 3H25V29H7Z','M7 16H25M7 9H25M7 23H25M16 9V23'],
 prayer:['M7 3H25V29H7Z','M11 24V14Q11 9 16 7Q21 9 21 14V24M7 6H25M7 26H25'],
 cafe:['M8 8H23V19Q23 25 16 25Q8 25 8 19Z','M23 10H25Q30 14 24 18M5 28H27M12 3V5M19 3V5'],
 changing:['M5 4H27V28H5ZM16 4V28M12 13V18M20 13V18M9 8H12M20 8H23'],
 gym:['M3 11V21M7 7V25M7 16H25M25 7V25M29 11V21'],
 reception:['M4 14H28V27H4ZM7 10H18V14M22 6V14M19 6H25'],
 wc:['M9 4H23V12H9ZM9 12H23V17Q23 24 16 24Q9 24 9 17ZM12 24V28H20V24','M12 16Q16 20 20 16'],
 storage:['M5 4V28M27 4V28M5 13H27M5 26H27M8 6H15V13H8ZM18 5H24V13H18ZM9 18H22V26H9ZM14 18V21H18V18'],
 sauna:['M5 16H27V21H5ZM8 21V28M24 21V28M8 7Q5 10 8 13M16 3Q12 7 16 11M24 7Q21 10 24 13'],
 pilates:['M5 7H24Q29 7 29 12V25H9Q4 25 4 20V10Q4 7 8 7','M9 25V12Q9 7 5 7M13 11H24M13 16H24M13 21H24'],
 parking:['M5 12L8 5H24L27 12V24H5ZM5 12H27M8 17H12M20 17H24M8 24V28M24 24V28'],
 column:['M10 5L17 2L24 6V26L17 30L10 26ZM10 5L17 9L24 6M17 9V30']
 };
 for(const d of paths[type]||paths.storage)svg.append(node('path',{d}));return svg;
}
