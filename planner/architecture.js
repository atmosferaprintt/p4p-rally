import {azimuth,elevation} from './projection.js';
import {createContactPass} from './architecture-ao.js';
import {buildRoom} from './architecture-rooms.js';
const T=globalThis.THREE;
const turfImage=new Image();turfImage.src=new URL('./assets/court-turf.jpg',import.meta.url).href;const limestoneImage=new Image();limestoneImage.src=new URL('./assets/limestone-albedo.jpg',import.meta.url).href;await Promise.all([turfImage.decode().catch(()=>{}),limestoneImage.decode().catch(()=>{})]);
let renderer,environment,contactPass;
const worlds=new Map(),materialCache=new Map(),geometryCache=new Map();
const linear=c=>new T.Color(c).convertSRGBToLinear();
function surface(kind,tint){
 if(kind==='stone'&&limestoneImage.naturalWidth){const tex=new T.Texture(limestoneImage);tex.needsUpdate=true;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.encoding=T.sRGBEncoding;tex.anisotropy=8;return tex;}
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512;const c=canvas.getContext('2d');let seed=731;
 c.fillStyle=kind==='turf'?(tint||'#174b9b'):kind==='wood'?'#bca17b':'#d6cebf';c.fillRect(0,0,512,512);
 for(let k=0;k<18000;k++){seed=(seed*1664525+1013904223)>>>0;const x=(seed>>>16)%512;seed=(seed*1664525+1013904223)>>>0;const y=(seed>>>16)%512;const shade=(seed>>>18)%2?255:40;c.fillStyle=`rgba(${shade},${shade},${shade},.035)`;c.fillRect(x,y,kind==='wood'?1:2,kind==='wood'?30:2)}
 if(kind==='turf'){const tex=new T.CanvasTexture(canvas);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.encoding=T.sRGBEncoding;tex.anisotropy=8;return tex;}
 c.strokeStyle=kind==='wood'?'#887455':'#9c948677';c.lineWidth=1.4;const step=kind==='wood'?64:256;for(let n=0;n<=512;n+=step){c.beginPath();c.moveTo(n,0);c.lineTo(n,512);c.stroke()}if(kind!=='wood'){c.beginPath();c.moveTo(0,256);c.lineTo(512,256);c.stroke()}
 const tex=new T.CanvasTexture(canvas);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.encoding=T.sRGBEncoding;tex.anisotropy=4;return tex;
}
const maps={};
function mat(name){if(materialCache.has(name))return materialCache.get(name);
 const colors={stone:'#d4cbb7',plaster:'#d4c8b4',navy:'#18364f',wood:'#ab8052',metal:'#202b30',glass:'#e1ecf0',window:'#ffd29a',cream:'#e2d9c6',green:'#4f6833',rubber:'#252c32',white:'#f7f2e9',light:'#ffcc82',water:'#aacbd3',leaf:'#5d783c',soil:'#4b3c2b',roof:'#939695',mirror:'#c2d3dc',red:'#b75d44'};
 const glass=name==='glass'||name==='window',m=new T.MeshStandardMaterial({color:linear(colors[name]||name),roughness:glass?.12:name==='metal'?.38:.7,metalness:glass?.02:name==='metal'?.7:0,transparent:glass,opacity:name==='window'?.16:glass?.06:1,depthWrite:!glass,side:T.DoubleSide});
 if(name==='wood'){maps.wood??=surface('wood');m.map=maps.wood;m.bumpMap=maps.wood;m.bumpScale=.025}if(name==='stone'||name==='plaster'||name==='roof'){maps.stone??=surface('stone');m.bumpMap=maps.stone;m.bumpScale=.035}if(name==='light'){m.emissive=linear('#ffb75e');m.emissiveIntensity=2.5}if(name==='window'){m.emissive=linear('#ffc578');m.emissiveIntensity=.35;}if(name==='mirror'){m.metalness=.92;m.roughness=.09}m.envMapIntensity=.12;materialCache.set(name,m);return m;
}
function geometry(key,make){if(!geometryCache.has(key))geometryCache.set(key,make());return geometryCache.get(key)}
function box(g,x,y,z,w,h,d,m){const o=new T.Mesh(geometry('box',()=>new T.BoxGeometry(1,1,1)),typeof m==='string'?mat(m):m);o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=!o.material.transparent;o.receiveShadow=true;g.add(o);return o}

