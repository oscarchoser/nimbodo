export function learningStats(catalog,study,tests,today){
 const cards=(catalog?.cards||[]).filter(c=>!c.archived),p=study.progress||{},errors=Object.values(study.errors||{}),history=tests.history||[];
 const groups=['I','II','III','IV'].map(block=>{
 const cs=cards.filter(c=>c.block===block), es=errors.filter(e=>e.card?.block===block);
 let correct=0,wrong=0,blank=0;
 for(const t of history)for(const [i,q] of (t.questions||[]).entries()){if(q.block!==block)continue;const a=t.answers?.[i]?.option;if(a==null||a==='')blank++;else if(String(a)===String(q.correct))correct++;else wrong++}
 return {block,total:cs.length,studied:cs.filter(c=>p[c.id]).length,level5:cs.filter(c=>p[c.id]?.level===5).length,due:cs.filter(c=>p[c.id]&&p[c.id].nextReview<=today).length,active:es.filter(e=>e.status!=='superado').length,correct,wrong,blank};
 });
 const recent=history.slice(-5).reverse().map(t=>{let correct=0,wrong=0,blank=0;for(const [i,q] of (t.questions||[]).entries()){const a=t.answers?.[i]?.option;if(a==null||a==='')blank++;else if(String(a)===String(q.correct))correct++;else wrong++}const total=correct+wrong+blank;return {at:t.finishedAt,correct,wrong,blank,total,net:total?100*(correct-wrong/4)/total:null}});
 return {groups,recent,total:cards.length,studied:cards.filter(c=>p[c.id]).length,level5:cards.filter(c=>p[c.id]?.level===5).length,due:cards.filter(c=>p[c.id]&&p[c.id].nextReview<=today).length,newCards:cards.filter(c=>!p[c.id]).length,active:errors.filter(e=>e.status!=='superado').length,resolved:errors.filter(e=>e.status==='superado').length,states:Object.fromEntries(['pendiente','recurrente','en recuperación','superado','reactivado'].map(k=>[k,errors.filter(e=>e.status===k).length])),studySessions:(study.history||[]).length,testSessions:history.length};
}
