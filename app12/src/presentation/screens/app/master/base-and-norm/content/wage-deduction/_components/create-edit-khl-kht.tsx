import React, { useContext, useEffect, useRef } from 'react'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import { KHLKHTJobberDeductionType } from "@app/model/BaseAndNorm";
import { ComponentProps } from "@app/model/ComponentProps";
import { Theme } from '@mui/material/styles'
import { makeStyles } from '@mui/styles'
import MainDialog, { MainDialogProps } from "@components/main-dialog";
import CircularProgress from '@mui/material/CircularProgress'
import Grid from '@mui/material/Grid'
import { TextField, Tooltip, Typography } from '@mui/material';
import NumberFormat from 'react-number-format';
import WageDeductionTableContext, { WageDeductionTableContextType } from '../context';
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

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

const validationSchema = Yup.object({
  ripeFruitNotHarvested: Yup.number().min(0, 'Buah Matang Tidak Dipanen (Rp/janjang) tidak boleh kosong').required('Buah Matang Tidak Dipanen (Rp/Kg) tidak boleh kosong'),
  looseOnThePlate: Yup.number().min(0, 'Brondolan di Piringan & Pasar Pikul (Rp/Kg) tidak boleh kosong').required('Brondolan di Piringan & Pasar Pikul (Rp/Kg) tidak boleh kosong'),
  brokenMidrib: Yup.number().min(0, 'Pelepah Sengkleh (Rp/Pokok) tidak boleh kosong').required('Pelepah Sengkleh (Rp/Pokok) tidak boleh kosong'),
  sunFruit: Yup.number().min(0, 'Buah Matahari (Rp/Pokok) tidak boleh kosong').required('Buah Matahari (Rp/Pokok) tidak boleh kosong'),
  looseOnTph: Yup.number().min(0, 'Brondolan di TPH (Rp/TPH) tidak boleh kosong').required('Brondolan di TPH (Rp/TPH) tidak boleh kosong'),
  midribOnThePlate: Yup.number().min(0, 'Pelepah di Piringan (Rp/Piringan) tidak boleh kosong').required('Pelepah di Piringan (Rp/Piringan) tidak boleh kosong'),
  rawFruit: Yup.number().min(0, 'Buah Mentah (Rp/Janjang) tidak boleh kosong').required('Buah Mentah (Rp/Janjang) tidak boleh kosong'),
  overRipeFruit: Yup.number().min(0, 'Buah Lewat Matang (Rp/Janjang) tidak boleh kosong').required('Buah Lewat Matang (Rp/Janjang) tidak boleh kosong'),
  looseFruitNotTaken: Yup.number().min(0, 'Brondolan Tidak Dikutip (Rp/Piringan) tidak boleh kosong').required('Brondolan Tidak Dikutip (Rp/Piringan) tidak boleh kosong'),
  rottenFruit: Yup.number().min(0, 'Buah Busuk (Rp/Kg) tidak boleh kosong').required('Buah Busuk (Rp/Kg) tidak boleh kosong'),
  longHandle: Yup.number().min(0, 'Gagang Panjang (Rp/Janjang) tidak boleh kosong').required('Gagang Panjang (Rp/Janjang) tidak boleh kosong'),
})

export interface CreateOrEditKHLKHTDialogProps extends ComponentProps {
  mode?: string
  isEdit?: boolean
  isDetail?: boolean
  initEditValue?: KHLKHTJobberDeductionType
  openCloseState: MainDialogProps['openCloseState']
  callback?: () => void
}

