"""Render authored silent visual briefings; never generates a spoken voice.

The original illustrated scenes are assets; crop/pan/text are video editing.
Each segment gives evidence used by the accompanying comprehension task.
"""
from pathlib import Path
import json,subprocess,textwrap
from PIL import Image,ImageDraw,ImageFont
ROOT=Path(__file__).resolve().parents[1]
FONT='/System/Library/Fonts/Supplemental/Arial.ttf'
BOLD='/System/Library/Fonts/Supplemental/Arial Bold.ttf'
SCENES={
'3a':[(1,'2.00 · Prepare a backup','Save a copy now in case the computer stops working.'),(2,'Before sending','Do not send the proposal unless Jo approves the figures.'),(0,'3.00 · Keep the break','Take a short break even if the proposal is unfinished.'),(2,'Emergency plan','In case of a power cut, use the printed contact list.')],
'3b':[(2,'Saturday · One event','The shift is from 10 a.m. to 6 p.m. Further work is not guaranteed.'),(3,'Agree the terms','A fixed fee is agreed before work begins. The card says nothing about travel costs.'),(2,'Before 11 a.m.','Collect your badge at reception and check the guest list.'),(0,'Your break','Staff may use the break room. Lunch is provided: bringing your own is not required.')],
'3c':[(3,'Show the evidence','Nadia spotted a guest-list error, told the team and corrected it before opening.'),(2,'Keep it honest','She has worked with volunteers. She has not managed paid staff yet.'),(3,'Ask what it means','Does “flexible” mean working hours, or taking on different tasks?'),(3,'Your turn','Which example demonstrates a strength? What would you clarify before answering?')],
'3d':[(3,'Mina’s priority','Mina would rather help people learn than spend the whole day on her own.'),(0,'Tom’s priority','Tom prefers predictable tasks and independent work.'),(2,'Two roles','A library workshop assistant explains activities. A solo archive scanner follows a regular routine.'),(1,'Before deciding','The overnight stock job involves night work. Ask about the hours and training for the other two roles.')],
'3-review':[(2,'Rain plan','In case of rain, move the outdoor display inside.'),(0,'Keep the quiet area','Keep it even if only one visitor needs it.'),(3,'One job at a time','Do not accept another delivery job unless the organiser confirms this delivery’s time.'),(1,'Prepare the backup','Charge the spare tablet in case the main one runs low. Open at ten after the safety check.')]
}
for code,scenes in SCENES.items():
 slug='speakout-b1plus-unit3-review' if code=='3-review' else f'speakout-b1plus-{code}-extra'; folder=ROOT/'quests'/slug
 if not folder.exists():continue
 board=Image.open(ROOT/'quests/assets/b1plus-extra'/f'unit{code[0]}.png').convert('RGB');w,h=board.size
 temp=ROOT/'tmp/video-briefings'/slug;temp.mkdir(parents=True,exist_ok=True)
 clips=[]
 for i,(panel,heading,text) in enumerate(scenes):
  im=Image.new('RGB',(1280,720),'#f8f1e8');draw=ImageDraw.Draw(im)
  box=(panel%2*w//2,panel//2*h//2,(panel%2+1)*w//2,(panel//2+1)*h//2)
  picture=board.crop(box);picture.thumbnail((690,520));im.paste(picture,(24+(690-picture.width)//2,116+(520-picture.height)//2))
  draw.text((42,30),'ENGLISH WITH ASYA  /  '+code.upper(),font=ImageFont.truetype(BOLD,23),fill='#78283e')
  y=142
  for line in textwrap.wrap(heading,23):draw.text((750,y),line,font=ImageFont.truetype(BOLD,34),fill='#78283e');y+=43
  y+=26
  for line in textwrap.wrap(text,26):draw.text((750,y),line,font=ImageFont.truetype(FONT,29),fill='#302329');y+=40
  draw.text((42,666),f'{i+1} / {len(scenes)}  ·  Read the evidence, then decide.',font=ImageFont.truetype(FONT,22),fill='#78283e')
  frame=temp/f'{i}.png';im.save(frame);clip=temp/f'{i}.mp4';clips.append(clip)
  subprocess.run(['ffmpeg','-v','error','-y','-loop','1','-i',str(frame),'-t','7','-vf','scale=1280:720,format=yuv420p','-r','12','-c:v','libx264','-preset','fast','-crf','24','-an',str(clip)],check=True)
 (temp/'clips.txt').write_text(''.join(f"file '{p}'\n" for p in clips))
 subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',str(temp/'clips.txt'),'-c','copy','-movflags','+faststart',str(folder/'briefing.mp4')],check=True)
 (folder/'video-provenance.json').write_text(json.dumps({'kind':'authored-silent-visual-briefing','voice':'none','illustration':'built-in imagegen; unit3 board','renderer':'Pillow composition + ffmpeg H.264','segments':[{'seconds':7,'panel':p,'heading':h,'text':t} for p,h,t in scenes]},indent=2))
 print(slug,flush=True)
