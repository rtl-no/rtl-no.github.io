// Metres east and south of 68.57° N, 14.95° E. One grid for physics,
// route planning and the map, so the boat never follows a straight line over land.
export const route=[
  [365,-423,'Nordlaks','Se etter et hopp ved Harald Martin.'],
  [175,-575,'Fabrikkkaia','Rund merdene og se etter Bjørg Pauline ved kaia.'],
  [-671,-542,'Langøysundet','Hold utkikk langs nordsida av Børøya.'],
  [-1416,81,'Hurtigrutemuseet','Se etter laksen foran MS Finnmarken i glasshallen.'],
  [-1310,350,'Børøybrua','Se under brua mellom Børøya og byen.'],
  [-551,695,'Børøysundet','Fortsett østover forbi småbåthavna.'],
  [775,470,'Sørøst på Børøya','Se etter ringer i vannet ved odden.'],
  [1564,-98,'Hadselbrua','Siste laks! Rund østspissen av Børøya.']
];

// Fictional berths. The same positions and dimensions drive the 3D scene and navigation.
export const wellboats=[
  {name:'Harald Martin',x:389,z:-453,yaw:0},
  {name:'Bjørg Pauline',x:233,z:-508,yaw:Math.PI-.067}
];
export const length=84, beam=19;
// Floats and gangways along Havnegata, in the same east/south grid as the coastline.
export const sauna=[[-1449,211],[-1439,211],[-1439,223],[-1449,223],[-1449,211]];
export const gangway=[[-1464,232],[-1447,218]];

function path(g,poly) {
  g.beginPath();
  for(const [x,z] of poly) g.lineTo(x,z);
}

export function bridgePoints(name,line) {
  if(name==='Hadselbrua') return line;
  return Array.from({length:15},(_,i)=>line[0].map((v,j)=>v+(line.at(-1)[j]-v)*i/14));
}

