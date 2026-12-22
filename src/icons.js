// Lucide (ISC), as pictures a canvas can draw in any colour.
import send from "lucide-static/icons/send.svg"; import search from "lucide-static/icons/search.svg"; import mail from "lucide-static/icons/mail.svg"; import table from "lucide-static/icons/table.svg"; import chat from "lucide-static/icons/message-square.svg"; import globe from "lucide-static/icons/globe.svg"; import note from "lucide-static/icons/notebook-pen.svg"; import folder from "lucide-static/icons/folder.svg"; import settings from "lucide-static/icons/settings.svg"; import wifi from "lucide-static/icons/wifi.svg"; import battery from "lucide-static/icons/battery-medium.svg"; import grid from "lucide-static/icons/layout-grid.svg"; import plus from "lucide-static/icons/plus.svg"; import smile from "lucide-static/icons/smile.svg"; import at from "lucide-static/icons/at-sign.svg"; import clip from "lucide-static/icons/paperclip.svg"; import left from "lucide-static/icons/chevron-left.svg"; import right from "lucide-static/icons/chevron-right.svg"; import again from "lucide-static/icons/rotate-cw.svg"; import lock from "lucide-static/icons/lock.svg"; import star from "lucide-static/icons/star.svg"; import inbox from "lucide-static/icons/inbox.svg"; import trash from "lucide-static/icons/trash-2.svg"; import file from "lucide-static/icons/file-text.svg"; import volume from "lucide-static/icons/volume-2.svg"; import up from "lucide-static/icons/chevron-up.svg"; import square from "lucide-static/icons/square.svg"; import x from "lucide-static/icons/x.svg"; import minus from "lucide-static/icons/minus.svg"; import mic from "lucide-static/icons/mic.svg";
const DRAWN = { send, search, mail, table, chat, globe, note, folder, settings, wifi, battery, grid, plus, smile, at, clip, left, right, again, lock, star, inbox, trash, file, volume, up, square, x, minus, mic };
const paths = {};
for (const [name, svg] of Object.entries(DRAWN)) {
  const doc = new DOMParser().parseFromString(svg, "image/svg+xml"), one = [];
  for (const e of doc.documentElement.children) {
    const n = (k, d = 0) => Number(e.getAttribute(k) ?? d), p = new Path2D();
    if (e.tagName === "path") p.addPath(new Path2D(e.getAttribute("d"))); else if (e.tagName === "circle") p.arc(n("cx"), n("cy"), n("r"), 0, 7); else if (e.tagName === "rect") p.roundRect(n("x"), n("y"), n("width"), n("height"), n("rx")); else if (e.tagName === "line") { p.moveTo(n("x1"), n("y1")); p.lineTo(n("x2"), n("y2")); }
    one.push(p);
  }
  paths[name] = one;
}
/** Draws one with its middle at x, y. */
export function icon(c, name, x, y, size, color, thick = 2) { c.save(); c.translate(x - size / 2, y - size / 2); c.scale(size / 24, size / 24); c.strokeStyle = color; c.lineWidth = thick; c.lineCap = c.lineJoin = "round"; for (const p of paths[name]) c.stroke(p); c.restore(); }
