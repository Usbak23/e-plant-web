import React, { useState, useCallback } from 'react'
import { Box, Button, Typography, Alert, LinearProgress, Chip, IconButton } from '@mui/material'
import { Upload as UploadIcon, Close as CloseIcon, TableChart as ExcelIcon, Description as CsvIcon } from '@mui/icons-material'
import { parseExcelFile, createExcelTemplate } from '../excelUtils'

// Simple CSV/TSV parser
const parseCSV = (text: string): string[][] => {
  const lines = text.split('\n').filter(line => line.trim())
  return lines.map(line => {
    // Handle both comma and tab separated values
    const separator = line.includes('\t') ? '\t' : ','
    return line.split(separator).map(cell => cell.trim().replace(/^"|"$/g, ''))
  })
}

interface TakeCareData {
  blockCode: string
  month: number
  totalHa: number
}

interface FileUploadTakeCareProps {
  onDataImported: (data: TakeCareData[]) => void
  blockList: Array<{ id: string; code?: string; blockArea?: number }>
}

const FileUploadTakeCare: React.FC<FileUploadTakeCareProps> = ({ onDataImported, blockList }) => {
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [progressMessage, setProgressMessage] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  // Download template Excel dengan struktur yang sama
  const downloadExcelTemplate = useCallback(async () => {
    try {
      const templateData = []
      
      // Header row - Single row with all columns
      const headers = ['Block Code', 'Luas Blok (Ha)']
      const monthNames = [
        'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
        'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
      ]
      
      // Add month names directly (no merging needed)
      monthNames.forEach(month => {
        headers.push(`${month} (Total Ha)`)
      })
      templateData.push(headers)
      
      // Generate data untuk setiap blok
      blockList.forEach(block => {
        const row = [
          block.code || '',                    // Block Code
          block.blockArea || 0,          // Luas Blok (Ha)
        ]
        
        // Add 0 values for Total Ha for each month (12 months × 1 column = 12 columns)
        for (let month = 1; month <= 12; month++) {
          row.push(0) // Total Ha
        }
        
        templateData.push(row)
      })

      // Set column widths
      const colWidths = [
        { width: 12 },  // Block Code
        { width: 15 },  // Luas Blok (Ha)
      ]
      // Add widths for month columns
      for (let i = 0; i < 12; i++) {
        colWidths.push({ width: 12 }) // Month Total Ha
      }
      
      await createExcelTemplate(
        templateData,
        [],
        colWidths,
        'Template Take Care',
        `template_takecare_rkt_${blockList.length}blocks.xlsx`
      )
      
    } catch (error) {
      console.warn('Excel export not available:', error)
      setError('Excel export tidak tersedia. Silakan gunakan CSV template.')
      // Fallback to CSV download
      downloadTemplate()
    }
  }, [blockList])

  // Download template CSV dengan data lengkap
  const downloadTemplate = useCallback(() => {
    const templateData = []
    
    // Header row - Single row with all columns
    const headers = ['Block Code', 'Luas Blok (Ha)']
    const monthNames = [
      'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
      'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
    ]
    
    // Add month names directly (no sub-headers needed)
    monthNames.forEach(month => {
      headers.push(`${month} (Total Ha)`)
    })
    templateData.push(headers)
    
    // Generate data untuk setiap blok
    blockList.forEach(block => {
      const row = [
        block.code || '',                    // Block Code
        block.blockArea || 0,          // Luas Blok (Ha)
      ]
      
      // Add 0 values for Total Ha for each month (12 months × 1 column = 12 columns)
      for (let month = 1; month <= 12; month++) {
        row.push(0) // Total Ha
      }
      
      templateData.push(row)
    })

    const csvContent = templateData.map(row => row.join(',')).join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `template_takecare_rkt_${blockList.length}blocks.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }, [blockList])

  // Process uploaded file (Excel or CSV)
  const processFile = useCallback(async (file: File) => {
    setUploading(true)
    setUploadProgress(0)
    setProgressMessage('Memulai proses...')
    setError(null)
    setSuccess(null)

    try {
      // Step 1: File Reading (20%)
      setUploadProgress(20)
      setProgressMessage('Membaca file...')
      await new Promise(resolve => setTimeout(resolve, 500)) // Small delay for UX
      
      let rows: string[][] = []
      
      // Handle Excel files
      if (file.name.toLowerCase().endsWith('.xlsx') || file.name.toLowerCase().endsWith('.xls')) {
        setProgressMessage('Memproses file Excel...')
        rows = await parseExcelFile(file)
      } 
      // Handle CSV/Text files
      else {
        setProgressMessage('Memproses file CSV...')
        const text = await file.text()
        rows = parseCSV(text)
      }

      // Step 2: Data Validation (40%)
      setUploadProgress(40)
      setProgressMessage('Memvalidasi data...')
      await new Promise(resolve => setTimeout(resolve, 300))
      
      if (rows.length < 2) {
        throw new Error('File harus memiliki minimal 2 baris (1 header + 1 data)')
      }

      // Skip 1 header row dan filter baris yang valid
      const dataRows = rows.slice(1).filter(row => row.length >= 2 && row[0])

      const takeCareData: TakeCareData[] = []
      const errors: string[] = []
      const totalRows = dataRows.length

      // Step 3: Processing Data (40% - 80%)
      setProgressMessage(`Memproses ${totalRows} blok...`)
      
      dataRows.forEach((row, index) => {
        // Update progress for each row
        const rowProgress = 40 + ((index + 1) / totalRows) * 40
        setUploadProgress(Math.round(rowProgress))
        setProgressMessage(`Memproses blok ${index + 1} dari ${totalRows}...`)
        
        const blockCode = row[0]
        const blockArea = row[1]
        const rowNum = index + 2 // +2 karena skip 1 header dan index mulai dari 0

        // Validasi block code
        const block = blockList.find(b => b.code === blockCode)
        if (!block || !block.code) {
          errors.push(`Baris ${rowNum}: Block code "${blockCode}" tidak ditemukan`)
          return
        }

        // Process each month (columns 2-13: 12 months × 1 column each)
        for (let month = 1; month <= 12; month++) {
          const totalHaIndex = 2 + (month - 1)     // Total Ha column index
          
          const totalHa = parseFloat(row[totalHaIndex]) || 0
          
          // Validasi total ha
          if (totalHa < 0) {
            errors.push(`Baris ${rowNum}, ${getMonthName(month)}: Total Ha tidak boleh negatif`)
            continue
          }
          
          // Validasi total ha tidak boleh lebih dari luas blok
          const maxBlockArea = block.blockArea || 0
          if (totalHa > maxBlockArea) {
            errors.push(`Baris ${rowNum}, ${getMonthName(month)}: Total Ha (${totalHa}) tidak boleh lebih dari luas blok (${maxBlockArea})`)
            continue
          }
          
          // Hanya tambahkan data jika total ha > 0
          if (totalHa > 0) {
            takeCareData.push({
              blockCode: blockCode,
              month: month,
              totalHa: totalHa
            })
          }
        }
      })

      // Helper function untuk nama bulan
      function getMonthName(month: number): string {
        const monthNames = [
          'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
          'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
        ]
        return monthNames[month - 1] || `Bulan ${month}`
      }

      // Step 4: Final Validation (90%)
      setUploadProgress(90)
      setProgressMessage('Memvalidasi hasil...')
      await new Promise(resolve => setTimeout(resolve, 200))
      
      if (errors.length > 0) {
        throw new Error(`Ditemukan ${errors.length} error:\n${errors.slice(0, 5).join('\n')}${errors.length > 5 ? '\n...' : ''}`)
      }

      if (takeCareData.length === 0) {
        throw new Error('Tidak ada data valid yang ditemukan')
      }

      // Step 5: Import to Form (100%)
      setUploadProgress(95)
      setProgressMessage('Mengisi form...')
      await new Promise(resolve => setTimeout(resolve, 300))
      
      onDataImported(takeCareData)
      
      setUploadProgress(100)
      setProgressMessage('Selesai!')
      setSuccess(`Berhasil import ${takeCareData.length} data take care dari ${totalRows} blok`)

    } catch (err: any) {
      setError(err.message || 'Gagal memproses file')
      setUploadProgress(0)
      setProgressMessage('')
    } finally {
      setTimeout(() => {
        setUploading(false)
        setUploadProgress(0)
        setProgressMessage('')
      }, 1000) // Keep success message visible for 1 second
    }
  }, [blockList, onDataImported])

  // Handle file upload
  const handleFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Validate file type
    const validTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
      'application/vnd.ms-excel', // .xls
      'text/csv', 
      'application/csv',
      'text/plain'
    ]
    const isValidExtension = file.name.toLowerCase().endsWith('.xlsx') ||
                           file.name.toLowerCase().endsWith('.xls') ||
                           file.name.toLowerCase().endsWith('.csv') || 
                           file.name.toLowerCase().endsWith('.txt') ||
                           file.name.toLowerCase().endsWith('.tsv')

    if (!validTypes.includes(file.type) && !isValidExtension) {
      setError('Format file tidak didukung. Gunakan Excel (.xlsx, .xls) atau CSV (.csv, .txt)')
      return
    }

    processFile(file)
    
    // Reset input
    event.target.value = ''
  }, [processFile])

  return (
    <Box sx={{ 
      mb: 2,
      p: { xs: 1.5, sm: 2 }, 
      border: '1px dashed #ccc', 
      borderRadius: 2, 
      bgcolor: '#fafafa',
      width: '100%',
      maxWidth: '100%',
      overflow: 'hidden'
    }}>
      <Typography 
        variant="h6" 
        sx={{ 
          mb: 1.5, 
          display: 'flex', 
          alignItems: 'center', 
          gap: 1, 
          fontSize: { xs: '0.9rem', sm: '1rem' },
          flexWrap: 'wrap'
        }}
      >
        <UploadIcon fontSize="small" />
        Import Data RKT Rawat dari File
      </Typography>

      <Box sx={{ 
        display: 'flex', 
        gap: { xs: 1, sm: 2 }, 
        mb: 2, 
        flexWrap: 'wrap',
        alignItems: 'flex-start',
        justifyContent: { xs: 'center', sm: 'flex-start' },
        flexDirection: { xs: 'column', sm: 'row' }
      }}>
        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<ExcelIcon />}
            onClick={downloadExcelTemplate}
            sx={{
              fontSize: { xs: '0.75rem', sm: '0.875rem' },
              px: { xs: 1, sm: 1.5 }
            }}
          >
            Excel
          </Button>
          <Button
            variant="outlined"
            size="small"
            startIcon={<CsvIcon />}
            onClick={downloadTemplate}
            sx={{
              fontSize: { xs: '0.75rem', sm: '0.875rem' },
              px: { xs: 1, sm: 1.5 }
            }}
          >
            CSV
          </Button>
        </Box>

        <Button
          variant="contained"
          component="label"
          startIcon={<UploadIcon />}
          disabled={uploading}
          size="small"
          sx={{
            fontSize: { xs: '0.75rem', sm: '0.875rem' },
            px: { xs: 1.5, sm: 2 },
            minWidth: { xs: '120px', sm: 'auto' }
          }}
        >
          {uploading ? 'Processing...' : 'Upload File'}
          <input
            type="file"
            hidden
            accept=".xlsx,.xls,.csv,.txt,.tsv"
            onChange={handleFileUpload}
          />
        </Button>
        
      </Box>

      {uploading && (
        <Box sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <Box sx={{ width: '100%', mr: 1 }}>
              <LinearProgress 
                variant="determinate" 
                value={uploadProgress} 
                sx={{
                  height: 8,
                  borderRadius: 4,
                  '& .MuiLinearProgress-bar': {
                    borderRadius: 4,
                    background: 'linear-gradient(90deg, #4caf50 0%, #8bc34a 100%)'
                  }
                }}
              />
            </Box>
            <Box sx={{ minWidth: 35 }}>
              <Typography variant="body2" color="text.secondary">
                {`${uploadProgress}%`}
              </Typography>
            </Box>
          </Box>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
            {progressMessage}
          </Typography>
        </Box>
      )}

      {error && (
        <Alert 
          severity="error" 
          sx={{ mb: 2 }} 
          action={
            <IconButton size="small" onClick={() => setError(null)}>
              <CloseIcon fontSize="small" />
            </IconButton>
          }
        >
          <Typography variant="body2" component="pre" sx={{ whiteSpace: 'pre-wrap' }}>
            {error}
          </Typography>
        </Alert>
      )}

      {success && (
        <Alert 
          severity="success" 
          sx={{ mb: 2 }}
          action={
            <IconButton size="small" onClick={() => setSuccess(null)}>
              <CloseIcon fontSize="small" />
            </IconButton>
          }
        >
          {success}
        </Alert>
      )}

      <Box sx={{ 
        display: 'flex', 
        gap: { xs: 0.5, sm: 1 }, 
        flexWrap: 'wrap', 
        mb: 1,
        justifyContent: { xs: 'center', sm: 'flex-start' }
      }}>
        <Chip 
          label="Excel/CSV" 
          size="small" 
          variant="outlined" 
          sx={{ 
            fontSize: { xs: '0.65rem', sm: '0.7rem' }, 
            height: { xs: '20px', sm: '24px' },
            '& .MuiChip-label': { px: { xs: 0.5, sm: 1 } }
          }} 
        />
        <Chip 
          label={`${blockList.length} blocks`} 
          size="small" 
          variant="outlined" 
          sx={{ 
            fontSize: { xs: '0.65rem', sm: '0.7rem' }, 
            height: { xs: '20px', sm: '24px' },
            '& .MuiChip-label': { px: { xs: 0.5, sm: 1 } }
          }} 
        />
        <Chip 
          label="12 bulan × Total Ha" 
          size="small" 
          variant="outlined" 
          sx={{ 
            fontSize: { xs: '0.65rem', sm: '0.7rem' }, 
            height: { xs: '20px', sm: '24px' },
            '& .MuiChip-label': { px: { xs: 0.5, sm: 1 } }
          }} 
        />
      </Box>

      <Typography 
        variant="body2" 
        sx={{ 
          mt: 1, 
          color: 'text.secondary', 
          fontSize: { xs: '0.7rem', sm: '0.8rem' }, 
          lineHeight: 1.4,
          display: { xs: 'none', sm: 'block' }
        }}
      >
        💡 Template: <strong>Block Code | Luas Blok | Jan (Total Ha) | Feb (Total Ha) | ... | Des (Total Ha)</strong>
        <br />
        📊 <strong>Excel</strong>: Template dengan column widths optimal dan merged headers
        <br />
        📄 <strong>CSV</strong>: Template universal untuk semua spreadsheet
        <br />
        📎 <strong>Upload</strong>: Support Excel (.xlsx, .xls) dan CSV (.csv)
        <br />
        ⚠️ <strong>Validasi</strong>: Total Ha tidak boleh melebihi luas blok
      </Typography>
      
      {/* Mobile simplified info */}
      <Typography 
        variant="body2" 
        sx={{ 
          mt: 1, 
          color: 'text.secondary', 
          fontSize: '0.7rem', 
          lineHeight: 1.3,
          display: { xs: 'block', sm: 'none' },
          textAlign: 'center'
        }}
      >
        💡 Download template → Isi data → Upload file
      </Typography>
    </Box>
  )
}

export default FileUploadTakeCare