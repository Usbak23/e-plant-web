import { Form, Formik, FormikHelpers } from 'formik'
import React, { useRef, useState } from 'react'
import * as Yup from 'yup'
import { ComponentProps } from '@app/model/ComponentProps'
import { HTTPErrorType } from '@app/model/ResponseType'
import { TPHFormData, TPHType } from '@app/model/TPH'
import ConfirmationDialog from '@components/confirmation-dialog'
import MainDialog, { MainDialogProps } from '@components/main-dialog'
import SelectBox from '@components/select-box'
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField'
import { UpdateFormType } from '@app/model/Base'
import KmlUploader from '@components/kml-uploader'
import { GeoJSON } from 'geojson'
import { useBlockOptions } from '@domain/redux/e-plantation/block/hook'
import { useDivisionOptions } from '@domain/redux/e-plantation/division/hook'
import CircularProgress from '@mui/material/CircularProgress'
import { Theme } from '@mui/material/styles'
import { makeStyles } from '@mui/styles'
import { useSelector } from 'react-redux'
import { RootState } from '@domain/redux/store'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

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
    "&::before": {
      content: '""',
      border: 'none !important'
    },
    "& .MuiOutlinedInput-notchedOutline": {
      border: 'none'
    }
  },
}));

export interface CreateOrEditTPHDialogProps extends ComponentProps {
  isEdit?: boolean
  initEditValue?: TPHType
  openCloseState: Pick<MainDialogProps, 'openCloseState'>['openCloseState']
  callback?: () => void
  isDetail?: boolean
  organization?: string
  division?: string
  block?: string
}

