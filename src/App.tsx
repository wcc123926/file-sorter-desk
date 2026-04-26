import React, { useState, useEffect } from 'react'
import { FileInfo, FileCategory, FileStatus } from './types'
import { filterFiles } from './utils'
import StatsPanel from './components/StatsPanel'
import FilterPanel from './components/FilterPanel'
import FileListPanel from './components/FileListPanel'
import DetailPanel from './components/DetailPanel'
import Toast from './components/Toast'

const App: React.FC = () => {
  const [files, setFiles] = useState<FileInfo[]>([])
  const [selectedFile, setSelectedFile] = useState<FileInfo | null>(null)
  const [currentFolder, setCurrentFolder] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<FileCategory>('all')
  const [statusFilter, setStatusFilter] = useState<FileStatus>('all')
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null)
  const [error, setError] = useState<string | null>(null)

  const filteredFiles = filterFiles(files, searchQuery, categoryFilter, statusFilter)

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToast({ message, type })
  }

  const handleSelectFolder = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const folderPath = await window.electronAPI.selectFolder()
      if (!folderPath) {
        setLoading(false)
        return
      }

      setCurrentFolder(folderPath)
      await window.electronAPI.saveLastFolder(folderPath)

      const scannedFiles = await window.electronAPI.scanFolder(folderPath)
      setFiles(scannedFiles)
      setSelectedFile(null)
      setSearchQuery('')
      setCategoryFilter('all')
      setStatusFilter('all')
      
      showToast(`成功扫描 ${scannedFiles.length} 个文件`, 'success')
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '扫描文件夹失败'
      setError(errorMessage)
      showToast(errorMessage, 'error')
      console.error('Error selecting folder:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleStatusChange = async (filePath: string, status: 'pending' | 'ignored' | 'completed') => {
    try {
      await window.electronAPI.updateFileStatus(filePath, status)
      
      setFiles(prev => prev.map(file => 
        file.path === filePath ? { ...file, status } : file
      ))

      if (selectedFile?.path === filePath) {
        setSelectedFile(prev => prev ? { ...prev, status } : null)
      }

      const statusLabels: Record<string, string> = {
        pending: '待整理',
        ignored: '已忽略',
        completed: '已完成'
      }
      
      showToast(`状态已更新为：${statusLabels[status]}`, 'success')
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '更新状态失败'
      showToast(errorMessage, 'error')
      console.error('Error updating file status:', err)
    }
  }

  const handleOpenFile = async (filePath: string) => {
    try {
      const result = await window.electronAPI.openFile(filePath)
      if (!result.success) {
        showToast(result.error || '打开文件失败', 'error')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '打开文件失败'
      showToast(errorMessage, 'error')
      console.error('Error opening file:', err)
    }
  }

  const handleShowInFolder = async (filePath: string) => {
    try {
      const result = await window.electronAPI.showInFolder(filePath)
      if (!result.success) {
        showToast(result.error || '打开所在位置失败', 'error')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '打开所在位置失败'
      showToast(errorMessage, 'error')
      console.error('Error showing in folder:', err)
    }
  }

  useEffect(() => {
    const loadLastFolder = async () => {
      try {
        setLoading(true)
        const appData = await window.electronAPI.loadAppData()
        
        if (appData.lastFolder) {
          setCurrentFolder(appData.lastFolder)
          const scannedFiles = await window.electronAPI.scanFolder(appData.lastFolder)
          setFiles(scannedFiles)
          
          if (scannedFiles.length > 0) {
            showToast(`已加载上次使用的文件夹：${scannedFiles.length} 个文件`, 'info')
          }
        }
      } catch (err) {
        console.error('Error loading last folder:', err)
      } finally {
        setLoading(false)
      }
    }

    loadLastFolder()
  }, [])

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>
          📁 文件收纳工具
          {currentFolder && (
            <span className="current-folder" title={currentFolder}>
              - {currentFolder}
            </span>
          )}
        </h1>
        <button 
          className="select-folder-btn" 
          onClick={handleSelectFolder}
          disabled={loading}
        >
          📂 选择文件夹
        </button>
      </header>

      <main className="main-content">
        {!currentFolder && !loading ? (
          <div className="file-list-panel">
            <div className="no-folder-message">
              <div className="no-folder-icon">📂</div>
              <h3 className="no-folder-title">开始整理您的文件</h3>
              <p className="no-folder-description">
                点击上方的「选择文件夹」按钮，选择一个文件夹开始扫描。<br />
                工具会自动分类文件，并帮助您跟踪整理进度。
              </p>
            </div>
          </div>
        ) : error ? (
          <div className="file-list-panel">
            <div className="error-state">
              <div className="error-state-icon">⚠️</div>
              <h3 className="error-state-title">发生错误</h3>
              <p className="error-state-description">{error}</p>
              <button 
                className="select-folder-btn" 
                onClick={handleSelectFolder}
                style={{ marginTop: 16 }}
              >
                重新选择文件夹
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="left-panel">
              <StatsPanel files={files} />
              <FilterPanel
                searchQuery={searchQuery}
                category={categoryFilter}
                status={statusFilter}
                onSearchChange={setSearchQuery}
                onCategoryChange={setCategoryFilter}
                onStatusChange={setStatusFilter}
              />
            </div>
            <FileListPanel
              files={files}
              filteredFiles={filteredFiles}
              selectedFile={selectedFile}
              onSelectFile={setSelectedFile}
              loading={loading}
            />
            <DetailPanel
              file={selectedFile}
              onClose={() => setSelectedFile(null)}
              onStatusChange={handleStatusChange}
              onOpenFile={handleOpenFile}
              onShowInFolder={handleShowInFolder}
            />
          </>
        )}
      </main>

      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={() => setToast(null)} 
        />
      )}
    </div>
  )
}

export default App
