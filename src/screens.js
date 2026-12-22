// What is on the windows: drawn on canvases, as the applications on a desktop would look.
export const WIDE = 1200, HIGH = 780;
const F = (size, weight = 500) => `${weight} ${size}px Paperlogy, sans-serif`;
const INK = "#15191e", QUIET = "#66717c", LINE = "#dbe0e4", BLUE = "#0a5fb4";

const box = (c, x, y, w, h, r, fill, line) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (line) { c.strokeStyle = line; c.lineWidth = 3; c.stroke(); } };
const text = (c, words, x, y, size, color = INK, weight = 500, align = "left") => { c.font = F(size, weight); c.fillStyle = color; c.textAlign = align; c.textBaseline = "middle"; c.fillText(words, x, y); };
const frame = (c, title) => { c.fillStyle = "#fff"; c.fillRect(0, 0, WIDE, HIGH); c.fillStyle = "#e9edf0"; c.fillRect(0, 0, WIDE, 84); for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(44 + i * 34, 42, 10, 0, 7); c.fillStyle = "#b9c2ca"; c.fill(); } text(c, title, WIDE / 2, 43, 32, "#3b444d", 800, "center"); };

export const LETTER = "토요일 아침 첫 기차로 강릉에 갑니다.\n바다가 보이는 자리를 두 개 잡아 두었어요.\n점심은 시장에서 먹고, 오후에는\n아무 계획도 세우지 않기로 했습니다.\n이번에는 정말로 쉬는 게 계획이니까요.";
export const ROWS = [["교통", 42000], ["식비", 186500], ["책", 38000], ["통신", 55000], ["운동", 60000], ["선물", 47500]];
export const SHOPS = [["가게 하나", 31900], ["가게 둘", 28500], ["가게 셋", 33000], ["가게 넷", 29900]];
const won = (n) => n.toLocaleString("ko-KR");

// Places on the windows where the pointer goes, in their pixels.
export const SPOTS = {
  field: [300, 688], send: [1062, 688], find: [420, 150], quote: [420, 386], sum: [1000, 712], price: [600, 470],
  row: (n) => [1000, 192 + n * 84],
};

const paint = {
  letter(c, s) {
    frame(c, "여행 편지");
    const lines = LETTER.slice(0, s.typed).split("\n");
    lines.forEach((line, i) => text(c, line, 110, 190 + i * 92, 46));
    c.font = F(46); const x = 110 + c.measureText(lines.at(-1)).width + 6;
    if (s.blink) { c.fillStyle = INK; c.fillRect(x, 162 + (lines.length - 1) * 92, 4, 56); }
  },
  chat(c, s) {
    frame(c, "대화방");
    c.fillStyle = "#f4f6f8"; c.fillRect(0, 84, WIDE, 520);
    const say = (words, y, mine) => { c.font = F(36); const w = c.measureText(words).width + 64, x = mine ? WIDE - 60 - w : 60; box(c, x, y, w, 80, 26, mine ? BLUE : "#fff", mine ? null : LINE); text(c, words, x + 32, y + 41, 36, mine ? "#fff" : INK); };
    say("오늘 회의 두 시 맞죠?", 130); say("자료는 다 준비됐어요", 236); if (s.sent) say(s.typed, 372, true);
    box(c, 50, 640, 900, 96, 22, "#fff", s.focus ? BLUE : LINE);
    const words = s.sent ? "" : s.typed; text(c, words || "메시지", 86, 689, 36, words ? INK : QUIET);
    box(c, 974, 640, 176, 96, 22, s.asks ? "#ffd84d" : BLUE); text(c, "전송", 1062, 690, 38, s.asks ? INK : "#fff", 800, "center");
  },
  mail(c, s) {
    frame(c, "메일");
    box(c, 50, 112, 1100, 78, 20, "#f4f6f8", s.query ? BLUE : LINE); text(c, s.query || "찾기", 86, 152, 34, s.query ? INK : QUIET);
    const rows = [["이현우", "주간 정리 보냅니다", "월"], ["한빛상사", "견적서 보내 드립니다", "화"], ["도서관", "빌린 책 돌려줄 날이에요", "화"], ["박지민", "사진 몇 장 골라 봤어요", "수"], ["관리실", "주차장 청소 안내", "목"]];
    rows.forEach(([who, what, day], i) => { const y = 218 + i * 110, hit = i === 1; if (s.found && hit) box(c, 50, y + 4, 1100, 102, 20, "#e3eefa", BLUE); const dim = s.found && !hit; text(c, who, 90, y + 55, 34, dim ? "#a9b2ba" : INK, 800); text(c, what, 330, y + 55, 34, dim ? "#a9b2ba" : INK); text(c, day, 1100, y + 55, 30, "#8b959f", 500, "right"); });
  },
  table(c, s) {
    frame(c, "이번 달 쓴 돈");
    ROWS.forEach(([what, n], i) => { const y = 150 + i * 84; if (i % 2 === 0) { c.fillStyle = "#f4f6f8"; c.fillRect(40, y, 1120, 84); } text(c, what, 90, y + 43, 38); if (i < s.filled) text(c, won(n), 1110, y + 43, 38, INK, 500, "right"); if (i === s.at) box(c, 760, y + 5, 370, 74, 14, null, BLUE); });
    c.fillStyle = INK; c.fillRect(40, 664, 1120, 4); text(c, "합계", 90, 712, 42, INK, 800);
    if (s.sum) text(c, won(ROWS.reduce((all, [, n]) => all + n, 0)), 1110, 712, 46, BLUE, 800, "right");
  },
  shop(c, s) {
    const [name, price] = SHOPS[s.n]; frame(c, name);
    box(c, 430, 130, 340, 250, 30, "#e3eefa"); c.save(); c.translate(600, 255); c.strokeStyle = BLUE; c.lineWidth = 14; c.lineCap = "round"; c.beginPath(); c.arc(0, 0, 66, Math.PI, 0); c.stroke(); box(c, -86, -8, 38, 72, 16, BLUE); box(c, 48, -8, 38, 72, 16, BLUE); c.restore();
    if (s.read) box(c, 360, 416, 480, 112, 26, s.best ? "#ffd84d" : "#e3eefa");
    text(c, `${won(price)}원`, 600, 474, 68, INK, 800, "center"); text(c, "헤드폰, 검정", 600, 590, 36, QUIET, 500, "center"); text(c, "모레 도착", 600, 650, 36, QUIET, 500, "center");
  },
};

export class Screen {
  constructor(kind, state = {}) {
    this.canvas = document.createElement("canvas"); this.canvas.width = WIDE; this.canvas.height = HIGH;
    this.kind = kind; this.state = { typed: kind === "letter" ? 0 : "", filled: 0, at: -1, ...state }; this.fresh = true; this.draw();
  }
  set(change) { for (const key in change) if (this.state[key] !== change[key]) { Object.assign(this.state, change); this.draw(); return; } }
  show(kind, state) { this.kind = kind; this.state = { typed: "", filled: 0, at: -1, ...state }; this.draw(); }
  draw() { paint[this.kind](this.canvas.getContext("2d"), this.state); this.fresh = true; }
}
