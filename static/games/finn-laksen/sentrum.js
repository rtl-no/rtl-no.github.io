import * as T from './three.module.min.js';

// Replacements for the simplified OSM footprints at the hotel, museum and quays.
export const customBuildings = new Set([
  979358194, 426602083, 984599854, 656500038, 426602081, 426602079
]);

const pi = Math.PI;
const white = 0xfff9e9, steel = 0x526576, slate = 0x253747, glass = 0x164161;
const concrete = 0xb3b4ac, wood = 0xb87a44, orange = 0xe07836;
const cylinder = new T.CylinderGeometry(.5,.5,1,12);
const ball = new T.SphereGeometry(.5,9,7);
const tyre = new T.TorusGeometry(.53,.19,6,16);
const cone = new T.ConeGeometry(.5,1,9);

function panel(m,points,color) {
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));
  geometry.setIndex([0,1,2,0,2,3]);
  m.part(geometry,color,0,0,0);
  geometry.dispose();
}

function lettering(parent,text,x,y,z,width,height,vertical=false) {
  const canvas=document.createElement('canvas');
  canvas.width=2048;canvas.height=160;
  const ctx=canvas.getContext('2d');
  ctx.font='bold 119px Arial';ctx.textAlign='center';
  ctx.shadowColor='#101923';ctx.shadowBlur=8;ctx.shadowOffsetY=6;
  ctx.fillStyle='#fffaf0';ctx.fillText(text,1024,119,1980);
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8;
  const plate=new T.Mesh(new T.PlaneGeometry(width,height),
    new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}));
  plate.position.set(x,y,z);
  if(vertical) plate.rotation.z=pi/2;
  parent.add(plate);
}

function rails(m,x1,x2,y,z,h=1.05) {
  const n=Math.ceil((x2-x1)/1.8);
  for(let j=0;j<=n;j++)m.box(steel,x1+j*(x2-x1)/n,y+h/2,z,.06,h,.06);
  for(const k of [.46,1])m.box(steel,(x1+x2)/2,y+h*k,z,x2-x1,.07,.07);
}

function cafe(m,x,y,z,shade) {
  m.part(cylinder,white,x,y+.84,z,1.3,.1,1.3);
  m.part(cylinder,slate,x,y+.42,z,.13,.84,.13);
  for(const s of [-1,1]) {
    m.box(wood,x+s,y+.48,z,.5,.12,.57);
    m.box(wood,x+s*1.23,y+.74,z,.1,.63,.57);
    for(const d of [-.19,.19])m.box(slate,x+s,y+.24,z+d,.48,.46,.055);
  }
  if(shade) {
    m.part(cylinder,steel,x,y+1.32,z,.078,2.65,.078);
    m.part(cone,shade,x,y+2.63,z,3.2,.69,3.2);
  }
}

