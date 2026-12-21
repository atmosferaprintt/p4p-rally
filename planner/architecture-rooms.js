// Native architectural furniture. Dimensions are metres; the model origin is its front left corner.
export function buildRoom(THREE, item, kit) {
  const dimensions = { reception:[6,4], changing:[8,5], prayer:[4,5], cafe:[8,6], gym:[12,10], storage:[4,3], wc:[4,4], pilates:[8,7], sauna:[10,8], parking:[12,10], column:[1,1], bench:[2.5,1], tree:[1.5,1.5], lamp:[.5,.5], planter:[2.5,1], clubhouse:[14,10], showers:[5,4], kitchen:[6,5], shop:[6,5], office:[5,4], utility:[4,3], bleachers:[12,7.2] };
  const [w,d] = dimensions[item.type] || [item.w,item.h];
  const g = new THREE.Group();
  g.name = `architecture-${item.type}`;
  const b = (x,y,z,a,h,c,m='wood',p=g) => kit.box(p,x,y,z,a,h,c,m);
  const cy = (x,y,z,r,h,m='metal',p=g) => { const mesh=kit.cyl(p,x,y,z,r,r,h,m,20); return mesh || p.children[p.children.length-1]; };
  const sphere = (x,y,z,r,m,p=g) => kit.ball(p,x,y,z,r,m);
  const sub = (x,z,angle=0,y=0) => { const p = new THREE.Group(); p.position.set(x,y,z); p.rotation.y=angle; g.add(p); return p; };
  function chair(x,z,angle=0,y=0) {
    const p=sub(x,z,angle,y);
    b(0,.65,0,.48,.1,.48,'wood',p); b(0,.96,.2,.48,.54,.07,'wood',p);
    for(const a of [-.18,.18]) for(const c of [-.18,.18]) b(a,.4,c,.045,.44,.045,'navy',p);
  }
  function bench(x,z,length=2,angle=0,y=0) {
    const p=sub(x,z,angle,y);
    for(let n=0;n<4;n++) b(0,.64,(n-1.5)*.115,length,.075,.095,'wood',p);
    for(const a of [-length*.35,length*.35]) { b(a,.4,0,.09,.44,.44,'navy',p); b(a,.22,0,.35,.06,.48,'navy',p); }
  }
  function table(x,z,y=0) {
    const p=sub(x,z,0,y); cy(0,.99,0,.53,.075,'wood',p); cy(0,.59,0,.045,.73,'navy',p); cy(0,.22,0,.27,.055,'navy',p);
    cy(0,1.08,0,.065,.12,'cream',p); sphere(0,1.2,0,.085,'green',p);
    chair(x-.91,z,Math.PI/2,y); chair(x+.91,z,-Math.PI/2,y);
  }
  function lockers(x,z,count,angle=0) {
    const p=sub(x,z,angle);
    for(let i=0;i<count;i++) {
      const a=i*.48;
      b(a,1.22,0,.455,2.05,.5,'wood',p);
      for(let row=0;row<2;row++) { b(a,.75+row*.99,-.257,.425,.94,.025,'cream',p); b(a+.135,.78+row*.99,-.29,.035,.15,.025,'metal',p); for(let l=0;l<3;l++) b(a,1.02+row*.99+l*.045,-.278,.19,.012,.012,'navy',p); }
      b(a,.24,0,.42,.12,.4,'navy',p);
    }
  }
  function counter(x,z,length=3) {
    b(x,.72,z,length,1.08,.7,'wood'); b(x,1.29,z,length+.08,.09,.82,'stone');
    for(let n=0;n<Math.floor(length/.12);n++) b(x-length/2+.06+n*.12,.75,z+.365,.035,.92,.025,'cream');
    b(x,1.38,z-.1,.38,.06,.25,'navy'); b(x,1.58,z-.17,.4,.3,.055,'navy'); b(x,1.58,z-.203,.34,.23,.008,'glass');
  }
  function sink(x,z) {
    b(x,.69,z,.68,1,.5,'wood'); b(x,1.22,z,.76,.1,.58,'stone');
    cy(x,1.31,z,.21,.12,'white'); cy(x,1.38,z,.15,.012,'water');
    cy(x,1.41,z-.2,.022,.3); b(x,1.56,z-.13,.045,.04,.17,'metal');
    b(x,1.86,z-.29,.61,.86,.035,'metal'); b(x,1.86,z-.314,.55,.8,.012,'glass');
  }
  function enclosure(material='plaster') {
    b(w/2,.22,d/2,w,.08,d,'cream');
    b(w/2,1.63,.08,w,2.9,.16,material); b(.08,1.63,d/2,.16,2.9,d,material);
    b(w/2,.35,.18,w-.3,.22,.04,'wood'); b(.18,.35,d/2,.04,.22,d-.3,'wood');
    b(w/2,2.96,.18,w-.3,.045,.04,'light');
    b(w-.08,.68,d/2,.16,1,d,'plaster');
    for(let x=.8;x<w;x+=1.2) b(x,.266,d/2,.012,.004,d-.3,'stone');
    for(let z=.8;z<d;z+=1.2) b(w/2,.267,z,w-.3,.004,.012,'stone');
  }
  if(!['parking','column','bench','tree','lamp','planter','clubhouse','bleachers'].includes(item.type)) enclosure(item.type==='sauna'?'wood':'plaster');
  switch(item.type) {
    case 'reception':
      counter(3,1.5,3.5); chair(3,.6); bench(1.5,3.4,1.8); kit.plant(g,5.2,.8,.8);
      for(let n=0;n<5;n++) b(1.45+n*.61,2.07,.19,.36,.45,.035,'navy');
      b(5.1,1.15,3.1,.6,1.8,.45,'navy'); b(5.1,1.45,3.34,.45,.7,.025,'glass'); break;
    case 'changing':
      lockers(.6,.55,14); lockers(.55,1.6,5,-Math.PI/2); bench(4,2.3,4.5); bench(4,3.75,4.5);
      b(7.35,1.65,2,.035,2,1.6,'glass'); kit.plant(g,7.15,4.3,.55); break;
    case 'prayer':
      for(let x=.85;x<3.7;x+=1.12) for(let z=1.25;z<4.7;z+=1.55) {
        b(x,.285,z,.85,.035,1.27,'green'); b(x,.305,z,.7,.008,1.11,'cream'); b(x,.312,z,.63,.008,1.02,'green');
        const p=sub(x,z-.31,Math.PI/4); b(0,.321,0,.27,.008,.27,'cream',p);
      }
      b(2,1.6,.19,1.3,2.5,.05,'wood'); b(2,1.57,.23,1.05,2.3,.04,'cream');
      b(.38,.6,4.4,.35,.6,.8,'wood'); for(let n=0;n<3;n++) b(.4,.4+n*.2,4.4,.36,.025,.8,'cream'); break;
    case 'cafe':
      counter(3.9,1.25,5.7); b(2,1.58,1.15,.8,.48,.5,'metal'); b(2,1.84,1.15,.85,.04,.52,'navy');
      for(const x of [1.78,2.13]) {cy(x,1.47,1.48,.035,.18); cy(x,1.38,1.5,.06,.07,'cream');}
      for(const x of [2,5.7]) for(const z of [3.3,5]) table(x,z);
      b(6.55,1.8,.34,1.3,.065,.4,'wood'); for(let i=0;i<5;i++) cy(6.1+i*.22,1.94,.35,.07,.21,'cream'); kit.plant(g,7.25,5.1,.65); break;
    case 'storage':
      for(const z of [.55,2.45]) {
        for(const x of [.45,3.55]) b(x,1.4,z,.06,2.4,.55,'navy');
        for(let level=0;level<4;level++) { b(2,.4+level*.63,z,3.2,.055,.65,'metal'); for(let n=0;n<4;n++) { b(.78+n*.79,.62+level*.63,z,.6,.38,.49,n%2?'cream':'wood'); b(.78+n*.79,.62+level*.63,z+.251,.16,.1,.012,'white'); } }
      } break;
    case 'wc':
      for(const x of [1,2.5]) {
        b(x,.74,.53,.5,.85,.3,'white'); cy(x,.43,1.02,.21,.45,'white');
        const bowl=new THREE.Mesh(new THREE.TorusGeometry(.225,.065,8,24),kit.mat('white')); bowl.rotation.x=Math.PI/2; bowl.position.set(x,.69,1.02); bowl.scale.y=1.24; bowl.castShadow=true; g.add(bowl);
        cy(x,.64,1.02,.16,.02,'water'); b(x+.65,1.35,1.05,.06,2.2,1.6,'cream'); b(x,.95,1.84,.98,1.5,.05,'wood'); b(x+.32,1.08,1.89,.035,.14,.025,'metal');
      }
      sink(.65,3.05); sink(1.65,3.05); b(3.2,.56,3.2,.44,.75,.44,'navy'); break;
    case 'gym':
      b(6,.28,5,11.6,.04,9.6,'rubber');
      for(let n=0;n<4;n++) { const x=1.5+n*2.4; b(x,.43,2,1,.25,2.1,'navy'); b(x,.57,2.1,.78,.025,1.7,'rubber'); for(const a of [-.45,.45]) { b(x+a,1.05,1.2,.055,1.2,.06,'metal'); b(x+a,1.54,1.6,.055,.055,.83,'metal'); } b(x,1.7,1.18,.7,.32,.09,'navy'); b(x,1.71,1.235,.54,.21,.015,'glass'); }
      for(const x of [2,5,8]) { bench(x,6,1.5,Math.PI/2); for(const a of [-.65,.65]) { b(x+a,1.3,5.3,.06,2,.06,'navy'); } b(x,1.6,5.3,1.85,.045,.045,'metal'); for(const a of [-.74,.74]) { const p=sub(x+a,5.3); const m=cy(0,1.6,0,.25,.12,'rubber',p); if(m) m.rotation.z=Math.PI/2; } }
      b(10.9,.7,7,.5,.08,4,'navy'); for(let n=0;n<7;n++) { b(10.9,.85,5.45+n*.48,.35,.045,.045,'metal'); sphere(10.73,.85,5.45+n*.48,.11,'rubber'); sphere(11.07,.85,5.45+n*.48,.11,'rubber'); } break;
    case 'pilates':
      for(const x of [2,5.6]) for(const z of [2,5]) {
        b(x,.47,z,1.05,.23,2.25,'wood'); b(x,.63,z+.2,.81,.12,1.3,'navy');
        for(const a of [-.44,.44]) b(x+a,.67,z,.035,.035,2,'metal');
        b(x,.75,z+.87,.4,.13,.3,'navy'); for(const a of [-.35,.35]) {b(x+a,.89,z-.9,.045,.55,.045,'metal'); b(x+a,.77,z+.65,.11,.18,.2,'navy');}
        b(x,1.14,z-.9,.75,.05,.05,'metal'); for(let n=0;n<4;n++) b(x-.2+n*.13,.59,z-.65,.035,.035,.6,'metal');
      }
      for(let i=0;i<3;i++) sphere(.65, .63+i*.05,1+i*1.3,.36,i%2?'green':'cream'); kit.plant(g,7.25,.75,.6); break;
    case 'sauna':
      for(let x=.35;x<9.9;x+=.22) b(x,1.62,.18,.17,2.75,.045,'wood');
      for(let tier=0;tier<2;tier++) { const z=.85+tier*.85, y=1.05-tier*.38; for(let n=0;n<6;n++) b(4.2,y,z+(n-2.5)*.12,6.8,.07,.09,'wood'); for(const x of [1,4,7.3]) b(x,(y+.18)/2,z,.1,y-.18,.65,'wood'); }
      b(8.6,.72,1.1,.85,1.05,.8,'navy'); for(let i=0;i<9;i++) sphere(8.34+(i%3)*.25,1.29, .85+Math.floor(i/3)*.23,.15,'stone');
      b(6.4,1.55,4,.06,2.7,7.3,'glass'); b(6.4,2.92,4,.08,.06,7.3,'navy');
      for(const z of [4.5,6.5]) { bench(3.25,z,2.5); b(3.25,.72,z,.55,.07,.4,'cream'); }
      b(8, .4,5.5,2.3,.4,2.8,'stone'); b(8,.62,5.5,1.95,.05,2.45,'water'); break;
    case 'parking':
      b(6,.2,5,12,.06,10,'stone');
      for(let n=0;n<5;n++) b(.4+n*2.75,.235,2.9,.055,.012,5,'white');
      for(let n=0;n<3;n++) { const x=1.75+n*2.75; b(x,.65,2.7,1.8,.65,4,'navy'); b(x,1.18,2.6,1.62,.55,2.15,'glass'); b(x,1.48,2.65,1.65,.07,1.75,'cream'); for(const a of [-.9,.9]) for(const z of [1.45,3.9]) { const p=sub(x+a,z); const wheel=cy(0,.51,0,.33,.18,'rubber',p); if(wheel) wheel.rotation.z=Math.PI/2; } for(const a of [-.58,.58]) b(x+a,.72,4.73,.32,.12,.03,'light'); } break;
    case 'column': b(.5,2.6,.5,.7,4.84,.7,'plaster'); b(.5,.3,.5,.94,.24,.94,'stone'); break;
    case 'bench': bench(1.25,.5,2.3); break;
    case 'tree': kit.plant(g,.75,.75,1); break;
    case 'lamp': kit.lamp(g,.25,.25,2.8); break;
    case 'planter': b(1.25,.46,.5,2.35,.56,.8,'cream'); for(const x of [.5,1.25,2]) kit.plant(g,x,.5,.43); break;
    case 'showers':
      for(let i=0;i<3;i++) {
        const x=.85+i*1.55;
        b(x,.32,1.05,1.32,.12,1.6,'stone'); b(x,.388,1.05,1.2,.018,1.47,'white');
        b(x,1.65,.24,.035,2.15,.035,'metal'); b(x,2.68,.45,.045,.045,.45,'metal');
        cy(x,2.65,.64,.14,.025,'metal'); b(x,1.3,.29,.15,.16,.065,'metal');
        b(x,.405,1.35,.17,.008,.17,'metal');
        if(i<2) {b(x+.76,1.45,1.1,.045,2.4,1.8,'glass'); b(x+.76,2.66,1.1,.055,.04,1.8,'navy');}
        b(x,2.03,.28,.38,.07,.24,'stone'); cy(x,2.16,.29,.045,.2,'cream');
      }
      bench(1.55,3.35,2.3); sink(4.15,3.25); break;
    case 'kitchen':
      for(const x of [1,2.25,3.5,4.75]) { b(x,.75,.75,1.18,1.05,.9,'metal'); b(x,1.32,.75,1.22,.08,1,'stone'); b(x,.9,1.215,.6,.045,.025,'navy'); }
      for(const x of [2.08,2.43]) for(const z of [.55,.94]) {cy(x,1.37,z,.13,.025,'navy'); cy(x,1.4,z,.08,.02,'metal');}
      b(2.25,2.31,.65,1.2,.24,.8,'metal'); b(2.25,2.66,.38,.55,.5,.4,'metal');
      b(3.5,1.37,.75,.7,.015,.55,'navy'); cy(3.5,1.53,.39,.025,.33,'metal'); b(3.5,1.7,.49,.04,.04,.22,'metal');
      b(5.12,1.4,2.55,1.1,2.42,.9,'metal'); b(5.12,1.45,3.015,1,2.25,.035,'cream'); b(4.77,1.55,3.05,.04,.6,.045,'metal');
      b(2.6,1.2,3.5,3.2,.08,.95,'metal'); b(2.6,.48,3.5,3.05,.05,.8,'metal');
      for(const x of [1.2,4]) for(const z of [3.15,3.85]) b(x,.73,z,.06,.96,.06,'metal');
      b(2.15,1.27,3.5,.8,.05,.5,'wood'); for(const x of [3.1,3.5]) cy(x,1.36,3.5,.16,.24,'metal'); break;
    case 'shop':
      for(let level=0;level<3;level++) {
        b(2.6,.75+level*.65,.45,4.4,.055,.5,'wood');
        for(let n=0;n<6;n++) {b(.7+n*.73,.96+level*.65,.43,.45,.34,.34,n%2?'cream':'navy'); b(.7+n*.73,.96+level*.65,.607,.17,.08,.008,'white');}
      }
      for(let n=0;n<4;n++) {
        const x=1.05+n*.9;
        const racket=new THREE.Mesh(new THREE.TorusGeometry(.19,.035,8,20),kit.mat('navy'));
        racket.position.set(x,1.8,2.25); racket.scale.y=1.25; racket.castShadow=true; g.add(racket);
        b(x,1.42,2.25,.055,.4,.055,'wood'); b(x,1.8,2.25,.27,.32,.016,'glass');
      }
      b(2.4,1.09,2.25,3.9,.08,.65,'wood'); for(const x of [.65,4.15]) b(x,.65,2.25,.08,.84,.48,'navy');
      counter(4.55,3.8,1.9); kit.plant(g,.7,4.2,.55); break;
    case 'office':
      b(2.4,1,1.65,2.5,.09,.95,'wood'); for(const x of [1.25,3.55]) b(x,.6,1.65,.07,.77,.78,'navy');
      b(2.4,1.2,1.6,.055,.34,.055,'metal'); b(2.4,1.46,1.56,.76,.45,.055,'navy'); b(2.4,1.46,1.592,.68,.37,.012,'glass');
      b(2.4,1.063,1.94,.58,.025,.2,'navy'); chair(2.4,.85); chair(1.7,2.75,Math.PI); chair(3.1,2.75,Math.PI);
      b(4.45,1.1,.6,.7,1.8,.7,'wood'); for(let n=0;n<3;n++) {b(4.45,.55+n*.55,.96,.64,.5,.025,'cream'); b(4.45,.65+n*.55,.99,.24,.035,.025,'metal');}
      kit.plant(g,.65,3.35,.55); break;
    case 'utility':
      for(const x of [.9,2]) { b(x,.75,.75,.95,1.1,.95,'white'); const drum=new THREE.Mesh(new THREE.TorusGeometry(.27,.055,8,24),kit.mat('metal')); drum.position.set(x,.73,1.24); g.add(drum); b(x,1.13,1.235,.63,.12,.025,'navy'); }
      b(3.2,1.3,.65,.85,2.2,.8,'navy'); for(let n=0;n<4;n++) b(3.2,.48+n*.55,1.065,.7,.45,.025,'metal');
      b(.5,1.13,2.45,.045,1.85,.045,'wood'); b(.5,.24,2.45,.55,.12,.18,'cream');
      cy(1.25,.48,2.35,.24,.52,'navy'); cy(1.25,.75,2.35,.22,.035,'metal');
      b(2.7,.55,2.3,1,.07,.65,'metal'); for(const x of [2.3,3.1]) for(const z of [2.08,2.52]) cy(x,.3,z,.065,.2,'rubber');
      for(const x of [2.45,2.75,3.02]) cy(x,.72,2.3,.07,.27,x>2.9?'green':'cream'); break;
    case 'bleachers':
      for(let row=0;row<6;row++) {
        const z=.6+row*1.1, top=.18+(row+1)*.42;
        b(6,(top+.18)/2,z,11.8,top-.18,1.1,'stone');
        for(let seat=0;seat<16;seat++) {
          const x=.55+seat*.72; if(x>5.1&&x<6.9) continue;
          b(x,top+.24,z-.05,.52,.12,.55,seat%4?'navy':'cream'); b(x,top+.53,z+.23,.52,.55,.07,seat%4?'navy':'cream');
          b(x,top+.1,z,.08,.2,.32,'metal');
        }
        b(6,top-.105,z-.275,1.2,.21,.55,'cream');
      }
      for(const x of [.18,11.82]) { for(let row=0;row<6;row++) b(x,.95+row*.42,.6+row*1.1,.045,1.5,.045,'navy'); }
      b(6,3.3,6.7,11.7,.045,.045,'navy'); for(let x=.2;x<12;x+=1.16) b(x,2.95,6.7,.045,.75,.045,'navy'); break;
    case 'clubhouse': {
      // Rear enclosed upper lounge; the front half stays a genuinely open roof terrace.
      const deckY=3.5, upperOffset=3.32;
      const rail=(x1,y1,z1,x2,y2,z2,r=.025) => {
        const from=new THREE.Vector3(x1,y1,z1), to=new THREE.Vector3(x2,y2,z2);
        const direction=to.clone().sub(from);
        const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,r,direction.length(),10),kit.mat('navy'));
        mesh.position.copy(from.add(to).multiplyScalar(.5));
        mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction.normalize());
        mesh.castShadow=true; g.add(mesh);
      };
      const upperPlant=(x,z,scale=.6) => {const p=sub(x,z,0,upperOffset); kit.plant(p,0,0,scale);};
      b(7,.23,5,14,.1,10,'stone');
      b(5.96,3.38,4.95,11.92,.24,9.9,'navy');
      b(6,deckY,6.99,11.7,.04,5.7,'wood');
      for(let z=4.22;z<9.8;z+=.19) b(6,3.524,z,11.65,.006,.012,'navy');
      // Navy ground-floor frame with fine timber infill and large transparent storefronts.
      b(5.98,1.81,.12,11.96,3.06,.24,'navy');
      b(.12,1.81,4.02,.24,3.06,8.04,'navy');
      for(let x=.45;x<6.7;x+=.17) b(x,1.61,.262,.075,2.56,.045,'wood');
      for(const x of [.22,3.08,6.03,8.97,11.8]) {
        b(x,1.78,9.5,.12,3.16,.16,'navy');
        if(x<11.7) b(x+1.42,1.8,9.5,2.71,2.88,.035,'window');
      }
      b(5.98,3.18,9.5,11.96,.2,.22,'navy'); b(5.98,.36,9.5,11.96,.16,.16,'navy');
      for(const z of [1.42,4.1,6.75]) {b(11.83,1.8,z,.035,2.87,2.53,'window');b(11.83,1.81,z+1.31,.12,3.12,.1,'navy');}
      b(11.83,3.18,4,.2,.2,8,'navy');
      // Paired entrance doors and pull handles, integrated into the central glazing bay.
      for(const x of [6.48,7.38]) {b(x,1.68,9.525,.86,2.6,.025,'window');b(x-.44,1.68,9.545,.035,2.6,.045,'navy');}
      for(const x of [6.87,7.01]) b(x,1.45,9.58,.025,.65,.045,'metal');
      counter(3.6,8.3,4.8); chair(3.6,7.4);
      b(3.6,.35,2.43,4.65,.045,.035,'light');
      b(3.6,2.68,.3,4.7,.055,.045,'light');
      for(const x of [2.1,3.6,5.1]) {cy(x,2.94,2.05,.012,.42,'navy');cy(x,2.68,2.05,.21,.1,'navy');cy(x,2.62,2.05,.18,.025,'light');}
      table(2.15,5.55); table(5.5,5.55);
      // Low upholstered lounge backed by oak screening on the right.
      b(9.75,.5,2.3,2.8,.35,1.05,'navy'); b(9.75,.73,2.3,2.68,.2,.93,'cream');
      b(9.75,1.02,1.9,2.8,.62,.2,'cream');
      for(const x of [8.4,11.1]) b(x,.91,2.3,.18,.55,1,'cream');
      cy(9.75,.63,3.9,.65,.075,'wood'); cy(9.75,.42,3.9,.28,.4,'navy');
      for(let x=8.25;x<11.6;x+=.19) b(x,1.65,.29,.07,2.65,.055,'wood');
      kit.plant(g,10.85,6.9,.72); kit.plant(g,.8,7.15,.6);
      // Compact enclosed upper room, set behind the terrace rather than covering it.
      b(5.98,4.91,.12,11.96,2.82,.24,'navy'); b(.12,4.91,2.13,.24,2.82,4.26,'navy');
      b(11.8,4.91,2.13,.2,2.82,4.26,'navy');
      for(let x=.45;x<11.8;x+=.38) b(x,4.91,.255,.018,2.7,.015,'metal');
      for(const x of [.23,3.1,5.98,8.85,11.78]) b(x,4.92,4.2,.1,2.84,.12,'navy');
      for(const x of [1.66,4.54,7.42,10.3]) b(x,4.91,4.2,2.74,2.64,.035,'window');
      b(6,3.65,4.2,11.8,.17,.16,'navy'); b(6,6.25,4.2,12,.16,.2,'navy');
      for(const x of [5.86,6.08]) b(x,4.55,4.26,.025,.55,.04,'metal');
      b(6.04,6.39,2.21,12.08,.16,4.42,'roof');
      b(6.04,6.49,.05,12.08,.13,.1,'navy'); b(6.04,6.49,4.3,12.08,.13,.1,'navy');
      b(.05,6.49,2.2,.1,.13,4.3,'navy'); b(11.99,6.49,2.2,.1,.13,4.3,'navy');
      b(6,6.18,4.29,11.65,.035,.035,'light');
      table(2.2,3.2,upperOffset); table(5.8,3.2,upperOffset); table(9.4,3.2,upperOffset);
      // Generous outdoor tables, lounge seating and planting leave a central circulation route.
      table(2.25,5.9,upperOffset); table(6.1,5.9,upperOffset); table(9.65,5.9,upperOffset);
      bench(3,8.45,2.6,0,upperOffset); bench(7.4,8.45,2.6,0,upperOffset);
      upperPlant(.75,5,.55); upperPlant(.75,9,.6); upperPlant(10.9,8.9,.65);
      cy(3,3.98,7.45,.4,.055,'wood');cy(3,3.76,7.45,.07,.4,'navy');
      cy(7.4,3.98,7.45,.4,.055,'wood');cy(7.4,3.76,7.45,.07,.4,'navy');
      // Continuous slim guardrails, with the stair landing kept open.
      for(const x of [.22,11.76]) {
        const startZ=x>10?5.15:4.45;
        rail(x,4.57,startZ,x,4.57,9.71);
        b(x,4.04,(startZ+9.67)/2,.028,.86,9.67-startZ,'window');
        for(let z=startZ;z<9.8;z+=1.3) b(x,4.04,z,.045,1.06,.045,'navy');
      }
      rail(.22,4.57,9.71,11.76,4.57,9.71); b(6,4.04,9.71,11.5,.86,.028,'window');
      for(let x=.22;x<11.9;x+=1.28) b(x,4.04,9.71,.045,1.06,.045,'navy');
      // Straight exterior stair: 18 equal risers, open metal structure and oak treads.
      b(12.78,3.38,4.1,1.95,.24,1.6,'navy');
      const rise=3.32/18, run=.295;
      for(let n=0;n<18;n++) {
        const z=9.5-n*run, y=.18+(n+1)*rise;
        b(12.78,y-.045,z,1.64,.09,.305,'wood');
        b(12.78,y-rise/2,z-.145,1.64,rise,.025,'navy');
        if(n%3===0) for(const x of [11.96,13.6]) b(x,y+.49,z,.045,1.02,.045,'navy');
      }
      for(const x of [11.96,13.6]) {
        rail(x,.46,9.64,x,3.59,4.48,.065);
        rail(x,1.37,9.64,x,4.5,4.48,.028);
        rail(x,1.03,9.64,x,4.16,4.48,.018);
      }
      rail(13.6,4.55,4.48,13.6,4.55,3.4); rail(11.98,4.55,3.4,13.6,4.55,3.4);
      for(const z of [3.4,4.42]) b(13.6,4.02,z,.045,1.06,.045,'navy');
      b(12.78,4.02,3.4,1.65,.86,.028,'window');
      break;
    }
  }
  // Resizing a planning module scales its fittings together, preserving their arrangement.
  g.scale.set(item.w/w,1,item.h/d);
  return g;
}
