// What is on the screen: drawn, not photographed, after programs people have on a Mac and
// on Windows. The makers' marks are left out; the names are theirs.
import { icon } from "./icons.js";
export const WIDE = 1600, HIGH = 1040;
const F = (size, weight = 500) => `${weight} ${size}px Pretendard, Paperlogy, sans-serif`;
const INK = "#1d2126", QUIET = "#6b747d", LINE = "#dde1e5";
export const look = { mac: false, headphones: null, wall: {} };

const box = (c, x, y, w, h, r, fill, line, thick = 3) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (line) { c.strokeStyle = line; c.lineWidth = thick; c.stroke(); } };
const text = (c, words, x, y, size, color = INK, weight = 500, align = "left") => { c.font = F(size, weight); c.fillStyle = color; c.textAlign = align; c.textBaseline = "middle"; c.fillText(words, x, y); };
const bar = (c, x, y, w, h, fill) => { c.fillStyle = fill; c.fillRect(x, y, w, h); };
const BAR = 84;

/** The top of a window: three lights on a Mac, three signs on Windows. */
function frame(c, title, { fill = "#f3f3f3", ink = INK, mark = null, color = "#666", at = null } = {}) {
  bar(c, 0, 0, WIDE, HIGH, "#fff"); bar(c, 0, 0, WIDE, BAR, fill);
  if (look.mac) { ["#ff5f57", "#febc2e", "#28c840"].forEach((light, i) => { c.beginPath(); c.arc(46 + i * 42, 42, 14, 0, 7); c.fillStyle = light; c.fill(); }); if (title) text(c, title, at ?? WIDE / 2, 43, 31, ink, 700, at ? "left" : "center"); }
  else { if (mark) { box(c, 26, 22, 40, 40, 9, color); icon(c, mark, 46, 42, 27, "#fff"); } if (title) text(c, title, at ?? 86, 43, 29, ink); icon(c, "minus", 1380, 42, 30, ink, 1.6); icon(c, "square", 1465, 42, 25, ink, 1.6); icon(c, "x", 1550, 42, 33, ink, 1.6); }
}

export const LETTER = "토요일 아침 첫 기차로 강릉에 갑니다.\n바다가 보이는 자리를 두 개 잡아 두었어요.\n점심은 시장에서 먹고, 오후에는\n아무 계획도 세우지 않기로 했습니다.\n이번에는 정말로 쉬는 게 계획이니까요.";
export const ROWS = [["교통", 42000], ["식비", 186500], ["책", 38000], ["통신", 55000], ["운동", 60000], ["선물", 47500]];
export const SHOPS = [["가게 하나", 31900, "hana"], ["가게 둘", 28500, "dul"], ["가게 셋", 33000, "set"], ["가게 넷", 29900, "net"]];
const won = (n) => n.toLocaleString("ko-KR"), TOP = 304, ROW = 78;

// Places on the windows where the pointer goes, in their pixels.
export const SPOTS = { field: [900, 905], send: [1530, 968], away: [1000, 640], find: [620, 134], quote: [560, 416], sum: [1010, TOP + ROW * 7 + 44], price: [1180, 500], idle: [1240, 850], row: (n) => [1010, TOP + ROW * (n + 1) + 44] };

