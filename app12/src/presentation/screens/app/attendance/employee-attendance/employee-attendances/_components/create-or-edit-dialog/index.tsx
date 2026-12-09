import { ComponentProps } from '@app/model/ComponentProps'
import MainDialog, { MainDialogProps } from '@components/main-dialog'
import SelectBox from '@components/select-box'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import Autocomplete from '@mui/material/Autocomplete'
import Grid from '@mui/material/Grid'
import { Form, Formik, FormikHelpers } from 'formik'
import React, { useContext, useRef } from 'react'
import * as Yup from 'yup'
import ConfirmationDialog from '@components/confirmation-dialog'
import { HTTPErrorType } from '@app/model/ResponseType'
import { AttendanceFormData } from '@app/model/Attendance'
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import { useDivisionOptions } from '@domain/redux/e-plantation/division/hook'
import { getDateTimeArrayIndo } from '@app/presentation/utils/data'
import { useEmployeeOptionsAutobox } from '@domain/redux/e-plantation/employee/hook'
import AttendanceTableContext, { AttendanceTableContextType } from '../../context'
import CircularProgress from '@mui/material/CircularProgress'
import LocalizationProvider from '@mui/lab/LocalizationProvider'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import TodayIcon from '@mui/icons-material/Today'
import MobileTimePicker from '@mui/lab/MobileTimePicker'
import { Theme } from "@mui/material/styles";
import makeStyles from "@mui/styles/makeStyles";
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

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
    "& .MuiSvgIcon-root": {
      display: "none !important"
    },
    "& .MuiOutlinedInput-notchedOutline": {
      border: 'none'
    }
  },
}))

export interface CreateOrEditOrganizationDialogProps extends ComponentProps {
  openCloseState: Pick<MainDialogProps, 'openCloseState'>['openCloseState']
  callback?: () => void
}


