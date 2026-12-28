// Educational, deliberately simplified toy model; units are illustrative millimetres and indices.
export const DAYS=30;
export const CROPS=Object.freeze({beans:{name:'Beans',ideal:55,low:13,high:29},rye:{name:'Rye',ideal:42,low:7,high:24},squash:{name:'Squash',ideal:68,low:17,high:32}});
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const round=v=>Math.round(v*100)/100;
const scenarioSeeds={balanced:7,dry:19,wet:31};
export function weather(scenario='balanced'){
  if(!(scenario in scenarioSeeds))throw new Error('Unknown scenario.');
  let seed=scenarioSeeds[scenario]; const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/2**32};
  return Array.from({length:DAYS},(_,i)=>({day:i+1,rain:round(rand()<({balanced:.34,dry:.15,wet:.58}[scenario])?rand()*22:0),temperature:round(({balanced:22,dry:28,wet:19}[scenario])+rand()*9-4.5),sun:round(3+rand()*7)}));
}
export function validateWeather(rows){
  if(!Array.isArray(rows)||rows.length!==DAYS)throw new Error('Exactly 30 daily weather records are required.');
  return rows.map((r,i)=>{
    if(!r||!['day','rain','temperature','sun'].every(k=>typeof r[k]==='number'&&Number.isFinite(r[k]))||r.day!==i+1||r.rain<0||r.rain>100||r.temperature<-20||r.temperature>50||r.sun<0||r.sun>24)throw new Error('Invalid weather values on day '+(i+1)+'.');
    return {day:r.day,rain:r.rain,temperature:r.temperature,sun:r.sun};
  });
}
export function parseWeather(csv){
  const lines=csv.replace(/^\uFEFF/,'').trim().split(/\r?\n/);if(lines.shift()?.trim()!=='day,rain,temperature,sun')throw new Error('Expected header: day,rain,temperature,sun');
  const rows=lines.map((line,i)=>{let f=line.split(',').map(v=>v.trim());if(f.length!==4||f.some(v=>!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(v)))throw new Error('Invalid CSV record '+(i+2)+'.');const [day,rain,temperature,sun]=f.map(Number);return {day,rain,temperature,sun};});
  return validateWeather(rows);
}
export function begin({crop='beans',scenario='balanced',records=null}={}){
  if(!CROPS[crop])throw new Error('Unknown crop.');
  const series=records?validateWeather(records):weather(scenario);
  return {crop,scenario:records?'custom':scenario,records:series,day:0,soil:55,reservoir:180,growth:0,stress:0,drainage:0,history:[]};
}
export function advance(state,irrigation){
  if(state.day>=DAYS)throw new Error('The season is complete.');
  if(![0,8,16,24].includes(irrigation)||irrigation>state.reservoir)throw new Error('Choose an available irrigation amount.');
  const w=state.records[state.day], c=CROPS[state.crop];
  const evaporation=round(clamp(1.8+.24*(w.temperature-12)+.44*w.sun,0,20));
  const available=state.soil+w.rain+irrigation,drain=round(Math.max(0,available-100));
  const soil=round(clamp(available-evaporation-drain,0,100));
  const moisture=clamp(1-Math.abs(soil-c.ideal)/(soil>c.ideal?60:Math.max(c.ideal,1)),0,1);
  const thermal=clamp(1-(Math.max(c.low-w.temperature,0)+Math.max(w.temperature-c.high,0))/16,0,1);
  const light=clamp(w.sun/7,0,1);
  const dailyGrowth=round(100/DAYS*moisture*thermal*light);
  const stress=round(1-moisture*thermal);
  const row={...w,irrigation,evaporation,soil,drain,growth:dailyGrowth,stress,reservoir:round(state.reservoir-irrigation)};
  return {...state,day:state.day+1,soil,reservoir:row.reservoir,growth:round(state.growth+dailyGrowth),stress:round(state.stress+stress),drainage:round(state.drainage+drain),history:[...state.history,row]};
}
export function undo(state){
  if(state.history.length===0)return state;
  const initial=begin({crop:state.crop,scenario:state.scenario==='custom'?'balanced':state.scenario,records:state.scenario==='custom'?state.records:null});
  return state.history.slice(0,-1).reduce((s,r)=>advance(s,r.irrigation),initial);
}
export function score(state){return round(clamp(state.growth*.85 + state.reservoir/180*15,0,100));}
export function exportSeason(state){return {schema:1,educational:true,weatherSource:state.scenario==='custom'?'user-provided':'synthetic',...state,score:score(state)};}
