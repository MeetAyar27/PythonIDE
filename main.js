// main.js
const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { exec } = require('child_process');
const fs = require('fs');

// Create main application window
function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  win.loadFile('index.html');
}

// App ready
app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

// Close app when all windows closed
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// ----- IPC: Run Python code -----
ipcMain.on('run-python', (event, code) => {
  const tempFile = path.join(__dirname, 'temp.py');
  fs.writeFileSync(tempFile, code);

  exec(`python "${tempFile}"`, (error, stdout, stderr) => {
    event.sender.send('python-output', { stdout, stderr, error });
  });
});

// ----- IPC: Autocomplete -----
ipcMain.on('get-autocomplete', (event, code) => {
  const scriptPath = path.join(__dirname, 'scripts', 'autocomplete.py');
  exec(`python "${scriptPath}" "${code.replace(/"/g, '\\"')}"`, (err, stdout) => {
    if (err) {
      event.sender.send('autocomplete-result', []);
      return;
    }
    const suggestions = stdout.trim() ? stdout.trim().split(',') : [];
    event.sender.send('autocomplete-result', suggestions);
  });
});
