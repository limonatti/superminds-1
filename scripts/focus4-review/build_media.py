from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import json,subprocess,math,wave,struct
ROOT=Path(__file__).resolve().parents[2]
C=json.loads((Path(__file__).parent/'content.json').read_text())
OUT=ROOT/'focus-4-active-teach/resources/review-1-1-1-4'
TMP=ROOT/'tmp/pdfs/focus4-review/media';TMP.mkdir(parents=True,exist_ok=True)
FF='/opt/homebrew/bin/ffmpeg'
FONT='/System/Library/Fonts/Supplemental/'
def f(sz,bold=False):return ImageFont.truetype(FONT+('Arial Bold.ttf' if bold else 'Arial.ttf'),sz)
BURG='#722e46';INK='#29272c';TEAL='#25635e';GOLD='#bf9048';BEIGE='#f5eee3'
def run(cmd):subprocess.run(cmd,check=True,stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)
def duration(path):return float(subprocess.check_output(['/opt/homebrew/bin/ffprobe','-v','error','-show_entries','format=duration','-of','default=nw=1:nk=1',str(path)]))
def speech(text,voice,name,rate=153):
 txt=TMP/(name+'.txt');aiff=TMP/(name+'.aiff');wav=TMP/(name+'.wav');oldtext=txt.read_text() if txt.exists() else '';txt.write_text(text)
 if wav.exists() and wav.stat().st_size>1000 and oldtext==text:return wav
 run(['/usr/bin/say','-v',voice,'-r',str(rate),'-f',str(txt),'-o',str(aiff)])
 run([FF,'-y','-i',str(aiff),'-ar','44100','-ac','1',str(wav)])
 return wav

def concatenate(paths,target,pause=1.4):
 sil=TMP/'silence.wav'
 run([FF,'-y','-f','lavfi','-i','anullsrc=r=44100:cl=mono','-t',str(pause),str(sil)])
 listing=TMP/(target.stem+'.concat');listing.write_text('\n'.join("file '"+str(p)+"'" for pair in [(p,sil) for p in paths] for p in pair))
 # paths include an apostrophe in ROOT: use relative file names in the concat file
 listing.write_text('\n'.join("file '"+p.name+"'" for pair in [(p,sil) for p in paths] for p in pair))
 run([FF,'-y','-f','concat','-safe','0','-i',str(listing),'-af','loudnorm=I=-18:TP=-2:LRA=7','-codec:a','libmp3lame','-b:a','128k',str(target)])
 return duration(target)
meta={}
for group,filename in [('audioA','audio-a.mp3'),('audioB','audio-b.mp3')]:
 paths=[speech(seg['text'],seg['voice'],f'{group}-{i}',150 if group=='audioB' else 153) for i,seg in enumerate(C[group])]
 meta[filename]={'duration':concatenate(paths,OUT/filename),'voice':[s['voice'] for s in C[group]],'segments':[duration(p) for p in paths]}
 print(filename,meta[filename],flush=True)

def label(d,xy,text,size=25,fill=INK,bold=False):d.text(xy,text,font=f(size,bold),fill=fill)
def icon(d,kind,x,y,s=1):
 def rect(box,fill,outline=INK,w=2):d.rounded_rectangle(tuple(int(v*s+(x if i%2==0 else y)) for i,v in enumerate(box)),radius=int(8*s),fill=fill,outline=outline,width=w)
 def ellipse(box,fill):d.ellipse(tuple(int(v*s+(x if i%2==0 else y)) for i,v in enumerate(box)),fill=fill,outline=INK,width=2)
 if kind=='bread':
  rect((0,10,105,60),'#d9ac6b');ellipse((0,0,105,40),'#e3bb80')
  for xx in [20,45,70]:d.line((x+xx*s,y+10*s,x+(xx+12)*s,y+32*s),fill='#976329',width=3)
 elif kind=='key':
  ellipse((0,0,40,40),GOLD);ellipse((11,11,29,29),BEIGE);rect((34,14,100,27),GOLD);rect((79,20,89,40),GOLD)
 elif kind=='coffee':
  ellipse((75,12,112,58),'#ffffff');ellipse((84,21,104,49),BEIGE);rect((0,0,86,66),'#fff');ellipse((0,-6,86,19),'#6c4739')
 elif kind=='eggs':
  rect((-5,40,112,68),'#c7b7a1');
  for xx in [0,35,70]:ellipse((xx,0,xx+32,56),'#fff8e7')
 elif kind=='yoghurt':
  rect((5,0,90,76),'#fff');rect((0,-7,95,8),BURG);label(d,(x+12*s,y+27*s),'YOGHURT',int(12*s),TEAL,True)
 elif kind=='onion':
  ellipse((6,8,88,78),'#cca4bd');d.line((x+47*s,y+11*s,x+42*s,y-10*s),fill=TEAL,width=5)
  d.arc((x+20*s,y+10*s,x+76*s,y+78*s),90,270,fill='#9b6f8c',width=3)
 elif kind=='juice':
  rect((4,0,85,82),'#edc17a');rect((4,0,85,14),TEAL);label(d,(x+15*s,y+23*s),'ORANGE',int(13*s),INK,True);label(d,(x+22*s,y+45*s),'JUICE',int(15*s),INK,True)
 elif kind=='olives':
  rect((5,0,90,81),'#f1eee0');rect((0,-5,95,7),TEAL)
  for xx,yy in [(20,20),(45,20),(65,38),(30,44),(50,58)]:ellipse((xx,yy,xx+16,yy+22),'#697c45')

