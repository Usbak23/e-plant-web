import {ComponentProps} from "@app/model/ComponentProps";
import {DivisionFormData, DivisionType} from "@app/model/Division";
import MainDialog, {MainDialogProps} from "@components/main-dialog";
import SelectBox from "@components/select-box";
import {TextField, Grid, InputAdornment} from "@mui/material";
import {Form, Formik, FormikHelpers} from 'formik'
import React, {useRef} from 'react'
import * as Yup from 'yup'
import ConfirmationDialog from '@components/confirmation-dialog'
import {HTTPErrorType} from '@app/model/ResponseType'
import {useOrganizationOptions} from '@domain/redux/e-plantation/organization/hook'
import {useAssistantDivisionAutoComplete, useUserAssistantByOptions} from '@domain/redux/e-plantation/employee/hook'
import CircularProgress from '@mui/material/CircularProgress'
import {makeStyles} from '@mui/styles'
import Autocomplete from '@mui/material/Autocomplete'
import isNull from 'lodash/isNull'
import isEmpty from "lodash/isEmpty";
import isNaN from "lodash/isNaN";
import toString from 'lodash/toString'
import {useSelector} from "react-redux";
import {RootState} from "@domain/redux/store";
import {NetworkStatus as networkStatus} from '@app/presentation/utils/helper'

const useStyles = makeStyles(() => ({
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
    backgroundColor: '#E5E5E5'
  }
}));

export interface CreateOrEditDivisionDialogProps extends ComponentProps {
  isEdit?: boolean
  isDetail?: boolean
  isDetailOrg?: boolean
  initEditValue?: DivisionType
  organization?: string
  openCloseState: MainDialogProps['openCloseState']
  callback?: () => void
}

