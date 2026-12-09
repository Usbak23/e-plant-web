import React, { useEffect, useRef, useState } from 'react'
import { ComponentProps } from '@app/model/ComponentProps'
import { PmaFormData, PmaFormEditData } from '@app/model/Pma'
import MainDialog, { MainDialogProps } from '@app/presentation/components/main-dialog'
import SelectBox from '@app/presentation/components/select-box'
import TextField from '@mui/material/TextField'
import Grid from '@mui/material/Grid'
import Paper from '@mui/material/Paper'
import Box from '@mui/material/Box'
import { FieldArray, Form, Formik, FormikHelpers } from 'formik'
import * as Yup from 'yup'
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import { useDivisionOptions } from '@domain/redux/e-plantation/division/hook'
import Button from '@mui/material/Button'
import LocalizationProvider from '@mui/lab/LocalizationProvider'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import MobileDatePicker from '@mui/lab/MobileDatePicker'
import InputAdornment from "@mui/material/InputAdornment";
import TodayIcon from '@mui/icons-material/Today'
import { useEmployeeOptions, useEmployeeOptionsAutobox } from '@domain/redux/e-plantation/employee/hook'
import { useBlockOptions } from '@domain/redux/e-plantation/block/hook'
import IconButton from '@mui/material/IconButton'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import ConfirmationDialog from '@components/confirmation-dialog'
import { HTTPErrorType } from '@app/model/ResponseType'
import Autocomplete from '@mui/material/Autocomplete'
import { Theme } from '@mui/material/styles'
import makeStyles from '@mui/styles/makeStyles'
import CircularProgress from '@mui/material/CircularProgress'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'
import { toNumber } from 'lodash'
import { fixedIntoThreeNumbers } from '@app/presentation/utils/data'
import { Typography } from '@mui/material'

