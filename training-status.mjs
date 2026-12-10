// Academic availability is independent of local archiving and learning history.
export const isTrainingPending=c=>c?.trainingStatus==='pending';
export function validateTrainingStatus(c){if(Object.hasOwn(c,'trainingStatus')&&!['pending','taught'].includes(c.trainingStatus))throw Error('Estado de formación inválido: '+c.id)}
export function pendingIds(catalog){return new Set((catalog?.cards||[]).filter(isTrainingPending).map(c=>c.id))}
export function reconcileTrainingSession(study,catalog){const s=study.session;if(!s)return study;const blocked=pendingIds(catalog),tail=s.queue.slice(s.index),remaining=tail.filter(x=>!blocked.has(x.card.id));if(remaining.length===tail.length)return study;return {...study,session:{...s,queue:[...s.queue.slice(0,s.index),...remaining],revealed:blocked.has(tail[0]?.card.id)?false:s.revealed}}}