const paint = {
  letter(c, s) {
    let x = 70, y = 200;
    if (look.mac) { frame(c, "", { fill: "#fbfbfa" }); bar(c, 0, BAR, 400, HIGH, "#f4f3f1"); bar(c, 0, 0, 400, BAR, "#f4f3f1"); [46, 88, 130].forEach((at, i) => { c.beginPath(); c.arc(at, 42, 14, 0, 7); c.fillStyle = ["#ff5f57", "#febc2e", "#28c840"][i]; c.fill(); }); box(c, 20, 110, 360, 118, 16, "#fbd968"); text(c, "강릉 여행", 46, 148, 32, INK, 700); text(c, "토요일 아침 첫 기차로…", 46, 194, 25, "#6d5a1c"); [["장 볼 것", "우유, 달걀, 대파"], ["읽을 책", "도서관에 예약함"], ["이사 준비", "상자 열 개"]].forEach(([a, b], i) => { text(c, a, 46, 292 + i * 122, 32, INK, 700); text(c, b, 46, 338 + i * 122, 25, QUIET); bar(c, 46, 382 + i * 122, 334, 2, "#e3e1dd"); }); icon(c, "note", 1530, 42, 34, "#8a8a88"); text(c, "강릉 여행", 460, 160, 56, INK, 700); x = 460; y = 262; }
    else { frame(c, "", { fill: "#e9eef5" }); box(c, 20, 18, 420, 90, 14, "#fbfcfd"); icon(c, "file", 58, 48, 30, "#3a78c2"); text(c, "강릉 여행.txt", 90, 49, 29); icon(c, "x", 400, 48, 24, QUIET); icon(c, "plus", 478, 46, 28, QUIET); bar(c, 0, BAR, WIDE, 70, "#fbfcfd"); ["파일", "편집", "보기"].forEach((w, i) => text(c, w, 46 + i * 110, 120, 28)); bar(c, 0, 154, WIDE, 2, "#e6e9ed"); y = 226; bar(c, 0, 980, WIDE, 60, "#f7f8fa"); text(c, "100%", 1150, 1011, 25, QUIET); text(c, "UTF-8", 1440, 1011, 25, QUIET); }
    const lines = LETTER.slice(0, s.typed).split("\n"); lines.forEach((line, i) => text(c, line, x, y + i * 92, 48));
    c.font = F(48); if (s.blink) bar(c, x + c.measureText(lines.at(-1)).width + 5, y - 30 + (lines.length - 1) * 92, 4, 58, INK);
  },
  chat(c, s) {
    const deep = "#4a1d4d", side = "#5c2a60"; frame(c, "Slack", { fill: deep, ink: "#f3e9f4", mark: "chat", color: "#7c3a82" });
    bar(c, 0, BAR, 420, HIGH, side); text(c, "봄날 스튜디오", 36, 140, 36, "#fff", 700);
    [["# 공지", 0], ["# 회의", 1], ["# 디자인", 0], ["# 점심-뭐먹지", 0]].forEach(([w, on], i) => { if (on) box(c, 18, 204 + i * 68, 384, 60, 12, "#f4ebf5"); text(c, w, 40, 235 + i * 68, 31, on ? deep : "#e6d6e8", on ? 700 : 500); });
    text(c, "다이렉트 메시지", 40, 526, 25, "#c9aecb"); ["이현우", "박지민"].forEach((w, i) => { box(c, 40, 556 + i * 66, 42, 42, 9, ["#e8b04a", "#58a987"][i]); text(c, w[0], 61, 578 + i * 66, 24, "#fff", 700, "center"); text(c, w, 98, 578 + i * 66, 30, "#e6d6e8"); });
    text(c, "# 회의", 460, 132, 38, INK, 700); bar(c, 420, 178, WIDE, 2, LINE);
    const say = (who, color, when, words, y) => { box(c, 460, y, 72, 72, 14, color); text(c, who[0], 496, y + 38, 36, "#fff", 700, "center"); text(c, who, 556, y + 16, 31, INK, 700); c.font = F(31, 700); text(c, when, 572 + c.measureText(who).width, y + 18, 24, QUIET); text(c, words, 556, y + 62, 37); };
    say("이현우", "#e8b04a", "오후 1:12", "오늘 회의 두 시 맞죠?", 222); say("박지민", "#58a987", "오후 1:14", "자료는 다 준비됐어요", 362); if (s.sent) say("나", "#0a5fb4", "오후 1:20", s.typed, 502);
    box(c, 450, 836, 1120, 172, 18, "#fff", s.focus ? "#1d9bd1" : "#c4c8cc"); const words = s.sent ? "" : s.typed; text(c, words || "#회의에 메시지 보내기", 482, 890, 37, words ? INK : "#8a9198");
    ["plus", "smile", "at", "mic"].forEach((i, n) => icon(c, i, 496 + n * 62, 960, 32, QUIET)); box(c, 1476, 922, 82, 62, 12, s.asks ? "#ffd84d" : words ? "#007a5a" : "#dfe2e5"); icon(c, "send", 1517, 953, 34, s.asks ? INK : words ? "#fff" : "#9aa1a8", 2.3);
  },
  mail(c, s) {
    const blue = "#0f6cbd"; frame(c, look.mac ? "" : "Outlook", { fill: look.mac ? "#f6f6f6" : "#e8eff7", mark: "mail", color: blue });
    bar(c, 0, BAR, 330, HIGH, look.mac ? "#eceef0" : "#f3f6fa"); [["inbox", "받은 편지함"], ["send", "보낸 편지함"], ["file", "임시 보관함"], ["trash", "휴지통"]].forEach(([i, w], n) => { if (!n) box(c, 14, 206, 302, 66, 12, look.mac ? "#d4dade" : "#dbe9f7"); icon(c, i, 50, 240 + n * 76, 32, n ? QUIET : blue); text(c, w, 82, 241 + n * 76, 29, INK, n ? 500 : 700); });
    text(c, "메일", 34, 140, 38, INK, 700); box(c, 356, 100, 590, 68, 14, "#fff", s.query ? blue : "#c9cfd5"); icon(c, "search", 392, 134, 30, QUIET); text(c, s.query || "검색", 424, 135, 31, s.query ? INK : "#8a9198"); bar(c, 330, BAR, 2, HIGH, LINE); bar(c, 968, BAR, 2, HIGH, LINE);
    [["이현우", "주간 정리 보냅니다", "월"], ["한빛상사", "견적서 보내 드립니다", "화"], ["도서관", "책 돌려줄 날이에요", "화"], ["박지민", "사진 몇 장 골라 봤어요", "수"], ["관리실", "주차장 청소 안내", "목"]].forEach(([who, what, day], i) => { const y = 200 + i * 146, hit = i === 1, dim = s.found && !hit; if (s.found && hit) { box(c, 346, y + 4, 608, 136, 14, "#dcebfa"); box(c, 346, y + 14, 8, 116, 4, blue); } text(c, who, 380, y + 48, 33, dim ? "#b3bac1" : INK, 700); text(c, what, 380, y + 98, 30, dim ? "#b3bac1" : "#434b53"); text(c, day, 932, y + 48, 26, "#8b949c", 500, "right"); });
    if (s.found) { text(c, "견적서 보내 드립니다", 1010, 150, 40, INK, 700); text(c, "한빛상사", 1010, 214, 28, QUIET); ["안녕하세요.", "말씀하신 견적서를", "붙여 보냅니다."].forEach((w, i) => text(c, w, 1010, 316 + i * 56, 34)); box(c, 1010, 520, 500, 110, 16, "#f4f6f8", LINE); icon(c, "clip", 1056, 575, 38, blue); text(c, "견적서_12월.pdf", 1096, 576, 32, INK, 700); }
    else { icon(c, "mail", 1285, 500, 110, "#ccd3d9", 1.2); }
  },
  table(c, s) {
    const green = "#107c41"; frame(c, "12월 지출.xlsx - Excel", { fill: look.mac ? green : "#f3f3f3", ink: look.mac ? "#fff" : INK, mark: "table", color: green });
    bar(c, 0, BAR, WIDE, 70, "#f3f3f3"); ["홈", "삽입", "페이지 레이아웃", "수식", "데이터"].reduce((x, w, i) => { text(c, w, x, 119, 28, i ? "#434b53" : green, i ? 500 : 700); c.font = F(28, i ? 500 : 700); const l = c.measureText(w).width; if (!i) bar(c, x, 146, l, 5, green); return x + l + 50; }, 40);
    box(c, 20, 166, 150, 62, 8, "#fff", "#cfd4d8", 2); text(c, s.sum ? "B8" : `B${Math.max(0, s.at) + 2}`, 95, 198, 28, INK, 500, "center"); box(c, 186, 166, 1394, 62, 8, "#fff", "#cfd4d8", 2); text(c, "fx", 214, 197, 28, QUIET); text(c, s.sum ? "=SUM(B2:B7)" : s.at >= 0 && s.filled > s.at ? String(ROWS[s.at][1]) : "", 264, 198, 30);
    const left = [0, 90, 690, 1110, 1400, WIDE]; bar(c, 0, 244, WIDE, 60, "#eef0f1"); bar(c, 0, 244, 90, HIGH, "#eef0f1"); ["A", "B", "C", "D"].forEach((w, i) => { if (i === 1) bar(c, left[2], 244, 420, 60, "#d3e8db"); text(c, w, (left[i + 1] + left[i + 2]) / 2, 275, 28, "#4d555c", 500, "center"); });
    for (let n = 0; n <= 9; n++) { const y = TOP + n * ROW; bar(c, 0, y, WIDE, 2, LINE); if (n < 9) text(c, String(n + 1), 45, y + 40, 27, "#4d555c", 500, "center"); } left.forEach((x) => bar(c, x, 244, 2, HIGH, LINE));
    bar(c, 92, TOP + 2, 1016, ROW - 2, "#e4f1e9"); text(c, "항목", 116, TOP + 41, 34, INK, 700); text(c, "금액", 1084, TOP + 41, 34, INK, 700, "right");
    ROWS.forEach(([what, n], i) => { const y = TOP + ROW * (i + 1) + 41; text(c, what, 116, y, 36); if (i < s.filled) text(c, won(n), 1084, y, 36, INK, 500, "right"); });
    text(c, "합계", 116, TOP + ROW * 7 + 41, 37, INK, 700); if (s.sum) text(c, won(ROWS.reduce((all, [, n]) => all + n, 0)), 1084, TOP + ROW * 7 + 41, 40, green, 700, "right");
    const cell = s.sum ? 7 : s.at + 1; if (s.at >= 0 || s.sum) { box(c, 692, TOP + ROW * cell + 2, 418, ROW - 2, 0, null, green, 6); bar(c, 1102, TOP + ROW * (cell + 1) - 8, 16, 16, green); }
  },
  shop(c, s) {
    const [name, price, host] = SHOPS[s.n]; frame(c, "", { fill: "#dee3e9" }); const x = look.mac ? 180 : 20; box(c, x, 14, 420, 90, 18, "#fff"); box(c, x + 24, 28, 32, 32, 16, "#0a5fb4"); text(c, name, x + 72, 45, 28); icon(c, "x", x + 384, 44, 23, QUIET); icon(c, "plus", x + 460, 44, 28, QUIET);
    bar(c, 0, BAR, WIDE, 84, "#fff"); ["left", "right", "again"].forEach((i, n) => icon(c, i, 46 + n * 62, 126, 32, n === 1 ? "#b9c0c6" : "#4d555c")); box(c, 220, 96, 1290, 60, 30, "#eef1f5"); icon(c, "lock", 258, 126, 24, "#4d555c"); text(c, `${host}.example/headphones`, 288, 127, 28); icon(c, "star", 1470, 126, 28, "#4d555c"); bar(c, 0, 168, WIDE, 2, LINE);
    if (look.headphones) c.drawImage(look.headphones, 70, 280, 700, (700 * look.headphones.height) / look.headphones.width);
    text(c, "무선 헤드폰, 검정", 840, 340, 48, INK, 700); text(c, "별점 4.6  후기 218개", 840, 408, 30, QUIET); if (s.read) box(c, 816, 446, 520, 130, 24, s.best ? "#ffd84d" : "#dcebfa"); text(c, `${won(price)}원`, 840, 514, 88, INK, 800); text(c, "무료 배송, 모레 도착", 840, 626, 33, QUIET); box(c, 840, 690, 330, 92, 16, "#1d2126"); text(c, "장바구니", 1005, 737, 36, "#fff", 700, "center");
  },
};

