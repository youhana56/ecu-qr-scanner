const { app, BrowserWindow, Menu, session, shell } = require('electron');
const path = require('path');

let mainWin = null;

function createWindow() {
  const allowedPermissions = new Set([
    'media',
    'clipboard-read',
    'clipboard-sanitized-write',
    'fullscreen'
  ]);

  // Allow webcam, clipboard & fullscreen permissions for QR scanning and LMS videos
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
    fullscreenable: true,
    title: 'ECU QR Scanner — StudyDesk',
    backgroundColor: '#F5F0E8',
    icon: path.join(__dirname, 'icon-512.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  // Enable HTML5 / video fullscreen cleanly on Windows
  mainWin.webContents.on('enter-html-full-screen', () => {
    if (!mainWin.isDestroyed()) mainWin.setFullScreen(true);
  });
  mainWin.webContents.on('leave-html-full-screen', () => {
    if (!mainWin.isDestroyed()) mainWin.setFullScreen(false);
  });
  mainWin.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') {
      mainWin.setFullScreen(!mainWin.isFullScreen());
      event.preventDefault();
    } else if (input.key === 'Escape' && mainWin.isFullScreen()) {
      mainWin.setFullScreen(false);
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
    },
    {
      label: 'Full Screen (F11)',
      click: () => mainWin.setFullScreen(!mainWin.isFullScreen())
    }
  ]);

  Menu.setApplicationMenu(buildMenu());
  mainWin.loadFile('app.html');
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