function furnitureBox(g,x,y,z,w,h,d,m){
 if(Math.min(w,h,d)<.12||Math.max(w,h,d)>6)return box(g,x,y,z,w,h,d,m);
 const r=Math.min(.025,Math.min(w,h,d)*.15),key='bevel:'+w+','+h+','+d;
 const geo=geometry(key,()=>{const mesh=new T.BoxGeometry(w,h,d,4,4,4),p=mesh.attributes.position,n=mesh.attributes.normal,v=new T.Vector3(),q=new T.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);q.set(Math.max(-w/2+r,Math.min(w/2-r,v.x)),Math.max(-h/2+r,Math.min(h/2-r,v.y)),Math.max(-d/2+r,Math.min(d/2-r,v.z)));const normal=v.clone().sub(q).normalize();v.copy(q).addScaledVector(normal,r);p.setXYZ(i,v.x,v.y,v.z);n.setXYZ(i,normal.x,normal.y,normal.z);}return mesh;});
 const mesh=new T.Mesh(geo,typeof m==='string'?mat(m):m);mesh.position.set(x,y,z);mesh.castShadow=!mesh.material.transparent;mesh.receiveShadow=true;g.add(mesh);return mesh;
}
function cyl(g,x,y,z,rt,rb,h,m,n=16){const key=`c${rt},${rb},${h},${n}`,o=new T.Mesh(geometry(key,()=>new T.CylinderGeometry(rt,rb,h,n)),typeof m==='string'?mat(m):m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o}
function ball(g,x,y,z,r,m){const o=new T.Mesh(geometry('sphere',()=>new T.SphereGeometry(1,10,8)),mat(m));o.position.set(x,y,z);o.scale.setScalar(r);o.castShadow=true;g.add(o);return o}
function rod(g,a,b,r,m){const v=new T.Vector3(...b).sub(new T.Vector3(...a)),o=cyl(g,0,0,0,r,r,v.length(),m,6);o.position.copy(new T.Vector3(...a).add(new T.Vector3(...b)).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o}
function plant(g,x,z,s=1){const p=new T.Group();p.position.set(x,.18,z);g.add(p);cyl(p,0,.38*s,0,.42*s,.32*s,.76*s,'stone',24);cyl(p,0,.77*s,0,.37*s,.37*s,.025,'soil');rod(p,[0,.75*s,0],[.04*s,2.25*s,0],.065*s,'wood');
 const geo=geometry('leaf',()=>new T.SphereGeometry(1,5,3)),leaves=new T.InstancedMesh(geo,mat('leaf'),180),dummy=new T.Object3D();let seed=334;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};for(let n=0;n<180;n++){const a=rand()*Math.PI*2,r=Math.sqrt(rand())*.72*s,y=(1.5+rand()*.95)*s;dummy.position.set(Math.cos(a)*r,y,Math.sin(a)*r);dummy.rotation.set(rand()*2,rand()*6,rand()*2);dummy.scale.set(.23*s,.055*s,.095*s);dummy.updateMatrix();leaves.setMatrixAt(n,dummy.matrix);if(n%15===0)rod(p,[0,1.3*s,0],[dummy.position.x*.8,y,dummy.position.z*.8],.018*s,'wood')}leaves.castShadow=true;p.add(leaves);return p;
}
let glowMap;
function glow(g,x,z,size=2,opacity=.12){if(!glowMap){const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d'),gr=ctx.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,189,88,1)');gr.addColorStop(.3,'rgba(255,198,109,.5)');gr.addColorStop(1,'rgba(255,198,109,0)');ctx.fillStyle=gr;ctx.fillRect(0,0,128,128);glowMap=new T.CanvasTexture(c)}const o=new T.Mesh(geometry('plane',()=>new T.PlaneGeometry(1,1)),new T.MeshBasicMaterial({map:glowMap,transparent:true,opacity,depthWrite:false,blending:T.NormalBlending}));o.rotation.x=-Math.PI/2;o.position.set(x,.195,z);o.scale.set(size,size,1);g.add(o)}

