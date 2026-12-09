import React, { useRef, useState } from 'react'
import { Form, Formik, FormikHelpers, FormikProps } from 'formik'
import * as Yup from 'yup'
import * as regex from '@app/presentation/utils/regex'
import { useSelector } from 'react-redux'
import { RootState } from '@domain/redux/store'
import { ComponentProps } from '@app/model/ComponentProps'
import { OrganizationFormData, OrganizationType } from '@app/model/Organization'
import MainDialog, { MainDialogProps } from '@components/main-dialog'
import SelectBox from '@components/select-box'
import { useDistrictOptionsByProvince, useProvinceOptions } from '@domain/utils/hooks/master'
import { useManagerOptionsDefaultAutoComplete } from '@domain/utils/hooks/manager'
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField'
import CircularProgress from '@mui/material/CircularProgress'
import ConfirmationDialog from '@components/confirmation-dialog'
import { HTTPErrorType } from '@app/model/ResponseType'
import Autocomplete from '@mui/material/Autocomplete'
import { useManagerOptions } from '@domain/redux/e-plantation/employee/hook'
import InputAdornment from '@mui/material/InputAdornment'
import { makeStyles } from '@mui/styles'
import { Theme } from '@mui/material/styles'
import toString from 'lodash/toString'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'
import Button from '@mui/material/Button'
import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import CloudUploadIcon from '@mui/icons-material/CloudUpload'
import DeleteIcon from '@mui/icons-material/Delete'
import * as Config from '@root/Config'


export interface CreateOrEditOrganizationDialogProps extends ComponentProps {
  isEdit?: boolean
  isDetail?: boolean
  initEditValue?: OrganizationType
  openCloseState: Pick<MainDialogProps, 'openCloseState'>['openCloseState']
  callback?: () => void
  formik?: FormikProps<OrganizationFormData>
}

