# Story intro video

Builds `promo/intro.mp4` (1080p) and the in-game copies `assets/intro.webm` / `assets/intro.mp4` (720p).

1. `gen_images.py`: scene art with fal.ai nano-banana (edit mode with Retro / Glitch King / Chrono Curator as references),
   then each pick upscaled 2x with fal-ai/esrgan into `up/<scene>.png`.
2. `gen_vo.py`: narration lines from `lines.json`, ElevenLabs eleven_v3, voice "David - Movie Trailer Narrator" (American).
3. `score.py`: music cues with fal-ai/ace-step (wonder, villain, ominous, hope, hero) plus ElevenLabs sound effects.
4. `render.py`: camera moves, transitions, particles and the title card; `python3 render.py seg <first> <last> out.mp4`
   renders a frame range (30 fps, 97 s = 2910 frames), `python3 render.py still <t>...` writes stills.
5. `mix.py`: places the cues, SFX and narration on the timeline and ducks the music under the voice -> `mix.wav`.

The shot list and timings are at the top of `render.py`; narration and cue times are in `mix.py`.
The scripts expect the fal helper `fal.py` (`run(model, payload, out)`) one folder up.

## "Coming soon" ad cut
For advertising only; the game keeps the PRESS PLAY intro.
1. Record the last line with `[["n10cs", "[heroic, excited] Nostalgia needs a hero. [big, triumphant] Coming soon!"]]` as the lines file (into `vo_cs/d/`).
2. `TAG="COMING SOON" python3 render.py video 2550 2910 tail_cs.mp4` re-renders only the ending (85–97 s) with the COMING SOON pill.
3. `python3 mix_coming_soon.py` makes `mix_cs.wav`. Then join the first 2550 frames of the 1080p intro with `tail_cs.mp4` and add `mix_cs.wav` (crf 21, AAC 192k).