const CreateOrEditDivisionDialog: React.FC<CreateOrEditDivisionDialogProps> = ({db, dispatch, isDetail, isEdit, initEditValue, isDetailOrg, ...props}) => {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const classes = useStyles()
  const status = networkStatus()
  const [disableBtn, setDisableBtn] = React.useState(false)
  const isSuperAdmin = db?.user?.currentUser?.data?.role?.isSuperAdmin

  const urlDivisionDetail = props?.router?.asPath?.includes("organizations") ? Boolean(props?.router?.asPath?.includes("organizations")) : isSuperAdmin ? true : false
  const initialValue: DivisionFormData = {
    name: initEditValue?.name || '',
    area: initEditValue?.area || null,
    assistantDivision: isDetail ? initEditValue?.assistantDivision?.id : initEditValue?.assistantDivision?.id,
    organizationId: initEditValue?.organization?.id || '',
    usedArea: initEditValue?.usedArea || null,
    unusedArea: initEditValue?.unusedArea || null,
  }
  const validationSchema = Yup.object({
    name: Yup.string().required("Nama Divisi tidak boleh kosong"),
    area: Yup.number().transform((value) => (isNaN(value) ? undefined : value)).nullable()
      .moreThan(0, 'Luas Divisi tidak boleh kosong')
      .required("Luas Divisi tidak boleh kosong"),
    organizationId: Yup.string().required("Organisasi tidak boleh kosong")
  })
  const [openData, setOpenData] = React.useState(false);
  const [options, setOptions] = React.useState<readonly any[]>([]);
  const loading = openData && options.length === 0;
  const openCloseState = props.openCloseState
  const [selectedOrganization, selectOrganization] = React.useState<string>('')
  const organizationOptions = useOrganizationOptions(urlDivisionDetail ? {type: "all"} : {})
  const assistantOptions = useAssistantDivisionAutoComplete({organization: initEditValue?.organization?.id})
  const createEditOptions = useAssistantDivisionAutoComplete({organization: selectedOrganization})
  const orgId2 = (props.organization === undefined || isNull(props.organization)) ? initEditValue?.organization?.id : props.organization
  const assitantOptionsByPropsOrganization = useAssistantDivisionAutoComplete({organization: initEditValue?.organization?.id!})
  const editCreateAssistantOptopns = useUserAssistantByOptions(orgId2)
  const loadingGetOrganization = useSelector((state: RootState) => state.ePlantation.organization.organizationsList.loading)
  const [selectedEmployee, setSelectedEmployee] = React.useState<any>(null)
  const [open, setOpenDialog] = openCloseState
  const title = isEdit ? 'Ubah Divisi' : 'Tambah Divisi'
  const submitButtonLabel = title
  const [error, setError] = React.useState(false)
  const [success, setSuccess] = React.useState(false)
  const createError: HTTPErrorType = db.ePlantation.division.createStatus.error
  const editError: HTTPErrorType = db.ePlantation.division.updateStatus.error
  const roleName = isEmpty(initEditValue?.assistantDivision?.role) ? '' : `- ${initEditValue?.assistantDivision?.role?.name}`
  const handleCloseDialog = () => {
    setOpenDialog(false)
    setSelectedEmployee(null)
    dispatch.ePlantation.division.clearStateCreateDivision()
    dispatch.ePlantation.division.clearStateUpdateDivision()
  }
  const handleCreateDivision = async (values: DivisionFormData, actions: FormikHelpers<DivisionFormData>) => {
    try {
      await dispatch.ePlantation.division.createDivision(values).unwrap()
      setDisableBtn(true)
      setSuccess(true)
      actions.resetForm()
      setSelectedEmployee(null)
    } catch (e) {
      setError(true)
      setDisableBtn(false)
    }
  }
  const handleEditDivision = async (values: DivisionFormData, actions: FormikHelpers<DivisionFormData>) => {
    try {
      const payloadEdit = { 
        ...values,
        ['usedArea']: (toString(values.usedArea) === '' ? null : values.usedArea),
        ['unusedArea'] : (toString(values.unusedArea) === '' ? null : values.unusedArea),
      }
      await dispatch.ePlantation.division.updateDivision({...payloadEdit, id: initEditValue?.id!}).unwrap()
      setDisableBtn(true)
      setSuccess(true)
      setSelectedEmployee(null)
      actions.resetForm()
    } catch (e) {
      setError(true)
      setDisableBtn(false)
    }
  }
  const handleSubmit = isEdit ? handleEditDivision : handleCreateDivision

  function sleep(delay = 0) {
    return new Promise((resolve) => {
      setTimeout(resolve, delay);
    });
  }

  React.useEffect(() => {
    if (initEditValue?.organization?.id) {
      selectOrganization(initEditValue.organization.id)
    }
  }, [initEditValue?.organization?.id])
  React.useEffect(() => {
    if (initEditValue?.assistantDivision?.id) {
      setSelectedEmployee({
        ...selectedEmployee,
        id: initEditValue?.assistantDivision?.id,
        value: initEditValue?.assistantDivision?.id,
        label: initEditValue?.assistantDivision?.name + ' - ' + initEditValue?.assistantDivision?.nip + roleName
      })
    }
  }, [initEditValue?.assistantDivision?.id])

  React.useEffect(() => {
    let active = true
    if (!loading) {
      return undefined
    }
    (async () => {
      await sleep(10000)
      if (active) {
        setOptions([...assitantOptionsByPropsOrganization])
        setOptions([...assistantOptions])
        setOptions([...editCreateAssistantOptopns])
        setOptions([...createEditOptions])
      }
    })()
    return () => {
      active = false;
    };
  }, [loading])

  React.useEffect(() => {
    if (!openData) {
      setOptions([])
    }
  }, [openData])

  // I don't know why this code implement
  // please re-check 
  // React.useEffect(() => {
  //   setSelectedEmployee(null)
  // }, [])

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
                id={`${isEdit ? 'edit' : 'create'}-division-form`} aria-label={'form'} noValidate
              >
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'namaOrganisasi'}
                      disabled={(isEdit && isDetail) ? true : (Boolean(props.organization) || Boolean(isEdit) || loadingGetOrganization)}
                      name={'organizationId'}
                      label={'Nama Organisasi'}
                      options={organizationOptions}
                      placeholder={'Pilih Organisasi'}
                      value={values.organizationId}
                      onSelect={formikProps.handleChange}
                      onChange={(event) => {
                        const value = event.target.value as string
                        selectOrganization(value)
                        formikProps.setFieldValue("organizationId", value)
                      }}
                      className={(((isEdit && isDetail) ? `${classes.customDisable}` : (Boolean(props.organization)) || Boolean(isEdit)) ? `${classes.customDisable}` : '')}
                      onBlur={formikProps.handleBlur}
                      required
                      error={formikProps.touched.organizationId && Boolean(errors.organizationId)}
                      helperText={formikProps.touched.organizationId && errors.organizationId}
                      endAdornment={
                        <InputAdornment position="end" style={{backgroundColor: '#E5E5E5'}} >
                          {
                            loadingGetOrganization ?
                              <CircularProgress color='inherit' size={20} />
                              :
                              null
                          }
                        </InputAdornment>
                      }
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth={true}
                      name={'name'}
                      label={'Nama Divisi'}
                      InputLabelProps={{shrink: true}}
                      type={"text"}
                      placeholder={'Contoh: Divisi ABC'}
                      value={values.name}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.name && Boolean(errors.name)}
                      helperText={formikProps.touched.name && errors.name}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Autocomplete
                      id="assistantDivision"
                      options={(isDetail === true && isEdit) ? assitantOptionsByPropsOrganization : (isEdit ? assistantOptions : (isDetailOrg === true ? editCreateAssistantOptopns : createEditOptions))}
                      autoHighlight
                      loading={loading}
                      getOptionLabel={(option) => `${option.label}`}
                      value={selectedEmployee!}
                      sx={{width: 'auto'}}
                      onChange={(_e, newVal) => {
                        formikProps.setFieldValue("assistantDivision", newVal?.id)
                        setSelectedEmployee(newVal)
                      }}
                      onOpen={() => {
                        setOpenData(true);
                      }}
                      onClose={() => {
                        setOpenData(false);
                      }}
                      autoComplete={false}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label={'Asisten Divisi'}
                          disabled={!Boolean(selectedOrganization)}
                          InputLabelProps={{shrink: true}}
                          placeholder={'Pilih Asisten Divisi'}
                          inputProps={{
                            ...params.inputProps,
                            autoComplete: 'off',
                          }}
                          onBlur={formikProps.handleBlur}
                        />
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth={true}
                      name={'area'}
                      label={'Luas Divisi (Ha)'}
                      InputLabelProps={{shrink: true}}
                      type={"number"}
                      placeholder={"Contoh : 30 Ha"}
                      value={values.area}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.area && Boolean(errors.area)}
                      helperText={formikProps.touched.area && errors.area}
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
                      type={'number'}
                      placeholder={'Contoh 20 Ha'}
                      value={values.usedArea}
                      onChange={formikProps?.handleChange}
                      onBlur={formikProps?.handleBlur}
                      error={formikProps?.touched?.usedArea && Boolean(errors?.usedArea)}
                      helperText={formikProps?.touched?.usedArea && errors?.usedArea}
                      // @ts-ignore
                      onWheel={event => event?.target?.blur()}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField 
                      fullWidth={true}
                      name={'unusedArea'}
                      label={'Luas Tidak Terpakai'}
                      InputLabelProps={{shrink: true}}
                      type={'number'}
                      placeholder={'Contoh: 10 Ha'}
                      value={values.unusedArea}
                      onChange={formikProps?.handleChange}
                      onBlur={formikProps?.handleBlur}
                      error={formikProps?.touched?.unusedArea && Boolean(errors?.unusedArea)}
                      helperText={formikProps?.touched?.unusedArea && errors?.unusedArea}
                      // @ts-ignore
                      onWheel={event => event?.target?.blur()}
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

export default CreateOrEditDivisionDialog