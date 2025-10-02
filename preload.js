// preload.js
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  runPython: (code) => ipcRenderer.send('run-python', code),
  onPythonOutput: (callback) => ipcRenderer.on('python-output', (e, data) => callback(data)),
  getAutocomplete: (code) => ipcRenderer.send('get-autocomplete', code),
  onAutocompleteResult: (callback) => ipcRenderer.on('autocomplete-result', (e, data) => callback(data))
});
