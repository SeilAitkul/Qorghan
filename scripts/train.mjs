import fs from 'node:fs';
import {FEATURES,sigmoid} from '../dist/engine.js';
let seed=11262026;const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
function dataset(n){return Array.from({length:n},()=>{const x=FEATURES.map((k,i)=>[1,2,6].includes(i)?+(rand()<.2):rand()**3);const w=[.65,.5,.8,1.1,2.3,5.5,2.7,.25,.5];const p=sigmoid(-5+x.reduce((s,v,i)=>s+v*w[i],0));return {x,y:+(rand()<p)};});}
const train=dataset(12000),val=dataset(3000),test=dataset(4000);let bias=0,weights=FEATURES.map(()=>0);
for(let epoch=0;epoch<650;epoch++){let gb=0,gw=weights.map(()=>0);for(const {x,y} of train){const d=sigmoid(bias+x.reduce((s,v,i)=>s+v*weights[i],0))-y;gb+=d;x.forEach((v,i)=>gw[i]+=d*v);}bias-=.6*gb/train.length;weights=weights.map((w,i)=>w-.6*(gw[i]/train.length+.0005*w));}
const model={version:'synthetic-logistic-v1',type:'logistic_regression',features:FEATURES,bias,weights,trainCount:train.length,validationCount:val.length,testCount:test.length,seed:11262026,notice:'Synthetic demonstration only. Labels generated probabilistically; not validated on banking data.'};
const full=x=>sigmoid(bias+x.reduce((s,v,i)=>s+v*weights[i],0));
const transaction=x=>x[0]*.45+x[1]*.25+x[2]*.3;
const rules=x=>.55*x[5]+.25*x[0]+.15*x[1]+.05*x[2];
function measure(fn){const negatives=val.filter(r=>!r.y).map(r=>fn(r.x)).sort((a,b)=>b-a);const threshold=negatives[Math.floor(negatives.length*.05)];let tp=0,fp=0,tn=0,fnn=0;for(const r of test){const yes=fn(r.x)>threshold;if(yes&&r.y)tp++;else if(yes)fp++;else if(r.y)fnn++;else tn++;}return {threshold,tp,fp,tn,fn:fnn,recall:tp/(tp+fnn),fpr:fp/(fp+tn),precision:tp/(tp+fp||1)};}
model.benchmark={targetFpr:.05,results:{rules:measure(rules),transaction:measure(transaction),qorghan:measure(full)},positive:test.filter(r=>r.y).length,negative:test.filter(r=>!r.y).length};
fs.writeFileSync(new URL('../dist/model.json',import.meta.url),JSON.stringify(model,null,2));console.log(JSON.stringify({model:model.version,train:model.trainCount,test:model.testCount,benchmark:model.benchmark},null,2));
