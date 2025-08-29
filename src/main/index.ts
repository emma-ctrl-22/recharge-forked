import { app, shell, BrowserWindow, ipcMain } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';
import fs from 'fs';
import { parse } from 'csv-parse';

let db;

let mainWindow;
let isCurrentlyOnline = true;
let connectivityCheckInterval: NodeJS.Timeout;

// Initialize Database
async function initializeDatabase():Promise<void> {
  try {
    // Create appdata directory if it doesn't exist
    const appDataPath = path.join(__dirname, '../appdata');
    if (!fs.existsSync(appDataPath)) {
      fs.mkdirSync(appDataPath, { recursive: true });
    }

    // Initialize database in appdata folder
    db = await open({
      filename: path.join(appDataPath, 'draws.db'),
      driver: sqlite3.Database
    });

    // Create participants table with all necessary fields including county
    await db.exec(`
      CREATE TABLE IF NOT EXISTS participants (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        **********************,
        **********************,
        **********************,
        **********************,
        **********************,
        **********************
      );

      -- Index for county-based queries
      CREATE INDEX IF NOT EXISTS idx_participants_county
      ON participants(county);

      -- Index for points and status
      CREATE INDEX IF NOT EXISTS idx_participants_draw
      ON participants(is_blocked, is_winner, total_points);
    `);

    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Database initialization error:', error);
  }
}

