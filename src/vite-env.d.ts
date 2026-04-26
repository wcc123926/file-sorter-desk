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

export interface ElectronAPI {
  selectFolder: () => Promise<string | null>
  scanFolder: (folderPath: string) => Promise<FileInfo[]>
  openFile: (filePath: string) => Promise<{ success: boolean; error?: string }>
  showInFolder: (filePath: string) => Promise<{ success: boolean; error?: string }>
  updateFileStatus: (filePath: string, status: 'pending' | 'ignored' | 'completed') => Promise<void>
  loadAppData: () => Promise<AppData>
  saveLastFolder: (folderPath: string) => Promise<void>
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}

export {}