const CreateOrEditKHLKHTDialog: React.FC<CreateOrEditKHLKHTDialogProps> = ({ db, dispatch, isDetail, isEdit, initEditValue, ...props }) => {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const context = useContext<WageDeductionTableContextType>(WageDeductionTableContext)
  const c = useStyles()
  const status = networkStatus()
  const openCloseState = props.openCloseState
  const [open, setOpenDialog] = openCloseState
  const titleMode = props?.mode === "KHL" ? 'Karyawan Harian Lapas' : props?.mode === "KHT" ? 'Karyawan Harian Tetap' : props?.mode === "Jobber" && 'Karyawan Borongan'
  const title = `Potongan ${titleMode}`
  const submitButtonLabel = "Simpan"
  const initialValue: KHLKHTJobberDeductionType = {
    ripeFruitNotHarvested: 0,
    looseOnThePlate: 0,
    brokenMidrib: 0,
    sunFruit: 0,
    looseOnTph: 0,
    midribOnThePlate: 0,
    rawFruit: 0,
    overRipeFruit: 0,
    looseFruitNotTaken: 0,
    rottenFruit: 0,
    longHandle: 0
  }
  const formik = useFormik({
    initialValues: initialValue,
    onSubmit: async (values) => {
      context?.updateContext({
        ...context?.state,
        params: {
          ...context?.state?.params,
          khl: props?.mode === "KHL" ? values : context?.state?.params?.khl,
          kht: props?.mode === "KHT" ? values : context?.state?.params?.kht,
          jobber: props?.mode === "Jobber" ? values : context?.state?.params?.jobber,
        }
      })
      setOpenDialog(false)
      formik?.resetForm()
    },
    validationSchema: validationSchema
  });

  const handleCloseDialog = () => {
    setOpenDialog(false)
    dispatch.ePlantation.baseAndNorm.clearStateCreateBaseEmployeeWageDeduction()
  }

  function getEditValue() {
    formik?.setFieldValue('ripeFruitNotHarvested', initEditValue?.ripeFruitNotHarvested || 0)
    formik?.setFieldValue('looseOnThePlate', initEditValue?.looseOnThePlate || 0)
    formik?.setFieldValue('brokenMidrib', initEditValue?.brokenMidrib || 0)
    formik?.setFieldValue('sunFruit', initEditValue?.sunFruit || 0)
    formik?.setFieldValue('looseOnTph', initEditValue?.looseOnTph || 0)
    formik?.setFieldValue('midribOnThePlate', initEditValue?.midribOnThePlate || 0)
    formik?.setFieldValue('rawFruit', initEditValue?.rawFruit || 0)
    formik?.setFieldValue('overRipeFruit', initEditValue?.overRipeFruit || 0)
    formik?.setFieldValue('looseFruitNotTaken', initEditValue?.looseFruitNotTaken || 0)
    formik?.setFieldValue('rottenFruit', initEditValue?.rottenFruit || 0)
    formik?.setFieldValue('longHandle', initEditValue?.longHandle || 0)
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
        <Grid container spacing={3}>
          <Grid item xs={12} md={12}>
            <Typography variant='h3'>Potongan Mutu Ancak</Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Tooltip title="Buah Matang Tidak Dipanen (Rp/Kg)">
              <div>
                <NumberFormat
                  customInput={TextField}
                  variant="outlined"
                  id={'ripeFruitNotHarvested'}
                  name={'ripeFruitNotHarvested'}
                  prefix="Rp. "
                  allowNegative={false}
                  value={formik?.values?.ripeFruitNotHarvested}
                  decimalSeparator=","
                  thousandSeparator="."
                  label={'Buah Matang Tidak Dipanen (Rp/Janjang)'}
                  InputLabelProps={{ shrink: true }}
                  decimalScale={2}
                  isNumericString={true}
                  autoComplete="off"
                  placeholder={"Contoh Rp.15.000"}
                  onValueChange={val => formik.setFieldValue('ripeFruitNotHarvested', val.value)}
                  onBlur={formik.handleBlur}
                  error={formik.touched.ripeFruitNotHarvested && Boolean(formik.errors.ripeFruitNotHarvested)}
                  helperText={formik.touched.ripeFruitNotHarvested && formik.errors.ripeFruitNotHarvested}
                  required
                />
              </div>
            </Tooltip>
          </Grid>
          <Grid item xs={12} md={6}>
            <NumberFormat
              customInput={TextField}
              variant="outlined"
              id={'sunFruit'}
              name={'sunFruit'}
              prefix="Rp. "
              allowNegative={false}
              value={formik?.values?.sunFruit}
              decimalSeparator=","
              thousandSeparator="."
              label={'Buah Matahari (Rp/Pokok)'}
              InputLabelProps={{ shrink: true }}
              decimalScale={2}
              isNumericString={true}
              autoComplete="off"
              placeholder={"Contoh Rp.15.000"}
              onValueChange={val => formik.setFieldValue('sunFruit', val.value)}
              onBlur={formik.handleBlur}
              error={formik.touched.sunFruit && Boolean(formik.errors.sunFruit)}
              helperText={formik.touched.sunFruit && formik.errors.sunFruit}
              required
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <Tooltip title="Brondolan di Piringan & Pasar Pikul (Rp/Kg)">
              <div>
                <NumberFormat
                  customInput={TextField}
                  variant="outlined"
                  id={'looseOnThePlate'}
                  name={'looseOnThePlate'}
                  prefix="Rp. "
                  allowNegative={false}
                  value={formik?.values?.looseOnThePlate}
                  decimalSeparator=","
                  thousandSeparator="."
                  label={'Brondolan di Piringan & Pasar Pikul (Rp/Kg)'}
                  InputLabelProps={{ shrink: true }}
                  decimalScale={2}
                  isNumericString={true}
                  autoComplete="off"
                  placeholder={"Contoh Rp.15.000"}
                  onValueChange={val => formik.setFieldValue('looseOnThePlate', val.value)}
                  onBlur={formik.handleBlur}
                  error={formik.touched.looseOnThePlate && Boolean(formik.errors.looseOnThePlate)}
                  helperText={formik.touched.looseOnThePlate && formik.errors.looseOnThePlate}
                  required
                />
              </div>
            </Tooltip>
          </Grid>
          <Grid item xs={12} md={6}>
            <NumberFormat
              customInput={TextField}
              variant="outlined"
              id={'looseOnTph'}
              name={'looseOnTph'}
              prefix="Rp. "
              allowNegative={false}
              value={formik?.values?.looseOnTph}
              decimalSeparator=","
              thousandSeparator="."
              label={'Brondolan di TPH (Rp/TPH)'}
              InputLabelProps={{ shrink: true }}
              decimalScale={2}
              isNumericString={true}
              autoComplete="off"
              placeholder={"Contoh Rp.15.000"}
              onValueChange={val => formik.setFieldValue('looseOnTph', val.value)}
              onBlur={formik.handleBlur}
              error={formik.touched.looseOnTph && Boolean(formik.errors.looseOnTph)}
              helperText={formik.touched.looseOnTph && formik.errors.looseOnTph}
              required
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <NumberFormat
              customInput={TextField}
              variant="outlined"
              id={'brokenMidrib'}
              name={'brokenMidrib'}
              prefix="Rp. "
              allowNegative={false}
              value={formik?.values?.brokenMidrib}
              decimalSeparator=","
              thousandSeparator="."
              label={'Pelepah Sengkleh (Rp/Pokok)'}
              InputLabelProps={{ shrink: true }}
              decimalScale={2}
              isNumericString={true}
              autoComplete="off"
              placeholder={"Contoh Rp.15.000"}
              onValueChange={val => formik.setFieldValue('brokenMidrib', val.value)}
              onBlur={formik.handleBlur}
              error={formik.touched.brokenMidrib && Boolean(formik.errors.brokenMidrib)}
              helperText={formik.touched.brokenMidrib && formik.errors.brokenMidrib}
              required
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <Tooltip title="Pelepah di Piringan (Rp/Piringan)">
              <div>
                <NumberFormat
                  customInput={TextField}
                  variant="outlined"
                  id={'midribOnThePlate'}
                  name={'midribOnThePlate'}
                  prefix="Rp. "
                  allowNegative={false}
                  value={formik?.values?.midribOnThePlate}
                  decimalSeparator=","
                  thousandSeparator="."
                  label={'Pelepah di Piringan (Rp/Piringan)'}
                  InputLabelProps={{ shrink: true }}
                  decimalScale={2}
                  isNumericString={true}
                  autoComplete="off"
                  placeholder={"Contoh Rp.15.000"}
                  onValueChange={val => formik.setFieldValue('midribOnThePlate', val.value)}
                  onBlur={formik.handleBlur}
                  error={formik.touched.midribOnThePlate && Boolean(formik.errors.midribOnThePlate)}
                  helperText={formik.touched.midribOnThePlate && formik.errors.midribOnThePlate}
                  required
                />
              </div>
            </Tooltip>
          </Grid>
          <Grid item xs={12} md={12}>
            <Typography variant='h3'>Potongan Mutu Buah</Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <NumberFormat
              customInput={TextField}
              variant="outlined"
              id={'rawFruit'}
              name={'rawFruit'}
              prefix="Rp. "
              allowNegative={false}
              value={formik?.values?.rawFruit}
              decimalSeparator=","
              thousandSeparator="."
              label={'Buah Mentah (Rp/Janjang)'}
              InputLabelProps={{ shrink: true }}
              decimalScale={2}
              isNumericString={true}
              autoComplete="off"
              placeholder={"Contoh Rp.15.000"}
              onValueChange={val => formik.setFieldValue('rawFruit', val.value)}
              onBlur={formik.handleBlur}
              error={formik.touched.rawFruit && Boolean(formik.errors.rawFruit)}
              helperText={formik.touched.rawFruit && formik.errors.rawFruit}
              required
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <NumberFormat
              customInput={TextField}
              variant="outlined"
              id={'rottenFruit'}
              name={'rottenFruit'}
              prefix="Rp. "
              allowNegative={false}
              value={formik?.values?.rottenFruit}
              decimalSeparator=","
              thousandSeparator="."
              label={'Buah Busuk (Rp/Kg)'}
              InputLabelProps={{ shrink: true }}
              decimalScale={2}
              isNumericString={true}
              autoComplete="off"
              placeholder={"Contoh Rp.15.000"}
              onValueChange={val => formik.setFieldValue('rottenFruit', val.value)}
              onBlur={formik.handleBlur}
              error={formik.touched.rottenFruit && Boolean(formik.errors.rottenFruit)}
              helperText={formik.touched.rottenFruit && formik.errors.rottenFruit}
              required
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <NumberFormat
              customInput={TextField}
              variant="outlined"
              id={'overRipeFruit'}
              name={'overRipeFruit'}
              prefix="Rp. "
              allowNegative={false}
              value={formik?.values?.overRipeFruit}
              decimalSeparator=","
              thousandSeparator="."
              label={'Buah Lewat Matang (Rp/Janjang)'}
              InputLabelProps={{ shrink: true }}
              decimalScale={2}
              isNumericString={true}
              autoComplete="off"
              placeholder={"Contoh Rp.15.000"}
              onValueChange={val => formik.setFieldValue('overRipeFruit', val.value)}
              onBlur={formik.handleBlur}
              error={formik.touched.overRipeFruit && Boolean(formik.errors.overRipeFruit)}
              helperText={formik.touched.overRipeFruit && formik.errors.overRipeFruit}
              required
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <NumberFormat
              customInput={TextField}
              variant="outlined"
              id={'longHandle'}
              name={'longHandle'}
              prefix="Rp. "
              allowNegative={false}
              value={formik?.values?.longHandle}
              decimalSeparator=","
              thousandSeparator="."
              label={'Gagang Panjang (Rp/Janjang)'}
              InputLabelProps={{ shrink: true }}
              decimalScale={2}
              isNumericString={true}
              autoComplete="off"
              placeholder={"Contoh Rp.15.000"}
              onValueChange={val => formik.setFieldValue('longHandle', val.value)}
              onBlur={formik.handleBlur}
              error={formik.touched.longHandle && Boolean(formik.errors.longHandle)}
              helperText={formik.touched.longHandle && formik.errors.longHandle}
              required
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <Tooltip title="Brondolan Tidak Dikutip (Rp/Piringan)">
              <div>
                <NumberFormat
                  customInput={TextField}
                  variant="outlined"
                  id={'looseFruitNotTaken'}
                  name={'looseFruitNotTaken'}
                  prefix="Rp. "
                  allowNegative={false}
                  value={formik?.values?.looseFruitNotTaken}
                  decimalSeparator=","
                  thousandSeparator="."
                  label={'Brondolan Tidak Dikutip (Rp/Piringan)'}
                  InputLabelProps={{ shrink: true }}
                  decimalScale={2}
                  isNumericString={true}
                  autoComplete="off"
                  placeholder={"Contoh Rp.15.000"}
                  onValueChange={val => formik.setFieldValue('looseFruitNotTaken', val.value)}
                  onBlur={formik.handleBlur}
                  error={formik.touched.looseFruitNotTaken && Boolean(formik.errors.looseFruitNotTaken)}
                  helperText={formik.touched.looseFruitNotTaken && formik.errors.looseFruitNotTaken}
                  required
                />
              </div>
            </Tooltip>
          </Grid>
        </Grid>
        <button type={'submit'} ref={buttonRef} className={'hidden'}>Submit</button>
      </form>
    </MainDialog>
  )

}

export default CreateOrEditKHLKHTDialog