// Walks through the built page in a real browser, at two sizes, and presses what there is.
// node tools/check.mjs ; pictures go to shots/ . CHROME names the browser.
import { spawn } from "node:child_process";
import { createReadStream, existsSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { extname, join } from "node:path";
const site = new URL("../site/", import.meta.url).pathname, shots = new URL("../shots/", import.meta.url).pathname; mkdirSync(shots, { recursive: true });
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".mp3": "audio/mpeg", ".woff2": "font/woff2", ".png": "image/png" };
// Below a folder, as GitHub Pages serves it.
const server = createServer((q, a) => { const path = decodeURIComponent(new URL(q.url, "http://x").pathname).replace(/^\/doum\//, ""), file = join(site, path || "index.html"); if (!q.url.startsWith("/doum/") || !file.startsWith(site) || !existsSync(file)) return a.writeHead(404).end(); a.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }); createReadStream(file).pipe(a); });
await new Promise((ok) => server.listen(0, "127.0.0.1", ok)); const url = `http://127.0.0.1:${server.address().port}/doum/`;

async function visit(name, width, height, walk) {
  const chrome = spawn(process.env.CHROME ?? "chromium", ["--headless=new", "--no-sandbox", "--no-first-run", "--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--autoplay-policy=user-gesture-required", "--remote-debugging-port=0", `--user-data-dir=${mkdtempSync(join(tmpdir(), "doum-web-"))}`, "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  const port = await new Promise((ok) => { let text = ""; chrome.stderr.on("data", (d) => { text += d; const m = text.match(/127\.0\.0\.1:(\d+)\/devtools/); if (m) ok(m[1]); }); });
  const tab = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === "page"), socket = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((ok) => (socket.onopen = ok));
  let id = 0; const waiting = new Map(), problems = [];
  socket.onmessage = ({ data }) => { const m = JSON.parse(data); if (m.id) { waiting.get(m.id)?.(m); waiting.delete(m.id); } if (m.method === "Runtime.exceptionThrown") problems.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text); if (m.method === "Log.entryAdded" && m.params.entry.level === "error") problems.push(`${m.params.entry.text} ${m.params.entry.url ?? ""}`); };
  const send = (method, params = {}) => new Promise((ok) => { waiting.set(++id, ok); socket.send(JSON.stringify({ id, method, params })); });
  const p = {
    sleep: (ms) => new Promise((ok) => setTimeout(ok, ms)),
    async eval(expression) { const r = (await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true, userGesture: true })).result; if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result.value; },
    async until(code, ms = 15000) { for (const end = Date.now() + ms; Date.now() < end; await p.sleep(80)) if (await p.eval(code)) return; problems.push(`never: ${code}`); },
    async shot(what) { const r = await send("Page.captureScreenshot", { format: "png" }); writeFileSync(`${shots}${name}-${what}.png`, Buffer.from(r.result.data, "base64")); },
    go: (n) => p.eval(`(() => { const s = document.querySelectorAll("main > section")[${n}]; scrollTo(0, s.offsetTop + s.offsetHeight / 2 - innerHeight / 2); })()`),
    problems,
  };
  try {
    for (const domain of ["Page", "Runtime", "Log"]) await send(`${domain}.enable`);
    await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 800 }); await send("Page.navigate", { url });
    await p.until(`document.documentElement?.dataset.stop === "0"`); if (await p.eval(`document.body.classList.contains("flat")`)) problems.push("no picture: WebGL did not start");
    if (await p.eval("document.documentElement.scrollWidth > innerWidth")) problems.push("wider than the screen");
    await walk(p);
  } catch (error) { problems.push(String(error)); }
  chrome.kill(); console.log(`${name}: ${problems.length ? problems.join("\n  ") : "fine"}`); return problems.length;
}
const look = async (p) => { await p.sleep(1500); await p.shot("0"); for (let n = 1; n < 7; n++) { await p.go(n); await p.until(`document.documentElement.dataset.stop === "${n}"`); await p.sleep(3200); await p.shot(String(n)); } };
const use = async (p) => {
  const press = (what) => p.eval(`document.querySelector(${JSON.stringify(what)}).click()`), says = (id) => `document.getElementById("${id}").textContent`;
  await p.go(2); await p.sleep(1500); await press("[data-answer=no]"); await p.until(`${says("question")}.includes("누르지 않았습니다")`); await press("#again"); await press("[data-answer=yes]"); await p.until(`${says("question")}.includes("보냈습니다")`); await p.sleep(1500); await p.shot("sent");
  await p.go(3); await p.sleep(3500); await press("#stop"); await p.until(`${says("stopped")}.includes("멈췄습니다")`); await p.shot("stopped");
  await p.go(4); await p.sleep(1500); await press("#four"); await p.until(`${says("lowest")}.includes("가게 둘")`); await p.sleep(600); await p.shot("lowest");
  await p.go(1); await p.sleep(1200); await press("[data-ask=sum]"); await p.sleep(5500); await p.shot("sum");
};
const roam = async (p) => {
  const press = (what) => p.eval(`document.querySelector(${JSON.stringify(what)}).click()`), says = (id) => `document.getElementById("${id}").textContent`;
  await p.eval("scrollTo(0, 0)"); await press("[data-look=mac]"); await p.until(`document.querySelector("[data-look=mac]").getAttribute("aria-pressed") === "true"`); await p.sleep(2500); await p.shot("mac"); await p.go(2); await p.sleep(2500); await p.shot("mac-chat"); await p.go(1); await p.sleep(900); await press("[data-ask=mail]"); await p.sleep(5200); await p.shot("mac-mail");
  // The tour goes on by itself, and ends when somebody scrolls.
  await p.eval("scrollTo(0, 0)"); await p.sleep(300); await press("#tour"); await p.until(`document.documentElement.dataset.stop === "1"`, 20000); await p.shot("tour"); await p.eval(`dispatchEvent(new WheelEvent("wheel"))`); await p.until(`${says("tour")} === "소리로 둘러보기"`); await p.until(`${says("caption")}.includes("비켰습니다")`);
};
const bad = await Promise.all([visit("wide", 1440, 900, look), visit("phone", 390, 844, look), visit("use", 1280, 800, use), visit("roam", 1280, 800, roam)]);
server.close(); process.exit(bad.some(Boolean) ? 1 : 0);