/** The desktop itself, with what is running along its edge. */
export function desk(canvas) {
  const c = canvas.getContext("2d"), W = canvas.width, H = canvas.height, wall = look.wall[look.mac ? "coast" : "meadow"]; if (wall) c.drawImage(wall, 0, 0, W, H); else bar(c, 0, 0, W, H, "#6fa8dc");
  const apps = [["folder", "#4aa3e8"], ["note", "#e0a92e"], ["chat", "#6b2f70"], ["mail", "#0f6cbd"], ["table", "#107c41"], ["globe", "#d2564a"], ["settings", "#6b747d"]];
  if (look.mac) {
    bar(c, 0, 0, W, 44, "#ffffffb8"); ["메모", "파일", "편집", "보기", "윈도우", "도움말"].reduce((x, w, i) => { text(c, w, x, 23, 23, INK, i ? 500 : 800); c.font = F(23, i ? 500 : 800); return x + c.measureText(w).width + 34; }, 40); icon(c, "battery", W - 300, 22, 32, INK); icon(c, "wifi", W - 246, 22, 27, INK); text(c, "12월 22일  오후 1:20", W - 24, 23, 23, INK, 600, "right");
    const w = apps.length * 96 + 24, x = (W - w) / 2; box(c, x, H - 122, w, 108, 30, "#ffffff8c", "#ffffffb0", 2); apps.forEach(([i, color], n) => { box(c, x + 20 + n * 96, H - 108, 80, 80, 20, color); icon(c, i, x + 60 + n * 96, H - 68, 46, "#fff"); });
  } else {
    bar(c, 0, H - 84, W, 84, "#f1f5f9ec"); const w = (apps.length + 1) * 78, x = (W - w) / 2; [["grid", "#0f6cbd"], ...apps].forEach(([i, color], n) => { box(c, x + n * 78 + 10, H - 71, 58, 58, 13, color); icon(c, i, x + n * 78 + 39, H - 42, 34, "#fff"); if (n > 1 && n < 7) box(c, x + n * 78 + 28, H - 9, 22, 5, 3, "#0f6cbd"); });
    icon(c, "up", W - 290, H - 42, 26, INK); icon(c, "wifi", W - 246, H - 42, 26, INK); icon(c, "volume", W - 204, H - 42, 26, INK); text(c, "오후 1:20", W - 24, H - 57, 22, INK, 500, "right"); text(c, "2026-12-22", W - 24, H - 28, 22, INK, 500, "right");
  }
}

export class Screen {
  constructor(kind, state = {}) { this.canvas = document.createElement("canvas"); this.canvas.width = WIDE; this.canvas.height = HIGH; this.kind = kind; this.state = { typed: kind === "letter" ? 0 : "", filled: 0, at: -1, ...state }; this.draw(); }
  set(change) { for (const key in change) if (this.state[key] !== change[key]) { Object.assign(this.state, change); this.draw(); return; } }
  show(kind, state) { this.kind = kind; this.state = { typed: "", filled: 0, at: -1, ...state }; this.draw(); }
  draw() { paint[this.kind](this.canvas.getContext("2d"), this.state); this.fresh = true; }
}
