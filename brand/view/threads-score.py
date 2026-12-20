"""Original stereo score and UI foley. 28 frames per beat at 60 fps.

Run with Python, numpy and scipy. No samples or external recordings.
"""
import sys
import wave
from pathlib import Path

import numpy as np
from scipy import signal

RATE = 48000
BEAT = 28 / 60
COUNT = 40
rng = np.random.default_rng(1047)
mix = np.zeros((round(COUNT * BEAT * RATE), 2))
tau = 2 * np.pi


def clock(duration):
    return np.arange(round(duration * RATE)) / RATE


def put(beat, sound, pan=0, echo=0):
    for tap in range(4 if echo else 1):
        start = round((beat + tap * .75) * RATE * BEAT)
        n = min(len(sound), len(mix) - start)
        if n <= 0:
            break
        p = pan if tap == 0 else .77 * (-1) ** tap
        mix[start:start+n] += sound[:n, None] * np.sqrt([1-p, 1+p]) * echo**tap


def noise(t, lo, hi):
    sos = signal.butter(2, [lo, hi], btype="bandpass", fs=RATE, output="sos")
    return signal.sosfilt(sos, rng.normal(size=len(t)))


def hz(note):
    return 440 * 2 ** ((note - 69) / 12)


def gate(t, length, attack=.004, release=.04):
    return (1 - np.exp(-t / attack)) * np.clip((length - t) / release, 0, 1)


def pump(t, beat):
    phase = (t + beat * BEAT) % BEAT
    return .15 + .85 * np.minimum(phase / .145, 1) ** 1.7


def kick(b, vel):
    t = clock(.40)
    phase = tau * (46.25*t + 1.58*(1-np.exp(-t*51)) + .28*(1-np.exp(-t*480)))
    body = np.sin(phase) * np.exp(-t*9.8)
    put(b, vel * (.91 * np.tanh(body*2.35) + .29 * noise(t, 1400, 8000) * np.exp(-t*350)) * gate(t, .40, .00012))


def clap(b, vel):
    t = clock(.24)
    for p in [-.48, .48]:
        env = sum(np.where(t >= offset, np.exp(-(t-offset)*300), 0) for offset in (.0, .009, .019))
        env += np.where(t >= .027, .93*np.exp(-(t-.027)*25), 0)
        put(b-.04, noise(t, 900, 10500) * env * .33 * vel, p)
    put(b, .32 * vel * np.sin(tau*193*t + 3*(1-np.exp(-t*130))) * np.exp(-t*31))


def hat(b, vel, long=False):
    t = clock(.21 if long else .07)
    put(b, vel * noise(t, 6700, 17100) * np.exp(-t*(23 if long else 87)) * gate(t, t[-1], .0004, .01), rng.uniform(-.52,.52))


def bass(b, note, length, vol):
    t = clock(length * BEAT)
    phase = tau * hz(note)*t + .14*(1 - np.exp(-t*180))
    tone = np.sin(phase) + .36*np.sin(2*phase) + .17*np.sin(3*phase) + .15*np.sin(5*phase)*np.exp(-t*15)
    put(b, vol*np.tanh(tone*1.6)*gate(t, length*BEAT, .004, .027)*pump(t,b))


def key(b, note, vol, length, pan=0, bright=False):
    t = clock(length * BEAT)
    phase = tau * hz(note) * t
    env = np.exp(-t*(6 if bright else 2.8))
    mod = (1.7 if bright else .65)*np.exp(-t*18)*np.sin(phase*2.002)
    sound = np.sin(phase + mod) + .38*np.sin(phase*1.004) + .23*np.sin(phase*1.997 + mod)
    put(b, sound * env * vol * gate(t, t[-1], .0018, .08) * pump(t,b), pan, .27 if bright else .19)


def sweep(end, beats, vol):
    t = clock(beats * BEAT)
    a = t / t[-1]
    for p in (-.8, .8):
        s = noise(t, 400, 2600)*(1-a) + noise(t, 3800, 11800)*a*.38
        put(end-beats, vol*s*a**2.5*gate(t, t[-1], .1, .025), p)
        put(end, vol*.46*s[::-1]*np.exp(-t*6), -p)


