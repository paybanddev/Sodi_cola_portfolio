/* The Sodi 1 litre bottle in real 3D (three.js).
   Shape: measured from the product photo (values below are photo pixels, 810 tall).
   Label: the full wrap from the corporate identity, one texture per flavour.
   main.js drives it through the object returned by createBottle(). */
import * as THREE from 'three';

const Y = (py) => (405 - py) / 100;
const N = 16, TAU = Math.PI * 2;
const FLAVOURS = {
  cola: { soda: 0xa8480f, grade: 0, liquid: 0x2b0b04, foot: 0xa8370c, cap: 0x0030ff, u: 0.371, clear: 0, shards: [0x005eff, 0x000091, 0x001cc1, 0x1a55ff] },
  zero: { soda: 0x8a3a0e, grade: 0.35, liquid: 0x200805, foot: 0x8a2c0c, cap: 0x101116, u: 0.363, clear: 0, shards: [0x222c3b, 0x0000d4, 0x000062, 0x3a475c] },
  orange: { soda: 0xffa01e, grade: 1, liquid: 0xff7a00, foot: 0xffa21a, cap: 0xff6a00, u: 0.363, clear: 0, shards: [0xffb700, 0xff4b00, 0xed6300, 0xffd05a] },
  lemon: { soda: 0xf2ffe9, grade: 2, liquid: 0xf2fff2, foot: 0xffffff, cap: 0x00b414, u: 0.363, clear: 1, shards: [0xb2ff00, 0x00e800, 0x008e00, 0xd8ff6a] }
};

/* Facet rings: [py, radius on ridges, radius in valleys, phase]. Alternating radii give
   the bottle its triangular cuts once the surface is flat shaded. */
const TOP = [[84, .40, .40, 0], [122, .73, .70, 0], [160, .845, .825, 0], [196, 1.0, .97, 0], [222, 1.115, 1.045, 0], [248, 1.225, 1.2, 0]];
const LOW = [[500, 1.225, 1.225, 0], [548, 1.03, 1.10, 0], [596, .87, .93, 0], [604, .87, .93, 0], [652, 1.10, 1.0, 0], [690, 1.2, 1.17, 0], [724, 1.215, 1.215, 0]];

