const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('localTerminal', {
  start: (id, cols, rows) => ipcRenderer.invoke('terminal:start', id, cols, rows),
  input: (id, data) => ipcRenderer.send('terminal:input', id, data),
  resize: (id, cols, rows) => ipcRenderer.send('terminal:resize', id, cols, rows),
  onOutput: (callback) => {
    ipcRenderer.on('terminal:output', (_event, id, data) => callback(id, data));
  },
  onExit: (callback) => {
    ipcRenderer.on('terminal:exit', (_event, id) => callback(id));
  },
});
