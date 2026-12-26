import * as T from './three.module.min.js';
import {buildCentre, customBuildings} from './sentrum.js';
import {bridgePoints, length as shipLength, beam as shipBeam} from './kart.js';

const pi = Math.PI;
const blue = 0x104270, dark = 0x142e40, white = 0xfff9e7, red = 0xe43927, gold = 0xffae13;
const cube = new T.BoxGeometry();
const oval = new T.SphereGeometry(0.5, 14, 10);
const tube = new T.CylinderGeometry(.5, .5, 1, 12);
const pine = new T.ConeGeometry(.5, 1, 6);
const roof = new T.CylinderGeometry(.5, .5, 1, 3).rotateZ(pi/2).rotateX(-pi/2);
const plain = new T.MeshLambertMaterial({vertexColors:true, side:T.DoubleSide, flatShading:true});

// Bake static parts into one vertex-coloured mesh per model.
class Model {
  positions = [];
  colors = [];
  indices = [];
  part(shape, color, x,y,z, width=1,height=1,depth=1, angle=0, pitch=0, roll=0) {
    const matrix = new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch,angle,roll,'YXZ'));
    matrix.scale(new T.Vector3(width,height,depth)).setPosition(x,y,z);
    const c = new T.Color(color), v = new T.Vector3(), base = this.positions.length/3;
    const attr = shape.attributes.position;
    for (let i=0; i<attr.count; i++) {
      v.fromBufferAttribute(attr,i).applyMatrix4(matrix);
      this.positions.push(v.x,v.y,v.z);
      this.colors.push(c.r,c.g,c.b);
    }
    if (shape.index) for (const i of shape.index.array) this.indices.push(base+i);
    else for (let i=0; i<attr.count; i++) this.indices.push(base+i);
  }
  box(...args) { this.part(cube,...args) }
  beam(color, a,b, w,h) {
    const [dx,dy,dz] = b.map((n,i)=>n-a[i]);
    this.box(color,...a.map((n,i)=>(n+b[i])/2),w,h,Math.hypot(dx,dy,dz),
      Math.atan2(dx,dz),-Math.atan2(dy,Math.hypot(dx,dz)));
  }
  slab(poly, color, bottom, top) {
    const shape = new T.Shape(poly.map(([x,z])=>new T.Vector2(x,-z)));
    const geo = new T.ExtrudeGeometry(shape,{depth:top-bottom,bevelEnabled:false});
    this.part(geo,color,0,bottom,0,1,1,1,0,-pi/2);
    geo.dispose();
  }
  mesh() {
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(this.positions,3));
    geo.setAttribute('color', new T.Float32BufferAttribute(this.colors,3));
    geo.setIndex(this.indices);
    geo.computeVertexNormals();
    return new T.Mesh(geo,plain);
  }
}

function sign(parent, text, x,y,z,w,h,angle,color,bg) {
  const canvas=document.createElement('canvas');
  canvas.width=1024; canvas.height=192;
  const g=canvas.getContext('2d');
  g.fillStyle=bg; g.fillRect(0,0,1024,192);
  g.font='italic 1000 151px Arial'; g.textAlign='center'; g.fillStyle=color;
  g.fillText(text,500,146,976);
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=4;
  const plate=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture}));
  plate.position.set(x,y,z); plate.rotation.y=angle; parent.add(plate);
}

