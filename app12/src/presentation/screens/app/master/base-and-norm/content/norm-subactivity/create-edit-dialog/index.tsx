import React, {
  useRef, useContext, useState
} from 'react';
import * as Yup from 'yup'
import CircularProgress from '@mui/material/CircularProgress'
import {ComponentProps} from '@app/model/ComponentProps'
import MainDialog, {MainDialogProps} from '@app/presentation/components/main-dialog';
import {NormMaterialDetailType, NormMaterialFormData, NormSubActivityDetailType, NormSubActivityFormData} from '@app/model/BaseAndNorm'
import {makeStyles} from '@mui/styles';
import {Form, Formik, FormikHelpers} from 'formik'
import {HTTPErrorType} from '@app/model/ResponseType';
import {NetworkStatus as networkStatus} from '@app/presentation/utils/helper'
import BaseAndNormTableContext, {BaseAndNormTableContextType} from '../../../context';
import {Grid, TextField} from '@mui/material'
import {useTypeSubActivityRKT} from '@domain/redux/e-plantation/rkt/hook';
import SelectBox from '@app/presentation/components/select-box';
import {useSubActivityOptionsByCategory, useSubActivityOptionsByCategory2} from '@domain/redux/e-plantation/sub-activity/hook';
import NumberFormat from 'react-number-format';
import {useRotationOptions} from '@domain/redux/e-plantation/base-and-norm/hook';
import ConfirmationDialog from '@components/confirmation-dialog'

export interface CreateOrEditNormSubActivityType extends ComponentProps {
  isEdit?: boolean
  isDetail?: boolean
  initEditValue?: NormSubActivityDetailType
  selectRowNull?: () => void
  openCloseState: Pick<MainDialogProps, 'openCloseState'>['openCloseState']
  callback?: () => void
}


