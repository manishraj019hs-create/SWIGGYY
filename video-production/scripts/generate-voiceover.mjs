import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";

const ROOT = "c:/Users/bitd/OneDrive/Desktop/swiggy project/video-production";
const AUDIO_DIR = path.join(ROOT, "public/audio");
const FFMPEG = path.join(
  ROOT,
  "node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe"
);
const FFPROBE = path.join(
  ROOT,
  "node_modules/@remotion/compositor-win32-x64-msvc/ffprobe.exe"
);

fs.mkdirSync(AUDIO_DIR, { recursive: true });
const SEG_DIR = path.join(AUDIO_DIR, "_segments");
fs.mkdirSync(SEG_DIR, { recursive: true });

// Master scene-aligned narration segments (matching user-supplied script verbatim)
const SEGMENTS = [
  {
    id: "01_hook",
    startMs: 250,
    rate: "+25%",
    text: "Imagine walking 1.3 kilometres just to collect your dinner. At BIT Mesra, Deoghar Campus, 1,052 students live across our hostels. Our canteen closes at seven, nearby restaurant options are limited, and delivery partners must wait at the main gate.",
  },
  {
    id: "02_reveal",
    startMs: 11200,
    rate: "+12%",
    text: "For students, every rupee and every minute matters. Introducing CampusDrop, a smarter way to bring food to residential campuses.",
  },
  {
    id: "03_affordability",
    startMs: 20400,
    rate: "+12%",
    text: "Students discover meals within their budget, place individual orders and join scheduled campus deliveries without coordinating with strangers or splitting bills.",
  },
  {
    id: "04_collective",
    startMs: 35300,
    rate: "+10%",
    text: "CampusDrop consolidates compatible orders from participating restaurants, creating opportunities to reduce delivery costs and share savings with students.",
  },
  {
    id: "05_walksync",
    startMs: 49300,
    rate: "+18%",
    text: "But affordability is only half the problem. Meet WalkSync. With a nine-minute walk and a two-minute buffer, a student expecting delivery at nine receives a departure reminder for eight forty-nine. If the rider is delayed by five minutes, the reminder automatically moves to eight fifty-four.",
  },
  {
    id: "06_buddy",
    startMs: 66400,
    rate: "+10%",
    text: "And when students cannot collect their orders personally, Buddy Pickup enables collection through an authorised QR pass.",
  },
  {
    id: "07_rider",
    startMs: 78300,
    rate: "+10%",
    text: "Delivery partners manage consolidated orders and student readiness, while Swiggy gains visibility into campus demand and operational efficiency.",
  },
  {
    id: "08_impact",
    startMs: 89000,
    rate: "+15%",
    text: "In our illustrative forty-order scenario, CampusDrop reduces twenty-five delivery trips to eight, while generating four hundred rupees in student savings and a positive estimated operational benefit.",
  },
  {
    id: "09_closing",
    startMs: 100800,
    rate: "+25%",
    text: "Starting with one campus, we envision a scalable solution for residential colleges across India. CampusDrop. Order individually. Deliver together. Save collectively. Presented by Team Bounty Hunters.",
  },
];

// 1) Synthesize TTS per segment (edge-tts en-IN-PrabhatNeural with local SAPI5 fallback)
const pyTTS = `
import asyncio, os, sys
import edge_tts

SEGMENTS = ${JSON.stringify(SEGMENTS)}
OUT_DIR = ${JSON.stringify(SEG_DIR)}
VOICE = "en-IN-PrabhatNeural"

async def synth():
    for s in SEGMENTS:
        out_mp3 = os.path.join(OUT_DIR, s["id"] + ".mp3")
        comm = edge_tts.Communicate(s["text"], VOICE, rate=s["rate"])
        await comm.save(out_mp3)
        print("TTS_OK", s["id"], os.path.getsize(out_mp3))

asyncio.run(synth())
`;

const pyPath = path.join(SEG_DIR, "_tts.py");
fs.writeFileSync(pyPath, pyTTS, "utf8");
const ttsRes = spawnSync("python", [pyPath], { encoding: "utf8" });

let ttsMode = "edge-tts (en-IN-PrabhatNeural)";
if (ttsRes.status !== 0) {
  console.warn("edge-tts failed, falling back to local Windows Speech:", ttsRes.stderr);
  ttsMode = "Windows SAPI5 Local Fallback";
  for (const s of SEGMENTS) {
    const wavPath = path.join(SEG_DIR, `${s.id}.wav`);
    const ps = `
Add-Type -AssemblyName System.Speech
$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
$synth.Rate = 1
$synth.SetOutputToWaveFile("${wavPath.replace(/\\/g, "\\\\")}")
$synth.Speak("${s.text.replace(/"/g, "'")}")
$synth.Dispose()
`;
    execFileSync("powershell", ["-NoProfile", "-Command", ps], { stdio: "inherit" });
    execFileSync(FFMPEG, ["-y", "-i", wavPath, path.join(SEG_DIR, `${s.id}.mp3`)]);
  }
} else {
  console.log(ttsRes.stdout.trim());
}

