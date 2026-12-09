import { ComponentProps } from '@app/model/ComponentProps'
import MainDialog, { MainDialogProps } from '@components/main-dialog'
import { Grid, Alert, Typography, CircularProgress } from '@mui/material'
import { Form, Formik, FormikHelpers } from 'formik'
import React, { useContext, useEffect, useRef, useState } from 'react'
import * as Yup from 'yup'
import ConfirmationDialog from '@components/confirmation-dialog'
import { HTTPErrorType } from '@app/model/ResponseType'
import { GardenTonnageFormDataUpload } from '@app/model/GardenTonnage'
import Uploads from '@app/presentation/components/upload'
import GardenTonnageTableContext, { GardenTonnageTableContextType } from '../../context'
import * as _ from 'lodash'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'
import LoadingButton from '@mui/lab/LoadingButton';

export interface CreateOrEditOrganizationDialogProps extends ComponentProps {
  openCloseState: Pick<MainDialogProps, 'openCloseState'>['openCloseState']
  callback?: () => void
}


const UploadDialog: React.FC<CreateOrEditOrganizationDialogProps> = ({ db, dispatch, ...props }) => {
  const statusNetwork = networkStatus()

  const buttonRef = useRef<HTMLButtonElement>(null)
  const context = useContext<GardenTonnageTableContextType>(GardenTonnageTableContext)


  const [file, setFile] = React.useState<File | null>(null)
  const [err, setErr] = React.useState({
    format: false,
    size: false
  })
  const [progress, setProgress] = useState<any>()
  const q = props.router?.query as { id: string, dateGardenTonnage?: string }
  const openCloseState = props.openCloseState
  const [open, setOpenDialog] = openCloseState
  const title = 'Unggah File Tonase Kebun'
  const submitButtonLabel = "Submit"
  const [success, setSuccess] = React.useState(false)
  const [error, setError] = React.useState(false)
  const uploadError: HTTPErrorType = db.ePlantation.gardenTonnage.uploadStatus.error
  const downloadError: HTTPErrorType = db.ePlantation?.gardenTonnage?.downloadXlsStatus?.error
  const initialValue: GardenTonnageFormDataUpload = {
    organizationId: context?.state?.params?.organizationId || '',
    date: context?.state?.params?.date || '',
    file: null
  }

  const [state, setState] = useState({
    isLoading: false
  });

  const validationSchema = Yup.object({
    name: Yup.string().required('Nama organisasi tidak boleh kosong'),
  })
  const handleCloseDialog = () => {
    setFile(null)
    setOpenDialog(false)
    setProgress(null)
    dispatch.ePlantation.gardenTonnage.clearStateCreateGardenTonnage()
    dispatch.ePlantation.gardenTonnage.clearStateUpdateGardenTonnage()
  }

  const handleUploadGardenTonnage = async (values: GardenTonnageFormDataUpload, actions: FormikHelpers<GardenTonnageFormDataUpload>) => {

    try {
      const formData = {
        organizationId: values?.organizationId,
        date: values.date,
        file: values?.file,
        callback: setProgress
      }
      const r = await dispatch.ePlantation.gardenTonnage.uploadGardenTonnage(formData).unwrap()

      if (props?.callback) {
        props?.callback()
        handleCloseDialog()
        actions.resetForm()
      }

    } catch (e) {
      setError(true)
    }
  }

  const handleClickDownloadXls = async () => {
    try {
      if (statusNetwork === 'Online') {
        setState({
          isLoading: true,
        })
        await dispatch?.ePlantation?.gardenTonnage?.downloadGardenTonnageXls({}).then((e) => {
          setTimeout(() => {
            setState({
              isLoading: false
            })
          }, 500)
        })
      } else {
        setError(true)
      }
    } catch (e) {
      setError(true)
    }
  }

  const handleSubmit = handleUploadGardenTonnage


  useEffect(() => {
  }, [progress])
  return (
    <>
      <Formik
        initialValues={initialValue}
        onSubmit={handleSubmit}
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
              <Form id={`create-GardenTonnage-form`} aria-label={'form'} noValidate>
                <Grid container spacing={3}>
                  <Grid item xs={12}>
                    <Typography variant={'subtitle1'} sx={{ fontWeight: 700 }}>
                      Unggah File
                    </Typography>
                    <Typography variant={'body1'} color={'textSecondary'}>
                      File yang ingin diupload harus sama
                      dengan template yang sudah kami sediakan.
                      Jika belum punya template silahkan download
                      terlebih dahulu atau jika sudah punya bisa langsung
                      upload filenya. Unggahan file maksimum adalah 5 MB dan
                      hanya format file .xls yang didukung.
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
                      title="Tonase Kebun"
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
                      <span> Download Template Tonase Kebun .xls
                      </span>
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
          variant={(uploadError?.severity || downloadError?.severity) || 'error'}
          onClickOuterDialog={() => setError(false)}
          primaryButtonProps={{
            label: 'Ok',
            onClick: () => {
              setError(false)
              if ((uploadError?.code === 403) || (uploadError?.message === "you're not allowed to access") || ((downloadError?.code === 403) || (downloadError?.message === "you're not allowed to access"))) {
                props?.router?.replace("/404")
              }
            }
          }}
        />
        :
        <ConfirmationDialog
          open={error}
          title={(uploadError?.message || downloadError?.message) || 'Error'}
          variant={(uploadError?.severity || downloadError?.severity) || 'error'}
          onClickOuterDialog={() => setError(false)}
          primaryButtonProps={{
            label: 'Ok',
            onClick: () => {
              setError(false)
              if ((uploadError?.code === 403) || (uploadError?.message === "you're not allowed to access") || ((downloadError?.code === 403) || (downloadError?.message === "you're not allowed to access"))) {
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