// The east extension and pens are fitted to the shoreline and the seaward photo.
// The existing OSM building is extruded separately.
export const pens = [332,-492,516,-465];
function factory(m,scene) {
  const steel=0xaebdcc, wall=0xd3d7d9, glass=0x21648a;
  m.box(0x8897a1,227,1.45,-411,141,3,149);
  m.box(wall,249,10,-398,72,16,151);
  m.box(steel,249,18.1,-398,73,.7,152);
  for(let z=-470;z<=-323;z+=5) m.box(0xbcc5cb,285,10,z,.35,16,.18);
  for(const z of [-461,-443,-425,-407,-389,-371,-353,-335]) {
    m.box(0x758695,250,19,z,18,2,7);
    m.box(white,250,20,z,18.4,.3,7.3);
  }
  for(const z of [-387,-374,-361]) {
    m.box(0x5e6975,285.4,5.4,z,.7,5,6);
    m.box(0x354252,285.9,5,z,.5,4.3,5);
    m.box(gold,286,7.6,z,.5,.5,6);
  }
  sign(scene,'NORDLAKS',285.6,14.1,-342,31,5.8,pi/2,'#123e6a','#d3d7d9');
  sign(scene,'NORDLAKS',234,13,-474,37,7,pi,'#123e6a','#d3d7d9');
  // Cantilevered administration building with two ribbon windows.
  for(let z=-459;z<=-404;z+=9) m.box(white,299,5.4,z,1,5,1);
  m.box(0xbac7cc,291,5.1,-432,12,5,54);
  m.box(white,292,14.3,-432,22,14,58);
  for(const y of [11.6,16.6]) {
    m.box(glass,292,y,-432,22.4,2.8,58.5);
    for(let i=0;i<21;i++) m.box(0x95c7db,303.3,y,-460+i*2.8,.14,2.9,.12);
  }
  m.box(blue,303.35,14.3,-437,.3,13,6);
  m.box(0x758da2,292,21.4,-432,23,.6,59);
  for(let i=0;i<8;i++) {
    const x=80+i%4*12, z=-451+Math.floor(i/4)*14;
    m.part(tube,steel,x,17,z,11,31,11);
    m.part(tube,white,x,32,z,11.4,1,11.4);
    m.part(tube,blue,x,28,z,11.2,1,11.2);
  }
  for(let i=0;i<6;i++) {
    m.part(tube,steel,-88+13*i,24,-490,12,44,12);
    m.part(pine,white,-88+13*i,48,-490,12,5,12);
  }
  for(let z=-472;z<-396;z+=8) {
    m.box(0x404753,321,1.3,z,2,2.7,2);
    m.box(gold,321,2.6,z,2,.4,2);
    m.part(tube,dark,319,3,z,1.4,1,1.4);
  }
  for(let i=0;i<23;i++) {
    m.box(i%2?0x687784:0x8997a4,301+i*2.18,.9,-379,3,2.6,9,Math.sin(i));
    m.box(0x677984,240+i*3,.9,-313,5,2.5,8,i);
  }
  for (let i=0;i<16;i++) {
    const color=[0xed6829,blue,gold,white][i%4];
    m.box(color,294+i%3*3,4,-363+Math.floor(i/3)*4,2.7,2.1,3.4);
  }
  for (let z=-451;z<-423;z+=10) {
    m.part(tube,white,312,10,z,.2,15,.2);
    flag(m,312,16,z,1.6);
  }
  for (let i=0;i<=8;i++) {
    const x=pens[0]+23*i;
    m.box(dark,x,.36,-478.5,1.6,.75,27);
    m.box(steel,x,1.4,-478.5,.15,.15,27);
    for(let z=-492;z<=-465;z+=3) m.box(steel,x,.9,z,.12,1.2,.12);
    for(const z of [-492,-465]) m.part(oval,gold,x,.75,z,1.5,1.5,1.5);
  }
  for(const z of [-492,-465]) {
    m.box(0x364559,424,.4,z,185,.8,1.8);
    m.box(white,424,.85,z,185,.12,.2);
  }
  m.box(red,351,2.5,-477,10,5,9);
  m.box(dark,351,5.2,-477,11,.6,10);
}

function flag(m,x,y,z,s) {
  m.box(red,x,y,z-s, .04,1.4*s,2*s);
  for (const [color,w] of [[white,.38],[blue,.19]]) {
    m.box(color,x,y,z-s,color===white?.06:.08,w*s,2*s);
    m.box(color,x,y,z-.7*s,color===white?.06:.08,1.4*s,w*s);
  }
}

