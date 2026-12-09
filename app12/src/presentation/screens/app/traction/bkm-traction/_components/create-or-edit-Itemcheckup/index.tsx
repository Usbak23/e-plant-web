import React, { useEffect, useRef, useState } from 'react'
import { ComponentProps } from '@app/model/ComponentProps'
import { HTTPErrorType } from '@app/model/ResponseType'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog'
import Grid from '@mui/material/Grid'
import * as Yup from 'yup'
import SelectBox from '@components/select-box'
// import {ItemCheckupFormData, ItemCheckupType} from '@app/model/CheckupItem'
import { ItemCheckupFormData, ItemCheckupType } from '@app/model/ItemCheckup'
import MainDialog, { MainDialogProps } from "@app/presentation/components/main-dialog";
import TextField from "@mui/material/TextField";
import CircularProgress from '@mui/material/CircularProgress'
import { Theme } from '@mui/material/styles'
import { makeStyles } from '@mui/styles'
import LocalizationProvider from '@mui/lab/LocalizationProvider'
import MobileDatePicker from '@mui/lab/MobileDatePicker'
import InputAdornment from '@mui/material/InputAdornment'
import TodayIcon from '@mui/icons-material/Today'
import AdapterDateFns from '@mui/lab/AdapterDateFns';
import { useBlockOptions } from '@domain/redux/e-plantation/block/hook'
import { useSubActivityWithCategoryOptions } from '@domain/redux/e-plantation/sub-activity/hook'
import * as _ from 'lodash'
import { useAllLoadOptions, useAllLoads, useUnitLoadOptions, useUnitLoads, useUomOptions } from '@domain/redux/e-plantation/master/hook'
// import TimeItemCheckupMaintenanceDialog from '../../../../_components/create-or-edit-Item/TimeItemCheckupMaintenanceDialog'
import TimeItemCheckupMaintenanceDialog from '@app/presentation/screens/app/master/tools-and-equipment/_components/item/_components/create-or-edit-Item/TimeItemCheckupMaintenanceDialog'
import { useDivisionOptions } from '@domain/redux/e-plantation/division/hook'
import { FieldArray, Form, Formik, FormikHelpers, useFormik } from 'formik'
import { fixedTwoNum } from '@app/presentation/utils/data'
import { parseInt } from 'lodash'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'
import AutocompleteSingleBoxed from '@app/presentation/components/autocomplete-single-boxed'
import { useEmployeeOptions, useEmployeeOptionsAutoboxReused } from '@domain/redux/e-plantation/employee/hook'
import { Autocomplete, Box, Button, Paper, Typography } from '@mui/material'
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import { useSelector } from 'react-redux'
import { RootState } from '@domain/redux/store'
import { useCategoryOptions } from '@domain/redux/e-plantation/category-item/hook'
import { useMasterItemOptions, useMasterItemWithParamsOptions } from '@domain/redux/e-plantation/master-item/hook'
import NumberFormat from 'react-number-format'
import { itemListToOptionProps, useItemListParams, useItemListWithParams } from '@domain/redux/e-plantation/item/hook'
import { RawMaterialType } from '@app/model/RawMaterial'
import IconButton from '@mui/material/IconButton'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import { useRawMaterialOptionsByOrganization } from '@domain/redux/e-plantation/raw-material/hook'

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
  customArrow: {
    "& .MuiSvgIcon-root": {
      display: "none !important"
    },
  },
  iconInCard: {
    color: '#FFF',
    borderRadius: 10,
    marginLeft: 4,
    backgroundColor: '#24272B',
    '&:hover': {
      background: "#24272B"
    },
  },
}));

export interface CreateOrEditItemCheckupDialogProps extends ComponentProps {
  initEditValue?: ItemCheckupType
  isEdit?: Boolean
  materials?: RawMaterialType[]
  isDetail?: Boolean
  openCloseState: MainDialogProps['openCloseState']
  callback?: () => void
  organizationId?: string
  bbmBase?: number
  personResponsible?: string
}

