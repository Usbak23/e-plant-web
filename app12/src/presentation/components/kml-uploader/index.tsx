import React, { useRef } from 'react'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import styles from './index.module.css'
import LinearProgress from '@mui/material/LinearProgress'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline'
import { FileIcon, FolderIcon } from '../icons'
// @ts-ignore
import tj from '@mapbox/togeojson'
import { GeoJSON } from 'geojson'

interface IPKMlUploader {
  onChange?: (event: React.ChangeEvent<HTMLInputElement>, file: File, geoJSON?: GeoJSON) => void
  selectedFile?: File | null
  initialized?: boolean
}

const KmlUploader = (props: IPKMlUploader) => {
  const refFile = useRef(null)
  const handleUploadFile = (ref?: React.MutableRefObject<null>) => {
    if (ref) {
      // @ts-ignore
      ref.current.click()
    }
  }

  return (
    <div style={{ width: '100%' }}>
      <div className={styles.innerContainer}>
        <input
          id={'file'}
          type={'file'}
          ref={refFile}
          className={styles.input}
          accept=".kml"
          onChange={(eventTop) => {
            const files = eventTop.target?.files || []
            const file = files[0]
            const parser = new DOMParser()
            if (props.onChange && file) {
              props.onChange(eventTop, file)
              const reader = new FileReader()
              reader.readAsBinaryString(file)
              if (reader) {
                reader.onload = (event) => {
                  const xml = event?.target?.result as string
                  if (xml) {
                    const kml = parser?.parseFromString(xml, 'text/xml')
                    if (kml) {
                      const converted = tj.kml(kml)
                      props.onChange && props.onChange(eventTop, file, converted)
                    }
                  }
                }
              }
            }
            eventTop.target.value = ''
          }}
        />
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            flexDirection: 'column',
            margin: '20px 0 35px 0',
            color: 'rgba(240, 177, 13, 1)',
          }}
        >
          <Typography color={'#F0B10D'}>
            <b>Unggah File KML</b>
          </Typography>
          <Typography color={'#F0B10D'}>
            Ukuran file tidak boleh lebih dari 5 MB
          </Typography>
          <div style={{ padding: '10px 0' }}>
            <FolderIcon />
          </div>
          <Button
            size={'small'}
            color={'secondary'}
            style={{ width: 80 }}
            variant={'contained'}
            onClick={() => handleUploadFile(refFile)}
          >
            <Typography variant={'caption'} color={'white'}>Pilih File</Typography>
          </Button>
        </div>
      </div>
      {(props.selectedFile || props.initialized) && (
        <div style={{ marginTop: 15, display: 'flex', width: '100%' }}>
          <FileIcon />
          <div style={{ width: '100%', marginLeft: 5 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant={'subtitle2'}>
                <b>{props?.selectedFile?.name || 'Initialized'}</b>
              </Typography>
              <Typography variant={'caption'}>100%</Typography>
            </div>
            <LinearProgress
              value={100}
              color={'secondary'}
              variant={'determinate'}
            />
          </div>
          <div style={{ marginLeft: 5 }}>
            <CheckCircleOutlineIcon style={{ fill: 'green' }} />
          </div>
        </div>
      )}
    </div>
  )
}

export default KmlUploader
