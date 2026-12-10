"""Render Rollform's original 15-second score. Run with Python, NumPy and SciPy."""

from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt


RATE = 48000
BEAT = 60 / 115.2
TAU = 2 * np.pi
rng = np.random.default_rng(270)
mix = np.zeros((RATE * 15, 2))


def time(length):
    return np.arange(round(length * RATE)) / RATE


def hz(midi):
    return 440 * 2 ** ((midi - 69) / 12)


def place(beat, signal, gain, pan=0):
    start = round(beat * BEAT * RATE)
    samples = min(len(signal), len(mix) - start)
    angle = (1 + pan) * np.pi / 4
    mix[start : start + samples] += (
        signal[:samples, None] * gain * np.array([np.cos(angle), np.sin(angle)])
    )


def noise(t, low, high):
    filt = butter(2, (low, high), btype="bandpass", fs=RATE, output="sos")
    return sosfilt(filt, rng.standard_normal(len(t)))


def kick(beat, gain=1):
    t = time(0.38)
    phase = TAU * (53 * t + 105 * 0.038 * (1 - np.exp(-t / 0.038)))
    drum = np.sin(phase) * np.exp(-t * 14)
    snap = noise(t, 900, 4200) * np.exp(-t * 180)
    place(beat, drum + 0.22 * snap, gain * 0.75)


def rim(beat, gain=1):
    t = time(0.21)
    shell = (np.sin(TAU * 338 * t) + 0.48 * np.sin(TAU * 683 * t)) * np.exp(-t * 69)
    clap = noise(t, 1050, 7500) * np.exp(-t * 28)
    place(beat, shell * 0.6 + clap, gain * 0.46, -0.11)


def hat(beat, gain, pan, decay=90):
    t = time(0.26)
    place(beat, noise(t, 6500, 14200) * np.exp(-t * decay), gain, pan)


def mallet(beat, note, gain, pan, decay=7):
    t = time(min(1.6, 9 / decay))
    phase = TAU * hz(note) * t
    note_wave = np.sin(phase + 0.49 * np.sin(phase * 2.003) * np.exp(-20 * t))
    note_wave += 0.37 * np.sin(phase * 3.91) * np.exp(-13 * t)
    env = (1 - np.exp(-580 * t)) * np.exp(-decay * t)
    sound = env * note_wave
    place(beat, sound, gain, pan)
    place(beat + 0.32, sound, gain * 0.11, -pan)


def bass(beat, note, length=0.44):
    t = time(length * BEAT + 0.034)
    phase = TAU * hz(note) * t
    wave = np.sin(phase) + 0.33 * np.sin(2 * phase) + 0.19 * np.sin(3 * phase)
    env = (1 - np.exp(-120 * t)) * np.exp(-2 * t)
    env *= np.clip((t[-1] - t) / 0.034, 0, 1)
    place(beat, wave * env, 0.47)


def stab(beat, notes):
    t = time(0.27)
    env = (1 - np.exp(-240 * t)) * np.exp(-16 * t)
    for index, note in enumerate(notes):
        phase = TAU * hz(note) * t
        sound = np.sin(phase + np.sin(2 * phase) * np.exp(-11 * t))
        place(beat, sound * env, 0.125, (index - 1) * 0.35)


def swung(step):
    return step / 4 + (0.035 if step % 2 else 0)


def render():
    roots = [38, 38, 43, 40, 38, 45]
    chords = [(65, 69, 72), (65, 69, 74), (65, 69, 71),
              (62, 67, 71), (65, 69, 72), (61, 64, 70)]
    motifs = [
        [(0, 74), (3, 81), (6, 77), (10, 76)],
        [(2, 74), (5, 72), (9, 69), (14, 72)],
        [(0, 79), (3, 83), (7, 81), (10, 77)],
        [(2, 76), (5, 74), (10, 71), (14, 74)],
        [(0, 74), (3, 81), (6, 84), (9, 81), (12, 77)],
        [(0, 76), (4, 73), (8, 76), (10, 79), (12, 81), (14, 85)],
    ]
    for bar, root in enumerate(roots):
        start = bar * 4
        for step in ((0, 6, 11) if bar % 2 == 0 else (0, 7, 10)):
            kick(start + swung(step), 1 if step == 0 else 0.78)
        for step in (4, 12):
            rim(start + swung(step))
        for step in range(0, 16, 2):
            hat(start + swung(step), 0.18 if step % 4 else 0.10,
                0.2 if step % 4 else -0.2, 43 if step == 14 else 95)
        for step, delta, length in [(0, 0, .64), (3, 12, .26), (6, 7, .36),
                                    (8, 0, .47), (11, 10, .23), (14, 7, .35)]:
            bass(start + swung(step), root + delta, length)
        for step in (2, 7, 11):
            stab(start + swung(step), chords[bar])
        for i, (step, note) in enumerate(motifs[bar]):
            mallet(start + swung(step), note, 0.30, -0.27 + (i % 3) * 0.27)
        if bar in (1, 3, 5):
            rim(start + 3.77, 0.36)

    # Land on the downbeat at 12.5 seconds. The high mechanism rings into silence.
    kick(24)
    bass(24, 38, 2.0)
    for offset, note, pan in [(0, 74, -.35), (.13, 77, -.15), (.26, 81, .16),
                              (.39, 86, .28), (1, 93, .08)]:
        mallet(24 + offset, note, .31, pan, 3.2)
    mix[-RATE // 3:] *= np.linspace(1, 0, RATE // 3)[:, None]
    mastered = np.tanh(1.75 * mix)
    mastered *= 0.65 / np.max(np.abs(mastered))
    target = Path(__file__).resolve().parent / "assets" / "score.wav"
    target.parent.mkdir(exist_ok=True)
    wavfile.write(target, RATE, np.round(mastered * 32767).astype("int16"))


if __name__ == "__main__":
    render()