let washMap;
function wallWash(g,x,z,side=false){
 if(!washMap){const c=document.createElement('canvas');c.width=128;c.height=256;const ctx=c.getContext('2d');for(let y=0;y<256;y++){const extent=9+y*.32,alpha=.6*Math.exp(-y/120),grad=ctx.createLinearGradient(64-extent,0,64+extent,0);grad.addColorStop(0,'rgba(255,191,96,0)');grad.addColorStop(.5,'rgba(255,191,96,'+alpha+')');grad.addColorStop(1,'rgba(255,191,96,0)');ctx.fillStyle=grad;ctx.fillRect(0,y,128,1);}washMap=new T.CanvasTexture(c);washMap.encoding=T.sRGBEncoding;}
 const m=new T.MeshBasicMaterial({map:washMap,transparent:true,opacity:.8,depthWrite:false,side:T.DoubleSide,toneMapped:false});const o=new T.Mesh(geometry('plane',()=>new T.PlaneGeometry(1,1)),m);o.position.set(x,2.7,z);o.scale.set(3.4,4,1);if(side)o.rotation.y=Math.PI/2;g.add(o);
}
function lamp(g,x,z,y=2.3){box(g,x,y/2+.18,z,.11,y,.11,'metal');box(g,x,y+.18,z,.5,.13,.32,'metal');box(g,x,y+.125,z,.42,.025,.26,'light');glow(g,x,z,3.5,.15)}
const kit={mat,box:furnitureBox,cyl,ball,plant,lamp};
function court(item,lighting=true){const g=new T.Group(),rot=item.w>item.h,inner=new T.Group();if(rot){inner.rotation.y=Math.PI/2;inner.position.z=item.h}g.add(inner);
 let turf=materialCache.get('turf-'+(item.color||'blue'));if(!turf){const map=!item.color&&turfImage.complete&&turfImage.naturalWidth?new T.Texture(turfImage):surface('turf',item.color);map.needsUpdate=true;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(4,8);map.encoding=T.sRGBEncoding;map.anisotropy=8;turf=new T.MeshStandardMaterial({color:linear('#ffffff'),map,envMapIntensity:.13,roughness:.95,bumpMap:map,bumpScale:.012});materialCache.set('turf-'+(item.color||'blue'),turf)}
 box(inner,5.25,.16,10.25,10.5,.05,20.5,turf);
 for(const z of [.25,3.3,17.2,20.25])box(inner,5.25,.194,z,10,.008,.05,'white');for(const x of [.25,10.25])box(inner,x,.194,10.25,.05,.008,20,'white');for(const [z,l] of [[6.675,7.15],[13.825,7.15]])box(inner,5.25,.194,z,.05,.008,l,'white');
 // Black framing, independent glass panels and openings either side of net.
 const panel=(x1,z1,x2,z2)=>{const dx=x2-x1,dz=z2-z1,len=Math.hypot(dx,dz);const glass=box(inner,(x1+x2)/2,1.68,(z1+z2)/2,len-.035,3,.018,'glass');glass.rotation.y=-Math.atan2(dz,dx);rod(inner,[x1,.18,z1],[x1,3.2,z1],.065,'metal');rod(inner,[x2,.18,z2],[x2,3.2,z2],.04,'metal');rod(inner,[x1,3.2,z1],[x2,3.2,z2],.055,'metal');rod(inner,[x1,.2,z1],[x2,.2,z2],.025,'metal')};
 for(const z of [0,20.5])for(let n=0;n<5;n++)panel(n*2.1,z,(n+1)*2.1,z);for(const x of [0,10.5])for(let n=0;n<10;n++){if(n===4||n===5)continue;panel(x,n*2.05,x,(n+1)*2.05)}
 for(let x=0;x<=10.5;x+=.35)rod(inner,[x,.2,10.23],[x,1.08,10.23],.009,'cream');for(let y=.25;y<1.05;y+=.18)rod(inner,[0,y,10.23],[10.5,y,10.23],.009,'cream');box(inner,5.25,1.1,10.25,10.5,.045,.035,'white');for(const x of [0,10.5])cyl(inner,x,.72,10.25,.055,.055,1.1,'metal',8);
 for(const [x,z]of [[0,3],[10.5,3],[0,17.5],[10.5,17.5]]){if(lighting)lamp(inner,x,z,4.2);else{box(inner,x,2.28,z,.075,4.2,.075,'metal');box(inner,x,4.38,z,.35,.09,.22,'metal');}}
 return g;
}

