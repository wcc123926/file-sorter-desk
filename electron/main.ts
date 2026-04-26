import { app, BrowserWindow, ipcMain, dialog } from 'electron'
import path from 'path'
import fs from 'fs/promises'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

let mainWindow: BrowserWindow | null = null

interface AppData {
  lastFolder: string | null
  fileStatuses: Record<string, 'pending' | 'ignored' | 'completed'>
}

const getDataPath = (): string => {
  const userDataPath = app.getPath('userData')
  return path.join(userDataPath, 'file-sorter-data.json')
}

const loadAppData = async (): Promise<AppData> => {
  try {
    const dataPath = getDataPath()
    const data = await fs.readFile(dataPath, 'utf-8')
    return JSON.parse(data)
  } catch (error) {
    return { lastFolder: null, fileStatuses: {} }
  }
}

const saveAppData = async (data: AppData): Promise<void> => {
  try {
    const dataPath = getDataPath()
    await fs.writeFile(dataPath, JSON.stringify(data, null, 2))
  } catch (error) {
    console.error('Error saving app data:', error)
  }
}

const getFileCategory = (ext: string): string => {
  const lowerExt = ext.toLowerCase()
  
  const imageExts = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp', '.svg', '.ico']
  const documentExts = ['.doc', '.docx', '.pdf', '.txt', '.rtf', '.odt', '.xls', '.xlsx', '.ppt', '.pptx']
  const spreadsheetExts = ['.xls', '.xlsx', '.csv', '.ods']
  const archiveExts = ['.zip', '.rar', '.7z', '.tar', '.gz', '.bz2']
  
  if (imageExts.includes(lowerExt)) return 'image'
  if (spreadsheetExts.includes(lowerExt)) return 'spreadsheet'
  if (documentExts.includes(lowerExt)) return 'document'
  if (archiveExts.includes(lowerExt)) return 'archive'
  return 'other'
}

const scanFile = async (filePath: string, appData: AppData): Promise<any> => {
  const ext = path.extname(filePath)
  const stats = await fs.stat(filePath)
  const fileName = path.basename(filePath)
  const savedStatus = appData.fileStatuses[filePath]
  
  return {
    name: fileName,
    path: filePath,
    size: stats.size,
    extension: ext,
    category: getFileCategory(ext),
    modifiedTime: stats.mtime.toISOString(),
    status: savedStatus || 'pending'
  }
}

const scanFolderRecursive = async (folderPath: string, appData: AppData): Promise<any[]> => {
  const fileList: any[] = []
  
  try {
    const files = await fs.readdir(folderPath, { withFileTypes: true })
    
    for (const file of files) {
      const fullPath = path.join(folderPath, file.name)
      
      if (file.isFile()) {
        const fileInfo = await scanFile(fullPath, appData)
        fileList.push(fileInfo)
      } else if (file.isDirectory()) {
        try {
          const subFolderFiles = await scanFolderRecursive(fullPath, appData)
          fileList.push(...subFolderFiles)
        } catch (error) {
          console.error(`Error scanning subfolder ${fullPath}:`, error)
        }
      }
    }
  } catch (error) {
    console.error(`Error scanning folder ${folderPath}:`, error)
  }
  
  return fileList
}

const scanFolder = async (folderPath: string): Promise<any[]> => {
  try {
    const appData = await loadAppData()
    const fileList = await scanFolderRecursive(folderPath, appData)
    return fileList
  } catch (error) {
    console.error('Error scanning folder:', error)
    throw error
  }
}

const createWindow = () => {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1000,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    title: '文件收纳工具'
  })

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

ipcMain.handle('select-folder', async () => {
  if (!mainWindow) return null
  
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory']
  })
  
  if (result.canceled || result.filePaths.length === 0) {
    return null
  }
  
  return result.filePaths[0]
})

ipcMain.handle('scan-folder', async (_, folderPath: string) => {
  return await scanFolder(folderPath)
})

ipcMain.handle('open-file', async (_, filePath: string) => {
  try {
    const { shell } = await import('electron')
    shell.openPath(filePath)
    return { success: true }
  } catch (error) {
    console.error('Error opening file:', error)
    return { success: false, error: (error as Error).message }
  }
})

ipcMain.handle('show-in-folder', async (_, filePath: string) => {
  try {
    const { shell } = await import('electron')
    shell.showItemInFolder(filePath)
    return { success: true }
  } catch (error) {
    console.error('Error showing in folder:', error)
    return { success: false, error: (error as Error).message }
  }
})

ipcMain.handle('update-file-status', async (_, filePath: string, status: 'pending' | 'ignored' | 'completed') => {
  try {
    const appData = await loadAppData()
    appData.fileStatuses[filePath] = status
    await saveAppData(appData)
    return { success: true }
  } catch (error) {
    console.error('Error updating file status:', error)
    return { success: false, error: (error as Error).message }
  }
})

ipcMain.handle('load-app-data', async () => {
  return await loadAppData()
})

ipcMain.handle('save-last-folder', async (_, folderPath: string) => {
  try {
    const appData = await loadAppData()
    appData.lastFolder = folderPath
    await saveAppData(appData)
    return { success: true }
  } catch (error) {
    console.error('Error saving last folder:', error)
    return { success: false, error: (error as Error).message }
  }
})

app.whenReady().then(() => {
  createWindow()
  
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
