import assert from 'node:assert/strict';import {learningStats} from '../learning-stats.mjs';
const catalog={cards:[{id:'a',block:'I'},{id:'b',block:'I'},{id:'c',block:'II',archived:true}]};
const study={progress:{a:{level:5,nextReview:'2026-12-01'}},errors:{a:{card:{block:'I'},status:'superado'},b:{card:{block:'I'},status:'pendiente'}},history:[{}]};
const tests={history:[{questions:[{block:'I',correct:'A'},{block:'I',correct:'A'},{block:'II',correct:'B'}],answers:{0:{option:'A'},1:{option:'B'}}}]};
const s=learningStats(catalog,study,tests,'2026-12-07');assert.equal(s.total,2);assert.equal(s.studied,1);assert.equal(s.level5,1);assert.equal(s.due,1);assert.equal(s.newCards,1);assert.equal(s.active,1);assert.equal(s.resolved,1);assert.equal(s.groups[0].wrong,1);assert.equal(s.groups[1].blank,1);assert.equal(s.recent[0].net,25);assert.equal(learningStats(null,{}, {},'2026-12-07').total,0);