const useStyles = makeStyles(() => ({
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


const CreateOrEditNormSubActivity: React.FC<CreateOrEditNormSubActivityType> = ({db, dispatch, isEdit, isDetail, initEditValue, ...props}) => {
  const classes = useStyles()
  const openCloseState = props.openCloseState
  const [open, setOpenDialog] = openCloseState
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState(false)
  const statusNetwork = networkStatus()
  const optionTypeSubactivity = useTypeSubActivityRKT()
  const buttonRef = useRef<HTMLButtonElement>(null)
  const q = props?.router?.query as {organizationId: string, year: string}
  const createError = db.ePlantation?.baseAndNorm?.createNormSubActivity?.error as HTTPErrorType
  const updateError = db?.ePlantation?.baseAndNorm?.updateNormSubActivity?.error as HTTPErrorType
  const context = useContext<BaseAndNormTableContextType>(BaseAndNormTableContext)
  const subActivityVa = context?.state?.params?.typeSubActivity || 'Panen'
  const [subActivityValue, setSubActivityValue] = useState(subActivityVa)
  const initialValues: NormSubActivityFormData = {
    typeSubActivity: context.state?.params?.typeSubActivity,
    subActivityId: initEditValue?.subActivity?.id || '',
    qty: initEditValue?.qty || 0,
    maintenanceCost: initEditValue?.maintenanceCost || 0,
    harvestCostEachHa: initEditValue?.harvestCostEachHa || 1,
    rotation: initEditValue?.rotation
  }


  const validationSchemaHarvestSubActivity = Yup.object({
    typeSubActivity: Yup.string().required('Jenis Sub Aktivitas tidak boleh kosong'),
    subActivityId: Yup.string().required('Sub Aktivitas tidak boleh kosong'),
    qty: Yup.number()
      .typeError("HK/Ha tidak boleh kosong")
      .required("HK/Ha tidak boleh kosong")
      .moreThan(0, "Unit/Ha minimal 1"),
    // maintenanceCost: Yup.number().typeError("Biaya Panen/Kg tidak boleh kosong")
    //   .required("Biaya Panen/Kg tidak boleh kosong")
    //   .moreThan(0, "Biaya Panen/Kg tidak boleh kosong"),
    maintenanceCost: Yup.number().when('typeSubActivity', {
      is: 'Panen',
      then: Yup.number().required('Biaya Panen/Kg tidak boleh kosong').moreThan(0, "Biaya Panen/Kg tidak boleh kosong").typeError('Biaya Panen/Kg tidak boleh kosong'),
      otherwise: Yup.number().required('Biaya Rawat/Ha tidak boleh kosong').moreThan(0, "Biaya Rawat/Ha tidak boleh kosong").typeError('Biaya Rawat/Ha tidak boleh kosong')
    }),
    rotation: Yup.number().transform((value) => (isNaN(value) ? undefined : value)).nullable()
      .typeError("Rotasi tidak boleh kosong")
      .required("Rotasi tidak boleh kosong")
      .moreThan(0, "Rotasi tidak boleh kosong")
      .max(12, "Rotasi maksimal 12"),
    harvestCostEachHa: Yup.number().required("Biaya Panen/Ha tidak boleh kosong").moreThan(0, "Biaya Panen/Ha tidak boleh kosong"),
  })

  const validationSchemaTakeCareSubActivity = Yup.object({
    typeSubActivity: Yup.string().required('Jenis Sub Aktivitas tidak boleh kosong'),
    subActivityId: Yup.string().required('Sub Aktivitas tidak boleh kosong'),
    qty: Yup.number()
      .typeError("HK/Ha tidak boleh kosong")
      .required("HK/Ha tidak boleh kosong")
      .moreThan(0, "Unit/Ha minimal 1"),
    maintenanceCost: Yup.number().when('typeSubActivity', {
      is: 'Rawat',
      then: Yup.number().typeError("Biaya Rawat/Ha tidak boleh kosong")
        .required("Biaya Rawat/Ha tidak boleh kosong")
        .moreThan(0, "Biaya Rawat/Ha tidak boleh kosong"),
      otherwise: Yup.number().notRequired(),
    }),
    rotation: Yup.number().transform((value) => (isNaN(value) ? undefined : value)).nullable()
      .typeError("Rotasi tidak boleh kosong")
      .required("Rotasi tidak boleh kosong")
      .moreThan(0, "Rotasi tidak boleh kosong")
      .max(12, "Rotasi maksimal 12"),
    harvestCostEachHa: Yup.number().notRequired()
  })


  const handleEditNormSubAcitivty = async (values: NormSubActivityFormData, actions: FormikHelpers<NormSubActivityFormData>) => {
    try {
      const payloadCreate = {
        organizationId: q?.organizationId,
        year: parseInt(q?.year)
      }
      const finalPayload = Object.assign(payloadCreate, values)
      await dispatch.ePlantation.baseAndNorm.updateNormSubActivity({id: initEditValue?.id!, ...finalPayload}).unwrap()
      setSuccess(true)
      actions.resetForm()
    } catch (err) {
      setError(true)
    }
  }

  const handleCreateNormSubActivity = async (values: NormSubActivityDetailType, actions: FormikHelpers<NormSubActivityFormData>) => {
    try {
      const payloadCreate = {
        organizationId: q?.organizationId,
        year: parseInt(q?.year)
      }
      const finalPayload = Object.assign(payloadCreate, values)
      await dispatch.ePlantation.baseAndNorm.createNormSubActivity(finalPayload).unwrap()
      setSuccess(true)
      actions.resetForm()
    } catch (err) {
      setError(true)
    }
  }

  const handleSubmit = isEdit ? handleEditNormSubAcitivty : handleCreateNormSubActivity
  const title = isEdit ? 'Ubah Norma Sub Aktivitas' : 'Tambah Norma Sub Aktivitas'
  const submitButtonLabel = title
  const optionSubactivity = useSubActivityOptionsByCategory(context.state?.params?.typeSubActivity || subActivityValue)
  const optionRotation = useRotationOptions(context?.state?.params?.typeSubActivity || subActivityValue)
  const handleCloseDialog = () => {
    setOpenDialog(false)
    dispatch.ePlantation?.baseAndNorm?.clearStateCreateNormSubActivity()
    dispatch.ePlantation.baseAndNorm.clearStateUpdateNormSubActivity()
  }

  const labelProps = (subActivityValue: string | undefined) => {
    if (subActivityValue?.toLowerCase() === 'panen') {
      return 'Biaya Panen/Kg'
    } else if (subActivityValue?.toLowerCase() === 'rawat') {
      return 'Biaya Rawat/Ha'
    } else {
      return 'Biaya Rawat/Ha'
    }
  }

  return (
    <>
      <Formik
        initialValues={initialValues}
        onSubmit={handleSubmit}
        validationSchema={(context.state?.params?.typeSubActivity === 'Panen' || subActivityValue === 'Panen') ? validationSchemaHarvestSubActivity : validationSchemaTakeCareSubActivity}
        enableReinitialize
      >
        {
          ({values, errors, ...formikProps}) => {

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
                  id={`${isEdit ? 'edit' : 'create'}-base-and-sub-activity-form`}
                  aria-label={'form'}
                  noValidate
                >
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                      <SelectBox
                        id={"typeSubActivity"}
                        name={'typeSubActivity'}
                        onChange={(e) => {
                          formikProps.handleChange(e)
                          const val = e?.target?.value as string
                          formikProps.setFieldValue('typeSubActivity', val)
                          formikProps.setFieldValue('subActivityId', '')
                          setSubActivityValue(val)
                          if (val !== '') {
                            context.updateContext({
                              ...context.state,
                              params: {
                                ...context?.state?.params,
                                typeSubActivity: val
                              },
                            })
                          }
                        }}
                        label={'Jenis Sub Aktivitas'}
                        onBlur={formikProps.handleBlur}
                        value={values.typeSubActivity}
                        options={optionTypeSubactivity}
                        placeholder={'Pilih Jenis Sub Aktivitas'}
                        error={formikProps.touched.typeSubActivity && Boolean(errors.typeSubActivity)}
                        helperText={formikProps.touched.typeSubActivity && errors.typeSubActivity}
                        required
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <SelectBox
                        id={'subActivityId'}
                        name={'subActivityId'}
                        className={values.typeSubActivity ? '' : classes.customDisable}
                        onBlur={formikProps.handleBlur}
                        onChange={formikProps.handleChange}
                        value={values.subActivityId}
                        options={optionSubactivity}
                        label='Sub Aktivitas'
                        placeholder={'Pilih Sub Aktivitas'}
                        error={formikProps.touched.subActivityId && Boolean(errors.subActivityId)}
                        helperText={formikProps.touched.subActivityId && errors.subActivityId}
                        required
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth={true}
                        id={'qty'}
                        name={'qty'}
                        label={'HK/Ha'}
                        InputLabelProps={{shrink: true}}
                        type={"number"}
                        placeholder={"Contoh : 3"}
                        value={values.qty}
                        onChange={formikProps.handleChange}
                        onBlur={formikProps.handleBlur}
                        required
                        error={formikProps.touched.qty && Boolean(errors.qty)}
                        helperText={formikProps.touched.qty && errors.qty}
                        // @ts-ignore
                        onWheel={event => event.target.blur()}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <NumberFormat
                        customInput={TextField}
                        variant={'outlined'}
                        id={'maintenanceCost'}
                        name={'maintenanceCost'}
                        prefix='Rp.'
                        value={values.maintenanceCost}
                        decimalSeparator=","
                        thousandSeparator="."
                        label={labelProps(values.typeSubActivity || undefined)}
                        InputLabelProps={{shrink: true}}
                        decimalScale={2}
                        isNumericString={true}
                        autoComplete="off"
                        placeholder={"Contoh Rp.15.000"}
                        onValueChange={val => formikProps.setFieldValue('maintenanceCost', val.floatValue)}
                        onBlur={formikProps.handleBlur}
                        error={formikProps.touched.maintenanceCost && Boolean(errors.maintenanceCost)}
                        helperText={formikProps.touched.maintenanceCost && errors.maintenanceCost}
                        required
                      />
                    </Grid>
                    {
                      values?.typeSubActivity === "Panen" ?
                        (
                          <Grid item xs={12} md={6}>
                            <NumberFormat
                              customInput={TextField}
                              variant="outlined"
                              id={'harvestCostEachHa'}
                              name={'harvestCostEachHa'}
                              prefix="Rp. "
                              value={values.harvestCostEachHa}
                              decimalSeparator=","
                              thousandSeparator="."
                              label={`Biaya Panen/Ha`}
                              InputLabelProps={{shrink: true}}
                              decimalScale={2}
                              isNumericString={true}
                              autoComplete="off"
                              placeholder={"Contoh Rp.15.000"}
                              onValueChange={val => formikProps.setFieldValue('harvestCostEachHa', val.value)}
                              onBlur={formikProps.handleBlur}
                              error={formikProps.touched.harvestCostEachHa && Boolean(errors.harvestCostEachHa)}
                              helperText={formikProps.touched.harvestCostEachHa && errors.harvestCostEachHa}
                              required
                            />
                          </Grid>
                        )
                        :
                        undefined
                    }
                    <Grid item xs={12} md={6}>
                      <SelectBox
                        id={'rotation'}
                        name={'rotation'}
                        onChange={formikProps.handleChange}
                        onBlur={formikProps.handleBlur}
                        value={values?.rotation}
                        label={'Rotasi'}
                        options={optionRotation}
                        placeholder={'Pilih Rotasi'}
                        error={formikProps.touched.rotation && Boolean(errors.rotation)}
                        helperText={formikProps.touched.rotation && errors.rotation}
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
        statusNetwork === "Offline" ?
          <ConfirmationDialog
            title={'Periksa internet atau server anda'}
            open={error}
            variant={createError?.severity || updateError?.severity || 'error'}
            onClickOuterDialog={() => setError(true)}
            primaryButtonProps={{
              label: 'Ok',
              onClick: () => {
                setError(false)
                if ((createError?.code === 403 || updateError?.code === 403) || (createError?.message === "you're not allowed to access" || updateError?.message === "you're not allowed to access")) {
                  props?.router?.replace("/404")
                }
              }
            }}
          />
          :

          <ConfirmationDialog
            open={error}
            title={createError?.message || updateError?.message || 'Error'}
            variant={createError?.severity || updateError?.severity || 'error'}
            onClickOuterDialog={() => setError(true)}
            primaryButtonProps={{
              label: 'Ok',
              onClick: () => {
                setError(false)
                if ((createError?.code === 403 || updateError?.code === 403) || (createError?.message === "you're not allowed to access" || updateError?.message === "you're not allowed to access")) {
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

export default CreateOrEditNormSubActivity