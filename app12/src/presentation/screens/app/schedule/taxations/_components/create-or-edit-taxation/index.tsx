import { ComponentProps } from "@app/model/ComponentProps";
import { TaxationFormData, TaxationListType } from "@app/model/Taxation"
import SelectBox from "@components/select-box"
import TextField from "@mui/material/TextField"
import Grid from "@mui/material/Grid";
import { Form, Formik, FormikHelpers, } from 'formik'
import * as Yup from 'yup'
import React, { useRef, useState } from 'react'
import { HTTPErrorType } from '@app/model/ResponseType'
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import { useDivisionOptions } from "@domain/redux/e-plantation/division/hook"
import { useBlockOptions, useHarvestChapelOptions } from "@domain/redux/e-plantation/block/hook";
import MainDialog, { MainDialogProps } from "@components/main-dialog";
import MobileDatePicker from '@mui/lab/MobileDatePicker'
import LocalizationProvider from '@mui/lab/LocalizationProvider'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import { useSubCalculationOptions } from '@domain/redux/e-plantation/taxation/hook'
import isUndefined from "lodash/isUndefined";
import isNaN from 'lodash/isNaN'
import toNumber from 'lodash/toNumber'
import CircularProgress from '@mui/material/CircularProgress'
import { Theme } from '@mui/material/styles'
import { makeStyles } from '@mui/styles'
import ConfirmationDialog from '@components/confirmation-dialog'
import { parseInt } from "lodash";
import { formatDateFromString, getDateTimeArrayIndo, fixedIntoThreeNumbers, fixedTwoNum } from '@app/presentation/utils/data'
import { useSelector } from "react-redux";
import { RootState } from "@domain/redux/store";
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

export interface CreateOrEditTaxationDialogProps extends ComponentProps {
  isEdit?: boolean
  isDetail?: boolean
  initEditValue?: TaxationListType
  openCloseState: MainDialogProps['openCloseState']
  callback?: () => void
  akpId?: string
}

const useStyles = makeStyles((theme: Theme) => ({
  customDisable: {
    "& .MuiOutlinedInput-root": {
      color: '#515151',
      background: "#E5E5E5",
    },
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
    },
    // backgroundColor: '#E5E5E5'
  },
  customLoaderHideArrowSelect: {
    "& .MuiSvgIcon-root-MuiSelect-icon": {
      visibility: 'hidden'
    },
  },
  customLoaderHide: {
    "& .MuiSvgIcon-root": {
      display: "none !important"
    },
  }
}));


