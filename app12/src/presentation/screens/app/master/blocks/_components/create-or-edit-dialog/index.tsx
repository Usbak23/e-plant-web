import React, { useRef, useState } from 'react'
import * as Yup from 'yup'
import { ComponentProps } from '@app/model/ComponentProps'
import MainDialog, { MainDialogProps } from '@components/main-dialog'
import { BlockFormData, BlockType } from '@app/model/Block'
import { FieldArray, Form, Formik, FormikHelpers } from 'formik'
import { Box, Button, Grid, InputAdornment, Paper, TextField, Typography } from '@mui/material'
import SelectBox from '@components/select-box'
import InputArray from '@components/input-array'
import ConfirmationDialog from '@components/confirmation-dialog'
import KmlUploader from '@app/presentation/components/kml-uploader'
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import { useDivisionOptions } from '@domain/redux/e-plantation/division/hook'
import CircularProgress from '@mui/material/CircularProgress'
import { Theme } from '@mui/material/styles'
import { makeStyles } from '@mui/styles'
import * as regex from '@app/presentation/utils/regex'
import { useHarvestChapelOptions } from '@domain/redux/e-plantation/block/hook'
import { useSelector } from 'react-redux'
import { RootState } from '@domain/redux/store'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'
import isNaN from 'lodash/isNaN'
import toString from 'lodash/toString'
import clsx from 'clsx'
import AddIcon from '@mui/icons-material/Add';
import IconButton from '@mui/material/IconButton'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import { fixedTwoNum } from '@app/presentation/utils/data'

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
    },
    backgroundColor: '#E5E5E5'
  },
  mt: {
    marginTop: 25
  },
  mb: {
    marginBottom: 25
  },
  ml: {
    marginLeft: 25
  },
  mr: {
    marginRight: 25
  },
  iconInCard: {
    color: '#FFF',
    borderRadius: 10,
    marginLeft: 4,
    backgroundColor: '#24272B',
    '&:hover': {
      background: "#24272B"
    },
  }
}));

const WrapMultiGrid: React.FC = props => {
  return (
    <Grid item md={12} xs={12}>
      <Grid container spacing={3}>
        {props.children}
      </Grid>
    </Grid>
  )
}

