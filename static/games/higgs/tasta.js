import * as T from '../finn-laksen/three.module.min.js';
import {njordHouse,school,landmarks,bowls} from './nabolag.js';
import {stops} from './kart.js';

const pi=Math.PI;
export function surface(data) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=4096;
  const g=canvas.getContext('2d');
  g.scale(5.12,5.12);
  g.translate(400,400);
  g.fillStyle='#9dce68';
  g.fillRect(-400,-400,800,800);
  function path(p) {
    g.beginPath();
    for(const [x,z] of p) g.lineTo(x,z);
  }
  g.fillStyle='#c5c0b6';
  g.fillRect(125,-316,80,60);
  g.fillStyle='#a56255';
  g.fillRect(170,-285,11,15);
  g.fillStyle='#d9a062';
  for(const x of [173,175]) {
    g.beginPath();g.ellipse(x,-277,1.1,2.25,0,0,pi*2);g.fill();
  }
  g.strokeStyle='#fffceb';
  g.lineWidth=.19;
  g.strokeRect(155,-289,14,14);
  g.beginPath();g.arc(162,-282,2.4,0,pi*2);g.stroke();
  for(const [kind,p] of data.courts) {
    if(kind==='bmx')continue;
    path(p);
    g.fillStyle=kind==='soccer'?(p[0][0]<210?'#e9bb85':'#51ad68'):
      kind==='skateboard'?'#d2d9df':kind==='dog_park'?'#8dcc58':'#68b8a2';
    g.fill();
    g.lineWidth=.28;
    g.strokeStyle='#fffbd3';
    g.stroke();
    if(kind==='soccer'||kind.includes('basketball')||kind==='pitch') {
      const [a,b,c,d]=p;
      if(kind==='soccer') {
        const len=Math.hypot(a[0]-b[0],a[1]-b[1]),w=Math.hypot(d[0]-a[0],d[1]-a[1]);
        g.save();
        g.translate(...a);g.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));
        for(let i=0;i<12;i+=2) {
          g.fillStyle='#fff9c315';g.fillRect(i*len/12,0,len/12,w);
        }
        for(const side of [1,-1]){
          g.strokeRect(side===1?0:len,(w-39)/2,side*16,39);
          g.strokeRect(side===1?0:len,(w-18)/2,side*5.5,18);
        }
        g.restore();
      }
      const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
      path([mid(a,b),mid(c,d)]);
      g.stroke();
      g.beginPath();
      g.arc(...mid(a,c),kind==='soccer'?8:3,0,pi*2);
      g.stroke();
    }
  }
  for(const [x,z,w,d] of bowls) {
    g.beginPath();g.ellipse(x,z,w,d,0,0,2*pi);
    g.fillStyle='#a3b2ba';g.fill();g.lineWidth=.4;g.strokeStyle='#fff9ed';g.stroke();
  }
  g.lineCap=g.lineJoin='round';
  for(const edge of [true,false]) for(const [w,p] of data.roads) {
    if(p.every(([x,z])=>x>266&&x<332&&z> -225&&z< -175))continue;
    path(p);
    g.lineWidth=w+(edge?.75:0);
    g.strokeStyle=edge?'#e5dbbc':w>2?'#909ba6':'#dec6a2';
    g.stroke();
  }
  for(const [x,z,w,d,a] of data.houses) {
    g.save();
    g.translate(x,z);
    g.rotate(-a);
    g.fillStyle='#31444855';
    g.fillRect(-w/2-1,-d/2-1,w+2,d+2);
    g.fillStyle='#46585740';
    g.fillRect(-w/2-2.4,-d/2,w+2,d+2.5);
    g.restore();
  }
  for(const [x,z,h] of data.trees) {
    g.fillStyle='#35593a43';
    g.beginPath();
    g.arc(x-h*.2,z+h*.18,h*.3,0,pi*2);
    g.fill();
  }
  // Paved alleys and the curved path from Njordkroken to the roundabout.
  g.strokeStyle='#b8b4a8';
  g.lineWidth=2;
  g.beginPath();g.moveTo(29,-2);g.bezierCurveTo(17,-7,24,-14,19,-20);g.lineTo(10,-26);g.stroke();
  for(const [x,z,w,d] of [[25,-11,6,6],[17,-16,8,10],[17,-9,5,5]]) {
    g.fillStyle='#dcc9a3';g.fillRect(x-w/2,z-d/2,w,d);
    g.lineWidth=.18;g.strokeStyle='#a9977f';g.strokeRect(x-w/2,z-d/2,w,d);
  }
  for(const [x,z,w,d,a,,kind] of data.houses) {
    if(kind!=='white'&&kind!=='row')continue;
    g.save();g.translate(x,z);g.rotate(-a);
    g.fillStyle='#bcbab2';g.fillRect(-w/2,d/2,w,kind==='row'?4.87:3.8);g.restore();
  }
  g.save();
  g.translate(3.65,1);
  g.rotate(-1.889);
  g.fillStyle='#c4bfb1';
  g.fillRect(-3.9,-3.5,7.8,6.3);
  g.restore();
  return canvas;
}

