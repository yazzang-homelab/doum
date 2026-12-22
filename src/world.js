// The room: the window one works in, the windows behind it, and the pointer that works there.
import { AmbientLight, CanvasTexture, Color, DirectionalLight, DoubleSide, ExtrudeGeometry, Group, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, RingGeometry, Scene, Shape, ShapeGeometry, SRGBColorSpace, Vector3, WebGLRenderer } from "three";
import { desk, HIGH, look, Screen, WIDE } from "./screens.js";

const BLUE = "#0a5fb4", W = 4, H = (W * HIGH) / WIDE;
const mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);

const rounded = (w, h, r) => { const s = new Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; };

function soft(draw) { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"); draw(x); return new CanvasTexture(c); }
const shade = () => soft((x) => { x.filter = "blur(18px)"; x.fillStyle = "#000"; x.beginPath(); x.roundRect(46, 46, 164, 164, 20); x.fill(); });

// The arrow of the icon, its tip at the origin.
const ARROW = [[350, 262], [350, 732], [468, 624], [546, 800], [644, 756], [566, 584], [726, 572]].map(([x, y]) => [(x - 350) / 1024, (262 - y) / 1024]);
const arrow = () => { const s = new Shape(); ARROW.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };

// Where all is at each stop: what is looked at and from which side, how much room it needs
// (wide, high), then the windows as x, y, z, turn. The front one comes past the camera.
//                                                       letter               chat                 mail                  table                 shop
const STOPS = [
  { to: [0, 0, -1], side: [-.16, .06], room: [9.5, 6.4], at: [[.1, -.2, .7, 0], [-2.55, 1.05, -1.1, 0], [2.5, 1.15, -1.2, 0], [2.6, -1.15, -.7, 0], [-2.5, -1.2, -.8, 0]] },
  { to: [0, 0, -5], side: [0, .03], room: [4.5, 3.3], at: [[.4, -.3, 5.5, -.1], [0, 0, -5, .06], [3.3, 2.1, -7.6, -.25], [3.2, -2, -7, -.2], [.4, 3.5, -10, .1]] },
  { to: [0, 0, -5], side: [.14, -.06], room: [4.4, 3.2], at: [[.4, -.3, 7, -.1], [0, 0, -5, -.1], [3.9, 2.4, -8.4, -.3], [3.8, -2.1, -8, -.2], [.8, 3.8, -10, .1]] },
  { to: [0, 0, -5.2], side: [.2, .07], room: [4.5, 3.3], at: [[0, -.1, 7, -.1], [.6, 3.2, -8.4, .1], [4.3, 2.2, -8.8, -.3], [0, 0, -5.2, -.08], [3.6, -3, -9, -.2]] },
  { to: [0, 0, -5.4], side: [0, .02], room: [8.7, 5.9], at: [[0, -7, 0, 0], [-2.13, 1.42, -5.4, .08], [2.13, 1.42, -5.4, -.08], [-2.13, -1.42, -5.4, .08], [2.13, -1.42, -5.4, -.08]] },
  { to: [0, 0, -6], side: [0, .01], room: [9, 6], at: [[0, -9, 0, 0], [2.6, 2.6, -10, .1], [5.2, 1, -11, -.3], [2.8, -1.9, -10, .1], [5.6, -2.8, -12, -.2]] },
  { to: [0, 0, 0], side: [0, 0], room: [3.1, 2.7], at: [[0, -9, -2, 0], [0, 6, -9, 0], [6, 5, -12, 0], [-6, -6, -12, 0], [6, -6, -12, 0]] },
];
const SEEN = 2 * Math.tan((38 / 2) * (Math.PI / 180));

export class World {
  constructor(canvas) {
    this.renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    this.scene = new Scene(); this.camera = new PerspectiveCamera(38, 1, .05, 60);
    this.scene.add(new AmbientLight("#ffffff", 1.7)); const sun = new DirectionalLight("#ffffff", 2.4); sun.position.set(-3, 5, 7); this.scene.add(sun);
    this.dark = shade();
    this.desk = this.makeDesk(); this.windows = ["letter", "chat", "mail", "table", "shop"].map((kind) => this.window(kind, kind === "shop" ? { n: 3 } : {}));
    this.pointers = [0, 1, 2, 3].map(() => this.pointer());
    // The person's own, on the window in front. It goes where theirs goes.
    this.own = this.pointer("#15191e"); this.windows[0].group.add(this.own.group); this.own.group.scale.setScalar(.42); this.own.rings.forEach((ring) => (ring.visible = false));
    this.tile = this.makeTile(); this.level = 0; this.p = 0; this.look = [0, 0]; this.lean = [0, 0];
    this.blue = new Color(BLUE); this.white = new Color("#ffffff"); this.resize();
  }

  window(kind, state) {
    const group = new Group(), screen = new Screen(kind, state), texture = new CanvasTexture(screen.canvas);
    texture.colorSpace = SRGBColorSpace; texture.anisotropy = this.renderer.capabilities.getMaxAnisotropy(); texture.minFilter = LinearMipmapLinearFilter; texture.magFilter = LinearFilter;
    const face = new ShapeGeometry(rounded(W, H, .13), 12), uv = face.attributes.uv, at = face.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, at.getX(i) / W + .5, at.getY(i) / H + .5);
    const front = new Mesh(face, new MeshBasicMaterial({ map: texture, transparent: true })); front.position.z = .002;
    const back = new Mesh(new ExtrudeGeometry(rounded(W, H, .13), { depth: .07, bevelEnabled: false, curveSegments: 12 }), new MeshStandardMaterial({ color: "#c8d2db", roughness: .6, transparent: true })); back.position.z = -.07;
    const under = new Mesh(new PlaneGeometry(W * 1.56, H * 1.56), new MeshBasicMaterial({ map: this.dark, color: "#04264a", transparent: true, opacity: .34, depthWrite: false })); under.position.set(.08, -.24, -.4);
    group.add(under, back, front); this.scene.add(group);
    const parts = [front, back, under];
    return { group, screen, texture, fade(value) { group.visible = value > .01; parts.forEach((mesh) => { mesh.material.opacity = value * (mesh === under ? .34 : 1); mesh.material.depthWrite = mesh !== under && value > .98; }); } };
  }

  /** The screen all of it is on, until one goes in. */
  makeDesk() {
    const group = new Group(), w = 9.8, h = w / 1.6, canvas = document.createElement("canvas"); canvas.width = 1920; canvas.height = 1200; desk(canvas);
    const texture = new CanvasTexture(canvas); texture.colorSpace = SRGBColorSpace; texture.anisotropy = this.renderer.capabilities.getMaxAnisotropy(); texture.minFilter = LinearMipmapLinearFilter;
    const face = new ShapeGeometry(rounded(w, h, .14), 12), uv = face.attributes.uv, at = face.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, at.getX(i) / w + .5, at.getY(i) / h + .5);
    const front = new Mesh(face, new MeshBasicMaterial({ map: texture, transparent: true })), rim = new Mesh(new ExtrudeGeometry(rounded(w + .24, h + .24, .24), { depth: .16, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 3, curveSegments: 12 }), new MeshStandardMaterial({ color: "#1b1f24", roughness: .45, transparent: true })); rim.position.z = -.2;
    const under = new Mesh(new PlaneGeometry(w * 1.5, h * 1.55), new MeshBasicMaterial({ map: this.dark, color: "#04264a", transparent: true, opacity: .3, depthWrite: false })); under.position.set(.1, -.5, -.7);
    group.position.z = -1.9; group.add(under, rim, front); this.scene.add(group);
    return { group, draw() { desk(canvas); texture.needsUpdate = true; }, fade(value) { group.visible = value > .01; front.material.opacity = rim.material.opacity = value; under.material.opacity = value * .3; } };
  }

  /** Shows it as a Mac or as Windows. */
  dress(mac) { look.mac = mac; this.desk.draw(); this.windows.forEach(({ screen }) => screen.draw()); }

  pointer(color = BLUE) {
    const group = new Group(), body = new Mesh(new ExtrudeGeometry(arrow(), { depth: .09, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 3 }), [new MeshBasicMaterial({ color }), new MeshStandardMaterial({ color, roughness: .5 })]);
    const edge = new Mesh(new ExtrudeGeometry(arrow(), { depth: .05, bevelEnabled: true, bevelSize: .055, bevelThickness: .01, bevelSegments: 3 }), new MeshBasicMaterial({ color: "#ffffff" })); edge.position.z = -.045;
    const under = new Mesh(new PlaneGeometry(.95, .95), new MeshBasicMaterial({ map: this.dark, color: "#04264a", transparent: true, opacity: .4, depthWrite: false })); under.position.set(.27, -.38, -.13);
    const rings = [0, 1, 2].map(() => { const ring = new Mesh(new RingGeometry(.94, 1, 64), new MeshBasicMaterial({ color: "#ffd84d", transparent: true, side: DoubleSide, depthWrite: false })); ring.position.z = -.08; group.add(ring); return ring; });
    group.add(under, edge, body); this.scene.add(group);
    return { group, body, edge, under, rings, on: 1, spot: [600, 400], follow: 1, press: 0, pulse: 1, place: new Vector3(-2, 1, -.6), goal: new Vector3() };
  }

  makeTile() {
    const group = new Group(), size = 896 / 1024;
    const tile = new Mesh(new ExtrudeGeometry(rounded(size, size, 200 / 1024), { depth: .08, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 4, curveSegments: 24 }), [new MeshBasicMaterial({ color: BLUE }), new MeshStandardMaterial({ color: BLUE, roughness: .6 })]); tile.position.z = -.12;
    const under = new Mesh(new PlaneGeometry(1.6, 1.6), new MeshBasicMaterial({ map: this.dark, color: "#04264a", transparent: true, opacity: .32, depthWrite: false })); under.position.set(.02, -.1, -.3);
    group.add(under, tile); this.scene.add(group); return group;
  }

  resize() {
    const w = innerWidth, h = this.renderer.domElement.clientHeight || innerHeight; this.narrow = w <= 800; this.w = w; this.h = h;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, this.narrow ? 1.5 : 1.75)); this.renderer.setSize(w, h, false); this.camera.aspect = w / h;
  }

  /** The place on a window, in the room. */
  spot(window, [x, y], into) { return window.group.localToWorld(into.set((x / WIDE - .5) * W, (.5 - y / HIGH) * H, .16)); }

  frame(p, dt, time, still) {
    this.p = p; const i = Math.min(Math.floor(p), STOPS.length - 2), t = ease(Math.min(1, Math.max(0, p - i))), a = STOPS[i], b = STOPS[i + 1], end = Math.max(0, p - (STOPS.length - 2)), sway = still ? 0 : 1;
    this.lean[0] += (this.look[0] - this.lean[0]) * Math.min(1, dt * 4); this.lean[1] += (this.look[1] - this.lean[1]) * Math.min(1, dt * 4);
    // The words have the left, or on a narrow screen the lower half. The rest is for this.
    const [wide, high] = this.narrow ? [.94, .46] : [.55, .8], shape = this.w / this.h, far = ({ room }) => Math.max(room[0] / (wide * SEEN * shape), room[1] / (high * SEEN)) * (this.narrow && room === STOPS.at(-1).room ? 1.25 : 1);
    const d = mix(far(a), far(b), t), [tx, ty, tz] = a.to.map((v, k) => mix(v, b.to[k], t)), [sx, sy] = a.side.map((v, k) => mix(v, b.side[k], t));
    this.camera.position.set(tx + sx * d + this.lean[0] * .3 * sway, ty + sy * d - this.lean[1] * .2 * sway, tz + d); this.camera.lookAt(tx, ty, tz);
    if (this.narrow) this.camera.setViewOffset(this.w, this.h, 0, this.h * mix(.2, .165, Math.max(0, 1 - p)) + (this.lift ?? 0), this.w, this.h); else this.camera.setViewOffset(this.w, this.h, -this.w * mix(.2, .24, Math.max(0, 1 - p)), 0, this.w, this.h);
    this.camera.updateProjectionMatrix();

    // The window that was asked for changes places with the one in the middle.
    const near = Math.min(1, Math.max(0, 1.6 - Math.abs(p - 1) * 2)), poses = a.at.map((pose, n) => pose.map((v, k) => mix(v, b.at[n][k], t))), middle = poses[1];
    this.windows.forEach((window, n) => { window.came = mix(window.came ?? 0, n > 1 && this.focus === n ? 1 : 0, Math.min(1, dt * (still ? 60 : 4.5))); const came = window.came * near; if (n > 1 && came > .001) { const own = poses[n]; poses[n] = own.map((v, k) => mix(v, middle[k], came) + (k === 2 ? Math.sin(came * Math.PI) * 1.2 : 0)); poses[1] = poses[1].map((v, k) => mix(v, own[k], came)); } });
    this.windows.forEach((window, n) => {
      const pose = poses[n], g = window.group;
      g.position.set(pose[0], pose[1] + Math.sin(time * .5 + n * 1.7) * .03 * sway * Math.min(1, p), pose[2]); g.rotation.set(0, pose[3], 0);
      // The front one is passed through, and the screen with it.
      const quiet = this.narrow ? Math.max(0, 1 - Math.abs(p - 5)) : 0;
      window.fade(n === 0 ? Math.min(1, Math.max(0, 1.9 - p * 2.6)) : (1 - Math.min(1, end * 1.6)) * (1 - Math.min(1, quiet * 1.6))); g.updateMatrixWorld();
      if (window.screen.fresh && g.visible) { window.texture.needsUpdate = true; window.screen.fresh = false; }
    });

    this.desk.fade(Math.min(1, Math.max(0, 1.5 - p * 2.6))); this.desk.group.position.y = 0;

    const settle = ease(Math.min(1, Math.max(0, end * 1.5 - .5))), big = 2.1;
    this.tile.visible = settle > .001; this.tile.scale.setScalar(Math.max(.001, big * settle)); this.tile.rotation.set(-this.lean[1] * .12 * sway, this.lean[0] * .3 * sway, (1 - settle) * -.5); this.tile.updateMatrixWorld();
    if (this.windows[0].group.visible) { this.own.group.position.set(.95 + this.lean[0] * .75, -.5 - this.lean[1] * .5, .12); const seen = p < .6; this.own.group.visible = seen; }
    this.pointers.forEach((it, n) => {
      const main = n === 0, grown = mix(mix(1.25, .8, Math.min(1, p)) * (this.narrow ? 1.25 : 1), big, ease(Math.min(1, end * 1.3))), g = it.group; it.shown = mix(it.shown ?? 0, main ? 1 : it.on, Math.min(1, dt * 6)); if (!main && end > 0) it.shown *= Math.max(0, 1 - end * 3);
      g.visible = it.shown > .02; if (!g.visible) { it.place.copy(this.pointers[0].place); return; }
      if (it.window) this.spot(it.window, it.spot, it.goal); it.goal.z -= it.press * .12;
      it.place.lerp(it.goal, 1 - Math.exp(-dt * (still ? 60 : 7)));
      g.position.copy(it.place); g.rotation.set(0, it.window ? it.window.group.rotation.y : 0, 0);
      if (main && end > 0) { const home = this.tile.localToWorld(new Vector3(-162 / 1024, 250 / 1024, .02)); g.position.lerp(home, ease(Math.min(1, end * 1.4))); g.rotation.set(this.tile.rotation.x * settle, mix(g.rotation.y, this.tile.rotation.y, settle), this.tile.rotation.z * settle); }
      g.scale.setScalar(grown * it.shown * (1 - it.press * .1)); it.press = Math.max(0, it.press - dt * 4); it.pulse = Math.min(1, it.pulse + dt * 1.8);
      it.under.material.opacity = .4 * (1 - settle); it.edge.visible = settle < .5;
      if (main) it.body.material.forEach((m) => m.color.copy(this.blue).lerp(this.white, settle));
      if (this.narrow && Math.abs(p - 5) < .6) g.visible = false;
      // Yellow is only for being heard and for a press.
      it.rings.forEach((ring, k) => { const loud = main ? this.level : 0, wave = k === 0 && it.pulse < 1 ? it.pulse : 0; const size = wave ? .15 + wave * .7 : .3 + k * .2 + loud * (.5 + k * .35); ring.visible = wave > 0 || loud > .03; ring.scale.setScalar(size); ring.material.opacity = wave ? 1 - wave : Math.min(.9, loud * 2.2) / (k + 1); });
    });
    this.renderer.render(this.scene, this.camera);
  }
}