// Measure each segment duration cleanly so we clamp/fit without ever overflowing scene bounds
const NEXT_WINDOWS_MS = [10950, 20000, 34900, 48900, 66100, 77900, 88600, 100500, 109750];
const preparedFiles = [];

SEGMENTS.forEach((s, idx) => {
  const rawMp3 = path.join(SEG_DIR, `${s.id}.mp3`);
  const fitWav = path.join(SEG_DIR, `${s.id}_fit.wav`);
  const durStr = execFileSync(
    FFPROBE,
    [
      "-v",
      "error",
      "-show_entries",
      "format=duration",
      "-of",
      "default=noprint_wrappers=1:nokey=1",
      rawMp3,
    ],
    { encoding: "utf8" }
  ).trim();
  const rawDurMs = parseFloat(durStr) * 1000;
  const maxAllowedMs = NEXT_WINDOWS_MS[idx] - s.startMs - 150;
  const tempo = rawDurMs > maxAllowedMs ? Math.min(1.55, rawDurMs / maxAllowedMs) : 1.0;

  execFileSync(FFMPEG, [
    "-y",
    "-i",
    rawMp3,
    "-af",
    `atempo=${tempo.toFixed(3)},aresample=48000`,
    "-ac",
    "2",
    fitWav,
  ]);
  preparedFiles.push({ startMs: s.startMs, wav: fitWav, rawDurMs, tempo });
});

// 2) Synthesize original modern electronic instrumental background track (110s stereo WAV) + subtle UI SFX
const pyAudioGen = `
import math, struct, wave, os, random

AUDIO_DIR = ${JSON.stringify(AUDIO_DIR)}
SR = 48000

def write_wav(path, samples_l, samples_r=None):
    if samples_r is None:
        samples_r = samples_l
    with wave.open(path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        buf = bytearray()
        for l, r in zip(samples_l, samples_r):
            il = max(-32767, min(32767, int(l * 32767)))
            ir = max(-32767, min(32767, int(r * 32767)))
            buf.extend(struct.pack("<hh", il, ir))
        wf.writeframes(bytes(buf))

# A) Subtle UI SFX
def gen_click(fname, f0=820, dur=0.065):
    n = int(SR * dur)
    l = [math.sin(2*math.pi*(f0 - i*1.8/n*180)*i/SR) * math.exp(-i/(SR*0.015)) * 0.45 for i in range(n)]
    write_wav(os.path.join(AUDIO_DIR, fname), l)

def gen_chime(fname, freqs=(523.25, 659.25, 783.99), dur=0.45):
    n = int(SR * dur)
    out = [0.0]*n
    for idx, f in enumerate(freqs):
        off = int(idx * SR * 0.055)
        for i in range(off, n):
            t = (i - off) / SR
            out[i] += math.sin(2*math.pi*f*t) * math.exp(-t*7.5) * 0.25
    write_wav(os.path.join(AUDIO_DIR, fname), out)

def gen_swoosh(fname, dur=0.35):
    random.seed(42)
    n = int(SR * dur)
    out = []
    lp = 0.0
    for i in range(n):
        p = i / n
        env = math.sin(math.pi * p) ** 1.5
        nz = random.uniform(-1, 1)
        lp = lp * 0.85 + nz * 0.15
        tone = math.sin(2*math.pi*(180 + p*260)*(i/SR)) * 0.12
        out.append((lp * 0.35 + tone) * env * 0.5)
    write_wav(os.path.join(AUDIO_DIR, fname), out)

gen_click("sfx-click.wav")
gen_chime("sfx-confirm.wav", (587.33, 739.99, 880.0), 0.55)
gen_chime("sfx-qr.wav", (659.25, 987.77), 0.4)
gen_swoosh("sfx-swoosh.wav")

# B) Original 110s Modern Electronic Product Groove (112 BPM -> 0.5357s beat)
DUR = 110.2
N = int(SR * DUR)
bpm = 112.0
beat_s = 60.0 / bpm
# Chord roots: F#m7 - Dmaj7 - A - E (warm energetic tech palette)
chords = [
    (185.00, [277.18, 329.63, 440.00]),
    (146.83, [220.00, 277.18, 369.99]),
    (220.00, [277.18, 329.63, 440.00]),
    (164.81, [246.94, 329.63, 415.30]),
]

left = [0.0]*N
right = [0.0]*N
random.seed(7)

for i in range(N):
    t = i / SR
    beat_idx = int(t / beat_s)
    step = beat_idx % 16
    chord_idx = (beat_idx // 4) % 4
    bass_f, triad = chords[chord_idx]
    beat_pos = (t % beat_s) / beat_s

    # Warm side-chained sub bass + pad
    duck = 0.35 + 0.65 * min(1.0, beat_pos * 3.0)
    bass = math.sin(2*math.pi*(bass_f*0.5)*t) * 0.22 * duck
    pad = sum(math.sin(2*math.pi*f*t) for f in triad) * 0.045 * duck

    # Soft kick on beats
    kick = 0.0
    if beat_pos < 0.18:
        kf = 115.0 * math.exp(-beat_pos*24.0) + 46.0
        kick = math.sin(2*math.pi*kf*(beat_pos*beat_s)) * math.exp(-beat_pos*16.0) * 0.28

    # Gentle arpeggio pluck every eighth note
    eighth_pos = ((t * 2.0) % beat_s) / beat_s
    arp_idx = int((t * 2.0) / beat_s) % 3
    arp_f = triad[arp_idx] * (2.0 if (beat_idx % 8) >= 4 else 1.0)
    pluck = (math.sin(2*math.pi*arp_f*t) + 0.3*math.sin(4*math.pi*arp_f*t)) * math.exp(-eighth_pos*8.5) * 0.075

    # Intro/outro master fade
    master = 1.0
    if t < 1.2:
        master = t / 1.2
    elif t > 107.0:
        master = max(0.0, (110.2 - t) / 3.2)

    val_l = (bass + pad*1.1 + kick + pluck*0.9) * master
    val_r = (bass + pad*0.9 + kick + pluck*1.15) * master
    left[i] = val_l
    right[i] = val_r

write_wav(os.path.join(AUDIO_DIR, "bgm.wav"), left, right)
print("AUDIO_SYNTH_OK")
`;