const CreateOrEditItemCheckupDialog: React.FC<CreateOrEditItemCheckupDialogProps> = ({ db, dispatch, router, isEdit, isDetail, initEditValue, ...props }) => {
  const statusNetwork = networkStatus()
  const buttonRef = useRef<HTMLButtonElement>(null)
  const classes = useStyles()
  const timeRange = useState<string | undefined>(isEdit ? initEditValue?.time || '' : '')
  const [stateTimeRange, setStateTimeRange] = timeRange
  // const timeRangeStr = stateTimeRange === undefined ? '' : stateTimeRange
  const dataList = db.ePlantation.block.blocksList.data

  const openCloseState = props.openCloseState
  const [openDialog, setOpenDialog] = openCloseState
  const openCloseStateTimeDialog = useState(false)
  const [open, setOpen] = openCloseStateTimeDialog
  const [error, setError] = useState(false)
  const [subActivityName, setSubActivityName] = useState<any>()
  const [divisionSelected, setDivisionSelected] = useState(isEdit ? initEditValue?.division?.id || '' : '')
  const [selectedCategory, setSelectedCategory] = React.useState(isEdit ? initEditValue?.item?.itemMaster?.categoryItem?.id || '' : '')
  const [selectedMasterId, setSelectedMasterId] = React.useState(isEdit ? initEditValue?.item?.itemMaster?.id || '' : '')
  const [selectedOrganization, setSelectedOrganization] = React.useState(isEdit ? initEditValue?.item?.organization?.id || '' : '')
  const blockOptions = useBlockOptions({ division: divisionSelected })
  // const [payload, setPayload] = useState<ItemCheckupFormData>({
  //   organizationId: '',
  //   divisionId: ''
  // })

  // const resetStateValues = () => {
  //   setPayload({
  //     organizationId: ''
  //   })
  // }

  const title = isEdit ? 'Ubah Aktivitas Harian' : 'Tambah Aktivitas Harian'
  const submitButtonLabel = title
  const [success, setSuccess] = React.useState(false)
  const [selectedUnitLoad, setSelectedUnitLoad] = useState(isEdit ? initEditValue?.unitLoad?.id || '' : '')
  const organizationOptions = useOrganizationOptions({})
  const createError: HTTPErrorType = db.ePlantation.itemCheckup.createStatus.error
  const editError: HTTPErrorType = db.ePlantation.itemCheckup.updateStatus.error
  const currentUser = db?.user?.currentUser?.data
  const loadingGetAllLoad = useSelector((state: RootState) => state.ePlantation.master.allLoad.loading)
  const loadingGetItemLists = useSelector((state: RootState) => state?.ePlantation?.item?.itemList?.loading)
  const loadingOrganization = useSelector((state: RootState) => state.ePlantation.organization.organizationsList.loading)
  const loadingGetMasterItemLists = useSelector((state: RootState) => state?.ePlantation?.masterItem?.masterItemList?.loading)
  const materialOptions = useRawMaterialOptionsByOrganization(selectedOrganization)
  const materialList = db?.ePlantation?.rawMaterial?.rawMaterialList?.data
  const unitLoad = useSelector((state: RootState) => state.ePlantation.master.unitLoad.loading)
  const uomOptions = useUomOptions()
  const [stateUomId, setStateUomId] = useState(isEdit ? initEditValue?.uom?.id || '' : '')
  // we will use getDetailData props for bbm used and put on it's initialvalue

  // const { data } = db?.ePlantation?.item?.itemDetail
  const TypeLoadOptions = useAllLoadOptions()
  const unitOptions = useUnitLoadOptions()

  const blockEditValue = initEditValue?.blocks?.map((e) => {
    const cont: any = {}
    cont.blockId = e?.block.id || e?.blockId
    cont.materialId = e?.material.id || e?.materialId
    cont.qty = e?.qty
    cont.uomId = e?.uom?.id || e?.uomId
    cont.totalPrice = e?.totalPrice
    cont.price = e?.price
    return cont
  })

  const blockEdit = initEditValue && blockEditValue

  const initialValues: ItemCheckupFormData = {
    organizationId: initEditValue?.item?.organization?.id,
    date: initEditValue?.date,
    time: initEditValue?.time,
    itemId: initEditValue?.item?.id,
    subActivityId: initEditValue?.subActivity?.id,
    subActivityCode: initEditValue?.subActivity?.accountNumber,
    categoryItemId: initEditValue?.item?.itemMaster?.categoryItem?.id,
    itemMasterId: initEditValue?.item?.itemMaster?.id,
    subActivityName: initEditValue?.subActivity?.name,
    employee: initEditValue?.user?.name || currentUser?.name,
    kmStart: initEditValue?.kmStart,
    kmEnd: initEditValue?.kmEnd,
    kmCalculation: initEditValue?.kmCalculation,
    bbmBase: initEditValue?.bbmBase,
    bbmTaken: initEditValue?.bbmTaken,
    bbmUsed: initEditValue?.bbmUsed,
    uomId: initEditValue?.uom?.id,
    workResult: initEditValue?.workResult,
    oilSae: initEditValue?.oilSae || '',
    oilLiter: initEditValue?.oilLiter,
    driver: initEditValue?.driver,
    divisionId: initEditValue?.division?.id,
    typeLoadId: initEditValue?.typeLoad?.id,
    unitLoadId: initEditValue?.unitLoad?.id,
    totalLoad: initEditValue?.totalLoad,
    costLoad: initEditValue?.costLoad,
    description: initEditValue?.description,
    blocks: blockEdit || []
  }


  const validationSchema: any = Yup.object({
    date: Yup.string().required('Tanggal tidak boleh kosong'),
    categoryItemId: Yup.string().required('Item Kategori tidak boleh kosong'),
    itemMasterId: Yup.string().required('Item Master tidak boleh kosong'),
    organizationId: Yup.string().required('Organisasi tidak boleh kosong'),
    // divisionId: Yup.string().required('Divisi tidak boleh kosong'),
    time: Yup.string().required('Waktu tidak boleh kosong'),
    blockId: Yup.string().notRequired(),
    driver: Yup.string().required('Supir tidak boleh kosong')?.nullable(),
    subActivityName: Yup.string().required('Nama Kegiatan tidak boleh kosong')?.nullable(),
    kmStart: Yup.number().notRequired()?.min(0, 'Km Awal tidak boleh kurang dari 0')?.max(Yup.ref('kmEnd'), "Km Awal harus lebih kecil dari Km Akhir")?.nullable()?.transform((_, val) => val === Number(val) ? val : null),
    kmEnd: Yup.number().notRequired()?.min(Yup.ref('kmStart'), "Km Akhir harus lebih besar dari Km Awal")?.nullable()?.transform((_, val) => val === Number(val) ? val : null),
    kmCalculation: Yup.number().notRequired()?.min(0, 'Kalkulasi (km) tidak boleh kurang dari 0')?.nullable()?.transform((_, val) => val === Number(val) ? val : null),
    bbmBase: Yup.number().notRequired()?.min(0, 'Basis BBM (Km/Liter) tidak boleh kurang dari 0')?.typeError('Basis BBM (Km/Liter) tidak boleh kurang dari 0'),
    bbmTaken: Yup.number().notRequired()?.min(0, 'BBM Diambil tidak boleh kurang dari 0')?.nullable(true)?.transform((_, val) => val === Number(val) ? val : null),
    bbmUsed: Yup.number().notRequired()?.min(0, 'Pemakaian BBM (Liter) tidak boleh kurang dari 0')?.typeError('Pemakaian BBM (Liter) tidak boleh kurang dari 0'),
    uomId: Yup.string().required('Hasil Kerja (Satuan) tidak boleh kosong'),
    workResult: Yup.number().required('Hasil Kerja (Volume) tidak boleh kosong'),
    oilSae: Yup.string().notRequired(),
    oilLiter: Yup.number().notRequired()?.min(0, 'Oli (Liter) tidak boleh kurang dari 0')?.typeError('Oli (Liter) tidak boleh kurang dari 0'),
    description: Yup.string().required('Keterangan tidak boleh kosong'),
    employee: Yup.string().required('Penangung Jawab tidak boleh kosong'),
    itemId: Yup.string().required('Item tidak boleh kosong'),
    typeLoadId: Yup.string().required('Jenis Muatan tidak boleh kosong'),
    unitLoadId: Yup.string().required('Satuan Muatan tidak boleh kosong'),
    totalLoad: Yup.number().required('Total Muatan tidak boleh kosong'),
    costLoad: Yup.number().required('Biaya Muatan tidak boleh kosong'),
    materials: Yup.array().of(
      Yup.object().shape({
        materialId: Yup.string().required('Material Id tidak boleh kosong'),
        qty: Yup.number().required('Kuantitas tidak boleh kosong')
      })
    )
  })

  const handleCloseDialog = () => {
    setOpenDialog(false)
    dispatch.ePlantation.item?.checkUp.clearStateCreateItemCheckup()
    dispatch.ePlantation.item?.checkUp?.clearStateUpdateItemCheckup()
  }

  const handleClose: any = () => {
    setOpen(false)
  }
  const divisionOptions = useDivisionOptions({ organization: (selectedOrganization) })

  const employeeOption = useEmployeeOptions({ organization: selectedOrganization })
  const employeeOptions = useEmployeeOptionsAutoboxReused({ division: divisionSelected })
  const subActivityOptions = useSubActivityWithCategoryOptions()
  const workResultOptions = useUomOptions()
  const categoryItemOptions = useCategoryOptions("Kendaraan")
  const masterListOptions = useMasterItemWithParamsOptions({ categoryId: selectedCategory })
  const itemListOptions = useItemListWithParams({ categoryId: selectedCategory, masterId: selectedMasterId, organizationId: selectedOrganization })
  const handleClickOpen = () => {
    setOpen(true)
  }

  const handleSubmit = async (values: ItemCheckupFormData, actions: FormikHelpers<ItemCheckupFormData>) => {
    try {
      const finalValues = {
        'divisionId': values.divisionId,
        'itemId': values.itemId,
        'subActivityId': values.subActivityId,
        'date': values.date,
        'driver': values.driver,
        'time': values.time,
        "kmStart": values.kmStart,
        "kmEnd": values.kmEnd,
        "kmCalculation": values.kmCalculation,
        "bbmBase": values.bbmBase,
        "bbmTaken": values.bbmTaken,
        "bbmUsed": values.bbmUsed,
        "uomId": values.uomId,
        "workResult": values.workResult,
        "oilSae": values.oilSae,
        "oilLiter": values.oilLiter,
        "typeLoadId": values.typeLoadId,
        "unitLoadId": values.unitLoadId,
        "totalLoad": values.totalLoad,
        "costLoad": values.costLoad,
        "description": values.description,
        "blocks": values.blocks
      }
      if (isEdit) {
        await dispatch.ePlantation.item.checkUp.updateItemCheckup({ ...finalValues, id: initEditValue?.id! }).unwrap()
      } else {
        await dispatch.ePlantation.item.checkUp.createItemCheckup(finalValues).unwrap()
      }
      setSuccess(true)
      if (props?.callback)
        props.callback()
      actions.resetForm()
    } catch (e) {
      setError(true)
    }
  }

  useEffect(() => {
    if (selectedOrganization) {
      setSelectedOrganization(selectedOrganization)
    }
  }, [setSelectedOrganization])

  useEffect(() => {
    if (initEditValue) {
      setSubActivityName({
        id: initEditValue?.subActivity?.id,
        value: initEditValue?.subActivity?.id,
        displayValue: initEditValue?.subActivity?.name
      })
      setStateUomId(initEditValue?.uom?.id!)
    }
  }, [initEditValue])

  return (
    <>
      <Formik
        initialValues={initialValues}
        onSubmit={handleSubmit}
        validationSchema={validationSchema}
        enableReinitialize>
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
                id={`${isEdit ? 'edit' : 'create'}-bkm-traction`} aria-label={'form'} noValidate
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault()
                  }
                }}              >
                <Grid container spacing={3}>
                  <Grid item xs={12} md={12}>
                    <Typography fontWeight={'bold'}>Informasi Umum</Typography>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                      <MobileDatePicker
                        label="Tanggal"
                        inputFormat='dd/MM/yyyy'
                        value={values?.date || ""}
                        onChange={(date: Date | null) => {
                          formikProps.setFieldValue('date', date ? date : undefined)
                        }}
                        disabled={Boolean(isEdit)}
                        renderInput={(params) => (
                          <TextField
                            placeholder='Pilih Tanggal'
                            {...params}
                            InputLabelProps={{ shrink: true }}
                            helperText={
                              formikProps.touched.date && Boolean(errors.date)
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
                            onBlur={formikProps.handleChange}
                            error={
                              formikProps.touched.date && Boolean(errors.date)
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
                      placeholder={'Pilih Waktu'}
                      InputLabelProps={{ shrink: true }}
                      type={"text"}
                      className={isEdit ? classes?.customDisable : classes?.customDisable2}
                      value={stateTimeRange}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.time && Boolean(errors.time)}
                      helperText={formikProps.touched.time && errors.time}
                      required
                      disabled={Boolean(isEdit)}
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
                      id={'organizationId'}
                      name={'organizationId'}
                      label={'Nama Organisasi'}
                      options={organizationOptions}
                      placeholder={'Pilih Organisasi'}
                      value={selectedOrganization}
                      onChange={(event, target) => {
                        const v = event?.target?.value as string
                        if (v !== values.organizationId) {
                          setSelectedOrganization(v!)
                          let newValues = {
                            ...values,
                            organizationId: event.target.value as string,
                            divisionId: '',
                            itemId: '',
                            bbmBase: 0,
                          }
                          if (values.blocks.length > 0) {
                            newValues.blocks = []
                          }
                          formikProps.setValues(newValues)
                        }
                      }}
                      onSelect={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.organizationId && Boolean(errors.organizationId)}
                      helperText={formikProps.touched.organizationId && errors.organizationId}
                      required
                      endAdornment={
                        <InputAdornment position="end">
                          {
                            loadingOrganization ?
                              <CircularProgress color="inherit" size={20} />
                              :
                              null
                          }
                        </InputAdornment>
                      }
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'divisionId'}
                      name={'divisionId'}
                      label={'Divisi'}
                      options={divisionOptions}
                      placeholder={'Pilih Divisi'}
                      value={divisionSelected}
                      onChange={(event) => {
                        const v = event.target.value as string
                        formikProps.setValues({
                          ...values,
                          divisionId: v
                        })
                        setDivisionSelected(v)
                      }}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.divisionId && Boolean(errors.divisionId)}
                      helperText={formikProps.touched.divisionId && errors.divisionId}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'itemKategori'}
                      name={'categoryItemId'}
                      label={'Item Kategori'}
                      placeholder={'Pilih Item Kategori'}
                      options={categoryItemOptions}
                      value={values.categoryItemId}
                      onChange={(event, elm) => {
                        const id = event?.target?.value as string
                        if (id !== values.categoryItemId) {
                          setSelectedCategory(id)
                          formikProps.setValues({
                            ...values,
                            categoryItemId: id
                          })
                        }
                      }}
                      error={formikProps.touched.categoryItemId && Boolean(errors.categoryItemId)}
                      helperText={formikProps.touched.categoryItemId && errors.categoryItemId}
                      onSelect={formikProps.handleChange}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'itemMasterId'}
                      name={'itemMasterId'}
                      label={'Master Item'}
                      placeholder='Pilih Master Item'
                      value={selectedMasterId}
                      options={masterListOptions}
                      onChange={(event, elm) => {
                        const value = event?.target?.value as string
                        if (value !== '') {
                          setSelectedMasterId(value)
                          formikProps.setValues({
                            ...values,
                            itemMasterId: value
                          })
                        }
                      }}
                      onSelect={formikProps.handleChange}
                      error={formikProps.touched.itemMasterId && Boolean(errors.itemMasterId)}
                      helperText={formikProps.touched.itemMasterId && errors.itemMasterId}
                      required
                      endAdornment={
                        <InputAdornment position="end">
                          {
                            loadingGetMasterItemLists ?
                              <CircularProgress color="inherit" size={20} />
                              :
                              null
                          }
                        </InputAdornment>
                      }
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'itemId'}
                      name={'itemId'}
                      label={'Item'}
                      placeholder='Pilih Item'
                      value={values.itemId}
                      // @ts-ignore
                      options={itemListToOptionProps(itemListOptions)}
                      onChange={(event, elm) => {
                        const value = event?.target?.value as string
                        if (value !== '') {
                          const itemDetail = itemListOptions.find(e => e.id === value)
                          formikProps.setValues({
                            ...values,
                            itemId: value,
                            bbmBase: itemDetail?.bbmBase
                          })
                        }
                      }}
                      onSelect={formikProps.handleChange}
                      error={formikProps.touched.itemId && Boolean(errors.itemId)}
                      helperText={formikProps.touched.itemId && errors.itemId}
                      required
                      className={loadingGetItemLists ? `${classes.customDisable2}` : ''}
                      endAdornment={
                        <InputAdornment position="end">
                          {
                            loadingGetItemLists ?
                              <CircularProgress color="inherit" size={20} />
                              :
                              null
                          }
                        </InputAdornment>
                      }
                    />
                  </Grid>
                  <Grid item xs={12} md={6} />
                  <Grid item xs={12} md={6}>
                    <TextField
                      variant="outlined"
                      id={`employee`}
                      name={`employee`}
                      placeholder={'Contoh: Rosidini'}
                      label={'Penangung Jawab'}
                      InputLabelProps={{ shrink: true }}
                      type={"text"}
                      value={values?.employee}
                      className={classes?.customDisable}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.employee && Boolean(errors.employee)}
                      helperText={formikProps.touched.employee && errors.employee}
                      disabled
                      InputProps={{
                        classes: { notchedOutline: classes.noBorder }
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Autocomplete
                      id="driver"
                      freeSolo
                      onChange={(e, newVal) => {
                        formikProps.setFieldValue("driver", newVal)
                      }}
                      value={values?.driver}
                      options={employeeOption
                        // @ts-ignore
                        ?.filter((r) => r?.roleCategory?.find((res) => res === "Transportasi"))
                        ?.map((option: any) => option.displayValue)
                      }
                      renderInput={(params) =>
                        <TextField {...params}
                          onChange={(e) => {
                            formikProps.setFieldValue("driver", e?.target?.value)
                          }}
                          InputProps={{
                            ...params.InputProps,
                            autoComplete: 'off',
                          }}
                          label={'Nama Supir'}
                          InputLabelProps={{ shrink: true }}
                          placeholder={"Contoh : 12345 - Dedi "}
                          onBlur={formikProps.handleBlur}
                          error={formikProps.touched.driver && Boolean(errors.driver)}
                          helperText={formikProps.touched.driver && errors.driver}
                          required />}
                    />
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
                      onBlur={formikProps.handleBlur}
                      onChange={(event, value) => {
                        const v = value?.value as string
                        if (v) {
                          setSubActivityName(value)
                          const id = subActivityOptions && subActivityOptions.find((e: any) => v === e?.id)?.id
                          // console.log(id, '<<<id')
                          const code = subActivityOptions && subActivityOptions.find((e: any) => v === e?.id)?.accountNumber
                          formikProps.setFieldValue('subActivityName', v)
                          formikProps.setFieldValue('subActivityId', id)
                          formikProps.setFieldValue('subActivityCode', code)
                        } else {
                          setSubActivityName('')
                          formikProps.setFieldValue('subActivityName', '')
                          formikProps.setFieldValue('subActivityId', '')
                          formikProps.setFieldValue('subActivityCode', '')
                        }
                      }}
                      value={subActivityName}
                      options={subActivityOptions}
                      fullWidth
                      error={formikProps.touched.subActivityName && Boolean(errors.subActivityName)}
                      helperText={formikProps.touched.subActivityName && errors.subActivityName}
                    />
                  </Grid>
                  <Grid item xs={6} md={6}>
                    <TextField
                      id={`subActivityCode`}
                      name={`subActivityCode`}
                      variant="outlined"
                      placeholder={'Contoh: Check Up Body Aset'}
                      label={'Kode Kegiatan'}
                      InputLabelProps={{ shrink: true }}
                      type={"text"}
                      className={classes?.customDisable}
                      value={values?.subActivityCode}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.subActivityCode && Boolean(errors.subActivityCode)}
                      helperText={formikProps.touched.subActivityCode && errors.subActivityCode}
                      disabled
                      InputProps={{
                        classes: { notchedOutline: classes.noBorder }
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} md={12}>
                    <Typography fontWeight={'bold'}>Informasi BBM</Typography>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      id={'kmStart'}
                      name={'kmStart'}
                      type={'number'}
                      label={'Km Awal'}
                      InputLabelProps={{ shrink: true }}
                      placeholder="Contoh: 15"
                      value={values?.kmStart}
                      onChange={(event) => {
                        const val = event.target.value as string
                        const numVal = parseFloat(val)
                        if (numVal > 0) {
                          formikProps.setValues({
                            ...values,
                            kmStart: numVal
                          })
                          const calculateKm = (values?.kmEnd || 0) - numVal
                          const bbmUsed = fixedTwoNum(((values?.kmEnd || 0) - numVal) / (values?.bbmBase || 1))
                          formikProps.setFieldValue('kmCalculation', fixedTwoNum(calculateKm || 0))
                          formikProps.setFieldValue('bbmUsed', bbmUsed)
                        } else {
                          formikProps.setValues({
                            ...values,
                            kmStart: undefined
                          })
                          const calculateKm = 0
                          const bbmUsed = 0
                          formikProps.setFieldValue('kmCalculation', calculateKm)
                          formikProps.setFieldValue('bbmUsed', bbmUsed)
                        }
                      }}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.kmStart && Boolean(errors.kmStart)}
                      helperText={formikProps.touched.kmStart && errors.kmStart}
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
                      InputLabelProps={{ shrink: true }}
                      placeholder="Contoh: 15"
                      InputProps={{ inputProps: { min: 0 } }}
                      value={values?.kmEnd}
                      onChange={(event) => {
                        const val = event.target.value as string
                        const numVal = parseFloat(val) > 0 ? parseFloat(val) : undefined
                        const calculateKm = (parseFloat(val) < 0 ? (-parseFloat(val)) : parseFloat(val)) - (values?.kmStart === undefined ? 0 : (values?.kmStart < 0) ? (-values?.kmStart) : values?.kmStart)
                        const bbmUsed = fixedTwoNum((calculateKm || 0) / (values?.bbmBase || 1))
                        formikProps.setValues({
                          ...values,
                          kmEnd: numVal,
                        })
                        formikProps.setFieldValue('kmCalculation', fixedTwoNum(calculateKm || 0))
                        formikProps.setFieldValue('bbmUsed', bbmUsed)
                      }}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.kmEnd && Boolean(errors.kmEnd)}
                      helperText={formikProps.touched.kmEnd && errors.kmEnd}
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
                      InputLabelProps={{ shrink: true }}
                      placeholder="Contoh: 15"
                      value={values?.kmCalculation}
                      className={classes?.customDisable}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.kmCalculation && Boolean(errors.kmCalculation)}
                      helperText={formikProps.touched.kmCalculation && errors.kmCalculation}
                      disabled
                      InputProps={{
                        classes: { notchedOutline: classes.noBorder }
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
                      InputLabelProps={{ shrink: true }}
                      type={"text"}
                      value={values?.bbmBase}
                      variant="outlined"
                      className={classes?.customDisable}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.bbmBase && Boolean(errors.bbmBase)}
                      helperText={formikProps.touched.bbmBase && errors.bbmBase}
                      disabled
                      InputProps={{
                        classes: { notchedOutline: classes.noBorder }
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      id={'bbmTaken'}
                      name={'bbmTaken'}
                      type={'number'}
                      label={'BBM Diambil'}
                      InputLabelProps={{ shrink: true }}
                      placeholder="Contoh: 15"
                      value={values?.bbmTaken}
                      onChange={(event) => {
                        const v = event.target.value as string
                        const numV = parseFloat(v)
                        formikProps.setValues({
                          ...values,
                          bbmTaken: numV,
                        })
                      }}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.bbmTaken && Boolean(errors.bbmTaken)}
                      helperText={formikProps.touched.bbmTaken && errors.bbmTaken}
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
                      InputLabelProps={{ shrink: true }}
                      type={"number"}
                      value={values?.bbmUsed}
                      variant="outlined"
                      className={classes?.customDisable}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.bbmUsed && Boolean(errors.bbmUsed)}
                      helperText={formikProps.touched.bbmUsed && errors.bbmUsed}
                      disabled
                      InputProps={{
                        classes: { notchedOutline: classes.noBorder }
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
                      value={stateUomId}
                      onChange={(event, elm) => {
                        formikProps.setValues({
                          ...values,
                          uomId: event.target.value as string
                        })
                        setStateUomId(event.target?.value as string)
                      }}
                      label={'Hasil Kerja (Satuan)'}
                      options={workResultOptions}
                      placeholder={'Pilih Satuan'}
                      helperText={formikProps.touched.uomId && errors.uomId}
                      onBlur={formikProps.handleChange}
                      error={formikProps.touched.uomId && Boolean(errors.uomId)}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      id={'workResult'}
                      name={'workResult'}
                      type={'number'}
                      label={'Hasil Kerja (Volume)'}
                      InputLabelProps={{ shrink: true }}
                      placeholder="Contoh: 15"
                      value={values?.workResult}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.workResult && Boolean(errors.workResult)}
                      helperText={formikProps.touched.workResult && errors.workResult}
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
                      InputLabelProps={{ shrink: true }}
                      placeholder="Contoh: 15"
                      value={values?.oilSae}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.oilSae && Boolean(errors.oilSae)}
                      helperText={formikProps.touched.oilSae && errors.oilSae}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      id={'oilLiter'}
                      name={'oilLiter'}
                      type={'number'}
                      label={'Oli (Liter)'}
                      InputLabelProps={{ shrink: true }}
                      placeholder="Contoh: 15"
                      value={values?.oilLiter}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.oilLiter && Boolean(errors.oilLiter)}
                      helperText={formikProps.touched.oilLiter && errors.oilLiter}
                      // @ts-ignore
                      onWheel={event => event.target.blur()}
                    />
                  </Grid>
                  <Grid item xs={12} md={12}>
                    <Typography fontWeight={'bold'}>Informasi Mutasi</Typography>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'typeLoadId'}
                      name={'typeLoadId'}
                      onChange={(event, elm) => {
                        formikProps.handleChange(event)
                        formikProps.setFieldValue('typeLoadId', event.target?.value as string)
                      }}
                      label={'Jenis Muatan'}
                      onSelect={formikProps.handleChange}
                      value={
                        values.typeLoadId
                      }
                      sx={{ width: 'auto' }}
                      options={TypeLoadOptions}
                      className={((loadingGetAllLoad === true) ? `${classes.customArrow}` : '')}
                      placeholder={'Pilih Jenis Muatan'}
                      error={formikProps.touched.typeLoadId && Boolean(errors.typeLoadId)}
                      helperText={formikProps.touched.typeLoadId && errors.typeLoadId}
                      required
                      endAdornment={
                        <InputAdornment position="end">
                          {
                            loadingGetAllLoad ?
                              <CircularProgress color={'inherit'} size={20} className={(loadingGetAllLoad === true) ? `${classes.customDisable}` : ''} />
                              :
                              null
                          }
                        </InputAdornment>
                      }
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <NumberFormat
                      customInput={TextField}
                      variant="outlined"
                      id={`totalLoad`}
                      name={`totalLoad`}
                      value={values.totalLoad}
                      decimalSeparator=","
                      thousandSeparator="."
                      label={'Jumlah Muatan'}
                      InputLabelProps={{ shrink: true }}
                      decimalScale={2}
                      autoComplete="off"
                      placeholder={"Contoh: 100.000"}
                      onValueChange={val => formikProps.setFieldValue('totalLoad', val.value)}
                      onBlur={formikProps.handleBlur}
                      required
                      error={formikProps.touched.totalLoad && Boolean(errors.totalLoad)}
                      helperText={formikProps.touched.totalLoad && errors.totalLoad}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'unitLoadId'}
                      name={'unitLoadId'}
                      onChange={(event, elm) => {
                        formikProps.handleChange(event)
                        setSelectedUnitLoad(event.target.value as string)
                      }}
                      label={'Satuan Muatan'}
                      onSelect={formikProps.handleChange}
                      value={
                        selectedUnitLoad
                      }
                      sx={{ width: 'auto' }}
                      options={unitOptions}
                      className={((unitLoad === true) ? `${classes.customArrow}` : '')}
                      placeholder={'Pilih Jenis Muatan'}
                      error={formikProps.touched.unitLoadId && Boolean(errors.unitLoadId)}
                      helperText={formikProps.touched.unitLoadId && errors.unitLoadId}
                      required
                      endAdornment={
                        <InputAdornment position="end">
                          {
                            unitLoad ?
                              <CircularProgress color={'inherit'} size={20} className={(unitLoad === true) ? `${classes.customDisable}` : ''} />
                              :
                              null
                          }
                        </InputAdornment>
                      }
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <NumberFormat
                      customInput={TextField}
                      variant="outlined"
                      id={`costLoad`}
                      name={`costLoad`}
                      value={values.costLoad}
                      prefix='Rp. '
                      decimalSeparator=","
                      thousandSeparator="."
                      label={'Biaya Muatan'}
                      InputLabelProps={{ shrink: true }}
                      decimalScale={2}
                      autoComplete="off"
                      placeholder={"Contoh: 100.000"}
                      onValueChange={val => formikProps.setFieldValue('costLoad', val.value)}
                      onBlur={formikProps.handleBlur}
                      required
                      error={formikProps.touched.costLoad && Boolean(errors.costLoad)}
                      helperText={formikProps.touched.costLoad && errors.costLoad}
                    />
                  </Grid>
                  <Grid item xs={12} md={12}>
                    <Typography fontWeight={'bold'}>Informasi Tambahan</Typography>
                  </Grid>
                  <Grid item xs={12} md={12}>
                    <TextField
                      fullWidth={true}
                      id={`description`}
                      name={`description`}
                      placeholder={'Contoh: Body tidak ada kerusakan'}
                      label={'Keterangan'}
                      InputLabelProps={{ shrink: true }}
                      type={"text"}
                      rows={4}
                      value={values.description}
                      onChange={(event) => {
                        const val = event.target.value as string
                        formikProps?.setFieldValue("description", val)
                      }}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.description && Boolean(errors.description)}
                      helperText={formikProps.touched.description && errors.description}
                      required
                      multiline
                    />
                  </Grid>
                </Grid>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={12} sx={{ marginTop: 3 }}>
                    <FieldArray name="blocks">
                      {({ insert, remove, push }) => (
                        <>
                          <Button
                            style={{ alignSelf: 'flex-start', marginBottom: '20px' }}
                            onClick={() => push({
                              blockId: '',
                              materialId: '',
                              qty: '',
                              uomId: '',
                              price: '',
                              totalPrice: ''
                            })
                            }
                          >
                            Tambah Blok
                          </Button>
                          {
                            values.blocks?.map((row, index) => {
                              return (
                                <Grid item xs={12} md={12} key={index}>
                                  <Paper elevation={0} sx={{ backgroundColor: 'white', margin: 0, borderRadius: 2 }}>
                                    <Box>
                                      <Box sx={{ display: 'flex', justifyContent: 'space-between', background: "#F0F0F0", borderRadius: 3, marginBottom: 2, position: "relative", paddingTop: 1 }}>
                                        <Grid container sx={{ margin: 1 }} spacing={2} style={{ paddingRight: '16px', paddingBottom: '16px' }}>
                                          <Grid item xs={12} md={12} className={'flex justify-end'} style={{ paddingTop: 0 }}>
                                            <IconButton onClick={() => {
                                              remove(index)
                                            }}
                                              className={classes.iconInCard}
                                            >
                                              <DeleteOutlineOutlinedIcon />
                                            </IconButton>
                                          </Grid>
                                          <Grid item xs={12} md={6}>
                                            <SelectBox
                                              fullWidth={true}
                                              id={`blocks.${index}.blockId`}
                                              name={`blocks.${index}.blockId`}
                                              label={'Blok'}
                                              options={blockOptions}
                                              value={values.blocks[index] && values.blocks[index]?.blockId}
                                              placeholder={'Pilih Blok'}
                                              onBlur={formikProps.handleBlur}
                                              required
                                              onChange={(e: any) => {
                                                const val = e.target.value as string
                                                formikProps.setFieldValue(`blocks.${index}.blockId`, val)
                                              }}
                                              // @ts-ignore
                                              error={(errors.blocks && formikProps.touched.blocks) && (formikProps.touched.blocks[index]?.materialId && Boolean((errors.blocks[index])?.materialId))}
                                              // @ts-ignore
                                              helperText={(errors.blocks && formikProps.touched.blocks) && (formikProps.touched.blocks[index])?.materialId && (errors.blocks[index])?.materialId}
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={6}>
                                            <SelectBox
                                              fullWidth={true}
                                              id={`blocks.${index}.materialId`}
                                              name={`blocks.${index}.materialId`}
                                              label={'Material'}
                                              options={materialOptions}
                                              value={values.blocks[index] && values.blocks[index]?.materialId}
                                              placeholder={'Pilih Material'}
                                              onBlur={formikProps.handleBlur}
                                              required
                                              onChange={(e: any) => {
                                                const val = e.target.value
                                                // @ts-ignore
                                                const materialDetail = materialList.find((e: any) => e.id === val)
                                                const materialUnitId = materialDetail?.uom?.id
                                                const materialUnitAttr = materialDetail?.unitPrice?.toString()
                                                const contain = values?.blocks?.find((r) => r?.materialId === val)
                                                if (!contain) {
                                                  formikProps.setFieldValue(`blocks.${index}.price`, materialUnitAttr)
                                                  formikProps.setFieldValue(`blocks.${index}.uomId`, materialUnitId)
                                                  formikProps.setFieldValue(`blocks.${index}.materialId`, val)
                                                  formikProps.setFieldValue(`blocks.${index}.qty`, 0)
                                                  formikProps.setFieldValue(`blocks.${index}.totalPrice`, 0)
                                                }
                                              }}
                                              // @ts-ignore
                                              error={(errors.materials && formikProps.touched.materials) && (formikProps.touched.materials[index]?.materialId && Boolean((errors.materials[index])?.materialId))}
                                              // @ts-ignore
                                              helperText={(errors.materials && formikProps.touched.materials) && (formikProps.touched.materials[index])?.materialId && (errors.materials[index])?.materialId}
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={6}>
                                            <SelectBox
                                              fullWidth={true}
                                              id={`blocks.${index}.uomId`}
                                              name={`blocks.${index}.uomId`}
                                              label={'Satuan'}
                                              options={uomOptions}
                                              value={values.blocks[index] && values.blocks[index]?.uomId}
                                              placeholder={'Pilih Satuan'}
                                              onBlur={formikProps.handleBlur}
                                              onChange={formikProps.handleChange}
                                              className={classes.customDisable}
                                              disabled
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={6}>
                                            <TextField
                                              fullWidth={true}
                                              id={`blocks.${index}.qty`}
                                              name={`blocks.${index}.qty`}
                                              type="number"
                                              // @ts-ignore
                                              label={`Kuantitas`}
                                              InputLabelProps={{ shrink: true }}
                                              placeholder={"Contoh : 20"}
                                              // @ts-ignore
                                              value={values.blocks[index] && values.blocks[index]?.qty}
                                              onChange={(e) => {
                                                const v = e.target.value as string
                                                const castV = ((e.target.value !== undefined || !Number.isNaN(e.target.value) || e.target.value !== null) ? parseFloat(v) : 0)
                                                const vs = (values.blocks[index] && values.blocks[index]?.materialId)
                                                const materialUnitAttr = materialList.filter((e: any) => e.id === vs)?.map((e: any) => e.unitPrice)?.toString()
                                                const totalPriceV = castV * parseFloat(materialUnitAttr)
                                                formikProps.setFieldValue(`blocks.${index}.qty`, v)
                                                formikProps.setFieldValue(`blocks.${index}.totalPrice`, totalPriceV)
                                              }}
                                              onBlur={formikProps.handleBlur}
                                              required
                                              // @ts-ignore
                                              onWheel={event => event.target.blur()}
                                              // @ts-ignore
                                              error={(errors.blocks && formikProps.touched.blocks) && (formikProps.touched.blocks[index]?.qty && Boolean((errors.blocks[index])?.qty))}
                                              // @ts-ignore
                                              helperText={(errors.blocks && formikProps.touched.blocks) && (formikProps.touched.blocks[index])?.qty && (errors.blocks[index])?.qty}
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={6}>
                                            <NumberFormat
                                              customInput={TextField}
                                              variant="outlined"
                                              id={`blocks.${index}.price`}
                                              name={`blocks.${index}.price`}
                                              disabled
                                              prefix="Rp. "
                                              className={classes.customDisable}
                                              value={values.blocks[index]?.price}
                                              decimalSeparator=","
                                              thousandSeparator="."
                                              isNumericString={true}
                                              allowNegative={false}
                                              label={'Biaya per Satuan'}
                                              InputLabelProps={{ shrink: true }}
                                              decimalScale={2}
                                              autoComplete="off"
                                              placeholder={"Contoh: 100.000"}
                                              onValueChange={val => formikProps.setFieldValue('price', val.value)}
                                              onBlur={formikProps.handleBlur}
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={6}>
                                            <NumberFormat
                                              customInput={TextField}
                                              variant="outlined"
                                              id={`blocks.${index}.totalPrice`}
                                              name={`blocks.${index}.totalPrice`}
                                              disabled
                                              prefix="Rp. "
                                              className={classes.customDisable}
                                              value={values.blocks[index] && values.blocks[index]?.totalPrice}
                                              decimalSeparator=","
                                              thousandSeparator="."
                                              label={'Total Biaya'}
                                              InputLabelProps={{ shrink: true }}
                                              decimalScale={2}
                                              autoComplete="off"
                                              placeholder={"Contoh: 100.000"}
                                              onValueChange={val => formikProps.setFieldValue('totalPrice', val.value)}
                                              onBlur={formikProps.handleBlur}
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
              {/* @ts-ignore */}
              < TimeItemCheckupMaintenanceDialog
                {...props}
                openDialog={open}
                inOutProps={timeRange}
                handleClose={handleClose}
                titleDialog={'Waktu Kegiatan'}
                submitLabel={'Pilih'}
                isEdit={isEdit ? true : false}
                onChange={v => formikProps.setFieldValue(`time`, v)}
              // inTimeProps={timeIn}
              // outTimeProps={timeOut}
              />
            </MainDialog >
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

export default CreateOrEditItemCheckupDialog