import * as T from '../finn-laksen/three.module.min.js';

// Local +Z is the nose. Cross sections let the black saddle follow the back
// and the dark mask taper into the softer fur along the cheeks.
export function makeHiggs() {
  const group=(parent,x=0,y=0,z=0)=>{
    const g=new T.Group();
    g.position.set(x,y,z);
    parent?.add(g);
    return g;
  };
  const root=group(), body=group(root), neck=group(body,0,1.01,.49);
  const head=group(neck,0,.34,.12);
  const tan=0xcc7136, honey=0xf6ab58, light=0xffce80, black=0x24212b, dark=0x131221;
  const ball=new T.SphereGeometry(1,26,18);
  const mats=new Map();
  function mesh(parent,geometry,color) {
    if(!mats.has(color)) mats.set(color,new T.MeshStandardMaterial({
      color:color??0xffffff,vertexColors:color==null,roughness:color===dark?.34:.8
    }));
    const m=new T.Mesh(geometry,mats.get(color));
    parent.add(m);
    return m;
  }
  function oval(parent,color,x,y,z,w,h,d,roll=0) {
    const m=mesh(parent,ball,color);
    m.scale.set(w,h,d);
    m.position.set(x,y,z);
    m.rotation.z=roll;
    return m;
  }
  // [height, half width, half depth, centre z, centre x, coat]
  function shape(parent,rings,paint) {
    const pts=[],colors=[],idx=[],n=40;
    rings.forEach(([y,w,d,z=0,x=0,c=tan],j)=>{
      for(let i=0;i<n;i++) {
        const a=i*2*Math.PI/n, u=Math.cos(a), v=Math.sin(a);
        pts.push(x+w*u,y,z+d*v);
        colors.push(...new T.Color(paint?paint(u,v,y,c):c).toArray());
        const k=j*n+i,l=j*n+(i+1)%n;
        if(j) idx.push(k-n,k,l,l,l-n,k-n);
      }
    });
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return mesh(parent,geo);
  }
  shape(body,[[.4,.01,.01,.31],[.48,.18,.39,.23],[.58,.27,.65,.05],
    [.76,.32,.78,0],[.94,.31,.75,0],[1.07,.26,.63,-.03],[1.14,.17,.54,-.04],[1.17,0,0]],
    (u,v,y)=>y>.73+.21*v+.12*v*v?black:y>.62?tan:honey);
  oval(body,tan,0,.87,.44,.335,.44,.36);
  oval(body,honey,0,.81,.536,.295,.393,.3);
  oval(body,light,0,.91,.618,.224,.285,.23);
  oval(neck,black,0,.08,.02,.34,.36,.33);
  const collar=mesh(neck,new T.CylinderGeometry(.356,.368,.128,42),0x089e9d);
  collar.position.set(0,.102,.042);
  const tag=group(neck,0,-.052,.424);
  oval(tag,0xffbd28,0,0,0,.106,.12,.032);
  for(const x of [-.033,.033,0]) {
    const bar=mesh(tag,new T.BoxGeometry(x?.021:.077,x?.105:.02,.012),0x613e28);
    bar.position.set(x,0,.031);
  }
  shape(head,[[-.29,0,0,.075],[-.26,.2,.23,.077],[-.18,.35,.32,.04],
    [-.065,.415,.368,.01],[.07,.42,.385],[.205,.387,.335,-.015],
    [.31,.315,.255,-.026],[.382,.2,.16,-.03],[.414,.03,.03,-.04],[.415,0,0,-.04]],
    (u,v,y)=>v<-.19?(y>.29||Math.abs(u)>.69?tan:black):Math.abs(u)<.68-y*.76?(y>.28?tan:black):y<-.09?honey:tan);
  const ears=[],eyes=[],legs=[];
  for(const side of [-1,1]) {
    const ear=group(head,.245*side,.238,-.08);
    ear.rotation.z=-side*.28;
    ears.push(ear);
    shape(ear,[[-.08,.12,.075],[.02,.188,.096],[.18,.177,.083],[.38,.118,.06],
      [.52,.063,.04],[.574,.032,.022],[.593,0,0]],
      (u,v,y)=>v<0||y>.52?black:tan);
    shape(ear,[[.016,0,0,.1],[.044,.092,.02,.089],[.16,.128,.024,.076],
      [.32,.087,.023,.058],[.45,.036,.018,.044],[.503,0,0,.04]],
      (u,v,y)=>y<.14?0x422733:0x935257);
    oval(head,0x27232b,.189*side,.053,.268,.151,.153,.082,-side*.24);
    const eye=group(head,.18*side,.068,.333);
    eye.rotation.y=side*.36;
    eyes.push(eye);
    oval(eye,dark,0,0,0,.094,.103,.057);
    oval(eye,0x975127,0,-.006,.014,.082,.088,.052);
    oval(eye,0x110f19,-.006*side,.007,.029,.069,.078,.045);
    oval(eye,0xffffff,-.027,.04,.069,.021,.021,.01);
    oval(eye,0xffeac5,.035,-.032,.069,.009,.009,.006);
    oval(head,honey,.2*side,.184,.298,.084,.034,.04,-side*.26);
  }
  oval(head,0x221822,0,-.191,.329,.184,.112,.203);
  const tongue=oval(head,0xff7185,0,-.242,.462,.086,.105,.062);
  oval(head,0x292731,0,-.044,.36,.158,.173,.188);
  for(const s of [-1,1]) {
    oval(head,black,s*.071,-.118,.457,.137,.11,.133);
    for(let i=0;i<3;i++) oval(head,dark,s*(.104+i*.024),-.127+(i%2)*.031,.579-i*.009,.009,.009,.009);
  }
  oval(head,dark,0,-.05,.569,.137,.089,.085);
  for(const s of [-1,1]) oval(head,0x090815,s*.066,-.062,.638,.033,.022,.013,s*.3);
  oval(head,0x5f5862,-.016,-.012,.642,.045,.009,.008);
  const tail=group(body,0,.914,-.647);
  shape(tail,[[0,.07,.09],[.18,.116,.122],[.42,.122,.108],[.7,.076,.085],[.86,0,0]],
    (u,v,y)=>y>.72?dark:v<-.65?tan:black);
  for(const s of [-1,1]) for(const front of [true,false]) {
    const leg=group(root,s*.197,.749,front?.445:-.454);
    const shin=group(leg,0,-.327,front?-.016:.048);
    legs.push({leg,shin,sign:front?s:-s,front});
    oval(leg,front?tan:0x57332b,0,-.105,0,.152,.31,.189);
    oval(shin,tan,0,.003,0,.126,.18,.128);
    oval(shin,honey,0,-.178,front?0:-.045,.104,.208,.112);
    oval(shin,honey,0,-.319,.044,.14,.112,.179);
    for(const x of [-.074,0,.074]) oval(shin,light,x,-.357,.161,.064,.066,.072);
  }
  let phase=0;
  function animate(dt,t,speed,sniff,cover) {
    const stride=Math.min(1,speed/3);
    phase+=dt*(7+speed*.78);
    body.position.y=.012*Math.sin(t*3)+stride*.056*Math.abs(Math.sin(phase));
    neck.rotation.x=T.MathUtils.damp(neck.rotation.x,sniff?.97:.04,9,dt);
    head.rotation.z=(cover?.12:.03)*Math.sin(t*1.55)+.028*stride*Math.cos(phase);
    head.rotation.y=(cover?.14:.06)*Math.sin(t*1.28);
    eyes.forEach(eye=>eye.scale.y=1-.94*Math.pow(Math.max(0,Math.cos(t*1.78)),160));
    tongue.scale.y=.098+.016*Math.sin(t*6);
    tail.rotation.set(-1.95+.14*Math.sin(phase),0,.63*Math.sin(t*6.6));
    ears.forEach((ear,i)=>ear.rotation.x=.06*Math.sin(t*3+i)+stride*.14*Math.cos(phase*2));
    for(const {leg,shin,sign,front} of legs) {
      leg.rotation.x=sign*stride*.62*Math.sin(phase);
      shin.rotation.x=(front?1:-1)*stride*.58*Math.max(0,sign*Math.cos(phase));
    }
  }
  return {root,animate};
}
