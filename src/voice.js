// The voices. Nothing is heard before the person presses something, and all of it can be off.
import lines from "../lines.json";
import lengths from "./lengths.json";

const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
export class Voice {
  constructor(caption) { this.on = true; this.caption = caption; this.turn = 0; this.kept = new Map(); }
  async open() {
    if (this.audio) return void this.audio.resume?.().catch(() => {});
    const Audio = window.AudioContext ?? window.webkitAudioContext; if (!Audio) return;
    this.audio = new Audio(); this.gain = this.audio.createGain(); this.ears = this.audio.createAnalyser(); this.ears.fftSize = 512; this.heard = new Uint8Array(512);
    this.gain.connect(this.ears).connect(this.audio.destination); this.gain.gain.value = this.on ? 1 : 0;
  }
  set(on) { this.on = on; if (this.gain) this.gain.gain.value = on ? 1 : 0; }
  async load(name) { if (!this.kept.has(name)) this.kept.set(name, fetch(`voice/${name}.mp3`).then((r) => { if (!r.ok) throw new Error(name); return r.arrayBuffer(); }).then((data) => this.audio.decodeAudioData(data)).catch(() => { this.kept.delete(name); return null; })); return this.kept.get(name); }
  /** Says a line, with its words on the screen. True if nothing broke in. */
  async say(name) {
    this.hush(); const turn = this.turn, [who, words] = lines[name], [b, span] = this.caption.children;
    await this.open(); const sound = this.audio ? await Promise.race([this.load(name), wait(2500)]) : null; if (turn !== this.turn) return false;
    b.textContent = who === "guide" ? "안내" : "나"; span.textContent = words; this.caption.hidden = false;
    if (sound) { this.source = this.audio.createBufferSource(); this.source.buffer = sound; this.source.connect(this.gain); this.source.start(); }
    await wait(lengths[name] * 1000 + 150); if (turn !== this.turn) return false;
    this.caption.hidden = true; return true;
  }
  hush() { this.turn++; try { this.source?.stop(); } catch { /* it was over */ } this.source = null; this.caption.hidden = true; }
  level() { if (!this.source || !this.on) return 0; this.ears.getByteTimeDomainData(this.heard); let all = 0; for (const v of this.heard) all += (v - 128) ** 2; return Math.min(1, Math.sqrt(all / this.heard.length) / 32); }
}
