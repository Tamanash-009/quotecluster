import{readJobs,evaluate,query,demoCSV}from './model.mjs';
const $=id=>document.getElementById(id),fmt=n=>Number(n).toFixed(1);
let current=null;
let importGeneration=0;
function clearQuote(){for(const id of ['point','band','risk'])$(id).textContent='—';$('peers').replaceChildren()}
function clear(){current=null;clearQuote();for(const id of ['mae','baseline','radius','split'])$(id).textContent='—';$('verdict').textContent='Fit the model to compare errors.';$('chart').replaceChildren()}
function estimate(){clearQuote();if(!current)return;try{const q=query(['units','complexity','travel','setup'].map(id=>$(id).value));const p=current.model.predict(q),r=current.radius;$('point').textContent=fmt(p.point);$('band').textContent=fmt(Math.max(0,p.point-r))+'–'+fmt(p.point+r)+' hr';$('risk').textContent=p.outside?'Outside at least one historical feature range. Require human review.':p.closest>2?'Distant nearest match; treat this as weak evidence.':'Within observed ranges. Confirm scope before quoting.';for(const p0 of p.nearest){let tr=document.createElement('tr');for(const v of [p0.id,...p0.x,fmt(p0.y),p0.d.toFixed(2)]){let td=document.createElement('td');td.textContent=v;tr.append(td)}$('peers').append(tr)}}catch(e){$('risk').textContent=e.message}}
function chart(series){let max=Math.max(1,...series.flatMap(r=>[r.actual,r.pred])),s='<svg viewBox="0 0 320 235" role="img" aria-label="Held-out actual versus predicted hours">',x=v=>25+(v/max)*274;for(let i=0;i<series.length;i++){const y=12+i*(200/Math.max(1,series.length-1)),r=series[i];s+='<line x1="'+x(r.actual)+'" x2="'+x(r.pred)+'" y1="'+y+'" y2="'+y+'" stroke="#6b7e90" stroke-width="2"/><circle cx="'+x(r.actual)+'" cy="'+y+'" r="3.5" fill="#b6e36d"/><circle cx="'+x(r.pred)+'" cy="'+y+'" r="3" fill="#f1bc6d"/>'}s+='<line x1="25" x2="299" y1="218" y2="218" stroke="#6b7e90"/><text x="25" y="230" font-size="10" fill="#a9b7c4">0h</text><text x="299" text-anchor="end" y="230" font-size="10" fill="#a9b7c4">'+fmt(max)+'h</text><text x="100" y="230" font-size="10" fill="#b6e36d">● actual</text><text x="175" y="230" font-size="10" fill="#f1bc6d">● prediction</text></svg>';$('chart').innerHTML=s}
function train(){importGeneration++;clear();$('status').classList.remove('error');try{const records=readJobs($('csv').value);current=evaluate(records,Number($('neighbors').value));const r=current;$('split').textContent=r.training+' train / '+r.testing+' test · order as provided';$('mae').textContent=fmt(r.mae);$('baseline').textContent=fmt(r.baseline);$('radius').textContent=fmt(r.radius);$('verdict').textContent=r.mae<r.baseline?'kNN beat the mean-hours baseline on these held-out jobs.':'The mean-hours baseline matched or beat kNN. More or better data may help.';chart(r.series);$('status').textContent='Model evaluated and refitted locally.';estimate()}catch(e){$('status').textContent=e.message;$('status').classList.add('error')}}
function setDemo(){$('csv').value=demoCSV();$('source').textContent='Synthetic sample — no customer records';train()}
$('train').onclick=train;$('demo').onclick=setDemo;$('estimate').onclick=estimate;$('neighbors').addEventListener('change',()=>{importGeneration++;clear();$('status').textContent='Neighbor count changed. Fit again.'});
$('csv').addEventListener('input',()=>{importGeneration++;clear();$('source').textContent='Edited source — user-provided, unverified';$('status').textContent='Source changed. Fit again.';$('status').classList.remove('error')});
for(const id of ['units','complexity','travel','setup'])$(id).addEventListener('input',clearQuote);
$('file').addEventListener('change',async e=>{
 const f=e.target.files[0];if(!f)return;e.target.value='';
 const generation=++importGeneration;clear();$('status').classList.remove('error');$('status').textContent='Reading CSV locally…';
 try{
  if(f.size>2_000_000)throw Error('CSV must be at most 2 MB.');
  const value=await f.text();if(generation!==importGeneration)return;
  $('csv').value=value;$('source').textContent='Imported locally — user-provided, unverified';train();
 }catch(err){if(generation!==importGeneration)return;$('status').textContent=err.message;$('status').classList.add('error')}
});
$('dismiss').onclick=()=>{$('onboard').hidden=true;try{localStorage.setItem('qc-onboard','1')}catch{}};
try{if(localStorage.getItem('qc-onboard'))$('onboard').hidden=true}catch{}
$('install').onclick=()=>$('guide').showModal();$('closeGuide').onclick=()=>$('guide').close();setDemo();setTimeout(()=>$('splash').hidden=true,450);if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
