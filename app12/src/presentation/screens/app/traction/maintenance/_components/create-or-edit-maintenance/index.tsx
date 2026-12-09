import React, { useEffect, useRef, useState } from 'react'
import { ComponentProps } from '@app/model/ComponentProps'
import { HTTPErrorType } from '@app/model/ResponseType'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog'
import { FieldArray, Form, Formik, FormikHelpers } from 'formik'
import * as Yup from 'yup'
import SelectBox from '@components/select-box'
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
import { useSubActivityWithCategoryOptions } from '@domain/redux/e-plantation/sub-activity/hook'
import * as _ from 'lodash'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import { ItemMaintenanceFormData, ItemMaintenanceType } from '@app/model/Maintenance'
import TimeItemCheckupMaintenanceDialog from '@app/presentation/screens/app/master/tools-and-equipment/_components/item/_components/create-or-edit-Item/TimeItemCheckupMaintenanceDialog'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import Paper from '@mui/material/Paper'
import IconButton from '@mui/material/IconButton'
import { useRawMaterialOptionsByOrganization } from "@domain/redux/e-plantation/raw-material/hook";
import { useUomOptions } from '@domain/redux/e-plantation/master/hook'
import Box from '@mui/material/Box'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'
import { Alert } from '@mui/material'
import AutocompleteSingleBoxed from '@app/presentation/components/autocomplete-single-boxed'
import { useSelector } from 'react-redux'
import { RootState } from '@domain/redux/store'
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import { useDivisionOptions } from '@domain/redux/e-plantation/division/hook'
import { useCategoryOptions } from '@domain/redux/e-plantation/category-item/hook'
import { useMasterItemOptions, useMasterItemWithParamsOptions } from '@domain/redux/e-plantation/master-item/hook'
import { useItemListParams, useTypeServiceCategoryOptions } from '@domain/redux/e-plantation/item/hook'
import Typography from '@mui/material/Typography'
import NumberFormat from 'react-number-format'