const pyAudioPath = path.join(SEG_DIR, "_audio.py");
fs.writeFileSync(pyAudioPath, pyAudioGen, "utf8");
execFileSync("python", [pyAudioPath], { stdio: "inherit" });

// 3) Combine Voiceover + ducked BGM + cue SFX cleanly into master-audio.m4a (and wav) for Remotion
const inputs = ["-y", "-i", path.join(AUDIO_DIR, "bgm.wav")];
const filters = ["[0:a]volume=0.22[bgm]"];
let mixInputs = "[bgm]";

preparedFiles.forEach((p, idx) => {
  const inputIdx = idx + 1;
  inputs.push("-i", p.wav);
  filters.push(`[${inputIdx}:a]adelay=${p.startMs}|${p.startMs},volume=1.18[v${idx}]`);
  mixInputs += `[v${idx}]`;
});

// Trigger subtle UI SFX at key narrative moments
const sfxEvents = [
  { file: "sfx-swoosh.wav", ms: 10000, vol: 0.4 }, // Reveal
  { file: "sfx-click.wav", ms: 24500, vol: 0.35 }, // Budget click
  { file: "sfx-confirm.wav", ms: 44000, vol: 0.35 }, // Checkout confirm
  { file: "sfx-click.wav", ms: 58000, vol: 0.35 }, // Delay button
  { file: "sfx-qr.wav", ms: 72500, vol: 0.35 }, // Buddy QR pass
  { file: "sfx-confirm.wav", ms: 96500, vol: 0.3 }, // Impact KPI reveal
];
sfxEvents.forEach((ev, i) => {
  const inputIdx = 1 + preparedFiles.length + i;
  inputs.push("-i", path.join(AUDIO_DIR, ev.file));
  filters.push(`[${inputIdx}:a]adelay=${ev.ms}|${ev.ms},volume=${ev.vol}[sx${i}]`);
  mixInputs += `[sx${i}]`;
});

const totalTracks = 1 + preparedFiles.length + sfxEvents.length;
filters.push(
  `${mixInputs}amix=inputs=${totalTracks}:normalize=0:duration=first,volume=0.92[out]`
);

const masterWav = path.join(AUDIO_DIR, "master-mix.wav");
execFileSync(
  FFMPEG,
  [...inputs, "-filter_complex", filters.join(";"), "-map", "[out]", "-t", "110", masterWav],
  { stdio: "inherit" }
);

// Also export clean standalone voiceover.mp3 for submission/use
const voOnlyFilters = preparedFiles.map(
  (p, idx) => `[${idx}:a]adelay=${p.startMs}|${p.startMs}[vo${idx}]`
);
const voMix = preparedFiles.map((_, idx) => `[vo${idx}]`).join("");
const voInputs = preparedFiles.flatMap((p) => ["-i", p.wav]);
execFileSync(
  FFMPEG,
  [
    "-y",
    ...voInputs,
    "-filter_complex",
    `${voOnlyFilters.join(";")};${voMix}amix=inputs=${preparedFiles.length}:normalize=0[voout]`,
    "-map",
    "[voout]",
    "-t",
    "110",
    path.join(AUDIO_DIR, "voiceover-only.mp3"),
  ],
  { stdio: "inherit" }
);

console.log(
  JSON.stringify({
    ttsMode,
    masterWav,
    segments: preparedFiles.map((s) => ({
      ms: s.startMs,
      rawDurMs: Math.round(s.rawDurMs),
      tempo: s.tempo.toFixed(2),
    })),
  })
);
