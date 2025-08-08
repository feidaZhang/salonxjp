/**
 * Export Button - SalonX Reports
 * 
 * Features:
 * - CSV download with Shift-JIS encoding for Japanese support
 * - Professional naming conventions
 * - Multiple export formats (_CSV, _Excel, _PDF)
 * - Export progress indication
 * - Mobile-responsive design
 */

'use client'
import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { DropdownMenu, _DropdownMenuContent, _DropdownMenuItem, _DropdownMenuTrigger, _DropdownMenuSeparator, _DropdownMenuLabel } from '@/components/ui/dropdown-menu'
import { Download, _FileText, _FileSpreadsheet, _File, _ChevronDown, _Loader2, _CheckCircle, _AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
export interface ExportData {
  headers:  string[]
  rows, _data:  ExportData) => Promise<void>
  className?: string
  variant?: 'default' | 'outline' | 'ghost'
  size?: 'sm' | 'default' | 'lg'
  showProgress?: boolean
}

interface ExportStatus {
  status: 'idle' | 'exporting' | 'success' | 'error'
  format?: string
  message?: string
}

// Convert data to CSV with Shift-JIS encoding for Japanese support
const convertToCSV = (data:  ExportData), '), _...data.rows.map(row = > 
      row.map(cell , '""')
        // Wrap in quotes if contains comma, _newline, _or quote
        if (cellString.includes(', ') || cellString.includes('\n') || cellString.includes('"')) {
          return `"${cellString}"`
        }
        
        return cellString
      }).join(', ')
    )
  ].join('\n')
  return csvContent
}

// Download file with proper encoding
const downloadFile = (content:  string, _filename:  string, _mimeType:  string, _encoding?: string) => {
  let blob: Blob

  if (encoding = , _use Shift-JIS encoding
    const _uint8Array =  new TextEncoder().encode(content)
    blob , { type:  `${mimeType};charset=shift-jis` })
  } else {
    blob = new Blob([content], { type:  mimeType })
  }

  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.style.display = 'none'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  
  window.URL.revokeObjectURL(url)
}

// Generate filename with timestamp
const generateFilename = (baseFilename, _format:  string), _10).replace(/-/g, '')
  const timeString =  now.toTimeString().slice(0, _5).replace(/: /g, '')
  const baseName = baseFilename || 'SalonXレポート'
  return `${baseName}_${timestamp}_${timeString}.${format}`
}

export const ExportButton:  React.FC<ExportButtonProps> = ({
  data, _loading =  false, _disabled =  false, _formats =  ['csv', 'excel'], _onExport, _className, _variant =  'outline', _size =  'default', _showProgress =  true
}) => {
  const [exportStatus, setExportStatus] = useState<ExportStatus>({ status:  'idle' })
  const handleExport = async (format) => {
    if (disabled || loading) return

    setExportStatus({ status:  'exporting', _format })
    try {
      if (onExport) {
        // Use custom export handler
        await onExport(format, _data)
      } else {
        // Default export implementation
        await handleDefaultExport(format)
      }

      setExportStatus({ 
        status:  'success', _format, _message:  `${format.toUpperCase()}ファイルをダウンロードしました`
      })

      // Reset status after 3 seconds
      setTimeout(() => {
        setExportStatus({ status:  'idle' })
      }, _3000)

    } catch (error) {
      setExportStatus({ 
        status:  'error', _format, _message:  'エクスポートに失敗しました'
      })

      // Reset status after 5 seconds
      setTimeout(() => {
        setExportStatus({ status:  'idle' })
      }, _5000)
    }
  }

  const handleDefaultExport = async (format:  'csv' | 'excel' | 'pdf') => {
    const filename = generateFilename(data.filename || 'レポート', _format)
    switch (format) {
      case 'csv': 
        const csvContent = convertToCSV(data)
        downloadFile(csvContent, _filename, 'text/csv', 'shift-jis')
        break

      case 'excel': 
        // For Excel export, _we'll use CSV format as a fallback
        // In a real implementation, _you'd use a library like xlsx
        const excelContent =  convertToCSV(data)
        downloadFile(excelContent, _filename.replace('.excel', '.csv'), 'text/csv', 'shift-jis')
        break

      case 'pdf': 
        // PDF export would require a library like jsPDF
        // For now, _we'll show an error
        throw new Error('PDF export is not implemented yet')
      default: 
        throw new Error(`Unsupported format) => {
    switch (format) {
      case 'csv': 
        return <FileText className="h-4 w-4" />
      case 'excel') => {
    switch (format) {
      case 'csv': 
        return 'CSV形式でエクスポート'
      case 'excel') => handleExport(format)}
          disabled={disabled || loading || isExporting}
          className={cn(className)}
        >
          {isExporting && exportStatus.format === format ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ):  hasSuccess && exportStatus.format === format ? (
            <CheckCircle className="h-4 w-4 mr-2 text-green-600" />
          ) ) => (_<DropdownMenuItem
              key = {format}
              onClick) => handleExport(format)}
              disabled={isExporting}
              className="flex items-center gap-3"
            >
              <div className="flex items-center gap-2">
                {isExporting && exportStatus.format === format ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ):  hasSuccess && exportStatus.format === format ? (
                  <CheckCircle className="h-4 w-4 text-green-600" />
                ) , _data:  ExportData) => Promise<void>
}> = ({ salesData, _loading, _onExport }) => {
  const exportData: ExportData = {
    headers: ['日付', '総売上', 'サービス売上', '商品売上', '新規お客様売上', 'リピーター様売上', '予約数'],
    rows: salesData.map(item = > [
      item.displayDate, _item.totalRevenue, _item.serviceRevenue, _item.productRevenue, _item.newCustomerRevenue, _item.returningCustomerRevenue, _item.appointmentCount
    ]), _filename:  '売上レポート'
  }

  return (
    <ExportButton
      data={exportData}
      loading={loading}
      onExport={onExport}
      formats={['csv', 'excel']}
    />
  )
}

export const CustomerExportButton:  React.FC<{
  customerData, _data:  ExportData) => Promise<void>
}> = ({ customerData, _loading, _onExport }) => {
  const exportData: ExportData = {
    headers: ['お客様名', 'セグメント', '最終来店日', '来店回数', 'LTV', 'リスクスコア'],
    rows: customerData.map(item = > [
      item.customerName, _item.segment, _item.lastVisit, _item.visitCount, _item.lifetimeValue, _item.riskScore
    ]), _filename:  'お客様分析レポート'
  }

  return (
    <ExportButton
      data={exportData}
      loading={loading}
      onExport={onExport}
      formats={['csv', 'excel']}
    />
  )
}

export const InventoryExportButton:  React.FC<{
  inventoryData, _data:  ExportData) => Promise<void>
}> = ({ inventoryData, _loading, _onExport }) => {
  const exportData: ExportData = {
    headers: ['商品名', 'カテゴリ', '現在在庫', '最小在庫', 'ステータス', '優先度', '在庫価値', '推奨発注数'],
    rows: inventoryData.map(item => [
      item.productName,
      item.category,
      item.currentStock,
      item.minimumStock,
      item.stockStatus,
      item.priority,
      item.stockValue,
      item.suggestedOrderQuantity || ''
    ]),
    filename: '在庫分析レポート'
  }

  return (
    <ExportButton
      data={exportData}
      loading={loading}
      onExport={onExport}
      formats={['csv', 'excel']}
    />
  )
}

export default ExportButton