def click(b, pitch, vol, pan=0):
    t = clock(.063)
    put(b, vol * (noise(t, 1700, 12500) + .54*np.sin(tau*pitch*t)) * np.exp(-t*119), pan)


# Dmaj9, E6, F#m9, Amaj9. The second cycle opens out on the reveal.
chords = [(26,[57,61,64,66]), (28,[56,59,61,66]), (30,[57,61,64,68]), (33,[56,59,61,64])]
for bar, harmony in enumerate([0,1,2,3,0,1,2,3,0,2]):
    start = 4 * bar
    root, chord = chords[harmony]
    quiet = bar in (1, 6, 9)
    for j, note in enumerate(chord):
        key(start+.014*j, note, .105 if quiet else .08, 3.8, (j-1.5)*.43)
        if not quiet:
            for off in (1.5, 2.75, 3.5):
                key(start+off, note, .052, .46, (1.5-j)*.45)
    if quiet:
        bass(start, root, 2.6, .31)
    else:
        for off, length, interval in [(0,.69,0),(.77,.24,12),(1.26,.56,0),(2,.66,0),(2.74,.25,7),(3.25,.48,0),(3.76,.22,12)]:
            bass(start+off, root+interval, length, .46)
    for i in range(4):
        b = start+i
        if i == 0 or (not quiet and b not in (15, 23, 35)) or b in (6,26):
            kick(b, 1 if i == 0 else .84)
        if not quiet and i%2:
            clap(b,.92)
        if bar < 9:
            hat(b+.5,.11 if quiet else .21, not quiet)
            hat(b+.274,.068)
            hat(b+.77,.078)
    if bar in (1,3,5,6,8):
        for j in range(4):
            hat(start+3+j/4,.074+.033*j)
    if bar in (2,4,7):
        kick(start+2.75,.54)
    # Short, syncopated glass motif with a different answer every other bar.
    melody = [(0,2),(.75,1),(1.5,0),(2.25,1),(2.75,2),(3.5,3)] if bar%2 == 0 else [(0,3),(.5,2),(1.25,1),(2.5,0),(3.5,1)]
    if bar == 9:
        melody = [(0,2),(.5,1),(1,0)]
    for offset, step in melody:
        key(start+offset, chord[step]+12, .067 if quiet else .117, 1.54, .2*(step-1.5), True)

for end, length, volume in [(2,.52,.23),(4,.86,.37),(8,1.9,.48),(12,.66,.23),(16,1,.43),(20,.68,.27),(24,1.15,.48),(28,.68,.32),(32,.98,.34),(36,1.6,.45)]:
    sweep(end, length, volume)
for j in range(19):
    click(4.43 + j*.112, rng.uniform(380,920), .16, rng.uniform(-.32,.32))
for b in (7.43, 13.52, 14.49, 26.93):
    click(b, 720, .53)
    click(b+.092, 1180, .38)
for b in (8, 27.23, 36):
    for j, note in enumerate((73,78,80)):
        key(b+.125*j, note, .14, 2.4, -.2+.2*j, True)

# Low diffusion stereo tail, soft saturation and headroom for AAC.
dry = mix.copy()
for delay in (.041,.059,.071,.097,.133,.177,.239,.301):
    n = round(RATE*delay)
    mix[n:] += dry[:-n,::-1] * .052*np.exp(-delay*5)
mix = signal.sosfilt(signal.butter(2, 29, "highpass", fs=RATE, output="sos"), mix, axis=0)
mix = np.tanh(1.33*mix)
mix *= .86 / np.max(np.abs(mix))
mix[-16000:] *= np.linspace(1,0,16000)[:,None]
with wave.open(str(Path(sys.argv[1])), "wb") as out:
    out.setparams((2, 2, RATE, 0, "NONE", ""))
    out.writeframes((mix * 32767).astype("<i2").tobytes())
