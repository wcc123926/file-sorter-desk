import { FileInfo, FileStats } from './types'

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

export const formatDate = (isoString: string): string => {
  const date = new Date(isoString)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export const getCategoryLabel = (category: string): string => {
  const labels: Record<string, string> = {
    image: '图片',
    document: '文档',
    spreadsheet: '表格',
    archive: '压缩包',
    other: '其他'
  }
  return labels[category] || category
}

export const getStatusLabel = (status: string): string => {
  const labels: Record<string, string> = {
    pending: '待整理',
    ignored: '已忽略',
    completed: '已完成'
  }
  return labels[status] || status
}

export const getCategoryIcon = (category: string): string => {
  const icons: Record<string, string> = {
    image: '🖼️',
    document: '📄',
    spreadsheet: '📊',
    archive: '📦',
    other: '📁'
  }
  return icons[category] || '📁'
}

export const getStatusColor = (status: string): string => {
  const colors: Record<string, string> = {
    pending: '#f59e0b',
    ignored: '#6b7280',
    completed: '#10b981'
  }
  return colors[status] || '#6b7280'
}

export const calculateStats = (files: FileInfo[]): FileStats => {
  return {
    total: files.length,
    images: files.filter(f => f.category === 'image').length,
    documents: files.filter(f => f.category === 'document').length,
    spreadsheets: files.filter(f => f.category === 'spreadsheet').length,
    archives: files.filter(f => f.category === 'archive').length,
    others: files.filter(f => f.category === 'other').length,
    pending: files.filter(f => f.status === 'pending').length,
    ignored: files.filter(f => f.status === 'ignored').length,
    completed: files.filter(f => f.status === 'completed').length
  }
}

export const filterFiles = (
  files: FileInfo[],
  searchQuery: string,
  category: string,
  status: string
): FileInfo[] => {
  return files.filter(file => {
    const matchesSearch = searchQuery === '' || 
      file.name.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = category === 'all' || file.category === category
    const matchesStatus = status === 'all' || file.status === status
    return matchesSearch && matchesCategory && matchesStatus
  })
}
