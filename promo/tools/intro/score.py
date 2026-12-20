import sys,json,urllib.request,urllib.error
sys.path.insert(0,'..')
import fal
from concurrent.futures import ThreadPoolExecutor
C="instrumental cinematic video game trailer score, no vocals, high quality mix, "
T={'wonder':("warm nostalgic sense of wonder, twinkling chiptune arpeggios, soft strings, glockenspiel, gentle piano, major key, slow and magical, 80 bpm, no drums",34),
   'villain':("dark menacing villain theme, distorted glitchy synth bass, pounding taiko drums, ominous choir pads, low brass, minor key, tense, 100 bpm",34),
   'ominous':("ominous dark ambient drone, deep brass swells, ticking clock percussion, eerie, sparse, slow, minor key, no melody",24),
   'hope':("solo music box lullaby, delicate, sparse, hopeful and bittersweet, slow, major key, no drums",16),
   'hero':("triumphant heroic adventure main theme, soaring retro chiptune synth lead melody over full orchestra, driving drums, epic brass, major key, uplifting, 130 bpm, starts at full energy immediately",34)}
def mus(k):
    tags,d=T[k]
    for a in range(3):
        try:
            import time
            j=fal.req("https://queue.fal.run/fal-ai/ace-step",{"tags":C+tags,"lyrics":"[inst]","duration":d})
            for _ in range(300):
                st=fal.req(j["status_url"])
                if st["status"]=="COMPLETED": break
                time.sleep(2)
            r=fal.req(j["response_url"]); urllib.request.urlretrieve(r["audio"]["url"],f"mus/{k}.wav"); return k,'ok'

        except Exception as e: err=e
    return k,'FAIL '+str(err)
X={'glitch':("harsh digital glitch static burst, electronic data corruption, crackle and stutter",2),
   'boom':("deep cinematic impact boom with sub bass, trailer hit",3),
   'riser':("epic cinematic build: snare drum roll crescendo with rising synth riser, ends abruptly",6),
   'impact':("huge triumphant cinematic logo impact hit, orchestral brass stab and cymbal crash with shimmering tail",4),
   'sparkle':("magical golden sparkle shimmer, glowing chime",3),
   'whoosh':("fast cinematic whoosh transition",1.5),
   'tick':("old grandfather clock ticking slowly, then a deep clock chime",5)}
def sfx(k):
    t,d=X[k]
    body=json.dumps({"text":t,"duration_seconds":d,"prompt_influence":0.5}).encode()
    r=urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation",body,{"xi-api-key":"dummy","Content-Type":"application/json"})
    open(f'mus/{k}.mp3','wb').write(urllib.request.urlopen(r,timeout=120).read()); return k,'ok'
with ThreadPoolExecutor(12) as ex:
    fs=[ex.submit(mus,k) for k in T]
    for f in fs: print(f.result(),flush=True)

import time
for k in ['riser']:
    print(sfx(k)); time.sleep(1)
