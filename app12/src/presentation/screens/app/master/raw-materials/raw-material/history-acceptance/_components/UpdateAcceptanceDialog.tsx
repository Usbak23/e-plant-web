import React, {useRef, useState} from 'react'
import {ComponentProps} from '@app/model/ComponentProps'
import {RawMaterialType, RMHistoryAcceptanceFormData, RMHistoryAcceptanceType} from '@app/model/RawMaterial'
import MainDialog, {MainDialogProps} from '@components/main-dialog'
import * as Yup from 'yup'
import {HTTPErrorType} from '@app/model/ResponseType'
import {Form, Formik, FormikHelpers} from 'formik'
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField'
import LocalizationProvider from '@mui/lab/LocalizationProvider'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import {MobileDatePicker} from '@mui/lab'
import ConfirmationDialog from '@components/confirmation-dialog'
import InputAdornment from '@mui/material/InputAdornment'
import TodayIcon from '@mui/icons-material/Today';
import CircularProgress from '@mui/material/CircularProgress'
import {Theme} from '@mui/material/styles'
import {makeStyles} from '@mui/styles'
import {NetworkStatus as networkStatus} from '@app/presentation/utils/helper'
import isNaN from 'lodash/isNaN'


const useStyles = makeStyles((theme: Theme) => ({
  customDisable: {
    "& .MuiInputBase-input.Mui-disabled": {
      "-webkit-text-fill-color": "rgba(0, 0, 0, 0.38)",
      color: '#515151',
      background: "#E5E5E5",
      borderRadius: 'inherit',
      variant: 'outlined'
    },
    "&  .MuiFormLabel-root.Mui-disabled": {
      color: "#24272B"
    },
    "& .MuiOutlinedInput-notchedOutline": {
      border: 'none'
    }
  }
}));

export interface UpdateAcceptanceDialogProps extends ComponentProps {
  variant: 'edit-acceptance' | 'add-acceptance'
  isDetail?: boolean
  initEditValue?: RMHistoryAcceptanceType
  rawMaterial: RawMaterialType
  openCloseState: MainDialogProps['openCloseState']
  callback?: () => void
}

const titleMapping = (variant: UpdateAcceptanceDialogProps['variant']) => {
  switch (variant) {
    case 'edit-acceptance': return "Ubah Riwayat Penerimaan";
    case 'add-acceptance': return "Tambah Riwayat Penerimaan";
  }
}

