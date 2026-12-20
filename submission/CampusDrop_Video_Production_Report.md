# CampusDrop Video Production Report

**Project:** Swiggy CampusDrop  
**Team:** Bounty Hunters (Manish Raj, Aditya Kumar Yadav)  
**Institution:** Birla Institute of Technology, Mesra — Deoghar Campus  
**Competition:** Swiggy Food for Thought 2.0  

---

## 1. Final Output Specifications (Verified via FFprobe)

- **Video File:** `submission/CampusDrop_Final_Demo.mp4`
- **File Size:** `18,620,201` bytes (`18.62 MB`)
- **Resolution & Aspect:** `1920 × 1080` (`16:9` progressive `yuvj420p`)
- **Frame Rate & Frames:** `30 fps` (`3,300` video frames)
- **Duration:** `110.016 seconds` (`01:50`)
- **Video Codec:** `H.264` (`avc1`, High Profile, CRF `18`, `~1,028 kbps`)
- **Audio Codec:** `AAC` (`mp4a`, `48,000 Hz`, Stereo, `~317 kbps`)
- **Rendered Engine:** Remotion `4.0.550` + Chromium (`headless`) + FFmpeg `7.1`

---

## 2. Scene Timeline Breakdown (9 Scenes / 110s)

| # | Scene Component | Window | Real Footage / Visual Content |
| --- | --- | --- | --- |
| 1 | `Hook.tsx` | `0–10s` | Dark Aubergine animated BIT Deoghar corridor SVG (`650 m -> 1.3 km`), `1,052` team-reported hostel students, `7 PM` canteen cutoff, restricted rider access. |
| 2 | `ProductReveal.tsx` | `10–20s` | Orange circular burst reveal, `CampusDrop` logo & tagline, transition into live homepage Rotating Food Orbit footage (`01-hero-orbit.mp4`). |
| 3 | `Affordability.tsx` | `20–35s` | Live `/discover` Budget Mode (`≤ ₹149`) & Interactive Menu Book footage (`02-affordability.mp4`) + Paneer Tikka Masala Bowl (`₹146` final payable) callout card. |
| 4 | `CollectiveDelivery.tsx` | `35–49s` | Animated order convergence SVG (`CD-7420`, `CD-7421`, `CD-7422` -> compatible batch) + live `/checkout` simulated order confirmation (`03-checkout.mp4`). |
| 5 | `WalkSync.tsx` | `49–66s` | Live `/walksync` simulation (`04-walksync.mp4`) synced to kinetic calculator (`650 m`, `9m` walk + `2m` buffer, `9:00 PM` -> `8:49 PM`; `+5m` rider delay -> `8:54 PM`). |
| 6 | `BuddyPickup.tsx` | `66–78s` | Live `/buddy` perforated QR ticket & single-use verification (`05-buddy-and-verify.mp4`) with `409` duplicate lock note. |
| 7 | `RiderExperience.tsx` | `78–89s` | Mobile phone frame recording `/rider`, `/rider/manifest`, and `/rider/scan` (`06-rider.mp4`) highlighting package tags & readiness. |
| 8 | `BusinessImpact.tsx` | `89–102s` | Live `/operations` & `/operations/analytics` configured to `40 orders`, `25 -> 8` trips (`68% fewer`), `₹530` gross ops savings, `₹400` student discounts, `+₹130` est. net ops benefit (`ILLUSTRATIVE MODEL — NOT PILOT RESULTS`, `GOV != Swiggy Revenue`). |
| 9 | `Closing.tsx` | `102–110s` | CampusDrop brand closer (`1,052 Students`), `Team Bounty Hunters` (`Manish Raj`, `Aditya Kumar Yadav`), `BIT Mesra, Deoghar Campus`. |

---

## 3. Audio, Voiceover & Subtitles

- **Voiceover Synthesis:** Scene-timed narration generated via Microsoft Edge Neural TTS (`en-IN-PrabhatNeural`) with dynamic `atempo` clamping so every spoken line finishes cleanly inside its scene window (`voiceover-only.mp3` exported independently).
- **Original Music & Interface SFX:** Synthesized original `112 BPM` warm electronic launch groove (`bgm.wav`, ducked to `22%` mix level) plus custom click, confirm chime, QR chime, and transition swoosh cues (`master-mix.wav`).
- **Subtitles:** Synchronized captions baked visually into the render (`SubtitleOverlay`) alongside standalone `submission/CampusDrop_Subtitles.srt` and `submission/CampusDrop_Voiceover.txt`.

---

## 4. Visual QA & Limitations

- **Visual Frame Audit:** Extracted preview frames from all 9 scenes plus `CampusDrop_Thumbnail.png` and inspected each frame — confirmed crisp text legibility, accurate spelling (`Team Bounty Hunters`, `Manish Raj`, `Aditya Kumar Yadav`), non-stretched app frames, zero blank frames, and intact disclaimer banners.
- **Limitations:** Narration uses neural TTS (`en-IN-PrabhatNeural`) rather than studio human recording (standalone voiceover track can be swapped cleanly in `video-production/public/audio/`); all live UI data and unit economics values remain simulated demonstration datasets.
