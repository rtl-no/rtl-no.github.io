import * as T from '../finn-laksen/three.module.min.js';
import {makeHiggs} from './higgs.js';
import {terrain,navigation,stops,spots,hints,home} from './kart.js';
import {surface,buildWorld} from './tasta.js';
import {treasure,names} from './skatter.js';

const $=id=>document.getElementById(id);
const pi=Math.PI, {sin,cos,hypot}=Math, clamp=T.MathUtils.clamp;
const wrap=a=>Math.atan2(sin(a),cos(a));
const panel=$('panel'), world=$('world'), keys=new Set();
let audio, sound=true;
function beep(from,to,duration=.16) {
  if(!sound||!window.AudioContext) return;
  audio??=new AudioContext();
  if(audio.state==='suspended') audio.resume();
  const tone=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime;
  tone.frequency.setValueAtTime(from,t);
  tone.frequency.exponentialRampToValueAtTime(to,t+duration);
  gain.gain.setValueAtTime(.09,t);
  gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
  tone.connect(gain).connect(audio.destination);
  tone.start(t);tone.stop(t+duration);
}
function pawTrail(scene) {
  const c=document.createElement('canvas');
  c.width=c.height=128;
  const g=c.getContext('2d');
  for(const [u,v,w,h] of [[64,82,36,28],[20,58,11,16],[44,31,13,18],[84,31,13,18],[108,58,11,16]]) {
    g.beginPath();g.ellipse(u,v,w,h,(u-64)/100,0,pi*2);
    g.lineWidth=6;g.strokeStyle='#bb6400';g.stroke();
    g.fillStyle='#ffdf3a';g.fill();
  }
  const tex=new T.CanvasTexture(c);
  tex.colorSpace=T.SRGBColorSpace;
  const mat=new T.MeshBasicMaterial({map:tex,alphaTest:.35,side:T.DoubleSide});
  const plane=new T.PlaneGeometry(.82,.95);
  return Array.from({length:36},()=>{
    const m=new T.Mesh(plane,mat);
    scene.add(m);
    m.visible=false;
    return m;
  });
}

