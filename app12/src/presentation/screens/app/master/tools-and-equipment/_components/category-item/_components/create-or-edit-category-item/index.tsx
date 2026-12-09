import { ComponentProps } from "@app/model/ComponentProps";
import MainDialog, { MainDialogProps } from "@components/main-dialog";
import TextField from "@mui/material/TextField";
import Grid from "@mui/material/Grid"
import { Form, Formik, FormikHelpers } from 'formik'
import React, { useRef, useState } from 'react'
import * as Yup from 'yup'
import ConfirmationDialog from "@app/presentation/components/confirmation-dialog";
import { HTTPErrorType } from "@app/model/ResponseType";
import { SubActivityType } from "@app/model/SubActivity";
import { CategoryItemFormData } from '@app/model/CategoryItem'
import CircularProgress from '@mui/material/CircularProgress'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'


export interface CreateOrEditCategoryItemDialogProps extends ComponentProps {
  initEditValue?: any
  isEdit?: Boolean
  openCloseState: MainDialogProps['openCloseState']
  callback?: () => void
}

const CreateOrEditCategoryItemDialog: React.FC<CreateOrEditCategoryItemDialogProps> = ({ db, dispatch, initEditValue, isEdit, ...props }) => {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const status = networkStatus()
  const initialValue: CategoryItemFormData = {
    name: initEditValue?.name || '',
    description: initEditValue?.description || '',
  }
  const validationSchema = Yup.object({
    name: Yup.string().required("Nama Item Kategori tidak boleh kosong"),
    description: Yup.string().required("Deskripsi tidak boleh kosong"),
  })
  const [disableBtn, setDisableBtn] = useState(false)
  const openCloseState = props.openCloseState
  const [open, setOpenDialog] = openCloseState
  const [error, setError] = useState(false)
  const [success, setSuccess] = useState(false)
  const title = isEdit ? 'Ubah Item Kategori' : 'Tambah Item Kategori'
  const submitButtonLabel = title

  const createError: HTTPErrorType = db.ePlantation.categoryItem.createStatus.error
  const editError: HTTPErrorType = db.ePlantation.categoryItem.updateStatus.error

  const handleCloseDialog = () => {
    setOpenDialog(false)
    dispatch.ePlantation.categoryItem.clearStateCreateCategoryItem()
    dispatch.ePlantation.categoryItem.clearStateDeleteCategoryItem()
  }

  const handleCreateCategoryItem = async (values: CategoryItemFormData, actions: FormikHelpers<CategoryItemFormData>) => {
    try {
      await dispatch.ePlantation.categoryItem.createCategoryItem(values).unwrap()
      setDisableBtn(true)
      setSuccess(true)
      // if (props.callback) props.callback()
      // handleCloseDialog()
      actions.resetForm()
    } catch (e) {
      setError(true)
      setDisableBtn(false)
    }
  }

  const handleEditCategoryItem = async (values: CategoryItemFormData, actions: FormikHelpers<CategoryItemFormData>) => {
    try {
      await dispatch.ePlantation.categoryItem.updateCategoryItem({ ...values, id: initEditValue?.id! }).unwrap()
      setDisableBtn(true)
      setSuccess(true)
      // if (props.callback) props.callback()
      // handleCloseDialog()
      actions.resetForm()
    } catch (e) {
      setError(true)
      setDisableBtn(false)
    }
  }

  const handleSubmit = isEdit ? handleEditCategoryItem : handleCreateCategoryItem
  return (
    <>
      <Formik
        initialValues={initialValue}
        onSubmit={handleSubmit}
        validationSchema={validationSchema}
        enableReinitialize
      >
        {({ values, errors, ...formikProps }) => {
          return (
            <MainDialog
              openCloseState={openCloseState}
              title={title}
              submitButtonLabel={submitButtonLabel}
              buttonRef={buttonRef}
              submitButtonProps={{
                disabled: formikProps.isSubmitting,
                startIcon: formikProps.isSubmitting ? <CircularProgress size={20} /> : <></>
              }}
            >
              <Form
                id={`${isEdit ? 'edit' : 'create'}-category-item-form`} aria-label={'form'} noValidate
              >
                <Grid container spacing={3}>
                  <Grid item xs={12} md={12}>
                    <TextField
                      fullWidth={true}
                      name={'name'}
                      label={'Nama Item Kategori'}
                      InputLabelProps={{ shrink: true }}
                      type={'text'}
                      placeholder={'Contoh: Alat Berat'}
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
                      placeholder={'Contoh: Kendaraan dengan beban lebih dari 2000 kg'}
                      value={values.description}
                      onChange={formikProps.handleChange}
                      error={formikProps.touched.description && Boolean(errors.description)}
                      helperText={formikProps.touched.description && errors.description}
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
            title={createError?.message || editError?.message || 'Error'}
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

export default CreateOrEditCategoryItemDialog