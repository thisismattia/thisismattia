// Alternatives for the phone home wall, to compare on the preview with ?home=1..4 (0 = the drifting wall).
// 1 Dither: one piece at a time, resolving from the site's 1-bit dither. 2 Helix: a ribbon of work turning.
// 3 Drum: the three columns wrapped round a cylinder. 4 Depth: work flying towards you.
import { Renderer, Camera, Transform, Program, Mesh, Plane, Texture, Triangle } from 'ogl';

const CASE: Record<string, string> = { pp: 'precious-plastic', pm: 'pure-melt', gg: 'genki-greens', mg: 'maggese' };
const RATIO: Record<string, number> = { 'pm-range': 450, 'xx-sor': 270, 'pp-logo': 300, 'gg-red': 360, 'mg-marino': 267, 'pm-dieline': 240, 'xx-asi': 270, 'pp-site': 270, 'pm-phone': 450, 'xx-sweep': 270, 'gg-green': 360, 'pp-bazar': 240, 'pm-logo': 270, 'mg-home': 267, 'gg-site': 270, 'mg-consulenza': 267, 'pm-boxes': 450, 'pp-flag': 267, 'xx-tea': 270, 'pm-faces': 300, 'xx-throughline': 270 }; // heights at 360 wide
const XL = ['pm-range', 'pp-chair', 'mg-marino', 'pm-phone', 'gg-site', 'pp-site', 'pm-boxes', 'mg-home', 'pp-banana', 'pm-hand'];
const open = (id: string) => { const c = CASE[id.slice(0, 2)]; if (c) location.href = `/work/${c}`; else document.querySelector<HTMLAnchorElement>('.mtabs a[href="#shipped"]')?.click(); };
const mod = (a: number, n: number) => ((a % n) + n) % n;

// rounded corners, light and colour split shared by the 3D ones
const FRAG = /* glsl */ `#version 300 es
precision highp float; uniform sampler2D tMap; uniform vec2 uSize; uniform float uSplit; in vec2 vUv; in float vLight; in float vA; out vec4 o;
void main(){ vec2 uv = gl_FrontFacing ? vUv : vec2(1.-vUv.x, vUv.y);
  vec2 d = abs(uv-.5)*uSize - uSize*.5 + .045; float r = length(max(d,0.)) - .045; float aa = fwidth(r);
  float a = 1.-smoothstep(-aa, aa, r); if(a*vA < .01) discard;
  vec2 s = vec2(0., uSplit); vec3 c = vec3(texture(tMap, uv+s).r, texture(tMap, uv).g, texture(tMap, uv-s).b);
  o = vec4(c * vLight, a*vA); }`;

