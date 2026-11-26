import {financialContext,financialAssessment,financialCheckKey} from './financial-context.js';
import {assess} from './engine.js';
import {paymentAction,paymentCheckKey} from './wallet.js';

// Answers supplement the fitted risk model. They never erase existing evidence.
// This policy and questionnaire are transparent, deterministic safeguards, not an LLM.
export const SAFETY_QUESTIONS=[
 {key:'instruction',text:['Бұл аударымды кім ұсынды?','Кто предложил этот перевод?'],options:[
  {value:'self',text:['Өзім шештім','Я решил самостоятельно']},
  {value:'guided',text:['Біреу телефонмен нұсқау беріп жатыр','Мне дают указания по телефону']},
  {value:'safe_account',text:['Ақшаны «қауіпсіз шотқа» жіберуді сұрады','Попросили перевести на «безопасный счёт»']},
  {value:'unsure',text:['Нақты білмеймін','Не уверен']}]},
 {key:'pressure',text:['Сізді асықтырып немесе бұл туралы ешкімге айтпауды сұрап жатыр ма?','Вас торопят или просят никому не рассказывать?'],options:[
  {value:'none',text:['Жоқ, асықпай тексере аламын','Нет, я могу спокойно всё проверить']},
  {value:'hurry',text:['Дереу жіберуімді сұрады','Просят отправить немедленно']},
  {value:'secret',text:['Ешкімге айтпауымды сұрады','Просят сохранить это в тайне']},
  {value:'unsure',text:['Жауап беруге қиналамын','Затрудняюсь ответить']}]},
 {key:'recipient',text:['Ақша кімге және не үшін жіберіледі?','Кому и за что вы переводите деньги?'],options:[
  {value:'verified',text:['Адамды танимын немесе сатып алуды өзім тексердім','Знаю человека или лично проверил покупку']},
  {value:'purchase',text:['Жаңа сатушы, әлі тексерген жоқпын','Новому продавцу, которого ещё не проверил']},
  {value:'profit',text:['Бейтаныс адам кепілді жылдам табыс ұсынды','Незнакомец обещает гарантированный быстрый доход']},
  {value:'unsure',text:['Алушыны білмеймін, басқа адам нөмір берді','Не знаю получателя, номер дал другой человек']}]} 
];
export const requiresSafetyReview=r=>['L2','L3'].includes(r.risk.level);
function ownPending(wallet,id,actor){const r=wallet.records.find(r=>r.id===id);if(!r)throw Error('missing');if(r.from!==actor)throw Error('owner');if(!['awaiting','approved'].includes(r.status))throw Error('state');return r;}
export function beginGuidance(wallet,id,actor,model){ownPending(wallet,id,actor);const next=structuredClone(wallet),r=next.records.find(r=>r.id===id),at=new Date().toISOString();
 const sender=next.customers.find(c=>c.id===actor),recipient=next.customers.find(c=>c.id===r.to),sent=next.records.filter(x=>x.status==='sent');
 const senderHistory=sent.filter(x=>x.from===actor||x.to===actor),recipientHistory=sent.filter(x=>x.to===r.to),pair=sent.filter(x=>(x.from===actor&&x.to===r.to)||(x.from===r.to&&x.to===actor));
 if(model){const updated=assess({features:{...r.risk.features,...recipient.signals,amountRatio:Math.min(1,r.amount/Math.max(500000,sender.balance*.6)),newRecipient:pair.length?0:1},data:r.risk.limited?'limited':'full'},model);r.risk={...updated,level:'L'+Math.max(Number(r.risk.level.slice(1)),Number(updated.level.slice(1))),policy:r.risk.policy||[]};}
 if(!r.guidance||r.guidance.analysis?.paymentKey!==paymentCheckKey(r)||r.guidance.analysis?.financialKey!==financialCheckKey(next,actor)){r.guidance={started:at,answers:[],complete:false,initialLevel:r.risk.level};r.events.push({type:'guidance_started',at});}
 const financial=financialContext(next,actor);r.risk=financialAssessment(r.risk,financial,Object.fromEntries(r.guidance.answers.map(a=>[a.key,a.value])),r.purpose,r.amount);
 r.guidance.analysis={at,financial,financialKey:financialCheckKey(next,actor),paymentKey:paymentCheckKey(r),modelVersion:r.risk.modelVersion,senderHistoryCount:senderHistory.length,recipientIncomingCount:recipientHistory.length,previousPairTransfers:pair.length,sourceAvailable:sender.cards.some(c=>c.id===r.cardId&&!c.frozen)&&sender.balance>=r.amount};
 r.events.push({type:'payment_analyzed',at,modelVersion:r.risk.modelVersion});return next;}
export function answerGuidance(wallet,id,actor,key,value,model){
 const original=ownPending(wallet,id,actor),q=SAFETY_QUESTIONS[original.guidance?.answers.length];
 if(!original.guidance||original.guidance.complete||original.guidance.analysis?.paymentKey!==paymentCheckKey(original)||original.guidance.analysis?.financialKey!==financialCheckKey(wallet,actor)||!q||q.key!==key||!q.options.some(o=>o.value===value))throw Error('answer');
 const next=structuredClone(wallet),r=next.records.find(r=>r.id===id),at=new Date().toISOString();
 r.guidance.answers.push({key,value,at});r.guidance.complete=r.guidance.answers.length===SAFETY_QUESTIONS.length;
 const answers=Object.fromEntries(r.guidance.answers.map(a=>[a.key,a.value])),features={...r.risk.features};
 if(['guided','safe_account'].includes(answers.instruction))features.coaching=1;
 const updated=assess({features,data:r.risk.limited?'limited':'full'},model);
 // A plain denial must not overrule recipient evidence or a previous hold.
 let level=Math.max(Number(r.risk.level.slice(1)),Number(updated.level.slice(1)));
 const policy=[];
 if(answers.instruction==='safe_account'){level=Math.max(level,3);policy.push('safe_account');}
 if(answers.pressure==='secret'){level=Math.max(level,2);policy.push('secrecy');}
 if(answers.instruction==='guided'&&answers.pressure==='hurry'){level=Math.max(level,2);policy.push('coached_urgency');}
 if(answers.recipient==='profit'){level=Math.max(level,2);policy.push('guaranteed_profit');}
 r.risk=financialAssessment({...updated,level:'L'+level,policy},r.guidance.analysis.financial,answers,r.purpose,r.amount);
 if(r.status==='approved'&&['guided','safe_account','hurry','secret','profit'].includes(value)){r.status='awaiting';r.risk.level='L'+Math.max(2,level);r.events.push({type:'approval_invalidated',at});}
 r.events.push({type:'guidance_answer',key,value,at,modelVersion:updated.modelVersion,level:r.risk.level});
 return next;
}
export function requestSafetySupport(wallet,id,actor){
 const existing=wallet.records.find(r=>r.id===id);if(!existing)throw Error('missing');if(existing.from!==actor)throw Error('owner');
 if(existing.status==='review'&&existing.support)return structuredClone(wallet);
 let source=wallet;if(existing.status==='approved'){source=structuredClone(wallet);const record=source.records.find(r=>r.id===id);record.status='awaiting';record.events.push({type:'client_requested_recheck',at:new Date().toISOString()});}
 const next=paymentAction(source,id,'review',actor,{note:'Customer requested demo support; no external message or call.'});
 const r=next.records.find(r=>r.id===id);r.support={id:'QG-S-'+id,created:new Date().toISOString(),channel:'demo',status:'queued'};
 return next;
}