export function buildWorld(scene,data,height,canvas) {
  let seed=23;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const pick=a=>a[Math.floor(rnd()*a.length)];
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=8;
  // Densify only the part of the terrain where the skate bowls curve.
  function axis(start,end) {
    const values=[];
    for(let v=-400;v<=400;v+=v>=start&&v<end ? .5 : 2.5)values.push(v);
    return values;
  }
  const xs=axis(275,310),zs=axis(-215,-180);
  const geo=new T.PlaneGeometry(800,800,xs.length-1,zs.length-1);
  geo.rotateX(-pi/2);
  const pos=geo.attributes.position;
  for(let i=0;i<pos.count;i++) {
    const x=xs[i%xs.length],z=zs[Math.floor(i/xs.length)];
    pos.setXYZ(i,x,height(x,z),z);
    geo.attributes.uv.setXY(i,.5+x/800,.5-z/800);
  }
  geo.computeVertexNormals();
  const grass=new T.MeshLambertMaterial({map});
  // Fine paving and grass grain at paw height, independent of map resolution.
  grass.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec2 cell=floor(vMapUv*26000.);
      float grain=fract(52.982*fract(dot(cell,vec2(.06711,.00584))));
      diffuseColor.rgb*=.93+.14*grain;
      vec2 p=(vMapUv-.5)*vec2(800.,-800.);
      vec2 q=mat2(.95,.314,-.314,.95)*p;
      if (abs(q.x-3.85)<2.65 && abs(q.y)<3.92) {
        vec2 tile=q*vec2(3.,6.);
        tile.x+=.5*mod(floor(tile.y),2.);
        vec2 edge=min(fract(tile),1.-fract(tile));
        float joint=min(edge.x*2.,edge.y);
        diffuseColor.rgb*=.7+.3*smoothstep(.012,.055,joint);
      }`);
  };
  const ground=new T.Mesh(geo,grass);
  ground.receiveShadow=true;
  scene.add(ground);
  scene.background=new T.Color(0x83d9ff);
  scene.fog=new T.FogExp2(0xb4e4f7,.008);
  const sky=new T.Mesh(new T.SphereGeometry(600,32,24),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:`varying float h; void main(){h=position.y/600.;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying float h; void main(){
      gl_FragColor=vec4(mix(vec3(.82,.95,1.),vec3(.23,.72,.98),smoothstep(-.09,.47,h)),1.);}`
  }));
  scene.add(sky);
  const sun=new T.DirectionalLight(0xffedce,2.25);
  sun.castShadow=true;
  sun.shadow.mapSize.set(1536,1536);
  Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:1,far:82});
  sun.shadow.normalBias=.027;
  sun.shadow.bias=-.00022;
  scene.add(sun,sun.target,new T.HemisphereLight(0xfffaff,0xffdfc9,1.7));
  const chunks=new Map(),tmp=new T.Object3D();
  const cube=new T.BoxGeometry(),bush=new T.DodecahedronGeometry(.5,0),round=new T.IcosahedronGeometry(.5,1);
  function shape(geom,color,x,y,z,w,h,d,angle=0,tilt=0) {
    const k=geom.id+':'+Math.round(x/80)+':'+Math.round(z/80);
    if(!chunks.has(k)) chunks.set(k,{geom,matrices:[],colors:[]});
    const group=chunks.get(k);
    tmp.position.set(x,y,z);
    tmp.scale.set(w,h,d);
    tmp.rotation.set(tilt,angle,0,'YXZ');
    tmp.updateMatrix();
    group.matrices.push(tmp.matrix.clone());
    group.colors.push(new T.Color(color));
  }
  const box=(...args)=>shape(cube,...args);
  function label(text,x,y,z,angle,w,h,fill='#173f51') {
    const c=document.createElement('canvas');
    c.width=512;c.height=Math.round(512*h/w);
    const g=c.getContext('2d');
    g.fillStyle=fill; g.fillRect(0,0,c.width,c.height);
    g.strokeStyle=g.fillStyle='#fff9e3'; g.lineWidth=c.height*.043;
    g.strokeRect(7,7,498,c.height-14);
    g.font='bold '+c.height*.65+'px Arial';g.textAlign='center';g.textBaseline='middle';
    g.fillText(text,256,c.height*.54,465);
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
    const panel=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}));
    panel.material.onBeforeCompile=cameraCut;
    panel.position.set(x,y,z);panel.rotation.y=angle;
    scene.add(panel);
  }
  const trim=0xfff9e8, slate=0x3c4c5e;
  for(const [x,z,w,d,yaw,floors,kind] of data.houses) {
    const y=height(x,z), h=floors*2.75, c=Math.cos(yaw),s=Math.sin(yaw);
    const at=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
    function part(color,u,b,v,l,t,r,tilt=0) {
      const [X,Z]=at(u,v);
      box(color,X,y+b,Z,l,t,r,yaw,tilt);
    }
    if(kind) {
      const draw=kind==='school'?school:njordHouse;
      draw({part,at,x,y,w,d,yaw,kind,label});
      continue;
    }
    const near=Math.hypot(x,z)<42;
    const wall=pick([0xfff6de,0xf6e9cd,0xe5b360,0xa7c5c2,0xd37455,0x9aadb9]);
    const roof=pick([slate,0x546070,0x884735,0x6f4950]);
    part(0x979995,0,-1.25,0,w,3,d);
    part(wall,0,h/2+.1,0,w,h,d);
    if(floors===3) part(slate,0,h+.16,0,w+.5,.32,d+.5);
    else {
      const rise=Math.min(2.7,d*.235),pitch=Math.atan2(rise,d*.5);
      // Gable ends and overhanging roof planes
      for(let i=0;i<9;i++) part(wall,0,h+rise*(i+.5)/9-.19,0,w,rise/9+.02,d*(1-i/9));
      for(const side of [1,-1]) part(roof,0,h+rise*.5+.13,side*d*.25,w+.32,.24,
        Math.hypot(rise,d*.5)+.64,side*pitch);
      if(floors===2) part(slate,w*.24,h+rise,0,.68,2,.7);
    }
    for(const side of [1,-1]) {
      const face=side*d/2;
      const count=Math.max(2,Math.floor(w/2.7));
      part(trim,0,h,face,w+.2,.19,.26);
      for(const u of [-1,1]) part(trim,u*(w*.5-.085),h*.5,face,.18,h,.16);
      for(let f=0;f<floors;f++) for(let j=0;j<count;j++) {
        const u=w*((j+.5)/count-.5),door=!f&&j===0;
        const b=door?1.24:1.7+2.73*f,l=door?1.19:1.62,t=door?2.3:1.35;
        part(trim,u,b,face,l+.21,t+.22,.22);
        part(door?0x20586a:0x427598,u,b,face+side*.131,l,t,.09);
        if(near||floors===3) {
          part(0x89bfd3,u,b+.22,face+side*.19,l-.12,door?.59:.77,.025);
          part(trim,u,b+.23,face+side*.21,.06,door?.59:t-.33,.055);
          if(door) {
            part(slate,u,2.65,face+side*.51,1.92,.14,1.18);
            part(0xbbb8af,u,.12,face+side*.45,1.83,.24,.94);
            part(0xfabb49,u+.4,1.12,face+side*.22,.12,.12,.11);
          } else part(trim,u,b-t/2-.08,face+side*.14,l+.3,.14,.32);
        }
      }
      if(near) {
        for(let i=1;i<29;i++) part(wall,0,.19*i,face,w,.034,.055);
        for(let f=0;f<floors;f++) for(const v of [-.24,.24]) {
          part(trim,side*w/2,f*2.7+1.64,v*d,.16,1.46,1.44);
          part(0x5f96b4,side*(w/2+.09),f*2.7+1.64,v*d,.06,1.25,1.25);
        }
      }
    }
  }

  function tree(x,z,size) {
    const h=Math.min(14,size),y=height(x,z);
    const tone=pick([0x459851,0x509b3f,0x7cb344,0x60a345,0x8ec447]);
    box(0x78513b,x,y+h*.28,z,h*.075,h*.58,h*.078,rnd()*5);
    for(let j=0;j<5;j++) {
      const a=j*pi/2,r=j===4?0:h*.145,k=j===4?.89:.66;
      shape(bush,j===4?0xa1ca50:tone,x+r*Math.sin(a),y+h*k,z+r*Math.cos(a),
        h*.48,h*(.45+rnd()*.22),h*.48,a,rnd());
    }
  }
  for(const [x,z,size] of data.trees) tree(x,z,size);
  for(const p of [[1,6.8,6.6],[9,10,6.3],[-2,13.6,7.8],[12,1.2,5.6],[-5,10.8,8],[22,5,9],[-17,11,8]]) tree(...p);

  // Front garden, gate, flowers and street plate
  function garden(x,z,n) {
    const y=height(x,z);
    shape(round,0x448338,x,y+.33,z,1.48,.96,1.33);
    for(let j=0;j<n;j++) {
      const a=rnd()*pi*2,r=rnd()*.72;
      const u=x+r*Math.sin(a),v=z+r*Math.cos(a),b=y+.67+rnd()*.25;
      const color=pick([0xf65053,0xff87ac,0xffc327,0xfffadc]);
      shape(round,color,u,b,v,.22,.215,.21);
      shape(round,0xffb820,u+.078,b+.069,v,.082,.084,.082);
    }
  }
  for(const [x,z] of [[2.4,-2.54],[3.6,-2.92],[4.7,-3.23],[2.96,4.02],[4,3.8],[5,3.66],[5.9,3.37],[1,6],[1,7],[-1,12.4],[2,13],[3,12.7],[4,12.4],[5,12.1],[6,11.8],[7,11.5],[8,11.2],[9,10.9],[10,10.6],[11,10.3],[13,2],[14,1],[14,-1]]) garden(x,z,18);
  for(let i=0;i<13;i++) {
    const x=2.75+i*.3,z=4.96-i*.1;
    box(slate,x,height(x,z)+.54,z,.28,1.15,.12,.32);
  }
  for(const y of [.36,.88]) box(slate,4.55,height(4.55,4.36)+y,4.36,4,.115,.16,.32);
  function post(text,x,z,yaw,w) {
    const y=height(x,z);
    box(slate,x,y+.95,z,.095,1.95,.095);
    box(slate,x,y+2.08,z,w,.55,.105,yaw);
    for(const a of [yaw,yaw+pi]) label(text,x+.057*Math.sin(a),y+2.08,z+.057*Math.cos(a),a,w,.55);
  }
  post('Njordkroken',12.1,6.4,2.95,2.7);
  for(const i of [1,2,9]) {
    const [name,x,z,a]=stops[i];
    post(name,x+6,z-5,a+pi,Math.max(2.6,name.length*.24));
  }
  for(const [kind,p] of data.courts) {
    if(kind==='soccer'||kind==='pitch') {
      for(const [a,b] of [[p[0],p[3]],[p[1],p[2]]]) {
        const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,y=height(x,z);
        const yaw=Math.atan2(a[0]-b[0],a[1]-b[1]);
        for(const k of [-3.5,3.5]) box(trim,x+k*Math.sin(yaw),y+1.12,z+k*Math.cos(yaw),.18,2.7,.18);
        box(trim,x,y+2.43,z,.18,.18,7.16,yaw);
      }
    }
    if(kind==='dog_park') {
      for(let j=1;j<p.length;j++) {
        const [x,z]=p[j-1],dx=p[j][0]-x,dz=p[j][1]-z;
        const count=Math.ceil(Math.hypot(dx,dz)/3);
        for(let i=0;i<count;i++) {
          const u=x+i*dx/count,v=z+i*dz/count;
          box(0x966847,u,height(u,v)+.54,v,.17,1.15,.17);
        }
      }
      for(const x of [155,160,165]) {
        for(const k of [-1,1]) box(trim,x+k,height(x,190)+.53,190,.14,1.05,.14);
        box(0xe76130,x,height(x,190)+.51,190,2,.12,.12);
      }
    }
  }
  landmarks({box,shape,height,round,tree});
  // Cut away nearby walls and foliage between the chase camera and Higgs.
  const cut={value:0};
  function cameraCut(shader) {
    shader.uniforms.cut=cut;
    shader.vertexShader='varying vec2 cutXY;\n'+shader.vertexShader.replace(
      '#include <project_vertex>', '#include <project_vertex>\n cutXY=mvPosition.xy;');
    shader.fragmentShader='varying vec2 cutXY; uniform float cut;\n'+shader.fragmentShader.replace(
      '#include <clipping_planes_fragment>',
      `#include <clipping_planes_fragment>
       if (cut>0.0 && 1.0/gl_FragCoord.w < cut) {
         float edge=smoothstep(1.45,2.25,length(cutXY))*smoothstep(1.6,2.4,1.0/gl_FragCoord.w);
         float noise=fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))));
         if(noise>=edge) discard;
       }`);
  }
  const material=new T.MeshLambertMaterial();
  material.onBeforeCompile=cameraCut;
  for(const {geom,matrices,colors} of chunks.values()) {
    const m=new T.InstancedMesh(geom,material,matrices.length);
    matrices.forEach((v,i)=>{m.setMatrixAt(i,v);m.setColorAt(i,colors[i])});
    m.receiveShadow=m.castShadow=true;
    scene.add(m);
  }
  return (x,z,air,playing)=>{
    cut.value=playing&&!air?6.05:0;
    sky.position.set(x,0,z);
    sun.target.position.set(x,height(x,z),z);
    sun.position.copy(sun.target.position).add(new T.Vector3(22,31,-16));
    scene.fog.density=air?.0039:.008;
  };
}