function roomModel(item,state){
 const angle=item.rotation||0,swapped=angle===90||angle===270;
 const palette={...kit,box:(g,x,y,z,w,h,d,m)=>furnitureBox(g,x,y,z,w,h,d,state.lighting===false&&m==='window'?'glass':state.lighting===false&&m==='light'?'cream':item.color&&(m==='plaster'||item.type==='clubhouse'&&m==='navy')?item.color:m),lamp:state.lighting===false?(g,x,z,y=2.3)=>box(g,x,y/2+.18,z,.1,y,.1,'metal'):lamp};
 const room=buildRoom(T,{...item,w:swapped?item.h:item.w,h:swapped?item.w:item.h},palette),g=new T.Group();g.add(room);room.rotation.y=angle*Math.PI/180;
 if(angle===90)room.position.z=item.h;else if(angle===180)room.position.set(item.w,0,item.h);else if(angle===270)room.position.x=item.w;
 return g;
}
function shell(scene,state,isolated){const {width:w,depth:d}=state;
 const floorMap=surface(state.floor==='wood'?'wood':state.floor==='concrete'?'concrete':'stone');floorMap.repeat.set(w/4,d/4);const floorMat=new T.MeshPhysicalMaterial({color:linear(state.floor==='concrete'?'#c9c9c4':'#f0e6d3'),map:floorMap,envMapIntensity:.18,roughness:.35,metalness:.05,clearcoat:.3,clearcoatRoughness:.3,bumpMap:floorMap,bumpScale:.025});box(scene,w/2,-.1,d/2,w,.5,d,floorMat);if(isolated||state.mode==='land')return;
 // Building perimeter follows the true rectangular footprint. Rear walls remain high,
 // front walls are cut low to keep every editable room visible.
 box(scene,w/2,3.65,-.15,w+.6,7.5,.3,state.wallColor||'plaster');box(scene,w/2,7.45,-.1,w+.7,.15,.45,'navy');box(scene,-.1,7.45,d/2,.45,.15,d,'navy');box(scene,-.15,3.65,d/2,.3,7.5,d,state.wallColor||'plaster');
 box(scene,w+.15,1.15,d/2,.3,2.5,d,state.wallColor||'plaster');const doorway=4,entryX=Math.max(2.4,Math.min(w-2.4,Number.isFinite(state.entryX)?state.entryX:w*.5));box(scene,entryX/2-doorway/4,1.15,d+.15,entryX-doorway/2,2.5,.3,state.wallColor||'plaster');box(scene,(entryX+doorway/2+w)/2,1.15,d+.15,w-entryX-doorway/2,2.5,.3,'plaster');
 for(const y of [2.5,5]){box(scene,w/2,y,.006,w,.016,.008,'stone');box(scene,.006,y,d/2,.008,.016,d,'stone');}
 for(let x=0;x<=w;x+=6){box(scene,x,3.7,.12,.32,7.4,.35,'navy');if(state.lighting!==false){box(scene,x+.45,4.4,.25,.17,.32,.12,'light');wallWash(scene,x+.45,.021);glow(scene,x+.45,1.1,4,.09)}}for(let z=0;z<=d;z+=6){box(scene,.12,3.7,z,.35,7.4,.32,'navy');if(state.lighting!==false){box(scene,.25,4.4,z+.45,.12,.32,.17,'light');wallWash(scene,.021,z+.45,true);glow(scene,1.1,z+.45,4,.09)}}
 box(scene,entryX-doorway/2-.18,1.8,d+1.2,.36,3.6,2.4,'navy');box(scene,entryX+doorway/2+.18,1.8,d+1.2,.36,3.6,2.4,'navy');box(scene,entryX,3.65,d+1.2,doorway+.7,.3,2.4,'navy');box(scene,entryX,3.46,d+1.2,doorway,.04,2.2,'cream');box(scene,entryX,.16,d+1.2,doorway,.05,2.3,'stone');box(scene,entryX,1.6,d+.9,doorway,3.2,.03,'glass');for(const x of [entryX-doorway/2,entryX,entryX+doorway/2])box(scene,x,1.6,d+.94,.045,3.2,.045,'metal');if(state.lighting!==false){box(scene,entryX,3.46,d+.8,doorway,.035,.08,'light');glow(scene,entryX,d+.9,5,.25);const entryLight=new T.PointLight(0xffc47b,2,7,2);entryLight.position.set(entryX,2.8,d+.9);scene.add(entryLight)}
 for(const x of [entryX-.16,entryX+.16])box(scene,x,1.5,d+.98,.025,.65,.06,'metal');box(scene,entryX,3.2,d+.94,doorway,.06,.06,'metal');
 // World plane receives the external building shadow.
 box(scene,w/2,-.42,d/2,w+120,.1,d+120,new T.MeshStandardMaterial({color:linear('#dceaff'),roughness:1}));
}

