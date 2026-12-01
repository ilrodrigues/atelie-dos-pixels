const revised=[3,4,5,7,8,9,10,13,14,16];
function locationIndex(c,n){return (Number(c.slice(1))-1)*n+c.charCodeAt(0)-65}
function define(id,title,cells,text,sym=false){const l=levels[id];l.title=title;l.text=text;l.target=Array(l.n*l.n).fill(0);for(const [coord,color] of cells){const i=locationIndex(coord,l.n);l.target[i]=color;if(sym)l.target[Math.floor(i/l.n)*l.n+l.n-1-i%l.n]=color}l.initial=l.target.map((v,i)=>sym&&i%l.n<l.n/2?v:0)}
const black=s=>s.split(' ').map(c=>[c,1]);
define(3,'Encontre o par',black('B3'),'B3 está a duas casas do espelho. Encontre a casa à mesma distância do outro lado.',true);
define(4,'Três distâncias',black('A2 B3 C4'),'Complete os três pares. Conte a distância de cada casa até o espelho.',true);
define(5,'Coração espelhado',black('B1 A2 B2 C2 A3 B3 C3 B4 C4 C5'),'Complete a metade direita para revelar um coração.',true);
define(7,'Faça uma curva',black('B2 B3 B4 C4 D4'),'Programe o caminho em L. Mover muda a posição; pintar deixa uma marca.');
define(8,'Conserte o roteiro',black('B2 B3 C3 D3'),'Execute o roteiro e observe a última casa. Dois comandos finais estão na ordem errada.');
define(9,'Uma linha que se repete',black('B3 C3 D3'),'Comece em B3. Repita três vezes: pintar e mover à direita.');
define(10,'Escada de comandos',black('B2 C2 C3 D3 D4 E4'),'Comece em B2. Repita três vezes: pintar, direita, pintar, baixo.');
define(13,'Duas faixas',[...black('B2 C2 D2'),...['B3','C3','D3'].map(c=>[c,2])],'Programe uma faixa preta na linha 2 e uma azul na linha 3.');
define(14,'A tinta trocada',[...black('C3 E3'),...['D2','D3','D4'].map(c=>[c,2])],'O roteiro tem uma escolha de tinta errada. A coluna D deve ficar azul. Substitua a segunda escolha de cor.');
define(16,'Mosaico de quatro cores',[...black('C3 D3 C4 D4'),...['E3','F3','E4','F4'].map(c=>[c,2]),...['C5','D5','C6','D6'].map(c=>[c,3]),...['E5','F5','E6','F6'].map(c=>[c,4])],'Construa quatro blocos: preto, azul, amarelo e vermelho. Planeje uma cor de cada vez.');
const go=(c,n)=>({type:'goto',value:locationIndex(c,n)}),paint=()=>({type:'paint'}),move=dir=>({type:'move',dir}),color=value=>({type:'color',value});
levels[8].starter=[go('B2',6),paint(),move('down'),paint(),move('right'),paint(),paint(),move('right')];
levels[14].starter=[color(1),go('C3',8),paint(),go('E3',8),paint(),color(1),go('D2',8),paint(),go('D3',8),paint(),go('D4',8),paint()];
const contentUpdated=saved.contentRevision!==2&&Boolean(saved.done.length||Object.keys(saved.work).length);
if(saved.contentRevision!==2){for(const id of revised){delete saved.work[id];saved.done=saved.done.filter(x=>x!==id)}saved.contentRevision=2;persist()}
const baseInstruction=instruction,baseOpen=openLevel,baseRender=render,baseCancel=cancel,baseStep=step,baseStart=start,baseCheck=check,baseHelp=helpView;
let timer=null,epoch=0,execution='idle',trace=[];
instruction=function(){return L.text||(L.id===12?'Este desenho já é conhecido! Agora pinte as mesmas posições com preto e azul.':baseInstruction())};
openLevel=function(id){if(!saved.work[id]&&levels[id].starter)saved.work[id]={board:clone(levels[id].initial),program:clone(levels[id].starter)};baseOpen(id)};
render=function(){baseRender();if(L?.title)app.querySelector('h1').textContent=L.title;syncControls();if(L?.id===3){for(const cell of app.querySelectorAll('#board .cell'))if(cell.getAttribute('aria-label').startsWith('B3,')||cell.getAttribute('aria-label').startsWith('E3,'))cell.classList.add('pair-guide')}};
function clearTimer(){clearTimeout(timer);timer=null;epoch++}
cancel=function(){clearTimer();execution='idle';baseCancel()};
start=function(){clearTimer();const ok=baseStart();trace=[];program.forEach((c,index)=>{if(c.type==='repeat'){for(let k=0;k<c.times;k++)c.body.forEach((_,inner)=>trace.push({index,inner,iteration:k+1,total:c.times}))}else trace.push({index})});execution=ok?'paused':'error';return ok};
function syncControls(){if(!L?.program)return;const controls=app.querySelectorAll('.execution button');if(!controls.length)return;controls[0].textContent=execution==='running'?'Pausar':execution==='paused'?'Continuar':'Executar';controls[1].disabled=execution==='running';app.querySelectorAll('.editor-tools button,.editor-tools select,.program button,#board .cell').forEach(e=>e.disabled=execution==='running');const checkButton=[...app.querySelectorAll('button')].find(b=>b.textContent==='Conferir');if(checkButton)checkButton.disabled=execution!=='completed'}
function highlight(index){const t=trace[index];if(!t)return;const rows=app.querySelectorAll('.program>li');rows.forEach((r,i)=>r.classList.toggle('executing',i===t.index));const row=rows[t.index],list=app.querySelector('.program');if(row&&list){if(row.offsetTop<list.scrollTop)list.scrollTop=row.offsetTop;else if(row.offsetTop+row.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=row.offsetTop+row.offsetHeight-list.clientHeight}if(t.iteration&&queue&&execution!=='error')message('Repetição '+t.iteration+' de '+t.total+' · ação '+(t.inner+1)+': '+label(queue[index]));}
function applyNext(){const index=pc;const ok=baseStep();highlight(index);if(ok===false||!queue)execution='error';else if(pc>=queue.length)execution='completed';syncControls();return ok}
function schedule(){const token=epoch;timer=setTimeout(()=>{if(token!==epoch||execution!=='running')return;applyNext();if(execution==='running')schedule()},700)}
function pauseExecution(){if(execution==='running'){clearTimer();execution='paused';syncControls();message('Execução pausada. Continue quando quiser.')}}
run=function(){if(execution==='running')return pauseExecution();if(execution!=='paused'){if(!program.length)return message('Adicione comandos antes de executar.');if(!start())return}execution='running';syncControls();schedule()};
step=function(){if(execution==='running')return;if(!queue){if(!start())return}if(execution==='completed')return message('Execução concluída. Confira o desenho.');execution='paused';return applyNext()};
check=function(){if(L.program&&execution!=='completed')return message('Termine a execução antes de conferir.');baseCheck()};
helpView=function(content){pauseExecution();baseHelp(content)};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseExecution()});
const oldReset=reset;reset=function(){oldReset();app.querySelectorAll('.program>li').forEach(row=>row.classList.remove('executing'));syncControls()};
home();
if(contentUpdated){const notice=document.createElement('p');notice.className='muted';notice.textContent='Alguns desafios ganharam novas vers�es. O progresso das outras atividades foi preservado.';app.append(notice)}
