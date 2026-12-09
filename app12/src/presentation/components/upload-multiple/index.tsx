import React, { useRef } from 'react'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import styles from './index.module.css'
import LinearProgress from '@mui/material/LinearProgress'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline'
import { FileIcon, FolderIcon } from '../icons'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'

interface Uploader {
  title: string
  onChange?: (event: React.ChangeEvent<HTMLInputElement>, file: File | null) => void
  selectedFile?: File[] | null
  initEditValue?: any
  initialized?: boolean
  progress?: number
  setFileArray?: (event: any, file: any) => void
  size?: number
}

const UploadMultiples = (props: Uploader) => {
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
          accept={'.xls,.xlsx,.csv,.pdf,.doc,.docx,.jpg,.jpeg,.png,.ppt,.pptx'}
          onChange={(eventTop) => {
            const files = eventTop.target?.files || []
            const file = files[0]
            if (props.onChange && file) {
              props.onChange(eventTop, file)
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
            <b>Unggah File {props.title}</b>
          </Typography>
          <Typography color={'#F0B10D'}>
            Ukuran file tidak boleh lebih dari {props?.size || 5} MB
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
      {(props.selectedFile || props.initialized) && props?.selectedFile?.map((r, i) => {
        return (
          <div style={{ marginTop: 15, display: 'flex', width: '100%' }}>
            <FileIcon />
            <div style={{ width: '100%', marginLeft: 5 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant={'subtitle2'}>
                  <b>{r?.name || 'Initialized'}</b>
                </Typography>
                <Typography variant={'caption'}>{props?.progress || 0}%</Typography>
              </div>
              <LinearProgress
                value={props?.progress || 0}
                color={'secondary'}
                variant={'determinate'}
              />
            </div>
            <div style={{ marginLeft: 5 }}>
              {props?.progress === 100 ?
                <CheckCircleOutlineIcon style={{ fill: 'green' }} />
                :
                <DeleteOutlineOutlinedIcon style={{ fill: '#757575' }}
                  onClick={(e: any) => {
                    const fileList = props?.selectedFile || []
                    // @ts-ignore
                    props?.setFileArray(e, fileList?.filter((row, index) => i !== index))
                  }}
                />
              }
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default UploadMultiples