function batchGroup(group){
 group.updateMatrixWorld(true);const rootInverse=new T.Matrix4().copy(group.matrixWorld).invert();const batches=new Map(),removed=[];
 group.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.material.transparent||Array.isArray(o.material))return;const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(new T.Matrix4().multiplyMatrices(rootInverse,o.matrixWorld));const b=batches.get(o.material)||{positions:[],normals:[],uv:[],shadow:false};b.positions.push(...g.attributes.position.array);b.normals.push(...g.attributes.normal.array);if(g.attributes.uv)b.uv.push(...g.attributes.uv.array);else b.uv.push(...Array(g.attributes.position.count*2).fill(0));b.shadow ||= o.castShadow;batches.set(o.material,b);removed.push(o);g.dispose()});
 for(const o of removed)o.parent.remove(o);for(const [material,b]of batches){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.positions,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.normals,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));g.userData.owned=true;const m=new T.Mesh(g,material);m.castShadow=b.shadow;m.receiveShadow=true;group.add(m)}return group;
}
function releaseGroup(group){group.traverse(o=>{if(o.geometry?.userData.owned)o.geometry.dispose()})}

function setup(){if(renderer)return;renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});renderer.setPixelRatio(1);contactPass=createContactPass(T);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.85;
 const env=new T.Scene();env.background=new T.Color('#c7d1d9');const rect=(x,y,z,w,h,rotation)=>{const p=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide}));p.position.set(x,y,z);p.rotation.x=rotation;env.add(p)};rect(0,15,0,30,30,Math.PI/2);rect(-10,5,0,15,10,0);const pm=new T.PMREMGenerator(renderer);environment=pm.fromScene(env,.05).texture;pm.dispose();}
