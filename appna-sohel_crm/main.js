const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');


function createWindow() {
const win = new BrowserWindow({
width: 1200,
height: 780,
webPreferences: {
preload: path.join(__dirname, 'preload.js'),
nodeIntegration: false,
contextIsolation: true
}
});


win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
}


app.whenReady().then(() => {
// ensure DB exists
const initDb = require(path.join(__dirname, 'db', 'init_db.js'));
initDb();


createWindow();


app.on('activate', function () {
if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
});


app.on('window-all-closed', function () {
if (process.platform !== 'darwin') app.quit();
});


ipcMain.handle('show-open-dialog', async (event, opts) => {
return await dialog.showOpenDialog(opts);
});


// other IPC handlers if needed