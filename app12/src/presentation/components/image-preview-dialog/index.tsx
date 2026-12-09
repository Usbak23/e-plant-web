import React, { useState, useEffect, useRef } from 'react';
import MainDialog, { MainDialogProps } from '@app/presentation/components/main-dialog';
import { ComponentsProps } from '@mui/material';

const ImagePreviewDialog: React.FC<MainDialogProps> = props => {

  const open = props.openCloseState[0]
  const [customEvent, setCustomEvent] = useState<Event | null>(null)
  const [foto, setFoto] = useState(null)
  const targetFoto = useRef(null)
  return (
    <MainDialog
      {...props}
      maxWidth={'md'}
    >
      <div style={{ height: '60vh', width: '100%' }} ref={targetFoto} className="image-container" />
    </MainDialog>
  )


}  