const useStyles = makeStyles((theme: Theme) => ({
  customDisable: {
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

const CreateOrEditOrganizationDialog: React.FC<CreateOrEditOrganizationDialogProps> = ({ db, dispatch, isEdit, isDetail, initEditValue, ...props }) => {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const classes = useStyles()
  const status = networkStatus()
  const q = props.router.query as { id: string }
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [logoPreview, setLogoPreview] = useState<string | null>(null)
  const initialValue: OrganizationFormData = {
    name: initEditValue?.name || '',
    address: initEditValue?.address || '',
    provinceId: initEditValue?.province?.id || '',
    districtId: initEditValue?.district?.id || '',
    phone: initEditValue?.phone || '',
    manajerEstate: initEditValue?.manajerEstate?.id || '',
    managerEstate: initEditValue?.managerEstate?.id || '',
    organizationArea: initEditValue?.organizationArea,
    usedArea: initEditValue?.usedArea || null,
    unusedArea: initEditValue?.unusedArea || null,
  }
  const validationSchema = Yup.object({
    name: Yup.string().required('Nama organisasi tidak boleh kosong'),
    address: Yup.string()
      .required('Alamat organisasi tidak boleh kosong')
      .min(8, 'Terlalu pendek'),
    provinceId: Yup.string().required('Provinsi tidak boleh kosong'),
    districtId: Yup.string().required('Kota tidak boleh kosong'),
    phone: Yup.string()
      .required('No. Telepon tidak boleh kosong')
      .min(8, 'Terlalu pendek')
      .max(20, 'Terlalu panjang')
      .matches(regex.indonesianPhoneCelularOffice, 'No. Telepon tidak valid'),
    organizationArea : Yup.number().required('Luas Organisai tidak boleh kosong').min(0, 'Luas Organisasi tidak boleh kurang dari nol'),
  })
  const openCloseState = props.openCloseState
  const [open, setOpenDialog] = openCloseState
  const [disableBtn, setDisableBtn] = useState(false)
  const title = isEdit ? 'Ubah Organisasi' : 'Tambah Organisasi'
  const submitButtonLabel = title
  const [selectedProvinceId, selectProvince] = useState('')
  const provinceOptions = useProvinceOptions()
  const [success, setSuccess] = useState(false)
  const districtOptions = useDistrictOptionsByProvince(selectedProvinceId || initialValue.provinceId)
  const editOptionManager = useManagerOptions(q?.id ? { organization: q?.id } : {})
  const optionManager = useManagerOptions(initEditValue?.id ? { organization: initEditValue?.id } : {})
  const defaultManagerOptions = useManagerOptionsDefaultAutoComplete()
  const loadingGetProvince = useSelector((state: RootState) => state.ePlantation.master.provinces.loading)

  const [selectedManagerEstate, setSelectedManagerEstate] = useState<any>(null)
  const [error, setError] = useState(false)
  const createError: HTTPErrorType = db.ePlantation.organization.createStatus.error
  const editError: HTTPErrorType = db.ePlantation.organization.updateStatus.error
  const handleCloseDialog = () => {
    setOpenDialog(false)
    dispatch.ePlantation.organization.clearStateCreateOrganization()
    dispatch.ePlantation.organization.clearStateUpdateOrganization()
  }

  const handleCreateOrganization = async (values: OrganizationFormData, actions: FormikHelpers<OrganizationFormData>) => {
    try {
      const result = await dispatch.ePlantation.organization.createOrganization(values).unwrap()
      if (logoFile && result?.data?.data?.id) {
        await dispatch.ePlantation.organization.uploadLogoOrganization({ id: result.data.data.id, file: logoFile }).unwrap()
      }
      setDisableBtn(true)
      setSuccess(true)
      actions.resetForm()
      setLogoFile(null)
      setLogoPreview(null)
    } catch (e) {
      setDisableBtn(false)
      setError(true)
    }
  }

  const handleEditOrganization = async (values: OrganizationFormData, actions: FormikHelpers<OrganizationFormData>) => {
    try {
      const managerEstateOrg = (!values.manajerEstate || values.manajerEstate === '') ? null : values.manajerEstate
      const payloadEdit = {
        name: values.name,
        address: values.address,
        provinceId: values.provinceId,
        districtId: values.districtId,
        phone: values.phone,
        manajerEstate: managerEstateOrg,
        organizationArea: values?.organizationArea,
        usedArea: toString(values?.usedArea) === '' ? null: values?.usedArea,
        unusedArea: toString(values?.unusedArea) === '' ? null : values?.unusedArea,
      }
      await dispatch.ePlantation.organization.updateOrganization({ ...payloadEdit, id: initEditValue?.id! }).unwrap()
      if (logoFile) {
        await dispatch.ePlantation.organization.uploadLogoOrganization({ id: initEditValue?.id!, file: logoFile }).unwrap()
      }
      setDisableBtn(true)
      setSuccess(true)
      actions.resetForm()
      setLogoFile(null)
      setLogoPreview(null)
    } catch (e) {
      setError(true)
      setDisableBtn(false)
    }
  }

  const handleSubmit = isEdit ? handleEditOrganization : handleCreateOrganization
  React.useEffect(() => {
    if (initEditValue?.manajerEstate?.id) {
      setSelectedManagerEstate({
        ...selectedManagerEstate,
        id: initEditValue?.manajerEstate?.id,
        value: initEditValue?.manajerEstate.id,
        label: initEditValue?.manajerEstate?.name + ' - ' + initEditValue?.manajerEstate?.nip
      })
    }
    setLogoPreview(initEditValue?.logo || null)
  }, [initEditValue?.manajerEstate?.id, initEditValue?.logo])
  return (
    <>
      <Formik
        initialValues={initialValue}
        onSubmit={handleSubmit}
        enableReinitialize
        validationSchema={validationSchema}
      >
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
              <Form id={`${isEdit ? 'edit' : 'create'}-organization-form`} aria-label={'form'} noValidate>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={12}>
                    <Box display="flex" alignItems="center" gap={2}>
                      <Avatar
                        src={logoFile ? logoPreview || '' : (initEditValue?.logo ? `${Config.ROOT_DOMAIN}/api/eplant-server/web/v0/organizations/logo/${initEditValue.id}` : '')}
                        sx={{ width: 64, height: 64 }}
                        variant="rounded"
                      >
                        {!logoPreview && (values.name?.[0] || 'O')}
                      </Avatar>
                      <Box>
                        <Button
                          variant="outlined"
                          size="small"
                          startIcon={<CloudUploadIcon />}
                          onClick={() => fileInputRef.current?.click()}
                        >
                          {logoPreview ? 'Ganti Logo' : 'Upload Logo'}
                        </Button>
                        {logoPreview && (
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => {
                              setLogoFile(null)
                              setLogoPreview(null)
                            }}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        )}
                        <Typography variant="caption" display="block" color="textSecondary">
                          JPG/PNG, maks 5MB
                        </Typography>
                      </Box>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png"
                        hidden
                        onChange={(e) => {
                          const file = e.target.files?.[0]
                          if (file) {
                            setLogoFile(file)
                            setLogoPreview(URL.createObjectURL(file))
                          }
                        }}
                      />
                    </Box>
                  </Grid>
                  <Grid item xs={12} md={12}>
                    <TextField
                      name={'name'}
                      label={
                        "Nama Organisasi"
                      }
                      InputLabelProps={{ shrink: true }}
                      type={"text"}
                      placeholder={"Contoh : PT. Aksara Integrasi Sejahtera"}
                      value={
                        values.name
                      }
                      onChange={formikProps.handleChange}
                      error={formikProps.touched.name && Boolean(errors.name)}
                      helperText={formikProps.touched.name && errors.name}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={12}>
                    <TextField 
                      fullWidth={true}
                      name={'organizationArea'}
                      label={'Luas Organisasi'}
                      InputLabelProps={{shrink: true}}
                      type={"number"}
                      placeholder={"Contoh : 30 Ha"}
                      value={values.organizationArea}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.organizationArea && Boolean(errors.organizationArea)}
                      helperText={formikProps.touched.organizationArea && errors.organizationArea}
                      required
                      // @ts-ignore
                      onWheel={event => event.target.blur()}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                  <TextField 
                      fullWidth={true}
                      name={'usedArea'}
                      label={'Luas Terpakai'}
                      InputLabelProps={{shrink: true}}
                      type={"number"}
                      placeholder={"Contoh : 20 Ha"}
                      value={values.usedArea}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.usedArea && Boolean(errors.usedArea)}
                      helperText={formikProps.touched.usedArea && errors.usedArea}
                      // @ts-ignore
                      onWheel={event => event.target.blur()}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                  <TextField 
                      fullWidth={true}
                      name={'unusedArea'}
                      label={'Luas Tidak Terpakai'}
                      InputLabelProps={{shrink: true}}
                      type={"number"}
                      placeholder={"Contoh : 10 Ha"}
                      value={values.unusedArea}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.unusedArea && Boolean(errors.unusedArea)}
                      helperText={formikProps.touched.unusedArea && errors.unusedArea}
                      // @ts-ignore
                      onWheel={event => event.target.blur()}
                    />
                  </Grid>
                  <Grid item xs={12} md={12}>
                    <TextField
                      name={'address'}
                      label={'Alamat Organisasi'}
                      type={"text"}
                      placeholder={"Contoh : JL Sunter Agung Podomoro Blok N2, No. 9 - 10, Sunter, RT.10/RW.11, Sunter Jaya, Tj. Priok, Kota Jakarta Utara, Daerah Khusus Ibukota Jakarta 14350"}
                      value={
                        values.address === null
                          ||
                          values.address === undefined ? "" : values.address
                      }
                      onChange={formikProps.handleChange}
                      InputLabelProps={{ shrink: true }}
                      error={formikProps.touched.address && Boolean(errors.address)}
                      helperText={formikProps.touched.address && errors.address}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'provinceId'}
                      name={'provinceId'}
                      onChange={(event, elm) => {
                        formikProps.handleChange(event)
                        selectProvince(event.target.value as string)
                        formikProps.setFieldValue("districtId", "")
                      }}
                      disabled={loadingGetProvince}
                      label={'Provinsi'}
                      onSelect={formikProps.handleChange}
                      value={
                        values.provinceId
                      }
                      sx={{ width: 'auto' }}
                      options={provinceOptions}
                      className={((loadingGetProvince === true) ? `${classes.customArrow}` : '')}
                      placeholder={'Pilih Provinsi'}
                      error={formikProps.touched.provinceId && Boolean(errors.provinceId)}
                      helperText={formikProps.touched.provinceId && errors.provinceId}
                      required
                      endAdornment={
                        <InputAdornment position="end">
                          {
                            loadingGetProvince ?
                              <CircularProgress color={'inherit'} size={20} className={(loadingGetProvince === true) ? `${classes.customDisable}` : ''} />
                              :
                              null
                          }
                        </InputAdornment>
                      }
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'districtId'}
                      name={'districtId'}
                      label={'Kota/Kabupaten'}
                      disabled={loadingGetProvince}
                      options={districtOptions}
                      placeholder={'Pilih Kota/Kabupaten'}
                      onChange={formikProps.handleChange}
                      className={((loadingGetProvince === true) ? `${classes.customArrow}` : '')}
                      error={formikProps.touched.districtId && Boolean(errors.districtId)}
                      helperText={formikProps.touched.districtId && errors.districtId}
                      value={values.districtId}
                      required
                      endAdornment={
                        <InputAdornment position="end">
                          {
                            loadingGetProvince ?
                              <CircularProgress color={'inherit'} size={20} className={(loadingGetProvince === true) ? `${classes.customDisable}` : ''} />
                              :
                              null
                          }
                        </InputAdornment>
                      }
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      name={'phone'}
                      label={'No. Telepon'}
                      type={"text"}
                      placeholder={"Contoh : +62-81-456-456-755"}
                      value={values.phone}
                      InputLabelProps={{ shrink: true }}
                      onChange={formikProps.handleChange}
                      error={formikProps.touched.phone && Boolean(errors.phone)}
                      helperText={formikProps.touched.phone && errors.phone}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Autocomplete
                      id="manajerEstate"
                      options={(isEdit && isDetail === true) ? editOptionManager : (isEdit ? optionManager : defaultManagerOptions)}
                      autoHighlight
                      getOptionLabel={(option) => `${option.label}`}
                      value={selectedManagerEstate!}
                      sx={{ width: 'auto' }}
                      onChange={(e, newVal) => {
                        formikProps.setValues({
                          ...values,
                          manajerEstate: newVal?.id,
                        })
                        setSelectedManagerEstate(newVal)
                      }}
                      autoComplete={false}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label={'Manajer Estate'}
                          InputLabelProps={{ shrink: true }}
                          placeholder={'Pilih Manajer Estate'}
                          inputProps={{
                            ...params.inputProps,
                            autoComplete: 'off',
                          }}
                          onBlur={formikProps.handleBlur}
                        />
                      )}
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

export default CreateOrEditOrganizationDialog