// Local +Z faces the sea. The staggered wings share a glazed ground floor.
function hotel(Model) {
  const m=new Model(),group=new T.Group();
  const blue=0x3879a5,copper=0xc77841,trim=0xe9ce9d;
  m.box(0x81776b,0,1.4,0,43.5,3.1,40);
  m.box(0xd2c3aa,0,3,0,44,.45,40.6);
  for(let i=-21.5;i<=21.5;i+=.55)m.box(0x997551,i,1.34,20,.19,2.9,.22);
  for(const x of [-21,-10,0,10,21])m.box(slate,x,1.39,20.3,.31,3,.27);
  m.box(glass,0,5.5,-2,36,4.6,28);
  for(let x=-18;x<=18;x+=1.8)m.box(slate,x,5.54,12.09,.12,4.62,.2);
  m.box(0x102e44,0,14,-2,8,16,21);
  for(let j=0;j<5;j++)m.box(steel,0,8+j*3.25,8.6,7,.18,.26);
  for(let k=-2;k<=2;k++)m.box(0x507a8a,k*1.45,15,8.6,.12,14,.18);

  for(const side of [-1,1]) {
    const x=side*10.7,front=side<0?14.8:17.2,len=front+17;
    const wall=side<0?blue:copper, floors=side<0?6:5;
    const bottom=7.95,top=bottom+3.18*floors;
    const ridge=top+4.9,mid=(front-17)/2,w=7.8;
    m.box(wall,x,(top+bottom)/2,mid,2*w,top-bottom,len);
    m.box(slate,x,bottom-.16,mid,2*w+.15,.34,len+.1);
    for(const col of [-6.6,0,6.6])m.part(cylinder,concrete,x+col,5.47,front-1.3,.56,4.65,.56);
    for(const s of [-1,1]) {
      // Roof and walls have aligned strips of folded metal and pale timber reveals.
      m.beam(wall,[x+s*w,top,mid],[x,ridge,mid],len+.14,.3);
      for(let i=0;i<=32;i++){
        const z=front-i*len/32;
        m.box(side<0?0x305e82:0xb26a38,x+s*(w+.018),(top+bottom)/2,z,.05,top-bottom,.045);
        m.beam(steel,[x+s*w,top+.13,z],[x,ridge+.13,z],.042,.044);
      }
      for(let i=0;i<8;i++) {
        const z=front-2.55-i*(len-4.2)/7,face=x+s*(w+.06);
        m.box(trim,face,(top+bottom)/2,z,.22,top-bottom,1.77);
        m.beam(trim,[face,top+.09,z],[x+s*5.31,top+1.73,z],1.77,.22);
        for(let f=0;f<floors;f++) {
          const y=bottom+1.61+3.18*f;
          m.box((i+f*3)%11===2?0xffcb81:glass,face+s*.14,y,z,.14,2.48,1.32);
          m.box(slate,face+s*.22,y+.54,z,.05,.07,1.4);
          m.box(steel,face+s*.24,y-1.21,z,.14,.1,1.42);
        }
      }
      for(const z of [front+.12,-17.1]) {
        m.beam(slate,[x+s*w,top,z],[x,ridge,z],.23,.32);
        m.box(slate,x+s*(w-.08),(top+bottom)/2,z,.18,top-bottom,.2);
      }
    }
    for(const z of [front+.03,-17.03]) {
      const s=z>0?1:-1;
      const gable=new T.Shape([new T.Vector2(-w,top),new T.Vector2(0,ridge),new T.Vector2(w,top)]);
      m.part(new T.ShapeGeometry(gable),0x275676,x,0,z);
      m.box(glass,x,(top+bottom)/2,z,15.1,top-bottom,.09);
      for(let j=-4;j<=4;j++) {
        const height=ridge-bottom-Math.abs(j)*1.15;
        m.box(slate,x+j*1.79,bottom+height/2,z+s*.12,.13,height,.18);
      }
      for(let f=0;f<floors;f++) {
        const y=bottom+f*3.18;
        m.box(slate,x,y,z+s*.18,15.5,.24,.22);
        for(const d of [-1,1]){
          m.box((f+side+d)%5===0?0x407392:0x29536b,x+d*3.56,y+1.66,z+s*.08,3.3,2.83,.05);
          if(f===0||s<0)continue;
          const bx=x+d*3.37;
          m.box(steel,bx,y,z+.68,5.78,.19,1.41);
          rails(m,bx-2.8,bx+2.8,y,z+1.36);
          for(const t of [-1,1])m.box(slate,bx+2.8*t,y+1,z+.74,.08,.08,1.32);
        }
      }
      m.box(slate,x,top,z+s*.15,15.58,.24,.21);
    }
    for(let i=0;i<3;i++) {
      m.box(steel,x,ridge+.21,-12+i*10,1.85,.71,2.1);
      m.box(0x9aa5ad,x,ridge+.57,-12+i*10,2,.13,2.27);
    }
  }
  // Vertical illuminated lettering along the copper wing.
  m.box(copper,3.8,15.94,17.46,1.9,15.98,.45);
  lettering(group,'QUALITY HOTEL RICHARD WITH',3.8,15.96,17.72,15.5,1.6,true);
  lettering(group,'1893',-.35,6.34,12.28,5.4,1.5);
  for(const x of [-18,-13,-8,-3,1])cafe(m,x,3.23,16.9,x===-13||x===-3?0xe7b971:0);
  rails(m,-21.8,21.8,3.25,20.2);
  for(const x of [-20,-5,7,18]) {
    m.box(0x674d38,x,3.57,19.15,2.9,.78,.78);
    for(let i=-2;i<=2;i++)m.part(ball,0x56853f,x+i*.55,4,19.15,.94,.88,.94);
  }
  group.add(m.mesh());
  group.rotation.y=1.065;
  group.position.set(-1503,0,148);
  return group;
}

