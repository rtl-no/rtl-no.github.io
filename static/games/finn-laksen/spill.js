import * as T from './three.module.min.js';
import {buildWorld, boat, wellboat, salmon, pens} from './verden.js';
import {ocean, wake} from './sjo.js';
import {chart, route, wellboats} from './kart.js';

const $=id=>document.getElementById(id);
const pi=Math.PI, clamp=T.MathUtils.clamp;
const up=new T.Vector3(0,1,0);
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const format=t=>[Math.floor(t/60),Math.floor(t%60)].map(n=>String(n).padStart(2,'0')).join(':');
const origin={x:451,z:-403,yaw:1.34};

async function load(path) {
  const r=await fetch(path);
  if(!r.ok) throw Error(path+' '+r.status);
  return path.endsWith('.json') ? r.json() : new Int16Array(await r.arrayBuffer());
}

async function game() {
  const renderer=new T.WebGLRenderer({canvas:$('world'),antialias:true,powerPreference:'high-performance'});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(57,1,.85,26000);
  function resize() {
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.55,Math.sqrt(2600000/(innerWidth*innerHeight))));
    renderer.setSize(innerWidth,innerHeight,false);
    camera.aspect=innerWidth/innerHeight;
    camera.fov=camera.aspect<1?69:56;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize',resize);
  const [map,land,mountains]=await Promise.all(['kart.json','land.bin','fjell.bin'].map(load));
  const nav=chart(map,pens);
  buildWorld(scene,map,land,mountains);
  const render=ocean(renderer,scene,camera),trail=wake(scene);
  const vessel=boat(),ships=wellboats.map(wellboat),fish=salmon();
  scene.add(vessel,...ships,fish);
  const rings=[0,1,2].map(()=>{
    const ring=new T.Mesh(new T.RingGeometry(10.3,11,64),
      new T.MeshBasicMaterial({color:0xffdb48,transparent:true,side:T.DoubleSide}));
    ring.rotation.x=-pi/2; scene.add(ring);return ring;
  });

  let state='intro',level=0,score=0,elapsed=0,leg=0,speed=0,assist=true;
  let lastSafe={...origin},heading=origin.yaw,look=0,lift=0,drag=null;
  let t=0,noticeEnd=0,radarNext=0;
  let shooting=false,jumpStart=0,jumpHeight=0,retryAt=0;
  // Scenic views leave the boat, round clock and jump timing untouched.
  const views=[
    // Title, camera, focal point, maximum zoom at rest, portrait framing.
    ['Harald Martin',[438,15,-384],[395,10,-453],1.28,1],
    ['Bjørg Pauline',[183,14,-580],[228,10,-508],1.28,1],
    ['Stokmarknes',[-1342,48,243],[-1529,10,100],1.6,.96],
    ['Quality Hotel Richard With',[-1445,16,233],[-1495,15,151],1.38,1.4],
    ['Hurtigrutemuseet',[-1418,12,67],[-1529,13,64],1.46,.92],
    ['Tømmervika',[-2512,8,92],[-2525,6,159],1.6,1.95]
  ];
  let view=0,viewTime=0,viewZoom=1,pan=0,tilt=0;
  function zoomTour(factor) {
    viewZoom=clamp(viewZoom*factor,1,3);
    $('zoomOut').disabled=viewZoom<=1;
    $('zoomIn').disabled=viewZoom>=3;
  }
  const player={...origin}, keys=new Set();
  function notice(text,duration=2.3) {
    $('note').textContent=text;
    $('note').hidden=false;noticeEnd=t+duration;
  }
  function steering(on) {
    assist=on;
    $('assist').textContent=on?'Hjelp på':'Hjelp av';
    $('assist').setAttribute('aria-pressed',String(on));
  }
  function objective() {
    const [x,z,name,hint]=route[level];
    nav.setGoal(x,z);
    $('stage').textContent='Laks '+(level+1)+' av '+route.length;
    $('place').textContent=name; $('clue').textContent=hint;
    $('found').textContent=level+' / '+route.length;
    $('score').textContent=score+' p';
    radarNext=0;
  }
  function reset() {
    shooting=false;$('photo').hidden=true;
    Object.assign(player,lastSafe);
    speed=look=lift=0; heading=player.yaw;steering(true);
    radarNext=0;
  }
  function start() {
    $('dialog').close();
    $('menu').hidden=true; $('hud').hidden=false;$('note').hidden=true;
    score=level=elapsed=leg=0;lastSafe={...origin};reset();objective();
    $('album').replaceChildren();
    state='play';release();
  }
  function release() {
    keys.clear();drag=null;
    document.querySelectorAll('.pressed').forEach(el=>el.classList.remove('pressed'));
  }
  function modal(mode) {
    release();
    $('tour').hidden=true;
    $('hud').hidden=false;
    state=mode;
    $('heading').textContent={map:'Børøya og Stokmarknes',pause:'Pause',won:'Alle åtte er funnet!'}[mode];
    $('results').hidden=mode!=='won';
    $('chart').hidden=mode!=='map';
    $('instructions').hidden=mode!=='pause';
    $('openMap').hidden=mode==='map';
    $('again').hidden=mode==='won';
    $('resume').textContent=level===route.length?(mode==='map'?'Til resultatet':'Spill igjen'):'Fortsett';
    if(mode==='map') nav.draw($('large'),player,level);
    $('dialog').showModal();
    $('dialog').scrollTop=0;
  }
  function showView(i) {
    view=(i+views.length)%views.length;
    state='tour';viewTime=pan=tilt=0;drag=null;
    viewZoom=1;zoomTour(1);
    $('dialog').close();$('hud').hidden=true;$('tour').hidden=false;
    $('viewTitle').textContent=views[view][0];
  }
  views.forEach(([name],i)=>{
    const button=document.createElement('button');
    button.textContent=name;button.onclick=()=>showView(i);
    $('views').append(button);
  });
  $('prevView').onclick=()=>showView(view-1);
  $('nextView').onclick=()=>showView(view+1);
  $('backMap').onclick=()=>modal('map');
  $('zoomIn').onclick=()=>zoomTour(1.4);
  $('zoomOut').onclick=()=>zoomTour(1/1.4);
  $('world').onwheel=e=>{
    if(state!=='tour')return;
    e.preventDefault();
    zoomTour(Math.exp(-e.deltaY*.0015));
  };
  function resume() {
    if(level===route.length) {
      if(state==='map') modal('won'); else start();
      return;
    }
    $('dialog').close();state='play';
  }
  function win() {
    $('summary').textContent='Runden tok '+format(elapsed)+'. Du fikk '+score+' poeng.';
    try {
      const best=Number(localStorage.getItem('finn-laksen-best'))||0;
      if(score>best) localStorage.setItem('finn-laksen-best',score);
      $('record').textContent=score>best?'Ny personlig rekord!':'Personlig rekord · '+best+' poeng';
    } catch { $('record').textContent='' }
    modal('won');
  }
  function takePhoto() {
    if(state!=='play'||!shooting||t<retryAt)return;
    if(jumpHeight<.32) {
      retryAt=t+.42;
      $('timing').textContent='Bare vann! Prøv igjen.';
      return;
    }
    // Capture just the WebGL scene. Photos only live in this round's album.
    render(t);
    const photo=document.createElement('canvas');
    const view=$('world'), side=Math.min(view.width,view.height);
    photo.width=photo.height=512;
    photo.getContext('2d').drawImage(view,(view.width-side)/2,(view.height-side)/2,side,side,0,0,512,512);
    const link=document.createElement('a'),image=new Image();
    link.download='finn-laksen-'+(level+1)+'.jpg';
    image.alt=route[level][2];
    image.src=link.href=photo.toDataURL('image/jpeg',.9);
    link.append(image,image.alt);$('album').append(link);
    shooting=false;$('photo').hidden=true;
    release();
    const perfect=jumpHeight>.94;
    const bonus=100+Math.max(0,400-Math.round((elapsed-leg)*6))+(perfect?100:0);
    score+=bonus;leg=elapsed;level++;
    $('found').textContent=level+' / '+route.length;
    $('score').textContent=score+' p';
    if(level===route.length) {win();return}
    notice((perfect?'Perfekt hopp!':'Laks funnet!')+'  +'+bonus+' poeng');
    objective();
    lastSafe={...player};
    if(assist) speed=0;
  }
  $('start').onclick=$('again').onclick=start;
  $('shoot').onclick=takePhoto;
  $('resume').onclick=resume;
  $('dialog').oncancel=e=>{e.preventDefault();resume()};
  $('pause').onclick=()=>modal('pause');
  $('map').onclick=$('radar').onclick=$('openMap').onclick=()=>modal('map');
  $('reset').onclick=reset;
  $('assist').onclick=()=>steering(!assist);
  const buttons={KeyW:'ArrowUp',KeyS:'ArrowDown',KeyA:'ArrowLeft',KeyD:'ArrowRight'};
  function press(k) {
    keys.add(k);
    if(k==='ArrowLeft'||k==='ArrowRight') steering(false);
  }
  window.addEventListener('keydown',e=>{
    if(state==='tour') {
      if(e.code==='Escape'||e.code==='KeyM') {e.preventDefault(); modal('map')}
      if(e.code==='ArrowLeft') showView(view-1);
      if(e.code==='ArrowRight') showView(view+1);
      return;
    }
    if(state==='intro'&&e.code==='Enter'&&!$('start').disabled){e.preventDefault();start();return}
    if(state==='map'&&e.code==='KeyM'&&!e.repeat){resume();return}
    if(state!=='play'||e.altKey||e.ctrlKey||e.metaKey)return;
    const k=buttons[e.code]||e.code;
    if(e.repeat)return;
    if(shooting && k==='Space') {e.preventDefault();takePhoto();return}
    if(!shooting && (k.startsWith('Arrow')||k==='Space')) {e.preventDefault();press(k)}
    if(!shooting && k==='KeyV') steering(!assist);
    if(!shooting && k==='KeyR') reset();
    if(k==='KeyM') modal('map');
    if(k==='Escape'){e.preventDefault();modal('pause')}
  });
  window.addEventListener('keyup',e=>keys.delete(buttons[e.code]||e.code));
  window.addEventListener('blur',()=>{if(state==='play')modal('pause')});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play')modal('pause')});
  document.querySelectorAll('[data-key]').forEach(el=>{
    el.onpointerdown=e=>{
      el.setPointerCapture(e.pointerId);el.classList.add('pressed');press(el.dataset.key);
    };
    el.onlostpointercapture=()=>{el.classList.remove('pressed');keys.delete(el.dataset.key)};
  });
  $('world').onpointerdown=e=>{
    if(state!=='tour' && (state!=='play'||shooting))return;
    $('world').setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,look,lift,pan,tilt};
  };
  $('world').onpointermove=e=>{
    if(!drag)return;
    if(state==='tour') {
      const scale=2*Math.tan(camera.fov*pi/360)/(innerHeight*camera.zoom);
      pan=clamp(drag.pan+(e.clientX-drag.x)*scale,-.84,.84);
      tilt=clamp(drag.tilt+(e.clientY-drag.y)*scale,-.41,.41);
      return;
    }
    look=drag.look+(drag.x-e.clientX)*.007;
    lift=clamp(drag.lift+(e.clientY-drag.y)*.09,-4,29);
  };
  $('world').onlostpointercapture=()=>drag=null;

  function drive(dt) {
    elapsed+=dt;
    if(shooting)return;
    const target=route[level], [x,z]=target;
    const [nx,nz]=nav.course(player.x,player.z,target);
    const angle=Math.atan2(player.x-nx,player.z-nz);
    const turn=wrap(angle-player.yaw);
    let power=keys.has('ArrowDown')?-8:keys.has('ArrowUp')?(assist?24:31):0;
    if(assist && power>0) {
      player.yaw+=clamp(turn,-dt*2.5,dt*2.5);
      power*=Math.max(0,Math.cos(turn))**3;
      if(Math.abs(turn)>.6) speed*=Math.exp(-8*dt);
    } else {
      player.yaw+=dt*1.48*(Number(keys.has('ArrowLeft'))-Number(keys.has('ArrowRight')));
    }
    if(keys.has('Space'))power=0;
    speed=T.MathUtils.damp(speed,power,keys.has('Space')?7:power?1.9:1.4,dt);
    const u=player.x-Math.sin(player.yaw)*speed*dt,v=player.z-Math.cos(player.yaw)*speed*dt;
    if(nav.clear(u,v)) {player.x=u;player.z=v}
    else {
      speed=0;
      if(t>noticeEnd) notice('Grunt vann! Bakk eller trykk Tilbake.');
    }
    const distance=Math.hypot(player.x-x,player.z-z);
    $('distance').textContent=Math.round(distance)+' m';
    $('arrow').style.transform='rotate('+wrap(player.yaw-angle)+'rad)';
    $('time').textContent=format(elapsed);
    $('speed').textContent=Math.round(Math.abs(speed)*1.944)+' knop';
    $('note').hidden=t>noticeEnd;
    if(t>=radarNext) {nav.draw($('small'),player,level,true);radarNext=t+.12}
    if(distance<23) {
      shooting=true;jumpStart=t;retryAt=0;
      speed=look=lift=0;
      release();$('photo').hidden=false;
    }
  }

  function update(dt) {
    const intro=state==='intro';
    const [x,z]=route[Math.min(level,route.length-1)];
    // Frame the glass hall behind the salmon regardless of the approach to the quay.
    const facing=shooting && level===3 ? 1.47 : Math.atan2(player.x-x,player.z-z);
    const jump=shooting?(t-jumpStart)/(2.7-level*.08):t/2;
    const phase=jump%1,dir=Math.floor(jump)%2?-1:1;
    const progress=clamp((phase-.12)/.76,0,1);
    jumpHeight=4*progress*(1-progress);
    const offset=(progress-.5)*10*dir;
    fish.position.set(x+Math.cos(facing)*offset,shooting?-1.4+jumpHeight*7:.6+5*jumpHeight,z-Math.sin(facing)*offset);
    fish.rotation.set(0,facing+(dir<0?pi:0),Math.atan(2.8*(1-2*progress)),'YXZ');
    fish.scale.setScalar(shooting?1:1.25);
    if(shooting&&t>=retryAt) {
      $('timing').textContent=jumpHeight>=.32?'Nå!':'Vent på hoppet …';
      $('timing').classList.toggle('ready',jumpHeight>=.32);
    }
    rings.forEach((ring,i)=>{
      const f=(t*.53+i/3)%1;
      ring.position.set(x,.16,z);ring.scale.setScalar(.45+f*.68);ring.material.opacity=shooting?0:1-f*.85;
    });
    ships.forEach((ship,i)=>{ship.position.y=.12*Math.sin(t+i)});
    vessel.position.set(player.x,.075*Math.sin(t*2.9),player.z);
    vessel.rotation.set(.023*Math.sin(t*2.4)+speed*.002,player.yaw,.043*Math.sin(t*1.9),'YXZ');
    trail(dt,player.x,player.z,player.yaw,speed);
    vessel.visible=!intro&&!shooting;
    if(shooting) {
      const r=Math.max(15,10.4/camera.aspect);
      camera.position.set(x+r*Math.sin(facing),4.4,z+r*Math.cos(facing));
      camera.lookAt(x,4.1,z);
    } else if(intro) {
      camera.position.set((camera.aspect<1?526:491)+3*Math.sin(t*.16),9, -381+4*Math.sin(t*.22));
      camera.lookAt(325,4,camera.aspect<1?-393:-432);
    } else {
      if(!drag) {look*=Math.exp(-dt*4);lift*=Math.exp(-dt*4)}
      heading+=wrap(player.yaw-heading)*(1-Math.exp(-dt*7));
      const a=heading+look;
      const r=(camera.aspect<1?19:16)+Math.abs(speed)*.12;
      camera.position.set(player.x+r*Math.sin(a),9+lift,player.z+r*Math.cos(a));
      camera.lookAt(player.x-9*Math.sin(a),3.5,player.z-9*Math.cos(a));
    }
    render(t);
  }
  let last=performance.now();
  function frame(now) {
    const dt=Math.min(.15,(now-last)/1000);
    last=now;
    const touring=state==='tour';
    fish.visible=!touring;
    rings.forEach(r=>r.visible=!touring);
    if(touring) {
      viewTime+=dt;
      const [,from,to,limit,framing]=views[view];
      vessel.visible=false;
      camera.position.set(...from);
      camera.lookAt(...to);
      camera.rotateOnWorldAxis(up,pan);
      camera.rotateX(tilt);
      camera.zoom=viewZoom*Math.min(limit,camera.aspect*(camera.aspect<1?1.15:.87)*framing);
      camera.updateProjectionMatrix();
      render(t+viewTime);
    } else if(state==='play'||state==='intro') {
      if(camera.zoom!==1){camera.zoom=1;camera.updateProjectionMatrix()}
      t+=dt;
      if(state==='play') {
        const steps=Math.ceil(dt/.032);
        for(let i=0;i<steps&&state==='play';i++)drive(dt/steps);
      }
      update(dt);
    }
    requestAnimationFrame(frame);
  }
  update(0);
  $('start').textContent='Start jakten';$('start').disabled=false;
  requestAnimationFrame(frame);
}

game().catch(error=>{
  console.error(error);
  $('start').textContent='Kunne ikke starte';
  $('tip').textContent='Spillet krever WebGL 2. Prøv å laste siden på nytt i en nettleser med maskinvareakselerasjon.';
});
