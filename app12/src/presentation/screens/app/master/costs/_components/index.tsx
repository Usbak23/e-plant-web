import { ComponentProps } from "@app/model/ComponentProps";
import { CostFormData, CostType } from "@app/model/Cost";
import MainDialog, { MainDialogProps } from "@components/main-dialog";
import TextField from "@mui/material/TextField";
import Grid from "@mui/material/Grid"
import { Form, Formik, FormikHelpers } from 'formik'
import React, { useRef, useState } from 'react'
import * as Yup from 'yup'
import ConfirmationDialog from "@app/presentation/components/confirmation-dialog";
import { HTTPErrorType } from "@app/model/ResponseType";
import NumberFormat from "react-number-format"
import CircularProgress from '@mui/material/CircularProgress'

export interface CreateOrEditCostDialogProps extends ComponentProps {
  initEditValue?: CostType
  isEdit?: Boolean
  openCloseState: MainDialogProps['openCloseState']
  callback?: () => void
}

const CreateOrEditCostDialog: React.FC<CreateOrEditCostDialogProps> = ({ db, dispatch, initEditValue, isEdit, ...props }) => {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const initialValue: CostFormData = {
    name: initEditValue?.name || '',
    costNumber: initEditValue?.costNumber,
    description: initEditValue?.description || '',
    cost: initEditValue?.cost,
  }
  const validationSchema = Yup.object({
    name: Yup.string().required("Nama Biaya tidak boleh kosong"),
    costNumber: Yup.string().required("Nomor Biaya tidak boleh kosong"),
    description: Yup.string().required("Deskripsi Biaya tidak boleh kosong"),
    cost: Yup.number().required("Besar Biaya tidak boleh kosong"),
  })


  const openCloseState = props.openCloseState
  const [open, setOpenDialog] = openCloseState
  const [error, setError] = useState(false)
  const title = isEdit ? 'Ubah Biaya' : 'Tambah Biaya'
  const submitButtonLabel = title
  const [success, setSuccess] = React.useState(false)
  const [value, setValue] = React.useState();
  const createError: HTTPErrorType = db.ePlantation.cost.createStatus.error
  const editError: HTTPErrorType = db.ePlantation.cost.updateStatus.error
  const [cost, setCost] = useState(initialValue?.cost)
  const handleCloseDialog = () => {
    setOpenDialog(false)
    dispatch.ePlantation.cost.clearStateCreateCost()
    dispatch.ePlantation.cost.clearStateUpdateCost()
  }

  const handleCreateCost = async (values: CostFormData, actions: FormikHelpers<CostFormData>) => {
    try {
      await dispatch.ePlantation.cost.createCost(values).unwrap()
      setSuccess(true)
      if (props.callback) props.callback()
      handleCloseDialog()
      actions.resetForm()
    } catch (e) {
      setError(true)
    }
  }

  const handleEditCost = async (values: CostFormData, actions: FormikHelpers<CostFormData>) => {
    try {
      await dispatch.ePlantation.cost.updateCost({ ...values, id: initEditValue?.id! }).unwrap()
      setSuccess(true)
      if (props.callback) props.callback()
      handleCloseDialog()
      actions.resetForm()
    } catch (e) {
      setError(true)
    }
  }

  const handleSubmit = isEdit ? handleEditCost : handleCreateCost
  return (
    <>
      <Formik
        initialValues={initialValue}
        onSubmit={handleSubmit}
        validationSchema={validationSchema}
        enableReinitialize
      >
        {({ values, errors, setFieldValue, ...formikProps }) => {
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
                id={`${isEdit ? 'edit' : 'create'}-cost-form`} aria-label={'form'} noValidate
              >
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth={true}
                      name={'name'}
                      label={'Nama Biaya'}
                      type={'text'}
                      placeholder={'Contoh: Listrik & wifi'}
                      value={values.name}
                      onChange={formikProps.handleChange}
                      error={formikProps.touched.name && Boolean(errors.name)}
                      helperText={formikProps.touched.name && errors.name}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth={true}
                      name={'costNumber'}
                      label={'Nomor Biaya'}
                      type={'text'}
                      placeholder={'Contoh: B-1234'}
                      value={values.costNumber}
                      onChange={formikProps.handleChange}
                      error={formikProps.touched.costNumber && Boolean(errors.costNumber)}
                      helperText={formikProps.touched.costNumber && errors.costNumber}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth={true}
                      name={'description'}
                      label={'Deskripsi Biaya'}
                      type={'text'}
                      placeholder={'Contoh: biaya variabel'}
                      value={values.description}
                      onChange={formikProps.handleChange}
                      error={formikProps.touched.description && Boolean(errors.description)}
                      helperText={formikProps.touched.description && errors.description}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <NumberFormat
                      customInput={TextField}
                      variant="outlined"
                      name="cost"
                      prefix="Rp. "
                      value={values.cost}
                      decimalSeparator=","
                      thousandSeparator="."
                      label={'Besar Biaya'}
                      decimalScale={2}
                      autoComplete="off"
                      placeholder={"Contoh Rp.15.000"}
                      onValueChange={val => setFieldValue('cost', val.value)}
                      error={formikProps.touched.cost && Boolean(errors.cost)}
                      helperText={formikProps.touched.cost && errors.cost}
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
      <ConfirmationDialog
        open={error}
        title={createError?.message || editError?.message || 'Error'}
        variant={createError?.severity || editError?.severity || 'error'}
        onClickOuterDialog={() => setError(false)}
      />
    </>
  )

}

export default CreateOrEditCostDialog