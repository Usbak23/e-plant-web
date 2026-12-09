import { ComponentProps } from '@app/model/ComponentProps'
import MainDialog, { MainDialogProps } from '@components/main-dialog'
import { Grid, Alert } from '@mui/material'
import { Form, Formik, FormikHelpers } from 'formik'
import React, { useContext, useEffect, useRef, useState } from 'react'
import * as Yup from 'yup'
import ConfirmationDialog from '@components/confirmation-dialog'
import { HTTPErrorType } from '@app/model/ResponseType'
import { GardenPKSFormDataUpload } from '@app/model/GardenPKS'
import Uploads from '@app/presentation/components/upload'
import GardenPKSTableContext, { GardenPKSTableContextType } from '../../context'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'
export interface CreateOrEditOrganizationDialogProps extends ComponentProps {
  openCloseState: Pick<MainDialogProps, 'openCloseState'>['openCloseState']
  callback?: () => void
}


const UploadDialog: React.FC<CreateOrEditOrganizationDialogProps> = ({ db, dispatch, ...props }) => {
  const statusNetwork = networkStatus()

  const buttonRef = useRef<HTMLButtonElement>(null)
  const context = useContext<GardenPKSTableContextType>(GardenPKSTableContext)


  const [file, setFile] = React.useState<File | null>(null)
  const [err, setErr] = React.useState({
    format: false,
    size: false
  })
  const [progress, setProgress] = useState<any>()
  const q = props.router?.query as { id: string, dateGardenPKS?: string }
  const openCloseState = props.openCloseState
  const [open, setOpenDialog] = openCloseState
  const title = 'Unggah File Tonase PKS'
  const submitButtonLabel = "Submit"
  const [success, setSuccess] = React.useState(false)
  const [error, setError] = React.useState(false)
  const createError: HTTPErrorType = db.ePlantation.gardenPKS.createStatus.error
  const editError: HTTPErrorType = db.ePlantation.gardenPKS.updateStatus.error
  const initialValue: GardenPKSFormDataUpload = {
    organizationId: context?.state?.params?.organizationId || '',
    date: q?.dateGardenPKS || '',
    file: null
  }
  const validationSchema = Yup.object({
    name: Yup.string().required('Nama organisasi tidak boleh kosong'),
  })
  const handleCloseDialog = () => {
    setFile(null)
    setOpenDialog(false)
    setProgress(null)
    dispatch.ePlantation.gardenPKS.clearStateCreateGardenPKS()
    dispatch.ePlantation.gardenPKS.clearStateUpdateGardenPKS()
  }

  const handleUploadGardenPKS = async (values: GardenPKSFormDataUpload, actions: FormikHelpers<GardenPKSFormDataUpload>) => {
    try {
      const formData = {
        divisionId: values?.divisionId,
        date: values?.date,
        file: values?.file,
        callback: setProgress
      }
      const r = await dispatch.ePlantation.gardenPKS.uploadGardenPKS(formData).unwrap()

      const callback = await dispatch?.ePlantation?.gardenPKS?.getGardenPKSList({ organizationId: context?.state?.params?.organizationId, date: q?.dateGardenPKS })
      handleCloseDialog()
      actions.resetForm()

    } catch (e) {
      setError(true)
    }
  }

  const handleSubmit = handleUploadGardenPKS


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
              submitButtonLabel={submitButtonLabel}
              buttonRef={buttonRef}
            >
              <Form id={`create-GardenPKS-form`} aria-label={'form'} noValidate>
                <Grid container spacing={3}>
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
                      title="Tonase PKS"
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
          variant={createError?.severity || editError?.severity || 'error'}
          onClickOuterDialog={() => setError(false)}
        />
        :
        <ConfirmationDialog
          open={error}
          title={createError?.message || editError?.message || 'Error'}
          variant={createError?.severity || editError?.severity || 'error'}
          onClickOuterDialog={() => setError(false)}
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
            // if (props.callback) {
            //   props.callback()
            //   return
            // }
            setSuccess(false)
            handleCloseDialog()
          }
        }}
      />
    </>
  )
}

export default UploadDialog