function createWindow(): void {
  // Create the browser window.
   mainWindow = new BrowserWindow({
     width: 900,
     height: 670,
     show: false,
     frame: false,
     autoHideMenuBar: true,
     title: 'RECHARGE & BUMPAY 2.0',
     icon: join(process.env.PUBLIC ?? '', 'icon.ico'),
     webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    },
     backgroundColor: '#FFF',
     minWidth: 800,
     minHeight: 600
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()

    // Send initial status immediately
    mainWindow.webContents.send('connectivity-changed', {
      status: isCurrentlyOnline ? 'online' : 'offline',
      message: `Initial connection status: ${isCurrentlyOnline ? 'online' : 'offline'}`
    });
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // HMR for renderer base on electron-vite cli.
  // Load the remote URL for development or the local html file for production.
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then( async () => {
  // Set app user model id for windows
  electronApp.setAppUserModelId('com.electron')
  await initializeDatabase()
  // Initial connectivity check
  checkConnectivity();

  connectivityCheckInterval = setInterval(checkConnectivity, 2000);

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  ipcMain.on('ping', () => console.log('pong'))

  ipcMain.on('minimize-window', () => mainWindow.minimize());

  ipcMain.on('maximize-window', () => {
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize();
    } else {
      mainWindow.maximize();
    }
  });

  ipcMain.on('close-window', () => mainWindow.close());

  ipcMain.handle('get-initial-status', () => {
    return isCurrentlyOnline ? 'online' : 'offline';
  });

  // Main process IPC handler
  ipcMain.handle('import-csv', async () => {
    let transaction = false;
    try {
      console.log('Starting CSV import...');

      const response = await fetch('**********************');
      console.log('Fetch response:', response.status);

      if (!response.ok) {
        throw new Error('Failed to fetch CSV from API');
      }

      const csvText = await response.text();
      console.log('CSV text length:', csvText.length);

      await db.run('BEGIN TRANSACTION');
      transaction = true;
      console.log('Transaction started');

      const stats = { processed: 0, skipped: 0, errors: 0 };
      const pointsMap = new Map();

      const parser = parse(csvText, {
        columns: true,
        skip_empty_lines: true,
        trim: true
      });

      console.log('Starting first pass...');
      for await (const record of parser) {
        try {
          const msisdn = record.MSISDN ?
            Number(record.MSISDN).toFixed(0) : '';
          if (!msisdn) {
            stats.skipped++;
            continue;
          }

          const points = parseFloat(record.TRANSACTIONPOINTS) || 0;
          const currentData = pointsMap.get(msisdn) || {
            points: 0,
            firstName: record.CUSTOMER_FIRSTNAME || '',
            surname: record.CUSTOMER_SURNAME || '',
            county: record.COUNTY || '',
            location: record.LOCATION || '',
            lastDate: record.TRANSACTIONDATE
          };

          currentData.points += points;
          if (record.TRANSACTIONDATE > currentData.lastDate) {
            currentData.lastDate = record.TRANSACTIONDATE;
          }

          pointsMap.set(msisdn, currentData);
        } catch (error) {
          console.error('Error processing record:', error);
          stats.errors++;
        }
      }

      console.log('First pass complete. Records mapped:', pointsMap.size);
      console.log('Starting database inserts...');

      for (const [msisdn, data] of pointsMap.entries()) {
        try {
          await db.run(`
         INSERT INTO participants (
           msisdn,**********************,**********************,**********************,**********************
         ) VALUES (?, ?, ?, ?, ?, ?, ?)
       `, [
            msisdn,
            data.firstName,
            data.surname,
            data.county,
            data.points,
            data.lastDate,
            data.location
          ]);
          stats.processed++;

          if(stats.processed % 100 === 0) {
            console.log(`Processed ${stats.processed} records...`);
          }
        } catch (error) {
          console.error('Error inserting record:', error);
          stats.errors++;
        }
      }

      console.log('All records processed, committing...');
      await db.run('COMMIT');
      console.log('Import complete:', stats);

      return { success: true, stats };

    } catch (error) {
      console.error('Import failed:', error);
      if (transaction) {
        console.log('Rolling back transaction...');
        await db.run('ROLLBACK');
      }
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  });

  ipcMain.handle('get-draw-participants', async (_event, options = {}) => {
    **********************
    **********************
    **********************
    **********************
    **********************
  });

// Clear all participants for new draw
  ipcMain.handle('clear-participants', async () => {
    **********************
    **********************
    **********************
  });

// Mark winner
  ipcMain.handle('mark-winner', async (_event, msisdn) => {
    try {
      await db.run('UPDATE participants SET is_winner = 1 WHERE msisdn = ?', [msisdn]);
      return { success: true };
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  });

// Block/Unblock participant
  ipcMain.handle('toggle-participant-block', async (_event, { id, blocked }) => {
    try {
      await db.run(
        'UPDATE participants SET is_blocked = ? WHERE id = ?',
        [blocked ? 1 : 0, id]
      );
      return { success: true };
    } catch (error) {
      console.error('Error toggling participant block:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  });

  // Get participants count
  ipcMain.handle('get-participants-count', async () => {
    try {
      const result = await db.get('SELECT COUNT(*) as count FROM participants');
      return {
        success: true,
        count: result.count
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  });

  ipcMain.handle('get-participants', async () => {
    **********************,
    **********************
    **********************
  });


  createWindow()

  app.on('activate', function () {
    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no othr windows open.e
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.

app.on('window-all-closed', () => {
  clearInterval(connectivityCheckInterval);
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

async function checkConnectivity(): Promise<void> {
  try {
    // Dynamically import is-online
    const isOnlineModule = await import('is-online');
    const isOnline = isOnlineModule.default;

    const online = await isOnline({
      timeout: 1000,
    });
    // console.log(online);

    if (isCurrentlyOnline && !online) {
      isCurrentlyOnline = false;
      mainWindow?.webContents.send('connectivity-changed', {
        status: 'offline',
        message: 'Internet connection lost'
      });
    } else if (!isCurrentlyOnline && online) {
      isCurrentlyOnline = true;
      mainWindow?.webContents.send('connectivity-changed', {
        status: 'online',
        message: 'Internet connection restored'
      });
    }
  } catch (error) {
    console.error('Error checking connectivity:', error);
  }
}

// In this file you can include the rest of your app"s specific main process
// code. You can also put them in separate files and require them here.
