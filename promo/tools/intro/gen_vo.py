import json,urllib.request,subprocess,sys,os
vid='FF7KdobWPaiR0vkcALHF'; os.makedirs('d',exist_ok=True)
ids=sys.argv[1:] or None
for id,text in json.load(open('lines.json')):
    if ids and id not in ids: continue
    body=json.dumps({"text":text,"model_id":"eleven_v3","voice_settings":{"stability":0.5}}).encode()
    r=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{vid}?output_format=mp3_44100_192",body,{"xi-api-key":"dummy","Content-Type":"application/json"})
    open(f'd/{id}.mp3','wb').write(urllib.request.urlopen(r,timeout=180).read())
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'd/{id}.mp3','-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse','-ar','48000','-ac','2',f'd/{id}.wav'],check=True)
    d=subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'd/{id}.wav'],capture_output=True,text=True).stdout.strip()
    print(id,d,flush=True)
