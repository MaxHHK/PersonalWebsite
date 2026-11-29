import * as THREE from './vendor/three.module.js';

const $ = (selector) => document.querySelector(selector);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const entries = {
  seen: { type: '所见 · PHOTOGRAPHY', title: 'A moment, held.', copy: 'A photograph will live here. For now, a study of sea and light holds its place.' },
  thought: { type: '所思 · REFLECTION', title: 'Still becoming.', copy: 'A reflection will live here. For now, an open circle leaves room for a thought to take shape.' },
  read: { type: '所读 · READING', title: 'Between the lines.', copy: 'A reading note will live here. For now, these quiet marks stand in for words yet to be kept.' }
};
function openExhibit(key) {
  const entry = entries[key];
  $('#exhibit-type').textContent = entry.type;
  $('#exhibit-title').textContent = entry.title;
  $('#exhibit-copy').textContent = entry.copy;
  $('#dialog-art').className = `dialog-art ${key}`;
  $('#exhibit-dialog').showModal();
}
for (const button of document.querySelectorAll('[data-exhibit]')) button.addEventListener('click', () => openExhibit(button.dataset.exhibit));
$('#close-dialog').onclick = () => $('#exhibit-dialog').close();
$('#help').onclick = () => $('#help-dialog').showModal();
$('#close-help').onclick = () => $('#help-dialog').close();
for (const dialog of document.querySelectorAll('dialog')) dialog.addEventListener('click', (event) => { if (event.target === dialog) { const rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close(); } });
let reading = false;
$('#read-toggle').onclick = () => {
  reading = !reading;
  document.body.classList.toggle('reading-mode', reading);
  $('#reading').hidden = !reading;
  $('#read-toggle').setAttribute('aria-pressed', String(reading));
  $('#read-toggle').textContent = reading ? 'Spatial view' : 'Reading view';
  if (!reading) window.scrollTo(0, 0);
};

try { buildWorld(); } catch (error) {
  console.error('Unable to create spatial scene:', error);
  $('#scene-status').textContent = 'The spatial view is unavailable. Explore the reading view instead.';
  $('#read-toggle').click();
}

