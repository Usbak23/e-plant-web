import React, {useEffect, useRef, useState} from 'react'
import {ComponentProps} from '@app/model/ComponentProps'
import {HTTPErrorType} from '@app/model/ResponseType'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog'
import {FieldArray, Form, Formik, FormikHelpers} from 'formik'
import * as Yup from 'yup'
import SelectBox from '@components/select-box'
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
import {useSubActivityWithCategoryOptions} from '@domain/redux/e-plantation/sub-activity/hook'
import * as _ from 'lodash'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import {ItemMaintenanceFormData, ItemMaintenanceType, MaterialTypePayload} from '@app/model/Maintenance'
import TimeItemCheckupMaintenanceDialog from '../../../../_components/create-or-edit-Item/TimeItemCheckupMaintenanceDialog'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import Paper from '@mui/material/Paper'
import IconButton from '@mui/material/IconButton'
import {useRawMaterialOptionsByOrganization} from "@domain/redux/e-plantation/raw-material/hook";
import {useUomOptions} from '@domain/redux/e-plantation/master/hook'
import NumberFormat from 'react-number-format'
import Box from '@mui/material/Box'
import {NetworkStatus as networkStatus} from '@app/presentation/utils/helper'
import {Alert} from '@mui/material'
import AutocompleteSingleBoxed from '@app/presentation/components/autocomplete-single-boxed'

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

export interface CreateOrEditItemMaintenanceVehicleDialogProps extends ComponentProps {
  initEditValue?: ItemMaintenanceType
  isEdit?: Boolean
  isDetail?: Boolean
  openCloseState: MainDialogProps['openCloseState']
  callback?: () => void
  itemName?: string
  personResponsible?: string
  organizationId?: string
}

