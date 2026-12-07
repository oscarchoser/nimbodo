import assert from 'node:assert/strict';import {archiveCard,isArchived} from '../card-archive.mjs';
const a={card:{id:'a'}},b={card:{id:'b'}};
const state={progress:{a:{level:3}},errors:{a:{status:'pendiente'}},session:{index:1,queue:[b,a,b,a],revealed:true,results:[{id:'b'}],pending:{}}};
const next=archiveCard(state,'a');assert.equal(isArchived(next,'a'),true);assert.equal(isArchived(state,'a'),false);assert.deepEqual(next.session.queue,[b,b]);assert.equal(next.session.revealed,false);assert.deepEqual(next.progress,state.progress);assert.deepEqual(next.errors,state.errors);assert.deepEqual(next.session.results,state.session.results);assert.equal(isArchived(archiveCard(next,'a',false),'a'),false);assert.equal(archiveCard(next,'a').archivedCards.length,1);
