"""Fit a music track to a length and, if a video is given, lay it under a copy of the video.

python add-music.py TRACK OUT (--video VIDEO | --seconds N) [--join FROM:BACK ...] [--gain -6]
Each --join plays up to FROM, then goes on from BACK, so the part between them repeats. The join is moved
onto the nearest strong beat. What is still missing is made up by a small change of tempo at the same pitch.
"""
import argparse, os, subprocess, tempfile, wave
import numpy as np
p = argparse.ArgumentParser(); p.add_argument("track"); p.add_argument("out"); p.add_argument("--video"); p.add_argument("--seconds", type=float)
p.add_argument("--join", action="append", default=[]); p.add_argument("--gain", type=float, default=-6); a = p.parse_args()
run = lambda *c: subprocess.run(c, check=True, capture_output=True, text=True).stdout
target = a.seconds or float(run("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", a.video))
tmp = tempfile.mkdtemp(); src, mix = os.path.join(tmp, "a.wav"), os.path.join(tmp, "b.wav")
run("ffmpeg", "-v", "error", "-y", "-i", a.track, "-ar", "44100", "-ac", "2", src)
w = wave.open(src); sr = w.getframerate(); x = np.frombuffer(w.readframes(-1), np.int16).reshape(-1, 2) / 32768.0; m = x.mean(1)
loud = np.where(np.abs(m) > 0.004)[0]; x = x[: loud[-1] + 1]

def onsets(s, e, hop=64, n=1024):
    fr = np.lib.stride_tricks.sliding_window_view(m[int(s * sr):int(e * sr)], n)[::hop]
    level = np.log1p(50 * np.abs(np.fft.rfft(fr * np.hanning(n), axis=1)))
    o = np.maximum(np.diff(level, axis=0), 0).sum(1); return o - o.mean()

f = int(0.12 * sr) // 2 * 2; th = np.linspace(0, np.pi / 2, f)[:, None]; parts, at, fade = [], 0, None
for j in a.join:
    start, back = map(float, j.split(":")); near = onsets(back - 4, back + 4); best = (-2, 0)
    for d in np.arange(-0.12, 0.1201, 0.0015):
        o = onsets(start + d - 4, start + d + 4); k = min(len(o), len(near)); best = max(best, (np.corrcoef(near[:k], o[:k])[0, 1], d))
    if best[0] < 0.5: print("  weak match: listen to this join, or try another place")
    lag = start - back + best[1]; o = onsets(back - 1.5, back + 1.5); y = back - 1.5 + (np.argmax(o) * 64 + 512) / sr - 0.04
    s, b = int((y + lag) * sr), int(y * sr)
    seg = x[at:s - f // 2]; parts += [seg if fade is None else seg, x[s - f // 2:s + f // 2] * np.cos(th) + x[b - f // 2:b + f // 2] * np.sin(th)]; at = b + f // 2
    print(f"join at {y + lag:.2f}, back to {y:.2f}, beat match {best[0]:.2f}")
parts.append(x[at:]); mixdown = np.vstack(parts); length = len(mixdown) / sr
o = wave.open(mix, "wb"); o.setnchannels(2); o.setsampwidth(2); o.setframerate(sr); o.writeframes((np.clip(mixdown, -1, 1) * 32767).astype("<i2").tobytes()); o.close()
tempo = length / (target - 1); print(f"music {length:.1f}s for {target:.1f}s: tempo x{tempo:.3f}")
if not 0.95 < tempo < 1.05: raise SystemExit("That change of tempo would be heard. Add or change a --join.")
af = f"rubberband=tempo={tempo:.5f},volume={a.gain}dB,afade=t=in:d=0.3,afade=t=out:st={target - 1.2:.2f}:d=1.2,apad"
cmd = ["ffmpeg", "-v", "error", "-y"] + (["-i", a.video] if a.video else []) + ["-i", mix]
cmd += ["-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart"] if a.video else ["-b:a", "192k"]
run(*cmd, "-af", af, "-t", f"{target:.3f}", a.out)
