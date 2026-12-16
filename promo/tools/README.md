# Trailer tooling

Rebuilds `promo/trailer.mp4` (1080p60) from the live game.

1. Serve the repo root: `python3 -m http.server 8765`
2. `node trailer.js preview` writes 3 stills per shot for checking; `node trailer.js full` records every frame
   through the game's `?capture` hooks, renders the music + SFX offline (`Sound.renderMix`) and writes `trailer.mp4`.
3. Voiceover: lines, delivery tags and start times are in `vo/lines.json` (ElevenLabs expressive model).
   `python3 gen.py david <voice_id>` writes trimmed `david/l01.wav`…, then
   `python3 mix.py trailer.mp4 out.mp4 david l13` (ending "Wishlist now on Steam") or `... david l13n` (title only)
   mixes them in with the music ducked under the voice.
4. No-Steam end card: `NOSTEAM=1 node trailer.js video end` renders just the end shot to `video_part.mp4`;
   splice it over the last 7.5 s of the trailer before mixing the voice.

Shots, captions and timing live at the top of `trailer.js`.

`stills.js` makes the 10 Steam images (`node stills.js cand` for candidate frames, then `node stills.js final` with `pick.json`); output goes to `promo/steam/{overlay,clean}`.
