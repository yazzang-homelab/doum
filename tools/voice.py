"""Makes public/voice/*.mp3 from lines.json, on this computer.

    pip install supertonic soundfile
    python tools/voice.py [GUIDE [PERSON]]

The voices are synthetic (Supertonic 3, model under OpenRAIL-M), and the page says so.
"""
import json, pathlib, sys
import numpy as np, soundfile as sf
from supertonic import TTS

root = pathlib.Path(__file__).parent.parent
who = dict(zip(["guide", "person"], (sys.argv[1:] + ["F2", "M4"][len(sys.argv) - 1:])[:2]))
tts = TTS(auto_download=True)
styles = {role: tts.get_voice_style(voice_name=name) for role, name in who.items()}
lengths = {}
for name, (role, text) in json.loads((root / "lines.json").read_text()).items():
    wav, _ = tts.synthesize(text, voice_style=styles[role], lang="ko", total_steps=8, speed=0.95)
    wav = np.asarray(wav).squeeze().astype("float32")
    loud = np.flatnonzero(np.abs(wav) > 0.004)
    wav = wav[max(0, loud[0] - 1200): loud[-1] + 5000]
    wav = wav / np.abs(wav).max() * 0.85
    wav[-2000:] *= np.linspace(1, 0, 2000)
    sf.write(root / f"public/voice/{name}.mp3", wav, tts.sample_rate, format="MP3", bitrate_mode="VARIABLE", compression_level=0.55)
    lengths[name] = round(len(wav) / tts.sample_rate, 2)
(root / "src/lengths.json").write_text(json.dumps(lengths, indent=1) + "\n")
print(lengths)
