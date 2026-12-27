# Sound で制作した組曲を場面別に分け、スマホ向けに軽量化する（Python 3.12）。
import audioop,glob,wave,os
from pathlib import Path
os.chdir(Path(__file__).resolve().parents[1]/'audio')
with wave.open(glob.glob("music-*.wav")[0]) as f:
    for start,end,scale,name in [(0,67,2.9,"school"),(67.8,122,1.8,"voyage"),(125.8,160,1.05,"home")]:
        f.setpos(round(start*48000))
        raw=f.readframes(round((end-start)*48000))
        data=audioop.tomono(raw,2,.5,.5)
        data=audioop.ratecv(data,2,1,48000,24000,None,1,1)[0]
        data=audioop.mul(data,2,min(scale,30000/audioop.max(data,2)))
        print(name,len(data)/48000,audioop.rms(data,2),audioop.max(data,2))
        with wave.open(name+'.wav','wb') as clip:
            clip.setparams((1,2,24000,0,'NONE','not compressed'))
            clip.writeframes(data)
