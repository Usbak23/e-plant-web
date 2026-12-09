import React, { useEffect, useMemo, useRef, useState } from 'react'
import { ComponentProps } from '@app/model/ComponentProps'
import { BPBKSFormData, BPBKSType, DocsType, TphsType } from '@app/model/Bpbks'
import MainDialog, { MainDialogProps } from '@app/presentation/components/main-dialog'
import SelectBox from '@app/presentation/components/select-box'
import TextField from '@mui/material/TextField'
import Grid from '@mui/material/Grid'
import Paper from '@mui/material/Paper'
import Box from '@mui/material/Box'
import { FieldArray, Form, Formik, FormikHelpers } from 'formik'
import { System } from '@domain/services/System'
import * as Yup from 'yup'
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import { useDivisionOptions } from '@domain/redux/e-plantation/division/hook'
import Button from '@mui/material/Button'
import LocalizationProvider from '@mui/lab/LocalizationProvider'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import MobileDatePicker from '@mui/lab/MobileDatePicker'
import InputAdornment from "@mui/material/InputAdornment";
import TodayIcon from '@mui/icons-material/Today'
import { employeeListToOptionSearch, useEmployeeOptions, useEmployeeOptionsAutobox } from '@domain/redux/e-plantation/employee/hook'
import { useBlockOptions } from '@domain/redux/e-plantation/block/hook'
import { tphsListToOptionsProps } from '@domain/redux/e-plantation/tph/hook'
import IconButton from '@mui/material/IconButton'
import ConfirmationDialog from '@components/confirmation-dialog'
import { HTTPErrorType } from '@app/model/ResponseType'
import _ from 'lodash'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import Autocomplete from '@mui/material/Autocomplete'
import { Theme } from '@mui/material/styles'
import makeStyles from '@mui/styles/makeStyles'
import CircularProgress from '@mui/material/CircularProgress'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'
import { Typography } from '@mui/material'
import { useSelector } from 'react-redux'
import { RootState } from '@domain/redux/store'
import { TPHType } from '@app/model/TPH'
import ScanQRDialog, { ScanQRResult } from '@app/presentation/components/scan-qr-dialog'
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner'
import PhotoUploadField from '@app/presentation/components/photo-upload-field'
import { GardenTonnageType } from '@app/model/GardenTonnage'

const useStyles = makeStyles(() => ({
  iconInCard: {
    color: '#FFF',
    borderRadius: 10,
    marginLeft: 4,
    backgroundColor: '#24272B',
    '&:hover': {
      background: "#24272B"
    }
  },
  customDialog: {
    "& 	.MuiDialogContent-root": {
      overFlowY: 'none'
    }
  },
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
    }
  },
  scroolbar: {
    overflowY: 'auto',
    overscrollBehaviorY: 'auto'
  }
}))


export interface CreateOrEditBPBKSDialogProps extends ComponentProps {
  isEdit?: boolean
  isDetail?: boolean
  initEditValue?: BPBKSType & DocsType
  openCloseState: Pick<MainDialogProps, 'openCloseState'>['openCloseState']
  callback?: () => void
}

export interface payloadTPHs {
  blockId?: string
  tphId?: string
  plantingYear?: string | number
  numberOfLength?: number
  loose?: number
  ripeFruitChecked?: number
  rawFruitChecked?: number
  lateRipeChecked?: number
  rottenFruitChecked?: number
  longHandleChecked?: number
  looseChecked?: number
  abnormalFruitChecked?: number
  sunburnFruitChecked?: number
}