export function chart(map,pens) {
  const size=8, w=648,h=288,center=-512,grid=document.createElement('canvas');
  grid.width=w; grid.height=h;
  const g=grid.getContext('2d',{willReadFrequently:true});
  g.translate(w/2,h/2); g.scale(1/size,1/size);
  g.translate(-center,0);
  g.lineJoin='round'; g.lineCap='round'; g.lineWidth=10;
  const [x1,z1,x2,z2]=pens;
  const barriers=[[[x1,z1],[x2,z1],[x2,z2],[x1,z2],[x1,z1]]];
  for(const {x,z,yaw} of wellboats) {
    const c=Math.cos(yaw),s=Math.sin(yaw),l=length/2,b=beam/2;
    barriers.push([[-l,-b],[l-9,-b],[l,0],[l-9,b],[-l,b],[-l,-b]]
      .map(([a,d])=>[x+c*a+s*d,z-s*a+c*d]));
  }
  for(const poly of [...map.land,...barriers]) {
    path(g,poly); g.fill(); g.stroke();
  }
  for(const p of map.piers) { path(g,p); g.stroke() }
  path(g,sauna);g.fill();g.stroke();
  path(g,gangway);g.stroke();
  path(g,[[-1496,122],[-1474,138],[-1484,166]]);g.fill();g.stroke();
  for(const [name,p] of map.bridges) {
    bridgePoints(name,p).forEach(([x,z],i)=>{
      if(i%2===0) {g.beginPath();g.arc(x,z,6,0,Math.PI*2);g.fill()}
    });
  }
  const pixels=g.getImageData(0,0,w,h).data;
  const open=new Uint8Array(w*h);
  for(let i=0;i<open.length;i++) open[i]=i%w>1 && i%w<w-2 && i>=w*2 && i<w*(h-2) && pixels[i*4+3]<80;
  const at=(x,z)=>Math.floor(z/size+h/2)*w+Math.floor((x-center)/size+w/2);
  const clear=(x,z)=>Math.abs(x-center)<w*size/2 && Math.abs(z)<h*size/2 && open[at(x,z)];
  const costs=new Int32Array(w*h), queue=new Int32Array(w*h);
  const steps=[1,-1,w,-w,w+1,w-1,-w+1,-w-1];
  function setGoal(x,z) {
    costs.fill(-1);
    const target=at(x,z);
    queue[0]=target; costs[target]=0;
    let end=1;
    for(let k=0;k<end;k++) {
      const id=queue[k];
      for(const step of steps) {
        const next=id+step;
        if(!open[next] || costs[next]>=0) continue;
        if(Math.abs(step)>w/2 && (!open[id+Math.sign(step)*w] || !open[id+step-Math.sign(step)*w])) continue;
        costs[next]=costs[id]+1;
        queue[end++]=next;
      }
    }
  }
  function visible(x,z,u,v) {
    // Walk every crossed cell. Sampling at intervals can miss the corner of a pen.
    let id=at(x,z);
    const end=at(u,v),dx=u-x,dz=v-z;
    const sx=Math.sign(dx),sz=Math.sign(dz);
    const tx=size/Math.abs(dx),tz=size/Math.abs(dz);
    let ax=dx ? ((Math.floor(x/size)+(dx>0))*size-x)/dx : Infinity;
    let az=dz ? ((Math.floor(z/size)+(dz>0))*size-z)/dz : Infinity;
    while(id!==end) {
      if(ax<az) {id+=sx;ax+=tx}
      else {id+=sz*w;az+=tz}
      if(!open[id]) return false;
    }
    return true;
  }
  function course(x,z,[u,v]) {
    if(visible(x,z,u,v)) return [u,v];
    let cell=at(x,z),goal=[x,z];
    for(let i=0;i<18;i++) {
      let best=Infinity, chosen=cell;
      for(const step of steps) {
        const next=cell+step;
        if(costs[next]<0||costs[next]>=costs[cell]) continue;
        const nx=center+(next%w-w/2+.5)*size, nz=(Math.floor(next/w)-h/2+.5)*size;
        const score=Math.hypot(u-nx,v-nz);
        if(score<best && visible(x,z,nx,nz)) {
          best=score; chosen=next; goal=[nx,nz];
        }
      }
      if(chosen===cell) break;
      cell=chosen;
    }
    return goal;
  }
  function draw(canvas,boat,level,radar=false) {
    const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
    const scale=radar?W/1350:W/5280;
    ctx.fillStyle='#16668b'; ctx.fillRect(0,0,W,H);
    ctx.save();
    ctx.translate(W/2,H/2); ctx.scale(scale,scale);
    if(radar) ctx.translate(-boat.x,-boat.z);
    else ctx.translate(-center,0);
    ctx.fillStyle='#a8c779'; ctx.strokeStyle='#fff0b9';ctx.lineWidth=5;
    for(const p of map.land) {path(ctx,p);ctx.fill();ctx.stroke()}
    ctx.strokeStyle='#d9daaf';ctx.lineWidth=4;
    for(const p of map.roads) {path(ctx,p);ctx.stroke()}
    ctx.fillStyle='#658280';
    for(const [,,p] of map.buildings) {path(ctx,p);ctx.fill()}
    ctx.strokeStyle='white';ctx.lineWidth=10;
    for(const [,p] of map.bridges) {path(ctx,p);ctx.stroke()}
    ctx.fillStyle='#ddd6bd';
    path(ctx,sauna);ctx.fill();
    path(ctx,gangway);ctx.stroke();
    ctx.fillStyle='#274260';ctx.strokeStyle='#b1c8ce';ctx.lineWidth=4;
    barriers.forEach((p,i)=>{
      ctx.fillStyle=i?'#cb3035':'#274260';
      path(ctx,p);ctx.fill();ctx.stroke();
    });
    if(!radar) {
      ctx.font='bold 76px sans-serif';ctx.textAlign='center';
      ctx.fillStyle='#183949'; ctx.fillText('Børøya',-430,-45); ctx.fillText('Stokmarknes',-1670,597);
      ctx.fillStyle='#fff';ctx.fillText('Nordlaks',143,-720);ctx.fillText('Børøybrua',-1090,550);ctx.fillText('Hadselbrua',1475,-570);
      ctx.fillText('Tømmervika',-2350,-65);
    }
    for(const [i,[x,z]] of route.entries()) {
      if(radar&&i!==level) continue;
      ctx.beginPath();ctx.arc(x,z,radar?42:55,0,Math.PI*2);
      ctx.fillStyle=i===level?'#ffca43':i<level?'#69ecb2':'#d9edfa';ctx.fill();
      ctx.strokeStyle='#102f45';ctx.lineWidth=6;ctx.stroke();
      if(!radar) {
        ctx.fillStyle='#102f45';ctx.font='bold 70px sans-serif';ctx.fillText(i<level?'✓':i+1,x,z+24);
      }
    }
    ctx.translate(boat.x,boat.z);ctx.rotate(-boat.yaw);
    path(ctx,[[0,-65],[44,51],[0,31],[-44,51],[0,-65]]);
    ctx.fillStyle='#ff653b';ctx.strokeStyle='white';ctx.lineWidth=9;ctx.fill();ctx.stroke();
    ctx.restore();
  }
  return {draw,clear,setGoal,course};
}
