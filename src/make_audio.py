#!/usr/bin/env python3
"""Synth pad orisinal untuk ASTRAL AGE (60 detik, stereo 44.1kHz, 16-bit).

Dibuat murni dari kode (stdlib saja): empat chord pad (Am9 - Fmaj7 - Cmaj7 - G6,
masing-masing 15 detik, crossfade 2 detik) dari sine partials yang di-detune,
plus arpeggio bell pentatonik pelan. Tidak ada sample pack / musik yang sudah ada.
Jalankan: python3 make_audio.py  ->  pad.wav di folder yang sama.
"""
import math
import struct
import wave

SR = 44100
DUR = 60.0

# Chord: daftar frekuensi (Hz). Am9, Fmaj7, Cmaj7, G6.
CHORDS = [
    [110.00, 164.81, 196.00, 246.94, 293.66],   # A2 E3 G3 B3 D4
    [87.31, 130.81, 174.61, 220.00, 329.63],    # F2 C3 F3 A3 E4
    [130.81, 164.81, 196.00, 246.94, 293.66],   # C3 E3 G3 B3 D4
    [98.00, 146.83, 196.00, 246.94, 293.66],    # G2 D3 G3 B3 D4
]
# Bell pentatonik (A minor) untuk arpeggio.
BELLS = [440.00, 523.25, 587.33, 659.25, 783.99, 880.00]
BELL_TIMES = [2.0, 6.5, 11.0, 17.5, 22.0, 26.5, 32.0, 36.5, 41.0, 47.0, 51.5, 56.0]

CHORD_LEN = 15.0
XFADE = 2.0


def chord_gain(t: float, idx: int) -> float:
    """Gain chord idx pada waktu t (fade in/out + crossfade antar chord)."""
    start = idx * CHORD_LEN
    end = start + CHORD_LEN
    if t < start - XFADE or t >= end:
        return 0.0
    g = 1.0
    if t < start:  # crossfade masuk
        g = (t - (start - XFADE)) / XFADE
    elif t > end - XFADE:  # crossfade keluar
        g = (end - t) / XFADE
    # attack global di awal video + release di akhir
    if t < 1.5:
        g *= t / 1.5
    if t > DUR - 2.0:
        g *= max(0.0, (DUR - t) / 2.0)
    return g


def sample(t: float) -> float:
    v = 0.0
    # Pad: tiap nada = fundamental + partial 2x/3x pelan, detune chorus.
    for idx, freqs in enumerate(CHORDS):
        g = chord_gain(t, idx)
        if g <= 0:
            continue
        for f in freqs:
            wob = 1.0 + 0.0015 * math.sin(2 * math.pi * 0.11 * t + f)
            v += g * 0.055 * math.sin(2 * math.pi * f * wob * t)
            v += g * 0.022 * math.sin(2 * math.pi * f * 2.0 * t + 0.4)
            v += g * 0.010 * math.sin(2 * math.pi * f * 3.0 * t + 1.1)
    # Bell: decay eksponensial 2,5 detik setelah tiap waktu bunyi.
    for j, bt in enumerate(BELL_TIMES):
        dt = t - bt
        if 0.0 <= dt < 2.5:
            f = BELLS[j % len(BELLS)]
            env = math.exp(-dt * 1.6)
            v += 0.10 * env * math.sin(2 * math.pi * f * dt)
            v += 0.04 * env * math.sin(2 * math.pi * f * 2.76 * dt)
    return max(-0.95, min(0.95, v))


def main() -> None:
    n = int(SR * DUR)
    frames = bytearray()
    for i in range(n):
        t = i / SR
        s = sample(t)
        # stereo: kanal kanan sedikit tertunda (chorus lebar) via fase
        s_r = sample(t - 0.004) if t > 0.004 else s
        frames += struct.pack("<hh", int(s * 32767), int(s_r * 32767))
    with wave.open("pad.wav", "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(bytes(frames))
    print(f"pad.wav written: {n} frames, {DUR:.0f}s")


if __name__ == "__main__":
    main()