// MS Finnmarken (1956), bow towards the hotel. Hull stations are in metres.
function finnmarken(m,group) {
  const hull=[[-40.5,.12],[-36,3.72],[-29,5.71],[-20,6.44],[17,6.44],[29,5.84],[36,4.32],[39.5,2.8],[40.5,.28]];
  function station(x,b,y,f) {
    return [x*f,y+Math.max(0,-x-21)*.078+Math.max(0,x-28)*.044,b*Math.min(1,(f-.86)*7.2+.12)];
  }
  for(const s of [-1,1]) {
    for(let i=1;i<hull.length;i++) {
      const [a,b]=hull[i-1],[c,d]=hull[i];
      for(const [lo,hi,u,v,color] of [
        [4.3,5.2,.86,.938,0x951c19],[5.2,7.55,.938,.985,0xe23926],
        [7.55,9.84,.985,.998,0x142537],[9.84,10.08,.998,1,0xf3dab1],
        [10.08,11.74,1,1,0x152938]
      ]) {
        panel(m,[station(a,s*b,lo,u),station(c,s*d,lo,u),station(c,s*d,hi,v),station(a,s*b,hi,v)],color);
      }
    }
    for(let j=-12;j<13;j++) {
      m.part(cylinder,0xe7ca91,j*2,10.78,s*6.48,.35,.09,.35,0,pi/2);
    }
  }
  for(const x of [-30,-20,-10,0,10,20,30])m.box(0x40464e,x,3.85,0,1.1,1.69,7);
  m.slab([...hull,...hull.slice().reverse().map(([x,b])=>[x,-b])],wood,11.65,11.8);
  m.box(white,1,12.94,0,55.5,2.48,12.35);
  m.box(white,-.75,15.11,0,46,2.1,11.9);
  m.box(white,-7.8,17.37,0,26,2.1,9.88);
  m.box(white,-16,19.14,0,8.64,1.55,8.38);
  for(const [x,y,l,w] of [[1,14.12,56.8,12.94],[-.75,16.31,47.92,12.63],[-7.8,18.52,27,11.12],[-16,20.04,9.08,9.1]]) {
    m.box(0xc99565,x,y,0,l,.25,w);
    for(const s of [-1,1]) {
      rails(m,x-l/2,x+l/2,y,s*(w/2-.08),.79);
      const count=Math.floor(l/1.75);
      for(let i=0;i<count;i++){
        const u=x-l/2+1.5+i*(l-3)/(count-1);
        const z=s*(y<15?6.2:y<17?5.98:y<19?4.98:4.24);
        m.box(i%9===0?0xf0b65e:0x132b3e,u,y-1,z,.93,.85,.09);
      }
    }
  }
  lettering(group,'FINNMARKEN',-27.1,11,6.55,10,1.48);
  for(const s of [-1,1]) {
    for(const x of [-6,4,14]){
      m.part(ball,white,x,17.22,s*5.24,7,1.43,2.67);
      m.part(ball,0xcc5c33,x,17.65,s*5.24,6.77,.69,2.33);
      for(const dx of [-2.67,2.67])m.beam(steel,[x+dx,16.3,s*4.74],[x+dx,18.6,s*5.9],.13,.14);
    }
    for(const x of [-34,29]) {
      m.part(cylinder,wood,x,16.4,s*1.2,.19,7.9,.19);
      m.beam(steel,[x,20.36,s*1.2],[x+6,13,s*3.14],.06,.06);
    }
  }
  m.part(cylinder,0x242834,0,20.06,0,4.7,3.76,3.67,0,0,-.12);
  m.part(cylinder,0xc33929,.1,20.78,0,4.8,.98,3.76,0,0,-.12);
  // Museum access stairs and landing on the viewing side.
  for(let j=0;j<32;j++)m.box(0xa45d43,12-j*.49,3.6+j*.26,8.45,.55,.23,1.75);
  for(const z of [7.57,9.32]){
    for(const h of [0,1.06])m.beam(0xb9bab5,[12,3.55+h,z],[-3.3,11.74+h,z],.17,.14);
    for(let j=0;j<32;j+=3)m.box(steel,12-j*.49,4.06+j*.26,z,.09,1.1,.09);
  }
}

