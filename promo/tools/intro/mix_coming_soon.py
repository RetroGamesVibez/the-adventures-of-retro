# Mixes narration, music cues and SFX for the intro (48 kHz stereo) -> mix.wav
import subprocess, numpy as np
SR, DUR = 48000, 97.0
N = int(SR * DUR)
def load(f):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
def place(bus, a, t, gain=1.0, src0=0.0, length=None, fin=0.0, fout=0.0):
    a = a[int(src0 * SR):]
    if length: a = a[:int(length * SR)]
    a = a * gain
    if fin > 0: n = min(len(a), int(fin * SR)); a[:n] *= np.linspace(0, 1, n)[:, None]
    if fout > 0: n = min(len(a), int(fout * SR)); a[-n:] *= np.linspace(1, 0, n)[:, None]
    i = int(t * SR); j = min(N, i + len(a)); bus[i:j] += a[:j - i]
mus, sfx, vo = np.zeros((N, 2), np.float32), np.zeros((N, 2), np.float32), np.zeros((N, 2), np.float32)
M = 'mus/'
# music cues
place(mus, load(M + 'wonder.wav'), 0.0, 0.55, length=25.0, fin=1.5, fout=0.06)
place(mus, load(M + 'villain.wav'), 26.8, 0.6, length=23.4, fin=1.6, fout=1.2)
place(mus, load(M + 'ominous.wav'), 49.2, 0.7, length=14.4, fin=1.0, fout=1.2)
place(mus, load(M + 'hope.wav'), 63.2, 0.42, length=5.9, fin=0.6, fout=0.5)
place(mus, load(M + 'hero.wav'), 70.0, 0.62, length=27.0, fin=0.4, fout=2.4)
# sound effects
for f, t, g in [('scratch', 24.95, 0.8), ('glitch', 25.05, 0.7), ('glitch', 26.9, 0.4), ('glitch', 28.2, 0.35), ('boom', 29.0, 0.75),
                ('tick', 49.4, 0.35), ('boom', 50.2, 0.8), ('sparkle', 64.0, 0.9), ('whoosh', 68.65, 0.5), ('whoosh', 70.65, 0.5),
                ('whoosh', 72.65, 0.5), ('riser', 70.8, 0.6), ('boom', 75.0, 0.6), ('impact', 86.4, 0.9)]:
    place(sfx, load(M + f + '.mp3'), t, g)
# narration
for n, t in [('n01', 1.0), ('n02', 12.6), ('n03', 20.9), ('n04', 29.5), ('n05', 39.3), ('n06', 49.85), ('n07', 64.0), ('n08', 69.2), ('n09', 75.4), ('n10', 83.8)]:
    place(vo, load('vo_cs/d/n10cs.wav' if n == 'n10' else f'vo/d/{n}.wav'), t, 1.0)
# duck music under the voice (smoothed envelope, -9 dB when talking)
env = np.abs(vo).max(axis=1)
def ma(x, k):
    c = np.cumsum(np.concatenate([np.zeros(k // 2 + 1), x, np.zeros(k)])); return ((c[k:] - c[:-k]) / k)[:len(x)]
env = ma(env, int(0.03 * SR))
talk = (env > 0.02).astype(np.float32)
talk = ma(talk, int(0.35 * SR))
duck = 1 - 0.65 * np.clip(talk * 1.5, 0, 1)
mix = mus * duck[:, None] + sfx + vo * 1.15
peak = np.abs(mix).max(); print('peak before', peak)
mix = mix * 0.72; mix = np.tanh(mix * 1.1) / np.tanh(1.1)   # soft limiter
mix.astype(np.float32).tofile('mix_cs.f32')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', 'mix_cs.f32', '-af', 'loudnorm=I=-14:TP=-1.0:LRA=11', '-ar', str(SR), 'mix_cs.wav'], check=True)
print('ok')
