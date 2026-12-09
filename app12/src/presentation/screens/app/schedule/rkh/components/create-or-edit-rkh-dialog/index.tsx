import { ComponentProps } from "@app/model/ComponentProps"
import { RkhFormData, RkhType } from "@app/model/Rkh"
import MainDialog, { MainDialogProps } from "@components/main-dialog";
import { TextField, Grid, CircularProgress } from "@mui/material";
import { Form, Formik, FormikHelpers } from 'formik'
import React, { useRef } from 'react'
import * as Yup from 'yup'
import ConfirmationDialog from '@components/confirmation-dialog'
import { HTTPErrorType } from '@app/model/ResponseType'
import { MobileDatePicker } from '@mui/lab'
import InputAdornment from "@mui/material/InputAdornment"
import LocalizationProvider from '@mui/lab/LocalizationProvider'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import TodayIcon from '@mui/icons-material/Today'
import SelectBox from "@app/presentation/components/select-box";
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import { useDivisionOptions } from '@domain/redux/e-plantation/division/hook'
import { months } from '@presentation/utils/data'
import { makeStyles } from '@mui/styles'
import { Theme } from '@mui/material/styles'
import toNumber from 'lodash/toNumber'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

const useStyles = makeStyles(() => ({
  customDisable: {
    "& .MuiOutlinedInput-root": {
      color: '#515151',
      background: "#E5E5E5",
    },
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
    "& .MuiSvgIcon-root": {
      display: "none !important"
    },
    "& .MuiOutlinedInput-notchedOutline": {
      border: 'none'
    }
  },
}))

export interface CreateOrEditRKHDialogProps extends ComponentProps {
  isEdit?: boolean
  isDetail?: boolean
  initEditValue?: RkhType['rkh']
  openCloseState: MainDialogProps['openCloseState']
  callback?: () => void
}