function museum(Model) {
  const group=new T.Group(),m=new Model();
  // 105 x 24 x 21 m envelope. The two rounded ends lean in the same direction.
  const edge=(s,y)=>s*(48.05+Math.sqrt(Math.max(0,16-Math.max(0,Math.abs(y-10.5)-6.5)**2))-4)
    + (10.5-y)*.49;
  m.box(0x747d84,0,1.48,0,105.7,3.15,27.8);
  m.box(concrete,0,3.12,0,106,.33,28.21);
  m.box(0x415367,0,3.34,0,96,.3,23.8);
  finnmarken(m,group);
  const outline=[];
  for(const s of [1,-1]) {
    for(let i=0;i<=42;i++) {
      const y=s>0?i/2:21-i/2;
      outline.push(new T.Vector2(edge(s,y),y+3.25));
    }
  }
  // Structural bands wrap over the roof and return under the glazing.
  for(let i=0;i<outline.length;i++){
    const a=outline[i],b=outline[(i+1)%outline.length];
    m.beam(white,[a.x,a.y,0],[b.x,b.y,0],24.1,.62);
    for(const s of [-1,1])m.beam(0xf8fcf8,[a.x,a.y,s*12],[b.x,b.y,s*12],.36,.88);
  }
  const panes=new T.ShapeGeometry(new T.Shape(outline));
  const tint=new T.MeshPhongMaterial({color:0x3f99b4,opacity:.23,transparent:true,
    depthWrite:false,side:T.DoubleSide,shininess:50,specular:0x86b8d1});
  for(const s of [-1,1]) {
    const face=new T.Mesh(panes,tint);
    face.position.z=s*11.88;
    group.add(face);
    const z=s*11.94;
    for(let i=1;i<8;i++){
      const y=21*i/8,l=edge(-1,y),r=edge(1,y);
      m.box(slate,(l+r)/2,y+3.25,z,r-l,.106,.115);
    }
    for(let i=-18;i<=18;i++){
      const x=i*2.8;
      let lo=21,hi=0;
      for(let y=0;y<=21;y+=.125)if(x>=edge(-1,y)&&x<=edge(1,y)){lo=Math.min(y,lo);hi=y}
      if(hi>lo)m.box(i%4===0?0x183442:0x274751,x,3.25+(lo+hi)/2,z,i%4===0?.195:.104,hi-lo,.16);
    }
    for(let i=0;i<6;i++){
      const y=3+i*2.84;
      m.beam(steel,[edge(s,y)-s*.83,y+3.25,-11.5],[edge(s,y)-s*.83,y+3.25,11.5],.23,.23);
    }
  }
  for(let i=-4;i<=4;i++){
    const x=i*9;
    m.box(steel,x,22.92,0,.24,.25,23.45);
    for(let j=-4;j<4;j++){
      m.beam(steel,[x,22.92,2.9*j],[x,23.99,2.9*j+1.45],.12,.12);
      m.beam(steel,[x,23.99,2.9*j+1.45],[x,22.92,2.9*j+2.9],.12,.12);
    }
  }
  // West-side link into Hurtigrutens Hus.
  m.box(0x768b94,-9,8.6,-16.6,29,10.4,9);
  m.box(glass,-10,11,-34,7.1,4.6,36);
  for(const y of [8.75,13.32])m.box(white,-10,y,-34,7.6,.31,36);
  for(let i=0;i<=12;i++)m.box(steel,-10,11,-16-i*3,7.3,4.55,.18);
  group.add(m.mesh());
  group.position.set(-1529,0,64);
  group.rotation.y=pi/2+.139;
  return group;
}

