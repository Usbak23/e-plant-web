import React, {useRef, useState} from "react";
import {ComponentProps} from "@app/model/ComponentProps";
import {HTTPErrorType} from '@app/model/ResponseType'
import ConfirmationDialog from '@components/confirmation-dialog'
import Grid from "@mui/material/Grid"
import {Form, Formik, FormikHelpers} from 'formik'
import * as Yup from 'yup'
import SelectBox from '@components/select-box'
import {ItemFormData, ItemType} from "@app/model/Item";
import MainDialog, {MainDialogProps} from "@app/presentation/components/main-dialog";
import {useMasterItemOptions} from "@domain/redux/e-plantation/master-item/hook";
import {Autocomplete, InputAdornment, TextField} from "@mui/material";
import {useTypeItemOptions} from "@domain/redux/e-plantation/item/hook";
import {useOrganizationOptions} from "@domain/redux/e-plantation/organization/hook";
import {useEmployeeOptionsAutoSelect} from '@domain/redux/e-plantation/employee/hook'
import {useTypeOwnerShipItemOptions} from "@domain/redux/e-plantation/item/hook";
import CircularProgress from '@mui/material/CircularProgress';
import {Theme} from '@mui/material/styles'
import isEmpty from "lodash/isEmpty";
import {makeStyles} from '@mui/styles'
import {useSelector} from "react-redux";
import {RootState} from "@domain/redux/store";
import {NetworkStatus as networkStatus} from '@app/presentation/utils/helper'
import isNaN from 'lodash/isNaN'


export interface CreateOrEditItemDialogProps extends ComponentProps {
  initEditValue?: ItemType
  isEdit?: Boolean
  isDetail?: Boolean
  openCloseState: MainDialogProps['openCloseState']
  callback?: () => void
  itemMaster?: string
}

const useStyles = makeStyles((theme: Theme) => ({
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
    },
  },
  noBorder: {
    border: "none",
  },
  customLoaderBackground: {
    background: '#E5E5E5'
  },
  customArrowVisible: {
    "& .MuiSvgIcon-root-MuiSelect-icon": {
      visibility: 'hidden'
    },
  },
  customArrow: {
    "& .MuiSvgIcon-root": {
      display: "none !important"
    },
  }
}));