scenes={}
def base(title,kicker):
 im=Image.new('RGB',(1280,720),BEIGE);d=ImageDraw.Draw(im);d.rectangle((0,0,1280,13),fill=BURG);label(d,(52,35),'ENGLISH WITH ASYA   /   THE LEARNING EDIT',20,BURG,True);label(d,(52,80),title,44,BURG,True);label(d,(52,139),kicker,24,TEAL);return im,d
for sc in ['then','now']:
 im,d=base('Two years ago' if sc=='then' else 'These days','Alex’s desk / notice the calendar, result and phone')
 d.rounded_rectangle((38,215,1242,634),radius=25,fill='#fff',outline='#d6c7bf',width=2)
 label(d,(70,243),'LESSONS THIS WEEK',25,TEAL,True)
 for i,day in enumerate(['MON','TUE','WED','THU','FRI']):
  x=70+i*91;label(d,(x,298),day,20,INK,True);yes=sc=='now' or i in [1,3]
  d.rounded_rectangle((x,336,x+68,404),radius=8,fill='#e6f0e9' if yes else '#f4e2df')

  if yes:d.line([(x+16,370),(x+29,384),(x+53,354)],fill=TEAL,width=5)
  else:
   d.line([(x+21,354),(x+48,386)],fill=BURG,width=5);d.line([(x+48,354),(x+21,386)],fill=BURG,width=5)
 label(d,(70,443),'tick = attended    cross = skipped',21,INK)
 d.rounded_rectangle((584,257,870,503),radius=15,fill=BEIGE);label(d,(608,280),'EXAM RESULT',25,BURG,True);label(d,(612,331),'51 / 100' if sc=='then' else '88 / 100',43,INK,True);label(d,(615,404),'Pass mark: 50',24,INK)
 if sc=='then':
  d.rounded_rectangle((1001,279,1135,511),radius=18,fill='#303238');d.rectangle((1010,305,1126,482),fill='#abd4d4');label(d,(1027,338),'ON',31,INK,True)
  for i in range(3):d.rounded_rectangle((1020,395+i*23,1116,410+i*23),radius=3,fill='white')
  label(d,(959,548),'phone on desk',22,INK)
 else:
  d.rounded_rectangle((948,281,1182,520),radius=14,fill='#dfc8aa',outline=INK,width=3);label(d,(977,297),'PHONE BOX',21,INK,True)
  d.rounded_rectangle((1007,340,1122,487),radius=10,fill='#303238');label(d,(1032,398),'OFF',26,'white',True);label(d,(958,548),'put away to focus',22,INK)
 label(d,(70,574),'What changed? Use visual evidence, not guesses.',24,TEAL)
 scenes[sc]=im
