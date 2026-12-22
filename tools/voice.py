"""Makes public/voice/*.mp3 from lines.json, on this computer.

    pip install voxcpm soundfile
    python tools/voice.py [NAME ...]      only these; without names, those not made yet

The voices are synthetic: VoxCPM2 (Apache-2.0) made both up from a description, and
voices/guide.wav and voices/person.wav keep them the same from line to line. Nobody was
recorded. Without a graphics card a line takes some minutes.
"""
import json, os, pathlib, sys, time
import numpy as np, soundfile as sf

root = pathlib.Path(__file__).parent.parent
raw = root / "voices/raw"
raw.mkdir(parents=True, exist_ok=True)
lines = json.loads((root / "lines.json").read_text())
wanted = sys.argv[1:] or [name for name in lines if not (raw / f"{name}.wav").exists()]
if wanted:
    import torch
    from voxcpm import VoxCPM

    torch.set_num_threads(int(os.environ.get("THREADS", "10")))
    model = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False)
    rate = model.tts_model.sample_rate
for name in wanted:
    role, text = lines[name]
    begun = time.time()
    wav = model.generate(text=text, reference_wav_path=str(root / f"voices/{role}.wav"), cfg_value=2.0, inference_timesteps=10)
    sf.write(raw / f"{name}.wav", wav, rate)
    print(name, round(len(wav) / rate, 1), "s in", round(time.time() - begun), flush=True)

lengths = {}
for name in lines:
    if not (raw / f"{name}.wav").exists():
        continue
    wav, rate = sf.read(raw / f"{name}.wav")
    loud = np.flatnonzero(np.abs(wav) > 0.006)
    wav = wav[max(0, loud[0] - rate // 30) : loud[-1] + rate // 8]
    # As loud as each other by ear, not by the highest peak.
    parts = wav[: len(wav) // 1024 * 1024].reshape(-1, 1024)
    power = np.sqrt((parts**2).mean(1))
    wav = wav * min(0.12 / power[power > 0.01].mean(), 0.95 / np.abs(wav).max())
    wav[-rate // 20 :] *= np.linspace(1, 0, len(wav[-rate // 20 :]))
    sf.write(root / f"public/voice/{name}.mp3", wav, rate, format="MP3", bitrate_mode="VARIABLE", compression_level=0.45)
    lengths[name] = round(len(wav) / rate, 2)
if len(lengths) == len(lines):
    (root / "src/lengths.json").write_text(json.dumps(lengths, indent=1) + "\n")
