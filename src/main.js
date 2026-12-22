import { Voice } from "./voice.js";
import { LETTER, look, ROWS, SHOPS, SPOTS } from "./screens.js";
import { World } from "./world.js";

const $ = (id) => document.getElementById(id), sections = [...document.querySelectorAll("main > section")];
const still = matchMedia("(prefers-reduced-motion: reduce)").matches, voice = new Voice($("caption"));
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));

let world = null;
look.mac = /Mac|iPhone|iPad/.test(navigator.userAgent);
const picture = async (name) => { const image = new Image(); image.src = `pictures/${name}.webp`; await image.decode().catch(() => {}); return image.naturalWidth ? image : null; };
try {
  await Promise.all([document.fonts.load("800 32px Paperlogy", "도움"), document.fonts.load("500 32px Pretendard", "도움"), picture("headphones").then((it) => (look.headphones = it)), picture(look.mac ? "coast" : "meadow").then((it) => (look.wall[look.mac ? "coast" : "meadow"] = it))]).catch(() => {}); world = new World($("scene")); }
catch { document.body.classList.add("flat"); }

const STOP = { hero: 0, tell: 1, consent: 2, change: 3, together: 4, facts: 5, join: 6 };
const [letter, chat, mail, table, shop] = world?.windows ?? [], [main, ...helpers] = world?.pointers ?? [];

// One thing at a time: what is begun drops what was under way, as the program does.
let work = 0, stop = -1;
const begin = () => ++work;
class Dropped extends Error {}
const go = async (turn, ms) => { await wait(still ? Math.min(ms, 60) : ms); if (turn !== work) throw new Dropped(); };
const quietly = (doing) => doing.catch((error) => { if (!(error instanceof Dropped)) throw error; });
async function move(turn, pointer, window, spot, ms = 750) { pointer.window = window; pointer.spot = spot; await go(turn, ms); }
async function press(turn, pointer) { pointer.press = 1; pointer.pulse = 0; await go(turn, 260); }
async function type(turn, window, key, words, ms = 55) { for (let i = 1; i <= words.length; i++) { window.screen.set({ [key]: words.slice(0, i) }); await go(turn, ms); } }

