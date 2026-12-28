/* Direction C — 3D PLUS badge extruded from ../assets/plus_badge.svg.
   Reads window.SCENE (set by c-page.js): x, y, s, flip, ring, hl, spin, intro. */
import * as THREE from 'three';
import {SVGLoader} from 'three/addons/loaders/SVGLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

const S = window.SCENE;
const canvas = document.getElementById('scene');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

let renderer;
try {
  renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true});
} catch(e){ document.documentElement.classList.add('no-gl'); }

if(renderer) init();

async function init(){
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  const camera = new THREE.PerspectiveCamera(32, 1, .1, 100);
  camera.position.set(0, 0, 10);

  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(3, 4, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xff2c79, 3); rim.position.set(-5, -2, -4); scene.add(rim);
  scene.add(new THREE.AmbientLight(0xffffff, .25));

  /* ---------- badge from the real SVG ---------- */
  const svg = await new SVGLoader().loadAsync('../assets/plus_badge.svg');
  const mats = {
    star: new THREE.MeshPhysicalMaterial({color: 0xff2c79, roughness: .28, metalness: .05, clearcoat: 1, clearcoatRoughness: .2}),
    crown: new THREE.MeshPhysicalMaterial({color: 0xeeeef2, roughness: .35, clearcoat: .6}),
    pill: new THREE.MeshPhysicalMaterial({color: 0x1d1d22, roughness: .4, metalness: .2, clearcoat: .8}),
    text: new THREE.MeshStandardMaterial({color: 0xffffff, roughness: .3})
  };
  // path order in plus_badge.svg: star, crown, pill, then P L U S
  const plan = [['star', 26, 0], ['crown', 22, 26], ['pill', 22, 26], ['text', 10, 48]];
  const badge = new THREE.Group();
  svg.paths.forEach((path, i) => {
    const [mk, depth, z] = plan[Math.min(i, 3)];
    SVGLoader.createShapes(path).forEach(shape => {
      const geo = new THREE.ExtrudeGeometry(shape, {depth, bevelEnabled: true, bevelThickness: mk === 'star' ? 6 : 3,
        bevelSize: mk === 'star' ? 4 : 2, bevelSegments: 5, curveSegments: 24});
      const mesh = new THREE.Mesh(geo, mats[mk]);
      mesh.position.z = z;
      badge.add(mesh);
    });
  });
  // SVG space: 256×256, y down → centre, flip y, scale to ~2.6 world units
  const box = new THREE.Box3().setFromObject(badge), c = box.getCenter(new THREE.Vector3());
  badge.children.forEach(m => m.position.sub(new THREE.Vector3(c.x, c.y, 0)));
  const holder = new THREE.Group();
  holder.add(badge);
  badge.scale.set(.0105, -.0105, .0105);
  badge.position.z = -.25;
  scene.add(holder);

  /* ---------- plan seals orbiting on a ring ---------- */
  const tl = new THREE.TextureLoader();
  const ring = new THREE.Group(); scene.add(ring);
  const seals = WBK.plans.map((p, i) => {
    const tex = tl.load(p.seal); tex.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({map: tex, transparent: true, depthWrite: false}));
    sp.userData.a = i / WBK.plans.length * Math.PI * 2;
    ring.add(sp);
    return sp;
  });
  const orbitLine = new THREE.Mesh(new THREE.TorusGeometry(1, .004, 8, 160),
    new THREE.MeshBasicMaterial({color: 0xffffff, transparent: true, opacity: .15}));
  ring.add(orbitLine);

  /* ---------- particle field ---------- */
  const N = 900, pos = new Float32Array(N * 3);
  for(let i = 0; i < N; i++){
    pos[i * 3] = (Math.random() - .5) * 26; pos[i * 3 + 1] = (Math.random() - .5) * 16; pos[i * 3 + 2] = (Math.random() - .5) * 14 - 3;
  }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(pg, new THREE.PointsMaterial({color: 0xff6fa5, size: .03, transparent: true, opacity: .55, depthWrite: false}));
  scene.add(dust);

  /* ---------- sizing: x/y in view fractions → world units at z = 0 ---------- */
  let vw = 1, vh = 1, narrow = false;
  function size(){
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    vh = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    vw = vh * camera.aspect;
    narrow = w < 760;
  }
  size(); addEventListener('resize', size);

  /* ---------- pointer tilt + drag to spin (hero) ---------- */
  const ptr = {x: 0, y: 0}; let drag = null, spinVel = 0;
  addEventListener('pointermove', e => {
    ptr.x = e.clientX / innerWidth - .5; ptr.y = e.clientY / innerHeight - .5;
    if(drag){ spinVel = (e.clientX - drag) * .008; drag = e.clientX; }
  }, {passive: true});
  const hero = document.querySelector('.hero');
  hero.addEventListener('pointerdown', e => { if(!e.target.closest('a,button')){ drag = e.clientX; hero.style.cursor = 'grabbing'; } });
  addEventListener('pointerup', () => { drag = null; hero.style.cursor = ''; });
  hero.style.cursor = 'grab';

  /* ---------- loop (paused while the tab is hidden) ---------- */
  const clock = new THREE.Clock();
  let rot = 0, spinDone = 0;
  function frame(){
    const t = clock.getElapsedTime();
    const k = narrow ? .6 : 1, intro = S.intro;
    // spin impulses (toggle, CTA) + drag inertia
    const want = S.spin - spinDone; spinDone += want * .06; rot += want * .06 * .55;
    if(!drag) spinVel *= .95;
    rot += spinVel + (reduce ? 0 : .0025);
    holder.position.set(S.x * vw * (narrow ? .25 : 1), S.y * vh + (1 - intro) * -1.5 + Math.sin(t * .9) * .06, 0);
    const sc = S.s * k * (.6 + .4 * intro);
    holder.scale.setScalar(sc);
    holder.rotation.set(ptr.y * .35 + Math.sin(t * .5) * .05, rot + S.flip + ptr.x * .55 + (1 - intro) * -2.2, Math.sin(t * .4) * .04);
    // ring of seals
    const r = 2.1 * k;
    ring.position.copy(holder.position);
    ring.rotation.x = 1.15; ring.rotation.z = t * .15;
    orbitLine.scale.setScalar(r * S.ring + .001);
    orbitLine.material.opacity = .18 * S.ring;
    seals.forEach((sp, i) => {
      const a = sp.userData.a + t * .25;
      sp.position.set(Math.cos(a) * r * S.ring, Math.sin(a) * r * S.ring, 0);
      const hl = S.hl === i ? 1.45 : 1;
      sp.userData.s = (sp.userData.s || 0) + ((.62 * k * S.ring * hl) - (sp.userData.s || 0)) * .12;
      sp.scale.setScalar(sp.userData.s);
      sp.material.opacity = Math.min(1, S.ring * 1.4);
    });
    dust.rotation.y = t * .02 + ptr.x * .08; dust.rotation.x = ptr.y * .05;
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }
  let raf = requestAnimationFrame(frame);
  document.addEventListener('visibilitychange', () => {
    if(document.hidden){ cancelAnimationFrame(raf); raf = 0; }
    else if(!raf){ raf = requestAnimationFrame(frame); }
  });
  window.__sceneReady = true;
}