const CreateOrEditItemDialogDialog: React.FC<CreateOrEditItemDialogProps> = ({db, dispatch, initEditValue, isEdit, ...props}) => {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const yearRegex = /^19[5-9]\d|20[0-4]\d|2099$/
  const classes = useStyles()
  const status = networkStatus()
  const [disableBtn, setDisableBtn] = useState(false)
  const initialValue: ItemFormData = {
    name: initEditValue?.name || '',
    typeItem: initEditValue?.typeItem || '',
    serialNumber: initEditValue?.serialNumber || '',
    model: initEditValue?.model || '',
    yearOfPurchase: initEditValue?.yearOfPurchase,
    capacity: initEditValue?.capacity,
    vehicleOwnership: initEditValue?.vehicleOwnership || "",
    weight: initEditValue?.weight,
    organizationId: initEditValue?.organization?.id || "",
    personResponsibleId: initEditValue?.personResponsible?.id || "",
    itemMasterId: initEditValue?.itemMaster?.id || "",
    bbmBase: initEditValue?.bbmBase,
  }
  const validationSchema = Yup.object({
    name: Yup.string().required("Nama Item Kategori tidak boleh kosong"),
    typeItem: Yup.string().required("Tipe Item tidak boleh kosong"),
    serialNumber: Yup.string().required('Nomor seri tidak boleh kosong'),
    model: Yup.string().required('Model tidak boleh kosong'),
    yearOfPurchase: Yup.string().matches(yearRegex, 'Tahun Pembelian harus antara 1950 - 2099').required('Tahun pembelian tidak boleh kosong'),
    capacity: Yup.number().when('typeItem', {
      is: 'Kendaraan',
      then: Yup.number().transform((value) => (isNaN(value) ? undefined : value)).nullable()
        .required('Kapasitas kendaraan tidak boleh kosong').min(0, "Kapasitas kendaraan tidak boleh kosong")
    }),
    vehicleOwnership: Yup.string().when('typeItem', {
      is: 'Kendaraan',
      then: Yup.string().required('Kepemilikan tidak boleh kosong')
    }),
    itemMasterId: Yup.string().required('Master Item tidak boleh kosong'),
    weight: Yup.number().when('typeItem', {
      is: 'Kendaraan',
      then: Yup.number().transform((value) => (isNaN(value) ? undefined : value)).nullable()
        .required('Berat kendaraan tidak boleh kosong').min(0, "Berat kendaraan tidak boleh kosong")
    }),
    bbmBase: Yup.number().when('typeItem', {
      is: 'Kendaraan',
      then: Yup.number().transform((value) => (isNaN(value) ? undefined : value)).nullable()
        .required('Basis BBM (km/liter) tidak boleh kosong').min(0, "Basis BBM (km/liter) tidak boleh kosong").typeError("Basis BBM (km/liter) tidak boleh kosong")
    }),
    organizationId: Yup.string().required('Organisasi tidak boleh kosong'),
    personResponsibleId: Yup.string().required('Penanggung Jawab tidak boleh kosong')
  })
  const openCloseState = props.openCloseState
  const [open, setOpenDialog] = openCloseState
  const [error, setError] = useState(false)
  const title = isEdit ? 'Ubah Item' : 'Tambah Item'
  const submitButtonLabel = title
  const itemTypeOptions = useTypeItemOptions()
  const vehicleOwnershipTypeOptions = useTypeOwnerShipItemOptions()
  const [success, setSuccess] = React.useState(false)
  const [selectedMasterList, setSelectedMasterList] = React.useState('')
  const [selectedOrganization, selectOrganization] = React.useState('')
  const [_, selectResponsiblePerson] = React.useState('')
  const loadingGetOrganizationLists = useSelector((state: RootState) => state.ePlantation.organization.organizationsList.loading)
  const loadingGetMasterItemLists = useSelector((state: RootState) => state.ePlantation.masterItem?.masterItemList?.loading)
  const organizationOptions = useOrganizationOptions({})
  const [selectedEmployee, setSelectedEmployee] = React.useState<any>(null)
  const loadingGetResponsible = useSelector((state: RootState) => state.ePlantation.item.itemDetail.loading)
  const responsibleOptions = useEmployeeOptionsAutoSelect(selectedOrganization ? {organization: (selectedOrganization)} : {organization: ''})
  const masterListOptions = useMasterItemOptions()
  const createError: HTTPErrorType = db.ePlantation.item.createStatus.error
  const editError: HTTPErrorType = db.ePlantation.item.updateStatus.error

  const handleCloseDialog = () => {
    setOpenDialog(false)
    selectOrganization('')
    dispatch.ePlantation.item.clearStateCreateItem()
    dispatch.ePlantation.item.clearStateUpdateItem()
  }

  // className={(((Boolean(isEdit) && Boolean(props.isDetail)) ? `${classes.customDisable}` : Boolean(isEdit)) ? `${classes.customDisable}` : '')}
  // disabled={Boolean(isEdit) || Boolean(props.isDetail)}


  const payloadToolsAndEquipment = {
    name: '',
    typeItem: '',
    itemMasterId: '',
    serialNumber: '',
    model: '',
    yearOfPurchase: 0,
    organizationId: '',
    personResponsibleId: ''
  }
  const payloadVehicle = {
    name: '',
    typeItem: '',
    itemMasterId: '',
    serialNumber: '',
    model: '',
    bbmBase: 0,
    capacity: 0,
    organizationId: "",
    personResponsibleId: "",
    weight: 0,
    yearOfPurchase: 0
  }

  const roleName = isEmpty(initEditValue?.personResponsible?.role) ? '' : `- ${initEditValue?.personResponsible?.role?.name}`

  const handleCreateItem = async (values: ItemFormData, actions: FormikHelpers<ItemFormData>) => {
    try {
      if (values.typeItem === 'Perlengkapan' || values.typeItem === 'Peralatan') {
        payloadToolsAndEquipment.name = values.name
        payloadToolsAndEquipment.typeItem = values.typeItem
        payloadToolsAndEquipment.itemMasterId = values.itemMasterId
        payloadToolsAndEquipment.serialNumber = values.serialNumber
        payloadToolsAndEquipment.model = values.model
        payloadToolsAndEquipment.yearOfPurchase = values.yearOfPurchase!
        payloadToolsAndEquipment.organizationId = values.organizationId
        payloadToolsAndEquipment.personResponsibleId = values.personResponsibleId
      } else if (values.typeItem === 'Kendaraan') {
        payloadVehicle.name = values.name
        payloadVehicle.typeItem = values.typeItem
        payloadVehicle.itemMasterId = values.itemMasterId
        payloadVehicle.serialNumber = values.serialNumber
        payloadVehicle.model = values.model
        // @ts-ignore
        payloadVehicle.capacity = values?.capacity
        // @ts-ignore
        payloadVehicle.vehicleOwnership = values?.vehicleOwnership
        payloadVehicle.organizationId = values.organizationId
        payloadVehicle.personResponsibleId = values.personResponsibleId
        // @ts-ignore
        payloadVehicle.weight = values?.weight
        // @ts-ignore
        payloadVehicle.bbmBase = values?.bbmBase
        payloadVehicle.yearOfPurchase = values.yearOfPurchase!
      }
      const payload = (values.typeItem === 'Perlengkapan' || values.typeItem === 'Peralatan') ? payloadToolsAndEquipment : payloadVehicle
      await dispatch.ePlantation.item.createItem(payload).unwrap()
      setDisableBtn(true)
      setSuccess(true)
      actions.resetForm()
    } catch (e) {
      setError(true)
      setDisableBtn(false)
    }
  }

  const handleEditItem = async (values: ItemFormData, actions: FormikHelpers<ItemFormData>) => {
    try {
      if (values.typeItem === 'Perlengkapan' || values.typeItem === 'Peralatan') {
        payloadToolsAndEquipment.name = values.name
        payloadToolsAndEquipment.typeItem = values.typeItem
        payloadToolsAndEquipment.itemMasterId = values.itemMasterId
        payloadToolsAndEquipment.serialNumber = values.serialNumber
        payloadToolsAndEquipment.model = values.model
        payloadToolsAndEquipment.yearOfPurchase = values.yearOfPurchase!
        payloadToolsAndEquipment.organizationId = values.organizationId
        payloadToolsAndEquipment.personResponsibleId = values.personResponsibleId
      } else if (values.typeItem === 'Kendaraan') {
        payloadVehicle.name = values.name
        payloadVehicle.typeItem = values.typeItem
        payloadVehicle.itemMasterId = values.itemMasterId
        payloadVehicle.serialNumber = values.serialNumber
        payloadVehicle.model = values.model
        // @ts-ignore
        payloadVehicle.capacity = values?.capacity
        payloadVehicle.organizationId = values.organizationId
        payloadVehicle.personResponsibleId = values.personResponsibleId
        // @ts-ignore
        payloadVehicle.weight = values?.weight
        // @ts-ignore
        payloadVehicle.bbmBase = values?.bbmBase
        // @ts-ignore
        payloadVehicle.vehicleOwnership = values?.vehicleOwnership
        payloadVehicle.yearOfPurchase = values.yearOfPurchase!
      }
      const payload = (values.typeItem === 'Perlengkapan' || values.typeItem === 'Peralatan') ? payloadToolsAndEquipment : payloadVehicle
      await dispatch.ePlantation.item.updateItem({...payload, id: initEditValue?.id!}).unwrap()
      setDisableBtn(true)
      setSuccess(true)
      actions.resetForm()
    } catch (e) {
      setError(true)
      setDisableBtn(false)
    }
  }

  const handleSubmit = isEdit ? handleEditItem : handleCreateItem

  React.useEffect(() => {
    if (selectedOrganization) {
      selectOrganization(selectedOrganization)
    }
  }, [selectedOrganization])

  React.useEffect(() => {
    if (initEditValue?.personResponsible?.id) {
      setSelectedEmployee({
        ...selectedEmployee,
        id: initEditValue?.personResponsible?.id,
        value: initEditValue?.personResponsible?.id,
        label: initEditValue?.personResponsible?.name + ' - ' + initEditValue?.personResponsible?.nip + roleName
      })
    }
  }, [initEditValue?.personResponsible?.id])

  return (
    <>
      <Formik
        initialValues={initialValue}
        onSubmit={handleSubmit}
        validationSchema={validationSchema}
        enableReinitialize
      >
        {({values, errors, ...formikProps}) => {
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
                id={`${isEdit ? 'edit' : 'create'}-item-form`} aria-label={'form'} noValidate
              >
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'organizationId'}
                      name={'organizationId'}
                      label={'Organisasi'}
                      placeholder={'Pilih Organisasi'}
                      options={organizationOptions}
                      value={values.organizationId}
                      // disabled={Boolean(props.isDetail) || Boolean(isEdit)}
                      onChange={(event) => {
                        const value = event.target.value as string
                        selectOrganization(value)
                        formikProps.setValues({
                          ...values,
                          organizationId: value,
                          personResponsibleId: '',
                        })
                      }}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.organizationId && Boolean(errors.organizationId)}
                      helperText={formikProps.touched.organizationId && errors.organizationId}
                      required
                      className={(((Boolean(isEdit) && Boolean(props.isDetail)) ? `${classes.customDisable} ${classes.customLoaderBackground}` : Boolean(isEdit)) ? `${classes.customDisable} ${classes.customLoaderBackground}` : '')}
                      disabled={Boolean(isEdit) || Boolean(props.isDetail) || loadingGetOrganizationLists}
                      endAdornment={
                        <InputAdornment position="end">
                          {
                            loadingGetOrganizationLists ?
                              <CircularProgress color="inherit" size={20} className={loadingGetOrganizationLists ? `${classes.customArrowVisible}` : ''} />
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
                      placeholder={'Pilih Master Item'}
                      disabled={(isEdit && props.isDetail) ? true : (Boolean(props.itemMaster) || Boolean(isEdit) || loadingGetMasterItemLists)}
                      className={(isEdit && props.isDetail) ? `${classes.customDisable} ${classes.customLoaderBackground}` : ((Boolean(props.itemMaster) || Boolean(isEdit)) ? `${classes.customDisable} ${classes.customLoaderBackground}` : '')}
                      value={values.itemMasterId}
                      options={masterListOptions}
                      onChange={(event, elm) => {
                        const value = event.target.value as string
                        if (value !== '') {
                          setSelectedMasterList(value)
                          formikProps.setValues({
                            ...values,
                            itemMasterId: value,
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
                      id={'typeItem'}
                      name={'typeItem'}
                      label={'Tipe Item'}
                      options={itemTypeOptions}
                      placeholder={'Pilih Tipe Item'}
                      disabled={Boolean(isEdit) || Boolean(props.isDetail)}
                      className={(((isEdit && props.isDetail) ? `${classes.customDisable}` : Boolean(isEdit)) ? `${classes.customDisable}` : '')}
                      value={values.typeItem}
                      onChange={formikProps.handleChange}
                      error={formikProps.touched.typeItem && Boolean(errors.typeItem)}
                      helperText={formikProps.touched.typeItem && errors.typeItem}
                      required
                      inputProps={{
                        classes: {notchedOutline: classes.noBorder}
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      id={'name'}
                      name={'name'}
                      label={'Nama Item'}
                      InputLabelProps={{shrink: true}}
                      placeholder={'Contoh: Asphalt'}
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
                      id={'serialNumber'}
                      name={'serialNumber'}
                      label="No. Seri"
                      InputLabelProps={{shrink: true}}
                      placeholder={'Contoh: AS1234'}
                      value={values.serialNumber}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.serialNumber && Boolean(errors.serialNumber)}
                      helperText={formikProps.touched.serialNumber && errors.serialNumber}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      id={'model'}
                      name={'model'}
                      label={'Model'}
                      InputLabelProps={{shrink: true}}
                      placeholder={'Contoh: Motor Grader'}
                      value={values.model}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.model && Boolean(errors.model)}
                      helperText={formikProps.touched.model && errors.model}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      id={'yearOfPurchase'}
                      name={'yearOfPurchase'}
                      label={'Tahun Pembelian'}
                      InputLabelProps={{shrink: true}}
                      placeholder={'Contoh: 2019'}
                      type={'number'}
                      value={values.yearOfPurchase}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.yearOfPurchase && Boolean(errors.yearOfPurchase)}
                      helperText={formikProps.touched.yearOfPurchase && errors.yearOfPurchase}
                      required
                      // @ts-ignore
                      onWheel={event => event.target.blur()}
                    />
                  </Grid>
                  {
                    values.typeItem === 'Kendaraan' && (
                      <Grid item xs={12} md={6}>
                        <TextField
                          id={'capacity'}
                          name={'capacity'}
                          label={`Kapasitas ${values.typeItem === undefined ? '' : values.typeItem} (Kg)`}
                          InputLabelProps={{shrink: true}}
                          placeholder={'Contoh: 2000 Kg'}
                          type={'number'}
                          value={values.capacity}
                          onChange={formikProps.handleChange}
                          onBlur={formikProps.handleBlur}
                          error={formikProps.touched.capacity && Boolean(errors.capacity)}
                          helperText={formikProps.touched.capacity && errors.capacity}
                          required
                        />
                      </Grid>
                    )
                  }
                  {
                    values.typeItem === 'Kendaraan' &&
                    (<Grid item xs={12} md={6}>
                      <TextField
                        id={'weight'}
                        name={'weight'}
                        label={`Berat ${values.typeItem === undefined ? '' : values.typeItem} (Kg)`}
                        InputLabelProps={{shrink: true}}
                        placeholder={'Contoh: 200 Kg'}
                        type={'number'}
                        value={values.weight}
                        onChange={formikProps.handleChange}
                        onBlur={formikProps.handleBlur}
                        error={formikProps.touched.weight && Boolean(errors.weight)}
                        helperText={formikProps.touched.weight && errors.weight}
                        required
                      />
                    </Grid>
                    )
                  }
                  {
                    values.typeItem?.toLowerCase() === 'kendaraan' && <Grid item xs={12} md={6}>
                      <TextField
                        id={'bbmBase'}
                        name={'bbmBase'}
                        label={`Basis BBM (km/liter)`}
                        InputLabelProps={{shrink: true}}
                        placeholder={'Contoh: 200 Kg'}
                        type={'number'}
                        value={values.bbmBase}
                        onChange={formikProps.handleChange}
                        onBlur={formikProps.handleBlur}
                        error={formikProps.touched.bbmBase && Boolean(errors.bbmBase)}
                        helperText={formikProps.touched.bbmBase && errors.bbmBase}
                        required
                      />
                    </Grid>
                  }
                  {
                    values.typeItem === 'Kendaraan' && (
                      <Grid item xs={12} md={6}>
                        <SelectBox
                          id={'vehicleOwnership'}
                          name={'vehicleOwnership'}
                          label={'Kepemilikan Kendaraan'}
                          options={vehicleOwnershipTypeOptions}
                          placeholder={'Pilih Kepemilikan Kendaraan'}
                          value={values.vehicleOwnership}
                          onChange={formikProps.handleChange}
                          error={formikProps.touched.vehicleOwnership && Boolean(errors.vehicleOwnership)}
                          helperText={formikProps.touched.vehicleOwnership && errors.vehicleOwnership}
                          required
                        />
                      </Grid>
                    )
                  }
                  <Grid item xs={12} md={6}>
                    <Autocomplete
                      id="personResponsibleId"
                      options={responsibleOptions}
                      autoHighlight
                      isOptionEqualToValue={(option, value) => option.id === value.id}
                      value={selectedEmployee!}
                      onChange={(_e, newVal) => {
                        formikProps.setFieldValue("personResponsibleId", newVal?.id)
                        setSelectedEmployee(newVal)
                      }}
                      autoComplete={false}
                      loading={loadingGetResponsible}
                      className={((loadingGetResponsible === true) ? `${classes.customArrow}` : '')}
                      renderInput={(params) => {
                        return (
                          <TextField
                            {...params}
                            label={'Penanggung Jawab'}
                            InputLabelProps={{shrink: true}}
                            placeholder={'Pilih Penanggung Jawab'}
                            inputProps={{
                              ...params.inputProps,
                              autoComplete: 'off',
                            }}
                            required
                            onBlur={formikProps.handleBlur}
                            error={formikProps.touched.personResponsibleId && Boolean(errors.personResponsibleId)}
                            helperText={formikProps.touched.personResponsibleId && errors.personResponsibleId}
                            InputProps={{
                              ...params.InputProps,
                              endAdornment: (
                                <>
                                  {
                                    loadingGetResponsible ?
                                      <CircularProgress color={"inherit"} size={20} className={(loadingGetResponsible === true) ? `${classes.customArrowVisible}` : ''} />
                                      :
                                      null
                                  }
                                  {params.InputProps.endAdornment}
                                </>
                              )
                            }}
                          />
                        )
                      }}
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
                  props?.router?.replace("/404")
                }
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

export default CreateOrEditItemDialogDialog