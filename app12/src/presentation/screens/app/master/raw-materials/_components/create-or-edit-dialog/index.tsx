import React, {useRef, useState} from 'react'
import {Formik, Form, FormikHelpers} from 'formik'
import {
  RawMaterialFormData,
  RawMaterialType,
  RMHistoryPurchaseFormData, RMHistoryPurchaseType
} from '@app/model/RawMaterial'
import * as Yup from 'yup'
import {ComponentProps} from '@app/model/ComponentProps'
import MainDialog, {MainDialogProps} from '@components/main-dialog'
import Grid from '@mui/material/Grid'
import {TextField} from '@mui/material'
import SelectBox from '@components/select-box'
import {useOrganizationOptions} from '@domain/redux/e-plantation/organization/hook'
import {useUomOptions} from '@domain/redux/e-plantation/master/hook'
import LocalizationProvider from '@mui/lab/LocalizationProvider'
import AdapterDateFns from '@mui/lab/AdapterDateFns';
import {MobileDatePicker} from '@mui/lab'
import NumberFormat from 'react-number-format'
import {HTTPErrorType} from '@app/model/ResponseType'
import ConfirmationDialog from '@components/confirmation-dialog'
import {CreateFormType, UpdateFormType} from '@app/model/Base'
import InputAdornment from '@mui/material/InputAdornment'
import TodayIcon from '@mui/icons-material/Today'
import CircularProgress from '@mui/material/CircularProgress'
import {Theme} from '@mui/material/styles'
import {makeStyles} from '@mui/styles'
import {useMaterialType} from '@domain/redux/e-plantation/raw-material/hook'
import {NetworkStatus as networkStatus} from '@app/presentation/utils/helper'
import isNaN from 'lodash/isNaN'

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
  }
}));

export interface CreateOrEditRawMaterialDialogProps extends ComponentProps {
  variant: 'add-stock' | 'update-stock' | 'create-material' | 'edit-material'
  isDetail?: boolean
  initEditValue?: RawMaterialType
  historyPurchased?: RMHistoryPurchaseType
  openCloseState: MainDialogProps['openCloseState']
  callback?: () => void
}

const titleMapping = (variant: CreateOrEditRawMaterialDialogProps['variant']) => {
  switch (variant) {
    case 'add-stock': return "Tambah Stok";
    case 'update-stock': return 'Ubah Riwayat Pembelian'
    case 'create-material': return 'Tambah Material';
    case 'edit-material': return 'Ubah Material';
  }
}