const useStyles = makeStyles((theme: Theme) => ({
  iconInCard: {
    color: '#FFF',
    borderRadius: 10,
    marginLeft: 4,
    backgroundColor: '#24272B',
    '&:hover': {
      background: "#24272B"
    }
  },
  customDisable: {
    "& .MuiOutlinedInput-root": {
      color: '#515151',
      background: "#E5E5E5",
    },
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
}))

export interface CreateOrEditPMADialogProps extends ComponentProps {
  isEdit?: boolean
  isDetail?: boolean
  initEditValue?: any
  openCloseState: Pick<MainDialogProps, 'openCloseState'>['openCloseState']
  callback?: () => void
}

const CreateOrEditPMADialog: React.FC<CreateOrEditPMADialogProps> = ({ initEditValue, isEdit, isDetail, db, router, dispatch, ...props }) => {
  const statusNetwork = networkStatus()
  const q = router.query as { divisionId: string, datePMA: string, foremanId: string }
  const dataDetailDivision = db.ePlantation.division.divisionDetail.data
  const createError = db.ePlantation.pma.createStatus.error as HTTPErrorType
  const editError = db.ePlantation.pma.updateStatus.error as HTTPErrorType
  const org = dataDetailDivision?.organization?.id
  const [selectEmployee, setSelectEmployee] = useState<any>(null)
  const employeeEdit = initEditValue && [{
    blockId: initEditValue.block?.id,
    plantingYear: initEditValue?.plantingYear || '',
    ancak: initEditValue?.ancak || 0,
    checkedTree: initEditValue?.checkedTree || 0,
    notHarvestFruit: initEditValue?.notHarvestFruit || 0,
    sunFruit: initEditValue?.sunFruit || 0,
    looseOnPlateAndPikul: initEditValue?.looseOnPlateAndPikul || 0,
    looseOnTph: initEditValue?.looseOnTph || 0,
    brokenMidrib: initEditValue?.brokenMidrib || 0,
    onPlateMidrib: initEditValue?.onPlateMidrib || 0,
    remainingFruitTree: initEditValue?.remainingFruitTree || 0,
    brondolanEachTree: initEditValue?.brondolanEachTree || 0,
  }]
  const initialValue: PmaFormData = {
    divisionId: q?.divisionId || dataDetailDivision?.id,
    date: new Date(q?.datePMA) || '',
    datePma: q?.datePMA || '',
    userId: initEditValue?.user?.id || '',
    foremanId: initEditValue?.pma?.foremanPma?.id || q?.foremanId,
    employee: employeeEdit || [],
  }
  const validationSchema = Yup.object({
    divisionId: Yup.string().required('Divisi tidak boleh kosong'),
    foremanId: Yup.string().required('Mandor tidak boleh kosong'),
    userId: Yup.string().required('Nama Karyawan tidak boleh kosong'),
    datePma: Yup.string().nullable().required('Tanggal tidak boleh kosong'),
    employee: Yup.array().min(1, "Minimal memiliki 1 daftar Blok").of(
      Yup.object().shape({
        blockId: Yup.string().required('Blok tidak boleh kosong'),
        plantingYear: Yup.string().required('Tahun Tanam tidak boleh kosong').typeError('Pilih Tahun Tanam dengan beanr'),
        ancak: Yup.number().moreThan(0, 'Harus lebih dari 0').required('Ancak tidak boleh kosong'),
        checkedTree: Yup.number().moreThan(0, 'Pokok diperiksa harus lebih dari 0').required('Pokok diperiksa tidak boleh kosong'),
        notHarvestFruit: Yup.number().min(0, 'Tidak Dipanen minimal 0').notRequired(),
        sunFruit: Yup.number().min(0, 'Matahari minimal 0').notRequired(),
        looseOnPlateAndPikul: Yup.number().min(0, 'Di Piringan dan Pasar Pikul minimal 0').notRequired(),
        looseOnTph: Yup.number().min(0, 'Di TPH minimal 0').notRequired(),
        brokenMidrib: Yup.number().min(0, 'Sengkleh minimal 0').notRequired(),
        onPlateMidrib: Yup.number().min(0, 'Di Piringan minimal 0').notRequired(),
        remainingFruitTree: Yup.number().min(0, 'Buah Tinggal per Pokok (Janjang/Pokok)').notRequired(),
        brondolanEachTree: Yup.number().min(0, 'Brondolan per Pokok (Butir/Pokok)').notRequired()
      }).required('Blok tidak boleh kosong')
    )
  })
  const handleCloseDialog = () => {
    setOpenDialog(false)
    dispatch.ePlantation.pma.clearStateCreatePma()
    dispatch.ePlantation.pma.clearStateUpdatePma()
  }
  const [error, setError] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleEditPMA = async (values: PmaFormData, actions: FormikHelpers<PmaFormData>) => {
    try {
      const tempEditPayload: PmaFormEditData = {}
      values.employee?.map((e) => {
        tempEditPayload.userId = values.userId
        tempEditPayload.blockId = e.blockId
        tempEditPayload.ancak = toNumber(e?.ancak)
        tempEditPayload.notHarvestFruit = toNumber(e?.notHarvestFruit)
        tempEditPayload.sunFruit = toNumber(e?.sunFruit)
        tempEditPayload.looseOnPlateAndPikul = toNumber(e?.looseOnPlateAndPikul)
        tempEditPayload.looseOnTph = toNumber(e?.looseOnTph)
        tempEditPayload.brokenMidrib = toNumber(e?.brokenMidrib)
        tempEditPayload.onPlateMidrib = toNumber(e?.onPlateMidrib)
        tempEditPayload.checkedTree = toNumber(e?.checkedTree)
        tempEditPayload.remainingFruitTree = toNumber(e?.remainingFruitTree)
        tempEditPayload.brondolanEachTree = toNumber(e?.brondolanEachTree)
        tempEditPayload.plantingYear = e?.plantingYear || ''
        return tempEditPayload
      })
      await dispatch.ePlantation.pma.updatePma({ ...tempEditPayload, id: initEditValue?.id! }).unwrap()
      setSuccess(true)
      actions.resetForm()
    } catch (e) {
      setError(true)
    }
  }


  const handleCreatePMA = async (values: PmaFormData, actions: FormikHelpers<PmaFormData>) => {
    try {
      const q = router.query as { divisionId: string, datePMA: string, foremanId: string }
      if (values) {
        const payloadEmployee = values?.employee?.map((e) => {
          const tempPayload: any = {}
          tempPayload.userId = values?.userId
          tempPayload.blockId = e?.blockId
          tempPayload.ancak = toNumber(e?.ancak)
          tempPayload.notHarvestFruit = toNumber(e?.notHarvestFruit)
          tempPayload.sunFruit = toNumber(e?.sunFruit)
          tempPayload.looseOnPlateAndPikul = toNumber(e?.looseOnPlateAndPikul)
          tempPayload.looseOnTph = toNumber(e?.looseOnTph)
          tempPayload.brokenMidrib = toNumber(e?.brokenMidrib)
          tempPayload.onPlateMidrib = toNumber(e?.onPlateMidrib)
          tempPayload.checkedTree = toNumber(e?.checkedTree)
          tempPayload.remainingFruitTree = toNumber(e?.remainingFruitTree)
          tempPayload.brondolanEachTree = toNumber(e?.brondolanEachTree)
          tempPayload.plantingYear = e?.plantingYear
          return tempPayload
        })
        const payload: PmaFormData = {
          datePma: q?.datePMA,
          divisionId: values.divisionId,
          foremanId: q?.foremanId,
          employee: payloadEmployee
        }
        await dispatch.ePlantation.pma.createPma(payload).unwrap()
        setSuccess(true)
        setSelectEmployee(null)
        actions.resetForm()
      }
    } catch (e) {
      setError(true)
    }
  }

  const openCloseState = props.openCloseState
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [open, setOpenDialog] = openCloseState
  const title = isEdit ? 'Ubah PMA' : 'Tambah PMA'
  const submitButtonLabel = title
  const handleSubmit = isEdit ? handleEditPMA : handleCreatePMA
  const organizationOptions = useOrganizationOptions({})
  const employeeOptions = useEmployeeOptionsAutobox({ division: q.divisionId })
  const employeeSelectOption = useEmployeeOptions({})
  const blockOptions = useBlockOptions({ division: q?.divisionId })

  const getPlantingYearOptions = (blockId: string) => {
    //@ts-ignore
    const found = blockOptions?.find((b) => b?.value == blockId)?.plantingYear || []
    if (Array.isArray(found)) {
      return found.map(e => {
        return {
          id: e,
          value: e,
          displayValue: e
        }
      })
    }
    return []
  }


  const divisionOptions = useDivisionOptions({ organization: '' })
  const classes = useStyles()
  useEffect(() => {
    if (initEditValue) {
      setSelectEmployee({
        ...selectEmployee,
        id: initEditValue?.user?.id,
        label: `${initEditValue?.user?.name} - ${initEditValue?.user?.nip}`,
        value: initEditValue?.user?.id
      })
    }
  }, [initEditValue, q.divisionId])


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
              closeButtonProps={{
                onClick: () => {
                  handleCloseDialog()
                  formikProps.resetForm()
                  setSelectEmployee(null)
                }
              }}
              submitButtonProps={{
                disabled: formikProps.isSubmitting,
                startIcon: formikProps.isSubmitting ? <CircularProgress size={20} /> : <></>
              }}
            >
              <Form
                id={`${isEdit ? 'edit' : 'create'}-pma-form`}
                aria-label={'form'}
                noValidate
              >
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      required
                      id={'organizationId'}
                      disabled
                      className={classes.customDisable}
                      name={'organizationId'}
                      onChange={formikProps.handleChange}
                      value={org}
                      label={'Organisasi'}
                      options={organizationOptions}
                      placeholder={'Pilih Organisasi'}
                      onBlur={formikProps.handleChange}
                      helperText={
                        formikProps.touched.organizationId && errors.organizationId
                      }
                      error={
                        formikProps.touched.organizationId &&
                        Boolean(errors.organizationId)
                      }
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'divisionId'}
                      name={'divisionId'}
                      label={'Divisi'}
                      disabled
                      value={values.divisionId!}
                      className={classes.customDisable}
                      options={divisionOptions}
                      onChange={formikProps.handleChange}
                      placeholder={'Pilih Divisi'}
                      onBlur={formikProps.handleBlur}
                      onSelect={formikProps.handleChange}
                      required
                      helperText={
                        formikProps.touched.divisionId && errors.divisionId
                      }
                      error={
                        formikProps.touched.divisionId &&
                        Boolean(errors.divisionId)
                      }
                    />
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                      <MobileDatePicker
                        label="Tanggal"
                        value={values.date}
                        disabled
                        onChange={(newValue) => {
                          if (newValue) {
                            setFieldValue("date", newValue)
                          }
                        }}
                        inputFormat="dd/MM/yyyy"
                        renderInput={(params) => <TextField
                          required
                          disabled
                          className={classes.customDisable}
                          name="date" {...params}
                          placeholder={'Pilih Tahun'}
                          InputLabelProps={{ shrink: true }}
                          helperText={
                            formikProps.touched.date && errors.date
                          }
                          InputProps={{
                            ...params.InputProps,
                            endAdornment: (
                              <InputAdornment position={'end'}>
                                <TodayIcon />
                              </InputAdornment>
                            )
                          }}
                          onBlur={formikProps.handleChange}
                          error={
                            formikProps.touched.date && Boolean(errors.date)
                          } />}
                      />
                    </LocalizationProvider>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={"foremanId"}
                      name={"foremanId"}
                      label={"Mandor"}
                      placeholder={"Dedi - 12345 - Mandor Panen"}
                      options={employeeSelectOption}
                      type={'text'}
                      value={values?.foremanId}
                      className={classes.customDisable}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.foremanId && Boolean(errors.foremanId)}
                      helperText={formikProps.touched.foremanId && errors.foremanId}
                      required
                      disabled
                    />
                  </Grid>
                  <Grid item xs={12} md={12}>
                    <Autocomplete
                      id={'userId'}
                      options={employeeOptions}
                      autoHighlight
                      getOptionLabel={(option) => `${option.label}`}
                      isOptionEqualToValue={(option, value) => option.id === value.id}
                      onChange={(e, newVal) => {
                        setFieldValue("userId", newVal?.id)
                        setSelectEmployee(newVal)
                      }}
                      value={selectEmployee}
                      renderInput={(params) =>
                        <TextField
                          {...params}
                          label={'Nama Karyawan'}
                          placeholder={'Pilih Karyawan'}
                          InputLabelProps={{ shrink: true }}
                          inputProps={{
                            ...params.inputProps,
                            autoComplete: 'off',
                          }}
                          disabled={Boolean(isEdit)}
                          className={(Boolean(isEdit)) ? `${classes.customDisable}` : ''}
                          onBlur={formikProps.handleBlur}
                          error={formikProps.touched.userId && Boolean(errors.userId)}
                          helperText={formikProps.touched.userId && errors.userId}
                          required
                        />}
                    />
                  </Grid>
                </Grid>
                {typeof errors.employee === "string" &&
                  <Grid item xs={12} md={12}>
                    <small style={{ color: "#E95675" }}>{typeof errors?.employee === "string" ? `*${errors?.employee}` : "" || ''}</small>
                  </Grid>
                }
                <Grid container spacing={3}>
                  <Grid item xs={12} md={12} sx={{ marginTop: 3 }}>
                    <FieldArray name="employee">
                      {({ insert, remove, push }) => (
                        <>
                          {!initEditValue &&
                            <Button
                              style={{ alignSelf: 'flex-start', marginBottom: '20px' }}
                              onClick={() => push({
                                blockId: '',
                                plantingYear: '',
                                ancak: 0,
                                checkedTree: 0,
                                notHarvestFruit: 0,
                                sunFruit: 0,
                                looseOnPlateAndPikul: 0,
                                looseOnTph: 0,
                                brokenMidrib: 0,
                                onPlateMidrib: 0,
                                remainingFruitTree: 0,
                                brondolanEachTree: 0,
                              })}
                            >
                              Tambah Blok
                            </Button>
                          }
                          {
                            values.employee?.map((e, index) => {
                              return (
                                <Grid item xs={12} md={12} key={index}>
                                  <Paper elevation={0}>
                                    <Box>
                                      <Box sx={{ display: 'flex', justifyContent: 'space-between', background: "#F0F0F0", borderRadius: 3, marginBottom: 2 }}>
                                        <Grid container sx={{ margin: 2 }} spacing={2} style={{ paddingRight: '16px', paddingBottom: '16px' }}>
                                          {!initEditValue &&
                                            <Grid item xs={12} md={12} className={'flex justify-end'} style={{ paddingTop: 0 }}>
                                              <IconButton onClick={() => {
                                                remove(index)
                                              }}
                                                className={classes.iconInCard}
                                              >
                                                <DeleteOutlineOutlinedIcon />
                                              </IconButton>
                                            </Grid>
                                          }
                                          <Grid item xs={12} md={6}>
                                            <SelectBox
                                              fullWidth={true}
                                              options={blockOptions}
                                              id={`employee.${index}.blockId`}
                                              name={`employee.${index}.blockId`}
                                              label={'Blok'}
                                              // @ts-ignore
                                              placeholder={'Pilih Blok'}
                                              className={isEdit ? `${classes.customDisable}` : ''}
                                              disabled={isEdit ? true : false}
                                              onChange={(e) => {
                                                const val = e.target.value as string
                                                // @ts-ignore
                                                if (val !== '') {
                                                  setFieldValue(`employee.${index}.blockId`, val)
                                                  setFieldValue(`employee.${index}.plantingYear`, '')
                                                }
                                              }}
                                              //  @ts-ignore
                                              // eslint-disable-next-line react/jsx-no-duplicate-props
                                              value={values.employee[index] && values.employee[index].blockId}
                                              // @ts-ignore
                                              error={(errors.employee && formikProps.touched.employee) && (formikProps.touched.employee[index]?.blockId && Boolean((errors.employee[index])?.blockId))}
                                              // @ts-ignore
                                              helperText={(errors.employee && formikProps.touched.employee) && (formikProps.touched.employee[index])?.blockId && (errors.employee[index])?.blockId}
                                              required
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={6}>
                                            <SelectBox
                                              fullWidth={true}
                                              options={getPlantingYearOptions(values.employee && values?.employee[index]?.blockId || '')}
                                              id={`employee.${index}.plantingYear`}
                                              name={`employee.${index}.plantingYear`}
                                              label={'Tahun Tanam'}
                                              // @ts-ignore
                                              placeholder={'Pilih Tahun Tanam'}
                                              className={''}
                                              onChange={(e) => {
                                                const val = e.target.value as string
                                                if (val !== '') {
                                                  setFieldValue(`employee.${index}.plantingYear`, val)
                                                }
                                              }}
                                              //@ts-ignore
                                              value={values.employee[index] && values.employee[index].plantingYear}
                                              // @ts-ignore
                                              error={(errors.employee && formikProps.touched.employee) && (formikProps.touched.employee[index]?.plantingYear && Boolean((errors.employee[index])?.plantingYear))}
                                              // @ts-ignore
                                              helperText={(errors.employee && formikProps.touched.employee) && (formikProps.touched.employee[index])?.plantingYear && (errors.employee[index])?.plantingYear}
                                              required
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={6}>
                                            <TextField
                                              fullWidth={true}
                                              id={`employee.${index}.ancak`}
                                              name={`employee.${index}.ancak`}
                                              InputLabelProps={{ shrink: true }}
                                              label={`Ancak`}
                                              type={`number`}
                                              placeholder={'Contoh 1'}
                                              // @ts-ignore
                                              value={values!?.employee![index]?.ancak}
                                              onChange={formikProps?.handleChange}
                                              onBlur={formikProps.handleBlur}
                                              // @ts-ignore
                                              error={(formikProps.touched.employee && errors.employee) && (formikProps.touched.employee[index]?.ancak && Boolean(errors.employee[index]?.ancak))}
                                              // @ts-ignore
                                              helperText={(formikProps.touched.employee && errors.employee) && (formikProps.touched.employee[index]?.ancak && errors.employee[index]?.ancak)}
                                              required
                                              // @ts-ignore
                                              onWheel={event => event.target.blur()}
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={12}>
                                            <TextField
                                              fullWidth={true}
                                              id={`employee.${index}.checkedTree`}
                                              name={`employee.${index}.checkedTree`}
                                              InputLabelProps={{ shrink: true }}
                                              label={`Pokok diperiksa`}
                                              type={`number`}
                                              placeholder={'Contoh 1'}
                                              // @ts-ignore
                                              value={values!?.employee![index]?.checkedTree}
                                              onChange={(event) => {
                                                const v = event?.target?.value as string
                                                setFieldValue(`employee.${index}.checkedTree`, v)
                                                if (v !== '') {
                                                  const aggregatVal = (toNumber(values!?.employee![index]?.notHarvestFruit) + toNumber(values!?.employee![index]?.sunFruit))
                                                  const divideVal = aggregatVal / toNumber(v)
                                                  setFieldValue(`employee.${index}.remainingFruitTree`, fixedIntoThreeNumbers(divideVal))

                                                  const aggregatBrondolan = (toNumber(values!?.employee![index]?.looseOnPlateAndPikul) + toNumber(values!?.employee![index]?.looseOnTph))
                                                  const divideBrondolan = aggregatBrondolan / toNumber(v)
                                                  setFieldValue(`employee.${index}.brondolanEachTree`, fixedIntoThreeNumbers(divideBrondolan))
                                                }
                                              }}
                                              onBlur={formikProps.handleBlur}
                                              // @ts-ignore
                                              error={(formikProps.touched.employee && errors.employee) && (formikProps.touched.employee[index]?.checkedTree && Boolean(errors.employee[index]?.checkedTree))}
                                              // @ts-ignore
                                              helperText={(formikProps.touched.employee && errors.employee) && (formikProps.touched.employee[index]?.checkedTree && errors.employee[index]?.checkedTree)}
                                              required
                                              // @ts-ignore
                                              onWheel={event => event.target.blur()}
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={12}>
                                            <b>Buah/Janjang</b>
                                          </Grid>
                                          <Grid item xs={12} md={6}>
                                            <TextField
                                              fullWidth={true}
                                              id={`employee.${index}.notHarvestFruit`}
                                              name={`employee.${index}.notHarvestFruit`}
                                              InputLabelProps={{ shrink: true }}
                                              label={`Tidak Dipanen`}
                                              type={`number`}
                                              placeholder={'Contoh 1'}
                                              // @ts-ignore
                                              value={values!?.employee![index]?.notHarvestFruit}
                                              onChange={(event) => {
                                                const v = event?.target?.value as string
                                                setFieldValue(`employee.${index}.notHarvestFruit`, v)
                                                const valChecked = values!?.employee![index]?.checkedTree
                                                if (!valChecked) {
                                                  const aggregatVal = toNumber(v) + toNumber(values!?.employee![index]?.sunFruit)
                                                  const divideVal = aggregatVal / 1
                                                  setFieldValue(`employee.${index}.remainingFruitTree`, fixedIntoThreeNumbers(divideVal))
                                                } else {
                                                  const aggregatVal = toNumber(v) + toNumber(values!?.employee![index]?.sunFruit)
                                                  const divideVal = aggregatVal / toNumber(values!?.employee![index]?.checkedTree)
                                                  setFieldValue(`employee.${index}.remainingFruitTree`, fixedIntoThreeNumbers(divideVal))
                                                }
                                              }}
                                              onBlur={formikProps.handleBlur}
                                              // @ts-ignore
                                              error={(formikProps.touched.employee && errors.employee) && (formikProps.touched.employee[index]?.notHarvestFruit && Boolean(errors.employee[index]?.notHarvestFruit))}
                                              // @ts-ignore
                                              helperText={(formikProps.touched.employee && errors.employee) && (formikProps.touched.employee[index]?.notHarvestFruit && errors.employee[index]?.notHarvestFruit)}
                                              // required
                                              // @ts-ignore
                                              onWheel={event => event.target.blur()}
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={6}>
                                            <TextField
                                              fullWidth={true}
                                              id={`employee.${index}.sunFruit`}
                                              name={`employee.${index}.sunFruit`}
                                              InputLabelProps={{ shrink: true }}
                                              label={`Matahari`}
                                              type={`number`}
                                              placeholder={'Contoh 1'}
                                              // @ts-ignore
                                              value={values!?.employee![index]?.sunFruit}
                                              onChange={(e) => {
                                                const val = e?.target?.value as string
                                                setFieldValue(`employee.${index}.sunFruit`, val)
                                                const valChecked = values!?.employee![index]?.checkedTree
                                                if (!valChecked) {
                                                  const aggregatVal = toNumber(val) + toNumber(values!?.employee![index]?.notHarvestFruit)
                                                  const divideVal = aggregatVal / 1
                                                  setFieldValue(`employee.${index}.remainingFruitTree`, divideVal)
                                                } else {
                                                  const aggregatVal = toNumber(val) + toNumber(values!?.employee![index]?.notHarvestFruit)
                                                  const divideVal = aggregatVal / toNumber(values!?.employee![index]?.checkedTree)
                                                  setFieldValue(`employee.${index}.remainingFruitTree`, fixedIntoThreeNumbers(divideVal))
                                                }
                                              }}
                                              onBlur={formikProps.handleBlur}
                                              // @ts-ignore
                                              error={(errors.employee && formikProps.touched.employee) && (formikProps.touched.employee[index]?.sunFruit && Boolean((errors.employee[index])?.sunFruit))}
                                              // @ts-ignore
                                              helperText={(errors.employee && formikProps.touched.employee) && (formikProps.touched.employee[index])?.sunFruit && (errors.employee[index])?.sunFruit}
                                              // required
                                              // @ts-ignore
                                              onWheel={event => event.target.blur()}
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={12}>
                                            <b>Brondolan tidak Dikutip (Butir)</b>
                                          </Grid>
                                          <Grid item xs={12} md={6}>
                                            <TextField
                                              fullWidth={true}
                                              id={`employee.${index}.looseOnPlateAndPikul`}
                                              name={`employee.${index}.looseOnPlateAndPikul`}
                                              InputLabelProps={{ shrink: true }}
                                              label={`Di Piringan dan Pasar Pikul`}
                                              type={`number`}
                                              placeholder={'Contoh 1'}
                                              // @ts-ignore
                                              value={values!?.employee![index]?.looseOnPlateAndPikul}
                                              onChange={(event) => {
                                                const val = event?.target?.value as string
                                                setFieldValue(`employee.${index}.looseOnPlateAndPikul`, val)
                                                const valChecked = values!?.employee![index]?.checkedTree
                                                if (!valChecked) {
                                                  const aggregatBrondolan = (toNumber(val) + toNumber(values!?.employee![index]?.looseOnTph))
                                                  const divideBrondolan = aggregatBrondolan / 1
                                                  setFieldValue(`employee.${index}.brondolanEachTree`, fixedIntoThreeNumbers(divideBrondolan))
                                                } else {
                                                  const aggregatBrondolan = (toNumber(val) + toNumber(values!?.employee![index]?.looseOnTph))
                                                  const divideBrondolan = aggregatBrondolan / toNumber(valChecked)
                                                  setFieldValue(`employee.${index}.brondolanEachTree`, fixedIntoThreeNumbers(divideBrondolan))
                                                }
                                              }}
                                              onBlur={formikProps.handleBlur}
                                              // @ts-ignore
                                              error={(errors.employee && formikProps.touched.employee) && (formikProps.touched.employee[index]?.looseOnPlateAndPikul && Boolean((errors.employee[index])?.looseOnPlateAndPikul))}
                                              // @ts-ignore
                                              helperText={(errors.employee && formikProps.touched.employee) && (formikProps.touched.employee[index])?.looseOnPlateAndPikul && (errors.employee[index])?.looseOnPlateAndPikul}
                                              // required
                                              // @ts-ignore
                                              onWheel={event => event.target.blur()}
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={6}>
                                            <TextField
                                              fullWidth={true}
                                              id={`employee.${index}.looseOnTph`}
                                              name={`employee.${index}.looseOnTph`}
                                              InputLabelProps={{ shrink: true }}
                                              label={`Di TPH`}
                                              type={`number`}
                                              placeholder={'Contoh 1'}
                                              // @ts-ignore
                                              value={values!?.employee![index]?.looseOnTph}
                                              onChange={(event) => {
                                                const val = event?.target?.value as string
                                                setFieldValue(`employee.${index}.looseOnTph`, val)
                                                const valChecked = values!?.employee![index]?.checkedTree
                                                if (!valChecked) {
                                                  const aggregatBrondolan = (toNumber(val) + toNumber(values!?.employee![index]?.looseOnPlateAndPikul))
                                                  const divideBrondolan = aggregatBrondolan / 1
                                                  setFieldValue(`employee.${index}.brondolanEachTree`, fixedIntoThreeNumbers(divideBrondolan))
                                                } else {
                                                  const aggregatBrondolan = (toNumber(val) + toNumber(values!?.employee![index]?.looseOnPlateAndPikul))
                                                  const divideBrondolan = aggregatBrondolan / toNumber(valChecked)
                                                  setFieldValue(`employee.${index}.brondolanEachTree`, fixedIntoThreeNumbers(divideBrondolan))
                                                }
                                              }}
                                              onBlur={formikProps.handleBlur}
                                              // @ts-ignore
                                              error={(errors.employee && formikProps.touched.employee) && (formikProps.touched.employee[index]?.looseOnTph && Boolean((errors.employee[index])?.looseOnTph))}
                                              // @ts-ignore
                                              helperText={(errors.employee && formikProps.touched.employee) && (formikProps.touched.employee[index])?.looseOnTph && (errors.employee[index])?.looseOnTph}
                                              // required
                                              // @ts-ignore
                                              onWheel={event => event.target.blur()}
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={12}>
                                            <b>Pelepah(Pokok)</b>
                                          </Grid>
                                          <Grid item xs={12} md={6}>
                                            <TextField
                                              fullWidth={true}
                                              id={`employee.${index}.brokenMidrib`}
                                              name={`employee.${index}.brokenMidrib`}
                                              InputLabelProps={{ shrink: true }}
                                              label={`Sengkleh`}
                                              type={`number`}
                                              placeholder={'Contoh 1'}
                                              // @ts-ignore
                                              value={values!?.employee![index]?.brokenMidrib}
                                              onChange={formikProps.handleChange}
                                              onBlur={formikProps.handleBlur}
                                              // @ts-ignore
                                              error={(errors.employee && formikProps.touched.employee) && (formikProps.touched.employee[index]?.brokenMidrib && Boolean((errors.employee[index])?.brokenMidrib))}
                                              // @ts-ignore
                                              helperText={(errors.employee && formikProps.touched.employee) && (formikProps.touched.employee[index])?.brokenMidrib && (errors.employee[index])?.brokenMidrib}
                                              // required
                                              // @ts-ignore
                                              onWheel={event => event.target.blur()}
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={6}>
                                            <TextField
                                              fullWidth={true}
                                              id={`employee.${index}.onPlateMidrib`}
                                              name={`employee.${index}.onPlateMidrib`}
                                              InputLabelProps={{ shrink: true }}
                                              label={`Di Piringan`}
                                              type={`number`}
                                              placeholder={'Contoh 1'}
                                              // @ts-ignore
                                              value={values!?.employee![index]?.onPlateMidrib}
                                              onChange={formikProps.handleChange}
                                              onBlur={formikProps.handleBlur}
                                              // @ts-ignore
                                              error={(errors.employee && formikProps.touched.employee) && (formikProps.touched.employee[index]?.onPlateMidrib && Boolean((errors.employee[index])?.onPlateMidrib))}
                                              // @ts-ignore
                                              helperText={(errors.employee && formikProps.touched.employee) && (formikProps.touched.employee[index])?.onPlateMidrib && (errors.employee[index])?.onPlateMidrib}
                                              // required
                                              // @ts-ignore
                                              onWheel={event => event.target.blur()}
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={12}>
                                            <b>Persentase</b>
                                          </Grid>
                                          <Grid item xs={12} md={6}>
                                            <TextField
                                              fullWidth={true}
                                              id={`employee.${index}.remainingFruitTree`}
                                              name={`employee.${index}.remainingFruitTree`}
                                              InputLabelProps={{ shrink: true }}
                                              label={`Buah Tinggal per Pokok (Janjang/Pokok)`}
                                              type={`number`}
                                              placeholder={'Contoh 1'}
                                              disabled
                                              className={classes.customDisable}
                                              // @ts-ignore
                                              value={values!?.employee![index]?.remainingFruitTree}
                                              onChange={formikProps.handleChange}
                                              onBlur={formikProps.handleBlur}
                                              // @ts-ignore
                                              error={(errors.employee && formikProps.touched.employee) && (formikProps.touched.employee[index]?.remainingFruitTree && Boolean((errors.employee[index])?.remainingFruitTree))}
                                              // @ts-ignore
                                              helperText={(errors.employee && formikProps.touched.employee) && (formikProps.touched.employee[index])?.remainingFruitTree && (errors.employee[index])?.remainingFruitTree}
                                              // required
                                              // @ts-ignore
                                              onWheel={event => event.target.blur()}
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={6}>
                                            <TextField
                                              fullWidth={true}
                                              id={`employee.${index}.brondolanEachTree`}
                                              name={`employee.${index}.brondolanEachTree`}
                                              InputLabelProps={{ shrink: true }}
                                              label={`Brondolan per Pokok (Butir/Pokok)`}
                                              type={`number`}
                                              disabled
                                              className={classes.customDisable}
                                              placeholder={'Contoh 1'}
                                              // @ts-ignore
                                              value={values!?.employee![index]?.brondolanEachTree}
                                              onChange={formikProps.handleChange}
                                              onBlur={formikProps.handleBlur}
                                              // @ts-ignore
                                              error={(errors.employee && formikProps.touched.employee) && (formikProps.touched.employee[index]?.brondolanEachTree && Boolean((errors.employee[index])?.brondolanEachTree))}
                                              // @ts-ignore
                                              helperText={(errors.employee && formikProps.touched.employee) && (formikProps.touched.employee[index])?.brondolanEachTree && (errors.employee[index])?.brondolanEachTree}
                                              // required
                                              // @ts-ignore
                                              onWheel={event => event.target.blur()}
                                            />
                                          </Grid>
                                        </Grid>
                                      </Box>
                                    </Box>
                                  </Paper>
                                </Grid>
                              )
                            })
                          }
                        </>
                      )}
                    </FieldArray>
                  </Grid>
                </Grid>
                <button type={'submit'} ref={buttonRef} className={'hidden'}>Submit</button>
              </Form>
            </MainDialog>
          )
        }}
      </Formik>
      {statusNetwork === 'Offline' ?
        <ConfirmationDialog
          open={error}
          title={'Periksa internet atau server anda'}
          variant={createError?.severity || editError?.severity || 'error'}
          onClickOuterDialog={() => setError(false)}
          primaryButtonProps={{
            label: 'Ok',
            onClick: () => {
              setError(false)
              if ((createError?.code === 403 || editError?.code === 403) || (createError?.message === "you're not allowed to access" || editError?.message === "you're not allowed to access")) {
                router?.replace("/404")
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
                router?.replace("/404")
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

export default CreateOrEditPMADialog