function bridge(m,name,line) {
  const high=name==='Hadselbrua';
  const segments = bridgePoints(name,line);
  let prev;
  segments.forEach(([x,z],i)=>{
    const f=i/(segments.length-1);
    const y=4+Math.sin(f*pi)*(high?32:14);
    if(prev) {
      for(const [lift,width,h,c] of [[0,10,1.8,0x8c989c],[1,9,.23,0x545f68],[1.14,.24,.05,white]]) {
        m.beam(c,[prev.x,prev.y+lift,prev.z],[x,y+lift,z],width,h);
      }
      const a=Math.atan2(x-prev.x,z-prev.z);
      for(const side of [-4.8,4.8]) {
        const dx=side*Math.cos(a),dz=-side*Math.sin(a);
        m.beam(0xe7e8d4,[prev.x+dx,prev.y+2,prev.z+dz],[x+dx,y+2,z+dz],.35,.55);
      }
    }
    if (i%2===0) {
      m.part(tube,0xa2abaa,x,y/2-1,z,3,y+2,3);
      m.part(tube,dark,x,.6,z,4.5,1.4,4.5);
    }
    prev={x,y,z};
  });
}

function terrain(scene,data,cols,rows,step) {
  const geo=new T.PlaneGeometry((cols-1)*step,(rows-1)*step,cols-1,rows-1);
  geo.rotateX(-pi/2);
  const pos=geo.attributes.position, colors=[];
  const near=step===20;
  for (let i=0;i<pos.count;i++) {
    const x=pos.getX(i),z=pos.getZ(i),h=data[i]/10;
    let y=h;
    if (!near && Math.abs(x)<3200 && Math.abs(z)<2000) y=-15;
    else if(h<.25) y=-1;
    else if(!near) y=h*1.45;
    // The 20 m DTM interpolates a shelf over the water in front of the quays.
    // Use the vector waterfront instead at the edge of the town centre.
    if(near && z>=-180 && z<=440 && x>-1660 && x<-1300) {
      if(x>=-1570+.31*z) y=-2;
      else if(x>=-1590+.29*z) y=Math.min(y,3.02);
    }
    pos.setY(i,y);
    const color=new T.Color(h>530+Math.sin(x/150)*48?0xf3fbff:h>310?0x718496:h>150?0x547863:h>30?0x5d934a:0x89b552);
    if(near && x>-255 && x<325 && z<-295 && z>-606) color.set(0x939da4);
    colors.push(color.r,color.g,color.b);
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  scene.add(new T.Mesh(geo,plain));
}

function town(m,map,heights,scene) {
  const getY=(x,z)=>Math.max(1.6, (heights[(100+Math.round(z/20))*321+160+Math.round(x/20)]||0)/10);
  const palette=[0xe45940,0xfff6dd,0xf7eee1,0xfcc657,0xfaf1d7,0x82acc3,0xac362b];
  for(const [id,type,p] of map.buildings) {
    if(customBuildings.has(id)) continue;
    const [x0,z0]=p[0];
    if(Math.abs(x0)>3150 || Math.abs(z0)>1850) continue;
    if(id===984604720 || id===984606458) {
      const x=(Math.min(...p.map(q=>q[0]))+Math.max(...p.map(q=>q[0])))/2;
      const z=(Math.min(...p.map(q=>q[1]))+Math.max(...p.map(q=>q[1])))/2;
      const building=shoreHouse(id===984606458);
      building.position.set(x,getY(x,z),z);
      building.rotation.y=-.095;
      scene.add(building);
      continue;
    }
    let len=0,a=0;
    for(let i=1;i<p.length;i++) {
      const dx=p[i][0]-p[i-1][0],dz=p[i][1]-p[i-1][1];
      const d=Math.hypot(dx,dz);
      if(d>len) { len=d; a=Math.atan2(-dz,dx) }
    }
    if(len<3) continue;
    const c=Math.cos(a),s=Math.sin(a);
    const u=p.map(([x,z])=>x*c-z*s),v=p.map(([x,z])=>z*c+x*s);
    const w=Math.max(...u)-Math.min(...u),d=Math.max(...v)-Math.min(...v);
    const midU=Math.min(...u)+w/2,midV=Math.min(...v)+d/2;
    const x=midU*c+midV*s,z=midV*c-midU*s;
    const y=getY(x,z),h=type==='garage'?3:5+id%4;
    const downtown=x>-1730&&x<-1375&&z>-100&&z<500;
    if(w*d>520 || type==='industrial' || (downtown && type==='retail')) {
      const top=y+Math.min(19,7+w/12);
      m.slab(p,id===158797130?0xbdcdda:palette[id%7],Math.max(0,y-6),top);
      m.slab(p,0x647988,top,top+.6);
      for(let i=1;i<p.length;i++) {
        const [u,v]=p[i-1],[j,k]=p[i], n=Math.floor(Math.hypot(j-u,k-v)/5);
        for(let bay=0;bay<n;bay++) {
          const f=(bay+.5)/n;
          const a=u+(j-u)*f,b=v+(k-v)*f,angle=Math.atan2(v-k,j-u);
          m.box(0x396280,a,top-3,b,2.6,1.85,.34,angle);
          if(downtown) {
            m.box(white,a,top-4,b,2.87,.17,.48,angle);
            m.box(white,a,top-3,b,.09,2,.42,angle);
            if(type==='apartments') {
              m.box(0xa8acac,a,top-4.21,b,3.84,.24,2.8,angle);
              m.box(0x7393a6,a,top-3.64,b,3.81,.88,2.73,angle);
              m.box(0x344658,a,top-3.16,b,3.85,.09,2.82,angle);
            }
            m.box(0x193e56,a,y+1.68,b,4.56,2.91,.31,angle);
            m.box(0xe2c89a,a,y+3.42,b,4.8,.21,1.35,angle);
            m.box(white,a,y+1.64,b,.1,3,.36,angle);
          }
        }
      }
    } else {
      m.box(palette[id%7],x,y+h/2-1.5,z,w,h+3,d,a);
      m.part(roof,id%4?0x334552:0xa73a29,x,y+h+.7,z,w+1,3.4,d*1.24,a);
      if (w>6) for(const side of [-1,1]) {
        m.box(0x315267,x+c*w*.22+s*d*.5*side,y+h*.6,z-s*w*.22+c*d*.5*side,2,1.7,.22,a);
      }
    }
  }
  for(const road of map.roads) for(let i=1;i<road.length;i++) {
    const [x,z]=road[i-1],[u,v]=road[i];
    if(Math.abs(x)>3150||Math.abs(z)>1600) continue;
    if(x>-1565&&x<-1450&&z>100&&z<340) {
      const a=Math.max(3.2,getY(x,z)+.1),b=Math.max(3.2,getY(u,v)+.1);
      m.beam(0xb4b4aa,[x,a-.11,z],[u,b-.11,v],10,.32);
      m.beam(0x616970,[x,a,z],[u,b,v],7,.3);
      const n=Math.round(Math.hypot(u-x,v-z)/6);
      for(let j=0;j<n;j++) {
        const t=(j+.5)/n;
        m.box(0xf4d476,x+(u-x)*t,a+(b-a)*t+.17,z+(v-z)*t,.13,.03,2.8,Math.atan2(u-x,v-z));
      }
    } else m.beam(0x757f7c,[x,getY(x,z)+.1,z],[u,getY(u,v)+.1,v],5,.3);
  }
  for(const pier of map.piers) for(let i=1;i<pier.length;i++) {
    m.beam(0xa38a6a,[pier[i-1][0],.5,pier[i-1][1]],[pier[i][0],.5,pier[i][1]],3,1);
  }
  for(const [name,p] of map.bridges) bridge(m,name,p);
  let seed=1234;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  for(let i=0;i<9000;i++) {
    const x=rand()*5100-2550,z=rand()*3100-1550,y=getY(x,z);
    if(y<(Math.abs(x)<1250 && z<80?10:38)||y>260) continue;
    const h=6+rand()*11;
    m.part(pine,rand()>.5?0x296043:0x40814d,x,y+h*.28,z,h*.65,h*1.47,h*.65);
  }
}

export function buildWorld(scene,map,land,mountains) {
  terrain(scene,land,321,201,20);
  terrain(scene,mountains,251,251,128);
  const m=new Model();
  for(const coast of map.land) m.slab(coast,0x859963,-2,1.55);
  // Follow mapped shore segments west of town with a rocky foreshore.
  for(const coast of map.land)for(let i=1;i<coast.length;i++) {
    const [x,z]=coast[i-1],[u,v]=coast[i];
    if(x>-2100||x<-2780||z<0||z>210)continue;
    const n=Math.ceil(Math.hypot(x-u,z-v)/1.7);
    for(let j=0;j<n;j++) {
      const f=j/n,r=Math.sin(j*55+i);
      m.part(cube,j%3?0x767d79:0x9c9987,x+(u-x)*f,.64,z+(v-z)*f-1,3.3,2.05,2.87,r,r*.25,r*.32);
    }
  }
  town(m,map,land,scene);
  buildCentre(scene,Model,map);
  factory(m,scene);
  scene.add(m.mesh());
}

export function boat() {
  const m=new Model();
  // Hull rings, bow towards local -Z.
  const outline=[[-1.65,3.65],[-1.85,-1.5],[-1.32,-3.45],[0,-4.6],[1.32,-3.45],[1.85,-1.5],[1.65,3.65]];
  const hull=new T.ExtrudeGeometry(new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z))),
    {depth:1.15,bevelEnabled:true,bevelSize:.23,bevelThickness:.3,bevelSegments:2});
  m.part(hull,red,0,-.45,0,1,1,1,0,-pi/2);
  m.slab(outline,0xb5c4c0,.94,1.03);
  outline.forEach(([x,z],i)=>{
    const [u,v]=outline[(i+1)%outline.length];
    for (const [y,w,h,col] of [[.63,.54,.45,dark],[1,.28,.2,white],[1.57,.07,.07,white]]) {
      m.beam(col,[x,y,z],[u,y,v],w,h);
    }
    m.part(tube,white,x,1.29,z,.08,.58,.08);
  });
  m.box(white,0,1.6,-.78,2.56,1.2,3);
  m.box(0x12435c,0,2.57,-.78,2.56,1.09,2.92);
  m.box(0x367390,0,2.8,.71,2.52,.37,.04);
  for(const x of [-1.25,0,1.25]) for(const z of [-2.24,.7]) m.box(white,x,2.61,z,.12,1.25,.12);
  for(const x of [-1.29,1.29]) {
    m.box(white,x,2.57,-.78,.1,1.09,.13);
    m.box(red,x,1.82,-.78,.09,.22,3);
    for(const z of [1.6,2.5,-2.5]) m.part(oval,0x182630,x*1.6,.85,z,.5,1,.5);
  }
  m.box(white,0,3.18,-.77,3,.22,3.45);
  m.box(red,0,3.34,-.77,2.94,.15,3.38);
  m.part(tube,dark,0,4,-.95,.15,1.45,.15);
  m.part(tube,white,0,4.73,-.95,.8,.24,.8);
  m.part(tube,gold,.91,3.63,.25,.28,.45,.28);
  m.part(tube,dark,-.96,4.15,-1.16,.045,1.6,.045);
  m.part(tube,white,1.48,2.36,2.9,.06,2.83,.06);
  // Flag streams aft.
  m.box(red,1.48,3.27,3.62,.04,.94,1.44);
  for(const [c,t] of [[white,.25],[blue,.13]]) {
    m.box(c,1.48,3.27,3.62,c===white?.05:.06,t,1.44);
    m.box(c,1.48,3.27,3.42,c===white?.05:.06,.94,t);
  }
  for(let i=0;i<8;i++) m.part(new T.TorusGeometry(.46,.112,7,8,pi/4+.01),i%2?white:0xff5921,-.68,1.72,.86,1,1,1,0,0,i*pi/4);
  for (const x of [-.67,.67]) {
    m.box(dark,x,.61,3.94,.98,1.67,.97);
    m.box(0x425467,x,1.43,3.94,.88,.1,.88);
    m.box(red,x,.98,4.436,.92,.14,.04);
    m.box(white,x,.81,4.436,.65,.06,.04);
  }
  m.box(blue,.72,1.35,1.86,1.23,.65,1);
  m.box(white,.72,1.72,1.86,1.29,.13,1.06);
  return m.mesh();
}