const CreateOrEditTaxationDialog: React.FC<CreateOrEditTaxationDialogProps> = ({ db, dispatch, isEdit, isDetail, initEditValue, ...props }) => {
  const classes = useStyles();
  const statusNetwork = networkStatus()
  const buttonRef = useRef<HTMLButtonElement>(null)
  const digitsOnly = (value: string) => /^\d*[.{1}\d*]\d*$/.test(value) || value.length === 0
  const q = props.router?.query as { divisionId: string, dateHarvest: string }
  const month = (q?.dateHarvest === undefined || q?.dateHarvest === null) ? '' : q?.dateHarvest?.split('-')[1]
  const dateHvst = (q?.dateHarvest === undefined || q?.dateHarvest === null) ? '' : q?.dateHarvest?.split('-')[2]
  const year = (q?.dateHarvest === undefined || q?.dateHarvest === null) ? '' : q?.dateHarvest?.split('-')[0]
  const { data, loading } = db.ePlantation?.taxation?.realizationHa
  const [disableBtn, setDisableBtn] = useState(false)

  const initialValue: TaxationFormData = {
    akpId: initEditValue?.id || '',
    blockId: initEditValue?.block?.id || '',
    division: initEditValue?.block?.division?.id || '',
    organization: initEditValue?.block?.division?.organization?.id || '',
    harvestChapel: initEditValue?.block?.harvestChapel || '',
    akpPercent: initEditValue?.akpPercent,
    sph: initEditValue?.sph,
    totalHectares: initEditValue?.block?.blockArea,
    haRealization: data?.haRealization,
    hectareRestOfToday: initEditValue?.taxation?.hectareRestOfToday,
    hectareRestOfTommorow: isEdit ? initEditValue?.taxation?.hectareRestOfTommorow : 0,
    ripeFruit: isEdit ? initEditValue?.taxation?.ripeFruit : (initEditValue?.sph! * (initEditValue?.akpPercent! / 100) * initEditValue?.block?.blockArea!),
    bjr: initEditValue?.taxation?.bjr,
    kilogram: initEditValue?.taxation?.kilogram,
    calculationReference: initEditValue?.taxation?.calculationReference || '',
    numberOfEmployees: initEditValue?.taxation?.numberOfEmployees,
    kilogramPerHk: initEditValue?.taxation?.kilogramPerHk,
    harvestDate: initEditValue?.harvestDate,
    dateTxt: initEditValue?.taxation?.date ? initEditValue?.taxation?.date : initEditValue?.harvestDate,
  }
  const ValidationSchema = Yup.object({
    organization: Yup.string().required('Organisasi tidak boleh kosong'),
    division: Yup.string().required('Divisi tidak boleh kosong'),
    blockId: Yup.string().required('Blok tidak boleh kosong'),
    harvestChapel: Yup.string().required('Kapel Panen tidak boleh kosong'),
    akpPercent: Yup.string().required('Persentase AKP tidak boleh kosong').nullable(),
    sph: Yup.string().required('SPH tidak boleh kosong'),
    haRealization: Yup.number().required('Realisasi Ha tidak boleh kosong').typeError('Realisasi Ha tidak boleh kosong'),
    harvestDate: Yup.date().nullable().required('Tanggal tidak boleh kosong'),
    totalHectares: Yup.number().typeError('Total Hektar tidak boleh kosong').required("Total Hektar tidak boleh kosong").min(0, "Total Hektar tidak boleh kurang dari 0").nullable(),
    hectareRestOfToday: Yup.number().typeError('Ha Sisa Hari ini tidak boleh kosong').required('Ha Sisa Hari ini tidak boleh kosong').min(0, "Ha Sisa Hari ini tidak boleh kurang dari 0").nullable(),
    hectareRestOfTommorow: Yup.number().required('Ha Esok Hari tidak boleh kosong').min(0, 'Ha Esok Hari tidak boleh kurang dari 0')?.typeError("Ha Esok Hari tidak boleh kurang dari 0"),
    ripeFruit: Yup.number().required('Janjang Masak tidak boleh kosong').min(0, 'Janjang Masak tidak boleh kosong').typeError('Janjang Masak tidak boleh kosong').nullable(),
    bjr: Yup.number().typeError('BJR tidak boleh kosong').required("BJR tidak boleh kosong").min(0, "BJR tidak boleh kurang dari 0").nullable(),
    kilogram: Yup
      .number()
      .required("Kilogram tidak boleh kosong")
      .min(0, "Kilogram tidak boleh kurang dari 0")
      .test("Min 0", "Kilogram tidak boleh kurang dari 0", (value) => value! >= 0)
      .typeError('Kilogram tidak boleh kosong').nullable(),
    calculationReference: Yup.string().required('Acuan Hitung tidak boleh kosong'),
    numberOfEmployees: Yup.number().when('calculationReference', {
      is: (value: string | undefined | any) => value === 'Kilogram/HK',
      then: Yup.number().notRequired(),
      otherwise: Yup.number()
        .typeError('Jumlah HK tidak boleh kosong')
        .required('Jumlah HK tidak boleh kosong')
        .min(0, 'Jumlah HK tidak boleh kurang dari 0')
        .test('0', "Jumlah HK tidak boleh kurang dari 0", value => (value || 0) > 0),
    }),
    // .test('digit only', "Jumlah HK tidak boleh desimal", (value) => /^\d+$/.test(value)),
    kilogramPerHk: Yup.number().when('calculationReference', {
      is: (value: string | undefined | any) => value !== 'Kilogram/HK',
      then: Yup.number().notRequired(),
      otherwise: Yup.number()
        .typeError('Kilogram per HK tidak boleh kosong')
        .required('Kilogram per HK tidak boleh kosong')
        .min(0, 'Kilogram per HK tidak boleh kurang dari 0')
        .test("Min 0", "Kilogram per HK tidak boleh kurang dari 0", (value) => (value || 0) > 0)
    })
  })
  // const month = (initialValue.dateTxt == null || initialValue.dateTxt == undefined) ? '' : initialValue.dateTxt.split('-')[1]
  // const dateHvst = (initialValue.dateTxt == null || initialValue.dateTxt == undefined) ? '' : initialValue.dateTxt.split('-')[2]
  // const year = (initialValue.dateTxt == null || initialValue.dateTxt == undefined) ? '' : initialValue.dateTxt.split('-')[0]
  const openCloseState = props.openCloseState
  const [open, setOpenDialog] = openCloseState
  const title = isEdit ? 'Ubah Taksasi' : 'Lengkapi Taksasi'
  const submitButtonLabel = title
  const [selectedOrganization, selectOrganization] = useState(initialValue.organization)
  const [selectedDivision, selectDivision] = useState(initialValue.division)
  const [selectedBlockId, selectBlockId] = useState(initialValue.blockId)
  const [selectTaxationDate, setSelectTaxationDate] = useState<Date | null>(new Date(`${month}/${dateHvst}/${year}`))
  const organizationOptions = useOrganizationOptions({})
  const harvestChapelOptions = useHarvestChapelOptions()

  const divisionOptions = useDivisionOptions({ organization: selectedOrganization })
  const blockOptions = useBlockOptions({ division: selectedDivision })
  const [error, setError] = useState(false)
  const createError: HTTPErrorType = db.ePlantation.taxation.createStatus.error
  const editError: HTTPErrorType = db.ePlantation.taxation.updateStatus.error
  const [dateOpen, setDateOpen] = useState(false);
  const [success, setSuccess] = useState(false)
  const loadingTaxationDetail = useSelector((state: RootState) => state.ePlantation.taxation.taxationDetail.loading)
  const subCalculationOptions = useSubCalculationOptions()
  const handleCloseDialog = () => {
    setOpenDialog(false)
    dispatch.ePlantation.taxation.clearStateCreateTaxation()
    dispatch.ePlantation.taxation.clearStateUpdateTaxation()
  }

  const handleCreateTaxation = async (values: TaxationFormData, actions: FormikHelpers<TaxationFormData>) => {
    try {
      const akpPer100 = values.akpPercent === undefined ? 0 : values.akpPercent / 100
      const payloadKilogramPerHK = typeof values.kilogramPerHk === 'string' ? toNumber(values.kilogramPerHk) : values.kilogramPerHk
      const payloadhectareRestOfToday = typeof values.hectareRestOfToday === 'string' ? toNumber(values.hectareRestOfToday) : values.hectareRestOfToday
      const payloadBJR = typeof values.bjr === 'string' ? toNumber(values.bjr) : values.bjr
      const payloadCreateTaxation: TaxationFormData = {
        akpId: values.akpId,
        date: values?.dateTxt ? new Date(values?.dateTxt)?.toJSON()?.split("T")[0] : '',
        harvestChapel: values.harvestChapel,
        akpPercent: akpPer100,
        sph: values.sph,
        hectareRestOfToday: payloadhectareRestOfToday,
        hectareRestOfTommorow: values.hectareRestOfTommorow,
        haRealization: values?.haRealization,
        totalHectares: values.totalHectares,
        ripeFruit: values.ripeFruit,
        bjr: payloadBJR,
        kilogram: values.kilogram,
        calculationReference: values.calculationReference,
        numberOfEmployees: values.numberOfEmployees,
        kilogramPerHk: payloadKilogramPerHK,
      }
      await dispatch.ePlantation.taxation.createTaxation(payloadCreateTaxation).unwrap()
      setDisableBtn(true)
      setSuccess(true)
      actions.resetForm()
    } catch (e) {
      setError(true)
      setDisableBtn(false)
    }
  }

  const handleEditTaxation = async (values: TaxationFormData, actions: FormikHelpers<TaxationFormData>) => {
    try {
      const akpPer100 = values.akpPercent === undefined ? 0 : values.akpPercent / 100
      const payloadKilogramPerHK = typeof values.kilogramPerHk === 'string' ? toNumber(values.kilogramPerHk) : values.kilogramPerHk
      const payloadhectareRestOfToday = typeof values.hectareRestOfToday === 'string' ? toNumber(values.hectareRestOfToday) : values.hectareRestOfToday
      const payloadBJR = typeof values.bjr === 'string' ? toNumber(values.bjr) : values.bjr
      const palyloadEditTaxation: TaxationFormData = {
        akpId: values.akpId,
        date: values?.dateTxt ? new Date(values?.dateTxt)?.toJSON()?.split("T")[0] : '',
        harvestChapel: values.harvestChapel,
        akpPercent: akpPer100,
        sph: values.sph,
        hectareRestOfToday: payloadhectareRestOfToday,
        hectareRestOfTommorow: values.hectareRestOfTommorow,
        totalHectares: values.totalHectares,
        haRealization: values?.haRealization,
        ripeFruit: values.ripeFruit,
        bjr: payloadBJR,
        kilogram: values.kilogram,
        calculationReference: values.calculationReference,
        numberOfEmployees: values.numberOfEmployees,
        kilogramPerHk: payloadKilogramPerHK
      }
      await dispatch.ePlantation.taxation.updateTaxation({ ...palyloadEditTaxation, id: initEditValue?.taxation?.id! }).unwrap()
      setDisableBtn(true)
      setSuccess(true)
      actions.resetForm()
    } catch (e) {
      setError(true)
      setDisableBtn(false)
    }
  }

  const handleSubmit = isEdit ? handleEditTaxation : handleCreateTaxation
  const dateTaxation = (selectTaxationDate === null || selectTaxationDate === undefined) ? '' : formatDateFromString(selectTaxationDate)
  const getTaxation = async (date: string | undefined | null, akpId: string | undefined | null) => {
    await dispatch.ePlantation.taxation.getRealization({ date: date!, akpId: akpId! })
  }

  function getMaxDate(harvesDate: Date) {
    if (harvesDate.getTime() < new Date().getTime()) {
      return new Date()
    } else {
      return harvesDate
    }
  }

  React.useEffect(() => {
    if (selectTaxationDate !== null && dateTaxation !== '' && props.akpId !== '' && props.akpId !== null && props.akpId !== undefined) {
      getTaxation(dateTaxation, props.akpId)
    }
  }, [selectTaxationDate, props.akpId])

  return (
    <>
      <Formik
        initialValues={initialValue}
        onSubmit={handleSubmit}
        validationSchema={ValidationSchema}
        enableReinitialize
      >
        {({ values, errors, setFieldValue, ...formikProps }) => {
          return (
            <MainDialog
              maxWidth="md"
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
                id={`${isEdit ? ' edit' : 'create'} - taksasi - form`}
                aria-label={'form'}
                noValidate
              >
                <Grid container spacing={3}>
                  <Grid item xs={12} md={4}>
                    <SelectBox
                      id={'organization'}
                      label={"Organisasi"}
                      disabled
                      className={classes.customDisable}
                      options={organizationOptions}
                      value={values.organization}
                      onSelect={formikProps.handleChange}
                      onChange={(event) => {
                        const value = event.target.value as string
                        if (value !== selectedOrganization) {
                          formikProps.setValues({
                            ...values,
                            organization: value,
                            division: '',
                            blockId: ''
                          })
                          selectOrganization(value)
                          selectDivision('')
                          selectBlockId('')
                        }
                      }}
                      onBlur={formikProps.handleBlur}
                      required
                      error={formikProps.touched.organization && Boolean(errors.organization)}
                      helperText={formikProps.touched.organization && errors.organization}
                    />
                  </Grid>
                  <Grid
                    item xs={12} md={4}
                  >
                    <SelectBox
                      required
                      id={'division'}
                      name={'division'}
                      disabled={!Boolean(selectedOrganization) || isDetail}
                      className={classes.customDisable}
                      value={values.division}
                      onChange={(event) => {
                        formikProps.handleChange(event)
                        selectDivision(event.target.value as string)
                        if (isEdit) {
                          formikProps.setValues({
                            ...values,
                            blockId: ''
                          })
                        }
                      }}
                      label={'Divisi'}
                      options={divisionOptions}
                      helperText={
                        formikProps.touched.division && errors.division
                      }
                      onBlur={formikProps.handleChange}
                      error={
                        formikProps.touched.division && Boolean(errors.division)
                      }
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <SelectBox
                      required
                      id={'blockId'}
                      name={'blockId'}
                      disabled={!Boolean(selectedDivision) || isDetail}
                      className={classes.customDisable}
                      value={values.blockId}
                      onChange={(event, elm) => {
                        formikProps.handleChange(event)
                        selectBlockId(event.target.value as string)
                      }}
                      label={'Blok'}
                      options={blockOptions}
                      placeholder={'Blok A1'}
                      helperText={formikProps.touched.blockId && errors.blockId}
                      onBlur={formikProps.handleChange}
                      error={
                        formikProps.touched.blockId && Boolean(errors.blockId)
                      }
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth={true}
                      id={`harvestDate`}
                      name={`harvestDate`}
                      placeholder={'Pilih Tanggal Panen'}
                      label={'Tanggal Panen'}
                      InputLabelProps={{ shrink: true }}
                      type={"text"}
                      className={classes?.customDisable}
                      value={values?.harvestDate ? `${getDateTimeArrayIndo(values?.harvestDate)[0]} ${getDateTimeArrayIndo(values?.harvestDate)[1]}` : ''}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.harvestDate && Boolean(errors.harvestDate)}
                      helperText={formikProps.touched.harvestDate && errors.harvestDate}
                      required
                      disabled
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    {Boolean(isEdit) ?
                      <TextField
                        fullWidth={true}
                        id={`dateTxt`}
                        name={`dateTxt`}
                        placeholder={'Pilih Tanggal Taksasi'}
                        label={'Tanggal Taksasi'}
                        InputLabelProps={{ shrink: true }}
                        type={"text"}
                        className={classes?.customDisable}
                        value={values?.dateTxt ? `${getDateTimeArrayIndo(values?.dateTxt)[0]} ${getDateTimeArrayIndo(values?.dateTxt)[1]}` : ''}
                        onChange={formikProps.handleChange}
                        onBlur={formikProps.handleBlur}
                        error={formikProps.touched.dateTxt && Boolean(errors.dateTxt)}
                        helperText={formikProps.touched.dateTxt && errors.dateTxt}
                        required
                        disabled
                      />
                      :
                      <LocalizationProvider dateAdapter={AdapterDateFns}>
                        <MobileDatePicker
                          label="Tanggal Taksasi"
                          inputFormat="dd/MM/yyyy"
                          onClose={() => setDateOpen(false)}
                          minDate={new Date(initEditValue?.harvestDate)}
                          maxDate={getMaxDate(new Date(initEditValue?.harvestDate))}
                          value={values.dateTxt}
                          disabled={Boolean(initEditValue?.taxation)}
                          onChange={(value) => {
                            if (value) {
                              formikProps.setValues({
                                ...values,
                                dateTxt: new Date(value),
                              })
                              setSelectTaxationDate(new Date(value))
                            }
                          }}
                          renderInput={(params) =>
                            <TextField
                              {...params}
                              onClick={() => setDateOpen(true)}
                              InputLabelProps={{ shrink: true }}
                              className={Boolean(initEditValue?.taxation) ? `${classes.customDisable}` : ''}
                              onBlur={formikProps.handleChange}
                              required
                            />}
                        />
                      </LocalizationProvider>
                    }
                  </Grid>
                  <Grid item md={4} xs={12}>
                    <SelectBox
                      required
                      disabled
                      className={classes.customDisable}
                      id={'harvestChapel'}
                      fullWidth={true}
                      options={harvestChapelOptions}
                      name={'harvestChapel'}
                      label={'Kapel Panen'}
                      placeholder={"Pilih Kapel Panen"}
                      value={values.harvestChapel}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.harvestChapel && Boolean(errors.harvestChapel)}
                      helperText={formikProps.touched.harvestChapel && errors.harvestChapel}
                    />

                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      id={'akpPercent'}
                      name={'akpPercent'}
                      label={'%AKP'}
                      type={'number'}
                      value={values?.akpPercent ? fixedIntoThreeNumbers(values.akpPercent) : 0}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.akpPercent && Boolean(errors.akpPercent)}
                      helperText={formikProps.touched.akpPercent && errors.akpPercent}
                      required
                      disabled
                      className={classes.customDisable}
                      InputLabelProps={{ shrink: true }}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      id={'sph'}
                      name={'sph'}
                      label={'SPH'}
                      type={'number'}
                      InputLabelProps={{ shrink: true }}
                      value={values?.sph ? fixedIntoThreeNumbers(values?.sph) : 0}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.sph && Boolean(errors.sph)}
                      helperText={formikProps.touched.sph && errors.sph}
                      required
                      className={classes.customDisable}
                      disabled
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      id={'hectareRestOfToday'}
                      name={'hectareRestOfToday'}
                      label={'Ha Hari ini'}
                      InputLabelProps={{ shrink: true }}
                      value={values.hectareRestOfToday}
                      type={'number'}
                      placeholder={'Contoh: 0'}
                      onChange={(event) => {
                        const value = event.target.value as string
                        const valueAkpPercent = values.akpPercent === undefined ? 1 : (values.akpPercent / 100)
                        const valuesTotalHectares = (values.totalHectares === null || values.totalHectares === undefined) ? 0 : values.totalHectares
                        const valueJumlahJenjang = (valueAkpPercent * valuesTotalHectares * values.sph!)
                        formikProps.setValues({
                          ...values,
                          hectareRestOfToday: value,
                          hectareRestOfTommorow: (values?.totalHectares || 0) - (((value === undefined || value == null || isNaN(toNumber(value))) ? 0 : toNumber(value)) + (values?.haRealization || 0))
                        })
                      }
                      }
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.hectareRestOfToday && Boolean(errors.hectareRestOfToday)}
                      helperText={formikProps.touched.hectareRestOfToday && errors.hectareRestOfToday}
                      required
                      // @ts-ignore
                      onWheel={event => event.target.blur()}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      id={'hectareRestOfTommorow'}
                      name={'hectareRestOfTommorow'}
                      label={'Ha Esok Hari'}
                      InputLabelProps={{ shrink: true }}
                      value={values.hectareRestOfTommorow ? fixedIntoThreeNumbers(values?.hectareRestOfTommorow) : 0}
                      type={'number'}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.hectareRestOfTommorow && Boolean(errors.hectareRestOfTommorow)}
                      helperText={formikProps.touched.hectareRestOfTommorow && errors.hectareRestOfTommorow}
                      required
                      className={classes.customDisable}
                      disabled
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      id={'haRealization'}
                      name={'haRealization'}
                      label={'Realisasi Ha'}
                      InputLabelProps={{ shrink: true }}
                      value={values.haRealization ? fixedIntoThreeNumbers(values?.haRealization) : 0}
                      type={'number'}
                      placeholder={'Contoh:0'}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.haRealization && Boolean(errors.haRealization)}
                      helperText={formikProps.touched.haRealization && errors.haRealization}
                      required
                      className={classes.customDisable}
                      disabled
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      id={'totalHectares'}
                      name={'totalHectares'}
                      label={'Total Ha'}
                      InputLabelProps={{ shrink: true }}
                      value={values.totalHectares ? fixedIntoThreeNumbers(values?.totalHectares) : 0}
                      type={'number'}
                      placeholder={'Contoh:0'}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.totalHectares && Boolean(errors.totalHectares)}
                      helperText={formikProps.touched.totalHectares && errors.totalHectares}
                      required
                      className={classes.customDisable}
                      disabled
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      id={'ripeFruit'}
                      name={'ripeFruit'}
                      label={'Janjang Masak (AKP x SPH x Total Ha)'}
                      InputLabelProps={{ shrink: true }}
                      value={values.ripeFruit ? fixedIntoThreeNumbers(values?.ripeFruit) : 0}
                      type={'number'}
                      placeholder={'Contoh:0'}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.ripeFruit && Boolean(errors.ripeFruit)}
                      helperText={formikProps.touched.ripeFruit && errors.ripeFruit}
                      required
                      className={classes.customDisable}
                      disabled
                    />
                  </Grid>

                  <Grid item xs={12} md={4}>
                    <TextField
                      id={'bjr'}
                      name={'bjr'}
                      label={'BJR'}
                      value={values.bjr}
                      type={'number'}
                      placeholder={'Contoh: 0'}
                      onChange={(event) => {
                        const value = event.target.value as string
                        const kgValue = (values?.ripeFruit || 0) * toNumber(value)
                        formikProps.setValues({
                          ...values,
                          bjr: value,
                          kilogram: kgValue,
                        })
                        if ((values.calculationReference === 'Jumlah Karyawan' || values.calculationReference === 'Kilogram/HK') && (values.numberOfEmployees)) {
                          const tempKilogramJanjang = (isUndefined(value) || isNaN(toNumber(value) || value === '')) ? (values.ripeFruit! * 0)?.toFixed(2) : (values.ripeFruit! * toNumber(value))?.toFixed(2)
                          const kilogramJanjang = isNaN(tempKilogramJanjang) ? (values?.ripeFruit! * toNumber(value))?.toFixed(2) : toNumber(tempKilogramJanjang)
                          const kilogramPerHk = ((values.numberOfEmployees === undefined || values.numberOfEmployees === 0 || values.numberOfEmployees === NaN) ? 0 : (toNumber(kilogramJanjang) / values.numberOfEmployees)?.toFixed(2))
                          setFieldValue('kilogramPerHk', kilogramPerHk)
                        }
                      }}
                      InputLabelProps={{ shrink: true }}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.bjr && Boolean(errors.bjr)}
                      helperText={formikProps.touched.bjr && errors.bjr}
                      required
                      // @ts-ignore
                      onWheel={event => event.target.blur()}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      id={'kilogram'}
                      name={'kilogram'}
                      label={'Kilogram [Janjang Masak X BJR]'}
                      placeholder={'Contoh: 0'}
                      InputLabelProps={{ shrink: true }}
                      value={values.kilogram?.toFixed(2)}
                      type={'number'}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.kilogram && Boolean(errors.kilogram)}
                      helperText={formikProps.touched.kilogram && errors.kilogram}
                      required
                      className={`${classes.customDisable}`}
                      disabled
                    />
                  </Grid>

                  <Grid item xs={12} md={4}>
                    <SelectBox
                      fullWidth
                      id={'calculationReference'}
                      name={'calculationReference'}
                      label={'Acuan Hitung'}
                      options={subCalculationOptions}
                      value={values.calculationReference}
                      placeholder="Pilih Acuan Hitung"
                      onChange={(event) => {
                        const value = event.target.value as string
                        formikProps.setValues({
                          ...values,
                          calculationReference: value,
                          numberOfEmployees: 0,
                          kilogramPerHk: 0
                        })
                      }}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.calculationReference && Boolean(errors.calculationReference)}
                      helperText={formikProps.touched.calculationReference && errors.calculationReference}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      id={'numberOfEmployees'}
                      name={'numberOfEmployees'}
                      label={'Jumlah HK'}
                      InputLabelProps={{ shrink: true }}
                      value={values.numberOfEmployees}
                      placeholder="Contoh: 1"
                      onChange={(event) => {
                        const value = event.target.value as string
                        formikProps.setValues({
                          ...values,
                          numberOfEmployees: value
                        })
                        if (values.kilogram && toNumber(value) >= 0) {
                          const tempKilogramJanjang = (isUndefined(value) || isNaN(toNumber(values.bjr) || values.bjr === '')) ? (values.ripeFruit! * 0)?.toFixed(2) : (values.ripeFruit! * toNumber(values.bjr))?.toFixed(2)
                          const kilogramJanjang = isNaN(tempKilogramJanjang) ? (values?.ripeFruit! * toNumber(values.bjr))?.toFixed(2) : toNumber(tempKilogramJanjang)
                          const kilogramPerHk = ((values.numberOfEmployees === NaN || value === '0') ? 0 : (toNumber(kilogramJanjang) / toNumber(value))?.toFixed(2))
                          setFieldValue('kilogramPerHk', kilogramPerHk)
                        }
                      }}
                      type={'number'}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.numberOfEmployees && Boolean(errors.numberOfEmployees)}
                      helperText={formikProps.touched.numberOfEmployees && errors.numberOfEmployees}
                      required
                      disabled={values.calculationReference === "" ? true : values.calculationReference === "Kilogram/HK" ? true : false}
                      className={(values.calculationReference === "" ? true : values.calculationReference === "Kilogram/HK" ? true : false) ? `${classes.customDisable}` : ``}
                      // @ts-ignore
                      onWheel={event => event.target.blur()}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      id={'kilogramPerHk'}
                      name={'kilogramPerHk'}
                      label={'Kilogram/HK'}
                      InputLabelProps={{ shrink: true }}
                      value={values.kilogramPerHk}
                      onChange={(event) => {
                        const value = event.target.value as string
                        formikProps.setValues({
                          ...values,
                          kilogramPerHk: value
                        })
                        if (values.kilogram && (toNumber(value) >= 0 && !isNaN(toNumber(value)))) {
                          const tempKilogramJanjang = (isUndefined(value) || isNaN(toNumber(values.bjr) || values.bjr === '')) ? (values.ripeFruit! * 0)?.toFixed(2) : (values.ripeFruit! * toNumber(values.bjr))?.toFixed(2)
                          const kilogramJanjang: any = isNaN(tempKilogramJanjang) ? (values?.ripeFruit! * toNumber(values.bjr))?.toFixed(2) : toNumber(tempKilogramJanjang)
                          const roundKiloHK = fixedTwoNum(parseInt(kilogramJanjang) / toNumber(value))
                          const kiloHK = (value === '0' || values.kilogramPerHk === NaN || values.kilogramPerHk === undefined) ? 0 : roundKiloHK
                          setFieldValue('numberOfEmployees', kiloHK)
                        }
                      }}
                      type={'number'}
                      onBlur={formikProps.handleBlur}
                      placeholder="Contoh: 0"
                      error={formikProps.touched.kilogramPerHk && Boolean(errors.kilogramPerHk)}
                      helperText={formikProps.touched.kilogramPerHk && errors.kilogramPerHk}
                      disabled={values.calculationReference === "" ? true : values.calculationReference === "Jumlah Karyawan" ? true : false}
                      className={(values.calculationReference === "" ? true : values.calculationReference === "Jumlah Karyawan" ? true : false) ? `${classes.customDisable}` : ``}
                      required
                      // @ts-ignore
                      onWheel={event => event.target.blur()}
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
            variant={'error'}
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

export default CreateOrEditTaxationDialog