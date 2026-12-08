const bank = words => words.map(value => ({value, label:value}));
const row = (prompt, answer, explanation, options) => ({prompt, accepted:Array.isArray(answer)?answer:[answer], explanation, ...(options?{options:bank(options)}:{})});
const choice = (title, instruction, rows, extra={}) => ({title,type:'choice',instruction,rows:rows.map(x=>row(...x)),...extra});
const cards = (title, instruction, words, rows, extra={}) => ({title,type:'bank',instruction,bank:bank(words),inlineGaps:true,rows:rows.map(x=>row(...x)),...extra});
const sequence = (title, rows) => ({title,type:'sequence',instruction:'Build each sentence from the phrase cards. Select a card in your sentence to remove it.',rows:rows.map(([prompt,tokens,answer,explanation])=>({...row(prompt,answer,explanation),tokens}))});
const dialogue=(title, instruction, prompts, criteria, modelAnswer)=>({title,type:'dialogue',instruction,rows:prompts.map(prompt=>({prompt})),criteria,modelAnswer,hint:'Use the turn cards, then swap roles. Your own sensible choices are welcome; there is no single correct personal answer.'});
const writing=(title,instruction,prompt,criteria,modelAnswer,range=[70,100])=>({title,type:'writing',instruction,rows:[{prompt}],criteria,modelAnswer,wordRange:range,printLines:12,hint:'Plan your message first. Check the purpose, reader and required details. Use the model only after your first draft.'});
module.exports={bank,row,choice,cards,sequence,dialogue,writing};
