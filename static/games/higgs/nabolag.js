import * as T from '../finn-laksen/three.module.min.js';

// Local coordinates: positive depth points out of the front door. The street
// has two different house types, with a line of garages near the playground.
const roof=0x45454d,white=0xfff7e5,wood=0xaa6839,iron=0x303946,glass=0x5f899a;

export function njordHouse({part,at,x,y,w,d,yaw,kind,label}) {
  const row=kind==='row',garage=kind==='garage',home=x===-3.35;
  const wall=garage?0x64656a:!row?0xf4efdd:home?0x94908a:
    x===-6?0x514f59:x===-21?0xeeeae0:0x645f60;
  const width=garage||row?w:w-3.1,center=garage||row?0:-1.55;
  const face=d/2,h=garage?2.55:5.5,rise=garage?1.65:3.08;
  part(0x8b8883,center,-.91,0,width,2.25,d);
  part(wall,center,h/2+.1,0,width,h,d);
  const angle=Math.atan2(rise,face);
  for(let i=0;i<14;i++) part(wall,center,h+rise*i/14,0,width,rise/14+.03,d*(1-i/14));
  for(const side of [1,-1]) {
    const len=Math.hypot(rise,face)+.54;
    part(roof,center,h+rise/2+.14,side*face/2,width+.23,.22,len,side*angle);
    part(iron,center,h,side*(face+.19),width+.28,.15,.19);
    for(let k=1;k<len/.34;k++) {
      const v=k*.34;
      part(0x58575e,center,h+rise+.245-v*Math.sin(angle),side*v*Math.cos(angle),width+.24,.06,.072,side*angle);
    }
    if(garage) {
      for(const i of [-1.5,-.5,.5,1.5]) {
        part(0xc9c6bc,i*w/4,1.09,side*(face+.04),w/4-.17,2.17,.08);
        for(let j=1;j<6;j++) part(0x959795,i*w/4,j*.36,side*(face+.09),w/4-.18,.022,.016);
      }
      continue;
    }
    const window=(u,b,l,t)=>{
      part(white,u,b,side*(face+.06),l+.16,t+.18,.13);
      part(glass,u,b,side*(face+.133),l,t,.035);
      part(0x9dc6cd,u,b+.18,side*(face+.16),l-.03,t*.52,.01);
      part(white,u,b-t/2-.08,side*(face+.13),l+.25,.105,.26);
      if(l>1.45) part(white,u,b,side*(face+.19),.089,t,.05);
    };
    window(center-1.52,4.14,2.19,1.14);
    window(center+1.34,4.14,row?1.06:2.62,1.14);
    window(center-1.52,1.55,2.34,1.29);
    if(side<0)window(center+1.5,1.55,1.43,1.29);
    part(iron,center+width/2-.05,2.79,side*(face+.14),.117,5.51,.115);
  }
  if(garage)return;
  part(0x6f6560,-1.3,h+rise,0,.53,2.43,.57);
  part(iron,-1.3,h+rise+1.22,0,.62,.09,.64);
  for(let i=1;i<=31;i++)part(wall,center,i*.169,face+.019,width,.023,.045);
  // Small tiled canopies on the terrace, longer roofs over the carports opposite.
  const u=center+1.1,canopy=row?3.48:7.16,m=row?u+.18:u+1.91;
  part(white,u,1.29,face+.09,1.24,2.21,.14);
  part(home?wood:0xebe7da,u,1.27,face+.17,1.06,2.12,.07);
  for(let j=0;j<5;j++)part(home?0x965027:0xd6d1c4,u-.36+j*.18,1.25,face+.22,.016,1.96,.016);
  part(0xc18b38,u-.39,1.18,face+.25,.18,.055,.08);
  part(0xc5c0b6,u,.1,face+.85,2.62,.35,1.71);
  part(roof,m,2.89,face+.78,canopy,.145,2.14,.45);
  for(let j=0;j<6;j++)part(0x595963,m,3.4-j*.143,face-.12+j*.3,canopy,.063,.087,.45);
  for(const edge of [-1,1])part(row?iron:white,m+edge*(canopy/2-.17),1.22,face+1.59,.122,2.52,.122);
  part(iron,m,2.42,face+1.75,canopy,.115,.115);
  part(iron,u+.91,2.03,face+.175,.25,.28,.24);
  part(0xffde82,u+.91,2.03,face+.216,.21,.21,.25);
  if(row) {
    for(const edge of [-1,1]) {
      for(let i=0;i<6;i++)part(0x484851,edge*(w/2-.085),.17+i*.16,face+1.48,.095,.137,2.93);
      for(let i=0;i<3;i++)part(iron,edge*(w/2-.085),.5,face+.2+i*1.38,.125,1.2,.126);
    }
    // Low store cupboards, planters and steps along the downhill footway.
    if(!home) {
      part(wall,-2.15,.8,face+1.12,2.21,1.98,1.94);
      for(let i=1;i<12;i++)part(wall,-2.15,i*.146,face+2.096,2.2,.025,.022);
      part(iron,-2.15,1.83,face+1.13,2.39,.123,2.25,.091);
      part(0xada8a1,-1.88,.26,face+2.44,2.53,.42,.64);
      part(0x477339,-1.88,.585,face+2.44,2.31,.31,.51);
      part(0xb7ada2,u,.062,face+1.92,2.69,.18,.45);
    }
    if(home) {
      const [X,Z]=at(u-.928,face+.12);
      label('23',X,y+1.83,Z,yaw,.61,.54);
    }
  } else {
    part(0xaca699,center+width/2+1.56,1.2,face-3.12,3.1,2.5,.14);
    part(roof,center+width/2+1.56,2.64,face-1.74,3.1,.23,3.46);
    part(white,center+width/2+3,1.27,face-.11,.16,2.7,.16);
    for(const i of [-1.65,1.65])part(0x7992a4,center+i,h+rise*.5+.29,face/2,1.2,.13,1.22,angle);
  }
}

