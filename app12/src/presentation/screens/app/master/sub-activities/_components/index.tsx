import { ComponentProps } from "@app/model/ComponentProps";
import MainDialog, { MainDialogProps } from "@components/main-dialog";
import TextField from "@mui/material/TextField";
import Grid from "@mui/material/Grid"
import { Form, Formik, FormikHelpers } from 'formik'
import React, { useRef, useState } from 'react'
import * as Yup from 'yup'
import ConfirmationDialog from '@components/confirmation-dialog'
import { HTTPErrorType } from "@app/model/ResponseType";
import { SubActivityType, SubActivityFormData } from "@app/model/SubActivity";
import { useRoleCategoryOptions } from "@domain/redux/e-plantation/master/hook";
import SelectBox from '@components/select-box'
import CircularProgress from '@mui/material/CircularProgress'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

export interface CreateOrEditSubActivityDialogProps extends ComponentProps {
  initEditValue?: SubActivityType
  isEdit?: boolean
  openCloseState: Pick<MainDialogProps, 'openCloseState'>['openCloseState']
  callback?: () => void
}

const CreateOrEditSubActivityDialog: React.FC<CreateOrEditSubActivityDialogProps> = ({ db, dispatch, initEditValue, isEdit, ...props }) => {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const status = networkStatus()
  const [disableBtn, setDisableBtn] = useState(false)
  const initialValue: SubActivityFormData = {
    name: initEditValue?.name || '',
    description: initEditValue?.description || '',
    category: initEditValue?.category,
    accountNumber: initEditValue?.accountNumber || '',
  }
  const validationSchema = Yup.object({
    name: Yup.string().required("Nama Sub Aktivitas tidak boleh kosong"),
    description: Yup.string().required("Deskripsi tidak boleh kosong"),
    category: Yup.string().required('Kategori tidak boleh kosong'),
    accountNumber: Yup.string().required("No. Akun Sub Aktivitas tidak boleh kosong"),
  })

  const openCloseState = props.openCloseState
  const [open, setOpenDialog] = openCloseState
  const [error, setError] = useState(false)
  const title = isEdit ? 'Ubah Sub Aktivitas' : 'Tambah Sub Aktivitas'
  const submitButtonLabel = title
  const [success, setSuccess] = React.useState(false)

  const createError: HTTPErrorType = db.ePlantation.subActivity.createStatus.error
  const editError: HTTPErrorType = db.ePlantation.subActivity.updateStatus.error
  const categoryOptions = useRoleCategoryOptions()

  const handleCloseDialog = () => {
    setOpenDialog(false)
    dispatch.ePlantation.subActivity.clearStateCreateSubActivity()
    dispatch.ePlantation.subActivity.clearStateUpdateSubActivity()
  }

  const handleCreateSubActivity = async (values: SubActivityFormData, actions: FormikHelpers<SubActivityFormData>) => {
    try {
      await dispatch.ePlantation.subActivity.createSubActivity(values).unwrap()
      // if (props.callback) props.callback()
      handleCloseDialog()
      setDisableBtn(true)
      setSuccess(true)
      actions.resetForm()
    } catch (e) {
      setError(true)
    }
    setDisableBtn(false)
  }

  const handleEditSubActivity = async (values: SubActivityFormData, actions: FormikHelpers<SubActivityFormData>) => {
    try {
      await dispatch.ePlantation.subActivity.updateSubActivity({ ...values, id: initEditValue?.id! }).unwrap()
      // if (props.callback) props.callback()
      handleCloseDialog()
      setDisableBtn(true)
      setSuccess(true)
      actions.resetForm()
    } catch (e) {
      setError(true)
      setDisableBtn(false)
    }
  }

  const handleSubmit = isEdit ? handleEditSubActivity : handleCreateSubActivity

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
            >
              <Form
                id={`${isEdit ? 'edit' : 'create'}-sub-activity-form`} aria-label={'form'} noValidate
              >
                <Grid container spacing={3}>
                  <Grid item xs={12} md={12}>
                    <TextField
                      fullWidth={true}
                      name={'name'}
                      label={'Nama Sub Aktivitas'}
                      InputLabelProps={{ shrink: true }}
                      type={'text'}
                      placeholder={'Contoh: Rawat Gawangan'}
                      value={values.name}
                      onChange={formikProps.handleChange}
                      error={formikProps.touched.name && Boolean(errors.name)}
                      helperText={formikProps.touched.name && errors.name}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={12}>
                    <TextField
                      fullWidth={true}
                      name={'description'}
                      label={'Deskripsi'}
                      InputLabelProps={{ shrink: true }}
                      type={'text'}
                      placeholder={'Contoh: Rawat Gawangan akan diadakan dua bulan sekali'}
                      value={values.description}
                      onChange={formikProps.handleChange}
                      error={formikProps.touched.description && Boolean(errors.description)}
                      helperText={formikProps.touched.description && errors.description}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      fullWidth
                      id={'categoryId'}
                      name={'category'}
                      label={'Kategori'}
                      placeholder={'Pilih Kategori'}
                      options={categoryOptions}
                      value={values.category}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.category && Boolean(errors.category)}
                      helperText={formikProps.touched.category && errors.category}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth={true}
                      name={'accountNumber'}
                      label={'No. Akun Sub Aktivitas'}
                      InputLabelProps={{ shrink: true }}
                      placeholder={'Contoh: SA-001'}
                      value={values.accountNumber}
                      onChange={formikProps.handleChange}
                      error={formikProps.touched.accountNumber && Boolean(errors.accountNumber)}
                      helperText={formikProps.touched.accountNumber && errors.accountNumber}
                      required
                    />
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
            variant={createError?.severity || editError?.severity || 'error'}
            onClickOuterDialog={() => setError(true)}
            primaryButtonProps={{
              label: 'Ok',
              onClick: () => {
                setError(false)
                if ((createError?.code === 403 || editError?.code === 403) || (createError?.message === "you're not allowed to access" || editError?.message === "you're not allowed to access")) {
                  props?.router?.replace("/404")
                }
              }
            }}
          />
          :
          <ConfirmationDialog
            open={error}
            title={createError?.errorDetail?.title || editError?.errorDetail?.title || ((createError?.message || editError?.message) === ('Nama sudah terpakai') ? (`Nama sudah terpakai`) : ((createError?.message || editError?.message) === ('No akun sudah terpakai') ? (`No akun sudah terpakai`) : 'Error'))}
            message={createError?.errorDetail?.message || editError?.errorDetail?.message || ((createError?.message || editError?.message) === ('Nama sudah terpakai') ? undefined : ((createError?.message || editError?.message) === ('No akun sudah terpakai') ? undefined : (createError?.message || editError?.message)))}
            variant={createError?.severity || editError?.severity || 'error'}
            onClickOuterDialog={() => setError(false)}
            primaryButtonProps={{
              label: 'Ok',
              onClick: () => {
                setError(false)
                if ((createError?.code === 403 || editError?.code === 403) || (createError?.message === "you're not allowed to access" || editError?.message === "you're not allowed to access")) {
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

export default CreateOrEditSubActivityDialog