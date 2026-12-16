import json,urllib.request,subprocess,sys,os
name,vid=sys.argv[1],sys.argv[2]; os.makedirs(name,exist_ok=True)
for id,t,text in json.load(open('lines.json')):
    body=json.dumps({"text":text,"model_id":"eleven_v3","voice_settings":{"stability":0.0}}).encode()
    r=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{vid}?output_format=mp3_44100_192",body,{"xi-api-key":"dummy","Content-Type":"application/json"})
    open(f'{name}/{id}.mp3','wb').write(urllib.request.urlopen(r,timeout=120).read())
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'{name}/{id}.mp3','-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse','-ar','48000','-ac','2',f'{name}/{id}.wav'],check=True)
    d=subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'{name}/{id}.wav'],capture_output=True,text=True).stdout.strip()
    print(name,id,d,flush=True)
