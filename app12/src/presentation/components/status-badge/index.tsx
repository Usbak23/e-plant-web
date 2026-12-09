import React from 'react'
import Chip from '@mui/material/Chip'
import { RktStatus } from '@app/model/Rkt'

interface StatusBadgeProps {
  status: RktStatus
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const getStatusConfig = (status: RktStatus) => {
    switch (status) {
      case 'draft':
        return {
          label: 'Draft',
          color: '#FFA726' as const,
          backgroundColor: 'rgba(255, 167, 38, 0.1)'
        }
      case 'approved':
      case 'publish':
        return {
          label: 'Disetujui',
          color: '#66BB6A' as const,
          backgroundColor: 'rgba(102, 187, 106, 0.1)'
        }
      case 'rejected':
        return {
          label: 'Ditolak',
          color: '#EF5350' as const,
          backgroundColor: 'rgba(239, 83, 80, 0.1)'
        }
      default:
        return {
          label: 'Draft',
          color: '#FFA726' as const,
          backgroundColor: 'rgba(255, 167, 38, 0.1)'
        }
    }
  }

  const config = getStatusConfig(status)

  return (
    <Chip
      label={config.label}
      size="small"
      sx={{
        color: config.color,
        backgroundColor: config.backgroundColor,
        fontWeight: 600,
        fontSize: '12px',
        height: '24px'
      }}
    />
  )
}

export default StatusBadge