// Offset the quay inward from the OSM shoreline. Keep all the waterside edges
// on that same line so that the visible mooring wall agrees with the boat physics.
function promenade(m,map) {
  const shore=map.land[0];
  const start=shore.findIndex(([x,z])=>x===-1416&&z===439);
  const end=shore.findIndex(([x,z])=>x===-1593&&z===-142);
  const line=shore.slice(start,end+1);
  m.slab([...line,[-1621,-113],[-1613,30],[-1574,129],[-1532,170],[-1517,325],[-1471,427]],0x929798,.35,3.08);
  for(let i=1;i<line.length;i++) {
    const [x,z]=line[i-1],[u,v]=line[i];
    const span=Math.hypot(u-x,v-z);
    m.beam(0x68737b,[x,1.39,z],[u,1.39,v],.46,3.05);
    m.beam(0xd4cfc0,[x,2.99,z],[u,2.99,v],.76,.33);
    if(z>265 || z<123) {
      const count=Math.ceil(span/3.8);
      for(let j=0;j<count;j++) {
        const a=x+(u-x)*j/count,b=z+(v-z)*j/count;
        m.box(0x454f54,a,1.37,b,.37,2.79,.44);
        if(!(j%3)) {
          m.part(cylinder,slate,a-.8,3.3,b,.43,.47,.43);
          m.part(cylinder,0xeaa430,a-.8,3.58,b,.64,.16,.64);
        }
      }
    }
  }
  // Paved square, crossing and parking bays along the mapped road.
  m.slab([[-1507,184],[-1495,175],[-1479,181],[-1476,205],[-1484,240],[-1483,288],[-1496,291],[-1495,212]],
    0xbeb6a4,2.91,3.14);
  for(let i=0;i<9;i++)m.box(white,-1472,3.4,253+i*.56,7.4,.04,.29);
  for(let i=0;i<=8;i++)m.box(white,-1483,3.17,233+i*5.4,3.1,.05,.13);
  for(let i=0;i<6;i++) {
    const x=-1500-i*5.6,z=202-i*5.45;
    m.box(wood,x,4,z,2.9,1.16,1.46,-.76);
    m.part(ball,0x577b3a,x,4.93,z,3.61,1.68,2.2,-.76);
    m.part(cylinder,0x765036,x,6,z,.37,4.7,.37);
    m.part(ball,i%2?0x38723d:0x72953a,x,9,z,4.8,6,4.9);
  }

  // A slim passenger shelter and floating landing at the square.
  m.box(0x274962,-1447,4.52,297,5.8,2.85,10.53,1);
  m.box(0xdde4df,-1447,6.17,297,6.63,.52,11.47,1);
  for(let i=-2;i<=2;i++)m.box(white,-1447+i*1.68,4.59,297+i*1.08,6,2.87,.11,1);
  for(const z of [305,310,315,320,325])m.part(tyre,slate,-1448.8,1.78,z,1.2,1.2,1.2,pi/2);
}

function walker(m,x,y,z,coat,angle=0) {
  const c=Math.cos(angle),s=Math.sin(angle);
  m.part(ball,0xe3af83,x,y+1.59,z,.32,.38,.31);
  m.part(ball,slate,x,y+1.73,z,.35,.19,.33);
  m.part(cylinder,coat,x,y+1.12,z,.48,.65,.4);
  for(const t of [-1,1]) {
    m.beam(slate,[x+t*c*.1,y+.85,z-t*s*.1],[x+t*c*.14,y+.07,z+t*.18],.15,.15);
    m.beam(coat,[x+t*c*.22,y+1.35,z-t*s*.22],[x+t*c*.32,y+.77,z-t*s*.34],.14,.14);
  }
}

