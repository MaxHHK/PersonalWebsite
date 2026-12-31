import * as THREE from './vendor/three.module.js';
import { state, types, paragraphs, essayImages, books, photos, change, selected, subscribe, drawPanel } from './content.js?v=2026-gongsheng-2';

const $ = (selector) => document.querySelector(selector);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
function essayFigure(image, sizes) {
  const figure = document.createElement('figure');
  figure.className = 'essay-figure';
  const picture = document.createElement('picture');
  const source = document.createElement('source');
  source.type = 'image/webp'; source.srcset = image.webp; source.sizes = sizes;
  const img = document.createElement('img');
  img.src = image.fallback; img.srcset = image.jpeg; img.sizes = sizes;
  img.width = image.width; img.height = image.height;
  img.alt = image.alt; img.decoding = 'async'; img.loading = 'lazy';
  picture.append(source, img);
  const caption = document.createElement('figcaption');
  caption.textContent = image.caption;
  figure.append(picture, caption);
  return figure;
}
const essayImagesByParagraph = new Map();
for (const image of essayImages) {
  const group = essayImagesByParagraph.get(image.after) || [];
  group.push(image); essayImagesByParagraph.set(image.after, group);
}
function appendEssayParagraphs(container, sizes) {
  paragraphs.forEach((paragraph, index) => {
    const element = document.createElement('p');
    element.textContent = paragraph;
    container.append(element);
    for (const image of essayImagesByParagraph.get(index) || []) container.append(essayFigure(image, sizes));
  });
}
function openExhibit(key) {
  const entry = selected(key);
  $('#exhibit-type').textContent = types[key];
  $('#exhibit-title').textContent = entry.title;
  const copy = $('#exhibit-copy');
  copy.replaceChildren();
  if (key === 'thought') appendEssayParagraphs(copy, '(max-width: 600px) 80vw, 330px');
  else copy.textContent = entry.copy;
  copy.hidden = key === 'seen';
  $('#dialog-art').hidden = key === 'seen';
  $('#photo-detail').hidden = key !== 'seen';
  if (key === 'seen') {
    const source = $('#photo-detail-source'), image = $('#photo-detail-image');
    source.srcset = entry.variants.map(v => `${v.webp} ${v.width}w`).join(', ');
    source.sizes = '(max-width: 800px) 90vw, 790px';
    image.srcset = entry.variants.map(v => `${v.jpeg} ${v.width}w`).join(', ');
    image.sizes = source.sizes; image.src = entry.fallback; image.alt = entry.alt;
    image.width = entry.width; image.height = entry.height;
  } else drawPanel($('#dialog-art'), key);
  const metadata = $('#book-metadata'); metadata.replaceChildren(); metadata.hidden = key !== 'read';
  const link = $('#book-link'); link.hidden = key !== 'read' || !entry.url;
  link.removeAttribute('href');
  if (key === 'read') {
    const countries = { German: '德国', UK: '英国', 中: '中国', 法: '法国', 俄: '俄罗斯' };
    const genres = { 'Philosophy-Education': '哲学 · 教育', Dictionary: '词汇', 'Science fiction, Dystopian Fiction': '科幻 · 反乌托邦' };
    const fields = [
      ['作者', entry.author], ['国别', countries[entry.authorCountry] || entry.authorCountry],
      ['语言', entry.language === 'ZH' ? '中文' : '英文'], ['字数', entry.wordCount.toLocaleString('zh-CN')],
      ['开始', entry.started], ['读毕', entry.finished], ['历时', entry.duration.replace('d', ' 天')],
      ['出版', entry.releaseYear], ['ISBN', entry.isbn || '未提供'],
      ['类别', genres[entry.genre] || entry.genre], ['状态', entry.status === 'Y' ? '已读' : entry.status], ['备注', entry.note]
    ];
    for (const [label, value] of fields) {
      const term = document.createElement('dt'); term.textContent = label;
      const definition = document.createElement('dd'); definition.textContent = value;
      metadata.append(term, definition);
    }
    if (entry.url) link.href = entry.url;
  }
  $('#exhibit-dialog').showModal();
}
for (const button of document.querySelectorAll('[data-exhibit]')) button.addEventListener('click', () => openExhibit(button.dataset.exhibit));
for (const button of document.querySelectorAll('[data-step]')) button.addEventListener('click', () => change(button.dataset.step, Number(button.dataset.delta)));
appendEssayParagraphs($('.reading-text'), '(max-width: 600px) 62vw, 250px');
function refreshReading(key) {
  const panel = document.querySelector(`[data-panel="${key}"]`);
  if (key === 'read') {
    $('#book-picker').value = String(state.read);
    $('#book-caption').textContent = `${selected(key).author} · ${selected(key).releaseYear} · 读毕于 ${selected(key).finished}`;
  }
  if (panel) { drawPanel(panel, key); panel.setAttribute('aria-label', key === 'read' ? `${selected(key).title}, ${selected(key).author}, 第 ${state.read + 1} 本，共 ${books.length} 本` : `${selected(key).title}，照片 ${state.seen + 1} / ${photos.length}`); }
}
books.forEach((book, i) => {
  const option = document.createElement('option'); option.value = String(i); option.textContent = book.title;
  $('#book-picker').appendChild(option);
});
$('#book-picker').onchange = event => change('read', Number(event.target.value) - state.read);
subscribe(refreshReading); refreshReading('seen'); refreshReading('read');
$('#close-dialog').onclick = () => $('#exhibit-dialog').close();
for (const dialog of document.querySelectorAll('dialog')) dialog.addEventListener('click', (event) => { if (event.target === dialog) { const rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close(); } });
let reading = false;
let worldAvailable = false;
function setMode(mode) {
  reading = mode === 'reading';
  document.body.classList.toggle('reading-mode', reading);
  $('#reading').hidden = !reading;
  for (const button of document.querySelectorAll('[data-mode]')) button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
  window.scrollTo(0, 0);
  document.dispatchEvent(new Event('experience-mode'));
}
$('#read-toggle').onclick = () => setMode('reading');
try { buildWorld(); worldAvailable = true; } catch (error) {
  console.error('Unable to create spatial scene:', error);
  $('#gallery-toggle').disabled = true;
  $('#gallery-toggle').title = '此设备暂不支持三维展厅';
  setMode('reading');
  $('#scene-status').textContent = '三维展厅暂不可用，已切换至阅读。';
}
// Keep the reading experience available when WebGL cannot initialise.
if (!worldAvailable) $('#gallery-toggle').setAttribute('aria-disabled', 'true');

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
  canvas.setAttribute('aria-label', '共生，2026 三维展厅');
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog('#c4d5d5', 45, 180);
  const camera = new THREE.PerspectiveCamera(40, 1, .1, 600);
  const hemi = new THREE.HemisphereLight('#e5f3ff', '#a8b6b7', 2.7);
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
  const stone = new THREE.MeshStandardMaterial({ color: '#dfe3df', roughness: .82 });
  const porcelain = new THREE.MeshStandardMaterial({ color: '#eef0eb', roughness: .68 });
  const recessedStone = new THREE.MeshStandardMaterial({ color: '#b6c1bd', roughness: .9 });
  const mount = new THREE.MeshStandardMaterial({ color: '#e8ece7', roughness: .54 });
  function slab(w, h, d, x, y, z, material = stone, edge = .025) {
    // A small edge radius catches light without adding ornamental geometry.
    const r = Math.min(edge, w / 8, h / 8, d / 8);
    const shape = new THREE.Shape();
    const hw = w / 2 - r, hh = h / 2 - r;
    shape.moveTo(-hw, -hh); shape.lineTo(hw, -hh);
    shape.lineTo(hw, hh); shape.lineTo(-hw, hh); shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: d - 2 * r, bevelEnabled: true, bevelThickness: r,
      bevelSize: r, bevelSegments: 3, steps: 1, curveSegments: 1
    });
    geometry.center();
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true; mesh.receiveShadow = true;
    scene.add(mesh); return mesh;
  }
  // One architectural gesture: a fine canopy over an uninterrupted display wall.
  // Recessed side blades carry the roof and leave every exhibit unobstructed.
  slab(17.6, .25, 10.8, 1.45, -.08, .1, recessedStone);
  slab(18.4, .28, 11.6, 1.45, .19, .1);
  slab(9, .12, 1.15, 1.45, .03, 6.3);
  slab(15, .16, 7, 1.45, 5.03, -1.8, porcelain);
  slab(14.55, 4.64, .22, 1.45, 2.65, -5.05, porcelain);
  for (const x of [-5.82, 8.72]) {
    slab(.16, 4.64, 2.25, x, 2.65, -4, porcelain);
  }
  const selectable=[];
  const panelCanvases = {}, panelTextures = {};
  function artTexture(key) {
    const c = drawPanel(document.createElement('canvas'), key);
    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    panelCanvases[key] = c; panelTextures[key] = texture;
    return texture;
  }
  subscribe(key => { drawPanel(panelCanvases[key], key); panelTextures[key].needsUpdate = true; updateCollectionStatus(); invalidate(); });
  ['seen','thought','read'].forEach((key,i)=>{
    const x=-2.8+i*4.25;
    slab(2.40, 2.98, .06, x, 2.98, -4.77, mount, .012);
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(2.34,2.92),new THREE.MeshBasicMaterial({map:artTexture(key),toneMapped:false}));
    mesh.position.set(x,2.98,-4.7);mesh.userData.exhibit=key;scene.add(mesh);selectable.push(mesh);
  });

  const views={
    terrace:{position:[22,12,25],target:[0,1,-1]},
    gallery:{position:[1.4,3.2,12],target:[1.4,2.7,-4.7]}
  };
  let currentView='terrace', focused='seen', yaw=0,pitch=0,zoom=1;
  const position=new THREE.Vector3(),target=new THREE.Vector3(),desiredPosition=new THREE.Vector3(),desiredTarget=new THREE.Vector3();
  const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
  function selectView(name,instant=false){
    currentView=name;yaw=0;pitch=0;zoom=1;
    document.body.classList.toggle('exploring',name!=='terrace');
    $('#collection-nav').hidden = name !== 'gallery' || reading;
    $('#spatial-access').hidden = name !== 'gallery' || reading;
    $('#gallery-toggle').setAttribute('aria-pressed', String(name === 'gallery' && !reading));
    updateCollectionStatus();
    for(const button of document.querySelectorAll('[data-view]'))button.setAttribute('aria-pressed',String(button.dataset.view===name));
    frameCamera();
    if(instant){setDesired();position.copy(desiredPosition);target.copy(desiredTarget);}
    invalidate();
  }
  function setDesired(){
    const v=views[currentView];const base=new THREE.Vector3(...v.position);const focus=new THREE.Vector3(...v.target);
    // Keep the architecture on the right of the opening typography.
    const mobile=host.clientWidth<650;
    if(currentView==='terrace' && mobile){base.set(44,32,59);focus.set(-1,1.5,0);}
    if(currentView==='gallery'){const x={seen:-2.8,thought:1.45,read:5.7}[focused];focus.set(x,2.98,-4.7);base.set(x,3.03,mobile?4.6:2.8);}
    const offset=base.sub(focus);const spherical=new THREE.Spherical().setFromVector3(offset);
    spherical.theta+=yaw;spherical.phi=THREE.MathUtils.clamp(spherical.phi+pitch,.2,1.49);spherical.radius*=zoom;
    desiredPosition.copy(focus).add(new THREE.Vector3().setFromSpherical(spherical));desiredTarget.copy(focus);
  }
  for(const button of document.querySelectorAll('[data-view]'))button.onclick=()=>selectView(button.dataset.view);
  $('#gallery-toggle').onclick=()=>{setMode('gallery');selectView('gallery');resize();invalidate();};
  for(const button of document.querySelectorAll('[data-focus]'))button.onclick=()=>{
    focused=button.dataset.focus;
    for(const b of document.querySelectorAll('[data-focus]')) b.setAttribute('aria-pressed',String(b===button));
    selectView('gallery');
  };
  function updateCollectionStatus(){
    const text = focused === 'thought' ? '所思 · 共生' : (focused === 'read' ? `${selected(focused).author} · ${state.read + 1} / ${books.length}` : `${selected(focused).title} · ${state.seen + 1} / ${photos.length}`);
    $('#collection-status').textContent=text;
    $('#previous-item').textContent=focused==='thought'?'向上':focused==='seen'?'上一张':'上一本';
    $('#next-item').textContent=focused==='thought'?'向下':focused==='seen'?'下一张':'下一本';
    $('#previous-item').setAttribute('aria-label',focused==='thought'?'向上阅读':focused==='seen'?'上一张照片':'上一本书');
    $('#next-item').setAttribute('aria-label',focused==='thought'?'向下阅读':focused==='seen'?'下一张照片':'下一本书');
  }
  $('#previous-item').onclick=()=>change(focused,focused==='thought'?-240:-1);
  $('#next-item').onclick=()=>change(focused,focused==='thought'?240:1);
  $('#detail-item').onclick=()=>openExhibit(focused);
  let dusk=false;
  $('#light-toggle').onclick=()=>{
    dusk=!dusk;document.body.classList.toggle('dusk',dusk);$('#light-toggle').setAttribute('aria-pressed',String(dusk));$('#light-toggle').textContent=dusk?'日光':'暮色';
    skyMaterial.uniforms.topColor.value.set(dusk?'#182d4a':'#98bac7');skyMaterial.uniforms.horizonColor.value.set(dusk?'#c39486':'#f3e6d3');
    waterMaterial.uniforms.deep.value.set(dusk?'#304d61':'#789da5');waterMaterial.uniforms.light.value.set(dusk?'#927f80':'#bacac5');
    scene.fog.color.set(dusk?'#6c7281':'#c4d5d5');hemi.intensity=dusk?1.15:2.7;sun.intensity=dusk?1.5:3.2;sun.color.set(dusk?'#ffd0a0':'#fff0d3');sun.position.y=dusk?8:26;renderer.toneMappingExposure=dusk?.95:1.18;invalidate();
  };
  function hitDisplay(x,y){
    const rect=canvas.getBoundingClientRect();
    pointer.set((x-rect.left)/rect.width*2-1,-(y-rect.top)/rect.height*2+1);
    raycaster.setFromCamera(pointer,camera); return raycaster.intersectObjects(selectable)[0];
  }
  const activePointers=new Map();let drag=null,pinchDistance=0,suppressClick=false;
  canvas.addEventListener('pointerdown',e=>{
    activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture(e.pointerId);
    const hit=hitDisplay(e.clientX,e.clientY);
    drag={x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,moved:false,key:hit?.object.userData.exhibit,uv:hit?.uv};
    if(activePointers.size===2){const [a,b]=[...activePointers.values()];pinchDistance=Math.hypot(a.x-b.x,a.y-b.y);suppressClick=true;}
  });
  canvas.addEventListener('pointermove',e=>{
    if(!activePointers.has(e.pointerId)){
      canvas.style.cursor=hitDisplay(e.clientX,e.clientY)?'pointer':'grab'; return;
    }
    activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(activePointers.size===2){const[a,b]=[...activePointers.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);if(d>0&&pinchDistance>0)zoom=THREE.MathUtils.clamp(zoom*pinchDistance/d,.7,1.5);pinchDistance=d;invalidate();return;}
    if(!drag)return;
    if(Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)>6)drag.moved=true;
    if(drag.key){
      if(drag.key==='thought') change('thought',(drag.y-e.clientY)*2.2);
    }else{
      yaw=THREE.MathUtils.clamp(yaw-(e.clientX-drag.x)*.003,-.65,.65);pitch=THREE.MathUtils.clamp(pitch-(e.clientY-drag.y)*.002,-.24,.3);
    }
    drag.x=e.clientX;drag.y=e.clientY;invalidate();
  });
  function endPointer(e){
    if(!activePointers.has(e.pointerId))return;
    activePointers.delete(e.pointerId);
    if(e.type==='pointerup'&&drag&&!suppressClick&&drag.key){
      const dx=e.clientX-drag.startX,dy=e.clientY-drag.startY;
      if(drag.moved){if(drag.key!=='thought'&&Math.abs(dx)>28&&Math.abs(dx)>Math.abs(dy))change(drag.key,dx<0?1:-1);}
      else if(drag.uv.y<.105&&drag.uv.x<.43){
        change(drag.key,drag.key==='thought'?(drag.uv.x<.23?-240:240):(drag.uv.x<.23?-1:1));
      }else openExhibit(drag.key);
    }
    drag=null;if(activePointers.size===0)suppressClick=false;
  }
  canvas.addEventListener('pointerup',endPointer);canvas.addEventListener('pointercancel',endPointer);
  let wheelAmount=0,wheelKey=null,wheelTime=0;
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();const hit=hitDisplay(e.clientX,e.clientY);
    const scale=e.deltaMode===1?16:e.deltaMode===2?host.clientHeight:1;
    if(hit){
      const key=hit.object.userData.exhibit;
      if(key==='thought') change(key,e.deltaY*scale);
      else{
        const now=performance.now();if(key!==wheelKey||now-wheelTime>250)wheelAmount=0;
        wheelKey=key;wheelTime=now;wheelAmount+=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*scale;
        if(Math.abs(wheelAmount)>70){change(key,Math.sign(wheelAmount));wheelAmount=0;}
      }
    }else {zoom=THREE.MathUtils.clamp(zoom+e.deltaY*scale*.0006,.7,1.5);invalidate();}
  },{passive:false});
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
  document.addEventListener('experience-mode',()=>{
    $('#collection-nav').hidden = reading || currentView !== 'gallery';
    $('#spatial-access').hidden = reading || currentView !== 'gallery';
    if(!reading){resize();invalidate();}
  });
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();$('#scene-status').textContent='展厅已暂停，可切换至阅读。';});
  canvas.addEventListener('webglcontextrestored',()=>{$('#scene-status').textContent='';invalidate();});
  selectView('terrace',true);resize();
  $('#scene-status').textContent='';
}