const CreateOrEditRKHDialog: React.FC<CreateOrEditRKHDialogProps> = ({ db, dispatch, isDetail, isEdit, initEditValue, ...props }) => {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const statusNetwork = networkStatus()
  const q = props?.router?.query as { divisionId: string, month: string, year: string }
  const monthIndex = months.indexOf(q?.month)
  const monthParam = monthIndex !== -1 ? (monthIndex + 1 < 10 ? `0${monthIndex + 1}` : monthIndex + 1) : '01'
  const classes = useStyles();

  const initialValue: RkhFormData = {
    tempId: initEditValue?.temp || '',
    divisionId: q?.divisionId || '',
    organization: initEditValue?.division?.organization?.id || '',
    dateRkh: initEditValue?.dateRkh || new Date(q?.year + '-' + monthParam),
  }
  const ValidationSchema = Yup.object({
    divisionId: Yup.string().required('Divisi tidak boleh kosong'),
    dateRkh: Yup.date().nullable().required('Tanggal RKH tidak boleh kosong'),
    organization: Yup.string().required('Organisasi tidak boleh kosong')
  })

  const openCloseState = props.openCloseState
  const [open, setOpenDialog] = openCloseState

  const title = isEdit ? 'Ubah RKH' : 'Tambah RKH'
  const submitButtonLabel = title

  const organizationOptions = useOrganizationOptions({})
  const divisionOptions = useDivisionOptions({ organization: initEditValue?.division?.organization?.id })

  const [error, setError] = React.useState(false)

  const createError: HTTPErrorType = db.ePlantation.rkh.createStatus.error
  const editError: HTTPErrorType = db.ePlantation.rkh.updateStatus.error

  const handleCloseDialog = () => {
    setOpenDialog(false)
    dispatch.ePlantation.rkh.clearStateCreateRKH()
    dispatch.ePlantation.rkh.clearStateUpdateRKH()
  }



  const getMaxDate = (date: any) => {
    const month = toNumber(monthParam);
    const year = toNumber(q?.year);
    const daysInMonth = new Date(year, month, 0).getDate();
    const finalDate = new Date(`${month}/${daysInMonth}/${year}`)
    return finalDate
  }

  function formatDate(date: any) {
    let month = '' + (date.getMonth() + 1)
    let day = '' + date.getDate()
    const year = date.getFullYear()
    if (month.length < 2)
      month = '0' + month;
    if (day.length < 2)
      day = '0' + day;
    return [year, month, day].join('-');
  }

  const handleCreateRkh = async (values: RkhFormData, actions: FormikHelpers<RkhFormData>) => {
    try {
      const payloadCreateRkh: any = {
        divisionId: values.divisionId,
        dateRkh: formatDate(values.dateRkh)
      }
      await dispatch.ePlantation.rkh.createRKH(payloadCreateRkh).unwrap()
      if (props.callback) props.callback()
      actions.resetForm()
      handleCloseDialog()
    } catch (e) {
      console.error('RKH Create Error:', e)
      setTimeout(() => setError(true), 0)
    }
  }

  const handleEditRkh = async (values: RkhFormData, actions: FormikHelpers<RkhFormData>) => {
    try {
      const dataEdit: any = {
        divisionId: values.divisionId,
        dateRkh: formatDate(values.dateRkh),
      }
      await dispatch.ePlantation.rkh.updateRKH({ ...dataEdit, id: initEditValue?.id! }).unwrap()
      if (props.callback) props.callback()
      handleCloseDialog()
      actions.resetForm()
    } catch (e) {
      console.error('RKH Edit Error:', e)
      setTimeout(() => setError(true), 0)
    }
  }

  const rkhStatus = db.ePlantation.rkh.createStatus
  const rkhStatusUpdate = db.ePlantation.rkh.updateStatus
  const rkhError = rkhStatus.error as HTTPErrorType
  const rkhErrorUpdate = rkhStatusUpdate.error as HTTPErrorType
  const errorRkh = rkhError
  const errorUpdateRkh = rkhErrorUpdate
  const handleSubmit = isEdit ? handleEditRkh : handleCreateRkh

  return (
    <>
      <Formik
        initialValues={initialValue}
        onSubmit={handleSubmit}
        validationSchema={ValidationSchema}
        enableReinitialize
      >
        {({ values, errors, ...formikProps }) => {
          return (
            <MainDialog
              openCloseState={openCloseState}
              title={title}
              submitButtonLabel={submitButtonLabel}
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
              <Form
                id={`${isEdit ? 'edit' : 'create'}-rkh-form`}
                aria-label={'form'}
                noValidate
              >
                <Grid container spacing={3}>
                  <Grid item xs={12} md={12}>
                    <SelectBox
                      id={'organization'}
                      name={'organization'}
                      label={'Organisasi'}
                      className={classes.customDisable}
                      options={organizationOptions}
                      value={values.organization}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.organization && Boolean(errors.organization)}
                      helperText={formikProps.touched.organization && errors.organization}
                      disabled
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={12}>
                    <SelectBox
                      id={'divisionId'}
                      name={'divisionId'}
                      label={'Divisi'}
                      className={classes.customDisable}
                      options={divisionOptions}
                      value={values.divisionId}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.divisionId && Boolean(errors.divisionId)}
                      helperText={formikProps.touched.divisionId && errors.divisionId}
                      disabled
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={12}>
                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                      <MobileDatePicker
                        label="Tanggal RKH"
                        inputFormat="dd/MM/yyyy"
                        value={values.dateRkh}
                        minDate={new Date(q?.year + '-' + monthParam)}
                        maxDate={getMaxDate(q?.year + '-' + monthParam)}
                        onChange={(date: Date | null) => {
                          formikProps.setFieldValue('dateRkh', date ? date : undefined)
                        }}
                        renderInput={(params) => (
                          <TextField
                            required
                            {...params}
                            InputProps={{
                              ...params.InputProps,
                              endAdornment: (
                                <InputAdornment position={'end'}>
                                  <TodayIcon />
                                </InputAdornment>
                              )
                            }}
                            InputLabelProps={{ shrink: true }}
                            helperText={formikProps.touched.dateRkh && errors.dateRkh || errorRkh?.errorDetail.message || errorUpdateRkh?.errorDetail.message}
                            onBlur={formikProps.handleChange}
                            error={formikProps.touched.dateRkh && Boolean(errors.dateRkh) || Boolean(errorRkh?.errorDetail?.message) || Boolean(errorUpdateRkh?.errorDetail?.message)}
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

        statusNetwork === "Offline" ?
          <ConfirmationDialog
            title={'Periksa internet atau server anda'}
            open={error}
            variant={'error'}
            onClickOuterDialog={() => setError(false)}
          />
          :
          <ConfirmationDialog
            open={error}
            title={'Mohon Ubah tanggal RKH terlebih dahulu'}
            message={'Silakan pilih tanggal RKH yang berbeda sebelum menyimpan perubahan'}
            variant={'warning'}
            onClickOuterDialog={() => setError(false)}
            primaryButtonProps={{
              label: 'Ok',
              onClick: () => setError(false)
            }}
          />
      }
    </>
  )

}

export default CreateOrEditRKHDialog