export function school({part,at,label,x,y,w,d,yaw}) {
  const tall=x===170,h=tall?8.9:4.75;
  const brown=0x504a45;
  part(brown,0,h/2-1,0,w,h+2,d);
  part(0x6d7273,0,h,0,w+.44,.23,d+.44);
  for(const side of [-1,1]) {
    for(let i=-w/2+.16;i<w/2;i+=.42)part(0x605952,i,h/2,side*d/2,.067,h,.07);
    for(let i=1.75;i<w-1.55;i+=3.46) {
      for(const level of (tall?[1.9,5.84]:[1.9])) {
        const b=level>3?.95:1.56;
        part(white,i-w/2,level,side*(d/2+.05),3.21,b,.17);
        part(0x83abae,i-w/2,level,side*(d/2+.15),3.01,b-.17,.09);
        part(white,i-w/2+.82,level,side*(d/2+.238),.073,b,.04);
      }
      part(wood,i-w/2-1.67,1.7,side*(d/2+.1),.13,3.5,.18);
    }
    part(0x65686a,0,3.88,side*(d/2+1.07),w+.18,.155,2.73,side*.32);
    for(let i=-d/2+1.8;i<d/2-1.6;i+=3.5){
      part(white,side*w/2,1.91,i,.17,1.76,3.25);
      part(glass,side*(w/2+.1),1.91,i,.1,1.54,3.06);
      part(white,side*(w/2+.19),1.91,i,.07,1.54,.08);
    }
    part(0x67676a,side*(w/2+1),3.86,0,2.56,.21,d);
  }
  part(0xb45d26,0,1.25,d/2+.32,1.62,2.55,.16);
  if(tall) {
    const [u,v]=at(-3,d/2+.2);
    label('TEINÅ   SKOLE',u,y+7.56,v,yaw,12.5,1.76,'#524d49');
  }
}

