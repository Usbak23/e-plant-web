import React, { useContext, useEffect, useRef } from 'react'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import { KHLKHTDetailType, KHLKHTFormData, KHLKHTType } from "@app/model/BaseAndNorm";
import { ComponentProps } from "@app/model/ComponentProps";
import { Theme } from '@mui/material/styles'
import { makeStyles } from '@mui/styles'
import MainDialog, { MainDialogProps } from "@components/main-dialog";
import CircularProgress from '@mui/material/CircularProgress'
import Grid from '@mui/material/Grid'
import { TextField } from '@mui/material';
import NumberFormat from 'react-number-format';
import WagesTableContext, { WagesTableContextType } from '../context';
import { toNumber } from 'lodash';

const useStyles = makeStyles((theme: Theme) => ({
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

export interface CreateOrEditKHLKHTDialogProps extends ComponentProps {
  mode?: string
  rowIndex?: number
  isEdit?: boolean
  isDetail?: boolean
  initEditValue?: KHLKHTDetailType
  openCloseState: MainDialogProps['openCloseState']
  callback?: () => void
}

export interface CreateOrEditKHLKHTDialogWithValueEntitiesProps extends CreateOrEditKHLKHTDialogProps {
  value?: number
  index?: number
}

const CreateOrEditKHLKHTDialog: React.FC<CreateOrEditKHLKHTDialogWithValueEntitiesProps> = ({ db, dispatch, isDetail, isEdit, initEditValue, ...props }) => {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const context = useContext<WagesTableContextType>(WagesTableContext)
  const c = useStyles()
  const initialValue: KHLKHTFormData = {
    groupCostId: '',
    groupCostName: '',
    groupCostRange: '',
    premiBaseKg: 0,
    premiGetBaseRp: 0,
    premiMoreBaseRp: 0,
    premiBaseJanjang: 0,
    premiPickLoose: 0,
    wages: 0,
    wageJanjang: 0,
    wagesDaily: 0,
  }

  const validationSchemaV1 = Yup.object({
    groupCostId: Yup.string().required('Golongan Id tidak boleh kosong'),
    groupCostName: Yup.string().required('Golongan tidak boleh kosong'),
    groupCostRange: Yup.string().required('Range BJR (Kg) tidak boleh kosong'),
    premiGetBaseRp: Yup.number().min(0, 'Premi Dapat Basis Kg (Rp/HK) tidak boleh kosong').required('Premi Dapat Basis Kg (Rp/HK) tidak boleh kosong'),
    premiBaseKg: Yup.number().when('base-kg', {
      is: props?.value === 0,
      then: Yup.number().required('Basis Premi (Kg) tidak boleh kosong').min(0, 'Basis Premi (Kg) tidak boleh kosong'),
      otherwise: Yup.number()?.notRequired()
    }),
    premiBaseJanjang: Yup.number()?.when('base-janjang', {
      is: props?.value === 1,
      then: Yup.number().required('Basis Premi (Janjang) tidak boleh kosong')?.min(0, 'Basis Premi (Janjang) tidak boleh kosong'),
      otherwise: Yup.number()?.notRequired()
    }),
    wagesDaily: Yup.number()?.when('base-daily-wages', {
      is: props?.mode === "DailyWages",
      then: Yup.number().required('Basis Premi (Janjang) tidak boleh kosong')?.min(0, 'Basis Premi (Janjang) tidak boleh kosong'),
      otherwise: Yup.number()?.notRequired()
    }),
    premiMoreBaseRp: Yup.number().min(0, 'Premi Lebih Basis Kg (Rp/Kg) tidak boleh kosong').required('Premi Lebih Basis Kg (Rp/Kg) tidak boleh kosong'),
    premiPickLoose: Yup.number().min(0, 'Premi Kutib Brondolan (Rp/Kg) tidak boleh kosong').required('Premi Kutib Brondolan (Rp/Kg) tidak boleh kosong')
  })
  const validationSchemaV2 = Yup.object({
    wages: Yup.number().min(0, 'Upah Karyawan (Rp/Kg)').required('Upah Karyawan (Rp/Kg)')
  })

  const formik = useFormik({
    initialValues: initialValue,
    onSubmit: async (values) => {
      const arr = props?.mode === "KHL" ? context?.state?.params?.khl : props?.mode === "KHT" ? context?.state?.params?.kht : []
      const finalDataKg = {
        groupCost: initEditValue?.groupCost,
        premiBaseKg: values?.premiBaseKg,
        premiGetBaseRp: values?.premiGetBaseRp,
        premiMoreBaseRp: values?.premiMoreBaseRp,
        premiPickLoose: values?.premiPickLoose,
        premiBaseJanjang: 0,
        wages: toNumber(values?.wages || 0),
        wageJanjang: 0,
        value: props?.value,
        index: props?.index,
      }

      const finalDataJanjang = {
        groupCost: initEditValue?.groupCost,
        premiBaseKg: 0,
        premiGetBaseRp: values?.premiGetBaseRp,
        premiMoreBaseRp: values?.premiMoreBaseRp,
        premiPickLoose: values?.premiPickLoose,
        premiBaseJanjang: values?.premiBaseJanjang,
        wages: toNumber(values?.wages || 0),
        wageJanjang: toNumber(values?.wageJanjang || 0),
        value: props?.value,
        index: props?.index,
      }


      const finalArrayKg = arr?.map((r) => {
        if (r?.groupCost?.id === finalDataKg?.groupCost?.id) {
          return finalDataKg
        } else {
          return r
        }
      })

      const finalArrayJanjang = arr?.map((r) => {
        if (r?.groupCost?.id === finalDataJanjang?.groupCost?.id) {
          return finalDataJanjang
        } else {
          return r
        }
      })

      const finalObjectKg = {
        wages: values?.wages || 0
      }

      const finalObjectDaily = {
        wages: typeof (values?.wagesDaily) === 'string' ? toNumber(values?.wagesDaily) : values?.wagesDaily || 0
      }

      const finalObjectJanjang = {
        wageJanjang: values?.wageJanjang || 0
      }


      context?.updateContext({
        ...context?.state,
        params: {
          ...context?.state?.params,
          khl: props?.mode === "KHL" ? (context?.state?.params?.value === 0 ? finalArrayKg : finalArrayJanjang) : finalArrayKg,
          kht: props?.mode === "KHT" ? (context?.state?.params?.value === 0 ? finalArrayKg : finalArrayJanjang) : finalArrayKg,
          jobber: props?.mode === "Jobber" ? (context?.state?.params?.value === 0 ? finalObjectKg : finalObjectJanjang) : finalObjectKg,
          dailyWages: finalObjectDaily,
          value: props?.value,
          index: props?.index
        }
      })
      setOpenDialog(false)
      formik?.resetForm()
    },
    validationSchema: (props?.mode === "Jobber" || props?.mode === "DailyWages") ? validationSchemaV2 : validationSchemaV1
  });

  const openCloseState = props.openCloseState
  const [open, setOpenDialog] = openCloseState
  const titleMode = props?.mode === "KHL" ? 'Karyawan Harian Lepas' : props?.mode === "KHT" ? 'Karyawan Harian Tetap' : props?.mode === "DailyWages" ? "Harian" : props?.mode === "Jobber" && 'Karyawan Borongan'
  const title = `Upah ${titleMode}`
  const submitButtonLabel = "Simpan"
  const [error, setError] = React.useState(false)
  const [success, setSuccess] = React.useState(false)

  const handleCloseDialog = () => {
    setOpenDialog(false)
    formik?.resetForm()
    dispatch.ePlantation.baseAndNorm.clearStateCreateBaseEmployeeWages()
  }

  function getEditValue() {
    if (props?.mode === "KHL" || props?.mode === "KHT") {
      formik?.setFieldValue('groupCostId', initEditValue?.groupCost?.id)
      formik?.setFieldValue('groupCostName', initEditValue?.groupCost?.group)
      // @ts-ignore
      formik?.setFieldValue('groupCostRange', `${(props?.rowIndex === 0 || props?.rowIndex === 4) ? '≥' : `${initEditValue?.groupCost?.symbol}`} ${(props?.rowIndex !== 0) ? `${initEditValue?.groupCost?.start!?.toFixed(0)}` : ''}${(props?.rowIndex !== 0 && props?.rowIndex !== 4) ? " - " : ''}${props?.rowIndex !== 4 ? `${initEditValue?.groupCost?.end}` : ''}`
      )
      formik?.setFieldValue('premiBaseKg', initEditValue?.premiBaseKg || 0)
      formik?.setFieldValue('premiBaseJanjang', initEditValue?.premiBaseJanjang || 0)
      formik?.setFieldValue('premiGetBaseRp', initEditValue?.premiGetBaseRp || 0)
      formik?.setFieldValue('premiMoreBaseRp', initEditValue?.premiMoreBaseRp || 0)
      formik?.setFieldValue('premiPickLoose', initEditValue?.premiPickLoose || 0)
      // if (props?.value =)
      formik?.setFieldValue('value', props?.value)
      formik?.setFieldValue('index', props?.index)
    }
    if (props?.mode === "DailyWages") {
      formik.setFieldValue('wages', initEditValue?.wages || 0)
    }

    if (props?.mode === "jobber") {
      if (props?.value === 0) {
        formik?.setFieldValue('wages', initEditValue?.jobber?.wages || 0)
      }
      if (props?.value === 1) {
        formik?.setFieldValue('wageJanjang', initEditValue?.jobber?.wageJanjang || 0)
      }
    }
  }

  useEffect(() => {
    getEditValue()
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
          formik?.resetForm()
          getEditValue()
        }
      }}
      submitButtonProps={{
        disabled: formik?.isSubmitting,
        startIcon: formik?.isSubmitting ? <CircularProgress size={20} /> : <></>
      }}
    >
      <form onSubmit={formik.handleSubmit} noValidate>
        {
          props?.mode === "KHL" || props?.mode === "KHT"
            ?
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <TextField
                  id={'groupCostName'}
                  name={'groupCostName'}
                  label={'Golongan'}
                  InputLabelProps={{ shrink: true }}
                  className={c.customDisable}
                  placeholder={'Contoh: I'}
                  value={formik?.values.groupCostName}
                  onChange={formik?.handleChange}
                  onBlur={formik?.handleBlur}
                  error={formik?.touched.groupCostName && Boolean(formik?.errors.groupCostName)}
                  helperText={formik?.touched.groupCostName && formik?.errors.groupCostName}
                  required
                  disabled
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  id={'groupCostRange'}
                  name={'groupCostRange'}
                  label={'Range BJR (Kg)'}
                  InputLabelProps={{ shrink: true }}
                  className={c.customDisable}
                  placeholder={'Contoh: < 40'}
                  value={formik?.values.groupCostRange}
                  onChange={formik?.handleChange}
                  onBlur={formik?.handleBlur}
                  error={formik?.touched.groupCostRange && Boolean(formik?.errors.groupCostRange)}
                  helperText={formik?.touched.groupCostRange && formik?.errors.groupCostRange}
                  required
                  disabled
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  id={(props?.value === 0 || !props.value)? 'premiBaseKg' : 'premiBaseJanjang'}
                  name={(props?.value === 0 || !props.value)? 'premiBaseKg' : 'premiBaseJanjang'}
                  label={(props?.value === 0 || !props.value)? 'Basis Premi per Kg' : 'Basis Premi per Janjang'}
                  InputLabelProps={{ shrink: true }}
                  placeholder={'Contoh: 600'}
                  type={'number'}
                  value={(props?.value === 0 || !props.value)? formik?.values?.premiBaseKg : formik?.values?.premiBaseJanjang}
                  onChange={formik?.handleChange}
                  onBlur={formik?.handleBlur}
                  error={(props?.value === 0 || !props.value)? formik?.touched.premiBaseKg && Boolean(formik?.errors.premiBaseKg) : formik?.touched.premiBaseJanjang && Boolean(formik?.errors.premiBaseJanjang)}
                  helperText={(props?.value === 0 || !props.value)? (formik?.touched.premiBaseKg && formik?.errors.premiBaseKg) : (formik?.touched.premiBaseJanjang && formik?.errors.premiBaseJanjang)}
                  required
                  // @ts-ignore
                  onWheel={event => event.target.blur()}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <NumberFormat
                  customInput={TextField}
                  variant="outlined"
                  id={(props?.value === 0 || !props.value)? 'premiGetBaseRp' : 'premiGetBaseJanjang'}
                  name={(props?.value === 0 || !props.value)? 'premiGetBaseRp' : 'premiGetBaseJanjang'}
                  label={(props?.value === 0 || !props.value)? 'Premi Dapat Basis per Kg' : 'Premi Dapat Basis per Janjang'}
                  prefix="Rp. "
                  allowNegative={false}
                  value={formik?.values?.premiGetBaseRp}
                  decimalSeparator=","
                  thousandSeparator="."
                  InputLabelProps={{ shrink: true }}
                  decimalScale={2}
                  isNumericString={true}
                  autoComplete="off"
                  placeholder={"Contoh Rp.15.000"}
                  onValueChange={val => formik.setFieldValue('premiGetBaseRp', val.value)}
                  onBlur={formik.handleBlur}
                  error={formik.touched.premiGetBaseRp && Boolean(formik.errors.premiGetBaseRp)}
                  helperText={formik.touched.premiGetBaseRp && formik.errors.premiGetBaseRp}
                  required
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <NumberFormat
                  customInput={TextField}
                  variant="outlined"
                  id={(props?.value === 0 || !props.value)? 'premiMoreBaseRp' : 'premiMoreBaseJanjang'}
                  name={(props?.value === 0 || !props.value)? 'premiMoreBaseRp' : 'premiMoreBaseJanjang'}
                  label={(props?.value === 0 || !props.value)? 'Premi Lebih Basis per Kg' : 'Premi Lebih Basis per Janjang'}
                  prefix="Rp. "
                  allowNegative={false}
                  value={formik?.values?.premiMoreBaseRp}
                  decimalSeparator=","
                  thousandSeparator="."
                  InputLabelProps={{ shrink: true }}
                  decimalScale={2}
                  isNumericString={true}
                  autoComplete="off"
                  placeholder={"Contoh Rp.15.000"}
                  onValueChange={val => formik.setFieldValue('premiMoreBaseRp', val.value)}
                  onBlur={formik.handleBlur}
                  error={formik.touched.premiMoreBaseRp && Boolean(formik.errors.premiMoreBaseRp)}
                  helperText={formik.touched.premiMoreBaseRp && formik.errors.premiMoreBaseRp}
                  required
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <NumberFormat
                  customInput={TextField}
                  variant="outlined"
                  id={'premiPickLoose'}
                  name={'premiPickLoose'}
                  prefix="Rp. "
                  allowNegative={false}
                  value={formik?.values?.premiPickLoose}
                  decimalSeparator=","
                  thousandSeparator="."
                  label={'Premi Kutib Brondolan'}
                  InputLabelProps={{ shrink: true }}
                  decimalScale={2}
                  isNumericString={true}
                  autoComplete="off"
                  placeholder={"Contoh Rp.15.000"}
                  onValueChange={val => formik.setFieldValue('premiPickLoose', val.value)}
                  onBlur={formik.handleBlur}
                  error={formik.touched.premiPickLoose && Boolean(formik.errors.premiPickLoose)}
                  helperText={formik.touched.premiPickLoose && formik.errors.premiPickLoose}
                  required
                />
              </Grid>
            </Grid>
            :
            (
              props?.mode === 'DailyWages' ?
                <Grid container spacing={3}>
                  <Grid item xs={12} md={12}>
                    <NumberFormat
                      customInput={TextField}
                      variant="outlined"
                      id={'wages'}
                      name={'wages'}
                      label={'Upah Karyawan per HK'}
                      prefix="Rp. "
                      allowNegative={false}
                      value={formik?.values?.wages}
                      decimalSeparator=","
                      thousandSeparator="."
                      InputLabelProps={{ shrink: true }}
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
                </Grid>
                :
                <>
                  {
                    props.value === 0 ?
                      <Grid container spacing={3}>
                        <Grid item xs={12} md={12}>
                          <NumberFormat
                            customInput={TextField}
                            variant="outlined"
                            id={'wages'}
                            name={'wages'}
                            label={'Upah Borongan per Kg'}
                            prefix="Rp. "
                            allowNegative={false}
                            value={formik?.values?.wages}
                            decimalSeparator=","
                            thousandSeparator="."
                            InputLabelProps={{ shrink: true }}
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
                      </Grid>
                      :
                      <Grid container spacing={3}>
                        <Grid item xs={12} md={12}>
                          <NumberFormat
                            customInput={TextField}
                            variant="outlined"
                            id={'wageJanjang'}
                            name={'wageJanjang'}
                            label={'Upah Borongan per Janjang'}
                            prefix="Rp. "
                            allowNegative={false}
                            value={formik?.values?.wageJanjang}
                            decimalSeparator=","
                            thousandSeparator="."
                            InputLabelProps={{ shrink: true }}
                            decimalScale={2}
                            isNumericString={true}
                            autoComplete="off"
                            placeholder={"Contoh Rp.15.000"}
                            onValueChange={val => formik.setFieldValue('wageJanjang', val.value)}
                            onBlur={formik.handleBlur}
                            error={formik.touched.wageJanjang && Boolean(formik.errors.wageJanjang)}
                            helperText={formik.touched.wageJanjang && formik.errors.wageJanjang}
                            required
                          />
                        </Grid>
                      </Grid>
                  }
                </>

            )
        }
        <button type={'submit'} ref={buttonRef} className={'hidden'}>Submit</button>
      </form>
    </MainDialog>
  )

}

export default CreateOrEditKHLKHTDialog