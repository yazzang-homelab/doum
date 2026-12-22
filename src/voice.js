// The voices. Nothing is heard before the person presses something, and all of it can be off.
import lines from "../lines.json";
import lengths from "./lengths.json";

const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const ALONE = .3, QUIET = .09;
export class Voice {
  constructor(caption) { this.on = true; this.caption = caption; this.turn = 0; this.kept = new Map(); }
  async open() {
    if (this.audio) return void this.audio.resume?.().catch(() => {});
    const Audio = window.AudioContext ?? window.webkitAudioContext; if (!Audio) return;
    this.audio = new Audio(); this.gain = this.audio.createGain(); this.ears = this.audio.createAnalyser(); this.ears.fftSize = 512; this.heard = new Uint8Array(512);
    this.gain.connect(this.ears).connect(this.audio.destination);
    // The music is heard only after the first voice was asked for, and steps back for it.
    this.song = new window.Audio("music/cat-caffe.mp3"); this.song.loop = true; this.under = this.audio.createGain(); this.under.gain.value = 0; this.audio.createMediaElementSource(this.song).connect(this.under).connect(this.audio.destination);
    document.addEventListener("visibilitychange", () => (document.hidden ? this.song.pause() : this.playing && this.song.play().catch(() => {}))); this.gain.gain.value = this.on ? 1 : 0;
  }
  set(on) { this.on = on; if (this.gain) this.gain.gain.value = on ? 1 : 0; if (this.playing) this.music(this.source ? QUIET : ALONE); }
  /** The music goes with the tour. */
  begin() { if (this.song) { this.playing = true; this.music(ALONE); } }
  rest() { if (!this.playing) return; this.playing = false; this.under.gain.setTargetAtTime(0, this.audio.currentTime, .6); setTimeout(() => this.playing || this.song.pause(), 3000); }
  /** How loud it is from now on. */
  music(loud) { if (this.song.paused && this.on && !document.hidden) this.song.play().catch(() => {}); this.under.gain.setTargetAtTime(this.on ? loud : 0, this.audio.currentTime, .35); }
  async load(name) { if (!this.kept.has(name)) this.kept.set(name, fetch(`voice/${name}.mp3`).then((r) => { if (!r.ok) throw new Error(name); return r.arrayBuffer(); }).then((data) => this.audio.decodeAudioData(data)).catch(() => { this.kept.delete(name); return null; })); return this.kept.get(name); }
  /** Says a line, with its words on the screen. True if nothing broke in. */
  async say(name) {
    this.hush(); const turn = this.turn, [who, words] = lines[name], [b, span] = this.caption.children;
    await this.open(); const sound = this.audio ? await Promise.race([this.load(name), wait(2500)]) : null; if (turn !== this.turn) return false;
    b.textContent = who === "guide" ? "도움" : "나"; span.textContent = words; this.caption.hidden = false;
    if (this.playing) this.music(QUIET);
    if (sound) { this.source = this.audio.createBufferSource(); this.source.buffer = sound; this.source.connect(this.gain); this.source.start(); }
    await wait(lengths[name] * 1000 + 150); if (turn !== this.turn) return false;
    this.caption.hidden = true; this.source = null; if (this.playing) this.music(ALONE); return true;
  }
  hush() { this.turn++; try { this.source?.stop(); } catch { /* it was over */ } this.source = null; this.caption.hidden = true; if (this.playing) this.music(ALONE); }
  level() { if (!this.source || !this.on) return 0; this.ears.getByteTimeDomainData(this.heard); let all = 0; for (const v of this.heard) all += (v - 128) ** 2; return Math.min(1, Math.sqrt(all / this.heard.length) / 32); }
}