// Seafront timber house. The roof and veranda are modelled from the exterior photos.
function shoreHouse(garage) {
  const m=new Model(),wall=0xf4efdf,trim=0xffffff,tile=0xab422c,glass=0x27526a;
  const w=garage?8:14,d=garage?9:8,eave=garage?2.9:5.5;
  m.box(0x969692,0,-.82,0,w-.15,2.5,d-.15);
  m.box(wall,0,eave/2+.17,0,w,eave-.34,d);
  function gable(span,depth,y,rise,front) {
    const a=front?pi/2:0;
    const g=new T.Shape([new T.Vector2(-span/2,0),new T.Vector2(0,rise),new T.Vector2(span/2,0)]);
    const wallDepth=front?d:depth;
    const prism=new T.ExtrudeGeometry(g,{depth:wallDepth,bevelEnabled:false});
    m.part(prism,wall,front?0:-depth/2,y,front?-wallDepth/2:0,1,1,1,front?0:pi/2);
    const coords=(x,h,z)=>front?[x,h,z]:[z,h,x];
    for(const s of [-1,1]) {
      const end=s*(span/2+.4);
      if(front || garage) {
        m.beam(tile,coords(0,y+rise+.22,0),coords(end,y-.18,0),depth+.78,.25);
      } else {
        // The cross gable interrupts both eaves.
        for(const x of [-5.11,5.11])m.beam(tile,coords(0,y+rise+.22,x),coords(end,y-.18,x),4.54,.25);
        m.beam(tile,coords(0,y+rise+.22,0),coords(.89*end,y+.26,0),5.7,.24);
      }
      for(const t of [-1,1]) {
        const z=t*(depth/2+.4);
        m.beam(trim,coords(0,y+rise+.22,z),coords(end,y-.23,z),.17,.33);
      }
    }
    m.box(tile,0,y+rise+.22,0,depth+1,.24,.24,a);
  }
  gable(d,w,eave,garage?2.2:3.55,false);
  if(garage) {
    for(const x of [-1.86,1.86])m.box(0xd1d5cf,x,1.48,d/2,3.28,2.3,.2);
    return m.mesh();
  }
  m.box(0xa53926,1.9,8.95,.9,.72,1.7,.72);
  m.box(0x5c5450,1.9,9.86,.9,.85,.15,.85);
  function windowBay(x,y,z,width,height) {
    m.box(trim,x,y,z,width+.2,height+.24,.17);
    m.box(glass,x,y,z,width,height,.195);
    m.box(trim,x,y,z,.07,height,.23);
    m.box(trim,x,y+height*.22,z,width,.068,.23);
    m.box(trim,x,y-height/2-.07,z,width+.33,.12,.32);
  }
  for(const side of [-1,1]) {
    for(const x of [-5.76,-3.92,3.92,5.76]) windowBay(x,1.97,side*4,1.28,1.86);
    for(const x of [-4.8,4.8])windowBay(x,4.56,side*4,1.16,.5);
    for(let i=0;i<16;i++)m.box(0xe0ddd1,0,.53+i*.19,side*4,14,.024,.05);
    m.box(trim,0,3.61,side*4,14.3,.2,.28);
    m.box(trim,side*6.95,2.88,0,.24,5.3,8.3);
    m.box(wall,0,4.8,side*3,5.8,2.4,2);
    for(const x of [-1.3,1.3])windowBay(x,5.01,side*4,1.4,2.1);
    const z=side*6.48;
    m.box(trim,0,3.6,side*5.3,6.16,.27,2.75);
    m.box(trim,0,4.6,z,6.1,.13,.18);
    for(let i=-16;i<=16;i++) m.box(trim,i*.18,4.1,z,.098,.96,.1);
    for(const x of [-2.9,-.96,.96,2.9]) {
      m.box(trim,x,5.15,z,.15,3.1,.15);
      if(Math.abs(x)<2)m.box(trim,x,7.2,z,.13,1.77,.13);
    }
    for(const x of [-1.94,0,1.94]) {
      const y=x===0?6.45:5.44;
      for(let i=0;i<12;i++) {
        const point=k=>[x+.96*Math.cos(pi*k/12),y+.96*Math.sin(pi*k/12),z];
        m.beam(trim,point(i),point(i+1),.095,.1);
      }
    }
    for(const x of [-2.9,2.9])m.box(trim,x,4.61,side*5.35,.14,.12,2.44);
  }
  gable(6,13,5.99,2.8,true);
  m.box(wall,0,1.73,-5.25,5.96,3.55,2.55);
  for(let x=-2.25;x<=2.25;x+=1.5)windowBay(x,2.12,-6.53,1.29,2.16);
  for(const x of [-2.9,-1,1,2.9])m.box(trim,x,1.99,6.45,.18,3.2,.18);
  m.box(0x30484c,0,1.65,4,1.48,2.6,.16);
  m.box(wall,-7.9,1.55,0,1.8,3,7.6);
  m.box(tile,-7.84,3.23,0,2.54,.19,8.07,0,0,.26);
  for (let i=0;i<26;i++) {
    const x=i%2?10.5:-11.6,z=-13+Math.floor(i/2)*1.1;
    m.part(oval,i%3?0x477439:0x588b3c,x,.05,z,1.85,2.3,1.9);
  }
  for(const [x,z,h] of [[-13,-7,7],[13,-4,6],[11,-10,4],[-19,-1,6],[19,-8,7]]) {
    m.part(tube,0x806451,x,h*.3,z,.34,h*.9,.34);
    for(let j=0;j<6;j++) {
      const r=j*2.4;
      m.part(oval,[0x427237,0x659932,0x729b3b][j%3],x+Math.sin(r)*1.4,h*.7+j*.46,z+Math.cos(r)*1.4,3.7,3.9,3.6);
    }
  }
  return m.mesh();
}

