const { app, BrowserWindow } = require('electron');
const { join } = require('node:path');
const pty = require('node-pty');

function validSize(cols, rows) {
  return Number.isInteger(cols) && cols > 0 && cols <= 1000
    && Number.isInteger(rows) && rows > 0 && rows <= 1000;
}

function openTerminal() {
  const window = new BrowserWindow({
    title: 'Local Terminal',
    width: 860,
    height: 560,
    minWidth: 360,
    minHeight: 240,
    backgroundColor: '#10141b',
    webPreferences: {
      preload: join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
    },
  });
  const contents = window.webContents;
  const shells = new Map();
  function closeShells() {
    for (const shell of shells.values()) shell.kill();
    shells.clear();
  }

  contents.setWindowOpenHandler(() => ({ action: 'deny' }));
  contents.on('will-navigate', (event) => event.preventDefault());

  contents.ipc.handle('terminal:start', (_event, id, cols, rows) => {
    if (id !== 'a' && id !== 'b') throw new Error('Unknown desk');
    if (shells.has(id)) throw new Error('Shell already running');
    if (!validSize(cols, rows)) throw new Error('Invalid terminal dimensions');

    const command = process.env.SHELL || '/bin/sh';
    const shell = pty.spawn(command, ['-i'], {
      name: 'xterm-256color',
      cols,
      rows,
      cwd: process.cwd(),
      env: process.env,
    });

    shells.set(id, shell);
    shell.onData((data) => {
      if (shells.get(id) === shell) contents.send('terminal:output', id, data);
    });
    shell.onExit(() => {
      if (shells.get(id) !== shell) return;
      shells.delete(id);
      contents.send('terminal:exit', id);
    });
  });

  contents.ipc.on('terminal:input', (_event, id, data) => {
    if (typeof data === 'string') shells.get(id)?.write(data);
  });
  contents.ipc.on('terminal:resize', (_event, id, cols, rows) => {
    if (validSize(cols, rows)) shells.get(id)?.resize(cols, rows);
  });
  contents.on('did-start-navigation', (details) => {
    if (details.isMainFrame && !details.isSameDocument) closeShells();
  });
  contents.on('render-process-gone', closeShells);
  contents.once('destroyed', closeShells);

  window.loadFile(join(__dirname, 'index.html'));
}

app.whenReady().then(openTerminal);
app.on('window-all-closed', () => app.quit());
