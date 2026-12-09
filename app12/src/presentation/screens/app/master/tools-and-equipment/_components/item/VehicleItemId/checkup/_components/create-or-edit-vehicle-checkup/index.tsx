import React, {useEffect, useRef, useState} from 'react'
import {ComponentProps} from '@app/model/ComponentProps'
import {HTTPErrorType} from '@app/model/ResponseType'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog'
import Grid from '@mui/material/Grid'
import * as Yup from 'yup'
import SelectBox from '@components/select-box'
import {ItemCheckupFormData, ItemCheckupType} from '@app/model/CheckupItem'
import MainDialog, {MainDialogProps} from "@app/presentation/components/main-dialog";
import TextField from "@mui/material/TextField";
import CircularProgress from '@mui/material/CircularProgress'
import {Theme} from '@mui/material/styles'
import {makeStyles} from '@mui/styles'
import LocalizationProvider from '@mui/lab/LocalizationProvider'
import MobileDatePicker from '@mui/lab/MobileDatePicker'
import InputAdornment from '@mui/material/InputAdornment'
import TodayIcon from '@mui/icons-material/Today'
import AdapterDateFns from '@mui/lab/AdapterDateFns';
import {useBlockOptions} from '@domain/redux/e-plantation/block/hook'
import {useSubActivityWithCategoryOptions} from '@domain/redux/e-plantation/sub-activity/hook'
import * as _ from 'lodash'
import {useUomOptions} from '@domain/redux/e-plantation/master/hook'
import TimeItemCheckupMaintenanceDialog from '../../../../_components/create-or-edit-Item/TimeItemCheckupMaintenanceDialog'
import {useDivisionOptions} from '@domain/redux/e-plantation/division/hook'
import {useFormik} from 'formik'
import {fixedTwoNum} from '@app/presentation/utils/data'
import {parseInt} from 'lodash'
import {NetworkStatus as networkStatus} from '@app/presentation/utils/helper'
import AutocompleteSingleBoxed from '@app/presentation/components/autocomplete-single-boxed'
import {useEmployeeOptions, useEmployeeOptionsAutoboxReused} from '@domain/redux/e-plantation/employee/hook'
import {Autocomplete} from '@mui/material'

const useStyles = makeStyles((theme: Theme) => ({
  customDisableDate: {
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
    }
  },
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
  customDisable2: {
    "& .MuiInputBase-input.Mui-disabled": {
      "-webkit-text-fill-color": "rgba(0, 0, 0, 0.38)",
      color: "rgba(0, 0, 0, 0.75)",
      borderRadius: 'inherit',
      variant: 'outlined'
    },
    "&  .MuiFormLabel-root.Mui-disabled": {
      color: "#24272B"
    },
    "& .MuiSvgIcon-root": {
      display: "none !important"
    },
  },
  noBorder: {
    border: "none",
  },
}));

export interface CreateOrEditItemCheckupVehicleDialogProps extends ComponentProps {
  initEditValue?: ItemCheckupType
  isEdit?: Boolean
  isDetail?: Boolean
  openCloseState: MainDialogProps['openCloseState']
  callback?: () => void
  organizationId?: string
  bbmBase?: number
  personResponsible?: string
}

