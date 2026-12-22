// Makes site/ from src/ and public/. WAITLIST_URL is where people sign up; without it the
// page says that this is not open yet. SITE_URL is where the page will be.
import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { build, context } from "esbuild";
const join = process.env.WAITLIST_URL ?? "", site = (process.env.SITE_URL ?? "").replace(/\/*$/, "/").replace(/^\/$/, "");
if (join && !/^https:\/\/[^\s"'<>]+$/.test(join)) throw new Error("WAITLIST_URL must be an https address");
const at = (path) => new URL(`../${path}`, import.meta.url);
mkdirSync(at("site"), { recursive: true }); cpSync(at("public"), at("site"), { recursive: true });
const page = readFileSync(at("index.html"), "utf8")
  .replaceAll("{{site}}", site).replace("{{music}}", "Snabisch, Cat caffe")
  .replace("{{join-small}}", join ? `<a class="button" href="${join}">위시리스트 남기기</a>` : "")
  .replace("{{join}}", join ? `<p>도움에게 시키고 싶은 일을 남겨 주세요. 먼저 써 보고 싶은 분께는 차례로 연락드립니다.</p><a class="button main" href="${join}">위시리스트 남기기</a><p class="small">GitHub 계정이 필요하고, 누구나 볼 수 있는 글로 올라갑니다.</p>` : "<p>먼저 써 보실 분을 곧 모십니다. 위시리스트는 이 자리에서 받습니다.</p>");
writeFileSync(at("site/index.html"), page); cpSync(at("src/style.css"), at("site/style.css"));
const how = { entryPoints: [at("src/main.js").pathname], outfile: at("site/main.js").pathname, bundle: true, minify: true, format: "esm", target: "es2022", legalComments: "eof", loader: { ".svg": "text" } };
if (process.argv.includes("--serve")) { const c = await context(how); await c.watch(); const { port } = await c.serve({ servedir: at("site").pathname, host: "127.0.0.1", port: 8470 }); console.log(`http://127.0.0.1:${port}/`); }
else await build(how);