async function game() {
  const renderer=new T.WebGLRenderer({canvas:world,antialias:true,powerPreference:'high-performance'});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(52,1,.07,750);
  function resize() {
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,Math.sqrt(2400000/(innerWidth*innerHeight))));
    renderer.setSize(innerWidth,innerHeight,false);
    camera.aspect=innerWidth/innerHeight;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize',resize);
  const res=await fetch('tasta.json');
  if(!res.ok) throw Error('Kartet kunne ikke lastes.');
  const data=await res.json(),height=terrain(data),nav=navigation(data);
  const paper=surface(data),light=buildWorld(scene,data,height,paper);
  const dog=makeHiggs();
  dog.root.traverse(o=>{if(o.isMesh)o.castShadow=true});
  scene.add(dog.root);
  const contact=new T.Mesh(new T.PlaneGeometry(1.48,2.34),new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`varying vec2 p;void main(){p=2.*uv-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;void main(){gl_FragColor=vec4(.12,.07,.02,.38*(1.-smoothstep(.05,1.,length(p))));}`
  }));
  contact.rotation.x=-pi/2;
  contact.position.y=.089;
  dog.root.add(contact);
  const paws=pawTrail(scene);
  const items=names.map((name,i)=>{
    const obj=treasure(i);
    scene.add(obj.root);
    return {...obj,name};
  });
  let playing=false,air=false,x=home[0],z=home[1],yaw=1.9,heading=yaw,pitch=.31;
  let time=0,score=0,scent=null,sniffing=0,notice=0,stickX=0,stickY=0;
  let drag,stickId,mode;
  const distance=p=>hypot(x-p.x,z-p.z);
  function toast(text,duration=3) {
    $('toast').hidden=false;
    $('toast').textContent=text;
    notice=duration;
  }
  function resetInput() {
    keys.clear();
    drag=stickId=null;
    stickX=stickY=0;
    $('stick').firstElementChild.style.transform='';
  }
  function close() {
    panel.close();
    mode=null;
    resetInput();
    world.focus();
  }
  function dialog(id,title,content,wide=false) {
    resetInput();
    mode=id;
    panel.className=wide?'wide':'';
    panel.innerHTML=`<h2 id="heading">${title}</h2>${content}`;
    if(id!=='win') {
      panel.insertAdjacentHTML('beforeend','<button class="round" id="dismiss" aria-label="Lukk"><svg><use href="#close"/></svg></button>');
      $('dismiss').onclick=close;
    }
    if(!panel.open) panel.showModal();
    panel.scrollTop=0;
  }
  panel.oncancel=e=>{e.preventDefault();if(mode!=='win')close()};
  function view(on) {
    air=on;
    $('view').classList.toggle('active',air);
    $('view').setAttribute('aria-pressed',air);
  }
  function jump(i) {
    [,x,z,yaw]=stops[i];
    heading=yaw;
    pitch=.31;
    view(false);
    close();
    toast(stops[i][0],1.8);
  }
  function start() {
    let previous=[];
    try {previous=JSON.parse(localStorage.getItem('higgs-hunt'))||[]} catch {}
    if(!Array.isArray(previous)||previous.length!==items.length||
       !previous.every(v=>v && [0,1,2].includes(v.spot))) previous=[];
    const next=[];
    // Repair the shuffled permutation so toys never stay at the previous stop.
    const deck=items.map((_,i)=>i);
    for(let i=deck.length-1;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1));
      [deck[i],deck[j]]=[deck[j],deck[i]];
    }
    const repeat=deck.filter((place,i)=>previous[i]?.place===place);
    for(const place of repeat) {
      const a=deck.indexOf(place),b=(a+1)%deck.length;
      [deck[a],deck[b]]=[deck[b],deck[a]];
    }
    items.forEach((p,i)=>{
      const place=deck[i],last=previous.find(v=>v?.place===place)?.spot;
      const spot=last==null?Math.floor(Math.random()*3):(last+1+Math.floor(Math.random()*2))%3;
      const [u,v]=spots[place][spot];
      Object.assign(p,{place,spot,x:u,z:v,found:false});
      p.root.position.set(u,height(u,v),v);
      p.root.visible=true;
      next.push({place,spot});
    });
    try {localStorage.setItem('higgs-hunt',JSON.stringify(next))} catch {}
    playing=true;score=0;scent=null;sniffing=0;
    $('cover').hidden=true;
    for(const id of ['hud','view','map','menu']) $(id).hidden=false;
    $('score').textContent='0 / 10';
    jump(0);
    beep(370,740);
    toast('Trykk på Snus for å finne første skatt!',5);
  }
  function sniff(p) {
    close();
    scent=p||items.filter(o=>!o.found).sort((a,b)=>distance(a)-distance(b))[0];
    if(!scent) return;
    nav.route(scent.x,scent.z);
    sniffing=1.15;
    toast(scent.name+' · '+stops[scent.place][0],2.5);
    beep(230,540,.23);
  }
  function finds() {
    dialog('finds','Funn · '+score+' av 10','<p>Velg en skatt, og følg de gylne potesporene.</p><div class="list">'+items.map((p,i)=>
      `<article class="${p.found?'done':''}"><div>${p.name}<small>${stops[p.place][0]}</small>${p.found?'':'<span>'+hints[p.place][p.spot]+'</span>'}</div>${p.found?'✓':'<button data-toy="'+i+'">Snus</button>'}</article>`).join('')+'</div>',true);
    panel.querySelectorAll('[data-toy]').forEach(b=>b.onclick=()=>sniff(items[+b.dataset.toy]));
  }
  function showMap() {
    dialog('map','Tasta','<div class="grid"><canvas width="600" height="660" aria-label="Kart over Tasta"></canvas><div>'+stops.map(([name],i)=>
      `<button class="dest" data-stop="${i}"><i>${i+1}</i><span>${name}<small>${items.find(p=>p.place===i).found?'Funnet ✓':'1 skatt igjen'}</small></span></button>`).join('')+'</div></div>',true);
    const g=panel.querySelector('canvas').getContext('2d');
    g.translate(190,370);
    g.drawImage(paper,-400,-400,800,800);
    g.fillStyle='#77808a';
    for(const [u,v,w,d,a] of data.houses) {
      g.save();g.translate(u,v);g.rotate(-a);g.fillRect(-w/2,-d/2,w,d);g.restore();
    }
    g.font='bold 22px Arial';g.textAlign='center';
    stops.forEach(([,u,v],i)=>{
      g.beginPath();g.arc(u,v,18,0,pi*2);
      g.fillStyle=scent?.place===i?'#da6727':'#126e67';g.fill();
      g.strokeStyle='#fffce6';g.lineWidth=3;g.stroke();
      g.fillStyle='white';g.fillText(i+1,u,v+8);
    });
    g.translate(x,z);g.rotate(-heading);
    g.beginPath();g.moveTo(0,19);g.lineTo(-13,-13);g.lineTo(0,-6);g.lineTo(13,-13);g.closePath();
    g.fillStyle='#ffcd27';g.fill();g.strokeStyle='#182e48';g.stroke();
    panel.querySelectorAll('[data-stop]').forEach(b=>b.onclick=()=>jump(+b.dataset.stop));
  }
  function help() {
    dialog('help','Slik spiller du',`<p>Higgs skal finne ti skatter på Tasta. Gå helt bort til en skatt for å plukke den opp.</p>
      <p>Gå med piltastene, WASD eller styrespaken. Hold Shift inne eller skyv spaken helt ut for å løpe. Dra på skjermen eller bruk Q og E for å snu kameraet.</p>
      <p>Velg Snus eller trykk mellomrom for å spore nærmeste skatt. Bruk Funn for å velge en bestemt skatt.</p>
      <p>Hopp til et nytt sted med kartet (M). Se Tasta ovenfra med V.</p>
      <button class="primary" id="ok">${playing?'Fortsett':'Start skattejakten'}</button>`);
    $('ok').onclick=playing?close:start;
  }
  function pause() {
    dialog('pause','Pause',`<button class="primary" id="back">Fortsett</button><br><button class="option" id="tips">Slik spiller du</button><button class="option" id="volume">Lyd ${sound?'av':'på'}</button>`);
    $('back').onclick=close;
    $('tips').onclick=help;
    $('volume').onclick=()=>{$('audio').click();pause()};
  }
  $('play').onclick=start;
  $('help').onclick=help;
  $('sniff').onclick=()=>sniff();
  $('finds').onclick=finds;
  $('menu').onclick=pause;
  $('map').onclick=showMap;
  $('view').onclick=()=>view(!air);
  $('audio').onclick=()=>{sound=!sound;$('audio').setAttribute('aria-pressed',sound);beep(420,620)};
  window.addEventListener('keydown',e=>{
    const k=e.code;
    if(!playing||e.altKey||e.ctrlKey||e.metaKey) return;
    if(panel.open) {
      if(!e.repeat&&((k==='KeyM'&&mode==='map')||(k==='KeyF'&&mode==='finds'))) close();
      return;
    }
    if(k==='Space'||k.startsWith('Arrow')) e.preventDefault();
    if(e.repeat)return;
    keys.add(k);
    if(k==='KeyM') showMap();
    if(k==='KeyF') finds();
    if(k==='KeyV') view(!air);
    if(k==='Space') sniff();
    if(k==='Escape') {e.preventDefault();pause()}
  });
  window.addEventListener('keyup',e=>keys.delete(e.code));
  window.addEventListener('blur',resetInput);
  world.onpointerdown=e=>{
    if(!playing||drag)return;
    world.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};
  };
  world.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    yaw-=(e.clientX-drag.x)*.007;
    pitch=clamp(pitch+(e.clientY-drag.y)*.005,.08,1.12);
    drag.x=e.clientX;drag.y=e.clientY;
  };
  world.onlostpointercapture=()=>drag=null;
  const stick=$('stick');
  stick.onpointerdown=e=>{
    stickId=e.pointerId;
    stick.setPointerCapture(stickId);
    stick.onpointermove(e);
  };
  stick.onpointermove=e=>{
    if(stickId!==e.pointerId)return;
    const b=stick.getBoundingClientRect(),u=e.clientX-b.left-b.width/2,v=e.clientY-b.top-b.height/2;
    const scale=Math.max(42,hypot(u,v));
    stickX=u/scale;stickY=-v/scale;
    stick.firstElementChild.style.transform='translate('+stickX*40+'px,'+-stickY*40+'px)';
  };
  stick.onlostpointercapture=()=>{stickX=stickY=0;stickId=null;stick.firstElementChild.style.transform=''};


  function move(dt) {
    const down=(...codes)=>Number(codes.some(k=>keys.has(k)));
    yaw+=dt*2.3*(down('KeyQ')-down('KeyE'));
    const forward=stickY+down('KeyW','ArrowUp')-down('KeyS','ArrowDown');
    const right=stickX+down('KeyD','ArrowRight')-down('KeyA','ArrowLeft');
    const v=hypot(forward,right);
    if(v<.08) return 0;
    const speed=(down('ShiftLeft','ShiftRight')||hypot(stickX,stickY)>.88?10:5)*Math.min(v,1);
    const angle=yaw-Math.atan2(right,forward);
    heading+=wrap(angle-heading)*(1-Math.exp(-dt*15));
    const dx=sin(angle)*speed*dt,dz=cos(angle)*speed*dt;
    if(nav.clear(x+dx,z)) x+=dx;
    if(nav.clear(x,z+dz)) z+=dz;
    return speed;
  }
  function updateTrail() {
    $('direction').hidden=!scent;
    let points=[];
    if(scent) {
      points=nav.trail(x,z,scent);
      const [u,v]=points[3]||[scent.x,scent.z];
      $('direction').querySelector('svg').style.transform='rotate('+(yaw-Math.atan2(u-x,v-z)-pi/4)+'rad)';
      $('direction').querySelector('span').textContent=Math.ceil(distance(scent))+' m';
    }
    paws.forEach((m,i)=>{
      const k=1+i*2;
      m.visible=k<points.length;
      if(!m.visible) return;
      const [u,v]=points[k],[a,b]=points[k-1];
      m.position.set(u,height(u,v)+.12+.03*sin(time*5-i),v);
      m.rotation.set(-pi/2,Math.atan2(a-u,b-v),0,'YXZ');
    });
  }
  function hunt(dt) {
    if((notice-=dt)<=0) $('toast').hidden=true;
    sniffing-=dt;
    let best=Infinity;
    for(const [name,u,v] of stops) {
      const d=hypot(u-x,v-z);
      if(d<best) {best=d;$('area').textContent=name}
    }
    for(const p of items) {
      if(p.found) continue;
      p.toy.position.y=1.1+.13*sin(3*time+p.place);
      p.toy.rotation.y=time*1.75;
      if(distance(p)>1.85)continue;
      p.found=true;p.root.visible=false;
      if(p===scent)scent=null;
      $('score').textContent=++score+' / 10';
      beep(520,1350,.4);
      toast('Fant '+p.name.toLowerCase()+'!  ·  '+score+' av 10');
      if(score===10) {
        dialog('win','Alle ti funnet!','<p>Higgs har snust opp alle skattene på Tasta. Neste gang ligger de på nye steder.</p><button class="primary" id="again">Spill igjen</button>');
        $('again').onclick=start;
      }
    }
    updateTrail();
  }

  function positionCamera(y) {
    if(!playing) {
      const portrait=camera.aspect<=1;
      const angle=2.05;
      heading=angle-.36;
      const dist=portrait?5.57:4.19;
      camera.fov=portrait?54:45;
      camera.position.set(x+sin(angle)*dist,y+.96,z+cos(angle)*dist);
      camera.lookAt(x,y+1.04,z);
      camera.setViewOffset(innerWidth,innerHeight,portrait?0:-innerWidth*.224,portrait?-innerHeight*.055:0,innerWidth,innerHeight);
    } else {
      camera.fov=camera.aspect<1?67:55;
      if(camera.view?.enabled)camera.clearViewOffset();
      const d=air?32:6.7*cos(pitch);
      const a=x-sin(yaw)*d,b=z-cos(yaw)*d;
      camera.position.set(a,air?y+60:Math.max(height(a,b)+1.25,y+1.3+6.7*sin(pitch)),b);
      camera.lookAt(x,y+1.42,z);
      camera.updateProjectionMatrix();
    }
  }
  let last=performance.now();
  function frame(now) {
    const dt=clamp((now-last)/1000,0,.05);
    last=now;
    if(!panel.open) {
      time+=dt;
      const speed=playing?move(dt):0;
      if(playing) hunt(dt);
      const y=height(x,z);
      positionCamera(y);
      const slope=(a,b)=>Math.atan((height(x+a,z+b)-height(x-a,z-b))/2);
      dog.root.position.set(x,y-.004,z);
      dog.root.rotation.set(-slope(sin(heading),cos(heading)),heading,slope(cos(heading),-sin(heading)),'YXZ');
      dog.root.scale.setScalar(air?3:1);
      dog.animate(dt,time,speed,sniffing>0,!playing);
      light(x,z,air,playing);
      renderer.render(scene,camera);
    }
    requestAnimationFrame(frame);
  }
  frame(last);
  $('loading').hidden=true;
}
game().catch(err=>{
  console.error(err);
  $('loading').querySelector('span').textContent='Kunne ikke starte spillet. Prøv å laste siden på nytt i en nettleser med WebGL 2.';
});
