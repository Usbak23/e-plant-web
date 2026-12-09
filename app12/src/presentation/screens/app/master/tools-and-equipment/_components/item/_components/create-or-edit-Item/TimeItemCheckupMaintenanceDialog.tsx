import { ComponentProps } from "@app/model/ComponentProps"
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from "@mui/material/DialogActions"
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Grid from '@mui/material/Grid'
import Alert from '@mui/material/Alert'
import LocalizationProvider from '@mui/lab/LocalizationProvider'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import TodayIcon from '@mui/icons-material/Today'
import { TimeItemCheckupFormData } from "@app/model/CheckupItem"
import MobileTimePicker from '@mui/lab/MobileTimePicker'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import Typography from "@mui/material/Typography"
import { MainDialogProps } from '@components/main-dialog'
import React, { useEffect, useRef, useState } from 'react'
import { IconButton } from "@mui/material"
import CloseIcon from '@mui/icons-material/Close';
export interface TimeItemCheckupMaintenanceDialogProps extends ComponentProps {
  openDialog?: boolean
  handleClose?: any
  callback?: () => void
  onChange?: (value: any) => void
  titleDialog?: string
  submitLabel?: string
  openCloseState: Pick<MainDialogProps, 'openCloseState'>['openCloseState']
  inOutProps?: any
  isEdit?: boolean
}


const TimeItemCheckupMaintenanceDialog: React.FC<TimeItemCheckupMaintenanceDialogProps> = ({ openDialog, handleClose, titleDialog, submitLabel, openCloseState, inOutProps, ...props }) => {
  const openClose = openCloseState
  const [open, setOpenDialog] = openClose

  const [stateTimeRange, setStateTimeRange] = inOutProps
  const [stateTimeDateIn, setStateTimeDateIn] = useState<Date | null | undefined>(null)
  const [stateTimeDateOut, setStateTimeDateOut] = useState<Date | null | undefined>(null)
  const [err, setErr] = useState(false)

  const title = 'Waktu Kegiatan'

  useEffect(() => {
    if (stateTimeRange) {
      const time = stateTimeRange?.split("-");
      const inValue = {
        hour: time[0]?.split(":")[0],
        minute: time[0]?.split(":")[1]
      }
      const outValue = {
        hour: time[1]?.split(":")[0],
        minute: time[1]?.split(":")[1]
      }
      // @ts-ignore
      setStateTimeDateIn(new Date().setHours(parseInt((inValue.hour)), parseInt(inValue.minute)))
      // @ts-ignore
      setStateTimeDateOut(new Date().setHours(parseInt(outValue.hour), parseInt(outValue.minute)))
    }
  }, [props?.isEdit])

  useEffect(() => {
    setErr(false)
  }, [stateTimeDateIn, stateTimeDateOut])

  return (
    <React.Fragment>
      <Dialog
        fullWidth={true}
        maxWidth={'sm'}
        scroll={'paper'}
        open={openDialog!}
        onClose={handleClose! || stateTimeDateIn || stateTimeDateOut}
      >
        <DialogTitle className={'py3 md:py-7 px4 md:px-9'}>
          <Typography variant={'h2'} component={'span'}>{title}</Typography>
          <IconButton
            aria-label="close"
            onClick={handleClose}
            sx={{
              position: 'absolute',
              right: 8,
              top: 8,
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers style={{ background: "#F6F6F6" }}>
          <Paper className={'mx-0 my-3 p-3'} elevation={0} sx={{ backgroundColor: '#F6F6F6', margin: 0, borderRadius: 2 }} >
            {(err) &&
              <Alert severity="error" style={{
                position: 'absolute',
                top: '33%',
                left: '50%',
                transform: 'translate(-50%, -50%)'
              }}
                onClose={() => { setErr(false) }}
              >
                Silahkan di isi dengan benar!
              </Alert>
            }
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                  <MobileTimePicker
                    ampm={false}
                    label="Awal"
                    //@ts-ignore
                    maxTime={stateTimeDateOut ? stateTimeDateOut : new Date()}
                    views={['hours', 'minutes']}
                    value={stateTimeDateIn}
                    onChange={(date: Date | null) => {
                      // setStateTimeDateIn(date)
                    }}
                    onAccept={(date: Date | null) => {
                      setStateTimeDateIn(date)
                      setStateTimeDateOut(date)
                    }}
                    renderInput={(params) => (
                      <TextField
                        name="in"
                        {...params}
                        placeholder={"Contoh: 07:00"}
                        InputProps={{
                          ...params.InputProps,
                          endAdornment: (
                            <InputAdornment position={'end'}>
                              <TodayIcon />
                            </InputAdornment>
                          )
                        }}
                        InputLabelProps={{ shrink: true }}
                      />
                    )}
                  />
                </LocalizationProvider>
              </Grid>
              <Grid item xs={12} md={6}>
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                  <MobileTimePicker
                    ampm={false}
                    label="Akhir"
                    //@ts-ignore
                    minTime={stateTimeDateIn ? stateTimeDateIn : new Date()}
                    views={['hours', 'minutes']}
                    value={stateTimeDateOut ? stateTimeDateOut : stateTimeDateIn}
                    onChange={(date: Date | null) => {
                      // setStateTimeDateOut(date)
                    }}
                    onAccept={(date: Date | null) => {
                      setStateTimeDateOut(date)
                    }}
                    //@ts-ignore
                    disabled={!Boolean(stateTimeDateIn)}
                    renderInput={(params) => (
                      <TextField
                        name="out"
                        {...params}
                        placeholder={"Contoh: 14:00"}
                        InputProps={{
                          ...params.InputProps,
                          endAdornment: (
                            <InputAdornment position={'end'}>
                              <TodayIcon />
                            </InputAdornment>
                          )
                        }}
                        InputLabelProps={{ shrink: true }}
                      />
                    )}
                  />
                </LocalizationProvider>
              </Grid>
            </Grid>
          </Paper>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setStateTimeDateIn(null)
              setStateTimeDateOut(null)
            }}
          >Reset</Button>
          <Button
            type={'submit'}
            className={'my-2 md:my-4 mr-3 md:mr-6 '}
            autoFocus
            disabled={stateTimeDateIn === null || stateTimeDateOut === null}
            onClick={
              async () => {
                try {
                  if (stateTimeDateIn !== null || stateTimeDateOut !== null) {
                    const dateOut = stateTimeDateOut?.toTimeString()?.substring(0, 5)
                    const dateIn = stateTimeDateIn?.toTimeString()?.substring(0, 5)
                    const inOut = dateIn?.concat('-', (dateOut === undefined ? '' : dateOut))
                    if (inOut !== '' || inOut !== undefined) {
                      if (stateTimeDateOut! >= stateTimeDateIn!) {
                        setStateTimeRange(inOut)
                        props?.onChange && props?.onChange(inOut)
                        handleClose()
                      } else {
                        setErr(true)
                      }
                    }
                  }

                } catch (e) {
                  handleClose()
                }
              }
            }
          >{submitLabel}</Button>
        </DialogActions>
      </Dialog>
    </React.Fragment>
  )
}

export default TimeItemCheckupMaintenanceDialog