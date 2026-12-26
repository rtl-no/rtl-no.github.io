import * as T from './three.module.min.js';

export function ocean(renderer,scene,camera) {
  scene.background=new T.Color(0xd3ebed);
  scene.fog=new T.FogExp2(0xc1dfeb,.000127);
  scene.add(new T.HemisphereLight(0xfffaff,0xb3d5eb,1.92));
  const sun=new T.DirectionalLight(0xffedcb,2.05);
  sun.position.set(400,540,-290);
  scene.add(sun);
  const vertexShader=`
    varying vec3 world;
    void main() {
      world=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`;
  const noise=`
    float hash(vec2 p) {
      vec3 p3=fract(vec3(p.xyx)*.1031);
      p3+=dot(p3,p3.yzx+33.33);
      return fract((p3.x+p3.y)*p3.z);
    }
    float noise(vec2 p) {
      vec2 i=floor(p),f=fract(p);
      f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
                 mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x),f.y);
    }`;
  const sky=new T.Mesh(new T.SphereGeometry(21000,36,24),new T.ShaderMaterial({
    vertexShader, side:T.BackSide,
    fragmentShader:`
      varying vec3 world;
      ${noise}
      void main(){
        vec3 v=normalize(world-cameraPosition);
        vec3 color=mix(vec3(.87,.95,.98),vec3(.09,.57,.91),smoothstep(-.05,.54,v.y));
        vec2 q=v.xz*2./max(.04,v.y);
        float n=noise(q)*.55+noise(q*2.2)*.27+noise(q*5.)*.14+noise(q*11.)*.08;
        float cloud=smoothstep(.53,.72,n)*smoothstep(.02,.24,v.y);
        color=mix(color,vec3(1.,.997,.96),cloud*.92);
        gl_FragColor=vec4(color,1.);
      }`
  }));
  scene.add(sky);
  const mirror=new T.PerspectiveCamera();
  const target=new T.WebGLRenderTarget(512,320);
  const uniforms={clock:{value:0},reflection:{value:target.texture},resolution:{value:new T.Vector2()}};
  const water=new T.Mesh(new T.PlaneGeometry(38000,38000).rotateX(-Math.PI/2),new T.ShaderMaterial({
    vertexShader, uniforms,
    fragmentShader:`
      varying vec3 world;
      uniform float clock;
      uniform sampler2D reflection;
      uniform vec2 resolution;
      ${noise}
      void main(){
        vec3 delta=world-cameraPosition;
        float d=length(delta);
        vec2 p=world.xz,uv=gl_FragCoord.xy/resolution;
        vec2 q=vec2(dot(p,vec2(.71,.72)),dot(p,vec2(-.72,.71)));
        float r=noise(p*.37+clock*.17);
        float a=noise(q*vec2(.64,2.3)+vec2(.23,.64)*clock+r*.65);
        float b=noise(q.yx*vec2(1.7,.56)-.43*clock+r*.74);
        float wave=(a*.6+b*.4-.5)*(.35+.65*exp(-d*.003));
        vec2 shift=vec2((r-.5)*.018+wave*.024,wave*.125);
        vec3 ref=texture2D(reflection,vec2(uv.x,1.-uv.y)+shift).rgb;
        ref=pow(ref,vec3(.58));
        vec3 col=mix(vec3(.018,.49,.57),vec3(.025,.275,.47),smoothstep(0.,100.,d)+wave*.18);
        col+=vec3(.05,.15,.17)*wave;
        float fresnel=pow(1.-abs(delta.y)/d,4.);
        col=mix(col,ref,.12+.52*fresnel);
        col+=smoothstep(.28,.39,wave)*vec3(.69,.78,.72);
        col=mix(col,vec3(.7,.83,.9),smoothstep(800.,9400.,d));
        gl_FragColor=vec4(col,1.);
      }`
  }));
  scene.add(water);
  const direction=new T.Vector3();
  const waterline=[new T.Plane(new T.Vector3(0,1,0),-.02)];
  let frame=0;
  return t=>{
    uniforms.clock.value=t;
    renderer.getDrawingBufferSize(uniforms.resolution.value);
    sky.position.copy(camera.position);
    if(frame++%2===0) {
      mirror.copy(camera);
      mirror.position.y*=-1;
      camera.getWorldDirection(direction);
      direction.y*=-1;
      mirror.lookAt(direction.add(mirror.position));
      water.visible=false;
      renderer.clippingPlanes=waterline;
      renderer.setRenderTarget(target);
      renderer.render(scene,mirror);
      renderer.setRenderTarget(null);
      renderer.clippingPlanes=[];
      water.visible=true;
    }
    renderer.render(scene,camera);
  };
}

export function wake(scene) {
  const n=330, dummy=new T.Object3D();
  const foam=new T.InstancedMesh(new T.CircleGeometry(1,6).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({color:0xc3fcff,transparent:true,opacity:.74,depthWrite:false}),n);
  foam.frustumCulled=false;
  scene.add(foam);
  let index=0;
  const bubbles=Array.from({length:n},()=>({life:0}));
  return (dt,x,z,yaw,speed)=>{
    if(Math.abs(speed)>1) for(let i=0;i<5;i++) {
      const b=bubbles[index++%n];
      const u=(i%2?1:-1)*(.5+Math.random()*1.55),v=1+Math.random()*3;
      b.x=x+u*Math.cos(yaw)+v*Math.sin(yaw);
      b.z=z-u*Math.sin(yaw)+v*Math.cos(yaw);
      b.dx=u*Math.cos(yaw)*1.5; b.dz=-u*Math.sin(yaw)*1.5;
      b.life=.65+Math.random()*.58; b.size=.18+Math.random()*.64;
    }
    for(let i=0;i<n;i++) {
      const b=bubbles[i];
      if(b.life>0) {
        b.life-=dt; b.x+=b.dx*dt; b.z+=b.dz*dt;
        dummy.position.set(b.x,.09,b.z);
        dummy.scale.setScalar(Math.max(0,b.size*b.life));
      } else dummy.scale.setScalar(0);
      dummy.updateMatrix(); foam.setMatrixAt(i,dummy.matrix);
    }
    foam.instanceMatrix.needsUpdate=true;
  };
}