const CreateOrEditRawMaterialDialog: React.FC<CreateOrEditRawMaterialDialogProps> = props => {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const c = useStyles()
  const status = networkStatus()
  const [disableBtn, setDisableBtn] = useState(false)
  const [error, setError] = React.useState(false)
  const organizationOptions = useOrganizationOptions({})
  const uomOptions = useUomOptions()
  const materialTypeOptions = useMaterialType()
  const noPurchaseDetail = props.historyPurchased?.purchaseOrder || null
  const qtyDetail = props.historyPurchased?.qty || null
  const priceDetail = props.historyPurchased?.price || null
  const title = titleMapping(props.variant)
  const openCloseState = props.openCloseState
  const [open, setOpenDialog] = openCloseState
  const initEditValue = props.initEditValue
  const initialValue: RawMaterialFormData = {
    organizationId: initEditValue?.organization?.id || '',
    uomId: initEditValue?.uom?.id || '',
    name: initEditValue?.name || '',
    code: initEditValue?.code || '',
    location: initEditValue?.location || '',
    minStock: initEditValue?.minStock,
    purchaseOrder: noPurchaseDetail || '',
    type: initEditValue?.type || '',
    qty: qtyDetail ? qtyDetail : initEditValue?.puchaseStock,
    price: priceDetail ? priceDetail : initEditValue?.totalPricePurchase || 0,
    date: initEditValue?.createdAt || new Date()
  }
  const validationSchemaCreate = Yup.object({
    organizationId: Yup.string().required('Organisasi tidak boleh kosong'),
    type: Yup.string().required('Kategori Material tidak boleh kosong'),
    uomId: Yup.string().required('Satuan tidak boleh kosong'),
    name: Yup.string().required('Nama Material tidak boleh kosong'),
    code: Yup.string().required('Kode tidak boleh kosong'),
    location: Yup.string().required('Lokasi tidak boleh kosong'),
    minStock: Yup.number().transform((value) => (isNaN(value) ? undefined : value)).nullable()
      .required('Stok Minimum tidak boleh kosong')
      .moreThan(0, 'Stok Minimum tidak boleh kosong'),
    purchaseOrder: Yup.string()
      .required('No. Purchase Order tidak boleh kosong'),
    qty: Yup.number().transform((value) => (isNaN(value) ? undefined : value)).nullable()
      .required('Jumlah tidak boleh kosong')
      .moreThan(0, 'Jumlah tidak boleh kosong'),
    price: Yup.number()
      .required('Harga tidak boleh kosong')
      .moreThan(0, 'Harga tidak boleh kosong'),
    date: Yup.date()
      .required('Tanggal pembelian tidak boleh kosong')
  })
  const validationSchemaEdit = Yup.object({
    organizationId: Yup.string().required('Organisasi tidak boleh kosong'),
    type: Yup.string().required('Kategori Material tidak boleh kosong'),
    uomId: Yup.string().required('Satuan tidak boleh kosong'),
    name: Yup.string().required('Nama Material tidak boleh kosong'),
    code: Yup.string().required('Kode tidak boleh kosong'),
    location: Yup.string().required('Lokasi tidak boleh kosong'),
    minStock: Yup.number().transform((value) => (isNaN(value) ? undefined : value)).nullable()
      .required('Stok Minimum tidak boleh kosong')
      .moreThan(0, 'Stok Minimum tidak boleh kosong'),
    purchaseOrder: Yup.string().when('update-stock', {
      is: props.variant === 'update-stock',
      then: Yup.string().required('No. Purchase Order tidak boleh kosong'),
      otherwise: Yup.string()?.notRequired(),
    }),
    qty: Yup.number()
      .required('Jumlah tidak boleh kosong')
      .min(0, 'Jumlah tidak boleh kosong'),
    price: Yup.mixed()
      .required('Harga tidak boleh kosong')
      .test('max', 'Harga tidak boleh kurang dari 0', (value, ctx) => parseFloat(value) > 0)
      .typeError('Harga tidak boleh kosong')
  })
  const createError: HTTPErrorType = props.db.ePlantation.rawMaterial.createStatus?.error
  const editError: HTTPErrorType = props.db.ePlantation.rawMaterial.updateStatus?.error
  const deleteError: HTTPErrorType = props.db.ePlantation.rawMaterial?.deleteStatus?.error
  const updatePurchaseHistoryError: HTTPErrorType = props.db.ePlantation.rawMaterial.historyPurchase.updateStatus?.error
  const [success, setSuccess] = React.useState(false)
  const createStockError: HTTPErrorType = props.db.ePlantation.rawMaterial?.historyPurchase?.createStatus?.error
  const handleCloseDialog = () => {
    setOpenDialog(false)
    props.dispatch.ePlantation.rawMaterial.clearStateCreateRawMaterial()
    props.dispatch.ePlantation.rawMaterial.clearStateUpdateRawMaterial()
    props.dispatch.ePlantation.rawMaterial.historyPurchase.clearStateUpdateRMHistoryPurchase()
  }

  const handleSubmit = async (values: RawMaterialFormData, actions: FormikHelpers<RawMaterialFormData>) => {
    if (props.variant === 'create-material') {
      try {
        await props.dispatch.ePlantation.rawMaterial.createRawMaterial(values).unwrap()
        if (props.callback) {
          props.callback()
        }
        setDisableBtn(true)
        setSuccess(true)
        actions.resetForm()
        handleCloseDialog()
      } catch (e) {
        setError(true)
        setDisableBtn(false)
      }
    }
    if (props.variant === 'edit-material') {
      try {
        await props.dispatch.ePlantation.rawMaterial.updateRawMaterial({...values, id: initEditValue?.id!}).unwrap()
        if (props.callback) {
          props.callback()
        }
        setDisableBtn(true)
        setSuccess(true)
        actions.resetForm()
        handleCloseDialog()
      } catch (e) {
        setError(true)
        setDisableBtn(false)
      }
    }
    if (props.variant === 'add-stock') {
      try {
        const formHistoryPurchase: CreateFormType<RMHistoryPurchaseFormData> = {
          rawMaterialId: initEditValue?.id!,
          purchaseOrder: values.purchaseOrder,
          qty: values.qty!,
          price: values.price,
          date: values.date!,
        }
        await props.dispatch.ePlantation.rawMaterial.historyPurchase.createRMHistoryPurchase(formHistoryPurchase).unwrap()
        if (props.callback) {
          props.callback()
        }
        setDisableBtn(true)
        actions.resetForm()
        handleCloseDialog()
      } catch (e) {
        setError(true)
        setDisableBtn(false)
      }
    }
    if (props.variant === 'update-stock') {
      const valuePrice = typeof values.price === 'string' ? parseFloat(values.price) : values.price
      const formData: UpdateFormType<RMHistoryPurchaseFormData> = {
        id: props.historyPurchased?.id!,
        rawMaterialId: props.initEditValue?.id!,
        purchaseOrder: values.purchaseOrder,
        qty: values.qty!,
        price: valuePrice,
        date: values.date!,
      }
      try {
        await props.dispatch.ePlantation.rawMaterial.historyPurchase.updateRMHistoryPurchase(formData).unwrap()
        if (props.callback) {
          props.callback()
        }
        setDisableBtn(true)
        actions.resetForm()
        handleCloseDialog()
      } catch (e) {
        setError(true)
        setDisableBtn(false)
      }
    }
  }

  return (
    <>
      <Formik
        initialValues={initialValue}
        onSubmit={handleSubmit}
        enableReinitialize
        validationSchema={((props.variant === 'create-material' || props.variant === 'add-stock') ? validationSchemaCreate : ((props.variant === 'edit-material' || props.variant === 'update-stock') ? validationSchemaEdit : undefined))}
      >
        {({values, errors, ...formikProps}) => {
          return (
            <MainDialog
              openCloseState={openCloseState}
              title={title}
              submitButtonLabel={title}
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
              <Form id={`${title.replace(' ', '_')}-material-form`} aria-label={'form'} noValidate>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'type'}
                      name={'type'}
                      disabled={props.variant === 'add-stock' || props.variant === 'edit-material' || props.variant === 'update-stock'}
                      className={(props.variant === 'add-stock' || props.variant === 'edit-material' || props.variant === 'update-stock') ? `${c.customDisable}` : ''}
                      onChange={formikProps.handleChange}
                      label={'Kategori Material'}
                      onSelect={formikProps.handleChange}
                      value={values.type}
                      options={materialTypeOptions}
                      placeholder={'Pilih Kategori Material'}
                      error={formikProps.touched.type && Boolean(errors.type)}
                      helperText={formikProps.touched.type && errors.type}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      id={'name'}
                      fullWidth={true}
                      disabled={props.variant === 'add-stock' || props.variant === 'update-stock' || props.variant === 'edit-material'}
                      className={(props.variant === 'add-stock' || props.variant === 'update-stock' || props.variant === 'edit-material') ? `${c.customDisable}` : ''}
                      name={'name'}
                      label={'Nama Material'}
                      InputLabelProps={{shrink: true}}
                      type={"text"}
                      placeholder={"Contoh : Pupuk HCL"}
                      value={values.name}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.name && Boolean(errors.name)}
                      helperText={formikProps.touched.name && errors.name}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      id={'code'}
                      fullWidth={true}
                      disabled={props.variant === 'add-stock' || props.variant === 'update-stock' || props.variant === 'edit-material'}
                      className={(props.variant === 'add-stock' || props.variant === 'update-stock' || props.variant === 'edit-material') ? `${c.customDisable}` : ''}
                      name={'code'}
                      label={'Kode'}
                      InputLabelProps={{shrink: true}}
                      type={"text"}
                      placeholder={"Contoh : HCL01"}
                      value={values.code}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.code && Boolean(errors.code)}
                      helperText={formikProps.touched.code && errors.code}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'organizationId'}
                      name={'organizationId'}
                      disabled={props.variant === 'add-stock' || props.variant === 'update-stock' || props.variant === 'edit-material'}
                      className={(props.variant === 'add-stock' || props.variant === 'update-stock' || props.variant === 'edit-material') ? `${c.customDisable}` : ''}
                      onChange={formikProps.handleChange}
                      label={'Nama Organisasi'}
                      onSelect={formikProps.handleChange}
                      value={values.organizationId}
                      options={organizationOptions}
                      placeholder={'Pilih Organisasi'}
                      error={formikProps.touched.organizationId && Boolean(errors.organizationId)}
                      helperText={formikProps.touched.organizationId && errors.organizationId}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      id={'location'}
                      fullWidth={true}
                      disabled={props.variant === 'add-stock' || props.variant === 'update-stock' || props.variant === 'edit-material'}
                      className={(props.variant === 'add-stock' || props.variant === 'update-stock' || props.variant === 'edit-material') ? `${c.customDisable}` : ''}
                      name={'location'}
                      label={'Lokasi'}
                      InputLabelProps={{shrink: true}}
                      type={"text"}
                      placeholder={"Contoh : Gudang PT. PAL"}
                      value={values.location}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.location && Boolean(errors.location)}
                      helperText={formikProps.touched.location && errors.location}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'uomId'}
                      name={'uomId'}
                      disabled={props.variant === 'add-stock' || props.variant === 'edit-material' || props.variant === 'update-stock'}
                      className={(props.variant === 'add-stock' || props.variant === 'edit-material' || props.variant === 'update-stock') ? `${c.customDisable}` : ''}
                      onChange={formikProps.handleChange}
                      label={'Satuan'}
                      onSelect={formikProps.handleChange}
                      value={values.uomId}
                      options={uomOptions}
                      placeholder={'Pilih Satuan'}
                      error={formikProps.touched.uomId && Boolean(errors.uomId)}
                      helperText={formikProps.touched.uomId && errors.uomId}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth={true}
                      name={'minStock'}
                      disabled={props.variant === 'add-stock' || props.variant === 'update-stock'}
                      className={(props.variant === 'add-stock' || props.variant === 'update-stock') ? `${c.customDisable}` : ''}
                      label={'Stok Minimum'}
                      InputLabelProps={{shrink: true}}
                      type={"number"}
                      placeholder={"Contoh : 10"}
                      value={values.minStock}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.minStock && Boolean(errors.minStock)}
                      helperText={formikProps.touched.minStock && errors.minStock}
                      required
                      // @ts-ignore
                      onWheel={event => event.target.blur()}
                    />
                  </Grid>
                  {props.variant === 'edit-material' ? null : (
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth={true}
                        name={'purchaseOrder'}
                        label={'No. Purchase Order'}
                        InputLabelProps={{shrink: true}}
                        type={"text"}
                        placeholder={"Contoh : PE-01"}
                        value={values.purchaseOrder}
                        onChange={formikProps.handleChange}
                        onBlur={formikProps.handleBlur}
                        error={formikProps.touched.purchaseOrder && Boolean(errors.purchaseOrder)}
                        helperText={formikProps.touched.purchaseOrder && errors.purchaseOrder}
                        required
                      />
                    </Grid>
                  )}
                  {props.variant === 'edit-material' ? null : (
                    <Grid item xs={12} md={6}>
                      <LocalizationProvider dateAdapter={AdapterDateFns}>
                        <MobileDatePicker
                          label="Tanggal Pembelian"
                          inputFormat="dd/MM/yyyy"
                          maxDate={new Date()}
                          value={values.date}
                          onChange={(date: Date | null) => {
                            formikProps.setFieldValue('date', date ? date : undefined)
                          }}
                          renderInput={(params) => (
                            <TextField
                              {...params}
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
                              InputLabelProps={{shrink: true}}
                            />
                          )}
                        />
                      </LocalizationProvider>
                    </Grid>
                  )}
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth={true}
                      name={'qty'}
                      label={'Jumlah'}
                      InputLabelProps={{shrink: true}}
                      disabled={props.variant === 'edit-material'}
                      className={(props.variant === 'edit-material') ? `${c.customDisable}` : ''}
                      type={"number"}
                      placeholder={"Contoh : 100"}
                      value={values.qty}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.qty && Boolean(errors.qty)}
                      helperText={formikProps.touched.qty && errors.qty}
                      required
                      // @ts-ignore
                      onWheel={event => event.target.blur()}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <NumberFormat
                      customInput={TextField}
                      variant="outlined"
                      name="price"
                      disabled={props.variant === 'edit-material'}
                      prefix="Rp. "
                      allowNegative={false}
                      className={(props.variant === 'edit-material') ? `${c.customDisable}` : ''}
                      value={values.price}
                      decimalSeparator=","
                      thousandSeparator="."
                      label={'Harga (Rp)'}
                      InputLabelProps={{shrink: true}}
                      decimalScale={2}
                      autoComplete="off"
                      placeholder={"Contoh: 100.000"}
                      onValueChange={val => formikProps.setFieldValue('price', val.value)}
                      error={formikProps.touched.price && Boolean(errors.price)}
                      helperText={formikProps.touched.price && errors.price}
                      onBlur={formikProps.handleBlur}
                      required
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
        status === "Offline" ?
          <ConfirmationDialog
            open={error}
            title={'Periksa internet atau server anda'}
            variant={createError?.severity || editError?.severity || 'error'}
            onClickOuterDialog={() => setError(true)}
            primaryButtonProps={{
              label: 'Ok',
              onClick: () => {
                setError(false)
                if ((createError?.code === 403 || editError?.code === 403) || (createError?.message === "you're not allowed to access" || editError?.message === "you're not allowed to access")) {
                  props?.router?.replace("/404")
                }
              }
            }}
          />
          :
          (
            (createError?.code === '409' || editError?.code === '409') ?
              <ConfirmationDialog
                open={error}
                title={'Material sudah ada'}
                message={'Anda dapat menambahkan stock pada material yang telah tersedia'}
                variant={createError?.severity || editError?.severity || 'error'}
                onClickOuterDialog={() => setError(false)}
              />
              :
              <ConfirmationDialog
                open={error}
                title={createError?.errorDetail?.title || 'Terjadi Kesalahan'}
                message={createError?.errorDetail?.message || editError?.message || updatePurchaseHistoryError?.message || createStockError?.message || createError?.message || ''}
                variant={createError?.severity || editError?.severity || 'error'}
                onClickOuterDialog={() => setError(false)}
                primaryButtonProps={{
                  label: 'Ok',
                  onClick: () => {
                    setError(false)
                    if ((createError?.code === 403 || editError?.code === 403) || (createError?.message === "you're not allowed to access" || editError?.message === "you're not allowed to access")) {
                      props?.router?.replace("/404")
                    }
                  }
                }}
              />
          )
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

export default CreateOrEditRawMaterialDialog