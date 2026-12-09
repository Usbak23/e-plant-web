import React, {Fragment, useContext, useEffect, useRef, useState} from 'react'
import {useFormik} from 'formik'
import * as Yup from 'yup'
import {ComponentProps} from '@app/model/ComponentProps'
import MainDialog, {MainDialogProps} from '@app/presentation/components/main-dialog'
import CircularProgress from '@mui/material/CircularProgress'
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField'
import NumberFormat from 'react-number-format'
import BaseTransportationEmployeeContext, {BaseTransportationEmployeeType} from '../../context'
import parseInt from 'lodash/parseInt'
import toNumber from 'lodash/toNumber'
import {BaseTransportaionFormData, BaseTransportationType} from '@app/model/BaseAndNorm'
import SelectBox from '@app/presentation/components/select-box'
import {useSubActivityOptionsByCategory2} from '@domain/redux/e-plantation/sub-activity/hook'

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


const CreateOrEditEmployeeTransportationDialog: React.FC<CreateOrEditDialogEmployeeTransportation> = ({db, dispatch, isDetail, isEdit, mode, initEditValue, ...props}) => {

  const buttonRef = useRef<HTMLButtonElement>(null)
  const context = useContext<BaseTransportationEmployeeType>(BaseTransportationEmployeeContext)
  const q = props.router?.query as {organizationId: string, year: string}
  const openCloseState = props.openCloseState
  const [open, setOpenDialog] = openCloseState
  const [status, setStatus] = useState({
    error: false,
    success: false
  })
  const initialValue: BaseTransportaionFormData = {
    year: parseInt(q?.year!),
    organizationId: q?.organizationId! || '',
    wages: initEditValue?.wages || 0,
    allowance: initEditValue?.allowance || 0,
    premi: initEditValue?.premi || 0,
    rupiahPerKg: initEditValue?.rupiahPerKg || 0,
  }

  const validationSchemaV1 = Yup.object({
    wages: Yup.number().required('Gaji tidak boleh kosong').min(0, 'Gaji tidak boleh kurang dari 0')?.typeError('Gaji tidak boleh kosong'),
    allowance: Yup.number().required('Uang Saku tidak boleh kosong').min(0, 'Uang Saku tidak boleh kurang dari 0')?.typeError('Uang Saku tidak boleh kosong'),
    premi: Yup.number().required('Premi tidak boleh kosong').min(0, 'Premi tidak boleh kurang dari 0')?.typeError('Premi tidak boleh kosong')
  })

  const validationSchemaV2 = Yup.object({
    rupiahPerKg: Yup.number().required('Rupiah/Kg tidak boleh kosong').min(0, 'Rupiah tidak boleh kurang dari 0')?.typeError('Rupiah/Kg tidak boleh kosong')
  })

  const formik = useFormik({
    initialValues: initialValue,
    onSubmit: async (values) => {
      context?.updateContext({
        ...context?.state,
        refreshKey: context.state.refreshKey + 1,
        params: {
          ...context?.state?.params,
          organizationId: q?.organizationId!,
          year: parseInt(q?.year!),
        }
      })

      try {
        const payload: BaseTransportaionFormData = {
          allowance: toNumber(values?.allowance) || 0,
          premi: toNumber(values?.premi) || 0,
          type: values.type || props?.typeId,
          year: context?.state?.params?.year || toNumber(q?.year),
          organizationId: context?.state?.params?.organizationId || q?.organizationId,
          subActivityId: values.subActivityId,
          wages: toNumber(values?.wages) || 0,
          rupiahPerKg: toNumber(values?.rupiahPerKg) || 0
        }
        !isEdit ?
          await dispatch.ePlantation.baseAndNorm.createBaseTransportationEmployee(payload)?.unwrap()?.then(() => {
            setStatus({...status, success: true})
            formik.resetForm()
            if (props?.callback) {
              props?.callback()
            }
          }).catch(() => {
            setStatus({...status, error: true})
          })
          :
          await dispatch?.ePlantation?.baseAndNorm?.updateTransportation({id: initEditValue?.id!, ...payload})?.unwrap().then(() => {
            setStatus({...status, success: true})
            formik.resetForm()
            if (props?.callback) {
              props?.callback()
            }
          }).catch(() => {
            setStatus({...status, error: true})
          })


      } catch (err) {

      }

      setOpenDialog(false)
      formik?.resetForm()
    },
    validationSchema: mode === "AngkutanDalam" ? validationSchemaV1 : validationSchemaV2
  })


  const optionSubactivity = useSubActivityOptionsByCategory2("Transportasi")

  const titleMode = mode === "AngkutanDalam" ? 'Biaya Angkutan Dalam' : "Biaya Angkutan Luar"
  const title = titleMode
  const submitButtonLabel = "Simpan"

  const handleCloseDialog = () => {
    setOpenDialog(false)
    dispatch.ePlantation.baseAndNorm.clearStateCreateBaseTransportationEmployee()
    dispatch?.ePlantation?.baseAndNorm?.clearUpdateTransportation()
  }

  useEffect(() => {
    if (initEditValue) {
      formik.setFieldValue("subActivityId", initEditValue?.subActivity?.id)
      formik.setFieldValue("wages", initEditValue?.wages || 0)
      formik.setFieldValue("allowance", initEditValue?.allowance || 0)
      formik.setFieldValue("premi", initEditValue?.premi || 0)
      formik.setFieldValue("rupiahPerKg", initEditValue?.rupiahPerKg || 0)
    }
  }, [initEditValue])

  return (
    <MainDialog
      openCloseState={openCloseState}
      title={title}
      submitButtonLabel={submitButtonLabel}
      buttonRef={buttonRef}
      closeButtonProps={{
        onClick: () => {
          handleCloseDialog()
        }
      }}
      submitButtonProps={{
        disabled: formik?.isSubmitting,
        startIcon: formik?.isSubmitting ? <CircularProgress size={20} /> : <></>
      }}
    >
      <form onSubmit={formik.handleSubmit} noValidate>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <SelectBox
              id={'subActivityId'}
              name={'subActivityId'}
              onChange={(e: {target: {value: any, name: any}}) => {
                const {value} = e?.target
                formik.setFieldValue('subActivityId', value)
              }}
              onBlur={formik.handleBlur}
              value={formik.values?.subActivityId}
              label={'Sub Aktivitas'}
              options={optionSubactivity}
              placeholder={'Pilih Sub Aktivitas'}
              error={formik.touched.subActivityId && Boolean(formik.errors.subActivityId)}
              helperText={formik.touched.subActivityId && formik.errors.subActivityId}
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
                  value={formik.values.wages}
                  decimalSeparator=","
                  thousandSeparator="."
                  label={`Gaji`}
                  InputLabelProps={{shrink: true}}
                  decimalScale={2}
                  isNumericString={true}
                  autoComplete="off"
                  placeholder={"Contoh Rp.15.000"}
                  onValueChange={val => formik.setFieldValue('wages', val.value)}
                  onBlur={formik.handleBlur}
                  error={formik.touched.wages && Boolean(formik.errors.wages)}
                  helperText={formik.touched.wages && formik.errors.wages}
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
                  value={formik.values.allowance}
                  decimalSeparator=","
                  thousandSeparator="."
                  label={`Uang Saku`}
                  InputLabelProps={{shrink: true}}
                  decimalScale={2}
                  isNumericString={true}
                  autoComplete="off"
                  placeholder={"Contoh Rp.15.000"}
                  onValueChange={val => formik.setFieldValue('allowance', val.value)}
                  onBlur={formik.handleBlur}
                  error={formik.touched.allowance && Boolean(formik.errors.allowance)}
                  helperText={formik.touched.allowance && formik.errors.allowance}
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
                  value={formik.values.premi}
                  decimalSeparator=","
                  thousandSeparator="."
                  label={`Premi`}
                  InputLabelProps={{shrink: true}}
                  decimalScale={2}
                  isNumericString={true}
                  autoComplete="off"
                  placeholder={"Contoh Rp.15.000"}
                  onValueChange={val => formik.setFieldValue('premi', val.value)}
                  onBlur={formik.handleBlur}
                  error={formik.touched.premi && Boolean(formik.errors.premi)}
                  helperText={formik.touched.premi && formik.errors.premi}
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
                  value={formik.values.rupiahPerKg}
                  decimalSeparator=","
                  thousandSeparator="."
                  label={`Biaya Rp/Kg`}
                  InputLabelProps={{shrink: true}}
                  decimalScale={2}
                  isNumericString={true}
                  autoComplete="off"
                  placeholder={"Contoh Rp.15.000"}
                  onValueChange={val => formik.setFieldValue('rupiahPerKg', val.value)}
                  onBlur={formik.handleBlur}
                  error={formik.touched.rupiahPerKg && Boolean(formik.errors.rupiahPerKg)}
                  helperText={formik.touched.rupiahPerKg && formik.errors.rupiahPerKg}
                  required
                />
              </Grid>
            </Fragment>
          }
        </Grid>
        <button type={'submit'} ref={buttonRef} className={'hidden'}>Submit</button>
      </form>
    </MainDialog>
  )

}

export default CreateOrEditEmployeeTransportationDialog