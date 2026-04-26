import { contextBridge, ipcRenderer } from 'electron'

export interface FileInfo {
  name: string
  path: string
  size: number
  extension: string
  category: 'image' | 'document' | 'spreadsheet' | 'archive' | 'other'
  modifiedTime: string
  status: 'pending' | 'ignored' | 'completed'
}

export interface AppData {
  lastFolder: string | null
  fileStatuses: Record<string, 'pending' | 'ignored' | 'completed'>
}

const electronAPI = {
  selectFolder: async (): Promise<string | null> => {
    return ipcRenderer.invoke('select-folder')
  },
  scanFolder: async (folderPath: string): Promise<FileInfo[]> => {
    return ipcRenderer.invoke('scan-folder', folderPath)
  },
  openFile: async (filePath: string): Promise<{ success: boolean; error?: string }> => {
    return ipcRenderer.invoke('open-file', filePath)
  },
  showInFolder: async (filePath: string): Promise<{ success: boolean; error?: string }> => {
    return ipcRenderer.invoke('show-in-folder', filePath)
  },
  updateFileStatus: async (filePath: string, status: 'pending' | 'ignored' | 'completed'): Promise<void> => {
    return ipcRenderer.invoke('update-file-status', filePath, status)
  },
  loadAppData: async (): Promise<AppData> => {
    return ipcRenderer.invoke('load-app-data')
  },
  saveLastFolder: async (folderPath: string): Promise<void> => {
    return ipcRenderer.invoke('save-last-folder', folderPath)
  }
}

contextBridge.exposeInMainWorld('electronAPI', electronAPI)

declare global {
  interface Window {
    electronAPI: typeof electronAPI
  }
}
