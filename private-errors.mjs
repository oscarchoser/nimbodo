// Private learning events. No network calls. Stable event IDs make retries idempotent.
export function mergeErrorEvents(state,events,seen=[]){
 if(!Array.isArray(events)||events.length>500)throw Error('Transferencia inválida');
 const next=structuredClone(state), ledger=new Set(seen);next.errors??={};
 let added=0,applied=0,skipped=0;
 for(const e of events){
 if(!e||typeof e.eventId!=='string'||!e.eventId.trim()||typeof e.cardId!=='string'||!e.cardId.trim()||!['missed','doubt','known'].includes(e.rating)||typeof e.at!=='string'||!/^\d{4}-\d{2}-\d{2}T/.test(e.at)||!Number.isFinite(Date.parse(e.at)))throw Error('Evento inválido');
 if(ledger.has(e.eventId)){skipped++;continue}
 const old=Object.hasOwn(next.errors,e.cardId)?next.errors[e.cardId]:null;
 if(e.rating==='known'&&(!old||e.autonomous!==true||e.confidence!=='S')){skipped++;continue}
 if(old?.lastAt&&Date.parse(e.at)<Date.parse(old.lastAt)){skipped++;continue}
 const card=old?.card||e.card;
 if(!card||card.id!==e.cardId||typeof card.front!=='string'||typeof card.back!=='string')throw Error('Falta tarjeta vinculada');
 if(['__proto__','constructor','prototype'].includes(e.cardId))throw Error('ID inválido');
 const base=old||{id:e.cardId,card,incidents:0,doubts:0,safeDays:[],status:'pendiente'};
 if(!old)added++;
 if(e.rating==='known'){const days=[...new Set([...(base.safeDays||[]),e.at.slice(0,10)])];next.errors[e.cardId]={...base,safeDays:days,status:days.length>=3?'superado':'en recuperación',lastAt:e.at}}
 else{const incidents=(base.incidents||0)+(e.rating==='missed'?1:0);next.errors[e.cardId]={...base,incidents,doubts:(base.doubts||0)+(e.rating==='doubt'?1:0),safeDays:[],status:base.status==='superado'?'reactivado':incidents>=2?'recurrente':'pendiente',lastAt:e.at}}
 ledger.add(e.eventId);applied++;
 }
 return {state:next,seen:[...ledger],added,applied,skipped};
}
