import json,subprocess,sys
src,out=sys.argv[1],sys.argv[2]
L=json.load(open('lines.json'))
args=['ffmpeg','-v','error','-y','-i',src]
for id,t,_ in L: args+=['-i',id+'.wav']
f=[]
for i,(id,t,_) in enumerate(L):
    ms=int(t*1000); f.append(f'[{i+1}:a]adelay={ms}|{ms},volume=3.2[v{i}]')
f.append(''.join(f'[v{i}]' for i in range(len(L)))+f'amix=inputs={len(L)}:normalize=0,highpass=f=80,acompressor=threshold=0.2:ratio=3:attack=5:release=120,alimiter=limit=0.9,asplit=2[vo][sc]')
f.append('[0:a]volume=0.6[mus];[mus][sc]sidechaincompress=threshold=0.06:ratio=2.5:attack=10:release=400:makeup=1[duck]')
f.append('[duck][vo]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11[a]')
args+=['-filter_complex',';'.join(f),'-map','0:v','-map','[a]','-c:v','copy','-c:a','aac','-b:a','256k','-ar','48000',out]
subprocess.run(args,check=True); print('ok')