const CreateOrEditTPHDialog: React.FC<CreateOrEditTPHDialogProps> = ({
  db,
  dispatch,
  isEdit,
  initEditValue,
  ...props
}) => {
  const initialValue: TPHFormData = {
    name: initEditValue?.name || '',
    blockId: initEditValue?.block?.id || '',
    division: initEditValue?.block?.division?.id!,
    // division: initEditValue?.block?.division?.id! || '',
    organization: initEditValue?.block?.division?.organization?.id || '',
    geoJson: initEditValue?.geoJson,
  }
  const classes = useStyles()
  const status = networkStatus()
  const [disableBtn, setDisableBtn] = useState(false)
  const [success, setSuccess] = React.useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const openCloseState = props.openCloseState
  const [file, setFile] = React.useState<File | null>(null)
  const [geoJSON, setGeoJSON] = React.useState<GeoJSON | null>(null)
  const [open, setOpenDialog] = openCloseState
  const [errorTypeFile, setErrorTypeFile] = React.useState(false)
  const title = isEdit ? 'Ubah TPH' : 'Tambah TPH'
  const submitButtonLabel = title
  const [selectedOrganization, selectOrganization] = React.useState(
    ''
  )
  const [selectedDivision, selectDivision] = React.useState<string | undefined>(
    ''
  )
  const loadingDivision = useSelector((state: RootState) => state.ePlantation.division.divisionsList.loading)

  const [selectedBlockId, selectBlockId] = React.useState(initialValue.blockId)
  const organizationOptions = useOrganizationOptions({})
  const [error, setError] = React.useState(false)
  const createError: HTTPErrorType = db.ePlantation.tph.createStatus.error
  const editError: HTTPErrorType = db.ePlantation.tph.updateStatus.error
  const divisionOptions = useDivisionOptions({ organization: selectedOrganization })
  const divisionOptionDetailBlock = useDivisionOptions({ organization: props.organization })
  const blockOptions = useBlockOptions({ division: selectedDivision })
  const blockOptionDetailBlock = useBlockOptions({ division: props.division })
  const validationSchema = Yup.object({
    name: Yup.string().required('Nama TPH tidak boleh kosong'),
    blockId: Yup.string().required('Blok tidak boleh kosong'),
    organization: Yup.string().required('Organisasi tidak boleh kosong'),
    division: Yup.string().required('Divisi tidak boleh kosong'),
  })

  const handleCloseDialog = () => {
    setOpenDialog(false)
    setGeoJSON(null)
    setFile(null)
    dispatch.ePlantation.tph.clearStateCreateTPH()
    dispatch.ePlantation.tph.clearStateUpdateTPH()
  }

  const handleCreateTPH = async (
    values: TPHFormData,
    actions: FormikHelpers<TPHFormData>
  ) => {
    try {
      await dispatch.ePlantation.tph.createTPH(values).unwrap()
      setDisableBtn(true)
      setSuccess(true)
      actions.resetForm()
      setFile(null)
    } catch (e) {
      setError(true)
      setDisableBtn(false)
    }
  }

  const handleEditTPH = async (
    values: TPHFormData,
    actions: FormikHelpers<TPHFormData>
  ) => {
    const formEdit = {
      ...values,
      id: initEditValue?.id!,
    } as UpdateFormType<TPHFormData>

    try {
      await dispatch.ePlantation.tph.updateTPH(formEdit).unwrap()
      setDisableBtn(true)
      setSuccess(true)
      actions.resetForm()
      setFile(null)
    } catch (e) {
      setError(true)
      setDisableBtn(false)
    }
  }

  const handleSubmit = isEdit ? handleEditTPH : handleCreateTPH

  // React.useEffect(() => {
  //   if (initEditValue?.block?.division?.id) {
  //     selectDivision(initEditValue?.block?.division?.id)
  //   }
  // }, [initEditValue?.block?.division?.id])

  // React.useEffect(() => {
  //   if (props.isDetail && props.organization) {
  //     selectOrganization(props.organization)
  //   }
  // }, [props.organization])

  return (
    <>
      <Formik
        initialValues={initialValue}
        onSubmit={handleSubmit}
        validationSchema={validationSchema}
        enableReinitialize
      >
        {({ values, errors, ...formikProps }) => {
          return (
            <MainDialog
              openCloseState={openCloseState}
              title={title}
              submitButtonLabel={submitButtonLabel}
              buttonRef={buttonRef}
              submitButtonProps={{
                disabled: formikProps.isSubmitting,
                startIcon: formikProps.isSubmitting ? <CircularProgress size={20} /> : <></>
              }}
              closeButtonProps={{
                onClick: () => {
                  handleCloseDialog()
                  formikProps.resetForm()
                  setFile(null)
                },
              }}
            >
              <Form
                id={`${isEdit ? 'edit' : 'create'}-tph-form`}
                aria-label={'form'}
                noValidate
              >
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      required
                      id={'organization'}
                      name={'organization'}
                      disabled={(isEdit && props.isDetail) ? (true) : (Boolean(props.organization) || Boolean(isEdit))}
                      onChange={(event, elm) => {
                        formikProps.setValues({
                          ...values,
                          organization: event.target.value as string,
                          division: '',
                          blockId: '',
                        })
                        selectOrganization(event.target.value as string)
                        selectDivision('')
                        selectBlockId('')
                      }}
                      value={values.organization}
                      label={'Organisasi'}
                      className={(((isEdit && props.isDetail) ? true : (Boolean(props.organization) || Boolean(isEdit))) ? `${classes.customDisable}` : '')}
                      options={organizationOptions}
                      placeholder={'Pilih Organisasi'}
                      helperText={
                        formikProps.touched.organization && errors.organization
                      }
                      onBlur={formikProps.handleChange}
                      error={
                        formikProps.touched.organization &&
                        Boolean(errors.organization)
                      }
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      required
                      id={'division'}
                      name={'division'}
                      disabled={(isEdit && props.isDetail) ? true : (Boolean(props.division) || Boolean(isEdit))}
                      value={values.division}
                      onChange={(event, elm) => {
                        const value = event.target.value as string
                        selectDivision(value)
                        formikProps.setFieldValue("division", value)
                        // if (value !== selectedDivision) {
                        //   selectDivision(value)
                        //   formikProps.setFieldValue("division", value)
                        // } else if (value === '') {
                        //   selectDivision('')
                        //   formikProps.setFieldValue("division", "")
                        //   formikProps.setFieldValue("block", "")
                        //   selectBlockId("")
                        // }
                      }}
                      label={'Divisi'}
                      options={props.isDetail ? divisionOptionDetailBlock : divisionOptions}
                      className={(((isEdit && props.isDetail) ? true : (Boolean(props.division) || Boolean(isEdit))) ? `${classes.customDisable}` : '')}
                      placeholder={'Pilih Divisi'}
                      helperText={
                        formikProps.touched.division && errors.division
                      }
                      onBlur={formikProps.handleChange}
                      error={
                        formikProps.touched.division && Boolean(errors.division)
                      }
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      required
                      id={'blockId'}
                      name={'blockId'}
                      disabled={(isEdit && props.isDetail) ? true : (Boolean(props.block) || Boolean(isEdit))}
                      value={values.blockId}
                      onChange={(event, elm) => {
                        formikProps.setValues({
                          ...values,
                          blockId: event.target.value as string,
                        })
                      }}
                      label={'Blok'}
                      options={props.isDetail ? blockOptionDetailBlock : blockOptions}
                      className={(((isEdit && props.isDetail) ? true : (Boolean(props.block) || Boolean(isEdit))) ? `${classes.customDisable}` : '')}
                      placeholder={'Pilih Blok'}
                      helperText={formikProps.touched.blockId && errors.blockId}
                      onBlur={formikProps.handleChange}
                      error={
                        formikProps.touched.blockId && Boolean(errors.blockId)
                      }
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      required
                      name={'name'}
                      label={'Nama TPH'}
                      type={'text'}
                      placeholder={'Contoh : TPH 1'}
                      InputLabelProps={{ shrink: true }}
                      value={values.name}
                      onChange={formikProps.handleChange}
                      error={formikProps.touched.name && Boolean(errors.name)}
                      helperText={formikProps.touched.name && errors.name}
                    />
                  </Grid>
                  <Grid item sm={12} xs={12} md={12}>
                    <KmlUploader
                      onChange={(event, file, geoJson) => {
                        if (file) {
                          const typeFile = file?.name?.split(".")?.pop()
                          if (typeFile === "kml") {
                            setFile(file)
                            if (geoJson) {
                              formikProps.setValues({
                                ...values,
                                geoJson: geoJson,
                              })
                            }
                          } else {
                            setErrorTypeFile(true)
                          }
                        }
                      }}
                      selectedFile={file}
                      initialized={Boolean(values.geoJson)}
                    />
                  </Grid>
                </Grid>
                <button type={'submit'} ref={buttonRef} className={'hidden'}>
                  Submit
                </button>
              </Form>
            </MainDialog>
          )
        }}
      </Formik>
      {
        status.toLowerCase() === 'offline' ?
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
        open={errorTypeFile}
        title={'Format file salah'}
        message={'Upload file dengan format .kml'}
        variant='error'
        onClickOuterDialog={() => setErrorTypeFile(true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick: () => {
            setErrorTypeFile(false)
          }
        }}
      />
      <ConfirmationDialog
        open={success}
        title={title + ' berhasil!'}
        variant={'success'}
        onClickOuterDialog={() => setSuccess(true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick(): void | Promise<void> {
            handleCloseDialog()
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

export default CreateOrEditTPHDialog
