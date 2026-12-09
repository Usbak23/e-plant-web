import { ComponentProps } from '@app/model/ComponentProps'
import MainDialog, { MainDialogProps } from '@components/main-dialog'
import { Grid, Alert, Typography } from '@mui/material'
import { Form, Formik, FormikHelpers } from 'formik'
import React, { useContext, useEffect, useRef, useState } from 'react'
import * as Yup from 'yup'
import ConfirmationDialog from '@components/confirmation-dialog'
import { HTTPErrorType } from '@app/model/ResponseType'
import { AttendanceFormDataUpload } from '@app/model/Attendance'
import Uploads from '@app/presentation/components/upload'
import AttendanceTableContext, { AttendanceTableContextType } from '../../context'
import CircularProgress from '@mui/material/CircularProgress'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'
import LoadingButton from '@mui/lab/LoadingButton';

export interface CreateOrEditOrganizationDialogProps extends ComponentProps {
  openCloseState: Pick<MainDialogProps, 'openCloseState'>['openCloseState']
  callback?: () => void
}

const UploadDialog: React.FC<CreateOrEditOrganizationDialogProps> = ({ db, dispatch, ...props }) => {
  const statusNetwork = networkStatus()
  const buttonRef = useRef<HTMLButtonElement>(null)
  const context = useContext<AttendanceTableContextType>(AttendanceTableContext)
  const [file, setFile] = React.useState<File | null>(null)
  const [err, setErr] = React.useState({
    format: false,
    size: false
  })
  const [progress, setProgress] = useState<any>()
  const q = props.router?.query as { id: string, dateAttendance?: string }
  const openCloseState = props.openCloseState
  const [open, setOpenDialog] = openCloseState
  const title = 'Unggah File Absensi'
  const submitButtonLabel = title
  const [success, setSuccess] = React.useState(false)
  const [error, setError] = React.useState(false)
  const createError: HTTPErrorType = db.ePlantation.attendance.createStatus.error
  const editError: HTTPErrorType = db.ePlantation.attendance.updateStatus.error
  const uploadError: HTTPErrorType = db.ePlantation.attendance.uploadStatus.error
  const initialValue: AttendanceFormDataUpload = {
    organization: q?.id || '',
    divisionId: context?.state?.params?.division,
    date: q?.dateAttendance || '',
    file: null
  }
  const validationSchema = Yup.object({
    name: Yup.string().required('Nama organisasi tidak boleh kosong'),
  })
  const handleCloseDialog = () => {
    setFile(null)
    setOpenDialog(false)
    setProgress(null)
    dispatch.ePlantation.attendance.clearStateCreateAttendance()
    dispatch.ePlantation.attendance.clearStateUpdateAttendance()
    dispatch.ePlantation.attendance.clearDownloadAttandanceXls()
  }

  const handleUploadAttendance = async (values: AttendanceFormDataUpload, actions: FormikHelpers<AttendanceFormDataUpload>) => {
    try {
      const formData = {
        divisionId: values?.divisionId,
        date: values?.date,
        file: values?.file,
        callback: setProgress
      }
      const r = await dispatch.ePlantation.attendance.uploadAttendance(formData).unwrap()

      const callback = await dispatch?.ePlantation?.attendance?.getAttendanceList({ divisionId: context?.state?.params?.division, date: q?.dateAttendance })
      handleCloseDialog()
      actions.resetForm()

    } catch (e) {
      setError(true)
    }
  }

  const [state, setState] = useState({
    isLoading: false
  });

  const handleClickDownloadXls = async () => {
    try {
      setState({
        isLoading: true,
      })
      await dispatch.ePlantation.attendance?.downloadAttandanceXls({})?.then((e) => {
        setTimeout(() => {
          setState({
            isLoading: false
          })
        }, 500)
      })
    } catch (e) {
    }
  }

  const handleSubmit = handleUploadAttendance


  useEffect(() => {
  }, [progress])
  return (
    <>
      <Formik
        initialValues={initialValue}
        onSubmit={handleSubmit}
        enableReinitialize
      // validationSchema={validationSchema}
      >
        {({ values, errors, ...formikProps }) => {
          return (
            <MainDialog
              openCloseState={openCloseState}
              title={title}
              submitButtonProps={{
                disabled: formikProps.isSubmitting,
                startIcon: formikProps.isSubmitting ? <CircularProgress size={20} /> : <></>
              }}
              submitButtonLabel={submitButtonLabel}
              buttonRef={buttonRef}
              cancelButtonLabel={'Cancel'}
              cancelButtonProps={{
                variant: 'outlined',
                onClick: () => {
                  handleCloseDialog()
                  formikProps?.resetForm()
                }
              }}
            >
              <Form id={`create-attendance-form`} aria-label={'form'} noValidate>
                <Grid container spacing={3}>
                  <Grid item xs={12}>
                    <Typography variant={'subtitle1'} sx={{ fontWeight: 700 }}>
                      Unggah File
                    </Typography>
                    <Typography variant={'body1'} color={'textSecondary'}>
                      File yang ingin diupload harus sama dengan template yang sudah kami sediakan.
                      Jika belum punya template silahkan download terlebih dahulu atau jika sudah
                      punya bisa langsung upload filenya. Unggahan file maksimum adalah 5 MB dan hanya
                      format file .xls yang didukung.
                    </Typography>
                  </Grid>
                  <Grid item xs={12}>
                    {(err.format || err.size) &&
                      <Alert severity="error" style={{
                        position: 'absolute',
                        top: '22%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)'
                      }} onClose={() => { setErr({ format: false, size: false }) }}>{err.format ? `Format file salah!` : err.size ? `File tidak boleh lebih dari 5 Mb` : `Format file salah dan tidak boleh lebih dari 5 Mb`}</Alert>
                    }
                    <Uploads
                      title="Absensi"
                      onChange={(event, file) => {
                        if (file) {
                          const extension = file.name.split('.').pop();
                          if (extension === "xls" || extension === "xlsx") {
                            if (file.size <= 5000000) {
                              setFile(file)
                              formikProps.setValues({
                                ...values,
                                file: file,
                              })
                            } else {
                              setErr({ ...err, size: true })
                            }
                          } else {
                            setErr({ ...err, format: true })
                          }
                        }
                      }}
                      selectedFile={file}
                      initialized={Boolean(values.file)}
                      progress={(progress?.loaded / progress?.total) * 100}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <div style={{ textAlign: 'center' }}>
                      <Typography variant='body1' style={{ marginBottom: 15 }}>
                        Or
                      </Typography>
                    </div>
                    <LoadingButton
                      fullWidth
                      size="small"
                      className={'whitespace-nowrap px-10'}
                      onClick={() => handleClickDownloadXls()}
                      loading={state?.isLoading}
                      style={{ padding: '15px 0', color: 'white', borderRadius: 6 }}
                      loadingPosition="end"
                      variant="contained"
                    >
                      <span> Download Template Absensi.xls</span>
                    </LoadingButton>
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
          message={uploadError?.message || 'Terjadi Kesalahan'}
          variant={createError?.severity || editError?.severity || 'error'}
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
          title={createError?.message || editError?.message || 'Error'}
          message={uploadError?.message || 'Terjadi Kesalahan'}
          variant={createError?.severity || editError?.severity || 'error'}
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
            setSuccess(false)
            handleCloseDialog()
          }
        }}
      />
    </>
  )
}

export default UploadDialog