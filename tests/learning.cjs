const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let scheduled=new Map(),next=0;const el={innerHTML:'',textContent:'',append(){},querySelectorAll(){return []},querySelector(){return null}};
const stored={version:1,done:[0,3,6,14],work:{0:{board:[1]},3:{board:[1]}},current:6};
const context={console,document:{getElementById(){return el},createElement(){return el},addEventListener(){}},window:{},localStorage:{getItem(){return JSON.stringify(stored)},setItem(){}},setTimeout(fn){scheduled.set(++next,fn);return next},clearTimeout(id){scheduled.delete(id)},helpView(){}};
vm.createContext(context);vm.runInContext(fs.readFileSync('dist/app.js','utf8'),context);vm.runInContext(fs.readFileSync('dist/learning.js','utf8'),context);
function run(code){return vm.runInContext(code,context)}function tick(){const [id,fn]=scheduled.entries().next().value;scheduled.delete(id);fn()}
assert.equal(run('saved.done.join()'),'0,6');assert.equal(run('Boolean(saved.work[0])'),true);
assert.equal(run('new Set(levels.slice(3,6).map(l=>JSON.stringify(l.target))).size'),3);
assert.equal(run('levels[5].target.filter(Boolean).length'),20);
run('render=()=>{};syncControls=()=>{};highlight=()=>{};openLevel(6);program=[go("B2",6),paint(),move("right"),paint()];run()');
assert.equal(run('pc'),0);tick();assert.equal(run('pc'),1);
run('pauseExecution()');assert.equal(scheduled.size,0);run('run()');tick();assert.equal(run('pc'),2);
run('reset()');assert.equal(scheduled.size,0);assert.equal(run('board.some(Boolean)'),false);
run('run()');while(scheduled.size)tick();assert.equal(run('execution'),'completed');const animated=run('JSON.stringify([board,cursor,ink])');
run('reset();step();step();step();step()');assert.equal(run('JSON.stringify([board,cursor,ink])'),animated);
run('openLevel(8);while(!queue||pc<queue.length){step();if(execution==="error")break}');assert.equal(run('board.every((v,i)=>v===L.target[i])'),false);
run('[program[6],program[7]]=[program[7],program[6]];reset();while(!queue||pc<queue.length)step()');assert.equal(run('board.every((v,i)=>v===L.target[i])'),true);
run('openLevel(14);program[5].value=2;while(!queue||pc<queue.length)step()');assert.equal(run('board.every((v,i)=>v===L.target[i])'),true);
console.log('Learning revision: selective migration, distinct symmetry, animation timing, pause/reset, step equivalence and debugging solutions passed.');
