(() => {
  const panels = [...document.querySelectorAll('.panel')];
  const progress = document.getElementById('progressBar');
  const menu = document.getElementById('menu');
  const toggle = document.getElementById('menuToggle');
  let active = 0, sceneReady = false, scene, camera, renderer, rig, core, shell, rings, particles, cubes;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  toggle.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    toggle.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  });
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    menu.classList.remove('open'); toggle.classList.remove('open'); toggle.setAttribute('aria-expanded','false');
  }));

  function setActive(index) {
    if (index === active && sceneReady) return;
    active = index;
    panels.forEach((p,i) => p.classList.toggle('active', i === index));
    if (sceneReady) updateSceneTarget(index);
  }
  function onScroll() {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = (max > 0 ? scrollY / max * 100 : 0) + '%';
    const center = innerHeight * .52;
    let nearest = 0, distance = Infinity;
    panels.forEach((p,i) => { const d = Math.abs(p.getBoundingClientRect().top + p.offsetHeight/2 - center); if(d < distance){distance=d;nearest=i;} });
    setActive(nearest);
  }
  addEventListener('scroll', onScroll, {passive:true}); addEventListener('resize', onScroll); onScroll();

  if (!window.THREE) { document.body.classList.add('no-webgl'); return; }
  const THREE = window.THREE;
  const canvas = document.getElementById('scene');
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(38, innerWidth/innerHeight, .1, 100);
  camera.position.set(0,0,9);
  renderer = new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.setSize(innerWidth,innerHeight);
  renderer.outputEncoding = THREE.sRGBEncoding;
  scene.add(new THREE.AmbientLight(0x9ab0a0,1.2));
  const key = new THREE.PointLight(0xc8ff4d,2.8,30); key.position.set(3,3,5); scene.add(key);
  const blue = new THREE.PointLight(0x3477a8,2,24); blue.position.set(-4,-2,3); scene.add(blue);
  rig = new THREE.Group(); scene.add(rig);
  core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.55,2),new THREE.MeshStandardMaterial({color:0x17221c,metalness:.82,roughness:.22,emissive:0x20351a,emissiveIntensity:.55,flatShading:true}));
  rig.add(core);
  shell = new THREE.Mesh(new THREE.IcosahedronGeometry(1.82,1),new THREE.MeshBasicMaterial({color:0xc8ff4d,wireframe:true,transparent:true,opacity:.22})); rig.add(shell);
  rings = new THREE.Group(); rig.add(rings);
  [2.25,2.55,2.85].forEach((r,i)=>{const m=new THREE.Mesh(new THREE.TorusGeometry(r,.006,8,180),new THREE.MeshBasicMaterial({color:i===1?0x9bcf42:0x9aa99a,transparent:true,opacity:.48}));m.rotation.set(.7+i*.5,.3+i*.65,.2);rings.add(m);});
  const pGeo=new THREE.BufferGeometry(), count=850, positions=new Float32Array(count*3);
  for(let i=0;i<count;i++){const radius=3.2+Math.random()*5, theta=Math.random()*Math.PI*2, phi=Math.acos(2*Math.random()-1);positions[i*3]=radius*Math.sin(phi)*Math.cos(theta);positions[i*3+1]=radius*Math.sin(phi)*Math.sin(theta);positions[i*3+2]=radius*Math.cos(phi);}
  pGeo.setAttribute('position',new THREE.BufferAttribute(positions,3));
  particles=new THREE.Points(pGeo,new THREE.PointsMaterial({color:0xb8d2a1,size:.018,transparent:true,opacity:.65}));scene.add(particles);
  cubes=new THREE.Group();scene.add(cubes);
  for(let i=0;i<12;i++){const mesh=new THREE.Mesh(new THREE.BoxGeometry(.12,.12,.12),new THREE.MeshBasicMaterial({color:0xc8ff4d,wireframe:true,transparent:true,opacity:.4}));const a=i/12*Math.PI*2;mesh.position.set(Math.cos(a)*(3.1+(i%3)*.3),Math.sin(a)*2.5,(i%4-2)*.5);cubes.add(mesh);}
  const targets=[
    {x:2.35,y:.05,z:0,s:1.05,cx:0,cy:0,cz:9},
    {x:2.7,y:-.1,z:-.4,s:.86,cx:.15,cy:0,cz:9.6},
    {x:2.4,y:.15,z:0,s:1.12,cx:0,cy:.1,cz:8.8},
    {x:2.8,y:0,z:-.3,s:.78,cx:0,cy:0,cz:10},
    {x:2.2,y:-.15,z:0,s:1.0,cx:0,cy:0,cz:9}
  ];
  let target=targets[0];
  function updateSceneTarget(i){target=targets[i];}
  sceneReady=true; updateSceneTarget(active);
  const clock=new THREE.Clock();
  function animate(){
    requestAnimationFrame(animate); const t=clock.getElapsedTime();
    if(!reduced){
      core.rotation.y += .0028; core.rotation.x += .0011; shell.rotation.y -= .0012;
      rings.rotation.y += .001; rings.rotation.x = Math.sin(t*.15)*.08;
      particles.rotation.y = t*.012; cubes.rotation.y=-t*.025;
      rig.position.x += (target.x-rig.position.x)*.035; rig.position.y += (target.y-rig.position.y)*.035;
      rig.scale.lerp(new THREE.Vector3(target.s,target.s,target.s),.035);
      camera.position.x += (target.cx-camera.position.x)*.035; camera.position.y += (target.cy-camera.position.y)*.035; camera.position.z += (target.cz-camera.position.z)*.035;
      camera.lookAt(0,0,0);
    }
    renderer.render(scene,camera);
  }
  animate();
  addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2));});
})();