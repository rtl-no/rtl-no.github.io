import * as T from '../finn-laksen/three.module.min.js';

export const names=['Tennisball','Tyggebein','Badering','Gulrot','Gullkrone','Sjøstjerne','Gummiand','Iskrem','Fluesopp','Rød sløyfe'];
const gold=0xffb319,red=0xf3394b,cream=0xfff3c8;
const sphere=new T.SphereGeometry(1,20,14);
const ring=new T.TorusGeometry(.44,.15,12,32);
const cone=new T.ConeGeometry(.3,.78,20);
const halo=new T.TorusGeometry(.8,.034,8,40);
const glow=new T.MeshBasicMaterial({color:0xffed73});
const mats=new Map();

export function treasure(id) {
  const root=new T.Group(),toy=new T.Group();
  root.add(toy);
  function part(g,c,x=0,y=0,z=0) {
    if(!mats.has(c)) mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.55}));
    const m=new T.Mesh(g,mats.get(c));
    m.position.set(x,y,z);
    toy.add(m);
    return m;
  }
  function ball(c,x,y,z,r,h=r,d=r) {
    const m=part(sphere,c,x,y,z);
    m.scale.set(r,h,d);
    return m;
  }
  if(id===0) {
    ball(0xb7ed22,0,0,0,.5);
    for(const s of [-1,1]) part(ring,cream,0,s*.31).scale.set(.78,.78,.29);
    toy.rotation.z=.55;
  } else if(id===1) {
    ball(cream,0,0,0,.6,.155,.155);
    for(const x of [-.45,.45]) for(const y of [-.14,.14]) ball(cream,x,y,0,.18);
    toy.rotation.z=.44;
  } else if(id===2) {
    part(ring,0xff467e);
    for(const x of [-.44,.44]) ball(cream,x,0,0,.16,.17,.16);
  } else if(id===3||id===7) {
    part(cone,id===3?0xff7023:0xe29c52,0,-.16).rotation.z=Math.PI;
    if(id===3) for(const x of [-.14,0,.14]) ball(0x60c342,x,.35,0,.09,.24).rotation.z=-x*3;
    else ball(0xff6798,0,.28,0,.34);
  } else if(id===4) {
    part(new T.CylinderGeometry(.46,.39,.34,20),gold,0,-.14);
    for(let j=0;j<6;j++) {
      const x=.37*Math.sin(j*Math.PI/3),z=.37*Math.cos(j*Math.PI/3);
      part(cone,gold,x,.1,z).scale.set(.7,.63,.7);
      ball(red,x,.36,z,.073);
    }
  } else if(id===5) {
    for(let j=0;j<5;j++) {
      const a=j*Math.PI*.4;
      ball(0xff6848,.26*Math.sin(a),.26*Math.cos(a),0,.16,.36,.16).rotation.z=-a;
    }
  } else if(id===6) {
    ball(gold,0,-.17,0,.49,.31,.36);
    ball(gold,.19,.22,0,.29);
    ball(0xff6422,.45,.17,0,.2,.08,.17);
    for(const s of [-1,1]) ball(0x181829,.31,.29,s*.25,.049);
  } else if(id===8) {
    ball(cream,0,-.15,0,.23,.39,.22);
    ball(red,0,.18,0,.5,.33,.5);
    for(let j=0;j<6;j++) ball(cream,.38*Math.sin(j*Math.PI/3),.33,.38*Math.cos(j*Math.PI/3),.088);
  } else {
    for(const s of [-1,1]) ball(red,s*.3,0,0,.27,.37,.16);
    ball(gold,0,0,0,.18);
  }
  const circle=new T.Mesh(halo,glow);
  circle.rotation.x=Math.PI/2;
  circle.position.y=.17;
  root.add(circle);
  for(let j=0;j<5;j++) {
    const a=j*2*Math.PI/5,star=new T.Mesh(new T.OctahedronGeometry(.073),glow);
    star.scale.y=1.8;
    star.position.set(.83*Math.sin(a),j*.31+.38,.83*Math.cos(a));
    root.add(star);
  }
  return {root,toy};
}
