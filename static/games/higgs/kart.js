import {bowlDepth} from './nabolag.js';

// Metres east and south of Njordkroken 23 (58.987348 N, 5.679035 E).
// tasta.json: roads, courts and simplified building footprints © OpenStreetMap
// contributors (ODbL). Height samples and tree tops adapted from Kartverket
// DTM/DOM (CC BY 4.0). The 81 × 81 elevation grid uses decimetres at 10 m.
export const home=[5.7,.6];
export const stops=[
  ['Njordkroken 23',...home,2.65],
  ['Njordveien',17,-62,1.9],
  ['Gullfaksstien',3,-112,3.1],
  ['Teinå skole',165,-262,3.14],
  ['Tasta skatepark',286,-174,3.06],
  ['Vardeneset idrettspark',286,-96,3.14],
  ['Grusbanen',167,-65,1.91],
  ['Tastarustå',262,82,1.98],
  ['Hundeparken',134,185,1.32],
  ['Osebergstien',-123,-97,3.1]
];
// Offsets are hand-picked around each stop. Each round shuffles which toy
// goes to which stop and changes the exact hiding spot.
export const spots=[
  [[23,-10],[17,-20],[17,-6]],
  [[-14,-48],[39,-67],[1,-39]],
  [[2,-144],[29,-107],[-30,-93]],
  [[167,-274],[138,-222],[196,-258]],
  [[285,-220],[311,-199],[280,-190]],
  [[337,-127],[289,-84],[296,-137]],
  [[208,-97],[222,-71],[186,-64]],
  [[284,80],[273,72],[268,91]],
  [[177,171],[164,216],[199,203]],
  [[-144,-92],[-115,-112],[-111,-145]]
];
export const hints=[
  ['Let ved den røde karusellen.','Se bak huskene på lekeplassen.','Se nederst ved den gule sklia.'],
  ['Se ved svingen mot vest.','Følg gata mot idrettsparken.','Gå sørover mot Njordkroken.'],
  ['Se nordover langs stien.','Let i retning barnehagen.','Følg stien mot vest.'],
  ['Let i skolegården ved huskene.','Ta en tur ut på den lille banen.','Se mot den østlige skolefløyen.'],
  ['Gå mot den spisse enden i nord.','Let øst for rampene.','Let ved kanten av betongskåla.'],
  ['Løp til målet i øst.','Følg den sørlige sidelinja.','Prøv langs den nordlige sidelinja.'],
  ['Se mot det østlige målet.','Let ved hjørnet i sørøst.','Gå mot midtstreken.'],
  ['Se langs kortsida i øst.','Let ved den nordlige sidelinja.','Se langs den sørlige sidelinja.'],
  ['Løp nord for hindrene.','Let på sørsida av hindrene.','Gå mot den østligste stolpen.'],
  ['Følg stien mot vest.','Se nord for stikrysset.','Gå nordover mellom husene.']
];
export function terrain({heights}) {
  return (x,z)=>{
    const u=Math.max(0,Math.min(79.999,x/10+40)),v=Math.max(0,Math.min(79.999,z/10+40));
    const i=Math.floor(u),j=Math.floor(v),k=i+j*81;
    const h=b=>heights[b]*(1-u+i)+heights[b+1]*(u-i);
    return ((1-v+j)*h(k)+(v-j)*h(k+81))/10-49-bowlDepth(x,z);
  };
}

export function navigation(data) {
  const width=541,depth=621;
  const index=(x,z)=>Math.round(x)+160+(Math.round(z)+350)*width;
  const point=i=>[i%width-160,Math.floor(i/width)-350];
  const free=new Uint8Array(width*depth);
  free.fill(1);
  for(const [x,z,w,d,a] of data.houses) {
    const r=Math.ceil(Math.hypot(w,d)*.5)+2,c=Math.cos(a),s=Math.sin(a);
    for(let i=Math.floor(x)-r;i<=x+r;i++) for(let j=Math.floor(z)-r;j<=z+r;j++) {
      if(i < -160 || i>380 || j < -350 || j>270) continue;
      if(Math.abs((i-x)*c-(j-z)*s)<w/2+.61 && Math.abs((i-x)*s+(j-z)*c)<d/2+.61)
        free[index(i,j)]=0;
    }
  }
  // Leave a route through the gate and around the main play equipment.
  for(const [x,z,r] of [[25,-11,1.55],[17,-9,1.1],[16,-14,1.15],
      [14,-7,.7],[14,-10,.7],[21,-13,.7],[14,-18,.75],[20,-18,.75]]) {
    for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)
      if(Math.hypot(a,b)<r)free[index(x+a,z+b)]=0;
  }
  const inside=(x,z)=>x>=-155&&x<=375&&z>=-345&&z<=265;
  const clear=(x,z)=>inside(x,z)&&!!free[index(x,z)];
  const cost=new Int32Array(free.length),queue=new Int32Array(free.length);
  const steps=[1,-1,width,-width,width+1,width-1,1-width,-1-width];
  function allowed(i,s) {
    if(!free[i+s]) return false;
    if(Math.abs(s)===1||Math.abs(s)===width) return true;
    const row=Math.sign(s)*width;
    return free[i+row]&&free[i+s-row];
  }
  // Flood once per target. A moving dog can always rejoin the scent trail.
  function route(x,z) {
    cost.fill(-1);
    const start=index(x,z);
    cost[start]=0;
    queue[0]=start;
    let n=1;
    for(let k=0;k<n;k++) {
      const i=queue[k];
      for(const step of steps) {
        const j=i+step;
        if(cost[j]!==-1||!allowed(i,step)) continue;
        cost[j]=cost[i]+1;
        queue[n++]=j;
      }
    }
  }
  for(let i=0;i<free.length;i++) if(!inside(...point(i))) free[i]=0;
  route(...home);
  for(let i=0;i<free.length;i++) if(cost[i]<0) free[i]=0;

  function trail(x,z,target) {
    const out=[];
    let i=index(x,z);
    while(cost[i]>0 && out.length<85) {
      let next,near=Infinity;
      for(const s of steps) {
        if(cost[i+s]!==cost[i]-1||!allowed(i,s)) continue;
        const [a,b]=point(i+s);
        const r=(a-target.x)**2+(b-target.z)**2;
        if(r<near) {near=r;next=i+s}
      }
      if(next===undefined) break;
      i=next;
      out.push(point(i));
    }
    return out;
  }
  return {clear,route,trail};
}
