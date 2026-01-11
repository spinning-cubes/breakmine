const { 
    app, 
    BrowserWindow, 
    ipcMain, 
    session 
} = require('electron');
const path = require('path');
const url = require('url');

function createWindow() {
    const iconPath = path.join(__dirname, 'src', 'resources', 'favicon.ico');
    const preloadPath = path.join(__dirname, 'preload.js');
    const gameHtmlPath = path.join(__dirname, 'game.html');
    const mainWindow = new BrowserWindow({
        width: 854,
        height: 520,
        title: "ModVFS Preloading...",
        autoHideMenuBar: true,
        menu: null,
        icon: iconPath,

        webPreferences: {
            preload: preloadPath,
            contextIsolation: true,
            nodeIntegration: false
        }
    });
    console.log(process.argv[3]);
    if (process.argv[3] !== 'build') {
        mainWindow.loadURL(url.format({
            pathname: gameHtmlPath,
            protocol: 'file:',
            slashes: true
        }));
    } else {
        mainWindow.loadURL(url.format({
            pathname: path.join(__dirname, 'bundle.html'),
            protocol: 'file:',
            slashes: true
        }));
    }
    const ses = mainWindow.webContents.session;

    ses.webRequest.onBeforeRequest((details, callback) => {
        const requestedUrl = details.url;
        if (requestedUrl.startsWith('file://')) {
            try {
                const fileName = new URL(requestedUrl).pathname.replaceAll('/'+__dirname.replaceAll('\\', '/'), ''); 
                console.log(`[REQUEST] ${fileName}`);
                mainWindow.webContents.send('renderer-file-request', fileName);
            } catch (error) {
                console.error("Error processing file request URL:", error);
            }
        }
        callback({ cancel: false });
    });

    // --- IPC listener for automatic console messages (log, error, warn) ---
    ipcMain.on('console-message', (event, level, ...serializedArgs) => {
        if (console[level]) {
            console[level].apply(console, [`[RENDERER|${level.toUpperCase()}]`, ...serializedArgs]);
        }
    });

    ipcMain.on('renderer-log', (event, level, ...serializedArgs) => {
        // Check if the provided 'level' is a valid console method, default to 'log' if not
        const consoleFn = console[level] || console.log;
        
        // Use a unique prefix for these intentional logs
        consoleFn.apply(console, [`[MANUAL_LOG|${level.toUpperCase()}]`, ...serializedArgs]);
    });

    ipcMain.on('trigger-file-request', (event, fileName) => {
        console.log(`[REQUEST] ${fileName}`);
        const statusMessage = `success`;
        mainWindow.webContents.send('file-request-status', statusMessage);
    });
    //mainWindow.webContents.openDevTools();
}
app.whenReady().then(createWindow);
app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});
app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
    }
});
