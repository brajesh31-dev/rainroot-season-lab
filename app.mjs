import {begin,advance,undo,score,exportSeason,parseWeather,DAYS,CROPS} from './model.mjs';
const $=id=>document.getElementById(id);let state=begin(),custom=null,selectedDay=null;
const choose=()=>Number(document.querySelector('input[name=irrigation]:checked').value);
function render(){
  const s=state,w=s.records[s.day],done=s.day===DAYS;
  $('source').textContent=(s.scenario==='custom'?'USER-PROVIDED WEATHER':'SYNTHETIC '+s.scenario.toUpperCase()+' WEATHER')+' · '+CROPS[s.crop].name.toUpperCase();$('soil').textContent=s.soil;$('water').textContent=s.reservoir;$('growth').textContent=s.growth;$('score').textContent=score(s);
  for(const [id,v] of [['soil-bar',s.soil],['water-bar',s.reservoir],['growth-bar',s.growth],['score-bar',score(s)]])$(id).value=v;
  $('day').textContent=done?'Season complete':'Day '+(s.day+1)+' / '+DAYS;
  $('rain').textContent=w?w.rain+' mm':'—';$('temp').textContent=w?w.temperature+' °C':'—';$('sun').textContent=w?w.sun+' h':'—';
  for(const radio of document.querySelectorAll('input[name=irrigation]'))radio.disabled=done||Number(radio.value)>s.reservoir;
  if(document.querySelector('input[name=irrigation]:checked').disabled)document.querySelector('input[value="0"][name=irrigation]').checked=true;
  $('advance').disabled=done;$('undo').disabled=s.day===0;$('advance').textContent=done?'Season complete':'Advance one day →';
  $('field').replaceChildren();for(let i=0;i<DAYS;i++){const row=s.history[i],b=document.createElement('button');b.type='button';b.className='plot '+(row?(row.soil<35?'dry':row.soil>70?'wet':'balanced'):'future');b.textContent=String(i+1);b.disabled=!row;b.setAttribute('aria-label',row?'Day '+(i+1)+', soil '+row.soil:'Day '+(i+1)+', not recorded');b.setAttribute('aria-pressed',String(selectedDay===i));b.addEventListener('click',()=>{selectedDay=i;render();$('field').children[i].focus();});$('field').append(b);}
  const selected=s.history[selectedDay??s.day-1];$('record').textContent=selected?'Day '+selected.day+': '+selected.rain+' rain + '+selected.irrigation+' irrigation − '+selected.evaporation+' evaporation − '+selected.drain+' drainage; soil '+selected.soil+'. Growth +'+selected.growth+'.':'The ledger is empty. Advance a day to see its water balance.';
  $('rows').replaceChildren();if(!s.history.length){const tr=document.createElement('tr'),td=document.createElement('td');td.colSpan=7;td.textContent='No decisions yet.';tr.append(td);$('rows').append(tr);}
  for(const row of s.history){const tr=document.createElement('tr');for(const k of ['day','rain','irrigation','evaporation','soil','growth','reservoir']){const td=document.createElement('td');td.textContent=String(row[k]);tr.append(td);}$('rows').append(tr);}
  $('record-count').textContent=s.day+' of '+DAYS+' days';
}
function reset(){state=begin({crop:$('crop').value,scenario:$('scenario').value==='custom'?'balanced':$('scenario').value,records:$('scenario').value==='custom'?custom:null});selectedDay=null;$('notice').textContent='New season started.';$('outcome').textContent='The field is ready.';render();}
$('restart').addEventListener('click',reset);
$('crop').addEventListener('change',()=>{$('notice').textContent='Crop choice is pending. Select Start / reset season to apply it.';});
$('scenario').addEventListener('change',()=>{$('notice').textContent='Weather choice is pending. Select Start / reset season to apply it.';});
$('advance').addEventListener('click',()=>{try{state=advance(state,choose());selectedDay=state.day-1;const a=state.history.at(-1);$('outcome').textContent='Day '+a.day+' recorded. Soil '+a.soil+'; growth +'+a.growth+'.';$('notice').textContent=state.day===DAYS?'Season complete. Compare your harvest index and remaining reservoir.':'One day advanced.';render();}catch(e){$('notice').textContent=e.message;}});
$('undo').addEventListener('click',()=>{state=undo(state);selectedDay=state.day-1;$('notice').textContent='Last day restored, including reservoir and soil.';$('outcome').textContent='You can choose a different irrigation amount.';render();});
$('import').addEventListener('change',async e=>{try{if(!e.target.files.length)return;const file=e.target.files[0];if(file.size>100000)throw new Error('CSV must be below 100 KB.');const rows=parseWeather(await file.text());custom=rows;if(!$('scenario').querySelector('option[value="custom"]')){const o=document.createElement('option');o.value='custom';o.textContent='Imported weather';$('scenario').append(o);}$('scenario').value='custom';reset();$('notice').textContent='Imported 30 user-provided weather records.';}catch(err){$('notice').textContent=err.message+' Existing season unchanged.';}finally{e.target.value='';}});
$('export').addEventListener('click',()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(exportSeason(state),null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='rainroot-season.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
render();
