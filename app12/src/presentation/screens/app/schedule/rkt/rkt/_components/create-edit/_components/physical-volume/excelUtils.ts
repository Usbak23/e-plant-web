// Excel utility functions with better error handling
export const loadXLSX = async () => {
  try {
    // Try dynamic import first
    const XLSX = await import('xlsx')
    return XLSX
  } catch (error) {
    // Fallback: check if XLSX is available globally
    if (typeof window !== 'undefined' && (window as any).XLSX) {
      return (window as any).XLSX
    }
    
    // If still not available, throw error
    throw new Error('XLSX library not available. Please ensure xlsx is installed.')
  }
}

export const parseExcelFile = async (file: File): Promise<string[][]> => {
  try {
    const XLSX = await loadXLSX()
    const buffer = await file.arrayBuffer()
    const workbook = XLSX.read(buffer, { type: 'buffer' })
    const sheetName = workbook.SheetNames[0]
    const worksheet = workbook.Sheets[sheetName]
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][]
    return jsonData.map(row => row.map(cell => String(cell || '')))
  } catch (error) {
    console.error('Excel parsing error:', error)
    throw new Error('File Excel tidak dapat dibaca. Pastikan file tidak corrupt atau gunakan CSV.')
  }
}

export const createExcelTemplate = async (
  templateData: any[][],
  merges: any[],
  colWidths: any[],
  sheetName: string,
  fileName: string
) => {
  try {
    const XLSX = await loadXLSX()
    
    // Create workbook
    const ws = XLSX.utils.aoa_to_sheet(templateData)
    const wb = XLSX.utils.book_new()
    
    // Set column widths
    if (colWidths.length > 0) {
      ws['!cols'] = colWidths
    }
    
    // Create merged cells
    if (merges.length > 0) {
      ws['!merges'] = merges
    }
    
    XLSX.utils.book_append_sheet(wb, ws, sheetName)
    XLSX.writeFile(wb, fileName)
    
    return true
  } catch (error) {
    console.error('Excel template creation error:', error)
    throw new Error('Gagal membuat template Excel. Silakan gunakan CSV template.')
  }
}