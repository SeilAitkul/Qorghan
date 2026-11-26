export const FEATURES=['amountRatio','newRecipient','depositClosed','fanIn','rapidOut','recipientRisk','coaching','appSwitches','repeatAttempts'];
export const PROFILES={user:{name:'Менің шотым',initials:'МШ',balance:8500000},aigul:{name:'Айгүл Сәрсенова',initials:'АС',balance:12000000},daulet:{name:'Дәулет Мұратов',initials:'ДМ',balance:12000000},madina:{name:'Мадина Әлиева',initials:'МӘ',balance:450000},arman:{name:'Арман Омаров',initials:'АО',balance:1500000}};
const base={amountRatio:.2,newRecipient:0,depositClosed:0,fanIn:0,rapidOut:0,recipientRisk:0,coaching:0,appSwitches:0,repeatAttempts:0};
export const SCENARIOS=[
 {id:'aigul',profile:'aigul',title:['Қауіпсіз шот па?','«Безопасный счёт»?'],sub:['Жалған банк қоңырауы','Звонок от лжебанкира'],amount:3800000,recipient:'Ерлан К.',purpose:'safety',bank:'bcc',data:'full',features:{...base,amountRatio:.9,newRecipient:1,depositClosed:1,fanIn:.9,rapidOut:.9,recipientRisk:.9,coaching:1,appSwitches:.6},icon:'shield'},
 {id:'car',profile:'daulet',title:['Көлік сатып алу','Покупка автомобиля'],sub:['Алғашқы ірі аударым','Первый крупный перевод'],amount:7000000,recipient:'Нұрлан Әбдіров',purpose:'car',bank:'bcc',data:'full',features:{...base,amountRatio:1,newRecipient:1,depositClosed:1},icon:'car'},
 {id:'madina',profile:'madina',title:['Күнделікті төлем','Обычный перевод'],sub:['Көшіру және қосымшадан шығу','Копирование и смена приложения'],amount:28000,recipient:'Әсел Нұрланқызы',purpose:'personal',bank:'bcc',data:'full',features:{...base,newRecipient:1,appSwitches:1},icon:'phone'},
 {id:'external',profile:'arman',title:['Басқа банкке аудару','В другой банк'],sub:['Алушы туралы дерек шектеулі','Ограниченные данные получателя'],amount:180000,recipient:'Самат Б.',purpose:'purchase',bank:'external',data:'limited',features:{...base,amountRatio:.4,newRecipient:1},icon:'globe'},
 {id:'personal',profile:'user',title:['Жеке аударым','Личный перевод'],sub:['Менің шотым','Мой счёт'],amount:25000,recipient:'',purpose:'personal',bank:'bcc',data:'full',features:{...base,amountRatio:.05,newRecipient:1},icon:'transfer'}
];
export const sigmoid=z=>1/(1+Math.exp(-Math.max(-30,Math.min(30,z))));
export function predict(features,model){return sigmoid(model.bias+FEATURES.reduce((z,k,i)=>z+Number(features[k]||0)*model.weights[i],0));}
export function assess(input,model){
 const f={...base,...input.features}; if(input.data==='limited'){f.fanIn=0;f.rapidOut=0;f.recipientRisk=0;}
 const score=Math.round(predict(f,model)*100);
 const strong=f.recipientRisk>=.5||f.rapidOut>=.65||f.coaching===1;
 let level=score>=85?'L3':score>=55?'L2':score>=18?'L1':'L0';
 if(!strong&&['L2','L3'].includes(level))level='L1';
 if(f.coaching===1&&level==='L0')level='L1';
 const reasons=FEATURES.filter(k=>f[k]>.1).map(k=>({key:k,value:f[k],contribution:f[k]*model.weights[FEATURES.indexOf(k)]})).sort((a,b)=>b.contribution-a.contribution);
 return {score,level,reasons,features:f,limited:input.data==='limited',modelVersion:model.version};
}
export function makeRecord(input,model,id){
 if(!PROFILES[input.profile])throw Error('profile');
 if(!Number.isSafeInteger(input.amount)||input.amount<100||input.amount>100000000)throw Error('amount');
 if(typeof input.recipient!=='string'||input.recipient.trim().length<2||input.recipient.length>80)throw Error('recipient');
 const risk=assess(input,model);
 return {id,profile:input.profile,amount:input.amount,recipient:input.recipient.trim(),purpose:input.purpose,bank:input.bank,risk,created:new Date().toISOString(),status:'awaiting',events:[{at:new Date().toISOString(),type:'assessed'}]};
}
export function transition(state,id,action,note=''){
 const next=structuredClone(state),r=next.records.find(x=>x.id===id);if(!r)throw Error('missing');
 const at=new Date().toISOString();
 if(action==='send'){
  if(!(r.status==='approved'||(r.status==='awaiting'&&['L0','L1'].includes(r.risk.level))))throw Error('blocked');
  if(next.balances[r.profile]<r.amount)throw Error('funds');
  next.balances[r.profile]-=r.amount;r.status='sent';
 }else if(action==='review'){
  if(r.status!=='awaiting')throw Error('state');r.status='review';
 }else if(action==='approve'||action==='reject'){
  if(r.status!=='review'||note.trim().length<8)throw Error('review');r.status=action==='approve'?'approved':'rejected';
 }else if(action==='cancel'){
  if(!['awaiting','review','approved'].includes(r.status))throw Error('state');r.status='cancelled';
 }else throw Error('action');
 r.events.push({at,type:action,note:note.trim()});return next;
}
export function initialState(){return {version:1,balances:Object.fromEntries(Object.entries(PROFILES).map(([k,v])=>[k,v.balance])),records:[]};}
export function validState(s){return s?.version===1&&Array.isArray(s.records)&&s.records.length<=1000&&Object.keys(PROFILES).every(k=>Number.isFinite(s.balances?.[k])&&s.balances[k]>=0)&&s.records.every(r=>typeof r.id==='string'&&PROFILES[r.profile]&&Number.isSafeInteger(r.amount)&&r.amount>=100&&typeof r.recipient==='string'&&['awaiting','review','approved','rejected','sent','cancelled'].includes(r.status)&&['L0','L1','L2','L3'].includes(r.risk?.level)&&Array.isArray(r.risk.reasons)&&Array.isArray(r.events));}
