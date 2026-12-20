import sys,base64
sys.path.insert(0,'..')
from fal import run
from concurrent.futures import ThreadPoolExecutor
def du(p): return "data:image/png;base64,"+base64.b64encode(open(p,'rb').read()).decode()
ST=(" Cinematic key art in a painterly HD-2D video game illustration style: bold clean cartoon outlines, rich volumetric light rays, glowing particles, "
    "vibrant saturated colours, dramatic depth of field, wide 16:9 film framing. Absolutely no text, no letters, no logos, no watermark.")
RET=("Retro is the cartoon werewolf from the reference image and must look exactly like him: shaggy brown fur, red-blue 3D glasses, red and white varsity jacket "
     "with a plain round gold patch, dark grey cargo pants, red and white high-top sneakers, bushy brown tail. ")
S={
's01':(None,"A magical land made of memories at golden hour: rolling green hills, a winding golden path, giant vinyl records floating and slowly spinning in a warm sky like suns, cassette-tape shaped rock formations, cartridge-shaped mountains in the distance, a glowing river, tiny musical notes drifting in the air. Wide establishing shot, awe-inspiring, peaceful."),
's02':('retro_hero',RET+"Retro relaxes in his cozy bedroom at night, lowering the needle onto a spinning vinyl record on a turntable, eyes closed, smiling and nodding to the music. Shelves stacked with record crates, cassette tapes and game cartridges, warm lamp light, a window showing a starry sky, glowing music notes floating from the turntable."),
's03':('retro_hero',RET+"The same cozy bedroom, but something is wrong: the record player sparks, the spinning vinyl cracks, harsh RGB glitch static tears through the air in jagged blocks, the colours of the room drain to grey from the window inward. Retro leaps back in shock, eyes wide behind his 3D glasses."),
's04':('e_king',"The villain from the reference image, the Glitch King (a purple TV-monitor-headed king with a grinning pixel face, golden crown with purple jewels, golden horns, purple cape, golden armour boots), laughing wickedly on a towering throne built from broken game cartridges and cracked cassettes, arms spread wide. Above him, hundreds of vinyl records, cassette tapes and game cartridges are flung into a stormy purple night sky like shooting stars with glowing trails. Glitch lightning crackles. Low-angle heroic-villain shot."),
's05a':(None,"A bright tropical beach with palm trees, cassette-shaped seashells and a turquoise sea, but a wave of grey colourless fog is sweeping across it from the right, draining all colour: the right half is grey and lifeless, the left half still vivid. Melancholic."),
's05b':(None,"A neon retro city at night with arcade signs, glowing billboards without text and a big glass dome, but the neon is flickering out street by street, colours draining to grey, dark windows spreading across the skyline. Melancholic, moody."),
's05c':(None,"A magical coral reef under the sea full of cassette-shaped coral and glowing fish, slowly fading to dull grey stone, the light dimming from the edges, a few last colourful fish swimming away. Melancholic."),
's06':('e_curator',"Deep inside a vast glowing digital core of cyan circuitry and floating data cubes, a gigantic ancient clock face cracks open with blinding light, and the villain from the reference image, the Chrono Curator (a hulking golden clockwork giant with a glowing clock in his chest, a golden helmet with glowing cyan eyes, a golden sceptre and a dark cape), steps out of the light, menacing, time-frozen shards hanging in the air around him. Ominous and epic."),
's07':('retro_hero',RET+"Night. Retro stands in the open doorway of his house under a dim grey sky, looking down at a single glowing golden game cartridge cradled in both hands; its warm golden light illuminates his face and reflects in his 3D glasses. Determined expression. The only bright colour in a grey world."),
's08a':('retro_hero',RET+"Dynamic close-up from the chest up: Retro snapping his red and white varsity jacket on with a confident grin, the jacket flaring, sparks of light around him, dark moody background with rim light."),
's08b':('retro_hero',RET+"Extreme close-up of Retro's face: one clawed finger pushes his red-blue 3D glasses up his snout, a cocky smirk showing a fang, a glint of light flashing across the lenses, dramatic rim lighting."),
's08c':('retro_hero',RET+"Low close-up of Retro's red and white high-top sneakers tightly laced as he plants his feet in a ready stance on a dusty road, dust kicking up, dramatic low angle, golden light."),
's09':('retro_hero',RET+"Retro mid-leap across a huge chasm, jacket flapping, fist raised, spinning vinyl records and cassettes orbiting around him, below and behind him a breathtaking vista of many worlds stretching to the horizon: green valley, sunny coast, neon city, snowy peaks, a desert pyramid and a glowing digital tower, colour returning in a rainbow wave behind him. Epic adventure shot."),
's10':('retro_hero',RET+"Retro stands heroically on a hilltop at sunrise, giving a big thumbs-up straight at the camera with a huge confident fanged grin, wind in his fur, golden god rays, vinyl records sparkling in the sky behind him. Lower two thirds of the frame; keep the upper third of the sky open and clean."),
}
def go(k):
    ref,p=S[k]
    for a in range(3):
        try:
            if ref: return run("fal-ai/nano-banana/edit",{"prompt":p+ST,"image_urls":[du(ref+'_ref.png')],"num_images":2,"aspect_ratio":"16:9"},f"img/{k}.png")
            return run("fal-ai/nano-banana",{"prompt":p+ST,"num_images":2,"aspect_ratio":"16:9"},f"img/{k}.png")
        except Exception as e: err=e
    return ('FAIL',k,str(err))
import os; os.makedirs('img',exist_ok=True)
with ThreadPoolExecutor(8) as ex:
    for r in ex.map(go,S): print(r,flush=True)
