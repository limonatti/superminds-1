/* Rebuild a transcript index and separate interaction / typing coverage from supplied local sources. */
const fs=require('node:fs'),vm=require('node:vm');
const base='outcomes-beginner-active-teach/',w={window:{}};
for(const f of ['course','exercises','interactions-data'])vm.runInNewContext(fs.readFileSync(base+'assets/'+f+'.js','utf8'),w);
const D=w.window.OUTCOMES,bank=w.window.OUTCOMES_EXERCISES,I=require('../'+base+'assets/interactions.js');
// Missing page associations verified against the printed track markers.
const mediaPages={38:18,41:19,61:29,76:36,77:37,78:38,79:38,89:46,103:52,108:55,113:57,124:65,125:66,131:71,139:74,149:83,159:91,171:100,180:108,192:117,193:118,194:118,199:121,200:122,204:124,205:124,208:126,212:128,213:128,216:130,218:132,219:132,223:133,225:135,228:137};
for(const m of D.media){if(m.book==='sb'&&mediaPages[m.track])m.pages=[mediaPages[m.track]];if(m.book==='wb'&&m.track==='4.2')m.pages=[23]}
fs.writeFileSync(base+'assets/course.js','window.OUTCOMES='+JSON.stringify(D)+';\n');
const transcript={};
const wbPages={78:['1.1','1.2','1.3','1.4','1.5','1.6','1.7','2.1','2.2','2.3'],79:['2.4','3.1','3.2','3.3','4.1','4.2','4.3'],80:['4.4','4.5','4.6','5.1','5.2','5.3'],81:['5.4','6.1','6.2','6.3','6.4','7.1'],82:['7.2','7.3','8.1','8.2','8.3','8.4'],83:['8.5','8.6','9.1','9.2','9.3','9.4','10.1','10.2'],84:['10.3','11.1','11.2','11.3','12.1'],85:['12.2']};
// Page numbers here are image IDs (printed WB page + 1). Explicit continuation pages were checked against the originals.
const continues={'2.3':79,'4.3':80,'7.1':82,'8.1':82,'10.2':84,'11.2':84,'12.1':85};
for(const [page,tracks] of Object.entries(wbPages))for(const track of tracks)transcript['wb:'+track]={kind:'script',pages:[+page,...(continues[track]&&continues[track]!==+page?[continues[track]]:[])]};
for(const p of D.books.sb.pages.filter(p=>p.page>=148&&p.page<=165))for(const match of p.text.matchAll(/TRACKS?\s+(\d+)(?:\s*&\s*(\d+))?/g))for(const track of match.slice(1).filter(Boolean))transcript['sb:'+track]={kind:'script',pages:[p.id,...(p.page<165?[p.id+1]:[])]};
for(const media of D.media){const id=media.book+':'+media.track;if(!transcript[id])transcript[id]={kind:'printed',pages:D.books[media.book].pages.filter(p=>media.pages.includes(p.page)).map(p=>p.id)}}
const regions=JSON.parse(fs.readFileSync(base+'data/transcript-regions.json'));for(const [track,boxes] of Object.entries(regions))transcript['wb:'+track].regions=boxes;
// SB Unit 3: the four scripts end on printed p. 151. Track 57 uses the box on p. 27.
// Coordinates relative to the transcript viewer's 1281 x 1643 SVG canvas.
const sb27Regions = {
  "55": [154, 0.087, 0.078, 0.394, 0.314],
  "56": [154, 0.087, 0.393, 0.394, 0.123],
  "57": [30, 0.502, 0.249, 0.408, 0.157],
  "58": [154, 0.087, 0.517, 0.394, 0.252],
  "59": [154, 0.087, 0.77, 0.394, 0.084]
};
for (const [track, [page, ...box]] of Object.entries(sb27Regions)) {
  const entry = transcript['sb:' + track];
  entry.pages = [page];
  entry.regions = [{page, box}];
}
// SB pp. 28–29: the complete phrase list is on p. 151, the four accounts on p. 29.
const sb28Regions = {
  "60": [{"page": 154, "box": [0.502, 0.039, 0.39, 0.198]}],
  "61": [{"page": 32, "box": [0.046447, 0.166667, 0.457256, 0.203463]},
    {"page": 32, "box": [0.512959, 0.166667, 0.440594, 0.203463]},
    {"page": 32, "box": [0.046447, 0.376623, 0.457256, 0.204185]},
    {"page": 32, "box": [0.512959, 0.376623, 0.440594, 0.204185]}]
};
for (const [track, regions] of Object.entries(sb28Regions)) {
  const entry = transcript['sb:' + track];
  entry.pages = [regions[0].page];
  entry.regions = regions;
}
fs.writeFileSync(base+'assets/transcripts.js','window.OUTCOMES_TRANSCRIPTS='+JSON.stringify(transcript)+';\n');
const personal=e=>e.responseMode==='oral'||(e.check.mode!=='items'&&e.kind!=='writing'&&!/\bwrite|\bcomplete|\bcorrect|\bspell|\bfill|\brewrite/i.test(e.instruction));
const baseline=JSON.parse(fs.readFileSync('scripts/outcomes-audit/typing-baseline.json'));
const reasons={
 'writing-spelling':'Own writing, spelling, correction, or production of a grammatical form; no supplied final-form bank.',
 'independent-retrieval':'Recall or extract an answer from the recording, reading or picture; a final-answer bank would change this objective.'
};
const report={version:2,scope:'Existing Outcomes Beginner only; source edition and IDs retained',pedagogy:{totalExisting:0,automatic:0,selfOrModel:0,manualSourceComparison:'Source-control candidates inspected across all 12 units; remaining typing classified by instruction and sampled by unit. Not a claim of manually re-authoring all tasks.'},interaction:{tasks:0,byKind:{},personalRoutes:0,compoundTasks:0,sourceViews:0,additionalSourceControlTasks:0},typing:{tasksWithRequiredTypedFields:0,requiredFields:0,originalSlotsRequiringTyping:0,optionalNotesTasks:0,byReason:{},reasonDefinitions:reasons,classificationMethod:'Instruction-based categories, with manual source checks of choice/bank/order candidates and representative exceptions in all 12 units. Counts are independently checked against mounted DOM controls.',baseline:{commit:baseline.commit,...baseline.summary}},units:{},tasks:[],vocabulary:{builderPages:D.books.vocab.pages.length,referencePages:D.books.sb.pages.filter(p=>p.section==='vocabulary').length},media:{files:D.media.length,scriptPages:0,printedTaskPages:0}};
for(const [page,tasks] of Object.entries(bank))for(const e of tasks){
 const specs=I.spec(e,w.window.OUTCOMES_INTERACTIONS[e.id]),kind=personal(e)?'personal':e.check.mode!=='items'?'writing':'automatic';
 const fieldFormats=specs.map((f,i)=>e.check.items[i].given?['printed-example']:e.practice?.parts?.[i]?e.practice.parts[i].filter(p=>!p.given).map(p=>p.options?'choice':e.practice.banks?.[i]||e.practice.bank?'bank':'text'):[f.kind]);
 const typedCounts=fieldFormats.map(formats=>formats.filter(k=>k==='text').length);
 const required=kind==='personal'?0:kind==='writing'?e.count:typedCounts.reduce((a,b)=>a+b,0),slots=kind==='personal'?0:kind==='writing'?e.count:typedCounts.filter(n=>n>0).length;
 const kinds=[...new Set(fieldFormats.flat())];if(e.practice?.parts)kinds.push('separate-gaps');
 const reason=kind==='writing'||/spell|crossword|letters|vowels|capital|write.*(?:sentences?|questions?|words?|numbers?|dates?|phrases?)|make.*(?:sentences?|questions?)|correct|rewrite|negative|form|past|plural|complete.*words/i.test(e.instruction)?'writing-spelling':'independent-retrieval';
 report.pedagogy.totalExisting++;report.pedagogy[e.check.mode==='items'?'automatic':'selfOrModel']++;report.interaction.tasks++;report.interaction.sourceViews++;
 if(personal(e)){report.interaction.personalRoutes++;report.typing.optionalNotesTasks++}
 if(e.practice?.parts)report.interaction.compoundTasks++;if(e.practice?.sourceControls)report.interaction.additionalSourceControlTasks++;
 for(const k of kinds)report.interaction.byKind[k]=(report.interaction.byKind[k]||0)+1;
 if(required){report.typing.tasksWithRequiredTypedFields++;report.typing.requiredFields+=required;report.typing.originalSlotsRequiringTyping+=slots;const r=report.typing.byReason[reason]||={tasks:0,fields:0,originalSlots:0};r.tasks++;r.fields+=required;r.originalSlots+=slots}
 const u=report.units[e.unit]||={sb:0,wb:0,grammar:0,beforeTypedSlots:0,afterTypedSlots:0,afterTypedFields:0};u[e.grammar?'grammar':e.book]++;u.beforeTypedSlots+=baseline.tasks.find(t=>t.id===e.id)?.requiredSlots||0;u.afterTypedSlots+=slots;u.afterTypedFields+=required;
 report.tasks.push({id:e.id,page,unit:e.unit,goal:e.instruction,mode:kind,formats:kinds,requiredTypedFields:required,requiredTypedOriginalSlots:slots,typingReason:required?reason:null,originalAnswerSlots:e.count,printedExamples:e.check.items?.filter(f=>f.given).length||0});
}
report.typing.reductionOriginalSlots=baseline.summary.originalSlotsRequiringTyping-report.typing.originalSlotsRequiringTyping;
report.typing.reductionPercent=Math.round(report.typing.reductionOriginalSlots/baseline.summary.originalSlotsRequiringTyping*1000)/10;
for(const m of D.media)report.media[transcript[m.book+':'+m.track].kind==='script'?'scriptPages':'printedTaskPages']++;
fs.writeFileSync('scripts/outcomes-audit/refresh-coverage.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({...report,tasks:undefined},null,2));
