export type ParseResult={ok:true;number:number;confidence:number}|{ok:false;reason:string};
export function parseOCRNumber(text:string,confidence=100):ParseResult{const matches=text.match(/\d+/g)??[]; if(matches.length!==1)return{ok:false,reason:matches.length?'Multiple numbers detected':'No clear number detected'}; const normalized=matches[0].replace(/^0+(?=\d)/,''); const number=Number(normalized); if(!Number.isInteger(number)||number<1||number>88)return{ok:false,reason:'Lucky number must be between 1 and 88'}; return{ok:true,number,confidence};}

export function selectOCRConsensus(readings:Array<{text:string;confidence:number}>):ParseResult{
 const valid=readings.map(({text,confidence})=>parseOCRNumber(text,confidence)).filter((result):result is Extract<ParseResult,{ok:true}>=>result.ok);
 if(!valid.length)return{ok:false,reason:'No clear number detected'};
 const groups=new Map<number,{count:number,totalConfidence:number,bestConfidence:number}>();
 for(const reading of valid){const group=groups.get(reading.number)??{count:0,totalConfidence:0,bestConfidence:0};group.count++;group.totalConfidence+=Math.max(0,reading.confidence);group.bestConfidence=Math.max(group.bestConfidence,reading.confidence);groups.set(reading.number,group)}
 const ranked=[...groups.entries()].sort(([,a],[,b])=>b.count-a.count||b.totalConfidence-a.totalConfidence||b.bestConfidence-a.bestConfidence);
 const[number,winner]=ranked[0];const runnerUp=ranked[1]?.[1];const average=winner.totalConfidence/winner.count;
 const unanimous=winner.count===valid.length&&valid.length>=3;
 const agreed=winner.count>=2&&winner.count>(runnerUp?.count??0)&&(average>=45||unanimous);
 const exceptionallyClear=valid.length===1&&winner.bestConfidence>=92;
 if(!agreed&&!exceptionallyClear)return{ok:false,reason:'The scan was uncertain. Enter the printed number instead.'};
 return{ok:true,number,confidence:Math.round(average)};
}
