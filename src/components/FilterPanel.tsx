import React from 'react'
import { FileCategory, FileStatus } from '../types'

interface FilterPanelProps {
  searchQuery: string
  category: FileCategory
  status: FileStatus
  onSearchChange: (query: string) => void
  onCategoryChange: (category: FileCategory) => void
  onStatusChange: (status: FileStatus) => void
}

const FilterPanel: React.FC<FilterPanelProps> = ({
  searchQuery,
  category,
  status,
  onSearchChange,
  onCategoryChange,
  onStatusChange
}) => {
  const categories: { value: FileCategory; label: string }[] = [
    { value: 'all', label: '全部' },
    { value: 'image', label: '图片' },
    { value: 'document', label: '文档' },
    { value: 'spreadsheet', label: '表格' },
    { value: 'archive', label: '压缩包' },
    { value: 'other', label: '其他' }
  ]

  const statuses: { value: FileStatus; label: string }[] = [
    { value: 'all', label: '全部' },
    { value: 'pending', label: '待整理' },
    { value: 'ignored', label: '已忽略' },
    { value: 'completed', label: '已完成' }
  ]

  return (
    <div className="filter-panel">
      <h2>筛选条件</h2>
      <input
        type="text"
        className="search-input"
        placeholder="搜索文件名..."
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
      />
      <div className="filter-group">
        <h3>文件类型</h3>
        <div className="filter-buttons">
          {categories.map(cat => (
            <button
              key={cat.value}
              className={`filter-btn ${category === cat.value ? 'active' : ''}`}
              onClick={() => onCategoryChange(cat.value)}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>
      <div className="filter-group">
        <h3>整理状态</h3>
        <div className="filter-buttons">
          {statuses.map(stat => (
            <button
              key={stat.value}
              className={`filter-btn ${status === stat.value ? 'active' : ''}`}
              onClick={() => onStatusChange(stat.value)}
            >
              {stat.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export default FilterPanel
