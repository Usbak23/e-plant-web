import { ComponentProps } from "@app/model/ComponentProps";
import MainDialog, { MainDialogProps } from "@components/main-dialog";
import TextField from "@mui/material/TextField";
import Grid from "@mui/material/Grid"
import { Form, Formik, FormikHelpers } from 'formik'
import React, { useRef, useState } from 'react'
import * as Yup from 'yup'
import ConfirmationDialog from "@app/presentation/components/confirmation-dialog";
import { HTTPErrorType } from "@app/model/ResponseType";
import { MasterItemFormData, MasterItemType } from "@app/model/MasterItem";
import SelectBox from '@components/select-box'
import { useCategoryOptions } from "@domain/redux/e-plantation/category-item/hook";
import CircularProgress from '@mui/material/CircularProgress'
import { Theme } from '@mui/material/styles'
import { makeStyles } from '@mui/styles'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

const useStyles = makeStyles((theme: Theme) => ({
  customDisable: {
    "& .MuiInputBase-input.Mui-disabled": {
      "-webkit-text-fill-color": "rgba(0, 0, 0, 0.38)",
      color: "rgba(0, 0, 0, 0.75)",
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

}));

export interface CreateOrEditMasterItemDialogProps extends ComponentProps {
  initEditValue?: MasterItemType
  isEdit?: Boolean
  isDetail?: Boolean
  openCloseState: MainDialogProps['openCloseState']
  callback?: () => void
  categoryItem?: string
}

const CreateOrEditMasterItemDialog: React.FC<CreateOrEditMasterItemDialogProps> = ({ db, dispatch, initEditValue, isEdit, ...props }) => {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const classes = useStyles()
  const status = networkStatus()
  const [disableBtn, setDisableBtn] = useState(false)
  const initialValue: MasterItemFormData = {
    categoryItemId: initEditValue?.categoryItem?.id || '',
    name: initEditValue?.name || '',
    description: initEditValue?.description || '',
  }
  const validationSchema = Yup.object({
    categoryItemId: Yup.string().required('Item Kategori tidak boleh kosong'),
    name: Yup.string().required("Nama Master Item tidak boleh kosong"),
    description: Yup.string().required("Deskripsi tidak boleh kosong"),
  })
  const openCloseState = props.openCloseState
  const [open, setOpenDialog] = openCloseState
  const [error, setError] = useState(false)
  const [success, setSuccess] = useState(false)
  const title = isEdit ? 'Ubah Master Item' : 'Tambah Master Item'
  const submitButtonLabel = title
  const categoryItemOptions = useCategoryOptions()
  const [selectedCategory, selectCategoryItem] = React.useState('')
  const createError: HTTPErrorType = db.ePlantation.masterItem.createStatus.error
  const editError: HTTPErrorType = db.ePlantation.masterItem.updateStatus.error

  const handleCloseDialog = () => {
    setOpenDialog(false)
    dispatch.ePlantation.masterItem.clearStateCreateMasterItem()
    dispatch.ePlantation.masterItem.clearStateDeleteMasterItem()
  }

  const handleCreateMasterItem = async (values: MasterItemFormData, actions: FormikHelpers<MasterItemFormData>) => {
    try {
      await dispatch.ePlantation.masterItem.createMasterItem(values).unwrap()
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

  const handleEditMasterItem = async (values: MasterItemFormData, actions: FormikHelpers<MasterItemFormData>) => {
    try {
      await dispatch.ePlantation.masterItem.updateMasterItem({ ...values, id: initEditValue?.id! }).unwrap()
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

  const handleSubmit = isEdit ? handleEditMasterItem : handleCreateMasterItem
  React.useEffect(() => {
    if (initEditValue?.categoryItem?.id) {
      selectCategoryItem(initEditValue?.categoryItem?.id as string)
    }
  }, [initEditValue?.categoryItem?.id])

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
                id={`${isEdit ? 'edit' : 'create'}-master-item-form`} aria-label={'form'} noValidate
              >

                <Grid container spacing={3}>
                  <Grid item xs={12} md={12}>
                    <SelectBox
                      id={'itemKategori'}
                      name={'categoryItemId'}
                      label={'Item Kategori'}
                      options={categoryItemOptions}
                      placeholder={'Pilih Item Kategori'}
                      disabled={props.isDetail && isEdit ? false : Boolean(props.categoryItem)}
                      value={values.categoryItemId}
                      onChange={(event, elm) => {
                        const id = event.target.value as string
                        if (id !== values.categoryItemId) {
                          selectCategoryItem(id)
                          formikProps.setValues({
                            ...values,
                            categoryItemId: id
                          })
                        }
                      }}
                      className={(((isEdit && props.isDetail) ? false : Boolean(props.categoryItem)) ? `${classes.customDisable}` : '')}
                      error={formikProps.touched.categoryItemId && Boolean(errors.categoryItemId)}
                      helperText={formikProps.touched.categoryItemId && errors.categoryItemId}
                      onSelect={formikProps.handleChange}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={12}>
                    <TextField
                      fullWidth={true}
                      name={'name'}
                      label={'Nama Master Item'}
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

export default CreateOrEditMasterItemDialog