const status = document.querySelector('#status');
const buttons = document.querySelectorAll('button[data-desk]');
const desks = new Map();
let activeId;

function setStatus(desk, message) {
  desk.status = message;
  if (desk.id === activeId) status.textContent = desk.name + ' · ' + message;
}

function openDesk(id) {
  activeId = id;
  for (const button of buttons) {
    const selected = button.dataset.desk === id;
    button.setAttribute('aria-pressed', String(selected));
    document.getElementById(button.getAttribute('aria-controls')).hidden = !selected;
  }

  let desk = desks.get(id);
  if (!desk) {
    const container = document.getElementById('desk-' + id);
    const terminal = new Terminal({
      cursorBlink: true,
      disableStdin: true,
      fontFamily: 'Menlo, monospace',
      fontSize: 13,
      theme: { background: '#10141b', foreground: '#e3e9f0' },
    });
    const fit = new FitAddon.FitAddon();
    terminal.loadAddon(fit);
    terminal.open(container);
    fit.fit();
    desk = { id, name: 'Desk ' + id.toUpperCase(), terminal, fit, status: 'Starting shell…' };
    desks.set(id, desk);

    terminal.onData((data) => window.localTerminal.input(id, data));
    terminal.onResize(({ cols, rows }) => window.localTerminal.resize(id, cols, rows));
    window.localTerminal.start(id, terminal.cols, terminal.rows).then(() => {
      if (desk.status === 'Exited') return;
      terminal.options.disableStdin = false;
      setStatus(desk, 'Shell running');
    }).catch((error) => setStatus(desk, 'Could not start shell. ' + error.message));
  }
  setStatus(desk, desk.status);
  desk.fit.fit();
  desk.terminal.focus();
}

window.localTerminal.onOutput((id, data) => desks.get(id).terminal.write(data));
window.localTerminal.onExit((id) => {
  const desk = desks.get(id);
  desk.terminal.options.disableStdin = true;
  setStatus(desk, 'Exited');
});

for (const button of buttons) {
  button.addEventListener('click', () => openDesk(button.dataset.desk));
}
openDesk('a');
new ResizeObserver(() => desks.get(activeId).fit.fit()).observe(document.querySelector('main'));