const UpdateAcceptanceDialog: React.FC<UpdateAcceptanceDialogProps> = props => {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const classes = useStyles()
  const status = networkStatus()
  const [disableBtn, setDisableBtn] = useState(false)
  const [error, setError] = React.useState(false)
  const title = titleMapping(props.variant)
  const openCloseState = props.openCloseState
  const [open, setOpenDialog] = openCloseState
  const [success, setSuccess] = React.useState(false)
  const initEditValue = props.initEditValue
  const initialValue: RMHistoryAcceptanceFormData = {
    qtyAccepted: props.initEditValue?.qtyAccepted,
    dateAccepted: props.initEditValue?.dateAccepted ? props.initEditValue?.dateAccepted : props.initEditValue?.date || new Date(),
  }

  const validationSchema = Yup.object({
    qtyAccepted: Yup.number().transform((value) => (isNaN(value) ? undefined : value)).nullable()
      .required('Jumlah Diterima tidak boleh kosong')
      .moreThan(0, 'Jumlah Diterima harus lebih dari nol')
      .test('qty', 'Jumlah Diterima tidak boleh lebih dari Jumlah Pembelian',
        (value, ctx) => ctx?.parent?.qtyAccepted <= props?.initEditValue?.qty!),
    dateAccepted: Yup.date()
      .required('Tanggal penerimaan tidak boleh kosong')
  })
  const updateError: HTTPErrorType = props.db.ePlantation.rawMaterial.historyAcceptance?.updateStatus?.error
  const createError: HTTPErrorType = props.db.ePlantation.rawMaterial.historyAcceptance?.createStatus?.error
  const handleCloseDialog = () => {
    setOpenDialog(false)
    props.dispatch.ePlantation.rawMaterial.historyAcceptance.clearStateUpdateRMHistoryAcceptance()
    props.dispatch.ePlantation.rawMaterial.historyAcceptance.clearStateCreateRMHistoryAcceptance()
  }
  const handleSubmit = async (values: RMHistoryAcceptanceFormData, actions: FormikHelpers<RMHistoryAcceptanceFormData>) => {
    if (props.variant === 'edit-acceptance') {
      try {
        await props.dispatch.ePlantation.rawMaterial.historyAcceptance.updateRMHistoryAcceptance({
          ...values,
          id: initEditValue?.id!,
        }).unwrap()
        setDisableBtn(true)
        setSuccess(true)
        actions.resetForm()
      } catch (e) {
        setError(true)
        setDisableBtn(false)
      }
    }
    if (props.variant === 'add-acceptance') {
      try {
        await props.dispatch.ePlantation.rawMaterial.historyAcceptance.createRMHistoryAcceptance({
          ...values,
          rawMaterialHistoryId: initEditValue?.id!,
        }).unwrap()
        setDisableBtn(true)
        setSuccess(true)
        actions.resetForm()
      } catch (e) {
        setError(true)
        setDisableBtn(false)
      }
    }
  }
  return (
    <>
      <Formik
        initialValues={initialValue}
        onSubmit={handleSubmit}
        enableReinitialize
        validationSchema={validationSchema}
      >
        {({values, errors, ...formikProps}) => {
          return (
            <MainDialog
              openCloseState={openCloseState}
              title={title}
              submitButtonLabel={title}
              buttonRef={buttonRef}
              closeButtonProps={{
                onClick: () => {
                  handleCloseDialog()
                  formikProps.resetForm()
                }
              }}
              submitButtonProps={{
                disabled: formikProps.isSubmitting,
                startIcon: formikProps.isSubmitting ? <CircularProgress size={20} /> : <></>
              }}
            >
              <Form aria-label={'form'} noValidate>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <TextField
                      id={'name'}
                      fullWidth={true}
                      disabled
                      className={classes.customDisable}
                      name={'name'}
                      label={'Nama Material'}
                      InputLabelProps={{shrink: true}}
                      type={"text"}
                      value={props.rawMaterial.name}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      id={'code'}
                      fullWidth={true}
                      disabled
                      className={classes.customDisable}
                      name={'code'}
                      label={'Kode'}
                      InputLabelProps={{shrink: true}}
                      type={"text"}
                      value={props.rawMaterial.code}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      id={'organization'}
                      fullWidth={true}
                      disabled
                      className={classes.customDisable}
                      name={'organization'}
                      label={'Nama Organisasi'}
                      InputLabelProps={{shrink: true}}
                      type={"text"}
                      value={props.rawMaterial.organization?.name}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      id={'location'}
                      fullWidth={true}
                      disabled
                      className={classes.customDisable}
                      name={'location'}
                      label={'Lokasi'}
                      InputLabelProps={{shrink: true}}
                      type={"text"}
                      value={props.rawMaterial.location}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      id={'purchaseOrder'}
                      label={'No. Purchase Order'}
                      name={'purchaseOrder'}
                      type={"text"}
                      placeholder={"Contoh : PE-01"}
                      value={props.initEditValue?.purchaseOrder}
                      disabled
                      InputLabelProps={{shrink: true}}
                      className={classes.customDisable}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      id={'qty'}
                      label={'Jumlah Pembelian'}
                      type={"text"}
                      name={'qty'}
                      placeholder={"Contoh : 100"}
                      value={props.initEditValue?.qty}
                      disabled
                      InputLabelProps={{shrink: true}}
                      className={classes.customDisable}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      id={'unit'}
                      fullWidth={true}
                      disabled
                      className={classes.customDisable}
                      name={'unit'}
                      label={'Satuan'}
                      InputLabelProps={{shrink: true}}
                      type={"text"}
                      value={props.rawMaterial.uom?.name}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      id={'qtyAccepted'}
                      fullWidth={true}
                      name={'qtyAccepted'}
                      label={'Jumlah Diterima'}
                      InputLabelProps={{shrink: true}}
                      type={"number"}
                      placeholder={"Contoh: 100"}
                      value={values.qtyAccepted}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.qtyAccepted && Boolean(errors.qtyAccepted)}
                      helperText={formikProps.touched.qtyAccepted && errors.qtyAccepted}
                      required
                      // @ts-ignore
                      onWheel={event => event.target.blur()}
                    />
                  </Grid>
                  <Grid item xs={12} md={12}>
                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                      <MobileDatePicker
                        label="Tanggal Penerimaan"
                        inputFormat="dd/MM/yyyy"
                        value={values.dateAccepted}
                        minDate={function () {
                          const dd = initEditValue?.date;
                          if (dd) {
                            const dateArray = (new Date(dd)).toLocaleDateString('ID-id').split('/');
                            const date = {
                              year: dateArray[2],
                              month: dateArray[1],
                              day: dateArray[0]
                            }
                            const finalDate = new Date(`${date.month}/${date.day}/${date.year}`)
                            return finalDate
                          }
                        }()}
                        maxDate={new Date()}
                        onChange={(date: Date | null) => {
                          formikProps.setFieldValue('dateAccepted', date ? date : undefined)
                        }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            InputProps={{
                              ...params.InputProps,
                              endAdornment: (
                                <InputAdornment position={'end'}>
                                  <TodayIcon />
                                </InputAdornment>
                              )
                            }}
                            InputLabelProps={{shrink: true}}
                            required

                          />
                        )}
                      />
                    </LocalizationProvider>
                  </Grid>
                </Grid>
                <button type={'submit'} ref={buttonRef} className={'hidden'}>Submit</button>
              </Form>
            </MainDialog>
          )
        }}
      </Formik>
      {
        status === "Offline" ?
          <ConfirmationDialog
            open={error}
            title={'Periksa internet atau server anda'}
            variant={updateError?.severity || 'error'}
            onClickOuterDialog={() => setError(true)}
            primaryButtonProps={{
              label: 'Ok',
              onClick: () => {
                setError(false)
                if ((updateError?.code === 403) || (updateError?.message === "you're not allowed to access")) {
                  props?.router?.replace("/404")
                }
              }
            }}
          />
          :
          <ConfirmationDialog
            open={error}
            title={(props.variant === 'add-acceptance' ? createError?.message : updateError?.message) || 'Error'}
            variant={(props.variant === 'add-acceptance' ? createError?.severity : updateError?.severity) || 'error'}
            onClickOuterDialog={() => setError(false)}
            primaryButtonProps={{
              label: 'Ok',
              onClick: () => {
                setError(false)
                const errorObj = props.variant === 'add-acceptance' ? createError : updateError
                if ((errorObj?.code === 403) || (errorObj?.message === "you're not allowed to access")) {
                  props?.router?.replace("/404")
                }
              }
            }}
          />
      }

      <ConfirmationDialog
        open={success}
        title={title + ' berhasil!'}
        variant={'success'}
        onClickOuterDialog={() => setSuccess(true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick(): void | Promise<void> {
            handleCloseDialog()
            setSuccess(false)
            if (props.callback) {
              props.callback()
            }
          }
        }}
      />
    </>
  )
}

export default UpdateAcceptanceDialog