for sc in ['route','recall','end']:
 im,d=base('The memory route' if sc!='recall' else 'Now recall the eight objects','Door → desk → window → shelf / pause whenever you need')
 for i,(x,name) in enumerate([(35,'1  DOOR'),(348,'2  DESK'),(661,'3  WINDOW'),(974,'4  SHELF')]):
  d.rounded_rectangle((x,228,x+272,602),radius=18,fill='#fff',outline='#d6c7bf',width=2);label(d,(x+24,250),name,26,TEAL,True)
  if name.endswith('DOOR'):d.rectangle((x+45,308,x+230,562),outline='#b8a794',width=5)
  elif name.endswith('DESK'):d.line((x+20,472,x+250,472),fill='#b8a794',width=12)
  elif name.endswith('WINDOW'):
   d.rectangle((x+25,310,x+247,570),outline='#b8a794',width=5);d.line((x+136,310,x+136,570),fill='#b8a794',width=4)
  else:
   for yy in [427,567]:d.line((x+20,yy,x+250,yy),fill='#b8a794',width=10)
  if sc!='recall':
   for j,kind in enumerate([['bread','key'],['coffee','eggs'],['yoghurt','onion'],['juice','olives']][i]):icon(d,kind,x+72,335+j*139,1.13)
  else:label(d,(x+105,407),'?',66,BURG,True)
 label(d,(52,637),'Watch → connect → recall → check. No timer, no score.',25,BURG)
 scenes[sc]=im
im,d=base('The room of ideas','A visual lesson / Focus 4 Second Edition · 1.1–1.4')
label(d,(100,267),'1   Compare Alex’s old and new habits.',36,INK,True)
label(d,(100,350),'2   Follow a route and remember eight objects.',36,INK,True)
label(d,(100,433),'3   Explain what helped you remember.',36,INK,True)
label(d,(100,557),'Some answers are visible, but never spoken.',29,TEAL)
scenes['intro']=im
for name,im in scenes.items():im.save(TMP/(name+'.png'))
scenes['intro'].save(OUT/'video-poster.jpg',quality=90)
# Narration fits fixed scene durations; segment audio is padded, never stretched.
segments=[];subtitles=['WEBVTT',''];offset=0
for i,seg in enumerate(C['video']):
 wav=speech(seg['text'],'Daniel',f'video-{i}',158);dur=duration(wav)
 if dur>seg['duration']-.3:raise ValueError(f'Narration too long for scene {i}: {dur}')
 padded=TMP/f'video-pad-{i}.wav';run([FF,'-y','-i',str(wav),'-af','apad','-t',str(seg['duration']),str(padded)]);segments.append(padded)
 def ts(sec):return f'{int(sec)//60:02}:{int(sec)%60:02}.{int((sec%1)*1000):03}'
 subtitles += [f'{ts(offset)} --> {ts(offset+dur)}',seg['text'],''];offset+=seg['duration']
(OUT/'video-captions.vtt').write_text('\n'.join(subtitles))
listing=TMP/'video-audio.concat';listing.write_text('\n'.join("file '"+p.name+"'" for p in segments))
run([FF,'-y','-f','concat','-safe','0','-i',str(listing),'-af','loudnorm=I=-18:TP=-2:LRA=7',str(TMP/'video-voice.wav')])
cmd=[FF,'-y','-f','rawvideo','-vcodec','rawvideo','-pix_fmt','rgb24','-s','1280x720','-r','12','-i','-','-i',str(TMP/'video-voice.wav'),'-c:v','libx264','-preset','fast','-crf','20','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-movflags','+faststart','-shortest',str(OUT/'room-of-ideas.mp4')]
p=subprocess.Popen(cmd,stdin=subprocess.PIPE,stdout=subprocess.DEVNULL,stderr=open(TMP/'ffmpeg-video.log','w'))
for seg in C['video']:
 total=seg['duration']*12
 for fr in range(total):
  frame=scenes[seg['scene']].copy();d=ImageDraw.Draw(frame)
  # Gentle sequential focus gives the familiar-place route a temporal dimension.
  if seg['scene']=='route':
   ix=min(3,int(fr/total*4));x=[35,348,661,974][ix];d.rounded_rectangle((x,228,x+272,602),radius=18,outline=GOLD,width=7)
  if seg['scene'] in ['then','now']:
   ix=min(2,int(fr/total*3));bounds=[(55,238,557,490),(578,250,880,510),(937,260,1205,570)][ix];d.rounded_rectangle(bounds,radius=12,outline=GOLD,width=5)
  if fr<8:frame=Image.blend(Image.new('RGB',frame.size,BEIGE),frame,fr/8)
  p.stdin.write(frame.tobytes())
p.stdin.close();p.wait()
if p.returncode:raise RuntimeError('Video encoding failed')
meta['room-of-ideas.mp4']={'duration':duration(OUT/'room-of-ideas.mp4'),'size':[1280,720],'scenes':C['video']}
(OUT/'media-metadata.json').write_text(json.dumps(meta,indent=2,ensure_ascii=False))
print('Video complete',meta['room-of-ideas.mp4']['duration'],flush=True)