export interface CreateOrEditBlockDialogProps extends ComponentProps {
  isEdit?: boolean
  initEditValue?: BlockType
  openCloseState: MainDialogProps['openCloseState']
  callback?: () => void
  isDetail?: boolean
  organization?: string
  division?: string
  blockDetailorg?: string
  isDetailDiv?: boolean
}
const CreateOrEditBlockDialog: React.FC<CreateOrEditBlockDialogProps> = ({ isEdit, initEditValue, dispatch, isDetail, ...props }) => {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const classes = useStyles()
  const status = networkStatus()
  const [disableBtn, setDisableBtn] = useState(false)
  const [error, setError] = React.useState(false)
  const [success, setSuccess] = React.useState(false)
  const editError = props.db.ePlantation.block.createStatus.error
  const createError = props.db.ePlantation.block.updateStatus.error
  const organizationOptions = useOrganizationOptions({})
  const loadingOrganization = useSelector((state: RootState) => state.ePlantation.organization.organizationsList.loading)
  const [selectedOrganization, selectOrganization] = React.useState('')
  const divisionOptions = useDivisionOptions({ organization: selectedOrganization })
  const loadingDivision = useSelector((state: RootState) => state.ePlantation.division.divisionsList.loading)
  const harvestChapelOptions = useHarvestChapelOptions()
  const [file, setFile] = React.useState<File | null>(null)

  const plantYearsInitialData = initEditValue?.plantingYear?.map((id: string, index: string) => {
    return {
      "plantingYear": id,
      "totalTreeEachYear": initEditValue?.totalTreeEachYear[index],
      "blockAreaEachYear": initEditValue?.blockAreaEachYear[index]
    }
  })
  const initialValue: BlockFormData = {
    organizationId: initEditValue?.division?.organization?.id || '',
    divisionId: initEditValue?.division?.id || '',
    code: initEditValue?.code || '',
    blockArea: initEditValue?.blockArea,
    usedArea: initEditValue?.usedArea || null,
    unusedArea: initEditValue?.unusedArea || null,
    bjr: initEditValue?.bjr || 0,
    sph: fixedTwoNum(initEditValue?.sph) || 0,
    harvestChapel: initEditValue?.harvestChapel || '',
    numberOfLine: initEditValue?.numberOfLine,
    varieties: initEditValue?.varieties || [],
    plantingYears: plantYearsInitialData || [],
    fileGeoJson: initEditValue?.fileGeoJson || '',
    geoJson: initEditValue?.geoJson,
  }
  const openCloseState = props.openCloseState
  const [open, setOpenDialog] = openCloseState
  const [errorTypeFile, setErrorTypeFile] = React.useState(false)
  const validationSchema = Yup.object({
    organizationId: Yup.string().required('Organisasi tidak boleh kosong'),
    divisionId: Yup.string().required('Divisi tidak boleh kosong'),
    code: Yup.string().required('Blok tidak boleh kosong'),
    bjr: Yup.number().required('BJR tidak boleh kosong'),
    blockArea: Yup.number().transform((value) => (isNaN(value) ? undefined : value)).nullable()
      .min(0.1, 'Luas blok minimal 0.1 Ha')
      .required('Luas blok tidak boleh kosong'),
    harvestChapel: Yup.string()
      .required('Kapen panen tidak boleh kosong').nullable(),
    numberOfLine: Yup.number().transform((value) => (isNaN(value) ? undefined : value)).nullable()
      .positive('Jumlah baris tidak boleh desimal').integer('Jumlah baris tidak boleh desimal')
      .min(1, 'Jumlah baris minimal 1')
      .test(
        'minChar',
        'Jumlah baris harus bilangan bulat positif',
        (numberOfLine) => regex.positiveNumberRegex.test(String(numberOfLine))
      )
      .required('Jumlah baris tidak boleh kosong')
    ,
    varieties: Yup.array().min(1, 'Varietas tidak boleh kosong'),
    plantingYears: Yup.array().min(1, "Tambah tahun tanam tidak boleh kosong").of(
      Yup.object().shape({
        plantingYear: Yup.number()
          .required('Tahun Tanam tidak boleh kosong'),
        totalTreeEachYear: Yup.number().required('Jumlah Pokok boleh kosong'),
        blockAreaEachYear: Yup.number().required('Luas tidak boleh kosong')
      })
    ).required('Tambah tahun tanam tidak boleh kosong')
  })
  const title = isEdit ? 'Ubah Blok' : 'Tambah Blok'
  const submitButtonLabel = title
  const handleCloseDialog = () => {
    setOpenDialog(false)
    selectOrganization('')
    dispatch.ePlantation.block.clearStateCreateBlock()
    dispatch.ePlantation.block.clearStateUpdateBlock()
  }

  const payloadDataCreateEdit = (values: BlockFormData) => {
    const data: BlockFormData = {
      organizationId: '',
      divisionId: '',
      code: '',
      blockArea: 0,
      // totalTree: 0,
      harvestChapel: '',
      plantingYear: [],
      totalTreeEachYear: [],
      blockAreaEachYear: [],
      bjr: 0,
      numberOfLine: 0,
      varieties: [],
      fileGeoJson: '',
      usedArea: null,
      unusedArea: null,
      geoJson: undefined
    }
    data.organizationId = values.organizationId
    data.divisionId = values.divisionId
    data.code = values.code
    data.blockArea = values.blockArea
    data.usedArea = toString(values.usedArea) === '' ? null : values.usedArea || 0
    data.unusedArea = toString(values.unusedArea) === '' ? null : values.unusedArea || 0
    data.bjr = values.bjr
    // data.totalTree = values.totalTree
    data.plantingYear = values.plantingYears?.map((e) => toString(e?.plantingYear))
    data.totalTreeEachYear = values.plantingYears?.map((e) => toString(e?.totalTreeEachYear))
    data.blockAreaEachYear = values.plantingYears?.map((e) => toString(e?.blockAreaEachYear))
    data.harvestChapel = values.harvestChapel
    data.numberOfLine = values.numberOfLine
    data.varieties = values.varieties
    // data.careForeman = ''
    // data.harvestClerk = ''
    // data.harvestForeman = ''
    data.fileGeoJson = values.fileGeoJson
    data.geoJson = values.geoJson
    data.sph = fixedTwoNum(values?.sph)
    return data
  }

  const handleCreateBlock = async (values: BlockFormData, actions: FormikHelpers<BlockFormData>) => {
    try {
      const payloadCreate = payloadDataCreateEdit(values)
      await dispatch.ePlantation.block.createBlock(payloadCreate).unwrap()
      setDisableBtn(true)
      setSuccess(true)
      setFile(null)
      actions.resetForm()
    } catch (e) {
      setError(true)
      setDisableBtn(false)
    }
  }

  const handleEditBlock = async (values: BlockFormData, actions: FormikHelpers<BlockFormData>) => {
    try {
      const payloadEdit = payloadDataCreateEdit(values)
      await dispatch.ePlantation.block.updateBlock({
        ...payloadEdit,
        id: initEditValue?.id!,
      }).unwrap()
      setDisableBtn(true)
      setSuccess(true)
      setFile(null)
      actions.resetForm()
    } catch (e) {
      setError(true)
      setDisableBtn(false)
    }
  }

  // const employeeOptions = useUsersByOrganization(selectedOrganization, "panen")
  // const employeeEditOptions = useUsersByOrganization(initEditValue?.division?.organization?.id, "panen")
  // const employeeDetailDivOptions = useUsersByOrganization(props.organization, "panen")
  // const employeeDetailBlock = useUsersByOrganization(selectedOrganization, "panen")

  // const employeeTakeCareOptions = useUsersByOrganization(selectedOrganization, "rawat")
  // const employeeTakeCareEditOptions = useUsersByOrganization(initEditValue?.division?.organization?.id, "rawat")
  // const employeeTakeCareDetailDivOptions = useUsersByOrganization(props.organization, "rawat")
  // const employeeTakeCareDetailBlock = useUsersByOrganization(selectedOrganization, "rawat")

  const handleSubmit = isEdit ? handleEditBlock : handleCreateBlock
  // const roleName = isEmpty(initEditValue?.harvestForeman?.role) ? '' : `- ${initEditValue?.harvestForeman?.role?.name}`
  // const roleNameCare = isEmpty(initEditValue?.careForeman?.role) ? '' : `- ${initEditValue?.careForeman?.role?.name}`
  // const roleNameClerk = isEmpty(initEditValue?.harvestClerk?.role) ? '' : `-${initEditValue?.harvestClerk?.role?.name}`

  // React.useEffect(() => {
  //   if (initEditValue?.harvestForeman?.id) {
  //     setSelectedEmployee({
  //       ...selectedEmployee,
  //       id: initEditValue?.harvestForeman?.id,
  //       value: initEditValue?.harvestForeman?.id,
  //       label: initEditValue?.harvestForeman?.name + ' - ' + initEditValue?.harvestForeman?.nip + roleName
  //     })
  //   }
  // }, [initEditValue?.harvestForeman?.id])
  // React.useEffect(() => {
  //   if (initEditValue?.careForeman?.id) {
  //     setSelectedEmployeeHarvestCare({
  //       ...selectedEmployeeHarvestChare,
  //       id: initEditValue?.careForeman?.id,
  //       value: initEditValue?.careForeman?.id,
  //       label: initEditValue?.careForeman?.name + ' - ' + initEditValue?.careForeman?.nip + roleNameCare
  //     })
  //   }
  // }, [initEditValue?.careForeman?.id])
  // React.useEffect(() => {
  //   if (initEditValue?.harvestClerk?.id) {
  //     setSelectedEmployeeHarvestClerk({
  //       ...selectedEmployeeHarvestClerk,
  //       id: initEditValue?.harvestClerk?.id,
  //       value: initEditValue?.harvestClerk?.id,
  //       label: initEditValue?.harvestClerk?.name + ' - ' + initEditValue?.harvestClerk?.nip + roleNameClerk
  //     })
  //   }
  // }, [initEditValue?.harvestClerk?.id])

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
              closeButtonProps={{
                onClick: () => {
                  handleCloseDialog()
                  formikProps.resetForm()
                  setFile(null)
                }
              }}
              submitButtonProps={{
                disabled: formikProps.isSubmitting,
                startIcon: formikProps.isSubmitting ? <CircularProgress size={20} /> : <></>
              }}
            >
              <Form
                id={`${isEdit ? 'edit' : 'create'}-blok-form`} aria-label={'form'} noValidate
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault()
                  }
                }}
              >
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'organizationId'}
                      name={'organizationId'}
                      disabled={(isEdit && isDetail) ? true : (Boolean(props.organization) || Boolean(isEdit) || loadingOrganization)}
                      label={'Nama Organisasi'}
                      className={(((isEdit && isDetail) ? `${classes.customDisable}` : (Boolean(props.organization) || Boolean(isEdit))) ? `${classes.customDisable}` : '')}
                      options={organizationOptions}
                      placeholder={'Pilih Organisasi'}
                      onChange={(event, elm) => {
                        const id = event.target.value as string
                        if (id !== values.organizationId) {
                          selectOrganization(event.target.value as string)
                          formikProps.setValues({
                            ...values,
                            organizationId: event?.target?.value as string,
                            divisionId: '',
                            harvestForeman: null,
                            careForeman: null,
                            harvestClerk: null,
                          })
                        }
                      }}
                      onSelect={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      value={values.organizationId}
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
                      label={'Nama Divisi'}
                      options={divisionOptions}
                      placeholder={'Pilih Divisi'}
                      value={values.divisionId}
                      disabled={(isEdit && isDetail) ? true : (Boolean(props.organization) || Boolean(isEdit) || loadingDivision)}
                      className={(((isEdit && isDetail) ? `${classes.customDisable}` : (Boolean(props.organization) || Boolean(isEdit))) ? `${classes.customDisable}` : '')}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.divisionId && Boolean(errors.divisionId)}
                      helperText={formikProps.touched.divisionId && errors.divisionId}
                      required
                      endAdornment={
                        <InputAdornment position="end" style={{ backgroundColor: '#E5E5E5' }}>
                          {
                            loadingDivision ?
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
                      id={'code'}
                      name={'code'}
                      InputLabelProps={{ shrink: true }}
                      label={'Nama Blok'}
                      type={"text"}
                      placeholder={"Contoh: Blok A1"}
                      value={values.code}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.code && Boolean(errors.code)}
                      helperText={formikProps.touched.code && errors.code}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth={true}
                      id={'blockArea'}
                      name={'blockArea'}
                      InputLabelProps={{ shrink: true }}
                      label={'Luas Blok (Ha)'}
                      type={"number"}
                      placeholder={"Contoh : 30 (Ha)"}
                      value={values.blockArea}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.blockArea && Boolean(errors.blockArea)}
                      helperText={formikProps.touched.blockArea && errors.blockArea}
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
                      InputLabelProps={{ shrink: true }}
                      type={'number'}
                      placeholder={'Contoh: 20 Ha'}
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
                      InputLabelProps={{ shrink: true }}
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
                  {/* Erros on tambah tahun tanam */}
                  {
                    typeof errors?.plantingYears === 'string' &&
                    (
                      <Grid item xs={12} md={12}>
                        <small style={{ color: "#E95675" }}>{typeof errors?.plantingYears === "string" ? `${errors?.plantingYears}` : "" || ''}</small>
                      </Grid>
                    )
                  }
                  {/* Add Tambah Tahun Tanam */}
                
                  <Grid item xs={12} md={12}>
                  <Grid container className={'mt-4'}>
                    <label htmlFor="tahunTanam">
                      <b>Tahun Tanam</b>
                    </label>
                  </Grid>
                    <Grid container spacing={0} className={clsx(classes.mt)}>
                      <FieldArray name="plantingYears">
                        {({ insert, remove, push }) => (
                          <>
                            {
                              values?.plantingYears?.map((e: any, index: any) => (
                                <Grid item xs={12} md={12} key={index}>
                                  <Paper elevation={0} sx={{ background: 'white', margin: 0 }}>
                                    <Box>
                                      <Box sx={{ display: 'flex', justifyContent: 'space-between', position: "relative" }}>
                                        <Grid container spacing={2} style={{ paddingBottom: '16px' }}>
                                          <Grid item xs={12} md={3.5}>
                                            <TextField
                                              fullWidth={true}
                                              id={`plantingYears.${index}.plantingYear`}
                                              name={`plantingYears.${index}.plantingYear`}
                                              type="number"
                                              InputLabelProps={{ shrink: true }}
                                              // @ts-ignore
                                              value={values?.plantingYears[index] && values?.plantingYears[index]?.plantingYear}
                                              label="Tahun Tanam"
                                              placeholder="Contoh: 2010"
                                              onChange={formikProps.handleChange}
                                              onBlur={formikProps.handleBlur}
                                              // @ts-ignore
                                              error={(formikProps.touched.plantingYears && errors.plantingYears) && (formikProps.touched.plantingYears[index]?.plantingYear && Boolean(errors.plantingYears[index]?.plantingYear))}
                                              // @ts-ignore
                                              helperText={(formikProps.touched.plantingYears && errors.plantingYears) && (formikProps.touched.plantingYears[index]?.plantingYear && errors.plantingYears[index]?.plantingYear)}
                                              required
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={3.5}>
                                            <TextField
                                              fullWidth={true}
                                              // @ts-ignore
                                              value={values?.plantingYears[index] && values?.plantingYears[index]?.totalTreeEachYear}
                                              name={`plantingYears.${index}.totalTreeEachYear`}
                                              type="number"
                                              label="Jumlah Pokok"
                                              InputLabelProps={{ shrink: true }}
                                              placeholder="Contoh: 100"
                                              onChange={formikProps.handleChange}
                                              onBlur={formikProps.handleBlur}
                                              required
                                              // @ts-ignore
                                              error={(formikProps.touched.plantingYears && errors.plantingYears) && (formikProps.touched.plantingYears[index]?.totalTreeEachYear && Boolean(errors.plantingYears[index]?.totalTreeEachYear))}
                                              // @ts-ignore
                                              helperText={(formikProps.touched.plantingYears && errors.plantingYears) && (formikProps.touched.plantingYears[index]?.totalTreeEachYear && errors.plantingYears[index]?.totalTreeEachYear)}
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={3.5}>
                                            <TextField
                                              fullWidth={true}
                                              // @ts-ignore
                                              value={values?.plantingYears[index] && values?.plantingYears[index]?.blockAreaEachYear}
                                              name={`plantingYears.${index}.blockAreaEachYear`}
                                              type="number"
                                              label="Luas"
                                              InputLabelProps={{ shrink: true }}
                                              placeholder="Contoh: 100"
                                              onChange={formikProps.handleChange}
                                              onBlur={formikProps.handleBlur}
                                              // blockAreaEachYear
                                              // @ts-ignore
                                              error={(formikProps.touched.plantingYears && errors.plantingYears) && (formikProps.touched.plantingYears[index]?.blockAreaEachYear && Boolean(errors.plantingYears[index]?.blockAreaEachYear))}
                                              // @ts-ignore
                                              helperText={(formikProps.touched.plantingYears && errors.plantingYears) && (formikProps.touched.plantingYears[index]?.blockAreaEachYear && errors.plantingYears[index]?.blockAreaEachYear)}
                                              required
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={1.5}>
                                            <IconButton onClick={() => {
                                              remove(index);
                                            }}
                                              className={classes.iconInCard}
                                              style={{ marginTop: '18px' }}
                                            >
                                              <DeleteOutlineOutlinedIcon />
                                            </IconButton>
                                          </Grid>
                                        </Grid>
                                      </Box>
                                    </Box>
                                  </Paper>
                                </Grid>
                              ))
                            }
                            <Grid item xs={12} md={12}>
                              <Button
                                size={'large'}
                                fullWidth
                                variant='outlined'
                                startIcon={<AddIcon />}
                                style={{
                                  borderStyle: "dashed",
                                  padding: "12px 0",
                                  marginBottom: 12
                                }}
                                onClick={() => push({
                                  plantingYear: '',
                                  totalTreeEachYear: '',
                                  blockAreaEachYear: ''
                                })}
                              >
                                <Typography>Tambah Tahun Tanam</Typography>
                              </Button>
                            </Grid>
                          </>
                        )}
                      </FieldArray>
                    </Grid>
                  </Grid>

                  {/* <WrapMultiGrid> */}
                  {/* <Grid item md={6} xs={12}>
                      <TextField
                        fullWidth={true}
                        name={'totalTree'}
                        InputLabelProps={{ shrink: true }}
                        label={'Total Pokok'}
                        type={"number"}
                        placeholder={"Contoh : 100"}
                        value={values.totalTree}
                        onChange={formikProps.handleChange}
                        onBlur={formikProps.handleBlur}
                        error={formikProps.touched.totalTree && Boolean(errors.totalTree)}
                        helperText={formikProps.touched.totalTree && errors.totalTree}
                        required
                        inputProps={{ inputMode: 'numeric', pattern: "[0-9]*" }}
                        // @ts-ignore
                        onWheel={event => event.target.blur()}
                      />
                    </Grid> */}
                  {/* <Grid item md={6} xs={12}>
                      <InputArray
                        id={'plantingYear'}
                        name={'plantingYear'}
                        placeholder={"Contoh : 2020"}
                        InputLabelProps={{ shrink: true }}
                        label={'Tahun Tanam'}
                        values={values.plantingYear}
                        onChange={(years) => {
                          formikProps.setValues({
                            ...values,
                            plantingYear: years,
                          })
                        }}
                        error={formikProps.touched.plantingYear && Boolean(errors.plantingYear)}
                        helperText={formikProps.touched.plantingYear && errors.plantingYear}
                        required
                      />
                    </Grid> */}
                  {/* </WrapMultiGrid> */}
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth={true}
                      id={`sph`}
                      name={`sph`}
                      placeholder={'0'}
                      label={'SPH'}
                      InputLabelProps={{ shrink: true }}
                      type={"text"}
                      className={classes?.customDisable}
                      value={values.sph}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.sph && Boolean(errors.sph)}
                      helperText={formikProps.touched.sph && errors.sph}
                      disabled />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      id={'bjr'}
                      name={'bjr'}
                      label={'BJR'}
                      InputLabelProps={{ shrink: true }}
                      placeholder='Contoh: 2'
                      value={values.bjr}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.bjr && Boolean(errors.bjr)}
                      helperText={formikProps.touched.bjr && errors.bjr}
                      type={'number'}
                      required
                    />
                  </Grid>
                  <WrapMultiGrid>
                    <Grid item md={12} xs={12}>
                      <InputArray
                        id={'varieties'}
                        name={'varieties'}
                        placeholder={"Contoh : Topaz AA"}
                        label={'Varietas'}
                        InputLabelProps={{ shrink: true }}
                        values={values.varieties}
                        onChange={(varieties) => {
                          formikProps.setValues({
                            ...values,
                            varieties,
                          })
                        }}
                        error={formikProps.touched.varieties && Boolean(errors.varieties)}
                        helperText={formikProps.touched.varieties && errors.varieties}
                        required
                      />
                    </Grid>
                  </WrapMultiGrid>
                  <Grid item md={6} xs={12}>
                    <SelectBox
                      id={'harvestChapel'}
                      name={'harvestChapel'}
                      label={'Kapel Panen'}
                      options={harvestChapelOptions}
                      placeholder={"Contoh : A"}
                      value={values.harvestChapel}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.harvestChapel && Boolean(errors.harvestChapel)}
                      helperText={formikProps.touched.harvestChapel && errors.harvestChapel}
                      required
                    />
                  </Grid>
                  <Grid item md={6} xs={12}>
                    <TextField
                      fullWidth={true}
                      name={'numberOfLine'}
                      label={'Jumlah Baris'}
                      InputLabelProps={{ shrink: true }}
                      type={"number"}
                      placeholder={"Contoh : 10"}
                      value={values.numberOfLine}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.numberOfLine && Boolean(errors.numberOfLine)}
                      helperText={formikProps.touched.numberOfLine && errors.numberOfLine}
                      required
                      inputProps={{ inputMode: 'numeric', pattern: "[0-9]*" }}
                      // @ts-ignore
                      onWheel={event => event.target.blur()}
                    />
                  </Grid>
                  {/* <Grid item md={6} xs={12}>
                    <Autocomplete
                      id="harvestForeman"
                      options={props.isDetailDiv === true ? employeeDetailDivOptions : (isEdit === true ? employeeEditOptions : (isDetail === true && isEdit) ? employeeDetailBlock : employeeOptions)}
                      autoHighlight
                      isOptionEqualToValue={(option, value) => option.id === value.id}
                      value={selectedEmployee!}
                      sx={{ width: 'auto' }}
                      onChange={(_e, newVal) => {
                        formikProps.setFieldValue("harvestForeman", newVal?.id)
                        setSelectedEmployee(newVal)
                      }}
                      autoComplete={false}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label={'Mandor Panen'}
                          InputLabelProps={{ shrink: true }}
                          placeholder={'Pilih Mandor Panen'}
                          inputProps={{
                            ...params.inputProps,
                            autoComplete: 'harvestForeman',
                          }}
                          required
                          onBlur={formikProps.handleBlur}
                          error={formikProps.touched.harvestForeman && Boolean(errors.harvestForeman)}
                          helperText={formikProps.touched.harvestForeman && errors.harvestForeman}
                        />
                      )}
                    />
                  </Grid>
                  <Grid item md={6} xs={12}>
                    <Autocomplete
                      id="careForeman"
                      options={props.isDetailDiv === true ? employeeTakeCareDetailDivOptions : (isEdit === true ? employeeTakeCareEditOptions : (isDetail === true && isEdit) ? employeeTakeCareDetailBlock : employeeTakeCareOptions)}
                      autoHighlight
                      isOptionEqualToValue={(option, value) => option.id === value.id}
                      value={selectedEmployeeHarvestChare!}
                      sx={{ width: 'auto' }}
                      onChange={(_e, newVal) => {
                        formikProps.setFieldValue("careForeman", newVal?.id)
                        setSelectedEmployeeHarvestCare(newVal)
                      }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label={'Mandor Rawat'}
                          InputLabelProps={{ shrink: true }}
                          placeholder={'Pilih Mandor Rawat'}
                          inputProps={{
                            ...params.inputProps,
                            autoComplete: 'careForeman',
                          }}
                          required
                          onBlur={formikProps.handleBlur}
                          error={formikProps.touched.careForeman && Boolean(errors.careForeman)}
                          helperText={formikProps.touched.careForeman && errors.careForeman}
                        />
                      )}
                    />
                  </Grid>
                  <Grid item md={6} xs={12}>
                    <Autocomplete
                      id="harvestClerk"
                      options={props.isDetailDiv === true ? employeeDetailDivOptions : (isEdit === true ? employeeEditOptions : (isDetail === true && isEdit) ? employeeDetailBlock : employeeOptions)}
                      autoHighlight
                      isOptionEqualToValue={(option, value) => option.id === value.id}
                      value={selectedEmployeeHarvestClerk!}
                      sx={{ width: 'auto' }}
                      onChange={(_e, newVal) => {
                        formikProps.setFieldValue("harvestClerk", newVal?.id)
                        setSelectedEmployeeHarvestClerk(newVal)
                      }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label={'Kerani Panen'}
                          InputLabelProps={{ shrink: true }}
                          placeholder={'Pilih Kerani Panen'}
                          inputProps={{
                            ...params.inputProps,
                            autoComplete: 'harvestClerk',
                          }}
                          required
                          onBlur={formikProps.handleBlur}
                          error={formikProps.touched.harvestClerk && Boolean(errors.harvestClerk)}
                          helperText={formikProps.touched.harvestClerk && errors.harvestClerk}
                        />
                      )}
                    />
                  </Grid> */}
                  <Grid item sm={12} xs={12}>
                    <KmlUploader
                      selectedFile={file}
                      initialized={Boolean(values.geoJson)}
                      onChange={(event, file, geoJson) => {
                        if (file) {
                          const typeFile = file?.name?.split(".")?.pop()
                          if (typeFile === "kml") {
                            setFile(file)
                            if (geoJson) {
                              formikProps.setValues({
                                ...values,
                                fileGeoJson: file?.name,
                                geoJson: geoJson,
                              })
                            }
                          } else {
                            setErrorTypeFile(true)
                          }
                        }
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

export default CreateOrEditBlockDialog