function createWorld(state,isolated){const scene=new T.Scene();scene.userData.envelope={width:state.width,depth:state.depth,mode:state.mode,lighting:state.lighting!==false};scene.background=linear('#dededc');scene.environment=environment;shell(scene,state,isolated);batchGroup(scene);scene.add(new T.HemisphereLight(0xfff1d9,0x78868e,.65));const sun=new T.DirectionalLight(0xffefd8,.95);sun.position.set(state.width*.5-15,80,state.depth*.5+5);sun.target.position.set(state.width*.5,0,state.depth*.5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);const extent=Math.max(state.width,state.depth)*.85;Object.assign(sun.shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent,near:1,far:160});sun.shadow.normalBias=.035;sun.shadow.bias=-.00015;sun.shadow.radius=4;scene.add(sun,sun.target);const fill=new T.DirectionalLight(0xe9edf1,.2);fill.position.set(state.width,20,state.depth);scene.add(fill);return {scene,groups:new Map()}}
export function renderArchitecture(state,frame,context='main'){
 if(!T)return null;try{setup()}catch(error){console.warn("Объёмный вид недоступен",error);return null;}const isolated=context==='object-preview';const signature=JSON.stringify([state.width,state.depth,state.floor,state.lighting,state.wallColor,state.entryX,state.mode,isolated]);let world=worlds.get(context);if(!world||world.signature!==signature){if(world)disposeWorld(world);world=createWorld(state,isolated);world.signature=signature;worlds.set(context,world)}
 const pictureKey=JSON.stringify([state.items,frame]);if(world.pictureKey===pictureKey)return world.picture;
 const ids=new Set(state.items.map(i=>i.id));for(const [id,entry] of world.groups)if(!ids.has(id)){world.scene.remove(entry.group);releaseGroup(entry.group);world.groups.delete(id)}
 for(const rawItem of state.items){const item={...rawItem,color:rawItem.color||(rawItem.type==='court'?state.courtColor:undefined)};const key=JSON.stringify([item.type,item.w,item.h,item.color,item.rotation,state.lighting]);let entry=world.groups.get(item.id);if(!entry||entry.key!==key){if(entry){world.scene.remove(entry.group);releaseGroup(entry.group);}const group=item.type==='court'?court(item,state.lighting!==false):roomModel(item,state);batchGroup(group);if(item.type==='clubhouse'&&state.lighting!==false){for(const u of [.25,.75]){const light=new T.PointLight(0xffb958,3,18,2);light.position.set(item.w*u,2.4,item.h*.65);group.add(light);}}group.userData.itemId=item.id;entry={key,group};world.groups.set(item.id,entry);world.scene.add(group)}entry.group.position.set(item.x,0,item.y)}
 const [x,y,w,h]=frame,camera=new T.OrthographicCamera(x,x+w,-y,-y-h,150,750);camera.position.set(520*Math.sin(azimuth)*Math.cos(elevation),520*Math.sin(elevation),520*Math.cos(azimuth)*Math.cos(elevation));camera.lookAt(0,0,0);world.camera=camera;world.frame=frame;const scale=Math.min(32,2200/w,1600/h);renderer.setSize(Math.ceil(w*scale),Math.ceil(h*scale),false);contactPass.render(renderer,world.scene,camera,Math.ceil(w*scale),Math.ceil(h*scale));world.pictureKey=pictureKey;world.picture=renderer.domElement.toDataURL('image/png');return world.picture;
}
function disposeWorld(world){releaseGroup(world.scene);world.scene.traverse(o=>{if(o.material&&!materialCache.has(o.material.name)&&!Array.from(materialCache.values()).includes(o.material)){const list=Array.isArray(o.material)?o.material:[o.material];for(const m of list){if(m.map&&m.map!==glowMap&&!Object.values(maps).includes(m.map))m.map.dispose();m.dispose()}}});}

export function pickArchitecture(x,y,context='plan'){const world=worlds.get(context);if(!world?.camera)return null;const [fx,fy,w,h]=world.frame,ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((x-fx)/w*2-1,1-(y-fy)/h*2),world.camera);const hits=ray.intersectObjects([...world.groups.values()].map(e=>e.group),true);for(const hit of hits){let o=hit.object;while(o){if(o.userData.itemId)return o.userData.itemId;o=o.parent;}}return null;}

// A separate renderer can inspect the same editable geometry without changing editor state.
export function architectureSnapshot(context='plan'){
 const world=worlds.get(context);if(!world?.camera)return null;
 const environment=world.scene.environment;world.scene.environment=null;
 try{return {scene:world.scene.toJSON(),camera:world.camera.toJSON()};}finally{world.scene.environment=environment;}
}
