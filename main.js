import { app, BrowserWindow, Menu } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// تفعيل تشغيل الصوت والفيديو تلقائيًا بدون الحاجة لنقر إضافي
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

let mainWindow = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 720,
    minWidth: 960,
    minHeight: 540,
    title: "رحلة عمر — Omar's Journey",
    backgroundColor: '#1E3A5F', // يمنع الوميض الأبيض أثناء الفتح
    show: false, // تظهر فور اكتمال التحميل
    autoHideMenuBar: true,
icon: fs.existsSync(path.join(__dirname, 'dist', 'favicon.ico'))
  ? path.join(__dirname, 'dist', 'favicon.ico')
  : undefined,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: false, // يسمح بتحميل ملفات الوسائط والصوت محلياً (file://)
    },
  });

  // إخفاء القائمة العلوية لتجربة لعبة كاملة
  mainWindow.removeMenu();
  Menu.setApplicationMenu(null);

  // تحميل اللعبة أوفلاين بسرعة فائقة
  const distIndex = path.join(__dirname, 'dist', 'index.html');
  const devServerUrl = process.env.VITE_DEV_SERVER_URL;

  if (devServerUrl) {
    mainWindow.loadURL(devServerUrl);
  } else if (fs.existsSync(distIndex)) {
    mainWindow.loadFile(distIndex);
  } else {
    mainWindow.loadURL('http://localhost:3000');
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
