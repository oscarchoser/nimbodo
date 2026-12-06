// Public study recommendations, not personal incident history.
export function mergeRecommendations(study,catalog){
 const next=structuredClone(study);next.errors??={};next.recommendationsSeen??=[];
 const seen=new Set(next.recommendationsSeen),cards=new Map(catalog.cards.map(c=>[c.id,c]));let added=0,received=0;
 for(const r of catalog.reinforcement||[]){
 if(seen.has(r.id))continue;
 const card=cards.get(r.cardId);if(!card)throw Error('Referencia de refuerzo inexistente: '+r.cardId);
 if(!Object.hasOwn(next.errors,card.id)){Object.defineProperty(next.errors,card.id,{value:{id:card.id,card,incidents:0,doubts:0,safeDays:[],status:'pendiente',lastAt:null},enumerable:true,writable:true,configurable:true});added++}
 seen.add(r.id);received++;
 }
 next.recommendationsSeen=[...seen];return {study:next,added,received};
}
export function validateRecommendations(m){
 if(m.reinforcement===undefined)return m;
 if(!Array.isArray(m.reinforcement))throw Error('Refuerzos inválidos');
 const ids=new Set(),cards=new Set(m.cards.map(c=>c.id));
 for(const r of m.reinforcement){if(!r||typeof r.id!=='string'||!r.id.trim()||ids.has(r.id)||!cards.has(r.cardId)||Object.keys(r).some(k=>!['id','cardId'].includes(k)))throw Error('Refuerzo inválido');ids.add(r.id)}
 return m;
}
