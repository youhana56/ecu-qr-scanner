const { app, BrowserWindow, Menu, session, shell } = require('electron');
const path = require('path');

let mainWin = null;

function createWindow() {
  const allowedPermissions = new Set([
    'media',
    'clipboard-read',
    'clipboard-sanitized-write'
  ]);

  // Allow webcam & clipboard permissions for live QR scanning on Windows
  session.defaultSession.setPermissionRequestHandler((webContents, permission, callback) => {
    callback(allowedPermissions.has(permission));
  });

  session.defaultSession.setPermissionCheckHandler((webContents, permission) => {
    return allowedPermissions.has(permission);
  });

  mainWin = new BrowserWindow({
    width: 500,
    height: 840,
    minWidth: 400,
    minHeight: 620,
    title: 'ECU QR Scanner — StudyDesk',
    backgroundColor: '#F5F0E8',
    icon: path.join(__dirname, 'icon-512.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  // Open scanned links / Microsoft Forms / ECU LMS / SIS in default Windows browser
  mainWin.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  const buildMenu = () => Menu.buildFromTemplate([
    { label: 'Home', click: () => mainWin.loadFile('app.html') },
    { label: 'Back', click: () => { if (mainWin.webContents.canGoBack()) mainWin.webContents.goBack(); } },
    { label: 'Reload', click: () => mainWin.webContents.reload() },
    {
      label: 'Always on Top',
      type: 'checkbox',
      checked: mainWin.isAlwaysOnTop(),
      click: (item) => mainWin.setAlwaysOnTop(item.checked)
    }
  ]);

  Menu.setApplicationMenu(buildMenu());
  mainWin.loadFile('app.html');
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
