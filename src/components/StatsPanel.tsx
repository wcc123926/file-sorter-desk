import React from 'react'
import { calculateStats } from '../utils'

interface StatsPanelProps {
  files: any[]
}

const StatsPanel: React.FC<StatsPanelProps> = ({ files }) => {
  const stats = calculateStats(files)

  const statusItems = [
    { key: 'pending', label: '待整理', value: stats.pending, color: 'pending' },
    { key: 'ignored', label: '已忽略', value: stats.ignored, color: 'ignored' },
    { key: 'completed', label: '已完成', value: stats.completed, color: 'completed' }
  ]

  const categoryItems = [
    { key: 'image', label: '图片', value: stats.images, color: 'image' },
    { key: 'document', label: '文档', value: stats.documents, color: 'document' },
    { key: 'spreadsheet', label: '表格', value: stats.spreadsheets, color: 'spreadsheet' },
    { key: 'archive', label: '压缩包', value: stats.archives, color: 'archive' },
    { key: 'other', label: '其他', value: stats.others, color: 'other' }
  ]

  return (
    <div className="stats-panel">
      <h2>统计信息</h2>
      <div className="stats-grid" style={{ marginBottom: 16 }}>
        <div className="stat-item" style={{ gridColumn: 'span 2', borderLeftColor: '#667eea' }}>
          <span className="label">总文件数</span>
          <span className="value">{stats.total}</span>
        </div>
      </div>
      <h3 style={{ fontSize: 13, fontWeight: 600, color: '#6b7280', marginBottom: 8 }}>状态分布</h3>
      <div className="stats-grid" style={{ marginBottom: 16 }}>
        {statusItems.map(item => (
          <div key={item.key} className={`stat-item ${item.color}`}>
            <span className="label">{item.label}</span>
            <span className="value">{item.value}</span>
          </div>
        ))}
      </div>
      <h3 style={{ fontSize: 13, fontWeight: 600, color: '#6b7280', marginBottom: 8 }}>类型分布</h3>
      <div className="stats-grid">
        {categoryItems.map(item => (
          <div key={item.key} className={`stat-item ${item.color}`}>
            <span className="label">{item.label}</span>
            <span className="value">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default StatsPanel