export function initHomeLab(wall: HTMLElement, pick: number, visible: () => boolean) {
  const bar = document.createElement('div');
  bar.className = 'lab-pick';
  bar.innerHTML = ['Now', '1', '2', '3', '4'].map((t, i) => `<a href="/?home=${i}"${i === pick ? ' class="is-on"' : ''}>${t}</a>`).join('');
  wall.parentElement!.append(bar);
  if (pick < 1 || pick > 4) return;

  let renderer: Renderer;
  try { renderer = new Renderer({ alpha: true, antialias: true, dpr: Math.min(2, devicePixelRatio) }); } catch { bar.insertAdjacentHTML('beforeend', '<a>No WebGL in this browser</a>'); return; }
  const gl = renderer.gl; gl.clearColor(0, 0, 0, 0);
  wall.classList.add('is-lab'); wall.append(gl.canvas);
  const load = (src: string) => { const t = new Texture(gl, { generateMipmaps: true, minFilter: gl.LINEAR_MIPMAP_LINEAR, anisotropy: 4 }); const im = new Image(); im.onload = () => { t.image = im; }; im.src = src; return t; };

  // Finger: drag moves it, letting go keeps the speed and it settles back to a slow drift.
  let vel = 0, down = false, py = 0, px = 0, moved = 0, pt = 0, W = 1, H = 1;
  wall.addEventListener('pointerdown', (e) => { down = true; py = e.clientY; px = e.clientX; moved = 0; pt = e.timeStamp; });
  addEventListener('pointermove', (e) => { if (!down) return; const dy = e.clientY - py, dt = Math.max(8, e.timeStamp - pt); py = e.clientY; pt = e.timeStamp; moved += Math.abs(dy) + Math.abs(e.clientX - px); px = e.clientX; vel += ((dy / dt) * 1000 - vel) * 0.35; });
  addEventListener('pointercancel', () => { down = false; });
  addEventListener('pointerup', (e) => { if (!down) return; down = false; if (moved < 8 && wall.contains(e.target as Node)) { const b = wall.getBoundingClientRect(), id = hit(e.clientX - b.left, e.clientY - b.top); if (id) open(id); } });

  let hit: (x: number, y: number) => string | undefined = () => undefined;
  let step: (dt: number, t: number) => void, resize = () => {};

  if (pick === 1) {
    const tex = XL.map((n) => load(`/images/wall/xl/${n}.webp`));
    const program = new Program(gl, {
      transparent: true, depthTest: false,
      uniforms: { a: { value: tex[0] }, b: { value: tex[1] }, p: { value: 0 }, t: { value: 0 }, res: { value: [1, 1] }, za: { value: 0 }, zb: { value: 0 }, v: { value: 0 } },
      vertex: `#version 300 es
in vec2 position; out vec2 vUv; void main(){ vUv = position*.5+.5; gl_Position = vec4(position,0.,1.); }`,
      fragment: `#version 300 es
precision highp float; uniform sampler2D a,b; uniform float p,t,za,zb,v; uniform vec2 res; in vec2 vUv; out vec4 o;
float h(vec2 x){ return fract(sin(dot(x,vec2(127.1,311.7)))*43758.5453); }
float n(vec2 x){ vec2 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float bayer(vec2 c){ float s=0.,m=16.; for(int i=0;i<3;i++){ vec2 q=mod(floor(c/pow(2.,float(2-i))),2.); s+=(2.*q.x+3.*q.y-4.*q.x*q.y)*pow(4.,float(i)); } return s/64.; }
vec2 cover(vec2 u,float z){ float ia=900./1100., r=res.x/res.y; vec2 s = r>ia ? vec2(1.,ia/r) : vec2(r/ia,1.); return (u-.5)*s*(1.-z)+.5; }
void main(){ float cell=4.; vec2 px=vUv*res, c=floor(px/cell), cu=(c+.5)*cell/res;
  float f=.62*n(c/22.+t*.12)+.38*n(c/8.-t*.2)+(1.-cu.y)*.45; f/=1.4;
  float k=p*1.75-f; float d=bayer(c);
  vec3 A=texture(a,cover(vUv,za)).rgb, B=texture(b,cover(vUv,zb)).rgb;
  vec3 bb=texture(b,cover(cu,zb)).rgb; float l=pow(dot(bb,vec3(.3,.59,.11)),.8);
  vec3 bit=mix(vec3(.055), vec3(1.,.357,.122), step(d,l));
  float on=step(d+.001,k/.28), full=step(d+.001,(k-.42)/.3);
  o=vec4(mix(mix(A,bit,on),B,full),1.); }`,
    });
    const mesh = new Mesh(gl, { geometry: new Triangle(gl), program }), u = program.uniforms;
    let i = 0, clock = 0, dir = 1; const HOLD = 1.7, GO = 1.25; let age = 1;
    resize = () => { u.res.value = [W, H]; };
    step = (dt, t) => {
      clock += dt; age += dt;
      if (Math.abs(vel) > 500 && clock < HOLD) { clock = HOLD; dir = vel < 0 ? 1 : -1; u.b.value = tex[mod(i + dir, tex.length)]; }
      const k = Math.min(1, Math.max(0, clock - HOLD) / GO); u.p.value = k * k * (3 - 2 * k);
      u.za.value = 0.02 + age * 0.022; u.zb.value = 0.02 + Math.max(0, clock - HOLD) * 0.022; u.t.value = t;
      if (k >= 1) { i = mod(i + dir, tex.length); dir = 1; u.a.value = tex[i]; u.b.value = tex[(i + 1) % tex.length]; u.p.value = 0; age = clock - HOLD; clock = 0; }
      renderer.render({ scene: mesh });
    };
    hit = () => XL[i];
  } else {
    const camera = new Camera(gl, { fov: 40, near: 0.1, far: 60 }), scene = new Transform();
    type Card = { id: string; mesh: Mesh; w: number; h: number; x: number; y: number; k: number; sx: number; sy: number; near: number };
    const vertex = {
      2: `float a=uK+position.x*uSize.x/R; vec3 p=vec3(sin(a)*R, uPos.y+position.y*uSize.y+position.x*uSize.x*.16, cos(a)*R); float f=cos(a)*.5+.5; vLight=mix(.26,1.,smoothstep(.3,.95,f)); vA=1.;`,
      3: `float yy=uPos.y+position.y*uSize.y; float a=yy/R; float bow=uVel*(.25-pow((uPos.x+position.x*uSize.x)/1.7,2.)*.25); a+=bow; vec3 p=vec3(uPos.x+position.x*uSize.x, sin(a)*R, (cos(a)-1.)*R); vLight=mix(.1,1.,smoothstep(.1,.85,cos(a))); vA=step(0.,cos(a));`,
      4: `vec3 p=vec3(uPos.xy+position.xy*uSize, uK); p.z-=dot(position.xy,position.xy)*uVel*.6; float d=-uK; vLight=smoothstep(17.,5.,d); vA=smoothstep(18.,15.,d)*smoothstep(.7,1.5,d);`,
    }[pick as 2 | 3 | 4];
    const R = { 2: 1.3, 3: 1.75, 4: 1 }[pick as 2 | 3 | 4];
    const geometry = new Plane(gl, { widthSegments: 20, heightSegments: 20 });
    const card = (id: string, w: number): Card => {
      const h = (w * (RATIO[id] || 270)) / 360;
      const program = new Program(gl, { cullFace: false, transparent: true, fragment: FRAG,
        uniforms: { tMap: { value: load(`/images/wall/${id}.webp`) }, uSize: { value: [w, h] }, uPos: { value: [0, 0] }, uK: { value: 0 }, uVel: { value: 0 }, uSplit: { value: 0 } },
        vertex: `#version 300 es
in vec3 position; in vec2 uv; uniform mat4 modelViewMatrix, projectionMatrix; uniform vec2 uSize, uPos; uniform float uK, uVel; out vec2 vUv; out float vLight; out float vA;
void main(){ const float R=${R.toFixed(2)}; vUv=uv; ${vertex} gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }` });
      const mesh = new Mesh(gl, { geometry, program, frustumCulled: false }); mesh.setParent(scene);
      return { id, mesh, w, h, x: 0, y: 0, k: 0, sx: 0, sy: 0, near: 0 };
    };
    // where the middle of a card lands on screen, so a tap finds it
    const place = (c: Card, x: number, y: number, z: number, near: number) => { const d = camera.position.z - z, f = 1 / Math.tan((40 * Math.PI) / 360); c.sx = W / 2 + ((x * f) / d) * (H / 2); c.sy = H / 2 - ((y * f) / d) * (H / 2); c.near = near; };
    let list: Card[] = [], pos = 0, bend = 0, tick: (dt: number) => void;
    hit = (x, y) => list.filter((c) => c.near > 0).sort((a, b) => Math.hypot(a.sx - x, a.sy - y) / a.near - Math.hypot(b.sx - x, b.sy - y) / b.near)[0]?.id;

    if (pick === 2) {
      const ids = ['pm-range', 'pp-site', 'gg-red', 'mg-marino', 'pm-phone', 'xx-sor', 'pp-logo', 'pm-boxes', 'gg-green', 'mg-home', 'xx-asi', 'pm-faces', 'pp-flag', 'mg-consulenza'];
      list = ids.map((id) => card(id, (RATIO[id] || 270) > 400 ? 1.2 : 1.6));
      camera.position.set(0, 0, 5.3); scene.rotation.z = -0.09; scene.rotation.x = 0.1;
      const TURN = (Math.PI * 2) / 4.15, RISE = 0.5, len = ids.length;
      tick = (dt) => {
        pos += dt * (0.32 - vel * 0.0032);
        list.forEach((c, i) => { const s = mod(i + pos + len / 2, len) - len / 2, a = -s * TURN, y = s * RISE; c.mesh.program.uniforms.uK.value = a; c.mesh.program.uniforms.uPos.value = [0, y]; const z = Math.cos(a) * R; c.mesh.renderOrder = z; place(c, Math.sin(a) * R, y, z, z > 0 ? 1 : 0); });
      };
    } else if (pick === 3) {
      const cols = [['pm-range', 'xx-sor', 'pp-logo', 'gg-red', 'mg-marino', 'pm-dieline', 'xx-asi', 'pm-faces'], ['pp-site', 'pm-phone', 'xx-sweep', 'gg-green', 'pp-bazar', 'pm-logo', 'mg-home', 'pp-flag'], ['gg-site', 'mg-consulenza', 'pm-boxes', 'pp-flag', 'xx-tea', 'pm-faces', 'xx-throughline', 'pp-logo']];
      const G = 0.09, CW = 1.06; camera.position.set(0, 0, 4.6);
      const col = cols.map((ids, k) => { let y = 0; const cs = ids.map((id) => { const c = card(id, CW); c.x = (k - 1) * (CW + G); c.y = y + c.h / 2; y += c.h + G; return c; }); return { cs, len: y, rate: [1, 0.72, 0.86][k] }; });
      list = col.flatMap((c) => c.cs);
      tick = (dt) => {
        pos += dt * (0.22 - vel * 0.0052); bend += (Math.max(-1, Math.min(1, -vel / 1600)) - bend) * Math.min(1, dt * 8);
        col.forEach(({ cs, len, rate }) => cs.forEach((c) => { const y = mod(c.y + pos * rate + len / 2, len) - len / 2, u = c.mesh.program.uniforms; u.uPos.value = [c.x, y]; u.uVel.value = bend * 0.55; u.uSplit.value = bend * 0.02; const a = y / R; place(c, c.x, Math.sin(a) * R, (Math.cos(a) - 1) * R, Math.abs(a) < 1.4 ? 1 : 0); }));
      };
    } else {
      const ids = ['pm-range', 'pp-site', 'gg-red', 'mg-marino', 'xx-sor', 'pm-phone', 'pp-logo', 'mg-home', 'pm-boxes', 'gg-green', 'xx-asi', 'pp-flag', 'pm-faces', 'mg-consulenza'];
      list = ids.map((id, i) => { const c = card(id, (RATIO[id] || 270) > 400 ? 1.15 : 1.55); const a = i * 2.4, r = 0.85 + 0.4 * ((i * 7) % 5) / 4; c.x = Math.cos(a) * r * 1.0; c.y = Math.sin(a) * r * 1.05; return c; });
      camera.position.set(0, 0, 0); const FAR = 18, len = ids.length, GAP = FAR / len;
      tick = (dt) => {
        pos += dt * (1.15 + vel * 0.011); bend += (Math.max(-1, Math.min(1, vel / 1400)) - bend) * Math.min(1, dt * 8);
        list.forEach((c, i) => { const z = -(FAR - mod(i * GAP + pos, FAR)), u = c.mesh.program.uniforms; u.uK.value = z; u.uPos.value = [c.x, c.y]; u.uVel.value = bend; u.uSplit.value = bend * 0.015; c.mesh.renderOrder = z; place(c, c.x, c.y, z, z < -1.8 && z > -9 ? 9 / -z : 0); });
      };
    }
    resize = () => camera.perspective({ fov: 40, aspect: W / H });
    step = (dt) => { tick(dt); renderer.render({ scene, camera, sort: true }); };
  }

  const size = () => { W = wall.clientWidth || 1; H = wall.clientHeight || 1; renderer.setSize(W, H); resize(); };
  size(); new ResizeObserver(size).observe(wall);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let last = 0;
  const loop = (now: number) => {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    if (document.hidden || !visible()) return;
    if (down && now - pt > 60) vel *= 0.6; // finger resting
    if (!down) vel *= Math.exp(-dt * 2.6);
    step(calm && !down && Math.abs(vel) < 5 ? 0 : dt, now / 1000);
  };
  requestAnimationFrame(loop);
}