export const bowls=[[284,-190,5.2,8],[299,-193,8,4.8],[289,-204,4.8,6.1]];
export function bowlDepth(x,z) {
  if(x<276||x>309||z< -212||z> -180)return 0;
  for(const [a,b,w,d] of bowls) {
    const r=Math.hypot((x-a)/w,(z-b)/d);
    if(r<1)return 1.65*Math.sqrt(1-r**4);
  }
  return 0;
}


// The play area is between the terrace and the two garage blocks.
export function landmarks({box,shape,height,round,tree}) {
  const cylinder=new T.CylinderGeometry(.5,.5,1,16);
  const pole=(color,x,y,z,w,h)=>shape(cylinder,color,x,y,z,w,h,w);
  const red=0xce3333,green=0x21594e,yellow=0xffbb14;
  function swings(x,z,color,beam) {
    const y=height(x,z);
    for(const side of [-1,1]) {
      for(const k of [-1,1])box(color,x+side*2.53,y+1.16,z+k*.74,.134,3.46,.14,0,-k*.43);
      for(const k of [-1,1])pole(iron,x+side*1.24+k*.35,y+1.78,z,.037,1.97);
      box(iron,x+side*1.24,y+.785,z,.91,.18,.44);
    }
    box(beam,x,y+2.765,z,5.54,.23,.25);
  }
  for(const [x,z] of [[10,-15],[2,-27],[35,-5],[63,-14]]) {
    const h=height(x,z);
    pole(0x9ba6ac,x,h+2.85,z,.095,5.7);
    box(0x8a949b,x,h+5.7,z,.64,.14,.33);
    box(0xfff2bb,x,h+5.6,z,.41,.06,.26);
  }
  swings(17,-18,green,0xaf4c31);
  for(const k of [-1,1])for(let j=-3;j<3;j++) {
    const x=25+j+.5,z=-11+k*3;
    box(0xab916d,x,height(x,z)+.045,z,1,.135,.137);
    box(0xab916d,25+k*3,height(25+k*3,-11+j+.5)+.045,-11+j+.5,.137,.135,1);
  }
  const y=height(25,-11);
  pole(wood,25,y+.19,-11,2.36,.21);
  pole(yellow,25,y+.55,-11,.156,.8);
  for(let j=0;j<24;j++) {
    const a=j*Math.PI/12,x=25+1.08*Math.sin(a),z=-11+1.08*Math.cos(a);
    box(red,x,y+1.13,z,.32,.062,.07,a);
    if(j%4===0) {
      pole(red,x,y+.71,z,.076,.85);
      box(red,25+.73*Math.sin(a),y+.6,-11+.73*Math.cos(a),.75,.09,.41,a);
    }
  }
  const sy=height(17,-10);
  for(const s of [-1,1]) {
    box(yellow,17+s*.53,sy+1.05,-10,.11,1.68,1.14);
    box(red,17+s*.48,sy+.69,-8.77,.12,.26,2.75,0,.47);
    box(iron,17+s*.51,sy+.66,-10.89,.08,1.72,.08,0,.26);
  }
  for(let i=0;i<5;i++)box(wood,17,sy+.26*i,-11+i*.085,1.03,.09,.14);
  box(0xff8736,17,sy+.64,-8.76,.95,.145,2.82,0,.47);
  const cy=height(16,-14);
  for(const dx of [-.91,0,.91])pole(iron,16+dx,cy+1.01,-14,.094,2.4);
  box(red,16.46,cy+1.06,-14,.91,2.04,.159);
  for(let i=0;i<6;i++) {
    box(yellow,15.54,cy+.3+i*.335,-14,.9,.067,.065);
    shape(round,iron,16.46+(i%2?.18:-.18),cy+.24+i*.316,-13.9,.15,.136,.15);
  }
  for(const a of [-1,1]) {
    const z=-20.4+a*1.85,b=height(23,z);
    for(const k of [-1,1])box(iron,23+k*.93,b+.31,z,.1,.76,.42);
    for(let i=0;i<3;i++)box(wood,23,b+.62,z+(i-1)*.19,2.43,.09,.178);
    for(let i=0;i<2;i++)box(wood,23,b+.83+i*.216,z-.24*a,2.43,.2,.087);
  }
  // Spring riders by the curved path
  for(const [x,z,color] of [[21,-13,red],[14,-7,yellow],[14,-10,0xed8367]]) {
    const ground=height(x,z);
    for(let j=0;j<6;j++)pole(j%2?iron:0x3785a6,x,ground+.1+j*.077,z,.34,.069);
    box(wood,x,ground+.58,z,.51,.12,.88);
    for(const s of [-1,1]){
      shape(round,color,x+s*.23,ground+.62,z,.115,.58,1.15);
      shape(round,color,x+s*.23,ground+1,z+.46,.14,.65,.58);
      shape(round,white,x+s*.3,ground+1.08,z+.5,.075,.156,.156);
      shape(round,iron,x+s*.344,ground+1.08,z+.52,.046,.085,.085);
    }
    box(iron,x,ground+.94,z+.24,.92,.055,.063);
  }
  for(const [x,z] of [[36,-14],[14,-32],[-11,11],[28,5],[48,-10]])tree(x,z,4.6);
  // Teinå schoolyard and basketball hoop
  swings(174,-277,0x9ca6a6,0xbbc4c6);
  tree(179,-269,8.5);
  const base=height(155,-282);
  pole(0x838f99,155,base+1.75,-282,.17,3.62);
  box(white,155.2,base+3.53,-282,.127,1.21,1.93);
  box(red,155.28,base+3.47,-282,.046,.52,.76);
  box(white,155.31,base+3.47,-282,.03,.431,.663);
  for(let i=0;i<14;i++) {
    const a=i*Math.PI/7;
    box(red,155.62+.303*Math.sin(a),base+3.16,-282+.303*Math.cos(a),.16,.044,.057,a);
  }

  // Skatepark lights, rails, low banks and the covered spectator stand
  for(const [x,z] of [[278,-181],[306,-187],[318,-197],[291,-215],[282,-226],[274,-200]]) {
    const b=height(x,z);
    pole(yellow,x,b+4,z,.175,8.1);
    for(const a of [0,Math.PI/2]) {
      box(yellow,x,b+8,z,3,.12,.23,a);
      for(const k of [-1.18,1.18])box(white,x+Math.cos(a)*k,b+7.89,z-Math.sin(a)*k,.63,.158,.42,a);
    }
  }
  for(const [x,z] of [[281,-211],[298,-204],[288,-182]]) {
    const b=height(x,z);
    for(const s of [1,-1])box(0xadbac2,x,b+.396,z+s*1.7,3.34,.26,3.68,0,s*.302);
    box(iron,x-1.98,b+.87,z,.09,.08,7.15);
    for(const k of [-3,3])pole(iron,x-1.98,b+.38,z+k,.104,1.12);
  }
  const a=.37, px=287,pz=-148,py=height(px,pz);
  function stand(color,u,h,v,w,b,d,tilt=0) {
    box(color,px+Math.cos(a)*u+Math.sin(a)*v,py+h,pz-Math.sin(a)*u+Math.cos(a)*v,w,b,d,a,tilt);
  }
  for(let i=0;i<7;i++)stand(0xadaeab,0,.145*i-.38,2.4-.79*i,17,.95+i*.29,.82);
  stand(0x44515a,0,4.7,-.28,17.3,.21,5.85,-.1);
  stand(0x7a7f80,0,3,-2.98,16.8,2.76,.12);
  for(const u of [-8,-4,0,4,8])stand(iron,u,2.37,1.99,.124,5,.134);
  for(const v of [-31,31]) {
    for(const u of [-39,0,39]) {
      const x=295+Math.cos(a)*u+Math.sin(a)*v,z=-111-Math.sin(a)*u+Math.cos(a)*v;
      const b=height(x,z);
      pole(0x94a5b2,x,b+6.5,z,.23,13);
      for(let i=-1;i<=1;i++)box(white,x+i*.87,b+13,z,.76,.73,.36,a,-Math.sign(v)*.4);
    }
  }
}