const CreateOrEditItemMaintenanceVehicleDialog: React.FC<CreateOrEditItemMaintenanceVehicleDialogProps> = ({db, dispatch, isEdit, initEditValue, isDetail, ...props}) => {
  const statusNetwork = networkStatus()

  const buttonRef = useRef<HTMLButtonElement>(null)
  const classes = useStyles()
  const q = props.router.query as {id: string}
  const timeRange = useState<string | undefined>('')
  const [stateTimeRange, setStateTimeRange] = timeRange
  const [notif, setNotif] = useState(false)
  const currentUser = db?.user?.currentUser?.data

  const openCloseState = props.openCloseState
  const [openDialog, setOpenDialog] = openCloseState
  const openCloseStateTimeDialog = useState(false)
  const [open, setOpen] = openCloseStateTimeDialog
  const uomOptions = useUomOptions()
  const [subActivityName, setSubActivityName] = useState<any>()

  const [error, setError] = useState(false)
  const [success, setSuccess] = useState(false)
  const title = isEdit ? 'Ubah Maintenance' : 'Tambah Maintenance'
  const submitButtonLabel = title
  const timeRangeStr = stateTimeRange === undefined ? '' : stateTimeRange
  const subActivityOptions = useSubActivityWithCategoryOptions()
  const materialList = db.ePlantation.rawMaterial?.rawMaterialList?.data


  const materialOptions = useRawMaterialOptionsByOrganization(props.organizationId || '')
  const materialEditValue = initEditValue?.materials?.map((e) => {
    const cont: any = {}
    cont.materialId = e?.material.id
    cont.price = e.price
    cont.uomId = e.material?.uom?.id
    cont.totalPrice = e.totalPrice
    cont.qty = e.qty
    return cont
  })
  const [initValue, setInitValue] = useState({
    itemId: q.id,
    itemName: initEditValue?.item?.name || props.itemName,
    subActivityId: initEditValue?.subActivity?.id || '',
    subActivityName: initEditValue?.subActivity?.name || '',
    subActivityCode: initEditValue?.subActivity?.accountNumber || '',
    date: initEditValue?.date || new Date(),
    time: initEditValue?.time || timeRangeStr,
    description: initEditValue?.description || '',
    materials: materialEditValue || [],
    employee: initEditValue?.user?.name || currentUser?.name || ''
  })
  const initialValue: ItemMaintenanceFormData = {
    itemId: initEditValue?.item?.id || q.id || initValue?.itemId,
    itemName: initEditValue?.item?.name || props.itemName || initValue?.itemName,
    subActivityId: initEditValue?.subActivity?.id || initValue?.subActivityId,
    subActivityName: initEditValue?.subActivity?.name || initValue?.subActivityName,
    subActivityCode: initEditValue?.subActivity?.accountNumber || initValue?.subActivityCode,
    date: initEditValue?.date || new Date() || initValue?.date,
    time: initEditValue?.time || timeRangeStr,
    description: initEditValue?.description || initValue?.description,
    materials: materialEditValue || initValue?.materials,
    employee: initEditValue?.user?.name || currentUser?.name || initValue?.employee
  }

  const validationSchema = Yup.object({
    date: Yup.string().required('Tanggal tidak boleh kosong'),
    time: Yup.string().required('Waktu tidak boleh kosong'),
    itemName: Yup.string().notRequired(),
    subActivityName: Yup.string().required('Nama Kegiatan tidak boleh kosong').nullable(),
    subActivityId: Yup.string().required('Kode Kegiatan tidak boleh kosong'),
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
        ...values,
      }
      await dispatch.ePlantation.item.maintenance.updateItemMaintenance({...finalValues, id: initEditValue?.id!})?.unwrap()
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
        ...values,
        time: stateTimeRange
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

  useEffect(() => {
    if (initEditValue)
      setStateTimeRange(initEditValue?.time)
    setSubActivityName({
      id: initEditValue?.subActivity?.id || '',
      value: initEditValue?.subActivity?.id || '',
      displayValue: initEditValue?.subActivity?.name || '',
      accountNumber: initEditValue?.subActivity?.accountNumber || ''
    })
  }, [initEditValue])

  return (
    <React.Fragment>
      <Formik
        initialValues={initialValue}
        onSubmit={handleSubmit}
        validationSchema={validationSchema}
        enableReinitialize={isEdit ? true : false}
      >
        {({values, errors, ...formikProps}) => {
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
                  onClose={() => {setNotif(false)}}>Material tidak boleh sama</Alert>
              }
              <Form
                id={`${isEdit ? 'edit' : 'create'}-item-maintenance-form`} aria-label={'form'} noValidate
              >
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <TextField
                      id={`itemName`}
                      name={`itemName`}
                      placeholder={'Contoh: Hilux'}
                      label={'Item'}
                      InputLabelProps={{shrink: true}}
                      type={"text"}
                      value={values?.itemName}
                      variant="outlined"
                      className={classes?.customDisable}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.itemName && Boolean(errors.itemName)}
                      helperText={formikProps.touched.itemName && errors.itemName}
                      disabled
                      InputProps={{
                        classes: {notchedOutline: classes.noBorder}
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                      <MobileDatePicker
                        label="Tanggal"
                        inputFormat='dd/MM/yyyy'
                        value={values.date}
                        onChange={(date: Date | null) => {
                          formikProps.setFieldValue('date', date ? date : undefined)
                        }}
                        disabled={Boolean(isEdit)}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            InputLabelProps={{shrink: true}}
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
                      InputLabelProps={{shrink: true}}
                      type={"text"}
                      className={isEdit ? classes?.customDisable : classes?.customDisable2}
                      value={stateTimeRange}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.time && Boolean(errors.time)}
                      helperText={formikProps.touched.time && errors.time}
                      required
                      disabled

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
                    {/* <SelectBox
                      required
                      id={'subActivityId'}
                      name={'subActivityId'}
                      value={values.subActivityId}
                      onChange={(event, elm) => {
                        if (event.target.value !== '') {
                          formikProps.setValues({
                            ...values,
                            subActivityId: event.target.value as string
                          })
                          const name = subActivityOptions && subActivityOptions.find((e: any) => event.target.value === e?.id)?.category
                          formikProps.setFieldValue('subActivityName', name)
                          setInitValue({ ...initValue, subActivityId: event.target.value as string, subActivityName: name })
                        } else {
                          formikProps.setValues({
                            ...values,
                            subActivityId: '',
                            subActivityName: ''
                          })
                        }
                      }}
                      label={'Kode Kegiatan'}
                      options={subActivityOptions}
                      disabled={Boolean(isEdit)}
                      className={Boolean(isEdit) ? `${classes.customDisable}` : ''}
                      placeholder={'Pilih Kode Kegiatan'}
                      helperText={formikProps.touched.subActivityId && errors.subActivityId}
                      onBlur={formikProps.handleChange}
                      error={formikProps.touched.subActivityId && Boolean(errors.subActivityId)}
                    /> */}
                  </Grid>
                  <Grid item xs={12} md={12}>
                    <TextField
                      id={`subActivityCode`}
                      name={`subActivityCode`}
                      variant="outlined"
                      placeholder={'Contoh: SAG-45'}
                      label={'Kode Kegiatan'}
                      InputLabelProps={{shrink: true}}
                      type={"text"}
                      className={classes?.customDisable}
                      value={values?.subActivityCode}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.subActivityCode && Boolean(errors.subActivityCode)}
                      helperText={formikProps.touched.subActivityCode && errors.subActivityCode}
                      disabled
                      InputProps={{
                        classes: {notchedOutline: classes.noBorder}
                      }}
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
                      value={values?.description}
                      onChange={(event) => {
                        const val = event.target.value as string
                        formikProps?.setFieldValue("description", val)
                        setInitValue({...initValue, description: val})
                      }}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.description && Boolean(errors.description)}
                      helperText={formikProps.touched.description && errors.description}
                      required
                      multiline
                    />
                  </Grid>
                  <Grid item xs={12} md={12}>
                    <TextField
                      variant="outlined"
                      id={`employee`}
                      name={`employee`}
                      placeholder={'Contoh: Rosidini'}
                      label={'Karyawan'}
                      InputLabelProps={{shrink: true}}
                      type={"text"}
                      value={values?.employee}
                      className={classes?.customDisable}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.employee && Boolean(errors.employee)}
                      helperText={formikProps.touched.employee && errors.employee}
                      disabled
                      InputProps={{
                        classes: {notchedOutline: classes.noBorder}
                      }}
                    />
                  </Grid>
                </Grid>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={12} sx={{marginTop: 3}}>
                    <FieldArray name="materials">
                      {({insert, remove, push}) => (
                        <>
                          <Button
                            style={{alignSelf: 'flex-start', marginBottom: '20px'}}
                            onClick={() => {
                              const initMaterial = {
                                materialId: '',
                                qty: '',
                                uomId: '',
                                price: '',
                                totalPrice: ''
                              }
                              push(initMaterial);
                              setInitValue({...initValue, materials: [...initValue?.materials, initMaterial]})
                            }
                            }
                          >
                            Tambah Material
                          </Button>
                          {
                            values.materials?.map((row, index) => {
                              return (
                                <Grid item xs={12} md={12} key={index}>
                                  <Paper elevation={0} sx={{backgroundColor: 'white', margin: 0, borderRadius: 2}}>
                                    <Box>
                                      <Box sx={{display: 'flex', justifyContent: 'space-between', background: "#F0F0F0", borderRadius: 3, marginBottom: 2, position: "relative", paddingTop: 1}}>
                                        <Grid container sx={{margin: 1}} spacing={2} style={{paddingRight: '16px', paddingBottom: '16px'}}>
                                          <Grid item xs={12} md={12} className={'flex justify-end'} style={{paddingTop: 0}}>
                                            <IconButton onClick={() => {
                                              remove(index)
                                              setInitValue({...initValue, materials: initValue?.materials?.filter((r, i) => i !== index)})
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
                                                  setInitValue({
                                                    ...initValue, materials: initValue?.materials?.map((r, i) => {
                                                      if (i !== index) return r;
                                                      return {
                                                        ...r,
                                                        price: materialUnitAttr,
                                                        uomId: materialUnitId,
                                                        materialId: val,
                                                        materialUnit: materialUnitName,
                                                        qty: 0,
                                                        totalPrice: 0
                                                      };
                                                    })
                                                  })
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
                                              required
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
                                              InputLabelProps={{shrink: true}}
                                              placeholder={"Contoh : 20"}
                                              // @ts-ignore
                                              value={values.materials[index] && values.materials[index]?.qty}
                                              onChange={(e) => {
                                                const v = e.target.value as string
                                                const castV = ((e.target.value !== undefined || e.target.value !== null) ? parseFloat(v) : 0)
                                                const vs = (values.materials[index] && values.materials[index]?.materialId)
                                                const materialUnitAttr = materialList.filter((e: any) => e.id === vs)?.map((e: any) => e.unitPrice)?.toString()
                                                const totalPriceV = castV * parseFloat(materialUnitAttr)
                                                formikProps.setFieldValue(`materials.${index}.qty`, v)
                                                formikProps.setFieldValue(`materials.${index}.totalPrice`, totalPriceV)
                                                setInitValue({
                                                  ...initValue, materials: initValue?.materials?.map((r, i) => {
                                                    if (i !== index) return r;
                                                    return {
                                                      ...r,
                                                      qty: v,
                                                      totalPrice: totalPriceV,
                                                    };
                                                  })
                                                })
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
                                              InputLabelProps={{shrink: true}}
                                              decimalScale={2}
                                              autoComplete="off"
                                              placeholder={"Contoh: 100.000"}
                                              onValueChange={val => formikProps.setFieldValue('price', val.value)}
                                              onBlur={formikProps.handleBlur}
                                              required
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
                                              InputLabelProps={{shrink: true}}
                                              decimalScale={2}
                                              autoComplete="off"
                                              placeholder={"Contoh: 100.000"}
                                              onValueChange={val => formikProps.setFieldValue('totalPrice', val.value)}
                                              onBlur={formikProps.handleBlur}
                                              required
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
    </React.Fragment>
  )


}

export default CreateOrEditItemMaintenanceVehicleDialog