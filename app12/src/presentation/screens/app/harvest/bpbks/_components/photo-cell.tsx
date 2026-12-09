import React, { useState } from 'react'
import * as Config from '@root/Config'

interface PhotoCellProps {
  rowId: string
  photoType: 'front' | 'back' | 'side' | 'krani'
  photoPath?: string | null
  label: string
}

const PhotoCell: React.FC<PhotoCellProps> = ({ rowId, photoType, photoPath, label }) => {
  const [photoError, setPhotoError] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  if (!photoPath || photoError) {
    return <span>-</span>
  }

  const photoUrl = `${Config.ROOT_DOMAIN}/api/eplant-server/web/v0/bpbks/tphs/${rowId}/photo/${photoType}?t=${Date.now()}`

  return (
    <a href={photoUrl} target="_blank" rel="noopener noreferrer" title={`Foto ${label}`}>
      <img
        src={photoUrl}
        alt={`Foto ${label}`}
        style={{
          width: 50,
          height: 50,
          objectFit: 'cover',
          cursor: 'pointer',
          opacity: isLoading ? 0.5 : 1,
          transition: 'opacity 0.3s'
        }}
        onLoad={() => setIsLoading(false)}
        onError={() => {
          setPhotoError(true)
          setIsLoading(false)
        }}
      />
    </a>
  )
}

export default PhotoCell
