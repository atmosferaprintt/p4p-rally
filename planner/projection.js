// One orthographic camera shared by rendering, hit targets and dragging.
// Model axes remain perpendicular; perspective never distorts the plan geometry.
export const azimuth=22*Math.PI/180,elevation=55*Math.PI/180;
const a=Math.cos(azimuth),b=-Math.sin(azimuth),c=Math.sin(elevation)*Math.sin(azimuth),d=Math.sin(elevation)*Math.cos(azimuth),e=Math.cos(elevation),det=a*d-b*c;
export const project=(x,y,z=0)=>[a*x+b*y,c*x+d*y-e*z];
export const unproject=(x,y)=>({x:(d*x-b*y)/det,y:(a*y-c*x)/det});
export function frameFor(s,padding=4){const corners=[[0,0],[s.width,0],[0,s.depth],[s.width,s.depth],...s.items.flatMap(i=>[[i.x,i.y],[i.x+i.w,i.y],[i.x,i.y+i.h],[i.x+i.w,i.y+i.h]])].map(([x,y])=>project(x,y));const xs=corners.map(p=>p[0]),ys=corners.map(p=>p[1]);const x=Math.min(...xs)-padding,y=Math.min(...ys)-7;return[x,y,Math.max(...xs)-x+padding,Math.max(...ys)-y+padding];}
