import React from 'react'
import { FileInfo } from '../types'
import { formatFileSize, getCategoryIcon, getStatusLabel } from '../utils'

interface FileListPanelProps {
  files: FileInfo[]
  filteredFiles: FileInfo[]
  selectedFile: FileInfo | null
  onSelectFile: (file: FileInfo) => void
  loading: boolean
}

const EmptyState: React.FC = () => (
  <div className="no-folder-message">
    <div className="no-folder-icon">📂</div>
    <h3 className="no-folder-title">暂无文件</h3>
    <p className="no-folder-description">选择一个文件夹开始扫描，或调整筛选条件</p>
  </div>
)

const FileListPanel: React.FC<FileListPanelProps> = ({
  files,
  filteredFiles,
  selectedFile,
  onSelectFile,
  loading
}) => {
  if (loading) {
    return (
      <div className="file-list-panel">
        <div className="file-list-header">
          <h2>文件列表</h2>
        </div>
        <div className="loading-overlay">
          <div className="loading-spinner"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="file-list-panel">
      <div className="file-list-header">
        <h2>文件列表</h2>
        <span className="file-list-count">
          共 {filteredFiles.length} 个文件
          {filteredFiles.length !== files.length && ` (筛选自 ${files.length} 个)`}
        </span>
      </div>
      <div className="file-list scrollbar-thin">
        {filteredFiles.length === 0 ? (
          <EmptyState />
        ) : (
          filteredFiles.map((file, index) => (
            <div
              key={file.path + '-' + index}
              className={`file-item ${selectedFile?.path === file.path ? 'selected' : ''}`}
              onClick={() => onSelectFile(file)}
            >
              <span className="file-icon">{getCategoryIcon(file.category)}</span>
              <div className="file-info">
                <div className="file-name" title={file.name}>{file.name}</div>
                <div className="file-meta">
                  <span>{formatFileSize(file.size)}</span>
                  <span>{file.extension}</span>
                </div>
              </div>
              <span className={`file-status-badge ${file.status}`}>
                {getStatusLabel(file.status)}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default FileListPanel