function waterfront(m) {
  // Stone edge and timber promenade between Børøybrua, the square and the hotel.
  const edge=[[-1417,420],[-1444,394],[-1455,364],[-1457,334],[-1450,309],[-1465,292],
    [-1465,250],[-1461,229],[-1472,208],[-1478,147]];
  for(let i=1;i<edge.length;i++) {
    const [x,z]=edge[i-1],[u,v]=edge[i];
    const start=[x-3,2.09,z],end=[u-3,2.09,v];
    m.beam(concrete,start,end,6,2.05);
    const n=Math.ceil(Math.hypot(x-u,z-v)/1.9);
    for(let j=0;j<n;j++) {
      const a=x+(u-x)*j/n,b=z+(v-z)*j/n;
      const r=Math.sin(j*19+i*7);
      m.box(j%2?0x828484:0x636f76,a,1.03,b,2.6,2.29,2.95,r,r*.31,r*.23);
      if(j%6===1) {
        m.part(cylinder,slate,a-1.77,5.24,b,.13,4.52,.13);
        m.box(slate,a-1.49,7.53,b,.84,.16,.36);
        m.box(white,a-1.32,7.42,b,.54,.07,.27);
      }
    }
  }
  // The small sauna float and gangway south of the restaurant.
  m.beam(steel,[-1464,3.14,232],[-1447,.82,218],2,.28);
  for(const d of [-.97,.97])m.beam(white,[-1464+d,4.1,232+d],[-1447+d,1.8,218+d],.1,.11);
  m.box(0x3d3e42,-1444,.28,217,9,.75,12);
  m.box(wood,-1444,.73,217,9.4,.22,12.4);
  m.box(0x302d2b,-1445,2.42,217,4.6,3.39,6);
  m.box(0x161d25,-1445,4.15,217,5,.28,6.4);
  m.box(glass,-1442.62,2.54,217,.2,2.27,4.34);
  m.part(cylinder,slate,-1445,4.71,215,.26,1.22,.26);
  // Passenger quay and warehouse north of the museum.
  m.slab([[-1504,-62],[-1593,-142],[-1602,-131],[-1583,-114],[-1560,-6],[-1508,-7]],0x797e80,0,3.26);
  for(let i=0;i<24;i++) {
    const x=-1505-i*3.83,z=-63-i*3.44;
    m.part(tyre,0x1b2027,x,1.63,z,1.6,1.6,1.2,2.3);
    if(i%3===0) m.part(cylinder,0xf9ae26,x-1.69,3.56,z+1,.78,.71,.78);
  }
  m.box(0x577183,-1537,7.52,-40,19,8.5,43,-.084);
  m.box(0x293a4c,-1537,11.96,-40,21,.6,45,-.084);
  for(let i=0;i<7;i++){
    m.box(glass,-1525.85-i*.53,8.84,-59+6.19*i,.41,2,4.45,-.084);
    m.box(white,-1526-i*.53,10.04,-59+6.19*i,.62,.2,4.7,-.084);
  }
  // Culture centre with the glass connector, and the red wharf building.
  m.box(0xe3ded3,-1598,11.8,115,48,15,34,.66);
  m.box(slate,-1598,19.4,115,49,.7,35,.66);
  for(let f=0;f<3;f++)m.box(glass,-1598,8+f*4,115,48.3,2,34.3,.66);
  m.box(0xb82f20,-1520,7.76,132,10,8.7,17,.55);
  m.box(0x374250,-1520,12.35,132,11,.62,18,.55);
  for(let i=0;i<6;i++)m.box(white,-1518.98+i*1.3,8.4,123.8+i*2.14,.53,2.36,1.45,.55);

  // Street trees, flagpoles and a few parked cars by the town square.
  for(let i=0;i<11;i++) {
    const z=194+i*9,x=-1478+Math.sin(i*.5);
    if(z>=207 && z<=227)continue;
    m.part(cylinder,0x78543b,x,5.57,z,.25,5,.25);
    m.part(ball,i%2?0x528849:0x648d35,x,8+i%3*.45,z,4.65,5.73,4.25);
    if(i%3===0) {
      const bx=z<210?x+4:-1467;
      m.box(wood,bx,3.73,z,.85,.14,3);
      for(const dz of [-1,1])m.box(slate,bx,3.39,z+dz,.68,.72,.16);
    }
  }
  for(let i=0;i<8;i++) {
    if(i===3||i===5)continue;
    const x=-1483,z=235.7+i*5.4;
    m.box([0x242f40,0xb43931,0xdddcd1,0x356281][i%4],x,3.85,z,2,.93,4.57);
    m.box(glass,x,4.6,z,1.82,.72,2.7);
    m.box(steel,x,4.96,z,1.87,.09,2.75);
    for(const dz of [-1.43,1.43])m.part(cylinder,slate,x,3.54,z+dz,.87,2.1,.87,0,0,pi/2);
  }
  for(let i=0;i<3;i++) {
    const x=-1481-i*2.6,z=182+i*2.27;
    m.part(cylinder,white,x,9.6,z,.13,12.3,.13);
    m.box(i===1?orange:0x336188,x,13.62,z+1,.11,3.8,1.91);
  }
}

export function buildCentre(scene,Model,map) {
  const harbour=new Model();
  promenade(harbour,map);
  waterfront(harbour);
  for(const [x,z,c] of [[-1477,205,orange],[-1476,206,0x2762b3],[-1464,231,slate],[-1467,258,0xc84246],
    [-1446,300,orange],[-1447,301,0x477d57],[-1509,90,0xbf3437],[-1509,91,slate],[-1515,62,orange],
    [-1518,38,0x2762b3],[-1519,37,0xffc353],[-1475,195,0x2762b3]])walker(harbour,x,3.1,z,c,z);
  scene.add(harbour.mesh(),hotel(Model),museum(Model));
}