// Hull stations run from stern to bow along local X. Each ring is a horizontal
// cross section, with narrower ends at the waterline and a flared bow above it.
export function wellboat({name,x,z,yaw}) {
  const group=new T.Group(),m=new Model();
  const crimson=0xa31429,deck=0xd8dfe2,glass=0x123144,pipe=0xa6b2bb,paint=0xf9fbfa;
  const outline=[[-42,6],[-38,9],[-32,9.5],[16,9.5],[25,9],[32,7.6],[38,5],[41,2.9],[42,0]];
  const ring=(line,y)=>[...line,...line.slice().reverse().map(([x,w])=>[x,-w])].map(([x,z])=>[x,y,z]);
  function belt(lower,upper,color) {
    const positions=[];
    for(let i=0;i<lower.length;i++) {
      const j=(i+1)%lower.length;
      positions.push(...lower[i],...lower[j],...upper[j],...lower[i],...upper[j],...upper[i]);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    m.part(geo,color,0,0,0);
  }
  const base=outline.map(([x,w])=>[x>20?x*.9:x,w*(x>20?.77:.98)]);
  belt(ring(base,-1.2),ring(base,.52),dark);
  belt(ring(base,.52),ring(outline,5.3),crimson);
  m.part(oval,crimson,36,1,0,10,4,6);
  const aft=outline.slice(0,3).concat([[-21,9.5]]);
  const bow=[[9,9.5],...outline.slice(3)];
  function level(line,y,h,color) {
    m.slab(ring(line,y).map(([a,,b])=>[a,b]),color,y,h);
  }
  level(outline,5.18,5.34,deck);
  level(bow,5.3,11.5,crimson);
  level(bow,11.5,12.41,paint);
  level(aft,5.3,9.06,crimson);
  level(aft,9.06,10.9,paint);
  // Octagonal, outward-sloping wheelhouse with a continuous band of windows.
  const cabin=[[6,5.9],[9,8],[21,8],[25,5.1],[26,0]];
  const top=cabin.map(([a,b])=>[16+(a-16)*1.1,b*1.1]);
  level([[12,6],[23,6],[30,4],[31,0]],12.4,15,paint);
  level(cabin,15,16,paint);
  const low=ring(cabin,16),high=ring(top,18.7);
  belt(low,high,glass);
  level(top,18.7,19.4,paint);
  for(let i=0;i<low.length;i++) {
    const j=(i+1)%low.length;
    const count=Math.ceil(Math.hypot(low[i][0]-low[j][0],low[i][2]-low[j][2])/2.25);
    for(let k=0;k<count;k++) {
      const point=p=>p[i].map((n,t)=>n+(p[j][t]-n)*k/count);
      m.beam(paint,point(low),point(high),.16,.16);
    }
  }
  m.box(paint,-31.3,13,0,13,4.4,14);
  m.box(deck,-31.3,15.25,0,13.56,.32,14.5);
  for(const side of [-1,1]) {
    const b=side*9.5;
    for(const x of [-34,-30,-26,-22.9])m.box(glass,x,9.89,b,2.95,.97,.12);
    for(const x of [12,15,18,21,24])m.box(glass,x,10.16,side*(x>16?9.57-(x-16)*.057:9.54),1.09,1.63,.2);
    for(const x of [13,16,19,22])m.box(glass,x,13.92,side*6.04,1.65,.8,.15);
    for(const x of [-36,-33,-30,-27])m.box(glass,x,13.65,side*7.02,1.38,.85,.12);
    for(const y of [2,5.05])m.box(0x681125,-4,y,b,51,.15,.14);
    for(let i=-20;i<8;i+=2)m.box(pipe,i,6.07,b,.072,1.5,.08);
    for(const y of [6.15,6.78])m.box(pipe,-6,y,b,29,.075,.08);
    // Midship pipe racks, live-fish transfer hoses and articulated cranes.
    for(const y of [6.1,6.94,7.76]) {
      m.part(tube,pipe,-6,y,side*5.7,.62,26,.62,0,0,pi/2);
      m.part(tube,blue,5.6,y,side*5.7,.78,1.2,.78,0,0,pi/2);
    }
    for(const x of [-17,-11,-5,1,7]) {
      m.part(tube,deck,x,6.37,side*2.6,4.4,2.1,4.4);
      m.part(tube,blue,x,7.57,side*2.6,4,.27,4);
    }
    for(const [a,b,h] of [[-24,-12,21],[8,-3,15]]) {
      const z=side*6.5;
      m.part(tube,paint,a,10,z,1.45,8,1.45);
      m.part(tube,blue,a,14,z,1.75,.68,1.75);
      m.beam(paint,[a,14,z],[b,h,z],.7,.92);
      m.beam(pipe,[a,12,z],[b,h,z],.25,.27);
      m.beam(dark,[b,h,z],[b,9,z],.06,.06);
      m.box(gold,b,8.95,z,.44,.62,.44);
    }
    for(let x=10;x<=28;x+=2) m.box(paint,x,13,side*(x<17?9.26:9.26-(x-16)*.092),.08,1.2,.08);
    m.beam(paint,[10,13.6,side*9.26],[28,13.6,side*8.3],.1,.1);
    const outward=side>0?0:pi;
    sign(group,'NORDLAKS',-28.9,7.7,side*9.57,12.3,2.24,outward,'#fff','#a31429');
    sign(group,'POWERED BY LNG',-28.9,6.05,side*9.57,10.2,1.38,outward,'#fff','#a31429');
    sign(group,name.toUpperCase(),29,10.45,side*8.39,8.5,1.58,outward+side*.197,'#fff','#a31429');
    m.part(oval,paint,14,20.24,side*4.7,1.7,1.8,1.7);
    m.part(tube,pipe,-34,16,side*4,1.3,2.4,1.3);
  }
  m.part(tube,paint,16,22,0,.57,6,.57);
  for(const y of [21.3,23.4])m.box(paint,16,y,0,.28,.18,5);
  m.part(tube,dark,16,25.8,0,.13,2,.13);
  m.box(blue,16,25,0,3,.26,.4);
  group.add(m.mesh());
  group.scale.set(shipLength/84,1,shipBeam/19);
  group.position.set(x,0,z);
  group.rotation.y=yaw;
  return group;
}

export function salmon() {
  const m=new Model();
  m.part(oval,0xe5e6db,0,0,0,4.7,1.55,1.15);
  m.part(oval,0x268797,0,.27,0,4.44,1.17,1.05);
  m.part(oval,0xff8456,0,-.04,0,4.39,.7,1.18);
  for(const side of [-1,1]) {
    m.part(oval,dark,1.58,.16,side*.41,.26,.26,.14);
    m.part(oval,0xff744a,-2.26,side*.33,0,1.8,.6,.28,0,0,-side*.65);
    m.part(oval,0xff7b53,.34,-.36,side*.55,.9,.36,.2,0,0,.58);
    for(let i=0;i<7;i++) m.part(oval,blue,-1.3+i*.36,.3+.12*(i%2),side*(.54-.045*(i-3)**2/3),.13,.13,.15);
  }
  m.part(oval,0xe07452,-.35,.83,0,1,.6,.23,0,0,-.65);
  return m.mesh();
}
