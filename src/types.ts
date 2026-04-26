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

export type FileCategory = 'all' | 'image' | 'document' | 'spreadsheet' | 'archive' | 'other'
export type FileStatus = 'all' | 'pending' | 'ignored' | 'completed'

export interface FileStats {
  total: number
  images: number
  documents: number
  spreadsheets: number
  archives: number
  others: number
  pending: number
  ignored: number
  completed: number
}