function lerpRings(R, py) {
  for (let i = 1; i < R.length; i++) if (py <= R[i][0]) { const a = R[i - 1], b = R[i], t = (py - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  return [R[R.length - 1][1], R[R.length - 1][2]];
}
function facets(R, off, from) {
  const p = [];
  let rings = R.map((r) => [r[0], r[1] - off, r[2] - off]);
  if (from) { const c = lerpRings(R, from); rings = [[from, c[0] - off, c[1] - off]].concat(rings.filter((r) => r[0] > from)); }
  const v = (r, i) => { const a = (i / N) * TAU, q = i % 2 ? r[2] : r[1]; return [Math.sin(a) * q, Y(r[0]), Math.cos(a) * q]; };
  for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < N; i++) {
    const a = v(rings[k], i), b = v(rings[k], i + 1), c = v(rings[k + 1], i), d = v(rings[k + 1], i + 1);
    if ((i + k) % 2) p.push(...a, ...c, ...d, ...a, ...d, ...b); else p.push(...a, ...c, ...b, ...b, ...c, ...d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals();
  return g;
}
const lathe = (pts, off, seg = 72) => new THREE.LatheGeometry(pts.map(([py, r]) => new THREE.Vector2(Math.max(0, r - off), Y(py))).reverse(), seg);
/* Five-footed base */
function base(off) {
  const g = new THREE.SphereGeometry(1, 80, 26, 0, TAU, Math.PI / 2, Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = Math.max(0, -p.getY(i)), z = p.getZ(i), r = Math.hypot(x, z), a = Math.atan2(x, z);
    const foot = Math.pow(Math.max(0, 0.5 + 0.5 * Math.cos(a * 5)), 0.8), R = 1.215 - off;
    const rr = Math.pow(r, 0.55) * R * (1 - 0.1 * (1 - foot) * y);
    const drop = Math.pow(y, 1.35) * (0.8 * foot * Math.min(1, r * 1.9) + 0.5 * (1 - foot * Math.min(1, r * 1.9)));
    p.setXYZ(i, Math.sin(a) * rr, Y(724) - drop, Math.cos(a) * rr);
  }
  g.computeVertexNormals(); return g;
}

function studio(renderer) {
  const s = new THREE.Scene(); s.background = new THREE.Color(0x1c2440);
  const panel = (w, h, x, y, z, i, c = 0xffffff) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  panel(3, 14, -9, 1, 4, 7); panel(2, 14, 9, 0, 3, 5); panel(7, 3, 0, 9, 5, 6); panel(1.2, 12, 5, 0, -9, 6, 0x9fc4ff); panel(1.2, 12, -5, 0, -9, 6, 0x9fc4ff); panel(10, 3, 0, -9, 2, 1.6);
  const pm = new THREE.PMREMGenerator(renderer), t = pm.fromScene(s, 0.015).texture; pm.dispose(); return t;
}

export function createBottle(canvas, opts) {
  const gsap = window.gsap, renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 80), root = new THREE.Group();
  const env = scene.environment = studio(renderer); scene.add(root);
  scene.add(new THREE.AmbientLight(0xffffff, 0.55));
  const key = new THREE.DirectionalLight(0xffffff, 1.7); key.position.set(-5, 6, 9); scene.add(key);

  /* ---- Materials ---- */
  // Reflections only: colour is added, canvas alpha is left alone, so clear plastic stays clear.
  const gloss = new THREE.MeshPhysicalMaterial({ color: 0x000000, roughness: 0.16, envMapIntensity: 1.15, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, depthWrite: false, flatShading: true });
  const glossS = gloss.clone(); glossS.flatShading = false;
  const mist = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.1, depthWrite: false });
  const liq = new THREE.MeshPhysicalMaterial({ color: 0x2b0b04, roughness: 0.34, envMapIntensity: 0.3, flatShading: true, transparent: true });
  const liqS = liq.clone(); liqS.flatShading = false;
  const foot = liqS.clone(); foot.vertexColors = true; foot.color.set(0xffffff);
  const capM = new THREE.MeshPhysicalMaterial({ color: 0x0626e6, roughness: 0.45, envMapIntensity: 0.32, clearcoat: 0.2 });
  const labelM = new THREE.MeshPhysicalMaterial({ roughness: 0.4, envMapIntensity: 0.14, color: 0x3c3c3c, emissive: 0xffffff, emissiveIntensity: 0.88, clearcoat: 0.16, clearcoatRoughness: 0.25 });
  const add = (g, m, o = 0, parent = root) => { const x = new THREE.Mesh(g, m); x.renderOrder = o; parent.add(x); return x; };

  /* ---- Liquid ---- */
  const FILL = 160, D = 0.03, cut = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
  renderer.localClippingEnabled = true; liq.clippingPlanes = [cut]; liqS.clippingPlanes = [cut];
  add(facets(TOP, D), liq, 1); add(lathe([[8, .33], [54, .345], [62, .385], [86, .40]], 0.02), liqS, 1); add(lathe([[246, 1.225], [292, 1.225]], D), liqS, 1); add(lathe([[288, 1.2], [482, 1.2]], D), liqS, 1);
  add(lathe([[478, 1.235], [500, 1.225]], D), liqS, 1); add(facets(LOW, D), liq, 1); const baseG = base(D); baseG.setAttribute('color', new THREE.BufferAttribute(new Float32Array(baseG.attributes.position.count * 3), 3)); add(baseG, foot, 1);
  // The surface: a disc and its fine foam line. It rides on the level and stays level when the bottle leans.
  const surf = new THREE.Group(); root.add(surf);
  const topM = liqS.clone(); topM.clippingPlanes = null; topM.side = THREE.DoubleSide;
  add(new THREE.CircleGeometry(0.81, 40), topM, 1, surf).rotation.x = -Math.PI / 2;
  // Foam bead where the cola meets the air
  const bead = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: 0xfff4e6, roughness: 0.35, transparent: true, opacity: 0.8 }), 150);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), SC = new THREE.Vector3(), UP = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i < 150; i++) { const a = Math.random() * TAU, r = 0.8 - Math.pow(Math.random(), 3) * 0.3, s = 0.006 + Math.random() * 0.009; bead.setMatrixAt(i, M.compose(V.set(Math.sin(a) * r, Math.random() * 0.03, Math.cos(a) * r), Q.identity(), SC.setScalar(s))); }
  bead.renderOrder = 2; surf.add(bead);

  /* ---- Plastic ---- */
  [[facets(TOP, 0), gloss], [facets(LOW, 0), gloss], [base(0), glossS], [lathe([[244, 1.225], [256, 1.235], [288, 1.235], [291, 1.2]], 0), glossS], [lathe([[478, 1.2], [480, 1.24], [500, 1.225]], 0), glossS]].forEach(([g, m]) => add(g, m, 4));
  add(facets(TOP.slice(0, 3), 0.004), mist, 3);
  const neck = lathe([[3, .335], [6, .35], [54, .35], [55, .47], [59, .47], [61, .40], [84, .40]], 0);
  add(neck, mist, 3); add(neck, glossS, 4);
  class Helix extends THREE.Curve { getPoint(t, o = new THREE.Vector3()) { const a = t * TAU * 2.4; return o.set(Math.sin(a) * 0.365, Y(14) - t * 0.27, Math.cos(a) * 0.365); } }
  const th = new THREE.TubeGeometry(new Helix(), 130, 0.018, 6); add(th, new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.4, roughness: 0.2 }), 4);
  // Condensation, thicker on the shoulder
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), Object.assign(glossS.clone(), { roughness: 0.05, envMapIntensity: 2.4 }), 520);
  for (let i = 0; i < 520; i++) {
    const up = i < 330, py = up ? 130 + Math.random() * 118 : 505 + Math.random() * 210, a = Math.random() * TAU, R = up ? TOP : LOW, c = lerpRings(R, py);
    const f = (a / TAU) * N, k = Math.abs(((f % 2) + 2) % 2 - 1), seg = Math.cos(Math.PI / N) + (1 - Math.cos(Math.PI / N)) * Math.pow(Math.abs(2 * (f % 1) - 1), 2);
    const r = (c[1] + (c[0] - c[1]) * k) * seg, n = lerpRings(R, py + 6)[0] - c[0], s = 0.007 + Math.pow(Math.random(), 3.4) * 0.032;
    const nv = new THREE.Vector3(Math.sin(a), n * 14, Math.cos(a)).normalize();
    drops.setMatrixAt(i, M.compose(V.set(Math.sin(a) * r, Y(py), Math.cos(a) * r), Q.setFromUnitVectors(UP, nv), SC.set(s, s * 1.2, s * 0.55)));
  }
  drops.renderOrder = 5; root.add(drops);

  /* ---- Label ---- */
  const labG = new THREE.CylinderGeometry(1.222, 1.222, 1.89, 120, 1, true), label = add(labG, labelM, 2); label.position.y = Y(384.5);
  const texs = {}, loader = new THREE.TextureLoader();
  function tex(f) {
    return texs[f] || (texs[f] = new Promise((ok, no) => loader.load('img/label-' + f + '.webp', (t) => {
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); t.wrapS = THREE.RepeatWrapping; ok(t);
    }, undefined, no)));
  }

  /* ---- Cap, with its grip ridges ---- */
  const cap = new THREE.Group(); root.add(cap);
  { const prof = [[0, 0], [0, .42], [2, .448], [5, .46], [40, .46], [41, .452], [46, .462], [47, .455]], T = 176, p = [];
    const at = (r, i) => { const g = r[0] > 4 && r[0] < 41 && i % 4 < 2 ? -0.016 : 0, a = (i / T) * TAU; return [Math.sin(a) * (r[1] + g), Y(r[0]), Math.cos(a) * (r[1] + g)]; };
    for (let k = 0; k < prof.length - 1; k++) for (let i = 0; i < T; i++) { const a = at(prof[k], i), b = at(prof[k], i + 1), c = at(prof[k + 1], i), d = at(prof[k + 1], i + 1); p.push(...a, ...c, ...b, ...b, ...c, ...d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); add(g, capM, 6, cap);
    add(new THREE.CircleGeometry(0.44, 40), new THREE.MeshStandardMaterial({ color: 0xdfe6f5, side: THREE.BackSide }), 6, cap).rotation.set(-Math.PI / 2, 0, 0); cap.children[1].position.y = Y(6);
    add(lathe([[48, .455], [53, .462], [54, .45]], 0), capM, 6); }
  const capS = { rot: 0, x: 0, y: 0, z: 0, tx: 0, on: 1 };

  /* ---- Shards floating in the air ---- */
  const dart = new THREE.BufferGeometry();
  dart.setAttribute('position', new THREE.Float32BufferAttribute([0, 1, 0, -.42, -.55, 0, .08, -.7, .3, 0, 1, 0, .08, -.7, .3, .36, -.38, 0, 0, 1, 0, .36, -.38, 0, -.42, -.55, 0, -.42, -.55, 0, .36, -.38, 0, .08, -.7, .3], 3)); dart.computeVertexNormals();
  const SH = 34, shards = new THREE.InstancedMesh(dart, new THREE.MeshStandardMaterial({ roughness: 0.5, flatShading: true, side: THREE.DoubleSide, envMapIntensity: 0.5 }), SH); scene.add(shards);
  const sh = Array.from({ length: SH }, (_, i) => { const a = (i / SH) * TAU + Math.random() * 0.3, r = 3.2 + Math.random() * 6.5; return { x: Math.cos(a) * r * 1.25, y: Math.sin(a) * r * 0.75, z: -4.5 + Math.random() * 4.5, s: 0.3 + Math.random() * 0.75, rx: Math.random() * 6, ry: Math.random() * 6, v: 0.15 + Math.random() * 0.5, a }; });
  const blast = { v: 0 }, col = new THREE.Color();

  /* ---- Ice cube mascots, always facing the viewer ---- */
  const ice = [['ice-real.webp', -2.35, -2.6, 1.6, 1.75], ['ice-1.svg', 2.3, 1.1, -0.6, 1.0], ['ice-2.svg', -2.5, 1.9, -1.4, 0.85]].map(([src, x, y, z, s], i) => {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, opacity: 0 })); m.renderOrder = z > 0 ? 9 : 0; scene.add(m);
    const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 512; const k = 512 / Math.max(im.width, im.height); c.getContext('2d').drawImage(im, (512 - im.width * k) / 2, (512 - im.height * k) / 2, im.width * k, im.height * k); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; m.material.map = t; m.material.opacity = 1; m.material.needsUpdate = true; }; im.src = 'img/' + src;
    return { m, x, y, z, s, i, hop: 0 };
  });

  /* ---- Shards thrown off when the flavour changes ---- */
  const PN = 300, ICE = [0xffffff, 0xdcf0f7, 0x9bcee5], fizz = new THREE.InstancedMesh(dart, new THREE.MeshStandardMaterial({ roughness: 0.5, flatShading: true, side: THREE.DoubleSide, envMapIntensity: 0.5 }), PN), P = [];
  fizz.frustumCulled = false; fizz.renderOrder = 8; scene.add(fizz);
  for (let i = 0; i < PN; i++) { P.push({ l: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 0, g: 0 }); fizz.setMatrixAt(i, M.makeScale(0, 0, 0)); fizz.setColorAt(i, col.set(0xffffff)); }
  let pi = 0, seep = 0;
  const tint = () => (Math.random() < 0.35 ? ICE[(Math.random() * 3) | 0] : cfg.shards[(Math.random() * 4) | 0]), E = new THREE.Euler();

  /* ---- Soda: the real cola splash from the corporate identity, set in motion ----
     Each sheet is that photograph on a fine grid. Every point of it is treated as a drop
     thrown from the neck: the shader works out the speed it needs to reach its place in
     the photo, then lets gravity carry it on, so strands stretch, arc over and fall. */
  const splashT = loader.load('img/splash.webp'); splashT.colorSpace = THREE.SRGBColorSpace;
  const sheetG = new THREE.PlaneGeometry(1, 1, 40, 30), SHEETS = canvas.clientWidth < 700 ? 16 : 26;
  const VS = `uniform float t,t0,flip,rot,size,life; uniform vec2 off; varying vec2 vUv; varying float vH;
    void main(){ vUv=uv; vec2 q=vec2((uv.x-.6)*3.4*flip, uv.y*2.47);
      q.x*=mix(.34,1.,smoothstep(0.,1.1,q.y));                       // squeeze the foot into the neck
      float c=cos(rot), s=sin(rot); q=vec2(q.x*c-q.y*s, q.x*s+q.y*c)*size; vH=q.y;
      q.y=max(q.y,-.05);
      float g=13., k=t/t0; vec2 p=vec2(q.x*k, (q.y+.5*g*t0*t0)*k-.5*g*t*t);
      p+=off*exp(-max(p.y,0.)*1.5);                               // fresh soda is still joined to the moving neck
      gl_Position=projectionMatrix*viewMatrix*vec4(modelMatrix[3].xyz+vec3(p,0.),1.); }`;
  const FS = `uniform sampler2D map; uniform float t,life,grade,seed; varying vec2 vUv; varying float vH;
    float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1))+seed)*43758.5); }
    float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    void main(){ vec4 c=texture2D(map,vUv); float l=dot(c.rgb,vec3(.3,.59,.11)), old=t/life;
      float worn=smoothstep(old*1.25-.25,old*1.25+.05,n(vUv*vec2(26.,19.))*.8+.2);   // strands break into drops as they age
      float a=c.a*mix(1.,worn,smoothstep(.35,.8,old))*smoothstep(0.,.05,t)*(1.-smoothstep(.82,1.,old))*smoothstep(-.04,.06,vH);
      vec3 cola=pow(c.rgb,vec3(1.28,1.34,1.4))*1.22, org=mix(vec3(.62,.13,.0),vec3(1.,.78,.26),smoothstep(.04,.5,l)), lem=mix(vec3(.5,.72,.42),vec3(1.),smoothstep(.03,.42,l));
      vec3 o=grade<.9?cola*(1.-grade*.4):grade<1.5?org:lem; if(grade>1.5)a*=.8;
      if(a<.01)discard; gl_FragColor=vec4(o,a); 
      #include <colorspace_fragment>
    }`;
  const sheets = Array.from({ length: SHEETS }, (_, i) => {
    const m = new THREE.Mesh(sheetG, new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { map: { value: splashT }, t: { value: 0 }, t0: { value: .34 }, off: { value: new THREE.Vector2() }, life: { value: 1 }, flip: { value: 1 }, rot: { value: 0 }, size: { value: 1 }, grade: { value: 0 }, seed: { value: i * 7.3 } } }));
    m.visible = false; m.frustumCulled = false; m.renderOrder = 7; scene.add(m); return m;
  });
  const sodaM = new THREE.MeshPhysicalMaterial({ roughness: 0.05, envMapIntensity: 1.1, clearcoat: 1, clearcoatRoughness: 0.03, transparent: true, opacity: 0.9 });
  const DN = 110, spritz = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), sodaM, DN), dew = [], q3 = new THREE.Vector3(), dirUp = new THREE.Vector3();
  spritz.frustumCulled = false; spritz.renderOrder = 7; scene.add(spritz);
  for (let i = 0; i < DN; i++) { dew.push({ l: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 0 }); spritz.setMatrixAt(i, M.makeScale(0, 0, 0)); }
  let di = 0, si = 0, debt = 0, wet = 0, jetT = 0, clockJ = 0;
  const JET = 2.4;
  let press = 0;            // 0–1: how hard the soda is pushing right now. Bottle, soda and level all read it.
  function gush(size) {
    const m = mouth(), s = sheets[si = (si + 1) % SHEETS], u = s.material.uniforms, flip = si % 2 ? 1 : -1;
    s.position.set(m.x, m.y - 0.06, m.z + (Math.random() - .45) * .7); s.visible = true;
    // The photo leans 33 degrees; swing it upright, then fan it out a little to each side
    u.t.value = 0; u.flip.value = flip; u.off.value.set(0, 0); u.rot.value = -flip * 0.58 + root.rotation.z - spring.vz * 0.05 + (Math.random() - .5) * 1.25; u.size.value = size * (0.85 + Math.random() * .35);
    u.t0.value = 0.26 + 0.1 * size; u.life.value = 0.86 + 0.42 * size; u.grade.value = cfg.grade; u.seed.value = Math.random() * 90;
  }
  function spray(pow, spread) {
    const m = mouth(), d = dew[di = (di + 1) % DN], a = Math.random() * TAU, w = Math.random() * spread;
    d.x = m.x; d.y = m.y; d.z = m.z; d.vx = Math.cos(a) * w; d.vz = Math.sin(a) * w; d.vy = pow; d.s = 0.014 + Math.pow(Math.random(), 2) * 0.034; d.l = 2.2;
  }
  function radiusAt(py) { return py < 60 ? 0.42 : py < 84 ? 0.41 : py < 248 ? lerpRings(TOP, py)[0] : py < 500 ? 1.235 : py < 724 ? lerpRings(LOW, py)[0] : 1.1; }
  function runSoda(dt) {
    if (jetT > 0) {
      // One smooth curve: a fast rise, then a long fall, with a natural flutter on top
      jetT -= dt; clockJ += dt; const e = 1 - Math.max(0, jetT / JET);
      press = Math.min(1, e / .06) * Math.pow(1 - e, .85) * (1 + .1 * Math.sin(clockJ * 21) + .07 * Math.sin(clockJ * 34));
      debt += dt * (11 + 15 * press); wet += dt * (26 + 60 * press);
      while (debt > 1) { debt--; gush(.17 + press * .66); }
      while (wet > 1) { wet--; if (Math.random() < .5) spray(.5 + Math.random() * 1.5, 1.2); else spray(2.4 + press * 8 * Math.random(), 1 + 2.6 * press); }
    } else press *= Math.pow(.001, dt);
    const mo = mouth();
    sheets.forEach((s) => { if (!s.visible) return; const u = s.material.uniforms; u.t.value += dt; u.off.value.set(mo.x - s.position.x, mo.y - .06 - s.position.y); if (u.t.value > u.life.value) s.visible = false; });
    for (let i = 0; i < DN; i++) {
      const d = dew[i]; if (d.l <= 0) continue; d.l -= dt; d.vy -= 13 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt;
      // Touching the bottle? Cling to it and run down.
      q3.set(d.x, d.y, d.z); root.worldToLocal(q3); const py = 405 - q3.y * 100, rad = Math.hypot(q3.x, q3.z);
      if (d.vy < 0 && py > 4 && py < 760) {
        const R = radiusAt(py) + 0.015;
        if (rad < R) { const f = R / Math.max(rad, .05); q3.x *= f; q3.z *= f; root.localToWorld(q3); d.x = q3.x; d.y = q3.y; d.z = q3.z; const g = Math.pow(.01, dt); d.vx *= g; d.vz *= g; d.vy = Math.max(d.vy, -2.6); }
      }
      const s = d.l <= 0 ? 0 : d.s * Math.min(1, d.l * 3), sp = Math.hypot(d.vx, d.vy, d.vz); dirUp.set(d.vx, d.vy, d.vz).normalize();
      spritz.setMatrixAt(i, M.compose(V.set(d.x, d.y, d.z), Q.setFromUnitVectors(UP, dirUp), SC.set(s, s, s * (1.1 + sp * 0.3))));
    }
    spritz.instanceMatrix.needsUpdate = true;
  }
  const mv = new THREE.Vector3(), mouth = () => root.localToWorld(mv.set(0, 4.02, 0));

  /* ---- Pour ---- */
  const RS = 12, LS = 46, sg = new THREE.CylinderGeometry(1, 1, 1, RS, LS, true), stream = new THREE.Mesh(sg, liqS.clone()); stream.material.clippingPlanes = null; stream.material.roughness = .08; stream.material.envMapIntensity = .8;
  // Light passes through the thin edges of a stream of soda: dark core, glowing rim
  const rim = { value: new THREE.Color() };
  stream.material.onBeforeCompile = (sh) => { sh.uniforms.rim = rim; sh.fragmentShader = 'uniform vec3 rim;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += rim * pow(1. - abs(dot(normal, normalize(vViewPosition))), 1.5);'); }; stream.frustumCulled = false; stream.visible = false; stream.renderOrder = 7; scene.add(stream);
  const past = [];                       // recent neck positions, newest first
  function neckAt(ago) { let a = 0; while (a < past.length - 2 && past[0].t - past[a + 1].t < ago) a++; const p = past[a], q = past[a + 1] || p, k = Math.min(1, Math.max(0, (past[0].t - ago - p.t) / ((q.t - p.t) || 1))); return [p.x + (q.x - p.x) * k, p.y + (q.y - p.y) * k, p.dx + (q.dx - p.dx) * k]; }
  function flow(t, amt) {
    const on = amt > 0.01; stream.visible = on; if (!on) { past.length = 0; return; }
    const m = mouth(), d = V.set(0, 1, 0).applyQuaternion(root.quaternion), p = sg.attributes.position, z = m.z;
    past.unshift({ t, x: m.x, y: m.y, dx: d.x }); if (past.length > 130) past.pop();
    const T = Math.min(1, amt * 1.25) * 1.45;            // seconds of falling soda on screen
    for (let k = 0; k <= LS; k++) {
      const a = (k / LS) * T, n = neckAt(a), beat = Math.sin((t - a) * 7) + .5 * Math.sin((t - a) * 11.3), fall = .35 * a + 6.6 * a * a;
      const x = n[0] + n[2] * (-.1 + 1.35 * a), y = n[1] - fall, r = (.27 / Math.sqrt(1 + a * 3.2)) * Math.min(1, amt * 1.6) * (1 + .15 * beat + .07 * Math.sin(k * 1.7 - t * 19)) * (k === LS ? 0 : 1);
      for (let j = 0; j <= RS; j++) { const u = (j / RS) * TAU, w = 1 + .16 * Math.sin(u * 2 + a * 14); p.setXYZ(k * (RS + 1) + j, x + Math.cos(u) * r * w, y, z + Math.sin(u) * r); }
    }
    p.needsUpdate = true; sg.computeVertexNormals();
    if (Math.random() < amt * .5) { spray(-.4, .9); dew[di].vx += d.x * 1.3; }
  }

  /* Where the stream is on screen at a given height (canvas pixels), so the pool can splash in the right place */
  const pj = new THREE.Vector3();
  function streamAt(py) {
    if (!stream.visible) return null; const a = sg.attributes.position; let last = null;
    for (let k = 0; k < LS; k += 1) {
      const i = k * (RS + 1), j = i + RS / 2; pj.set((a.getX(i) + a.getX(j)) / 2, a.getY(i), a.getZ(i)).project(cam);
      const x = (pj.x + 1) / 2 * W, y = (1 - pj.y) / 2 * H; if (y >= py) return last ? last[0] + (x - last[0]) * (py - last[1]) / Math.max(1, y - last[1]) : x; last = [x, y];
    } return null;
  }

  /* ---- State ---- */
  let scale = 1, cfg = FLAVOURS.cola, W = 1, H = 1, isOpen = false, tl = null;
  const pose = { ty: 0, d: 17.5, ry: 0, rz: 0, rx: 0, sx: 0, sy: 0, pour: 0, crowd: 1, idle: 1 };
  /* The bottle hangs on a spring. The jet kicks it down and side to side; it settles by itself. */
  const spring = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, slosh: 0, vs: 0 }, level = { v: FILL };
  function physics(dt, t) {
    const n = Math.sin(t * 13) * .6 + Math.sin(t * 8.3 + 1) * .7 + (Math.random() - .5) * .8, build = extra.build, P = press;
    // The cap still on: pressure makes it tremble harder and harder. Cap off: thrust plus sway.
    const ax = n * (P * 9 + build * 16), az = Math.sin(t * 7.1) * P * 5.5 + n * (P * 3 + build * 7), ay = -P * 11;
    spring.vx += (-70 * spring.x - 7 * spring.vx + ax) * dt; spring.x += spring.vx * dt;
    spring.vy += (-60 * spring.y - 6.5 * spring.vy + ay) * dt; spring.y += spring.vy * dt;
    const before = spring.vz; spring.vz += (-55 * spring.z - 5.5 * spring.vz + az) * dt; spring.z += spring.vz * dt;
    spring.vs += (-120 * spring.slosh - 5 * spring.vs - (spring.vz - before) / Math.max(dt, .001) * .55) * dt; spring.slosh = Math.max(-.16, Math.min(.16, spring.slosh + spring.vs * dt));
  }
  const nrm = new THREE.Vector3(), pt = new THREE.Vector3(), iq = new THREE.Quaternion();
  function liquidLevel(dt, pour) {
    // Rushes up the neck with the pressure, then sinks as the soda leaves
    if (jetT > 0) { const goal = 6 + (1 - Math.min(1, press * 1.5)) * 212; level.v += (goal - level.v) * Math.min(1, dt * 5); }
    const v = level.v + (2 - level.v) * Math.min(1, pour * 4), show = pour < .02;
    // Surface normal: straight up in the world plus a little slosh; follows the bottle once it is poured
    nrm.set(0, 1, 0).applyQuaternion(root.quaternion); if (show) { nrm.lerp(pt.set(Math.sin(spring.slosh), Math.cos(spring.slosh), 0), .75).normalize(); }
    root.localToWorld(pt.set(0, Y(v), 0)); cut.normal.copy(nrm).negate(); cut.constant = nrm.dot(pt);
    const R = v < 84 ? .345 : lerpRings(TOP, v)[1] - D; surf.visible = show; surf.position.y = Y(v); surf.scale.set(R / .81, 1, R / .81);
    iq.copy(root.quaternion).invert(); nrm.applyQuaternion(iq); surf.quaternion.setFromUnitVectors(pt.set(0, 1, 0), nrm);
  }
  const extra = { spin: 0, hop: 0, build: 0, sq: 1 }, drag = { r: 0, v: 0 }, look = { x: 0, y: 0, tx: 0, ty: 0 };

  function paint(f) {
    cfg = FLAVOURS[f];
    [liq, liqS, topM, stream.material].forEach((m) => { m.color.set(cfg.liquid); m.opacity = cfg.clear ? 0.26 : 1; m.depthWrite = !cfg.clear; m.emissive.set(f === 'orange' ? 0x6a2600 : 0x000000); });
    const bc = baseG.attributes.color, bp = baseG.attributes.position, lo = new THREE.Color(cfg.liquid), hi = new THREE.Color(cfg.foot);
    for (let i = 0; i < bc.count; i++) { const k = Math.min(1, Math.max(0, (Y(738) - bp.getY(i)) / 0.75)); col.copy(lo).lerp(hi, k * k * 0.85); bc.setXYZ(i, col.r, col.g, col.b); } bc.needsUpdate = true;
    foot.opacity = liq.opacity; foot.depthWrite = !cfg.clear; foot.emissive.set(f === 'lemon' ? 0 : f === 'orange' ? 0x5a2400 : 0x120300);
    rim.value.set(cfg.soda).multiplyScalar(cfg.clear ? .5 : 1.25); sodaM.color.set(cfg.soda); sodaM.opacity = cfg.clear ? 0.5 : 0.9;
    capM.color.set(cfg.cap); capM.emissive.set(cfg.cap).multiplyScalar(0.35);
    for (let i = 0; i < SH; i++) shards.setColorAt(i, col.set(cfg.shards[i % 4])); shards.instanceColor.needsUpdate = true;
  }
  function wrap(f, t) { labelM.map = t; labelM.emissiveMap = t; labelM.needsUpdate = true; label.rotation.y = -cfg.u * TAU; }

  const api = {
    pose, drag, look, streamAt, get isOpen() { return isOpen; }, get busy() { return !!tl && tl.isActive(); },
    setFlavour(f) {                       // whirl round; the label changes at full speed
      return tex(f).then((t) => {
        gsap.timeline().to(extra, { spin: '+=' + TAU * 1.5, duration: 0.42, ease: 'power2.in' })
          .add(() => { paint(f); wrap(f, t); blast.v = 1.4; for (let i = 0; i < 50; i++) burstAt(); })
          .to(extra, { spin: '+=' + TAU * 1.5, duration: 0.9, ease: 'power3.out' })
          .fromTo(extra, { sq: 0.9 }, { sq: 1, duration: 0.9, ease: 'elastic.out(1,0.35)' }, 0.42);
      });
    },
    open(onPop) {
      if (isOpen || api.busy) return false;
      isOpen = true; capS.on = 1;
      tl = gsap.timeline()
        .to(extra, { build: 1, duration: 1, ease: 'power1.in' }, 0).to(level, { v: 40, duration: 0.6, ease: 'power2.in' }, 0.4)
        .to(capS, { rot: -TAU * 1.6, y: 0.33, duration: 0.75, ease: 'power2.in' }, 0.25)
        .add(() => { seep = 0.55; }, 0.45)
        .add(() => { jetT = JET; clockJ = 0; debt = 2.5; extra.build = 0; spring.vy -= 2.6; spring.vz += 0.9 * (Math.random() < .5 ? 1 : -1); blast.v = 2.4; ice.forEach((c) => gsap.fromTo(c, { hop: 0 }, { hop: 1, duration: 0.45, ease: 'power2.out', yoyo: true, repeat: 1 })); if (onPop) onPop(); }, 1.0)
        .to(capS, { y: 7.5, duration: 0.95, ease: 'power2.out' }, 1.0).to(capS, { x: 2.6 * opts.dir, z: 1.5, rot: '-=16', tx: 9, duration: 0.95, ease: 'none' }, 1.0)
        .fromTo(extra, { sq: 0.93 }, { sq: 1, duration: 1.1, ease: 'elastic.out(1,0.3)' }, 1.0)
        .set(capS, { on: 0 }, 1.95);
      return true;
    },
    close() {
      if (!isOpen || api.busy) return false;
      isOpen = false; jetT = 0; gsap.to(level, { v: FILL, duration: 1.1, ease: 'power2.inOut' });
      tl = gsap.timeline().set(capS, { on: 1, x: 0, z: 0, tx: 0, y: 4.5, rot: TAU * 1.6 }).to(capS, { y: 0.33, duration: 0.5, ease: 'power2.in' }).to(capS, { y: 0, rot: 0, duration: 0.6, ease: 'power2.out' });
      return true;
    },
    lighter() { if (renderer.getPixelRatio() * 0.8 > 0.85) { scale *= 0.8; api.resize(); } },
    resize() {
      W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !H) return;
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, W < 700 ? 1.6 : 1.75) * scale); renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
    },
    frame(t, dt) {
      const p = pose;
      look.x += (look.tx - look.x) * Math.min(1, dt * 5); look.y += (look.ty - look.y) * Math.min(1, dt * 5);
      drag.r += drag.v * dt; drag.v *= Math.pow(0.08, dt); if (!drag.on) drag.r += (Math.round(drag.r / TAU) * TAU - drag.r) * Math.min(1, dt * 1.1);
      if (p.pour > .15 && jetT > 0) { jetT = 0; sheets.forEach((q) => { q.visible = false; }); }
      physics(dt, t);
      // Pouring glugs: the bottle nods, and the same beat travels down the stream
      const pr = Math.max(0, (p.pour - .55) / .45), glug = pr * (Math.sin(t * 7) + .5 * Math.sin(t * 11.3));
      root.rotation.set(p.rx + look.y * 0.12, p.ry + extra.spin + drag.r + look.x * 0.35 + Math.sin(t * 0.8) * 0.42 * p.idle, p.rz + spring.z + glug * .035 + Math.sin(t * 1.1) * 0.025 * p.idle, 'ZXY');
      root.position.set(spring.x + glug * .05, spring.y + glug * .06 + Math.sin(t * 1.6) * 0.09 * p.idle, 0); root.scale.set(2 - extra.sq, extra.sq, 2 - extra.sq);
      cap.visible = !!capS.on; cap.position.set(capS.x, capS.y, capS.z); cap.rotation.set(0, capS.rot, 0);
      if (capS.tx) { cap.position.y += 0; cap.rotation.z = capS.tx * 0.8; }
      root.updateMatrixWorld();
liquidLevel(dt, p.pour);
      flow(t, pr);

      cam.position.set(look.x * 0.5, p.ty - look.y * 0.3, p.d); cam.lookAt(look.x * 0.1, p.ty, 0); cam.setViewOffset(W, H, (-p.sx * W) / 2, (p.sy * H) / 2, W, H);

      blast.v *= Math.pow(0.12, dt);
      for (let i = 0; i < SH; i++) {
        const s = sh[i], k = 1 + blast.v * 0.35; Q.setFromEuler(new THREE.Euler(s.rx + t * s.v * (1 + blast.v * 3), s.ry + t * s.v * 0.7, t * s.v * 0.4));
        shards.setMatrixAt(i, M.compose(V.set(s.x * k + look.x * s.z * 0.12, s.y * k + p.ty * 0.75 + Math.sin(t * s.v + i) * 0.35, s.z), Q, SC.setScalar(s.s)));
      }
      shards.instanceMatrix.needsUpdate = true;

      ice.forEach((c) => {
        const h = Math.abs(Math.sin(t * 2.1 + c.i * 1.7)), q = c.s * p.crowd; c.m.visible = q > 0.02;
        c.m.position.set(c.x * opts.dir + Math.sin(t * 0.6 + c.i * 2) * 0.25, c.y + h * 0.45 + c.hop * 2.6, c.z); c.m.scale.set(q * (1 + (1 - h) * 0.07), q * (1 - (1 - h) * 0.09), 1); c.m.material.rotation = Math.sin(t * 2.1 + c.i) * 0.14 + c.hop * 1.2;
      });

      if (seep > 0) { seep -= dt; spray(0.6 + Math.random() * 1.5, 4.5); }
      runSoda(dt);
      for (let i = 0; i < PN; i++) {
        const q = P[i]; if (q.l <= 0) continue; q.l -= dt; q.vy -= q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
        const s = q.l <= 0 ? 0 : q.s * Math.min(1, q.l * 4); fizz.setMatrixAt(i, M.compose(V.set(q.x, q.y, q.z), Q.setFromEuler(E.set(t * 6 + i, t * 4 + i * 2, i)), SC.setScalar(s)));
      }
      fizz.instanceMatrix.needsUpdate = true;
      renderer.render(scene, cam);
    }
  };
  function burstAt() { const p = P[pi = (pi + 1) % PN], a = Math.random() * TAU, v = 3 + Math.random() * 6; p.x = Math.cos(a) * 1.2; p.y = (Math.random() - .5) * 7; p.z = Math.sin(a) * 1.2; p.vx = Math.cos(a) * v; p.vy = Math.random() * 5; p.vz = Math.sin(a) * v * .6; p.g = 11; p.s = .08 + Math.random() * .24; p.l = 1 + Math.random() * .6; fizz.setColorAt(pi, col.set(tint())); fizz.instanceColor.needsUpdate = true; }
  paint('cola'); api.resize();
  api.ready = tex('cola').then((t) => { wrap('cola', t); });
  api.preload = () => ['orange', 'lemon', 'zero'].reduce((q, f) => q.then(() => tex(f)), Promise.resolve());
  return api;
}
