import {generateMock,scoreMock} from './mock-engine.mjs';
import {openDB,read,save} from './core-0.6.1.js';
const root=document.getElementById('mock'), timer=document.getElementById('clock');
const blocks=['I','II','III','IV'], quotas={I:20,II:21,III:39,IV:20};
let db,catalog,session,history=[],busy=false;
const el=(tag,text,parent=root)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;parent.append(e);return e};
function button(text,fn,parent=root,disabled=false){const b=el('button',text,parent);b.disabled=disabled;b.onclick=async()=>{if(busy)return;busy=true;try{await fn()}catch(e){alert(e.message)}finally{busy=false}};return b}
async function persist(next){await save(db,'mock-session-v1',next);session=next}
function pool(){return catalog?.questions||[]}
function remaining(){return Math.max(0,Math.ceil((session.deadline-Date.now())/1000))}
async function finish(){if(!session||session.finished)return;const next={...session,finished:true,finishedAt:new Date().toISOString(),result:scoreMock(session.questions,session.answers)};await persist(next);render()}
function render(){root.replaceChildren();timer.textContent='';
if(!session){el('h2','Simulacro tipo oficial');el('p','100 preguntas + 5 reservas · 100 minutos · −0,25 por error. Cuotas provisionales basadas en el perfil histórico. Corrección al finalizar.');
const verified=pool().filter(q=>q.validity==='verified'&&!q.annulled);
for(const b of blocks)el('p','Bloque '+b+': '+verified.filter(q=>q.block===b).length+' verificadas / '+quotas[b]+' necesarias');
const test=generateMock(pool(),quotas);if(!test.ok)el('p','Banco insuficiente para un simulacro completo: '+Object.entries(test.shortages).map(([b,n])=>b+': faltan '+n).join(' · ')+'. Se habilitará al sincronizar suficientes preguntas verificadas.');
button('Comenzar simulacro',async()=>{const r=generateMock(pool(),quotas,{previousIds:history.at(-1)?.ids||[]});if(!r.ok)throw Error('Banco insuficiente');await persist({...r,index:0,answers:{},deadline:Date.now()+6000000,finished:false});render()},root,!test.ok);
button('Actualizar materiales',async()=>{const r=await fetch('./materials/manifest.json',{cache:'no-store'});if(!r.ok)throw Error('No se pudo actualizar');catalog=await r.json();render()});return}
if(session.finished){const r=session.result;el('h2','Resultado del simulacro');el('p',r.correct+' aciertos · '+r.wrong+' errores · '+r.blank+' blancos');el('h2','Puntuación directa: '+r.direct+' / 100');el('p','Las reservas no puntúan salvo sustitución de anulaciones; este simulacro no contiene anulaciones.');
for(const q of session.questions){const d=el('details',null);el('summary',(session.answers[q.id]===String(q.correct)?'✓ ':session.answers[q.id]?'✕ ':'— ')+q.statement,d);el('p','Tu respuesta: '+(q.options.find(o=>String(o.id)===session.answers[q.id])?.text||'En blanco'),d);el('p','Correcta: '+q.options.find(o=>String(o.id)===String(q.correct))?.text,d);el('p',[q.law,q.article,q.explanation].filter(Boolean).join(' · '),d)}
button('Guardar resultado y cerrar',async()=>{const next=[...history,{ids:session.questions.map(q=>q.id),result:r,finishedAt:session.finishedAt}];await save(db,'mock-history-v1',next);history=next;await persist(null);render()});return}
const all=[...session.questions,...session.reserves],q=all[session.index];el('h2',(session.index<100?'Pregunta '+(session.index+1):'Reserva '+(session.index-99))+' / '+(session.index<100?100:5));el('p',q.statement);
for(const o of q.options){const b=button(o.text,async()=>{if(remaining()===0){await finish();return}await persist({...session,answers:{...session.answers,[q.id]:String(o.id)}});render()});b.className='wide';b.setAttribute('aria-pressed',String(session.answers[q.id]===String(o.id)))}
button('Dejar en blanco',async()=>{const a={...session.answers};delete a[q.id];await persist({...session,answers:a});render()});
const nav=el('div');button('Anterior',async()=>{await persist({...session,index:session.index-1});render()},nav,session.index===0);button('Siguiente',async()=>{await persist({...session,index:session.index+1});render()},nav,session.index===104);
const label=el('label','Ir a pregunta: ');const select=el('select',null,label);for(let i=0;i<105;i++){const o=el('option',(i<100?String(i+1):'R'+(i-99))+(session.answers[all[i].id]?' ✓':''),select);o.value=String(i);o.selected=i===session.index}select.onchange=async()=>{if(busy)return;busy=true;try{await persist({...session,index:Number(select.value)});render()}catch(e){alert(e.message)}finally{busy=false}};
button('Finalizar y corregir',async()=>{if(confirm('¿Finalizar el simulacro? Las respuestas pendientes quedarán en blanco.'))await finish()});button('Descartar intento',async()=>{if(confirm('¿Descartar este simulacro?')){await persist(null);render()}});tick()}
function tick(){if(!session||session.finished)return;const s=remaining();timer.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');if(!s&&!busy){busy=true;finish().catch(e=>{timer.textContent=e.message}).finally(()=>busy=false)}}
try{db=await openDB();catalog=await read(db,'catalog');session=await read(db,'mock-session-v1');history=await read(db,'mock-history-v1')||[];try{const r=await fetch('./materials/manifest.json',{cache:'no-store'});if(r.ok)catalog=await r.json()}catch{}render();setInterval(tick,1000)}catch(e){root.textContent='No se pudo abrir el simulador: '+e.message}
