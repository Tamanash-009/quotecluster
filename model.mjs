import{parseCSV,numeric,mean,quantile,mae}from './csv.mjs';
export const features=['units','complexity','travel_km','setup_min'];
export function readJobs(text){
 const records=parseCSV(text,[...features,'hours']);
 if(records.length<20)throw Error('Provide at least 20 completed anonymized jobs.');
 return records.map((r,i)=>{
  const x=features.map(f=>numeric(r[f],f+' in row '+(i+2),f==='complexity'?5:10000));
  if(x[0]<=0||x[1]<1)throw Error('Units must be positive and complexity 1–5, row '+(i+2));
  const hours=numeric(r.hours,'hours in row '+(i+2),10000);if(hours<=0)throw Error('Completed hours must be positive, row '+(i+2));
  return {x,y:hours,id:i+1}
 });
}
export function fit(rows,k=5){
 if(rows.length<5||!Number.isInteger(k)||k<1||k>rows.length)throw Error('Choose valid k and training rows.');
 const centers=features.map((_,j)=>mean(rows.map(r=>r.x[j]))),scales=features.map((_,j)=>Math.sqrt(mean(rows.map(r=>(r.x[j]-centers[j])**2)))||1);
 const predict=x=>{
   const nearest=rows.map(r=>({id:r.id,x:r.x,y:r.y,d:Math.sqrt(r.x.reduce((s,v,j)=>s+((v-x[j])/scales[j])**2,0))})).sort((a,b)=>a.d-b.d||a.id-b.id).slice(0,k);
   const exact=nearest.filter(r=>r.d<1e-10),peers=exact.length?exact:nearest;
   const weights=peers.map(r=>exact.length?1:1/(r.d+.1)),p=peers.reduce((s,r,j)=>s+r.y*weights[j],0)/weights.reduce((s,v)=>s+v,0);
   const outside=features.some((_,j)=>x[j]<Math.min(...rows.map(r=>r.x[j]))||x[j]>Math.max(...rows.map(r=>r.x[j])));
   return {point:p,nearest,outside,closest:nearest[0].d}
 };
 return {predict,centers,scales}
}
export function evaluate(rows,k=5){
 const split=Math.floor(rows.length*.75),train=rows.slice(0,split),test=rows.slice(split),m=fit(train,k),baseline=mean(train.map(r=>r.y));
 const actual=test.map(r=>r.y),pred=test.map(r=>m.predict(r.x).point),radius=quantile(actual.map((v,i)=>Math.abs(v-pred[i])),.9);
 return {training:train.length,testing:test.length,mae:mae(actual,pred),baseline:mae(actual,test.map(()=>baseline)),radius,series:test.map((r,i)=>({id:r.id,actual:r.y,pred:pred[i]})),model:fit(rows,k)}
}
export function query(raw){const x=features.map((f,j)=>numeric(String(raw[j]),f,f==='complexity'?5:10000));if(x[0]<=0||x[1]<1)throw Error('Units must be positive and complexity between 1 and 5.');return x}
export function demoCSV(){let out=['units,complexity,travel_km,setup_min,hours'];for(let i=0;i<80;i++){let units=1+(i*7%17),complexity=1+(i*3%5),travel=(i*11%31),setup=15+(i*17%100),hours=(.55*units+.85*complexity+.035*travel+setup/60+Math.sin(i*2.4)*.6);out.push([units,complexity,travel,setup,hours.toFixed(2)].join(','))}return out.join('\n')}