const CreateOrEditBPBKSDialog: React.FC<CreateOrEditBPBKSDialogProps> = ({ initEditValue, isEdit, isDetail, db, router, dispatch, ...props }) => {
  const statusNetwork = networkStatus()
  const q = router.query as { divisionId: string, dateBpbks: string, foremanId: string }
  const dataDetailDivision = db.ePlantation.division.divisionDetail.data
  const getCurrentUser = db.user.currentUser?.data
  const createError = db.ePlantation.bpbks.createStatus.error as HTTPErrorType
  const editError = db.ePlantation.bpbks.updateStatus.error as HTTPErrorType
  const [stateForeman, setStateForman] = useState<string | undefined>(`${getCurrentUser?.name} - ${getCurrentUser?.nip} - ${getCurrentUser?.role?.name}`)
  const currentUser = `${getCurrentUser?.name} - ${getCurrentUser?.nip} - ${getCurrentUser?.role?.name}`
  const [selectHarvester, setSelectHarvester] = useState<any>(null)
  const [selectBlock, setSelectBlock] = useState<any>(null)
  const tphsEdit = useMemo(() => initEditValue ? [{
    blockId: initEditValue?.tph?.block?.id,
    plantingYear: initEditValue?.plantingYear || '',
    harvesterId: initEditValue?.harvester?.id,
    tphId: initEditValue?.tph?.id,
    numberOfLength: initEditValue?.numberOfLength || 0,
    ripeFruitChecked: initEditValue?.ripeFruitChecked || 0,
    rawFruitChecked: initEditValue?.rawFruitChecked || 0,
    loose: initEditValue?.loose || 0,
    lateRipeChecked: initEditValue?.lateRipeChecked || 0,
    rottenFruitChecked: initEditValue?.rottenFruitChecked || 0,
    longHandleChecked: initEditValue?.longHandleChecked || 0,
    looseChecked: initEditValue?.looseChecked || 0,
    abnormalFruitChecked: initEditValue?.abnormalFruitChecked || 0,
    sunburnFruitChecked: initEditValue?.sunburnFruitChecked || 0,
    photoFruitFront: null,
    photoFruitBack: null,
    photoFruitSide: null,
    photoKrani: null
  }] : [], [initEditValue])

  const initialValue: BPBKSFormData = useMemo(() => ({
    organizationId: dataDetailDivision?.organization?.id,
    divisionId: q.divisionId || dataDetailDivision?.id,
    date: new Date(q?.dateBpbks) || '',
    foremanId: q?.foremanId || '',
    harvesterId: initEditValue?.harvester?.id || '',
    cutNumber: initEditValue?.cutNumber || 0,
    tphs: tphsEdit,
  }), [tphsEdit, dataDetailDivision, q, initEditValue])
  const validationSchema = Yup.object({
    organizationId: Yup.string().required('Organisasi tidak boleh kosong'),
    divisionId: Yup.string().required('Divisi tidak boleh kosong'),
    foremanId: Yup.string().required('Mandor tidak boleh kosong'),
    date: Yup.string().nullable().required('Tanggal tidak boleh kosong'),
    harvesterId: Yup.string().required('Nama Pemanen tidak boleh kosong'),
    cutNumber: Yup.number().typeError("No. Potong tidak boleh kosong").required("No. Potong tidak boleh kosong").moreThan(0, "No. Potong tidak boleh kosong"),
    tphs: Yup.array().min(1, "Minimal memiliki 1 daftar TPH").of(
      Yup.object().shape({
        blockId: Yup.string().required('Blok tidak boleh kosong'),
        plantingYear: Yup.string().required('Tahun Tanam wajib diisi').typeError('Isi Tahun Tanam dengan benar'),
        tphId: Yup.string().required('TPH tidak boleh kosong'),
        numberOfLength: Yup.number().min(0, 'Jumlah Janjang minimal 0').required('Jumlah Janjang tidak boleh kosong'),
        ripeFruitChecked: Yup.number().min(0, 'Buah Matang minimal 0').required('Buah Matang tidak boleh kosong'),
        rawFruitChecked: Yup.number().min(0, 'Buah Mentah minimal 0').required('Buah Mentah tidak boleh kosong')
          .test('max', 'Harus kurang dari atau sama dengan Jumlah Janjang', (value, ctx) => value! <= ctx.parent.numberOfLength),
        lateRipeChecked: Yup.number().min(0, 'Lewat Matang minimal 0').required('Lewat Matang tidak boleh kosong')
          .test('max', 'Harus kurang dari atau sama dengan Jumlah Janjang', (value, ctx) => value! <= ctx.parent.numberOfLength),
        rottenFruitChecked: Yup.number().min(0, 'Buah Busuk minimal 0').required('Buah Busuk tidak boleh kosong')
          .test('max', 'Harus kurang dari atau sama dengan Jumlah Janjang', (value, ctx) => value! <= ctx.parent.numberOfLength),
        longHandleChecked: Yup.number().min(0, 'Gagang Panjang minimal 0').required('Gagang Panjang tidak boleh kosong'),
        // longHandleChecked: Yup.number().min(0, 'Gagang Panjang minimal 0').required('Gagang Panjang tidak boleh kosong')
        //   .test('max', 'Harus kurang dari atau sama dengan Jumlah Janjang', (value, ctx) => value! <= ctx.parent.numberOfLength),
        looseChecked: Yup.number()
          .min(0, 'Brondolan minimal 0')
          .test(
            'maxDecimal',
            'Maksimal 1 angka di belakang koma (contoh: 1.5)',
            (value?: number) => value === undefined || value === null || /^\d+(\.\d{1})?$/.test(value.toString())
          )
          .required('Brondolan tidak boleh kosong'),
        photoFruitFront: isEdit ? Yup.mixed().nullable() : Yup.mixed().required('Foto Buah Depan wajib diupload'),
        photoFruitBack: isEdit ? Yup.mixed().nullable() : Yup.mixed().required('Foto Buah Belakang wajib diupload'),
        photoFruitSide: isEdit ? Yup.mixed().nullable() : Yup.mixed().required('Foto Buah Samping wajib diupload'),
        photoKrani: isEdit ? Yup.mixed().nullable() : Yup.mixed().required('Foto Krani wajib diupload')
      }).required('TPH tidak boleh kosong')
    )
  })

  const handleCloseDialog = () => {
    setOpenDialog(false)
    dispatch.ePlantation.bpbks.clearStateCreateBPKS()
    dispatch.ePlantation.bpbks.clearStateDeleteBPBKS()
    if (!isEdit) {
      setOptionTPH([])
      setSelectHarvester(null)
    }
  }
  const [error, setError] = useState(false)
  const [success, setSuccess] = useState(false)
  const [scanQROpen, setScanQROpen] = useState(false)

  const handleUpdateBPBKS = async (values: BPBKSFormData, actions: FormikHelpers<BPBKSFormData>) => {
    try {
      const finalValues = {
        blockId: values?.tphs[0]?.blockId,
        harvesterId: values?.harvesterId,
        cutNumber: values?.cutNumber,
        tphId: values?.tphs[0]?.tphId,
        plantingYear: values?.tphs[0]?.plantingYear,
        numberOfLength: values?.tphs[0]?.numberOfLength || 0,
        loose: values?.tphs[0]?.loose || 0,
        ripeFruitChecked: values?.tphs[0]?.ripeFruitChecked || 0,
        rawFruitChecked: values?.tphs[0]?.rawFruitChecked || 0,
        lateRipeChecked: values?.tphs[0]?.lateRipeChecked || 0,
        rottenFruitChecked: values?.tphs[0]?.rottenFruitChecked || 0,
        longHandleChecked: values?.tphs[0]?.longHandleChecked || 0,
        looseChecked: values?.tphs[0]?.looseChecked !== undefined && values?.tphs[0]?.looseChecked !== null
          ? parseFloat(values.tphs[0].looseChecked.toString())
          : 0,
        abnormalFruitChecked: values?.tphs[0]?.abnormalFruitChecked || 0,
        sunburnFruitChecked: values?.tphs[0]?.sunburnFruitChecked || 0,
      }
      await dispatch.ePlantation.bpbks.updateBPBKS({ ...finalValues, id: initEditValue?.id! }).unwrap()
      if (props.callback) props.callback()
      handleCloseDialog()
      setSuccess(true)
      actions.resetForm()
    } catch (e) {
      setError(true)
    }
  }

  const handleCreateBPBKS = async (values: BPBKSFormData, actions: FormikHelpers<BPBKSFormData>) => {
    const payloadTPHs = values.tphs.map((e) => {
      const tempPayload: payloadTPHs = {}
      tempPayload.blockId = e?.blockId
      tempPayload.tphId = e?.tphId
      tempPayload.numberOfLength = e?.numberOfLength
      tempPayload.loose = e?.loose
      tempPayload.ripeFruitChecked = e?.ripeFruitChecked
      tempPayload.rawFruitChecked = e?.rawFruitChecked
      tempPayload.lateRipeChecked = e?.lateRipeChecked
      tempPayload.rottenFruitChecked = e?.rottenFruitChecked
      tempPayload.longHandleChecked = e?.longHandleChecked
      tempPayload.looseChecked = e?.looseChecked !== undefined && e?.looseChecked !== null
        ? parseFloat(e.looseChecked.toString())
        : 0
      tempPayload.abnormalFruitChecked = e?.abnormalFruitChecked || 0
      tempPayload.sunburnFruitChecked = e?.sunburnFruitChecked || 0
      tempPayload.plantingYear = e?.plantingYear
      return tempPayload
    })

    const payload: BPBKSFormData = {
      divisionId: values.divisionId,
      date: q?.dateBpbks,
      foremanId: q?.foremanId,
      harvesterId: values.harvesterId,
      cutNumber: values.cutNumber,
      tphs: payloadTPHs
    }

    try {
      const result = await dispatch.ePlantation.bpbks.createBPBKS(payload).unwrap()
      
      // Upload photos if available
      const createdTphs = result?.data?.response?.tphs || []
      for (let i = 0; i < values.tphs.length; i++) {
        const tph = values.tphs[i]
        const createdTph = createdTphs[i]
        if (createdTph?.id && (tph.photoFruitFront || tph.photoFruitBack || tph.photoFruitSide || tph.photoKrani)) {
          try {
            await System.instance.ePlantation.bpbks.uploadPhotos(createdTph.id, {
              photoFruitFront: tph.photoFruitFront as File,
              photoFruitBack: tph.photoFruitBack as File,
              photoFruitSide: tph.photoFruitSide as File,
              photoKrani: tph.photoKrani as File,
            })
          } catch (_) {}
        }
      }

      if (props.callback) props.callback()
      handleCloseDialog()
      setSuccess(true)
      actions.resetForm()
    } catch (e) {
      setError(true)
    }

  }

  const openCloseState = props.openCloseState
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [open, setOpenDialog] = openCloseState
  const title = isEdit ? 'Ubah BPBKS' : 'Tambah BPBKS'
  const submitButtonLabel = title
  const [optionTPH, setOptionTPH] = useState<any>([]);
  const handleSubmit = isEdit ? handleUpdateBPBKS : handleCreateBPBKS
  const employeesList = useSelector((state: RootState) => state.ePlantation.employee.employeesList.data || [])
  const organizationOptions = useOrganizationOptions({})
  const employeeOption = employeeListToOptionSearch(employeesList)
  // const employeeOption = useEmployeeOptionsAutobox({ division: q.divisionId })
  const blockOptions = useBlockOptions({ division: q?.divisionId })
  const divisionOptions = useDivisionOptions({})
  // const harvesterOptions = useEmployeeOptions({})
  // const tphlist = useTPHList({})

  async function getTPHOptionEdit(blockId: string) {
    await dispatch.ePlantation.tph.getTHPList({ block: blockId }).unwrap().then((res) => {
      const dataTPH: TPHType[] = res?.data?.response ?? []
      setOptionTPH([tphsListToOptionsProps(dataTPH)])
    })
  }


  const c = useStyles()
  useEffect(() => {
    if (q?.divisionId) {
      dispatch.ePlantation.division.getDivisionDetail({ id: q?.divisionId }).unwrap()
      dispatch.ePlantation.employee.getEmployeeList({ division: q?.divisionId }).unwrap()
    }
  }, [q?.divisionId, q?.foremanId])

  useEffect(() => {
    if (initEditValue) {
      setSelectHarvester({
        ...selectHarvester,
        id: initEditValue?.harvester?.id,
        label: `${initEditValue?.harvester?.nip} - ${initEditValue?.harvester?.name}`,
        value: initEditValue?.harvester?.id
      })
      if (initEditValue?.tph?.block?.id)
        getTPHOptionEdit(initEditValue?.tph?.block?.id || '')
    }
  }, [initEditValue])
  return (
    <>
      <Formik
        initialValues={initialValue}
        onSubmit={handleSubmit}
        validationSchema={validationSchema}
        enableReinitialize
        sx={{ overflow: 'hidden' }}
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
                }
              }}
              submitButtonProps={{
                disabled: formikProps.isSubmitting,
                startIcon: formikProps.isSubmitting ? <CircularProgress size={20} /> : <></>
              }}
            >
              <Form
                id={`${isEdit ? 'edit' : 'create'}-bpbks-form`}
                aria-label={'form'}
                noValidate
                className={c.scroolbar}
              >
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      required
                      id={'organizationId'}
                      disabled
                      className={c?.customDisable}
                      name={'organizationId'}
                      onChange={formikProps.handleChange}
                      value={values.organizationId}
                      label={'Organisasi'}
                      options={organizationOptions}
                      placeholder={'Pilih Organisasi'}
                      helperText={
                        formikProps.touched.organizationId && errors.organizationId
                      }
                      onBlur={formikProps.handleChange}
                      error={
                        formikProps.touched.organizationId &&
                        Boolean(errors.organizationId)
                      }
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      required
                      id={'divisionId'}
                      disabled
                      className={c?.customDisable}
                      name={'divisionId'}
                      onChange={formikProps.handleChange}
                      value={values.divisionId}
                      label={'Divisi'}
                      helperText={
                        formikProps.touched.divisionId && errors.divisionId
                      }
                      options={divisionOptions}
                      placeholder={'Pilih Divisi'}
                      onBlur={formikProps.handleBlur}
                      error={
                        formikProps.touched.divisionId &&
                        Boolean(errors.divisionId)
                      }
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      required
                      id={'foremanId'}
                      disabled
                      className={c?.customDisable}
                      name={'foremanId'}
                      onChange={formikProps.handleChange}
                      value={values.foremanId}
                      label={'Mandor'}
                      options={employeeOption}
                      placeholder={'Dodi - 12345 - Mandor'}
                      helperText={
                        formikProps.touched.foremanId && errors.foremanId
                      }
                      onBlur={formikProps.handleChange}
                      error={
                        formikProps.touched.foremanId &&
                        Boolean(errors.foremanId)
                      } />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                      <MobileDatePicker
                        label="Tanggal"
                        value={values.date}
                        disabled
                        onChange={(newValue) => {
                          if (newValue) {
                            formikProps.setValues({
                              ...values,
                              date: newValue,
                            })
                          }
                        }}
                        inputFormat="dd/MM/yyyy"
                        renderInput={(params) => <TextField
                          disabled
                          className={c?.customDisable}
                          name="date" {...params}
                          placeholder={'Pilih Tahun'}
                          helperText={
                            formikProps.touched.date && errors.date
                          }
                          InputLabelProps={{ shrink: true }}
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
                    <Autocomplete
                      disablePortal
                      id="harvesterId-bpbks"
                      options={employeeOption}
                      isOptionEqualToValue={(option, value) => option?.id === value?.id}
                      getOptionLabel={(option) => option?.displayValue || option?.label || ''}
                      onChange={(e, newVal) => {
                        formikProps.setValues({
                          ...values,
                          harvesterId: newVal?.id,
                        })
                        setSelectHarvester(newVal)
                      }}
                      value={selectHarvester || null}
                      disabled={Boolean(isEdit)}
                      renderInput={(params: any) => <TextField {...params}
                        fullWidth={true} name={'userId'}
                        label={'Nama Pemanen'}
                        disabled={Boolean(isEdit)}
                        className={(Boolean(isEdit)) ? `${c.customDisable}` : ''}
                        InputLabelProps={{ shrink: true }}
                        inputProps={{
                          ...params.inputProps,
                          autoComplete: 'off',
                        }}
                        placeholder={'Dodi - 12345 - Mandor'}
                        onBlur={formikProps.handleBlur}
                        error={formikProps.touched.harvesterId && Boolean(errors.harvesterId)}
                        helperText={formikProps.touched.harvesterId && errors.harvesterId}
                        required
                      />
                      }
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      id={'cutNumber'}
                      name={'cutNumber'}
                      label={'No. Potong'}
                      InputLabelProps={{ shrink: true }}
                      placeholder={'contoh: 1'}
                      value={values.cutNumber}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.cutNumber && Boolean(errors.cutNumber)}
                      helperText={formikProps.touched.cutNumber && errors.cutNumber}
                      type={'number'}
                      required
                      // @ts-ignore
                      onWheel={event => event.target.blur()}
                    />
                  </Grid>
                </Grid>
                {typeof errors.tphs === "string" &&
                  <Grid item xs={12} md={12}>
                    <small style={{ color: "#E95675" }}>{typeof errors?.tphs === "string" ? `*${errors?.tphs}` : ""}</small>
                  </Grid>
                }
                <Grid container spacing={3}>
                  <Grid item xs={12} md={12} sx={{ marginTop: 3 }}>
                    <FieldArray name="tphs">
                      {({ insert, remove, push }) => (
                        <>
                          {!initEditValue &&
                            <Box sx={{ display: 'flex', gap: 2, marginBottom: '20px' }}>
                              <Button
                                variant="outlined"
                                startIcon={<QrCodeScannerIcon />}
                                onClick={() => setScanQROpen(true)}
                              >
                                Scan QR
                              </Button>
                              <Button
                                onClick={() => {
                                  push({
                                    blockId: '',
                                    plantingYear: '',
                                    tphId: '',
                                    numberOfLength: 0,
                                    loose: 0,
                                    ripeFruitChecked: 0,
                                    rawFruitChecked: 0,
                                    lateRipeChecked: 0,
                                    rottenFruitChecked: 0,
                                    longHandleChecked: 0,
                                    looseChecked: 0,
                                    abnormalFruitChecked: 0,
                                    sunburnFruitChecked: 0,
                                    photoFruitFront: null,
                                    photoFruitBack: null,
                                    photoFruitSide: null,
                                    photoKrani: null
                                  })
                                  setOptionTPH([...optionTPH, []])
                                }}
                              >
                                Tambah TPH Manual
                              </Button>
                            </Box>
                          }

                          {/* Scan QR Dialog */}
                          <ScanQRDialog
                            openCloseState={[scanQROpen, setScanQROpen]}
                            dispatch={dispatch}
                            onScanSuccess={(data) => {
                              setTimeout(() => {
                                try {
                                  push({
                                    blockId: data.blockId,
                                    plantingYear: data.plantingYear?.[0] || '',
                                    tphId: data.tphId,
                                    numberOfLength: 0,
                                    loose: 0,
                                    ripeFruitChecked: 0,
                                    rawFruitChecked: 0,
                                    lateRipeChecked: 0,
                                    rottenFruitChecked: 0,
                                    longHandleChecked: 0,
                                    looseChecked: 0,
                                    abnormalFruitChecked: 0,
                                    sunburnFruitChecked: 0,
                                    photoFruitFront: null,
                                    photoFruitBack: null,
                                    photoFruitSide: null,
                                    photoKrani: null
                                  })

                                  setFieldValue('organizationId', data.organizationId)
                                  setFieldValue('divisionId', data.divisionId)

                                  dispatch.ePlantation.tph.getTHPList({ block: data.blockId }).unwrap().then((res) => {
                                    const dataTPH: TPHType[] = res?.data?.response ?? []
                                    setOptionTPH((prev: any[]) => [...prev, tphsListToOptionsProps(dataTPH)])
                                }).catch(err => {
                                  console.error('Error loading TPH options:', err)
                                })
                              } catch (error) {
                                console.error('Error in onScanSuccess:', error)
                              }
                              }, 0)
                            }}
                          />

                          {
                            values.tphs?.map((e, index) => {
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
                                                setOptionTPH([...optionTPH.filter((fil: any, ind: number) => ind !== index)])
                                              }}
                                                className={c.iconInCard}
                                              >
                                                <DeleteOutlineOutlinedIcon />
                                              </IconButton>
                                            </Grid>
                                          }
                                          <Grid item xs={12} md={6}>
                                            <SelectBox
                                              fullWidth={true}
                                              options={blockOptions}
                                              id={`tphs.${index}.blockId`}
                                              name={`tphs.${index}.blockId`}
                                              label={'Blok'}
                                              value={values.tphs[index] && values.tphs[index].blockId}
                                              placeholder={'Pilih Blok'}
                                              onChange={(e) => {
                                                const val = e.target.value as string
                                                setFieldValue(`tphs.${index}.blockId`, val)
                                                setFieldValue(`tphs.${index}.plantingYear`, '')
                                                setFieldValue(`tphs.${index}.tphId`, '')
                                              }}
                                              //  @ts-ignore
                                              // eslint-disable-next-line react/jsx-no-duplicate-props
                                              value={values.tphs[index] && values.tphs[index].blockId}
                                              // @ts-ignore
                                              error={(errors.tphs && formikProps.touched.tphs) && (formikProps.touched.tphs[index]?.blockId && Boolean((errors.tphs[index])?.blockId))}
                                              // @ts-ignore
                                              helperText={(errors.tphs && formikProps.touched.tphs) && (formikProps.touched.tphs[index])?.blockId && (errors.tphs[index])?.blockId}
                                              required
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={6}>
                                            <SelectBox
                                              fullWidth={true}
                                              options={function () {
                                                // @ts-ignore
                                                const found = blockOptions?.find((b) => b?.value == values.tphs[index].blockId)?.plantingYear || []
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
                                              }()}
                                              id={`tphs.${index}.plantingYear`}
                                              name={`tphs.${index}.plantingYear`}
                                              label={'Pilih Tahun Tanam'}
                                              value={values.tphs[index] && values.tphs[index].plantingYear}
                                              placeholder={'Pilih Tahun Tanam'}
                                              onChange={(e) => {
                                                const val = e.target.value as string
                                                setFieldValue(`tphs.${index}.plantingYear`, val)
                                              }}
                                              //  @ts-ignore
                                              // eslint-disable-next-line react/jsx-no-duplicate-props
                                              value={values.tphs[index] && values.tphs[index].plantingYear}
                                              // @ts-ignore
                                              error={(errors.tphs && formikProps.touched.tphs) && (formikProps.touched.tphs[index]?.plantingYear && Boolean((errors.tphs[index])?.plantingYear))}
                                              // @ts-ignore
                                              helperText={(errors.tphs && formikProps.touched.tphs) && (formikProps.touched.tphs[index])?.plantingYear && (errors.tphs[index])?.plantingYear}
                                              required
                                              disabled={values.tphs[index] && !Boolean(values.tphs[index].blockId)}
                                              className={(values.tphs[index] && !Boolean(values.tphs[index].blockId) ? c?.customDisable : '')}
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={6}>
                                            <SelectBox
                                              fullWidth={true}
                                              // @ts-ignore
                                              options={optionTPH?.length > 0 ? optionTPH[index] : []}
                                              id={`tphs.${index}.tphId`}
                                              name={`tphs.${index}.tphId`}
                                              label={'TPH'}
                                              value={values.tphs[index] && values.tphs[index].tphId}
                                              placeholder={'Pilih TPH'}
                                              onFocus={async () => {
                                                if (values.tphs[index])
                                                  await dispatch.ePlantation.tph.getTHPList({ block: values.tphs[index].blockId }).unwrap().then((res) => {
                                                    const dataTPH: TPHType[] = res?.data?.response ?? []
                                                    setOptionTPH([...optionTPH.filter((fil: any, ind: number) => ind !== index), tphsListToOptionsProps(dataTPH)])
                                                  })
                                              }}
                                              onChange={(e) => {
                                                const val = e.target.value as string
                                                // @ts-ignore
                                                if (val !== '') {
                                                  setFieldValue(`tphs.${index}.tphId`, val)
                                                }
                                              }}
                                              //  @ts-ignore
                                              // eslint-disable-next-line react/jsx-no-duplicate-props
                                              value={values.tphs[index] && values.tphs[index].tphId}
                                              // @ts-ignore
                                              error={(errors.tphs && formikProps.touched.tphs) && (formikProps.touched.tphs[index]?.tphId && Boolean((errors.tphs[index])?.tphId))}
                                              // @ts-ignore
                                              helperText={(errors.tphs && formikProps.touched.tphs) && (formikProps.touched.tphs[index])?.tphId && (errors.tphs[index])?.tphId}
                                              required
                                              disabled={values.tphs[index] && !Boolean(values.tphs[index].blockId)}
                                              className={(values.tphs[index] && !Boolean(values.tphs[index].blockId) ? c?.customDisable : '')}
                                            />
                                          </Grid>
                                          {/* ── SECTION: Masukkan Hasil Panen ── */}
                                          <Grid item xs={12} md={12}>
                                            <Typography variant="subtitle1" fontWeight="bold" sx={{ mt: 1 }}>
                                              Masukkan Hasil Panen
                                            </Typography>
                                          </Grid>
                                          <Grid item xs={12} md={6}>
                                            <TextField
                                              fullWidth={true}
                                              id={`tphs.${index}.numberOfLength`}
                                              name={`tphs.${index}.numberOfLength`}
                                              label={`Jumlah JJG`}
                                              InputLabelProps={{ shrink: true }}
                                              type={`number`}
                                              placeholder={'Contoh: 50'}
                                              value={values!?.tphs![index]?.numberOfLength}
                                              onChange={(event) => {
                                                const val = event.target.value as string
                                                if (values?.tphs) {
                                                  const agregatVal = (_.toNumber(values!?.tphs![index]?.rawFruitChecked) + _.toNumber(values!?.tphs![index]?.lateRipeChecked) + _.toNumber(values!?.tphs![index]?.rottenFruitChecked))
                                                  const ripeFruitChecked = _.toNumber(val) - agregatVal
                                                  setFieldValue(`tphs.${index}.ripeFruitChecked`, ripeFruitChecked)
                                                }
                                                setFieldValue(`tphs.${index}.numberOfLength`, val)
                                              }}
                                              onBlur={formikProps.handleBlur}
                                              // @ts-ignore
                                              error={(formikProps.touched.tphs && errors.tphs) && (formikProps.touched.tphs[index]?.numberOfLength && Boolean(errors.tphs[index]?.numberOfLength))}
                                              // @ts-ignore
                                              helperText={(formikProps.touched.tphs && errors.tphs) && (formikProps.touched.tphs[index]?.numberOfLength && errors.tphs[index]?.numberOfLength)}
                                              required
                                              // @ts-ignore
                                              onWheel={event => event.target.blur()}
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={6}>
                                            <TextField
                                              fullWidth={true}
                                              id={`tphs.${index}.ripeFruitChecked`}
                                              name={`tphs.${index}.ripeFruitChecked`}
                                              label={`Buah Matang`}
                                              InputLabelProps={{ shrink: true }}
                                              type={`number`}
                                              placeholder={'Auto dihitung'}
                                              value={values!?.tphs![index]?.ripeFruitChecked}
                                              onChange={formikProps.handleChange}
                                              disabled
                                              className={c?.customDisable}
                                              onBlur={formikProps.handleBlur}
                                              // @ts-ignore
                                              error={(errors.tphs && formikProps.touched.tphs) && (formikProps.touched.tphs[index]?.ripeFruitChecked && Boolean((errors.tphs[index])?.ripeFruitChecked))}
                                              // @ts-ignore
                                              helperText={(errors.tphs && formikProps.touched.tphs) && (formikProps.touched.tphs[index])?.ripeFruitChecked && (errors.tphs[index])?.ripeFruitChecked}
                                              required
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={6}>
                                            <TextField
                                              fullWidth={true}
                                              id={`tphs.${index}.rawFruitChecked`}
                                              name={`tphs.${index}.rawFruitChecked`}
                                              label={`Buah Mentah`}
                                              InputLabelProps={{ shrink: true }}
                                              type={`number`}
                                              placeholder={'Contoh: 5'}
                                              value={values!?.tphs![index]?.rawFruitChecked}
                                              onChange={(event) => {
                                                const val = event.target.value
                                                if (values?.tphs) {
                                                  const agregatVal = (_.toNumber(val) + _.toNumber(values!?.tphs![index]?.lateRipeChecked) + _.toNumber(values!?.tphs![index]?.rottenFruitChecked))
                                                  const ripeFruitChecked = _.toNumber(values!?.tphs![index]?.numberOfLength) - agregatVal
                                                  setFieldValue(`tphs.${index}.ripeFruitChecked`, ripeFruitChecked)
                                                }
                                                setFieldValue(`tphs.${index}.rawFruitChecked`, val)
                                              }}
                                              onBlur={formikProps.handleBlur}
                                              // @ts-ignore
                                              error={(errors.tphs && formikProps.touched.tphs) && (formikProps.touched.tphs[index]?.rawFruitChecked && Boolean((errors.tphs[index])?.rawFruitChecked))}
                                              // @ts-ignore
                                              helperText={(errors.tphs && formikProps.touched.tphs) && (formikProps.touched.tphs[index])?.rawFruitChecked && (errors.tphs[index])?.rawFruitChecked}
                                              required
                                              // @ts-ignore
                                              onWheel={event => event.target.blur()}
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={6}>
                                            <TextField
                                              fullWidth={true}
                                              id={`tphs.${index}.lateRipeChecked`}
                                              name={`tphs.${index}.lateRipeChecked`}
                                              label={`Buah Overripe`}
                                              InputLabelProps={{ shrink: true }}
                                              type={`number`}
                                              placeholder={'Contoh: 8'}
                                              value={values!?.tphs![index]?.lateRipeChecked}
                                              onChange={(event) => {
                                                const val = event.target.value
                                                if (values?.tphs) {
                                                  const agregatVal = (_.toNumber(values!?.tphs![index]?.rawFruitChecked) + _.toNumber(val) + _.toNumber(values!?.tphs![index]?.rottenFruitChecked))
                                                  const ripeFruitChecked = _.toNumber(values!?.tphs![index]?.numberOfLength) - agregatVal
                                                  setFieldValue(`tphs.${index}.ripeFruitChecked`, ripeFruitChecked)
                                                }
                                                setFieldValue(`tphs.${index}.lateRipeChecked`, val)
                                              }}
                                              onBlur={formikProps.handleBlur}
                                              // @ts-ignore
                                              error={(errors.tphs && formikProps.touched.tphs) && (formikProps.touched.tphs[index]?.lateRipeChecked && Boolean((errors.tphs[index])?.lateRipeChecked))}
                                              // @ts-ignore
                                              helperText={(errors.tphs && formikProps.touched.tphs) && (formikProps.touched.tphs[index])?.lateRipeChecked && (errors.tphs[index])?.lateRipeChecked}
                                              required
                                              // @ts-ignore
                                              onWheel={event => event.target.blur()}
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={6}>
                                            <TextField
                                              fullWidth={true}
                                              id={`tphs.${index}.rottenFruitChecked`}
                                              name={`tphs.${index}.rottenFruitChecked`}
                                              label={`Buah Busuk`}
                                              InputLabelProps={{ shrink: true }}
                                              type={`number`}
                                              placeholder={'Contoh: 3'}
                                              value={values!?.tphs![index]?.rottenFruitChecked}
                                              onChange={(event) => {
                                                const val = event.target.value
                                                if (values?.tphs) {
                                                  const agregatVal = (_.toNumber(values!?.tphs![index]?.rawFruitChecked) + _.toNumber(values!?.tphs![index]?.lateRipeChecked) + _.toNumber(val))
                                                  const ripeFruitChecked = _.toNumber(values!?.tphs![index]?.numberOfLength) - agregatVal
                                                  setFieldValue(`tphs.${index}.ripeFruitChecked`, ripeFruitChecked)
                                                }
                                                setFieldValue(`tphs.${index}.rottenFruitChecked`, val)
                                              }}
                                              onBlur={formikProps.handleBlur}
                                              // @ts-ignore
                                              error={(errors.tphs && formikProps.touched.tphs) && (formikProps.touched.tphs[index]?.rottenFruitChecked && Boolean((errors.tphs[index])?.rottenFruitChecked))}
                                              // @ts-ignore
                                              helperText={(errors.tphs && formikProps.touched.tphs) && (formikProps.touched.tphs[index])?.rottenFruitChecked && (errors.tphs[index])?.rottenFruitChecked}
                                              required
                                              // @ts-ignore
                                              onWheel={event => event.target.blur()}
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={6}>
                                            <TextField
                                              fullWidth={true}
                                              id={`tphs.${index}.looseChecked`}
                                              name={`tphs.${index}.looseChecked`}
                                              label={`Brondolan (Kg)`}
                                              InputLabelProps={{ shrink: true }}
                                              type={`number`}
                                              inputProps={{ step: '0.1' }}
                                              placeholder={'Contoh: 1.5'}
                                              value={values!?.tphs![index]?.looseChecked}
                                              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                                                let val: string = e.target.value.replace(',', '.')
                                                if (val.includes('.')) {
                                                  const parts: string[] = val.split('.')
                                                  if (parts[1] && parts[1].length > 1) {
                                                    val = `${parts[0]}.${parts[1].slice(0, 1)}`
                                                  }
                                                }
                                                setFieldValue(`tphs.${index}.looseChecked`, val)
                                              }}
                                              onBlur={formikProps.handleBlur}
                                              // @ts-ignore
                                              error={(errors.tphs && formikProps.touched.tphs) && (formikProps.touched.tphs[index]?.looseChecked && Boolean((errors.tphs[index])?.looseChecked))}
                                              // @ts-ignore
                                              helperText={(errors.tphs && formikProps.touched.tphs) && (formikProps.touched.tphs[index])?.looseChecked && (errors.tphs[index])?.looseChecked}
                                              required
                                              onWheel={(event: React.WheelEvent<HTMLDivElement>) => (event.target as HTMLElement).blur()}
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={6}>
                                            <TextField
                                              fullWidth={true}
                                              label={`Total JJG Siap Angkut`}
                                              InputLabelProps={{ shrink: true }}
                                              type={`number`}
                                              value={
                                                Math.max(0,
                                                  _.toNumber(values!?.tphs![index]?.numberOfLength)
                                                  - _.toNumber(values!?.tphs![index]?.rawFruitChecked)
                                                  - _.toNumber(values!?.tphs![index]?.rottenFruitChecked)
                                                  - _.toNumber(values!?.tphs![index]?.lateRipeChecked)
                                                  - _.toNumber(values!?.tphs![index]?.abnormalFruitChecked)
                                                )
                                              }
                                              disabled
                                              className={c?.customDisable}
                                              InputProps={{ readOnly: true }}
                                            />
                                          </Grid>

                                          {/* ── SECTION: Kualitas Panen ── */}
                                          <Grid item xs={12} md={12}>
                                            <Typography variant="subtitle1" fontWeight="bold" sx={{ mt: 1 }}>
                                              Kualitas Panen
                                            </Typography>
                                          </Grid>
                                          <Grid item xs={12} md={6}>
                                            <TextField
                                              fullWidth={true}
                                              id={`tphs.${index}.longHandleChecked`}
                                              name={`tphs.${index}.longHandleChecked`}
                                              label={`Gagang Panjang (Janjang)`}
                                              InputLabelProps={{ shrink: true }}
                                              type={`number`}
                                              placeholder={'Contoh: 2'}
                                              value={values!?.tphs![index]?.longHandleChecked}
                                              onChange={formikProps.handleChange}
                                              onBlur={formikProps.handleBlur}
                                              // @ts-ignore
                                              error={(errors.tphs && formikProps.touched.tphs) && (formikProps.touched.tphs[index]?.longHandleChecked && Boolean((errors.tphs[index])?.longHandleChecked))}
                                              // @ts-ignore
                                              helperText={(errors.tphs && formikProps.touched.tphs) && (formikProps.touched.tphs[index])?.longHandleChecked && (errors.tphs[index])?.longHandleChecked}
                                              required
                                              // @ts-ignore
                                              onWheel={event => event.target.blur()}
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={6}>
                                            <TextField
                                              fullWidth={true}
                                              id={`tphs.${index}.abnormalFruitChecked`}
                                              name={`tphs.${index}.abnormalFruitChecked`}
                                              label={`Buah Abnormal (Janjang)`}
                                              InputLabelProps={{ shrink: true }}
                                              type={`number`}
                                              placeholder={'Contoh: 1'}
                                              value={values!?.tphs![index]?.abnormalFruitChecked ?? 0}
                                              onChange={formikProps.handleChange}
                                              onBlur={formikProps.handleBlur}
                                              // @ts-ignore
                                              onWheel={event => event.target.blur()}
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={6}>
                                            <TextField
                                              fullWidth={true}
                                              id={`tphs.${index}.sunburnFruitChecked`}
                                              name={`tphs.${index}.sunburnFruitChecked`}
                                              label={`Buah Matahari (Janjang)`}
                                              InputLabelProps={{ shrink: true }}
                                              type={`number`}
                                              placeholder={'Contoh: 1'}
                                              value={values!?.tphs![index]?.sunburnFruitChecked ?? 0}
                                              onChange={formikProps.handleChange}
                                              onBlur={formikProps.handleBlur}
                                              // @ts-ignore
                                              onWheel={event => event.target.blur()}
                                            />
                                          </Grid>
                                          
                                          {/* Photo Upload Fields - layout 2-2 */}
                                          <Grid item xs={12} md={12}>
                                            <Typography variant="subtitle1" fontWeight="bold" sx={{ mt: 1 }}>
                                              Foto
                                            </Typography>
                                          </Grid>
                                          <Grid item xs={12} md={6}>
                                            <PhotoUploadField
                                              label="Foto Krani *"
                                              value={values!?.tphs![index]?.photoKrani as File}
                                              onChange={(file) => setFieldValue(`tphs.${index}.photoKrani`, file)}
                                              helperText="Max 5MB, JPG/PNG"
                                              // @ts-ignore
                                              error={(errors.tphs && formikProps.touched.tphs) && (formikProps.touched.tphs[index]?.photoKrani && (errors.tphs[index])?.photoKrani)}
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={6}>
                                            <PhotoUploadField
                                              label="Foto Buah Depan *"
                                              value={values!?.tphs![index]?.photoFruitFront as File}
                                              onChange={(file) => setFieldValue(`tphs.${index}.photoFruitFront`, file)}
                                              helperText="Max 5MB, JPG/PNG"
                                              // @ts-ignore
                                              error={(errors.tphs && formikProps.touched.tphs) && (formikProps.touched.tphs[index]?.photoFruitFront && (errors.tphs[index])?.photoFruitFront)}
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={6}>
                                            <PhotoUploadField
                                              label="Foto Buah Belakang *"
                                              value={values!?.tphs![index]?.photoFruitBack as File}
                                              onChange={(file) => setFieldValue(`tphs.${index}.photoFruitBack`, file)}
                                              helperText="Max 5MB, JPG/PNG"
                                              // @ts-ignore
                                              error={(errors.tphs && formikProps.touched.tphs) && (formikProps.touched.tphs[index]?.photoFruitBack && (errors.tphs[index])?.photoFruitBack)}
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={6}>
                                            <PhotoUploadField
                                              label="Foto Buah Samping *"
                                              value={values!?.tphs![index]?.photoFruitSide as File}
                                              onChange={(file) => setFieldValue(`tphs.${index}.photoFruitSide`, file)}
                                              helperText="Max 5MB, JPG/PNG"
                                              // @ts-ignore
                                              error={(errors.tphs && formikProps.touched.tphs) && (formikProps.touched.tphs[index]?.photoFruitSide && (errors.tphs[index])?.photoFruitSide)}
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
        title={'Berhasil!'}
        message={'Hasil Panen Telah Ditambahkan dan Menunggu Untuk Diangkut'}
        variant={'success'}
        onClickOuterDialog={() => setSuccess(false)}
        primaryButtonProps={{
          label: 'Ok',
          onClick(): void | Promise<void> {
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

export default CreateOrEditBPBKSDialog