function buildWorld() {
  const host = $('#world');
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  host.appendChild(renderer.domElement);
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-label', '3D terrace. Drag to look around; use the viewpoint buttons or Reading view for keyboard access.');
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog('#c4d5d5', 45, 180);
  const camera = new THREE.PerspectiveCamera(40, 1, .1, 600);
  const hemi = new THREE.HemisphereLight('#e5f3ff', '#9b9780', 2.7);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff0d3', 3.2);
  sun.position.set(-18, 26, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -25, right: 25, top: 22, bottom: -22, near: 1, far: 85 });
  sun.shadow.normalBias = .04;
  sun.shadow.bias = -.0002;
  scene.add(sun);

  // A procedural sky keeps the whole scene self-contained.
  const skyMaterial = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false,
    uniforms: { topColor: { value: new THREE.Color('#98bac7') }, horizonColor: { value: new THREE.Color('#f3e6d3') } },
    vertexShader: 'varying vec3 vWorld; void main(){vec4 p=modelMatrix*vec4(position,1.);vWorld=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: 'varying vec3 vWorld;uniform vec3 topColor;uniform vec3 horizonColor;void main(){float h=normalize(vWorld).y;vec3 c=mix(horizonColor,topColor,pow(max(h,0.),.55));gl_FragColor=vec4(c,1.);\n #include <tonemapping_fragment>\n #include <colorspace_fragment>\n}'
  });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(210, 32, 20), skyMaterial));
  const waterMaterial = new THREE.ShaderMaterial({ transparent: false, fog: true,
    uniforms: { time: { value: 0 }, deep: { value: new THREE.Color('#789da5') }, light: { value: new THREE.Color('#bacac5') }, ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog) },
    vertexShader: 'varying vec3 vWorld;\n #include <fog_pars_vertex>\n void main(){vec4 p=modelMatrix*vec4(position,1.);vWorld=p.xyz;vec4 mvPosition=viewMatrix*p;gl_Position=projectionMatrix*mvPosition;\n #include <fog_vertex>\n}',
    fragmentShader: `uniform float time;uniform vec3 deep;uniform vec3 light;varying vec3 vWorld;
      #include <fog_pars_fragment>
      void main(){float wave=sin(vWorld.x*1.8+vWorld.z*.8+time*.24)*sin(vWorld.z*2.4-time*.18);float small=sin(vWorld.x*8.+vWorld.z*5.+time*.3)*.5+.5;float shimmer=pow(max(0.,sin(vWorld.x*.32+vWorld.z*.08)),20.)*small;vec3 c=mix(deep,light,.32+wave*.045+shimmer*.16);gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      #include <fog_fragment>
      }`
  });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), waterMaterial);
  water.rotation.x = -Math.PI / 2; water.position.y = -.28; scene.add(water);
  const stone = new THREE.MeshStandardMaterial({ color: '#e1dfd2', roughness: .87 });
  const white = new THREE.MeshStandardMaterial({ color: '#eeeee4', roughness: .72 });
  const dark = new THREE.MeshStandardMaterial({ color: '#5b6865', roughness: .7 });
  function box(w, h, d, x, y, z, material = stone) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x,y,z); mesh.castShadow = true; mesh.receiveShadow = true; scene.add(mesh); return mesh;
  }
  // A low platform, descending steps, and a long open colonnade.
  box(20,.65,13,0,.03,0);
  box(13,.19,1.0,-1,-.11,7);
  box(12,.13,1.0,-1,-.19,7.9);
  box(15,.42,7,2,.55,-2);
  box(15.5,.25,7.5,2,5.65,-2,white);
  for (const x of [-5, -1.5, 2, 5.5, 9]) {
    box(.24,4.85,.28,x,3.1,-5.15,white);
    if (x === -5 || x === 9) box(.24,4.85,.28,x,3.1,1.15,white);
  }
  box(14.6,3.6,.15,2,2.7,-5.05,white);
  // Bench and a contemplative circular sculpture.
  box(3.1,.18,.7,-5,1.05,3.5);
  box(.18,.68,.65,-6.25,.63,3.5);box(.18,.68,.65,-3.75,.63,3.5);
  box(2,.3,2,-7,.55,-2);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.04,.055,16,96), dark);
  ring.position.set(-7,1.88,-2); ring.rotation.y = .28; ring.castShadow=true; scene.add(ring);
  // Fine joints articulate the terrace without a visible texture dependency.
  const joint = new THREE.MeshStandardMaterial({ color:'#c5c7bd', roughness:1 });
  for (let x=-8;x<=8;x+=2) box(.012,.002,12.8,x,.357,0,joint);
  for (let z=-6;z<=6;z+=2) box(19.8,.002,.012,0,.358,z,joint);
  // One sculptural olive tree, made from low-cost geometry.
  const planter = new THREE.Mesh(new THREE.CylinderGeometry(.64,.5,.85,40),stone);
  planter.position.set(8.1,.78,3.6);planter.castShadow=true;scene.add(planter);
  const trunkMaterial = new THREE.MeshStandardMaterial({color:'#766c59',roughness:1});
  const foliageMaterial = new THREE.MeshStandardMaterial({color:'#8c9a7d',roughness:1,flatShading:true});
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.045,.09,2.1,8),trunkMaterial);
  trunk.position.set(8.1,2,3.6);trunk.rotation.z=.13;trunk.castShadow=true;scene.add(trunk);
  for(let i=0;i<11;i++){
    const angle=i*2.4;
    const leaf=new THREE.Mesh(new THREE.IcosahedronGeometry(.55+(i%3)*.12,1),foliageMaterial);
    leaf.scale.set(1.05,.65,.9);leaf.position.set(8+Math.cos(angle)*.6,2.8+Math.sin(i*1.7)*.4,3.6+Math.sin(angle)*.53);leaf.castShadow=true;scene.add(leaf);
  }
  const selectable=[];
  function artTexture(kind){
    const c=document.createElement('canvas');c.width=768;c.height=960;const g=c.getContext('2d');
    if(kind==='seen'){
      const grad=g.createLinearGradient(0,0,0,960);grad.addColorStop(0,'#adcad0');grad.addColorStop(.47,'#edddbc');grad.addColorStop(.48,'#789fa5');grad.addColorStop(1,'#c5d0c3');g.fillStyle=grad;g.fillRect(0,0,768,960);
      g.fillStyle='#e9e5cd';g.beginPath();g.arc(510,340,44,0,Math.PI*2);g.fill();
      for(let i=0;i<65;i++){const y=490+i*7;g.fillStyle=`rgba(236,231,205,${.07+(i%4)*.025})`;g.fillRect(0,y,768,1);}
    }else if(kind==='thought'){
      g.fillStyle='#dedfd1';g.fillRect(0,0,768,960);
      for(let i=0;i<3;i++){g.strokeStyle=['#70877e','#9eac98','#bcc4ae'][i];g.lineWidth=2;g.beginPath();g.ellipse(384,460,150+i*59,185+i*60,-.23, .2,Math.PI*2-.15);g.stroke();}
      g.fillStyle='#70877e';g.beginPath();g.arc(384,460,4,0,Math.PI*2);g.fill();
    }else{
      g.fillStyle='#e9e1d1';g.fillRect(0,0,768,960);g.fillStyle='#9b927d';
      for(let i=0;i<13;i++){g.globalAlpha=.3+(i%3)*.14;g.fillRect(175,260+i*33,i===12?170:340+(i%3)*20,2);}g.globalAlpha=1;
      g.fillStyle='#c1b296';g.fillRect(175,220,40,3);
    }
    // Seeded grain avoids animation or network-loaded artwork.
    let seed=91;for(let i=0;i<18000;i++){seed=(seed*16807)%2147483647;const x=seed%768;seed=(seed*16807)%2147483647;g.fillStyle=i%2?'#ffffff09':'#203b3807';g.fillRect(x,seed%960,1,1);}
    const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=renderer.capabilities.getMaxAnisotropy();return texture;
  }
  ['seen','thought','read'].forEach((key,i)=>{
    const x=-2.8+i*4.25;
    box(2.63,3.24,.12,x,2.98,-4.86,dark);
    box(2.51,3.12,.13,x,2.98,-4.78,white);
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(2.34,2.92),new THREE.MeshBasicMaterial({map:artTexture(key),toneMapped:false}));
    mesh.position.set(x,2.98,-4.7);mesh.userData.exhibit=key;scene.add(mesh);selectable.push(mesh);
    box(.45,.035,.03,x,1.15,-4.7,dark);
  });

  const views={
    terrace:{position:[22,12,25],target:[0,1,-1],label:'THE THRESHOLD'},
    gallery:{position:[1.4,3.2,12],target:[1.4,2.7,-4.7],label:'THE GALLERY · 所见 · 所思 · 所读'},
    horizon:{position:[-7,2.4,5.6],target:[-22,1,-30],label:'THE HORIZON · 未竟'}
  };
  let currentView='terrace', yaw=0,pitch=0,zoom=1;
  const position=new THREE.Vector3(),target=new THREE.Vector3(),desiredPosition=new THREE.Vector3(),desiredTarget=new THREE.Vector3();
  const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
  function selectView(name,instant=false){
    currentView=name;yaw=0;pitch=0;zoom=1;
    document.body.classList.toggle('exploring',name!=='terrace');
    for(const button of document.querySelectorAll('[data-view]'))button.setAttribute('aria-pressed',String(button.dataset.view===name));
    $('#location-name').textContent=views[name].label;
    frameCamera();
    if(instant){setDesired();position.copy(desiredPosition);target.copy(desiredTarget);}
    invalidate();
  }
  function setDesired(){
    const v=views[currentView];const base=new THREE.Vector3(...v.position);const focus=new THREE.Vector3(...v.target);
    // Keep the architecture on the right of the opening typography.
    const mobile=host.clientWidth<650;
    if(currentView==='terrace' && mobile){base.set(44,32,59);focus.set(-1,1.5,0);}
    if(currentView==='gallery' && mobile) base.set(1.4,3.2,34);
    const offset=base.sub(focus);const spherical=new THREE.Spherical().setFromVector3(offset);
    spherical.theta+=yaw;spherical.phi=THREE.MathUtils.clamp(spherical.phi+pitch,.2,1.49);spherical.radius*=zoom;
    desiredPosition.copy(focus).add(new THREE.Vector3().setFromSpherical(spherical));desiredTarget.copy(focus);
  }
  for(const button of document.querySelectorAll('[data-view]'))button.onclick=()=>selectView(button.dataset.view);
  $('#enter').onclick=()=>selectView('gallery');
  let dusk=false;
  $('#light-toggle').onclick=()=>{
    dusk=!dusk;document.body.classList.toggle('dusk',dusk);$('#light-toggle').setAttribute('aria-pressed',String(dusk));$('#light-toggle').textContent=dusk?'Daylight':'Dusk';
    skyMaterial.uniforms.topColor.value.set(dusk?'#182d4a':'#98bac7');skyMaterial.uniforms.horizonColor.value.set(dusk?'#c39486':'#f3e6d3');
    waterMaterial.uniforms.deep.value.set(dusk?'#304d61':'#789da5');waterMaterial.uniforms.light.value.set(dusk?'#927f80':'#bacac5');
    scene.fog.color.set(dusk?'#6c7281':'#c4d5d5');hemi.intensity=dusk?1.15:2.7;sun.intensity=dusk?1.5:3.2;sun.color.set(dusk?'#ffd0a0':'#fff0d3');sun.position.y=dusk?8:26;renderer.toneMappingExposure=dusk?.95:1.18;invalidate();
  };
  const activePointers=new Map();let drag=null,pinchDistance=0,suppressClick=false;
  canvas.addEventListener('pointerdown',e=>{
    activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,moved:false};
    if(activePointers.size===2){const [a,b]=[...activePointers.values()];pinchDistance=Math.hypot(a.x-b.x,a.y-b.y);suppressClick=true;}
  });
  canvas.addEventListener('pointermove',e=>{
    if(!activePointers.has(e.pointerId))return;
    activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(activePointers.size===2){const[a,b]=[...activePointers.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);if(d>0&&pinchDistance>0)zoom=THREE.MathUtils.clamp(zoom*pinchDistance/d,.55,1.5);pinchDistance=d;invalidate();return;}
    if(!drag)return;
    if(Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)>5)drag.moved=true;
    yaw=THREE.MathUtils.clamp(yaw-(e.clientX-drag.x)*.003,-.65,.65);pitch=THREE.MathUtils.clamp(pitch-(e.clientY-drag.y)*.002,-.24,.3);
    drag.x=e.clientX;drag.y=e.clientY;invalidate();
  });
  function endPointer(e){
    if(!activePointers.has(e.pointerId))return;
    activePointers.delete(e.pointerId);
    if(e.type==='pointerup'&&drag&&!drag.moved&&!suppressClick){const rect=canvas.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);raycaster.setFromCamera(pointer,camera);const hit=raycaster.intersectObjects(selectable)[0];if(hit)openExhibit(hit.object.userData.exhibit);}
    drag=null;if(activePointers.size===0)suppressClick=false;
  }
  canvas.addEventListener('pointerup',endPointer);canvas.addEventListener('pointercancel',endPointer);
  canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=THREE.MathUtils.clamp(zoom+e.deltaY*.0006,.55,1.5);invalidate();},{passive:false});
  let framePending=false,lastTime=0;
  function invalidate(){if(!framePending){framePending=true;requestAnimationFrame(render);}}
  function render(time){
    framePending=false;
    if(reading||document.hidden){lastTime=0;return;}
    setDesired();const delta=lastTime?Math.min((time-lastTime)/1000,.05):.016;lastTime=time;
    const alpha=reducedMotion.matches?1:1-Math.exp(-delta*5);
    position.lerp(desiredPosition,alpha);target.lerp(desiredTarget,alpha);camera.position.copy(position);camera.lookAt(target);
    waterMaterial.uniforms.time.value=reducedMotion.matches?0:time*.001;
    renderer.render(scene,camera);
    if(!reducedMotion.matches||position.distanceTo(desiredPosition)>.001)invalidate();
  }
  function frameCamera(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;const opening=currentView==='terrace';camera.setViewOffset(w,h,opening&&w>=650?-w*.10:0,opening&&w<650?-h*.17:0,w,h);}
  function resize(){const width=host.clientWidth,height=host.clientHeight;if(!width||!height)return;renderer.setSize(width,height);camera.aspect=width/height;frameCamera();camera.updateProjectionMatrix();invalidate();}
  new ResizeObserver(resize).observe(host);
  document.addEventListener('visibilitychange',invalidate);reducedMotion.addEventListener('change',invalidate);
  $('#read-toggle').addEventListener('click',()=>{if(!reading){resize();invalidate();}});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();$('#scene-status').textContent='The spatial view paused. Reading view is still available.';});
  canvas.addEventListener('webglcontextrestored',()=>{$('#scene-status').textContent='';invalidate();});
  selectView('terrace',true);resize();
  $('#scene-status').textContent='';
}
