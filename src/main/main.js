const { app, BrowserWindow } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    icon: path.join(__dirname, '..', '..', 'assets', 'icon.png'), // Add app icon
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: false // Allow blob URLs for PDF viewing
    }
  });

  // Enable dev tools in development
  if (process.env.NODE_ENV !== 'production') {
    win.webContents.openDevTools();
  }

  win.loadURL('http://localhost:5173');

  win.webContents.on('console-message', (event, level, message) => {
    console.log(`[Renderer ${level}]:`, message);
  });

  win.webContents.on('did-finish-load', () => {
    console.log('✅ Renderer process loaded successfully');
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
