import React, { Fragment, useContext, useEffect, useRef, useState } from 'react'
import { FormikHelpers, useFormik, Formik, Form } from 'formik'
import * as Yup from 'yup'
import { ComponentProps } from '@app/model/ComponentProps'
import MainDialog, { MainDialogProps } from '@app/presentation/components/main-dialog'
import CircularProgress from '@mui/material/CircularProgress'
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField'
import NumberFormat from 'react-number-format'
import BaseTransportationEmployeeContext, { BaseTransportationEmployeeType } from '../context'
import parseInt from 'lodash/parseInt'
import toNumber from 'lodash/toNumber'
import { BaseTransportaionFormData, BaseTransportationType } from '@app/model/BaseAndNorm'
import SelectBox from '@app/presentation/components/select-box'
import { useSubActivityOptionsByCategory2 } from '@domain/redux/e-plantation/sub-activity/hook'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog'

export interface CreateOrEditDialogEmployeeTransportation extends ComponentProps {
  mode?: string
  rowIndex?: number
  isEdit?: boolean
  isDetail?: boolean
  initEditValue?: BaseTransportationType
  openCloseState: MainDialogProps['openCloseState']
  typeId?: number | undefined
  typeName?: string
  callback?: () => void
}

const CreateOrEditEmployeeTransportationDialog: React.FC<CreateOrEditDialogEmployeeTransportation> = ({ db, dispatch, isDetail, isEdit, mode, initEditValue, ...props }) => {

  const buttonRef = useRef<HTMLButtonElement>(null)
  const context = useContext<BaseTransportationEmployeeType>(BaseTransportationEmployeeContext)
  const q = props.router?.query as { organizationId: string, year: string }
  const openCloseState = props.openCloseState
  const [open, setOpenDialog] = openCloseState
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState(false)
  const createError = db?.ePlantation?.baseAndNorm?.createBaseTransportationEmployee?.error
  const updateError = db?.ePlantation?.baseAndNorm?.updateTransportation?.error
  const initialValue: BaseTransportaionFormData = {
    year: parseInt(q?.year!),
    organizationId: q?.organizationId! || '',
    wages: initEditValue?.wages || 0,
    allowance: initEditValue?.allowance || 0,
    premi: initEditValue?.premi || 0,
    subActivityId: initEditValue?.subActivity?.id || '',
    rupiahPerKg: initEditValue?.rupiahPerKg || 0,
  }
  const validationSchemaV1 = Yup.object({
    subActivityId: Yup.string().required('Sub Aktivitas tidak boleh kosong'),
    wages: Yup.number().required('Gaji tidak boleh kosong').min(0, 'Gaji tidak boleh kurang dari 0')?.typeError('Gaji tidak boleh kosong'),
    allowance: Yup.number().required('Uang Saku tidak boleh kosong').min(0, 'Uang Saku tidak boleh kurang dari 0')?.typeError('Uang Saku tidak boleh kosong'),
    premi: Yup.number().required('Premi tidak boleh kosong').min(0, 'Premi tidak boleh kurang dari 0')?.typeError('Premi tidak boleh kosong')
  })

  const validationSchemaV2 = Yup.object({
    rupiahPerKg: Yup.number().required('Rupiah/Kg tidak boleh kosong').min(0, 'Rupiah tidak boleh kurang dari 0')?.typeError('Rupiah/Kg tidak boleh kosong')
  })

  const handleCloseDialog = () => {
    setOpenDialog(false)
    dispatch.ePlantation.baseAndNorm?.clearStateCreateBaseTransportationEmployee()
    dispatch.ePlantation.baseAndNorm.clearUpdateTransportation()
  }

  const handleEditTransportation = async (values: BaseTransportaionFormData, actions: FormikHelpers<BaseTransportaionFormData>) => {
    try {
      const payload = {
        year: context?.state?.params?.year || toNumber(q?.year),
        organizationId: context?.state?.params?.organizationId || q?.organizationId,
        type: context?.state?.params?.typeId
      }
      const finalPayload = Object.assign(payload, values)
      await dispatch.ePlantation.baseAndNorm.updateTransportation({ id: initEditValue?.id!, ...finalPayload }).unwrap().then(res => {
        setSuccess(true)
        setOpenDialog(false)
        actions.resetForm()
        props?.callback && props.callback()
      }).catch(e => {
        console.log('edit:', e)
        setError(true)
      })

    } catch (err) {
      setError(true)
    }
  }

  const handleCreateTransportation = async (values: BaseTransportaionFormData, actions: FormikHelpers<BaseTransportaionFormData>) => {
    try {
      const payload = {
        year: context?.state?.params?.year || toNumber(q?.year),
        organizationId: context?.state?.params?.organizationId || q?.organizationId,
        type: context?.state?.params?.typeId
      }
      Object.assign(payload, values)
      console.log('PAYLOAD IS', JSON.stringify(payload))
      await dispatch.ePlantation.baseAndNorm.createBaseTransportationEmployee(payload)?.unwrap()
        .then(res => {
          setSuccess(true)
          setOpenDialog(false)
          actions.resetForm()
          props?.callback && props.callback()
        }).catch(e => {
          console.log('create:', e)
          setError(true)
        })

    } catch (err) {
      setError(true)
    }
  }

  const handleSubmit = isEdit ? handleEditTransportation : handleCreateTransportation
  const optionSubactivity = useSubActivityOptionsByCategory2("Transportasi")

  const titleMode = mode === "AngkutanDalam" ? 'Biaya Angkutan Dalam' : "Biaya Angkutan Luar"
  const title = titleMode
  const submitButtonLabel = "Simpan"

  return (
    <>
      <Formik
        initialValues={initialValue}
        onSubmit={handleSubmit}
        validationSchema={(mode === "AngkutanDalam") ? validationSchemaV1 : validationSchemaV2}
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
                id={`${isEdit ? 'edit' : 'create'}-base-and-transportation-form`}
                aria-label={'form'}
                noValidate
              >
                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'subActivityId'}
                      name={'subActivityId'}
                      onChange={(e: { target: { value: any, name: any } }) => {
                        const { value } = e?.target
                        formikProps.setFieldValue('subActivityId', value)
                      }}
                      onBlur={formikProps.handleBlur}
                      value={values?.subActivityId}
                      label={'Sub Aktivitas'}
                      options={optionSubactivity}
                      placeholder={'Pilih Sub Aktivitas'}
                      error={formikProps.touched.subActivityId && Boolean(errors.subActivityId)}
                      helperText={formikProps.touched.subActivityId && errors.subActivityId}
                      required
                    />
                  </Grid>
                  {
                    context?.state?.params?.typeId === 1 &&
                    <Fragment>
                      <Grid item xs={12} md={6}>
                        <NumberFormat
                          customInput={TextField}
                          variant="outlined"
                          id={'wages'}
                          name={'wages'}
                          prefix="Rp. "
                          value={values.wages}
                          decimalSeparator=","
                          thousandSeparator="."
                          label={`Gaji`}
                          InputLabelProps={{ shrink: true }}
                          decimalScale={2}
                          isNumericString={true}
                          autoComplete="off"
                          placeholder={"Contoh Rp.15.000"}
                          onValueChange={val => formikProps.setFieldValue('wages', val.value)}
                          onBlur={formikProps.handleBlur}
                          error={formikProps.touched.wages && Boolean(errors.wages)}
                          helperText={formikProps.touched.wages && errors.wages}
                          required
                        />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <NumberFormat
                          customInput={TextField}
                          variant="outlined"
                          id={'allowance'}
                          name={'allowance'}
                          prefix="Rp. "
                          value={values.allowance}
                          decimalSeparator=","
                          thousandSeparator="."
                          label={`Uang Saku`}
                          InputLabelProps={{ shrink: true }}
                          decimalScale={2}
                          isNumericString={true}
                          autoComplete="off"
                          placeholder={"Contoh Rp.15.000"}
                          onValueChange={val => formikProps.setFieldValue('allowance', val.value)}
                          onBlur={formikProps.handleBlur}
                          error={formikProps.touched.allowance && Boolean(errors.allowance)}
                          helperText={formikProps.touched.allowance && errors.allowance}
                          required
                        />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <NumberFormat
                          customInput={TextField}
                          variant="outlined"
                          id={'premi'}
                          name={'premi'}
                          prefix="Rp. "
                          value={values.premi}
                          decimalSeparator=","
                          thousandSeparator="."
                          label={`Premi`}
                          InputLabelProps={{ shrink: true }}
                          decimalScale={2}
                          isNumericString={true}
                          autoComplete="off"
                          placeholder={"Contoh Rp.15.000"}
                          onValueChange={val => formikProps.setFieldValue('premi', val.value)}
                          onBlur={formikProps.handleBlur}
                          error={formikProps.touched.premi && Boolean(errors.premi)}
                          helperText={formikProps.touched.premi && errors.premi}
                          required
                        />
                      </Grid>
                    </Fragment>
                  }
                  {
                    context?.state?.params?.typeId === 2 &&
                    <Fragment>
                      <Grid item xs={12} md={6}>
                        <NumberFormat
                          customInput={TextField}
                          variant="outlined"
                          id={'rupiahPerKg'}
                          name={'rupiahPerKg'}
                          prefix="Rp. "
                          value={values.rupiahPerKg}
                          decimalSeparator=","
                          thousandSeparator="."
                          label={`Biaya Rp/Kg`}
                          InputLabelProps={{ shrink: true }}
                          decimalScale={2}
                          isNumericString={true}
                          autoComplete="off"
                          placeholder={"Contoh Rp.15.000"}
                          onValueChange={val => formikProps.setFieldValue('rupiahPerKg', val.value)}
                          onBlur={formikProps.handleBlur}
                          error={formikProps.touched.rupiahPerKg && Boolean(errors.rupiahPerKg)}
                          helperText={formikProps.touched.rupiahPerKg && errors.rupiahPerKg}
                          required
                        />
                      </Grid>
                    </Fragment>
                  }
                </Grid>
                <button type={'submit'} ref={buttonRef} className={'hidden'}>Submit</button>
              </Form>
            </MainDialog>

          )
        }}

      </Formik>
      <ConfirmationDialog
        disableOuterClick
        variant={'error'}
        open={error}
        title={'Error'}
        message={createError?.message || updateError?.message || 'Tidak dapat membuat data'}
        primaryButtonProps={{
          label: 'Ok',
          onClick: () => setError(false)
        }}
        onClickOuterDialog={() => setError(false)}
      />
    </>
  )

}

export default CreateOrEditEmployeeTransportationDialog