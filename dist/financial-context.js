// Observed demo account facts are kept separate from customer statements.
// This context policy augments the fitted transaction model; it is not a new trained model.
export function financialCheckKey(wallet,owner){const c=wallet.customers.find(c=>c.id===owner);return JSON.stringify([c?.balance,c?.deposits||[],c?.loans||[],(wallet.productEvents||[]).filter(e=>e.owner===owner)]);}
export function financialContext(wallet,owner,now=new Date()){
 const c=wallet.customers.find(c=>c.id===owner);if(!c)throw Error('owner');const timestamp=now.getTime();
 const events=(wallet.productEvents||[]).filter(e=>e.owner===owner&&Number.isFinite(Date.parse(e.at))&&Date.parse(e.at)<=timestamp).map(e=>({type:e.type,amount:e.amount,ref:e.ref,at:e.at})).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at));
 const recent=events.filter(e=>timestamp-Date.parse(e.at)<=86400000);
 const loans=(c.loans||[]).map(l=>{const received=events.filter(e=>e.type==='loan_received'&&e.ref===l.id).at(-1);return {id:l.id,type:l.type,status:l.status,principal:l.principal,remaining:['active','closed'].includes(l.status)?l.remaining:0,appliedAt:l.created,receivedAt:received?.at||null,receivedAmount:received?.amount||0};});
 const deposits=(c.deposits||[]).map(d=>({id:d.id,name:d.name,status:d.status,balance:d.balance,openedAt:d.created,months:d.months,closedAt:events.find(e=>e.type==='deposit_close'&&e.ref===d.id)?.at||null}));
 const sum=types=>recent.filter(e=>types.includes(e.type)).reduce((s,e)=>s+e.amount,0);
 return {version:1,asOf:now.toISOString(),balance:c.balance,savings:deposits.filter(d=>d.status==='active').reduce((s,d)=>s+d.balance,0),debt:loans.filter(l=>l.status==='active').reduce((s,l)=>s+l.remaining,0),loans,deposits,events,recentFunding:recent.filter(e=>['loan_received','deposit_withdraw','deposit_close'].includes(e.type)),recentLoanReceived:sum(['loan_received']),recentDepositWithdrawn:sum(['deposit_withdraw','deposit_close']),recentDepositClosed:sum(['deposit_close']),windowHours:24};
}
export function financialAssessment(risk,context,answers={},purpose='personal',amount=0){
 const meaningful=context.recentLoanReceived+context.recentDepositWithdrawn>=Math.min(100000,Math.max(100,amount*.25));
 const coached=risk.features.coaching===1||['guided','safe_account'].includes(answers.instruction),pressure=['hurry','secret'].includes(answers.pressure);
 const flags=[];if(context.recentLoanReceived)flags.push('recent_loan');if(context.recentDepositWithdrawn)flags.push('recent_deposit_withdrawal');
 let level=Number(risk.level.slice(1));
 if(meaningful&&(coached||pressure)){level=Math.max(level,2);flags.push('funding_under_pressure');}
 const purchase=['car','home','goods'].includes(purpose),independent=answers.instruction==='self'&&answers.pressure==='none'&&answers.recipient==='verified';
 const intent=flags.includes('funding_under_pressure')?'funding_under_pressure':answers.instruction==='safe_account'||answers.pressure==='secret'||(coached&&pressure)?'coercion_signals':purchase&&independent?'self_reported_purchase':purchase&&answers.recipient&&answers.recipient!=='verified'?'unverified_purchase':'insufficient_context';
 // Buying a car or home never clears recipient evidence or a previous hold.
 return {...risk,level:'L'+level,financialFlags:flags,intent,declaredPurpose:purpose};
}
