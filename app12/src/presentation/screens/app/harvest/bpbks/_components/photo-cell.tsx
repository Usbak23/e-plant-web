import React, { useEffect, useMemo, useState } from 'react'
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

  // A new photo gets a new file name, so the stored path is the cache key.
  // Never derive it from the clock: every re-render would download every photo again.
  const photoUrl = useMemo(() => {
    const version = encodeURIComponent((photoPath || '').split('/').pop() || '')
    return `${Config.ROOT_DOMAIN}/api/eplant-server/web/v0/bpbks/tphs/${rowId}/photo/${photoType}?v=${version}`
  }, [rowId, photoType, photoPath])

  useEffect(() => {
    setPhotoError(false)
    setIsLoading(true)
  }, [photoUrl])

  if (!photoPath || photoError) {
    return <span>-</span>
  }

  return (
    <a href={photoUrl} target="_blank" rel="noopener noreferrer" title={`Foto ${label}`}>
      <img
        src={photoUrl}
        alt={`Foto ${label}`}
        loading="lazy"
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