const NEWS = "회의가 세 시로 바뀌었어요";
const asks = {
  async chat(turn) { chat.screen.show("chat", {}); await move(turn, main, chat, SPOTS.field); await press(turn, main); chat.screen.set({ focus: true }); await type(turn, chat, "typed", NEWS); chat.screen.set({ focus: false }); },
  async mail(turn) { mail.screen.show("mail", {}); await move(turn, main, mail, SPOTS.find, 900); await press(turn, main); await type(turn, mail, "query", "견적서", 130); await go(turn, 250); mail.screen.set({ found: true }); await move(turn, main, mail, SPOTS.quote); await press(turn, main); },
  async sum(turn) { table.screen.show("table", { filled: ROWS.length }); for (let n = 0; n < ROWS.length; n += 1) { table.screen.set({ at: n }); await move(turn, main, table, SPOTS.row(n), n ? 170 : 900); } await move(turn, main, table, SPOTS.sum, 500); await press(turn, main); table.screen.set({ sum: true, at: -1 }); },
};
const mark = (name) => document.querySelectorAll("[data-ask]").forEach((b) => (b.dataset.ask === name ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")));
async function ask(name, aloud = true) {
  const turn = begin(); mark(name); if (world) world.focus = { chat: 1, mail: 2, sum: 3 }[name]; const said = aloud ? voice.say(`ask-${name}`) : null;
  if (world) await quietly((async () => { await go(turn, aloud ? 500 : 200); await asks[name](turn); })()); await said;
}

const question = (words, over) => { $("question").textContent = words; document.querySelectorAll("[data-answer]").forEach((b) => (b.hidden = over)); $("again").hidden = !over; };
async function wonder() {
  const turn = begin(); question("‘Slack’에서 “보내기”를 누를까요?", false); if (!world) return;
  chat.screen.show("chat", { typed: NEWS }); await quietly((async () => { await move(turn, main, chat, SPOTS.send, 600); chat.screen.set({ asks: true }); })());
}
async function answer(yes) {
  const turn = begin(), said = voice.say(yes ? "yes" : "no"); question(yes ? "네. 보냈습니다." : "네. 누르지 않았습니다. 쓴 글은 그대로 두었어요.", true); $("again").focus({ preventScroll: true });
  if (world) await quietly((async () => { await go(turn, 500); if (yes) { await press(turn, main); chat.screen.set({ sent: true, asks: false }); } else { chat.screen.set({ asks: false }); await move(turn, main, chat, SPOTS.away); } })()); await said;
}

let row = 0;
async function fill() {
  const turn = begin(); $("stop").textContent = "멈춰"; $("stop").dataset.over = ""; $("stopped").textContent = ""; if (!world) return;
  await quietly((async () => { for (;;) { table.screen.show("table", { filled: 0 }); for (row = 0; row < ROWS.length; row++) { table.screen.set({ at: row }); await move(turn, main, table, SPOTS.row(row), 650); await press(turn, main); table.screen.set({ filled: row + 1 }); } await go(turn, 1200); } })());
}
async function halt() {
  if ($("stop").dataset.over) return fill();
  begin(); const n = world ? table.screen.state.filled : 0; $("stop").textContent = "다시 시키기"; $("stop").dataset.over = "1"; $("stopped").textContent = world ? `${n}줄까지 쓰고 멈췄습니다.` : "멈췄습니다."; if (world) table.screen.set({ at: -1 }); await voice.say("stop");
}

const shops = () => [chat, mail, table, shop];
const four = (on) => helpers.forEach((it) => (it.on = on ? 1 : 0));
async function gather() { const turn = begin(); $("lowest").textContent = ""; if (!world) return; shops().forEach((w, n) => w.screen.show("shop", { n })); four(true); [main, ...helpers].forEach((it, n) => { it.window = shops()[n]; it.spot = SPOTS.idle; }); await quietly(go(turn, 10)); }
async function compare() {
  const turn = begin(), said = voice.say("four"), best = SHOPS.reduce((a, s, n) => (s[1] < SHOPS[a][1] ? n : a), 0); $("lowest").textContent = "";
  if (world) await quietly((async () => { shops().forEach((w, n) => w.screen.show("shop", { n })); await go(turn, 700); await Promise.all([main, ...helpers].map(async (it, n) => { await go(turn, n * 90); await move(turn, it, shops()[n], SPOTS.price, 700); await press(turn, it); shops()[n].screen.set({ read: true }); })); await go(turn, 350); shops()[best].screen.set({ best: true }); })());
  if (turn === work) $("lowest").textContent = `${SHOPS[best][0]}이 ${SHOPS[best][1].toLocaleString("ko-KR")}원으로 가장 쌉니다.`; await said;
}
function apart() { four(false); if (chat.screen.kind === "shop") { chat.screen.show("chat", { typed: "" }); mail.screen.show("mail", {}); table.screen.show("table", { filled: ROWS.length }); shop.screen.show("shop", { n: 3 }); } }

async function roam() { const turn = begin(); if (!world) return; const ways = stop === STOP.hero ? [[chat, [500, 560]], [mail, [1220, 300]], [table, [1200, 760]], [shop, [420, 860]]] : [[mail, SPOTS.quote], [chat, SPOTS.field], [table, SPOTS.row(2)], [chat, SPOTS.away]]; await quietly((async () => { for (let n = 0; ; n++) { await move(turn, main, ...ways[n % ways.length], n ? 1700 : 900); await press(turn, main); } })()); }

function enter(stop) {
  document.body.classList.toggle("on-blue", stop > 0 && stop < 6);
  if (world && stop !== STOP.together) apart();
  if (world && stop !== STOP.consent) chat.screen.set({ asks: false });
  if (world && stop !== STOP.tell) world.focus = 1;
  if (stop === STOP.hero || stop === STOP.facts) roam();
  else if (stop === STOP.tell) { mark(null); if (!touring) ask("chat", false); }
  else if (stop === STOP.consent) wonder();
  else if (stop === STOP.change) fill();
  else if (stop === STOP.together) gather();
  else begin();
}

// Where the page is, in stops. Around each section the room rests; between them it moves.
let middles = [];
const measure = () => { middles = sections.map((s) => s.offsetTop + s.offsetHeight / 2); middles[0] = innerHeight / 2; middles[middles.length - 1] = Math.min(middles.at(-1), document.documentElement.scrollHeight - innerHeight / 2); world?.resize(); };
const where = () => { const y = scrollY + innerHeight / 2; let i = 0; while (i < middles.length - 2 && y > middles[i + 1]) i++; const t = (y - middles[i]) / (middles[i + 1] - middles[i]); return i + Math.min(1, Math.max(0, (t - .22) / .56)); };

// The tour: it speaks, and it scrolls. Whoever scrolls themselves has the page back at once.
let touring = 0;
const button = $("tour");
const slide = (to, ms, turn) => new Promise((ok) => { const from = scrollY, begun = performance.now(); if (still) { scrollTo(0, to); return ok(); } const step = (now) => { if (turn !== touring) return ok(); const t = Math.min(1, (now - begun) / ms); scrollTo(0, from + (to - from) * t * t * (3 - 2 * t)); t < 1 ? requestAnimationFrame(step) : ok(); }; requestAnimationFrame(step); });
let tours = 0;
async function tour() {
  if (touring) return leave(); const turn = (touring = ++tours); button.textContent = "그만 듣기"; await voice.open(); voice.begin();
  const also = { 1: () => ask("chat"), 2: () => answer(true), 3: () => halt(), 4: () => compare() };
  for (let i = 0; i < sections.length && turn === touring; i++) {
    const tall = sections[i].offsetHeight > innerHeight * 1.15 && innerWidth <= 800; await slide(!i ? 0 : tall && i === STOP.facts ? sections[i].offsetTop : middles[i] - innerHeight / 2, i ? 1700 : 400, turn); if (turn !== touring) return;
    await voice.say(`tell-${i}`); if (turn !== touring) return;
    if (also[i]) { await wait(250); if (turn !== touring) return; await also[i](); await wait(900); }
  }
  if (turn === touring) leave();
}
function leave(taken = false) {
  touring = 0; button.textContent = "소리로 둘러보기"; voice.hush();
  // On a phone the button that silences it has gone up with the page.
  if (innerWidth <= 800) voice.rest();
  if (taken) { const [b, span] = $("caption").children; b.textContent = "도움"; span.textContent = "직접 움직이셨네요. 바로 비켰습니다."; $("caption").hidden = false; const turn = voice.turn; setTimeout(() => turn === voice.turn && ($("caption").hidden = true), 2600); }
}
for (const kind of ["wheel", "touchmove"]) addEventListener(kind, () => touring && leave(true), { passive: true });
addEventListener("keydown", (e) => { if (touring && ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " ", "Escape"].includes(e.key) && !(e.key === " " && e.target.closest?.("button"))) leave(true); });

button.onclick = tour;
document.querySelectorAll("[data-ask]").forEach((b) => (b.onclick = () => { if (touring) leave(); ask(b.dataset.ask); }));
document.querySelectorAll("[data-answer]").forEach((b) => (b.onclick = () => { if (touring) leave(); answer(b.dataset.answer === "yes"); }));
$("again").onclick = wonder; $("stop").onclick = () => { if (touring) leave(); halt(); }; $("four").onclick = () => { if (touring) leave(); compare(); };
$("sound").onclick = () => { voice.set(!voice.on); $("sound").textContent = voice.on ? "소리 켜짐" : "소리 꺼짐"; $("sound").setAttribute("aria-pressed", voice.on); };
document.querySelectorAll("[data-look]").forEach((b, _, all) => {
  const show = () => all.forEach((it) => it.setAttribute("aria-pressed", String((it.dataset.look === "mac") === look.mac))); show();
  b.onclick = async () => { const mac = b.dataset.look === "mac", name = mac ? "coast" : "meadow"; look.wall[name] ??= await picture(name); if (world) world.dress(mac); else look.mac = mac; show(); };
});
addEventListener("pointermove", (e) => { if (world && e.pointerType === "mouse") world.look = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]; }, { passive: true });

measure(); addEventListener("resize", measure); document.fonts.ready.then(measure);
let last = 0, begun = 0;
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; begun += dt;
  const p = where(), next = Math.round(p); if (next !== stop) enter((stop = next));
  if (world) {
    // They go on writing in front, whatever happens behind.
    if (p < 1) letter.screen.set({ typed: still ? LETTER.length : Math.min(LETTER.length, 30 + Math.floor((begun * 9) % (LETTER.length + 60))), blink: still || Math.floor(begun * 2) % 2 === 0 });
    // At the end of the page the icon goes up with the words below it.
    world.lift = Math.max(0, scrollY - sections.at(-1).offsetTop);
    world.level = voice.level(); world.frame(p, dt, begun, still);
  }
  document.documentElement.dataset.stop = stop; requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
