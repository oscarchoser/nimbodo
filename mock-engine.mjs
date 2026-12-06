// Pure selection engine. No storage, network or UI side effects.
export function generateMock(pool, quotas, {reserve=5, previousIds=[], random=Math.random, requireVerified=true}={}) {
 const blocks=['I','II','III','IV'];
 if(!Array.isArray(pool)||!Number.isInteger(reserve)||reserve<0||blocks.some(b=>!Number.isInteger(quotas[b])||quotas[b]<0)||blocks.reduce((s,b)=>s+quotas[b],0)!==100) throw Error('Cuotas inválidas');
 const previous=new Set(previousIds), used=new Set(), concepts=new Set();
 const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 const concept=q=>q.conceptId||normalize(q.statement);
 const valid=pool.filter(q=>q&&q.id&&q.statement&&blocks.includes(q.block)&&!q.annulled&&q.validity!=='obsolete'&&(!requireVerified||q.validity==='verified')&&Array.isArray(q.options)&&q.options.length===4&&q.options.some(o=>String(o.id)===String(q.correct)));
 function order(a){return a.map(q=>({q,r:random()})).sort((x,y)=>Number(previous.has(x.q.id))-Number(previous.has(y.q.id))||x.r-y.r).map(x=>x.q)}
 function pick(items,n){const out=[];for(const q of order(items)){if(out.length===n)break;if(used.has(q.id)||concepts.has(concept(q)))continue;used.add(q.id);concepts.add(concept(q));out.push(q)}return out}
 const questions=[], shortages={};for(const b of blocks){const selected=pick(valid.filter(q=>q.block===b),quotas[b]);questions.push(...selected);if(selected.length<quotas[b])shortages[b]=quotas[b]-selected.length}
 if(Object.keys(shortages).length)return {ok:false,shortages,questions:[],reserves:[]};
 const reserves=pick(valid,reserve);if(reserves.length<reserve)return {ok:false,shortages:{reserve:reserve-reserves.length},questions:[],reserves:[]};
 return {ok:true,questions,reserves,quotas:{...quotas},durationMinutes:100,penalty:0.25};
}
export function scoreMock(questions,answers){let correct=0,wrong=0,blank=0;for(const q of questions){const a=answers[q.id];if(a==null||a==='')blank++;else if(String(a)===String(q.correct))correct++;else wrong++}return {correct,wrong,blank,direct:correct-wrong/4};}