const CreateOrEditAttendanceDialog: React.FC<CreateOrEditOrganizationDialogProps> = ({ db, dispatch, ...props }) => {
  const statusNetwork = networkStatus()

  const context = useContext<AttendanceTableContextType>(AttendanceTableContext)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const c = useStyles()
  const [selectedUserId, setSelectedUserId] = React.useState<any>()
  const q = props.router?.query as { id: string, dateAttendance: string }
  const dateText = q?.dateAttendance ? getDateTimeArrayIndo(q?.dateAttendance) : ""
  const openCloseState = props.openCloseState
  const [open, setOpenDialog] = openCloseState
  const title = 'Tambah Karyawan'
  const submitButtonLabel = title
  const [success, setSuccess] = React.useState(false)
  const [selectedOrganization, selectOrganization] = React.useState(q?.id || "")
  const organizationOptions = useOrganizationOptions({})
  const divisionOptions = useDivisionOptions({ organization: selectedOrganization })
  const [error, setError] = React.useState(false)
  const createError: HTTPErrorType = db.ePlantation.attendance.createStatus.error
  const employeeOption = useEmployeeOptionsAutobox({ division: context?.state?.params?.division || '' })

  const initialValue: AttendanceFormData = {
    divisionId: context?.state?.params?.division || '',
    date: q?.dateAttendance || '',
    dates: null,
    in: '',
    out: '',
    userId: '',
    inDate: null,
    outDate: null
  }
  const validationSchema = Yup.object({
    userId: Yup.string().required('Nama Karyawan tidak boleh kosong'),
    in: Yup.string().required('Scan Masuk tidak boleh kosong'),
    out: Yup.string().test('max', 'Scan Pulang tidak boleh Kurang dari Scan Masuk', (value, ctx) => value! > ctx.parent.in).required('Scan Pulang tidak boleh kosong')
  })
  const handleCloseDialog = () => {
    setOpenDialog(false)
    dispatch.ePlantation.organization.clearStateCreateOrganization()
    dispatch.ePlantation.organization.clearStateUpdateOrganization()
  }

  const handleCreateOrganization = async (values: AttendanceFormData, actions: FormikHelpers<AttendanceFormData>) => {
    try {
      const finalValues = {
        divisionId: values?.divisionId,
        date: values?.date,
        userId: values?.userId,
        in: values?.in,
        out: values?.out
      }
      await dispatch.ePlantation.attendance.createAttendance(finalValues).unwrap()
      setSuccess(true)
      actions.resetForm()
    } catch (e) {
      setError(true)
    }
  }

  const handleSubmit = handleCreateOrganization
  return (
    <>
      <Formik
        initialValues={initialValue}
        onSubmit={handleSubmit}
        enableReinitialize
        validationSchema={validationSchema}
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
              style={{ overflowY: 'hidden' }}
            >
              <Form id={`create-attendance-form`} aria-label={'form'} noValidate>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'namaOrganisasi'}
                      className={c.customDisable}
                      name={'organizationId'}
                      label={'Nama Organisasi'}
                      options={organizationOptions}
                      placeholder={'Pilih Organisasi'}
                      value={q?.id}
                      onSelect={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      required
                      disabled
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth={true}
                      name={'name'}
                      label={'Tanggal'}
                      InputLabelProps={{ shrink: true }}
                      type={"text"}
                      className={c.customDisable}
                      placeholder={"Tanggal"}
                      value={dateText[1] || ""}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.divisionId && Boolean(errors.divisionId)}
                      helperText={formikProps.touched.divisionId && errors.divisionId}
                      required
                      disabled
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'divisionId'}
                      name={'divisionId'}
                      label={'Divisi'}
                      className={c.customDisable}
                      options={divisionOptions}
                      placeholder={'Pilih Divisi'}
                      value={values.divisionId}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.divisionId && Boolean(errors.divisionId)}
                      helperText={formikProps.touched.divisionId && errors.divisionId}
                      required
                      disabled
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Autocomplete
                      disablePortal
                      id="combo-box-demo"
                      options={employeeOption}
                      onChange={(e, newVal) => {
                        formikProps.setFieldValue("userId", newVal?.id)
                        setSelectedUserId(newVal)
                      }}
                      renderInput={(params: any) =>
                        <TextField {...params} fullWidth={true} name={'name'}
                          label={'Nama Karyawan'}
                          InputProps={{
                            ...params.InputProps,
                            autoComplete: 'off',
                          }}
                          InputLabelProps={{ shrink: true }}
                          placeholder={"Contoh : 12345 - Dedi "}
                          onBlur={formikProps.handleBlur}
                          error={formikProps.touched.userId && Boolean(errors.userId)}
                          helperText={formikProps.touched.userId && errors.userId}
                          required
                        />}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                      <MobileTimePicker
                        ampm={false}
                        label="Scan Masuk"
                        views={['hours', 'minutes']}
                        inputFormat="hh:mm"
                        value={values.inDate}
                        onChange={(date: Date | null) => {
                          formikProps.setFieldValue('inDate', date ? date : undefined)
                          formikProps.setFieldValue('in', date ? date.toTimeString().substring(0, 5) : undefined)
                        }}
                        renderInput={(params) => (
                          <TextField
                            name="in"
                            {...params}
                            placeholder={"Contoh: 07:00"}
                            error={formikProps.touched.in && Boolean(errors.in)}
                            helperText={formikProps.touched.in && errors.in}
                            InputProps={{
                              ...params.InputProps,
                              endAdornment: (
                                <InputAdornment position={'end'}>
                                  <TodayIcon />
                                </InputAdornment>
                              )
                            }}
                            InputLabelProps={{ shrink: true }}
                            required
                          />
                        )}
                      />
                    </LocalizationProvider>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                      <MobileTimePicker
                        ampm={false}
                        label="Scan Pulang"
                        views={['hours', 'minutes']}
                        value={values.outDate}
                        onChange={(date: Date | null) => {
                          formikProps.setFieldValue('outDate', date ? date : undefined)
                          formikProps.setFieldValue('out', date ? date.toTimeString().substring(0, 5) : undefined)
                        }}
                        renderInput={(params) => (
                          <TextField
                            name="out"
                            {...params}
                            placeholder={"Contoh: 14:00"}
                            error={formikProps.touched.out && Boolean(errors.out)}
                            helperText={formikProps.touched.out && errors.out}
                            InputProps={{
                              ...params.InputProps,
                              endAdornment: (
                                <InputAdornment position={'end'}>
                                  <TodayIcon />
                                </InputAdornment>
                              )
                            }}
                            InputLabelProps={{ shrink: true }}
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
      {statusNetwork === 'Offline' ?
        <ConfirmationDialog
          open={error}
          title={'Periksa internet atau server anda'}
          variant={createError?.severity || 'error'}
          onClickOuterDialog={() => setError(false)}
          primaryButtonProps={{
            label: 'Ok',
            onClick: () => {
              setError(false)
              if ((createError?.code === 403) || (createError?.message === "you're not allowed to access")) {
                props?.router?.replace("/404")
              }
            }
          }}
        />
        :
        <ConfirmationDialog
          open={error}
          title={createError?.message || 'Error'}
          variant={createError?.severity || 'error'}
          onClickOuterDialog={() => setError(false)}
          primaryButtonProps={{
            label: 'Ok',
            onClick: () => {
              setError(false)
              if ((createError?.code === 403) || (createError?.message === "you're not allowed to access")) {
                props?.router?.replace("/404")
              }
            }
          }}
        />
      }
      <ConfirmationDialog
        disableOuterClick
        open={success}
        variant={'success'}
        title={title + ' berhasil!'}
        onClickOuterDialog={() => setSuccess(true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick(): void | Promise<void> {
            if (props.callback) {
              props.callback()
              setSuccess(false)
              handleCloseDialog()
              return
            }
            setSuccess(false)
            handleCloseDialog()
          }
        }}
      />
    </>
  )
}

export default CreateOrEditAttendanceDialog
