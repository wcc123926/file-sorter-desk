import React from 'react'
import { FileInfo } from '../types'
import { formatFileSize, formatDate, getCategoryIcon, getCategoryLabel } from '../utils'

interface DetailPanelProps {
  file: FileInfo | null
  onClose: () => void
  onStatusChange: (filePath: string, status: 'pending' | 'ignored' | 'completed') => void
  onOpenFile: (filePath: string) => void
  onShowInFolder: (filePath: string) => void
}

const EmptyDetail: React.FC = () => (
  <div className="detail-panel empty">
    <div className="detail-content">
      <div className="detail-empty">
        <div className="detail-empty-icon">👆</div>
        <div className="detail-empty-text">点击文件查看详情</div>
      </div>
    </div>
  </div>
)

const DetailPanel: React.FC<DetailPanelProps> = ({
  file,
  onClose,
  onStatusChange,
  onOpenFile,
  onShowInFolder
}) => {
  if (!file) {
    return <EmptyDetail />
  }

  const statusOptions: { value: 'pending' | 'ignored' | 'completed'; label: string }[] = [
    { value: 'pending', label: '待整理' },
    { value: 'ignored', label: '已忽略' },
    { value: 'completed', label: '已完成' }
  ]

  return (
    <div className="detail-panel">
      <div className="detail-header">
        <h2>文件详情</h2>
        <button className="detail-close-btn" onClick={onClose}>×</button>
      </div>
      <div className="detail-content scrollbar-thin">
        <div className="detail-file-icon">
          {getCategoryIcon(file.category)}
        </div>
        <div className="detail-file-name" title={file.name}>
          {file.name}
        </div>
        
        <div className="detail-info-group">
          <h3>基本信息</h3>
          <div className="detail-info-item">
            <span className="detail-info-label">文件类型</span>
            <span className="detail-info-value">{getCategoryLabel(file.category)}</span>
          </div>
          <div className="detail-info-item">
            <span className="detail-info-label">文件大小</span>
            <span className="detail-info-value">{formatFileSize(file.size)}</span>
          </div>
          <div className="detail-info-item">
            <span className="detail-info-label">扩展名</span>
            <span className="detail-info-value">{file.extension}</span>
          </div>
        </div>

        <div className="detail-info-group">
          <h3>位置信息</h3>
          <div className="detail-info-item">
            <span className="detail-info-label">文件路径</span>
            <span className="detail-info-value" title={file.path}>{file.path}</span>
          </div>
        </div>

        <div className="detail-info-group">
          <h3>时间信息</h3>
          <div className="detail-info-item">
            <span className="detail-info-label">修改时间</span>
            <span className="detail-info-value">{formatDate(file.modifiedTime)}</span>
          </div>
        </div>

        <div className="detail-info-group">
          <h3>整理状态</h3>
          <div className="detail-status-selector">
            {statusOptions.map(option => (
              <button
                key={option.value}
                className={`status-btn ${option.value} ${file.status === option.value ? 'active' : ''}`}
                onClick={() => onStatusChange(file.path, option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="detail-actions">
        <button className="action-btn" onClick={() => onOpenFile(file.path)}>
          🔗 打开文件
        </button>
        <button className="action-btn" onClick={() => onShowInFolder(file.path)}>
          📁 所在位置
        </button>
      </div>
    </div>
  )
}

export default DetailPanel
