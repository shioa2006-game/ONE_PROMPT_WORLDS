# Soundのステレオ原本をモノラル化。頭と末尾をなだらかにし、音圧を揃える。
from pathlib import Path
import os,wave,audioop
os.chdir(Path(__file__).resolve().parents[1]/'audio')
source={"title":"music-42s-5ea37ef4b18f.wav","school":"music-60s-93d054b1af0c.wav","home":"music-60s-fe3c5824901a.wav","town":"music-60s-d8d699525a12.wav","wild":"music-60s-84d8e640ec2b.wav","battle":"music-60s-260470e78b4b.wav","deep":"music-60s-a16c70470eea.wav","end":"music-60s-df0fde7e39f4.wav"}
for name,file in source.items():
 with wave.open(file) as wav:
  raw=wav.readframes(wav.getnframes())
  b=audioop.tomono(raw,2,.5,.5)
  b=audioop.ratecv(b,2,1,wav.getframerate(),24000,None)[0]
 gain=min(31000/max(audioop.max(b,2),1),3800/max(audioop.rms(b,2),1))
 step=480
 b=b''.join(audioop.mul(b[i:i+step],2,gain*min(1,i/(step*14),(len(b)-i)/(step*36))) for i in range(0,len(b),step))
 with wave.open(name+'.wav','wb') as w:
  w.setparams((1,2,24000,0,'NONE',''))
  w.writeframes(b)
 print(name,len(b)/48000,audioop.rms(b,2),audioop.max(b,2),[audioop.rms(b[i:i+480000],2) for i in range(0,len(b),480000)])