const CreateOrEditItemCheckupVehicleDialog: React.FC<CreateOrEditItemCheckupVehicleDialogProps> = ({db, dispatch, router, isEdit, isDetail, initEditValue, ...props}) => {
  const statusNetwork = networkStatus()

  const buttonRef = useRef<HTMLButtonElement>(null)
  const classes = useStyles()
  const q = router.query as {id: string}
  const timeRange = useState<string | undefined>('')
  const [stateTimeRange, setStateTimeRange] = timeRange
  // const timeIn = useState<any>('')
  // const [stateInTimes, setStateInTimes] = timeIn
  // const timeOut = useState<any>('')
  // const [stateOutTimes, setStateOutTimes] = timeOut

  const currentUser = db?.user?.currentUser?.data
  const initialValue: ItemCheckupFormData = {
    date: initEditValue?.date || new Date(),
    time: initEditValue?.time || stateTimeRange,
    blockId: initEditValue?.block?.id || '',
    itemId: initEditValue?.item?.id || q.id,
    subActivityId: initEditValue?.subActivity?.id || '',
    subActivityName: initEditValue?.subActivity?.name || '',
    kmStart: initEditValue?.kmStart || 0,
    kmEnd: initEditValue?.kmEnd || 0,
    kmCalculation: initEditValue?.kmCalculation,
    bbmBase: initEditValue?.bbmBase || props.bbmBase,
    bbmTaken: initEditValue?.bbmTaken || 0,
    bbmUsed: initEditValue?.bbmUsed,
    uomId: initEditValue?.uom?.id || '',
    workResult: initEditValue?.workResult,
    oilSae: initEditValue?.oilSae || '',
    oilLiter: initEditValue?.oilLiter,
    description: initEditValue?.description || '',
    employee: initEditValue?.user?.name || currentUser?.name,
    driver: initEditValue?.driver || '',
    division: initEditValue?.block?.division?.id || ''
  }


  const validationSchema: any = Yup.object({
    date: Yup.string().required('Tanggal tidak boleh kosong'),
    division: Yup.string().notRequired(),
    time: Yup.mixed().required("Waktu tidak boleh kosong"),
    blockId: Yup.string().notRequired(),
    driver: Yup.string().required('Supir tidak boleh kosong')?.nullable(),
    subActivityName: Yup.string().required('Nama Kegiatan tidak boleh kosong').nullable(),
    subActivityId: Yup.string().required('Kode Kegiatan tidak boleh kosong'),
    kmStart: Yup.number().notRequired()?.min(0, 'Km Awal tidak boleh kurang dari 0')?.max(Yup.ref('kmEnd'), "Km Awal harus lebih kecil dari Km Akhir")?.nullable()?.transform((_, val) => val === Number(val) ? val : null),
    kmEnd: Yup.number().notRequired()?.min(Yup.ref('kmStart'), "Km Akhir harus lebih besar dari Km Akhir")?.nullable()?.transform((_, val) => val === Number(val) ? val : null),
    kmCalculation: Yup.number().notRequired()?.min(0, 'Kalkulasi (km) tidak boleh kurang dari 0')?.nullable()?.transform((_, val) => val === Number(val) ? val : null),
    bbmBase: Yup.number().notRequired()?.min(0, 'Basis BBM (Km/Liter) tidak boleh kurang dari 0')?.typeError('Basis BBM (Km/Liter) tidak boleh kurang dari 0'),
    bbmTaken: Yup.number().notRequired()?.min(0, 'BBM Diambil tidak boleh kurang dari 0')?.nullable(true)?.transform((_, val) => val === Number(val) ? val : null),
    bbmUsed: Yup.number().notRequired()?.min(0, 'Pemakaian BBM (Liter) tidak boleh kurang dari 0')?.typeError('Pemakaian BBM (Liter) tidak boleh kurang dari 0'),
    uomId: Yup.string().required('Hasil Kerja (Satuan) tidak boleh kosong'),
    workResult: Yup.number().required('Hasil Kerja (Volume) tidak boleh kosong'),
    oilSae: Yup.string().notRequired(),
    oilLiter: Yup.number().notRequired()?.min(0, 'Oli (Liter) tidak boleh kurang dari 0')?.typeError('Oli (Liter) tidak boleh kurang dari 0'),
    description: Yup.string().required('Keterangan tidak boleh kosong'),
    employee: Yup.string().notRequired(),
  })
  const openCloseState = props.openCloseState
  const [openDialog, setOpenDialog] = openCloseState
  const openCloseStateTimeDialog = useState(false)
  const [open, setOpen] = openCloseStateTimeDialog
  const [error, setError] = useState(false)
  const [subActivityName, setSubActivityName] = useState<any>()
  const [divisionSelected, selectDivision] = useState('')
  const [driver, setStateDriver] = useState('')
  const title = isEdit ? 'Ubah Aktivitas Harian' : 'Tambah Aktivitas Harian'
  const submitButtonLabel = title
  const [success, setSuccess] = React.useState(false)

  const createError: HTTPErrorType = db.ePlantation.itemCheckup.createStatus.error
  const editError: HTTPErrorType = db.ePlantation.itemCheckup.updateStatus.error

  const handleCloseDialog = () => {
    setOpenDialog(false)
    dispatch.ePlantation.item?.checkUp.clearStateCreateItemCheckup()
    dispatch.ePlantation.item?.checkUp?.clearStateUpdateItemCheckup()
  }

  const handleClose: any = () => {
    setOpen(false)
  }
  const divisionOptions = useDivisionOptions({organization: props.organizationId})

  const employeeOption = useEmployeeOptions({organization: props?.organizationId})
  const employeeOptions = useEmployeeOptionsAutoboxReused({division: divisionSelected})
  const subActivityOptions = useSubActivityWithCategoryOptions()
  const workResultOptions = useUomOptions()
  const handleCreateEditItemCheckup = async () => {
    try {
      const valueKmEnd = formik?.values?.kmEnd === null || formik?.values?.kmEnd === undefined ? 0 : formik?.values?.kmEnd
      const valueKmStart = formik?.values?.kmStart === null || formik?.values?.kmStart === undefined ? 0 : formik?.values?.kmStart
      const valueKmCalculation = formik?.values?.kmCalculation === null || formik?.values?.kmCalculation === undefined ? 0 : formik?.values?.kmCalculation
      const valueBbmBase = formik?.values?.bbmBase === null || formik?.values?.bbmBase === undefined ? 0 : formik?.values?.bbmBase
      const valueBbmTaken = formik?.values?.bbmTaken === null || formik?.values?.bbmTaken === undefined ? 0 : formik?.values?.bbmTaken
      const valueBbmUsed = formik?.values?.bbmUsed === null || formik?.values?.bbmUsed === undefined ? 0 : formik?.values?.bbmUsed
      const valueOilLiter = formik?.values?.oilLiter === null || formik?.values?.oilLiter === undefined ? 0 : formik?.values?.oilLiter

      // const payload: ItemCheckupFormData = {
      //   itemId: formik?.values?.itemId,
      //   blockId: formik?.values?.blockId,
      //   subActivityId: formik?.values?.subActivityId,
      //   subActivityCode: formik?.values?.subActivityCode,
      //   date: formik?.values?.date,
      //   time: formik?.values?.time,
      //   kmEnd: valueKmEnd || 0,
      //   kmStart: valueKmStart || 0,
      //   kmCalculation: valueKmCalculation || 0,
      //   bbmBase: valueBbmBase || 0,
      //   bbmTaken: valueBbmTaken || 0,
      //   bbmUsed: valueBbmUsed || 0,
      //   uomId: formik?.values?.uomId,
      //   workResult: formik?.values?.workResult || 0,
      //   oilSae: formik?.values?.oilSae,
      //   oilLiter: valueOilLiter || 0,
      //   description: formik?.values?.description,
      //   driver: formik?.values?.driver
      // }
      if (!isEdit) {
        // await dispatch.ePlantation.item.checkUp.createItemCheckup(payload).unwrap()
      } else {
        // await dispatch.ePlantation.item.checkUp.updateItemCheckup
        // ({ ...payload, id: initEditValue?.id! })?.unwrap()
      }
      if (props?.callback)
        props?.callback()
      setSuccess(true)
      formik?.resetForm()
    } catch (e) {
      setError(true)
    }
  }

  const handleClickOpen = () => {
    setOpen(true)
  }

  const formik = useFormik({
    initialValues: initialValue,
    validationSchema: validationSchema,
    onSubmit: async () => {
      try {
        handleCreateEditItemCheckup()
      } catch (e) {
        setError(true)
      }
    }
  })
  const blockOptions = useBlockOptions({division: formik?.values?.division})
  useEffect(() => {
    if (stateTimeRange)
      formik?.setFieldValue("time", stateTimeRange)
  }, [stateTimeRange])
  useEffect(() => {
    if (initEditValue) {
      formik?.setValues({
        ...formik?.values,
        date: initEditValue?.date || new Date(),
        time: initEditValue?.time || stateTimeRange,
        blockId: initEditValue?.block?.id || '',
        itemId: initEditValue?.item?.id || q.id,
        subActivityId: initEditValue?.subActivity?.id || '',
        subActivityCode: initEditValue?.subActivity?.accountNumber || '',
        subActivityName: initEditValue?.subActivity?.name || '',
        kmStart: initEditValue?.kmStart,
        kmEnd: initEditValue?.kmEnd,
        kmCalculation: initEditValue?.kmCalculation,
        bbmBase: initEditValue?.bbmBase || props.bbmBase,
        bbmTaken: initEditValue?.bbmTaken,
        bbmUsed: initEditValue?.bbmUsed,
        uomId: initEditValue?.uom?.id || '',
        workResult: initEditValue?.workResult,
        oilSae: initEditValue?.oilSae || '',
        oilLiter: initEditValue?.oilLiter,
        description: initEditValue?.description || '',
        employee: initEditValue?.user?.name || currentUser?.name,
        division: initEditValue?.block?.division?.id || '',
        driver: initEditValue?.driver || ''
      })
      selectDivision(initEditValue?.block?.division?.id || '')
      setSubActivityName({
        id: initEditValue?.subActivity?.id || '',
        value: initEditValue?.subActivity?.id || '',
        displayValue: initEditValue?.subActivity?.name || '',
        accountNumber: initEditValue?.subActivity?.accountNumber || ''
      })
    }
    setStateTimeRange(initEditValue?.time)
  }, [isEdit, initEditValue])
  return (
    <>
      <MainDialog
        openCloseState={openCloseState}
        title={title}
        submitButtonLabel={submitButtonLabel}
        buttonRef={buttonRef}
        closeButtonProps={{
          onClick: () => {
            handleCloseDialog()
            formik.resetForm()
          }
        }}
        submitButtonProps={{
          disabled: formik.isSubmitting,
          startIcon: formik.isSubmitting ? <CircularProgress size={20} /> : <></>
        }}
      >
        <form
          onSubmit={formik.handleSubmit} noValidate
        >
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <MobileDatePicker
                  label="Tanggal"
                  inputFormat='dd/MM/yyyy'
                  value={formik?.values?.date}
                  onChange={(date: Date | null) => {
                    formik.setFieldValue('date', date ? date : undefined)
                  }}
                  disabled={Boolean(isEdit)}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      InputLabelProps={{shrink: true}}
                      helperText={
                        formik.touched.date && formik.errors.date
                      }
                      // @ts-ignore
                      InputProps={{
                        ...params.InputProps,
                        endAdornment: (
                          <InputAdornment position={'end'}>
                            <TodayIcon />
                          </InputAdornment>
                        )
                      }}
                      required
                      disabled={Boolean(isEdit)}
                      className={(Boolean(isEdit)) ? `${classes.customDisableDate}` : ''}
                      onBlur={formik.handleChange}
                      error={
                        formik.touched.date && Boolean(formik.errors.date)
                      }
                    />
                  )}
                />
              </LocalizationProvider>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                label={'Waktu'}
                name={`time`}
                variant="outlined"
                placeholder={'Pilih Tanggal Check Up'}
                InputLabelProps={{shrink: true}}
                type={"text"}
                className={isEdit ? classes?.customDisable : classes?.customDisable2}
                value={formik?.values?.time}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.time && Boolean(formik.errors.time)}
                helperText={formik.touched.time && formik.errors.time}
                required
                disabled
                onClick={async () => {
                  try {
                    if (!isEdit)
                      handleClickOpen()
                  } catch (e) {
                    setOpen(false)
                  }
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <SelectBox
                id={'division'}
                name={'division'}
                label={'Divisi'}
                options={divisionOptions}
                placeholder={'Pilih Divisi'}
                value={formik?.values?.division}
                onChange={(event) => {
                  const v = event.target.value as string
                  formik.setValues({
                    ...formik.values,
                    division: v
                  })
                  selectDivision(v)
                }}
                disabled={stateTimeRange === '' || Boolean(isEdit)}
                className={stateTimeRange === '' || Boolean(isEdit) ? `${classes.customDisable}` : ''}
                onBlur={formik.handleBlur}
                error={formik.touched.division && Boolean(formik.errors.division)}
                helperText={formik.touched.division && formik.errors.division}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <SelectBox
                id={'blockId'}
                name={'blockId'}
                value={formik?.values?.blockId}
                onChange={(event, elm) => {
                  formik.setValues({
                    ...formik?.values,
                    blockId: event.target.value as string
                  })
                }}
                label={'Blok'}
                options={blockOptions}
                placeholder={'Pilih Blok'}
                disabled={stateTimeRange === '' || formik?.values?.division === '' || Boolean(isEdit)}
                className={stateTimeRange === '' || formik?.values?.division === '' || Boolean(isEdit) ? `${classes.customDisable}` : ''}
                helperText={formik.touched.blockId && formik.errors.blockId}
                onBlur={formik.handleChange}
                error={formik.touched.blockId && Boolean(formik.errors.blockId)}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                variant="outlined"
                id={`employee`}
                name={`employee`}
                placeholder={'Contoh: Rosidini'}
                label={'Karyawan'}
                InputLabelProps={{shrink: true}}
                type={"text"}
                value={formik?.values?.employee}
                className={classes?.customDisable}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.employee && Boolean(formik.errors.employee)}
                helperText={formik.touched.employee && formik.errors.employee}
                disabled
                InputProps={{
                  classes: {notchedOutline: classes.noBorder}
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <Autocomplete
                id="driver"
                freeSolo
                onChange={(e, newVal) => {
                  formik.setFieldValue("driver", newVal)
                  setStateDriver(newVal)
                }}
                value={formik?.values?.driver}
                options={employeeOption
                  // @ts-ignore
                  ?.filter((r) => r?.roleCategory?.find((res) => res === "Transportasi"))
                  ?.map((option: any) => option.displayValue)
                }
                renderInput={(params) =>
                  <TextField {...params}
                    onChange={(e) => {
                      formik.setFieldValue("driver", e?.target?.value)
                    }}
                    InputProps={{
                      ...params.InputProps,
                      autoComplete: 'off',
                    }}
                    label={'Supir'}
                    InputLabelProps={{shrink: true}}
                    placeholder={"Contoh : 12345 - Dedi "}
                    onBlur={formik.handleBlur}
                    error={formik.touched.driver && Boolean(formik.errors.driver)}
                    helperText={formik.touched.driver && formik.errors.driver}
                    required />}
              />
              {/* <AutocompleteSingleBoxed
                id={'employee'}
                name={'employee'}
                placeholder={'Pilih Supir'}
                isOptionEqualToValue={(option, value) => option.value === value.value}
                getOptionLabel={(option) => option.value}
                label={'Supir'}
                onChange={(event, value) => {
                  const v = value?.value as string
                  formik.setFieldValue('employee', v)
                }}
                options={employeeOptions}
                fullWidth
              /> */}
            </Grid>
            <Grid item xs={12} md={6}>
              <AutocompleteSingleBoxed
                id={'subActivityName'}
                name={'subActivityName'}
                placeholder={'Pilih Nama Kegiatan'}
                isOptionEqualToValue={(option, value) => option.value === value.value}
                getOptionLabel={(option) => option.value}
                label={'Nama Kegiatan'}
                required
                onBlur={formik.handleBlur}
                onChange={(event, value) => {
                  const v = value?.value as string
                  if (v) {
                    setSubActivityName(value)
                    const id = subActivityOptions && subActivityOptions.find((e: any) => v === e?.id)?.id
                    const code = subActivityOptions && subActivityOptions.find((e: any) => v === e?.id)?.accountNumber

                    formik.setFieldValue('subActivityName', v)
                    formik.setFieldValue('subActivityId', id)
                    formik.setFieldValue('subActivityCode', code)
                  } else {
                    setSubActivityName('')
                    formik.setFieldValue('subActivityName', '')
                    formik.setFieldValue('subActivityId', '')
                    formik.setFieldValue('subActivityCode', '')
                  }
                }}
                value={subActivityName}
                options={subActivityOptions}
                fullWidth
                error={formik.touched.subActivityName && Boolean(formik.errors.subActivityName)}
                helperText={formik.touched.subActivityName && formik.errors.subActivityName}
              />
              {/* <SelectBox
                required
                id={'subActivityId'}
                name={'subActivityId'}
                value={formik?.values?.subActivityId}
                onChange={(event, elm) => {
                  formik.setValues({
                    ...formik?.values,
                    subActivityId: event.target.value as string
                  })
                  const name = subActivityOptions && subActivityOptions.find((e: any) => event.target.value === e?.id)?.category
                  formik.setFieldValue('subActivityName', name)
                }}
                disabled={Boolean(isEdit)}
                className={(Boolean(isEdit)) ? `${classes.customDisable}` : ''}
                label={'Kode Kegiatan'}
                options={subActivityOptions}
                placeholder={'Pilih Kode Kegiatan'}
                helperText={formik.touched.subActivityId && formik.errors.subActivityId}
                onBlur={formik.handleChange}
                error={formik.touched.subActivityId && Boolean(formik.errors.subActivityId)}
              /> */}
            </Grid>
            <Grid item xs={6} md={6}>
              <TextField
                id={`subActivityCode`}
                name={`subActivityCode`}
                variant="outlined"
                placeholder={'Contoh: Check Up Body Aset'}
                label={'Kode Kegiatan'}
                InputLabelProps={{shrink: true}}
                type={"text"}
                className={classes?.customDisable}
                value={formik?.values?.subActivityCode}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.subActivityCode && Boolean(formik.errors.subActivityCode)}
                helperText={formik.touched.subActivityCode && formik.errors.subActivityCode}
                disabled
                InputProps={{
                  classes: {notchedOutline: classes.noBorder}
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                id={'kmStart'}
                name={'kmStart'}
                type={'number'}
                label={'Km Awal'}
                InputLabelProps={{shrink: true}}
                placeholder="Contoh: 15"
                value={formik?.values?.kmStart}
                onChange={(event) => {
                  const val = event.target.value as string
                  const numVal = parseFloat(val)
                  if (numVal > 0) {
                    formik.setValues({
                      ...formik?.values,
                      kmStart: numVal
                    })
                    const calculateKm = (formik?.values?.kmEnd || 0) - numVal
                    const bbmUsed = fixedTwoNum(((formik?.values?.kmEnd || 0) - numVal) / (formik?.values?.bbmBase || 0))
                    formik.setFieldValue('kmCalculation', fixedTwoNum(calculateKm || 0))
                    formik.setFieldValue('bbmUsed', bbmUsed)
                  } else {
                    formik.setValues({
                      ...formik?.values,
                      kmStart: undefined
                    })
                    const calculateKm = 0
                    const bbmUsed = 0
                    formik.setFieldValue('kmCalculation', calculateKm)
                    formik.setFieldValue('bbmUsed', bbmUsed)
                  }
                }}
                onBlur={formik.handleBlur}
                error={formik.touched.kmStart && Boolean(formik.errors.kmStart)}
                helperText={formik.touched.kmStart && formik.errors.kmStart}
                // @ts-ignore
                onWheel={event => event.target.blur()}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                id={'kmEnd'}
                name={'kmEnd'}
                type={'number'}
                label={'Km Akhir'}
                InputLabelProps={{shrink: true}}
                placeholder="Contoh: 15"
                InputProps={{inputProps: {min: 0}}}
                value={formik?.values?.kmEnd}
                onChange={(event) => {
                  const val = event.target.value as string
                  const numVal = parseFloat(val) > 0 ? parseFloat(val) : undefined
                  const calculateKm = (parseFloat(val) < 0 ? (-parseFloat(val)) : parseFloat(val)) - (formik?.values?.kmStart === undefined ? 0 : (formik?.values?.kmStart < 0) ? (-formik?.values?.kmStart) : formik?.values?.kmStart)
                  const bbmUsed = fixedTwoNum((calculateKm || 0) / (formik?.values?.bbmBase || 0))
                  formik.setValues({
                    ...formik?.values,
                    kmEnd: numVal,
                  })
                  formik.setFieldValue('kmCalculation', fixedTwoNum(calculateKm || 0))
                  formik.setFieldValue('bbmUsed', bbmUsed)
                }}
                onBlur={formik.handleBlur}
                error={formik.touched.kmEnd && Boolean(formik.errors.kmEnd)}
                helperText={formik.touched.kmEnd && formik.errors.kmEnd}
                // @ts-ignore
                onWheel={event => event.target.blur()}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                id={'kmCalculation'}
                name={'kmCalculation'}
                variant="outlined"
                type={'number'}
                label={'Kalkulasi (Km)'}
                InputLabelProps={{shrink: true}}
                placeholder="Contoh: 15"
                value={formik?.values?.kmCalculation}
                className={classes?.customDisable}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.kmCalculation && Boolean(formik.errors.kmCalculation)}
                helperText={formik.touched.kmCalculation && formik.errors.kmCalculation}
                disabled
                InputProps={{
                  classes: {notchedOutline: classes.noBorder}
                }}
                // @ts-ignore
                onWheel={event => event.target.blur()}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                id={`bbmBase`}
                name={`bbmBase`}
                placeholder={'Contoh: Check Up Body Aset'}
                label={'Basis BBM (Km/Liter)'}
                InputLabelProps={{shrink: true}}
                type={"text"}
                value={formik?.values?.bbmBase}
                variant="outlined"
                className={classes?.customDisable}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.bbmBase && Boolean(formik.errors.bbmBase)}
                helperText={formik.touched.bbmBase && formik.errors.bbmBase}
                disabled
                InputProps={{
                  classes: {notchedOutline: classes.noBorder}
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                id={'bbmTaken'}
                name={'bbmTaken'}
                type={'number'}
                label={'BBM Diambil'}
                InputLabelProps={{shrink: true}}
                placeholder="Contoh: 15"
                value={formik?.values?.bbmTaken}
                onChange={(event) => {
                  const v = event.target.value as string
                  const numV = parseFloat(v)
                  formik.setValues({
                    ...formik?.values,
                    bbmTaken: numV,
                  })
                }}
                onBlur={formik.handleBlur}
                error={formik.touched.bbmTaken && Boolean(formik.errors.bbmTaken)}
                helperText={formik.touched.bbmTaken && formik.errors.bbmTaken}
                // @ts-ignore
                onWheel={event => event.target.blur()}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth={true}
                id={`bbmUsed`}
                name={`bbmUsed`}
                placeholder={'Contoh: 15'}
                label={'Pemakaian BBM (Liter)'}
                InputLabelProps={{shrink: true}}
                type={"number"}
                value={formik?.values?.bbmUsed}
                variant="outlined"
                className={classes?.customDisable}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.bbmUsed && Boolean(formik.errors.bbmUsed)}
                helperText={formik.touched.bbmUsed && formik.errors.bbmUsed}
                disabled
                InputProps={{
                  classes: {notchedOutline: classes.noBorder}
                }}
                // @ts-ignore
                onWheel={event => event.target.blur()}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <SelectBox
                required
                id={'uomId'}
                name={'uomId'}
                value={formik?.values?.uomId}
                onChange={(event, elm) => {
                  formik.setValues({
                    ...formik?.values,
                    uomId: event.target.value as string
                  })
                }}
                label={'Hasil Kerja (Satuan)'}
                options={workResultOptions}
                placeholder={'Pilih Satuan'}
                helperText={formik.touched.uomId && formik.errors.uomId}
                onBlur={formik.handleChange}
                error={formik.touched.uomId && Boolean(formik.errors.uomId)}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                id={'workResult'}
                name={'workResult'}
                type={'number'}
                label={'Hasil Kerja (Volume)'}
                InputLabelProps={{shrink: true}}
                placeholder="Contoh: 15"
                value={formik?.values?.workResult}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.workResult && Boolean(formik.errors.workResult)}
                helperText={formik.touched.workResult && formik.errors.workResult}
                required
                // @ts-ignore
                onWheel={event => event.target.blur()}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                id={'oilSae'}
                name={'oilSae'}
                label={'Oli (SAE)'}
                InputLabelProps={{shrink: true}}
                placeholder="Contoh: 15"
                value={formik?.values?.oilSae}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.oilSae && Boolean(formik.errors.oilSae)}
                helperText={formik.touched.oilSae && formik.errors.oilSae}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                id={'oilLiter'}
                name={'oilLiter'}
                type={'number'}
                label={'Oli (Liter)'}
                InputLabelProps={{shrink: true}}
                placeholder="Contoh: 15"
                value={formik?.values?.oilLiter}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.oilLiter && Boolean(formik.errors.oilLiter)}
                helperText={formik.touched.oilLiter && formik.errors.oilLiter}
                // @ts-ignore
                onWheel={event => event.target.blur()}
              />
            </Grid>
            <Grid item xs={12} md={12}>
              <TextField
                fullWidth={true}
                id={`description`}
                name={`description`}
                placeholder={'Contoh: Body tidak ada kerusakan'}
                label={'Keterangan'}
                InputLabelProps={{shrink: true}}
                type={"text"}
                value={formik?.values?.description}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.description && Boolean(formik.errors.description)}
                helperText={formik.touched.description && formik.errors.description}
                required
                multiline
              />
            </Grid>
          </Grid>
          <button type={'submit'} ref={buttonRef} className={'hidden'}>Submit</button>
        </form>
      </MainDialog>
      {/* @ts-ignore */}
      <TimeItemCheckupMaintenanceDialog
        {...props}
        openDialog={open}
        inOutProps={timeRange}
        handleClose={handleClose}
        titleDialog={'Waktu Kegiatan'}
        submitLabel={'Pilih'}
        isEdit={isEdit ? true : false}
      // inTimeProps={timeIn}
      // outTimeProps={timeOut}
      />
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
            }
          }}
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

export default CreateOrEditItemCheckupVehicleDialog