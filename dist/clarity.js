// Keep the saved command format unchanged while making the selection explicit.
let starterNotice = '';
const clarityOpen = openLevel;
openLevel = function (id) {
  starterNotice = (id === 8 || id === 14)
    ? (saved.work[id] ? 'Roteiro salvo deste desafio. Continue a correção.' : 'Este desafio já vem com comandos para você corrigir.')
    : '';
  clarityOpen(id);
};

const clarityRender = render;
render = function () {
  clarityRender();
  if (!L?.program) return;
  const side = app.querySelector('.editor-panel');
  if (!side) return;
  const tools = side.querySelector('.editor-tools');
  const list = side.querySelector('.program');
  if (starterNotice) {
    const note = document.createElement('p');
    note.className = 'starter-note';
    note.textContent = starterNotice;
    list.before(note);
  }
  if (L.phase < 3) return;
  const control = tools.querySelector('#group')?.parentElement;
  if (!control) return;
  control.classList.add('repeat-control');
  control.firstChild.textContent = 'Repetir os últimos ';
  const group = control.querySelector('#group');
  const times = control.querySelector('#times');
  group.setAttribute('aria-label', 'Quantidade de últimos comandos para repetir');
  times.setAttribute('aria-label', 'Vezes no total');
  group.nextSibling.textContent = ' comandos · ';
  times.nextSibling.textContent = ' vezes no total ';
  control.querySelector('button').textContent = 'Criar repetição';
  const preview = document.createElement('p');
  preview.id = 'repeat-preview';
  preview.className = 'muted repeat-preview';
  preview.setAttribute('aria-live', 'polite');
  control.after(preview);
  group.addEventListener('change', updateRepeatPreview);
  updateRepeatPreview();
  list.querySelectorAll('details').forEach(details => {
    const summary = details.querySelector('summary');
    const command = program[[...list.children].indexOf(details.closest('li'))];
    if (!command || command.type !== 'repeat') return;
    summary.textContent = 'Repetir ' + command.times + ' vezes no total · ' + command.body.length + ' comandos';
    details.open = true;
  });
};

function updateRepeatPreview() {
  const group = document.getElementById('group');
  const preview = document.getElementById('repeat-preview');
  if (!group || !preview) return;
  const simple = [...program].reverse().findIndex(command => command.type === 'repeat');
  const available = Math.min(4, simple < 0 ? program.length : simple);
  const options = [...group.options];
  options.forEach(option => option.disabled = Number(option.value) > available);
  if (available && Number(group.value) > available) group.value = String(available);
  const count = available ? Number(group.value) : 0;
  const chosen = program.slice(-count);
  const readable = command => command.type === 'move'
    ? 'Mover ' + ({ up: 'para cima', down: 'para baixo', left: 'à esquerda', right: 'à direita' }[command.dir])
    : label(command);
  preview.textContent = count ? 'Vai repetir: ' + chosen.map(readable).join(' → ')
    : 'Adicione comandos ao final da lista para criar uma repetição.';
  document.querySelector('.repeat-control button').disabled = !count;
  document.querySelectorAll('.program > li').forEach((row, index) => {
    row.classList.toggle('repeat-selected', count > 0 && index >= program.length - count && execution !== 'running');
  });
}

const clarityWrap = wrap;
wrap = function () {
  const group = document.getElementById('group');
  if (!group || !program.length) return;
  clarityWrap();
};

const clarityHelp = helpView;
helpView = function (content) {
  if (content.includes('<h2>Como jogar</h2>') && L?.phase >= 3) {
    content += '<p>Repetir 3 vezes no total executa os comandos escolhidos três vezes completas.</p>';
  }
  clarityHelp(content);
};