const useStyles = makeStyles(() => ({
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
  customDisableChild: {
    "& .MuiInputBase-input.Mui-disabled": {
      "-webkit-text-fill-color": "rgba(0, 0, 0, 0.38)",
      color: "rgba(0, 0, 0, 0.75)",
      background: "#C4C4C4",
      borderRadius: 'inherit',
      variant: 'outlined'
    },
    "&  .MuiFormLabel-root.Mui-disabled": {
      color: "#24272B"
    },
    "& .MuiSvgIcon-root": {
      display: "none !important"
    }
  },
  root: {
    "&. MuiFormLabel-root.Mui-disabled": {
      color: 'black'
    }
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
  noBorder: {
    border: "none",
  },
}));

export interface CreateOrEditItemMaintenanceDialogProps extends ComponentProps {
  initEditValue?: ItemMaintenanceType
  isEdit?: Boolean
  isDetail?: Boolean
  openCloseState: MainDialogProps['openCloseState']
  callback?: () => void
  itemName?: string
  personResponsible?: string
  organizationId?: string
}

const CreateOrEditItemMaintenanceDialog: React.FC<CreateOrEditItemMaintenanceDialogProps> = ({ db, dispatch, isEdit, initEditValue, isDetail, ...props }) => {
  const statusNetwork = networkStatus()

  const buttonRef = useRef<HTMLButtonElement>(null)
  const classes = useStyles()
  const q = props.router.query as { id: string }
  const timeRange = useState<string | undefined>(isEdit ? initEditValue?.time || '' : '')
  const [stateTimeRange, setStateTimeRange] = timeRange
  const [notif, setNotif] = useState(false)
  const currentUser = db?.user?.currentUser?.data
  const openCloseState = props.openCloseState
  const [openDialog, setOpenDialog] = openCloseState
  const openCloseStateTimeDialog = useState(false)
  const [open, setOpen] = openCloseStateTimeDialog
  const uomOptions = useUomOptions()
  const [subActivityName, setSubActivityName] = useState<any>({
    id: initEditValue?.subActivity?.id || '',
    value: initEditValue?.subActivity?.id || '',
    displayValue: initEditValue?.subActivity?.name || '',
    accountNumber: initEditValue?.subActivity?.accountNumber || ''
  })
  const [divisionSelected, setDivisionSelected] = useState<any>(isEdit ? initEditValue?.division?.id || '' : '')
  const [selectedCategory, setSelectedCategory] = React.useState(isEdit ? initEditValue?.item?.itemMaster?.categoryItem?.id || '' : '')
  const [selectedMasterList, setSelectedMasterList] = React.useState(isEdit ? initEditValue?.item?.itemMaster?.id || '' : '')
  const [selectedItemList, setSelectedItemList] = React.useState(isEdit ? initEditValue?.item?.id || '' : '')
  const [selectedOrganization, setSelectedOrganization] = React.useState<any>(isEdit ? initEditValue?.item?.organization?.id || '' : '')

  const [error, setError] = useState(false)
  const [success, setSuccess] = useState(false)
  const title = isEdit ? 'Ubah Maintenance' : 'Tambah Maintenance'
  const submitButtonLabel = title
  const timeRangeStr = stateTimeRange === undefined ? '' : stateTimeRange
  const subActivityOptions = useSubActivityWithCategoryOptions()
  const materialList = db.ePlantation.rawMaterial?.rawMaterialList?.data
  const loadingOrganization = useSelector((state: RootState) => state.ePlantation.organization.organizationsList.loading)
  const loadingDivision = useSelector((state: RootState) => state?.ePlantation?.division?.divisionsList?.loading)
  const loadingGetCategoryItemLists = useSelector((state: RootState) => state?.ePlantation?.categoryItem?.categoryItemList?.loading)
  const loadingGetMasterItemLists = useSelector((state: RootState) => state?.ePlantation?.masterItem?.masterItemList?.loading)
  const loadingGetItemLists = useSelector((state: RootState) => state?.ePlantation?.item?.itemList?.loading)
  const organizationOptions = useOrganizationOptions({})
  const divisionOptions = useDivisionOptions({ organization: (selectedOrganization) })
  const categoryItemOptions = useCategoryOptions("Kendaraan")
  const categoryServiceOptions = useTypeServiceCategoryOptions()
  const masterOptions = useMasterItemWithParamsOptions({ categoryId: selectedCategory })
  const itemOptions = useItemListParams({ categoryId: selectedCategory, masterId: selectedMasterList, organizationId: selectedOrganization })
  const materialOptions = useRawMaterialOptionsByOrganization(selectedOrganization)
  const materialEditValue = initEditValue?.materials?.map((e) => {
    const cont: any = {}
    cont.materialId = e?.material?.id
    cont.price = e.price
    cont.uomId = e.material?.uom?.id || e?.uom?.id
    cont.totalPrice = e.totalPrice
    cont.qty = e.qty
    return cont
  })

  const initialValue: ItemMaintenanceFormData = {
    itemId: initEditValue?.item?.id!,
    itemName: initEditValue?.item?.name,
    subActivityId: initEditValue?.subActivity?.id!,
    subActivityName: initEditValue?.subActivity?.name,
    subActivityCode: initEditValue?.subActivity?.accountNumber,
    date: initEditValue?.date,
    time: initEditValue?.time,
    description: initEditValue?.description!,
    materials: materialEditValue || [],
    employee: initEditValue?.user?.name || currentUser?.name,
    organizationId: initEditValue?.item?.organization?.id,
    divisionId: initEditValue?.division?.id,
    categoryItemId: initEditValue?.item?.itemMaster?.categoryItem?.id,
    itemMasterId: initEditValue?.item?.itemMaster?.id,
    categoryService: initEditValue?.categoryService,
    costService: initEditValue?.costService,
  }

  const validationSchema = Yup.object({
    date: Yup.string().required('Tanggal tidak boleh kosong'),
    time: Yup.string().required('Waktu tidak boleh kosong'),
    organizationId: Yup.string().required('Organisasi tidak boleh kosong'),
    // divisionId: Yup.string().required('Divisi tidak boleh kosong'),
    categoryItemId: Yup.string().required('Item Kategori tidak boleh kosong'),
    itemMasterId: Yup.string().required('Master Item tidak boleh kosong'),
    itemId: Yup.string().required('Item tidak boleh kosong'),
    employee: Yup.string().required('Karyawan tidak boleh kosong'),
    subActivityName: Yup.string().required('Sub Aktivitas tidak boleh kosong').nullable(),
    subActivityCode: Yup.string().notRequired(),
    categoryService: Yup.string().required('Kategori Service tidak boleh kosong'),
    description: Yup.string().required('Keterangan tidak boleh kosong'),
    materials: Yup.array().of(
      Yup.object().shape({
        materialId: Yup.string().required('Material Id tidak boleh kosong'),
        qty: Yup.number().required('Kuantitas tidak boleh kosong'),
      })
    )
  })

  const handleClose: any = () => {
    setOpen(false)
  }


  const handleClickOpen = () => {
    setOpen(true)
  }

  const createError: HTTPErrorType = db.ePlantation.itemMaintenance.createStatus.error
  const editError: HTTPErrorType = db.ePlantation.itemMaintenance.updateStatus.error

  const handleCloseDialog = () => {
    setOpenDialog(false)
    dispatch.ePlantation.item?.maintenance.clearStateCreateItemMaintenance()
    dispatch.ePlantation.item?.maintenance?.clearStateUpdateItemMaintenance()
    setNotif(false)
  }

  const handleEditItemMaintenance = async (values: ItemMaintenanceFormData, actions: FormikHelpers<ItemMaintenanceFormData>) => {
    try {
      const finalValues = {
        ['divisionId']: values.divisionId,
        ['itemId']: values.itemId,
        ['subActivityId']: values.subActivityId,
        ['date']: values.date,
        ['time']: values.time,
        ['categoryService']: values.categoryService,
        ['costService']: values.costService,
        ['description']: values.description,
        ['materials']: values.materials
      }
      await dispatch.ePlantation.item.maintenance.updateItemMaintenance({ ...finalValues, id: initEditValue?.id! })?.unwrap()
      setSuccess(true)
      if (props?.callback)
        props?.callback()
      actions.resetForm()
      setNotif(false)
    } catch (e) {
      setError(true)
    }
  }


  const handleCreateItemMaintenance = async (values: ItemMaintenanceFormData, actions: FormikHelpers<ItemMaintenanceFormData>) => {
    try {
      const finalValues = {
        ['divisionId']: values.divisionId,
        ['itemId']: values.itemId,
        ['subActivityId']: values.subActivityId,
        ['date']: values.date,
        ['time']: values.time,
        ['categoryService']: values.categoryService,
        ['costService']: values.costService,
        ['description']: values.description,
        ['materials']: values.materials
      }
      await dispatch.ePlantation.item.maintenance.createItemMaintenance(finalValues).unwrap()
      setSuccess(true)
      if (props?.callback)
        props?.callback()
      actions.resetForm()
      setNotif(false)
    } catch (e) {
      setError(true)
    }
  }

  const handleSubmit = isEdit ? handleEditItemMaintenance : handleCreateItemMaintenance

  return (
    <React.Fragment>
      <Formik
        initialValues={initialValue}
        onSubmit={handleSubmit}
        validationSchema={validationSchema}
        enableReinitialize={isEdit ? true : false}
      >
        {({ values, errors, ...formikProps }) => {
          if (stateTimeRange) {
            values.time = stateTimeRange
          }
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
              {(notif) &&
                <Alert severity="error" style={{
                  zIndex: 1,
                  position: 'absolute',
                  top: '22%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)'
                }}
                  onClose={() => { setNotif(false) }}>Material tidak boleh sama</Alert>
              }
              <Form
                id={`${isEdit ? 'edit' : 'create'}-maintenance-form`} aria-label={'form'} noValidate
              >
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
                              formikProps.touched.date && errors.date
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
                            className={Boolean(isEdit) ? `${classes.customDisableDate}` : ''}
                            onBlur={formikProps.handleChange}
                            error={
                              formikProps.touched.date && Boolean(errors.date)
                            }
                          />
                        )}
                      />
                    </LocalizationProvider>
                  </Grid>
                  <Grid item xs={12} md={6} onClick={() => {
                    try {
                      if (!isEdit)
                        handleClickOpen()
                    } catch (e) {
                      setOpen(false)
                    }
                  }}>
                    <TextField
                      label={'Waktu'}
                      name={`time`}
                      variant="outlined"
                      placeholder={'Pilih Tanggal Check Up'}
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
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'organizationId'}
                      name={'organizationId'}
                      label={'Organisasi'}
                      options={organizationOptions}
                      placeholder={'Pilih Organisasi'}
                      value={values.organizationId}
                      onChange={(event) => {
                        const v = event?.target?.value as string
                        if (v !== values.organizationId) {
                          setSelectedOrganization(v!)
                          setSelectedItemList('')
                          let newValues = {
                            ...values,
                            organizationId: event.target.value as string,
                            divisionId: '',
                            itemId: ''
                          }
                          if (values.materials.length > 0) {
                            newValues.materials = []
                          }
                          formikProps.setValues(newValues)
                        }
                      }}
                      className={loadingOrganization ? `${classes.customDisable2}` : ''}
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
                      className={loadingDivision ? `${classes.customDisable2}` : ''}
                      onChange={(event) => {
                        const v = event.target.value as string
                        if (v !== values.divisionId) {
                          formikProps.setFieldValue('divisionId', event.target.value as string)
                          setDivisionSelected(v!)
                        }
                      }}
                      onSelect={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.divisionId && Boolean(errors.divisionId)}
                      helperText={formikProps.touched.divisionId && errors.divisionId}
                      endAdornment={
                        <InputAdornment position="end">
                          {
                            loadingDivision ?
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
                      id={'itemKategori'}
                      name={'categoryItemId'}
                      label={'Item Kategori'}
                      placeholder={'Pilih Item Kategori'}
                      options={categoryItemOptions}
                      value={values.categoryItemId}
                      onChange={(event) => {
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
                      className={loadingGetCategoryItemLists ? `${classes.customDisable2}` : ''}
                      endAdornment={
                        <InputAdornment position="end">
                          {
                            loadingGetCategoryItemLists ?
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
                      id={'itemMasterId'}
                      name={'itemMasterId'}
                      label={'Master Item'}
                      placeholder='Pilih Master Item'
                      value={selectedMasterList}
                      options={masterOptions}
                      onChange={(event) => {
                        const value = event?.target?.value as string
                        if (value !== '') {
                          setSelectedMasterList(value)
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
                      className={loadingGetMasterItemLists ? `${classes.customDisable2}` : ''}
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
                      value={selectedItemList}
                      // @ts-ignore
                      options={itemOptions}
                      onChange={(event) => {
                        const value = event?.target?.value as string
                        if (value !== '') {
                          setSelectedItemList(value)
                          formikProps.setValues({
                            ...values,
                            itemId: value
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
                  <Grid item xs={12} md={6}>
                    <TextField
                      variant="outlined"
                      id={`employee`}
                      name={`employee`}
                      placeholder={'Contoh: Rosidini'}
                      label={'Karyawan'}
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
                    <AutocompleteSingleBoxed
                      id={'subActivityName'}
                      name={'subActivityName'}
                      placeholder={'Pilih Sub Aktivitas'}
                      isOptionEqualToValue={(option, value) => option.value === value.value}
                      getOptionLabel={(option) => option.value}
                      label={'Sub Aktivitas'}
                      required
                      onBlur={formikProps.handleBlur}
                      onChange={(event, value) => {
                        const v = value?.value as string
                        if (v) {
                          setSubActivityName(value)
                          const id = subActivityOptions && subActivityOptions.find((e: any) => v === e?.id)?.id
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
                  <Grid item xs={12} md={6}>
                    <TextField
                      id={`subActivityCode`}
                      name={`subActivityCode`}
                      variant="outlined"
                      placeholder={'Contoh: SAG-45'}
                      label={'Kode Sub Aktivitas'}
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
                    <Typography fontWeight={'bold'}>Informasi Tambahan</Typography>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'categoryService'}
                      name={'categoryService'}
                      label={'Categori Service'}
                      options={categoryServiceOptions}
                      placeholder={'Pilih Categori Service'}
                      value={values.categoryService}
                      onChange={formikProps.handleChange}
                      required
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.categoryService && Boolean(errors.categoryService)}
                      helperText={formikProps.touched.categoryService && errors.categoryService}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <NumberFormat
                      customInput={TextField}
                      variant="outlined"
                      id={`costService`}
                      name={`costService`}
                      prefix="Rp. "
                      value={values.costService}
                      decimalSeparator=","
                      thousandSeparator="."
                      isNumericString={true}
                      allowNegative={false}
                      label={'Biaya Service'}
                      InputLabelProps={{ shrink: true }}
                      decimalScale={2}
                      autoComplete="off"
                      placeholder={"Contoh: 100.000"}
                      onValueChange={val => formikProps.setFieldValue('costService', val.value)}
                      onBlur={formikProps.handleBlur}
                    />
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
                      value={values?.description}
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
                    <FieldArray name="materials">
                      {({ remove, push }) => (
                        <>
                          <Button
                            style={{ alignSelf: 'flex-start', marginBottom: '20px' }}
                            onClick={() => {
                              const initMaterial = {
                                materialId: '',
                                qty: '',
                                uomId: '',
                                price: '',
                                totalPrice: ''
                              }
                              push(initMaterial);
                            }
                            }
                          >
                            Tambah Material
                          </Button>
                          {
                            values.materials?.map((row, index) => {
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
                                              id={`materials.${index}.materialId`}
                                              name={`materials.${index}.materialId`}
                                              label={'Material'}
                                              options={materialOptions}
                                              value={values.materials[index] && values.materials[index]?.materialId}
                                              placeholder={'Pilih Material'}
                                              onBlur={formikProps.handleBlur}
                                              required
                                              onChange={(e: any) => {
                                                const val = e.target.value
                                                // @ts-ignore
                                                const materialUnitName = materialList.filter((e) => e.id === val).map((e) => e.uom?.name)?.toString()
                                                const materialUnitId = materialList.filter((e: any) => e.id === val).map((e: any) => e.uom?.id)?.toString()
                                                const materialUnitAttr = materialList.filter((e: any) => e.id === val)?.map((e: any) => e.unitPrice)?.toString()
                                                const contain = values?.materials?.find((r) => r?.materialId === val)
                                                if (!contain) {
                                                  formikProps.setFieldValue(`materials.${index}.price`, materialUnitAttr)
                                                  formikProps.setFieldValue(`materials.${index}.uomId`, materialUnitId)
                                                  formikProps.setFieldValue(`materials.${index}.materialId`, val)
                                                  formikProps.setFieldValue(`materials.${index}.materialUnit`, materialUnitName)
                                                  formikProps.setFieldValue(`materials.${index}.qty`, 0)
                                                  formikProps.setFieldValue(`materials.${index}.totalPrice`, 0)
                                                } else {
                                                  setNotif(true)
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
                                              id={`materials.${index}.uomId`}
                                              name={`materials.${index}.uomId`}
                                              label={'Satuan'}
                                              options={uomOptions}
                                              value={values.materials[index] && values.materials[index]?.uomId}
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
                                              id={`materials.${index}.qty`}
                                              name={`materials.${index}.qty`}
                                              type="number"
                                              // @ts-ignore
                                              label={`Kuantitas`}
                                              InputLabelProps={{ shrink: true }}
                                              placeholder={"Contoh : 20"}
                                              // @ts-ignore
                                              value={values.materials[index] && values.materials[index]?.qty}
                                              onChange={(e) => {
                                                const v = e.target.value as string
                                                const castV = ((e.target.value !== undefined || !Number.isNaN(e.target.value) || e.target.value !== null) ? parseFloat(v) : 0)
                                                const vs = (values.materials[index] && values.materials[index]?.materialId)
                                                const materialUnitAttr = materialList.filter((e: any) => e.id === vs)?.map((e: any) => e.unitPrice)?.toString()
                                                const totalPriceV = castV * parseFloat(materialUnitAttr)
                                                formikProps.setFieldValue(`materials.${index}.qty`, v)
                                                formikProps.setFieldValue(`materials.${index}.totalPrice`, totalPriceV)
                                              }}
                                              onBlur={formikProps.handleBlur}
                                              required
                                              // @ts-ignore
                                              onWheel={event => event.target.blur()}
                                              // @ts-ignore
                                              error={(errors.materials && formikProps.touched.materials) && (formikProps.touched.materials[index]?.qty && Boolean((errors.materials[index])?.qty))}
                                              // @ts-ignore
                                              helperText={(errors.materials && formikProps.touched.materials) && (formikProps.touched.materials[index])?.qty && (errors.materials[index])?.qty}
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={6}>
                                            <NumberFormat
                                              customInput={TextField}
                                              variant="outlined"
                                              id={`materials.${index}.price`}
                                              name={`materials.${index}.price`}
                                              disabled
                                              prefix="Rp. "
                                              className={classes.customDisable}
                                              value={values.materials[index]?.price}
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
                                              id={`materials.${index}.totalPrice`}
                                              name={`materials.${index}.totalPrice`}
                                              disabled
                                              prefix="Rp. "
                                              className={classes.customDisable}
                                              value={values.materials[index] && values.materials[index]?.totalPrice}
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
            </MainDialog>
          )
        }}

      </Formik>
      {/* @ts-ignore */}
      <TimeItemCheckupMaintenanceDialog
        {...props}
        openDialog={open}
        inOutProps={timeRange}
        handleClose={handleClose}
        titleDialog={'Waktu Kegiatan'}
        submitLabel={'Pilih'}
        isEdit={isEdit ? true : false}
      />
      {
        statusNetwork === 'Offline' ?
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
    </React.Fragment >
  )


}

export default CreateOrEditItemMaintenanceDialog