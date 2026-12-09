import { ComponentProps } from '@app/model/ComponentProps'
import MainDialog, { MainDialogProps } from '@components/main-dialog'
import Grid from '@mui/material/Grid'
import { FieldArray, Form, Formik, FormikHelpers } from 'formik'
import React, { useRef, useState } from 'react'
import * as Yup from 'yup'
import { HTTPErrorType } from '@app/model/ResponseType'
import { AkpFormData, AkpType } from '@app/model/Akp'
import SelectBox from '@components/select-box'
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import { useBlockOptions } from '@domain/redux/e-plantation/block/hook'
import { useDivisionOptions } from '@domain/redux/e-plantation/division/hook'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import TextField from '@mui/material/TextField'
import IconButton from '@mui/material/IconButton'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog'
import { Typography } from '@mui/material'
import sum from 'lodash/sum'
import { Theme } from '@mui/material/styles'
import { makeStyles } from '@mui/styles'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import CircularProgress from '@mui/material/CircularProgress'
import { getDateTimeArrayIndo } from '@app/presentation/utils/data'
import { useSelector } from 'react-redux'
import { RootState } from '@domain/redux/store'
import InputAdornment from '@mui/material/InputAdornment'
import Fade from '@mui/material/Fade';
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
    "& .MuiOutlinedInput-notchedOutline": {
      border: 'none'
    },
    "& .MuiInputBase-root-MuiOutlinedInput-root": {
      background: "#E5E5E5",
    },
    backgroundColor: '#E5E5E5'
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

export interface CreateOrEditAkpDialogProps extends ComponentProps {
  isEdit?: Boolean
  initEditValue?: AkpType
  openCloseState: Pick<MainDialogProps, 'openCloseState'>['openCloseState']
  callback?: () => void
  isDetail?: boolean
}

const CreateOrEditAkpDialog: React.FC<CreateOrEditAkpDialogProps> = ({
  db,
  dispatch,
  initEditValue,
  isEdit,
  isDetail,
  ...props
}) => {
  const q = props.router.query as { divisionId: string, dateAKP: string }
  const { data, loading } = db.ePlantation.division.divisionDetail
  const org = data?.organization?.id || ''
  const divs = data?.id || q?.divisionId
  function nomorBarisIsGreaterThan(totalBaris: number | undefined, value: number | undefined) {
    if (totalBaris === undefined || value === undefined) {
      return 'Total Baris tidak boleh kosong'
    } else if (value <= totalBaris) {
      return true
    }
  }
  const initialValue: AkpFormData = {
    organization: org || initEditValue?.block?.division?.organization?.id || '',
    division: divs || initEditValue?.block?.division?.id || '',
    blockId: initEditValue?.block?.id || '',
    totalTreeBlock: initEditValue?.block?.totalTree,
    blockArea: initEditValue?.block?.blockArea,
    numberOfLine: initEditValue?.block?.numberOfLine,
    harvestDate: q?.dateAKP,
    akpLines: initEditValue?.akpLines || [],
  }
  const ValidationSchema = Yup.object({
    organization: Yup.string().required('Organisasi tidak boleh kosong'),
    division: Yup.string().required('Divisi tidak boleh kosong'),
    blockId: Yup.string().required('Blok tidak boleh kosong'),
    totalTreeBlock: Yup
      .string()
      .required("Total Pokok tidak boleh kosong")
      .typeError("Total Pokok tidak boleh kosong"),
    blockArea: Yup.string().required('Luas Blok tidak boleh kosong'),
    harvestDate: Yup.date().nullable().required('Tanggal Panen tidak boleh kosong'),
    numberOfLine: Yup.string().required('Total Baris tidak boleh kosong'),
    akpLines: Yup.array().min(1, "Tambahkan baris dengan nilai sesuai dengan Minimal pokok di input").of(
      Yup.object().shape({
        numbersOfLines: Yup.number().min(1, 'No.Baris minimal 1')
          .required('No.Baris tidak boleh kosong')
          // @ts-ignore
          ?.test("maximal", "No.Baris tidak boleh lebih dari Total Baris", (value, ctx) => nomorBarisIsGreaterThan(ctx?.from[1]?.value?.numberOfLine, value))
          ?.typeError('No.Baris tidak boleh kosong'),
        totalTree: Yup.number().min(1, 'Total Pokok minimal 1').required('Total Pokok tidak boleh kosong'),
        totalBunches: Yup.number().min(1, 'Total Tandan minimal 1').required('Total Tandan tidak boleh kosong')
      })
    ).required('Tambahkan baris dengan nilai sesuai dengan Minimal pokok di input')
  })

  const classes = useStyles()
  const statusNetwork = networkStatus()
  const openCloseState = props.openCloseState
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [open, setOpenDialog] = openCloseState
  const title = isEdit ? 'Ubah Angka Kerapatan Panen' : 'Tambah Angka Kerapatan Panen'
  const submitButtonLabel = isEdit ? 'Ubah AKP' : 'Tambah AKP'
  const [selectedOrganization, selectOrganization] = useState<string | undefined>(initEditValue?.block?.division?.organization?.id || '')
  const [selectedDivision, selectDivision] = useState<string | undefined>(initEditValue?.block?.division?.id || '')
  const [selectedBlockId, selectBlockId] = useState<string | undefined>(initEditValue?.block?.id || '')
  const [totalTreeBlock, setTotalTreeBlock] = useState<number | undefined | string>(initialValue?.totalTreeBlock || '')
  const [blockArea, setBlockArea] = useState<number | undefined | string>(initialValue?.blockArea || '')
  const loadingGetDetailAKP = useSelector((state: RootState) => state.ePlantation.akp.akponDetail.loading)
  const loadingGetListOrganization = useSelector((state: RootState) => state.ePlantation.organization.organizationsList.loading)
  const loadingGetListDivision = useSelector((state: RootState) => state.ePlantation.block.blocksList.loading)
  const organizationOptions = useOrganizationOptions({})
  const [error, setError] = React.useState(false)
  const createError: HTTPErrorType = db.ePlantation.akp.createStatus.error
  const editError: HTTPErrorType = db.ePlantation.akp.updateStatus.error
  const divisionOptions = useDivisionOptions({ organization: selectedOrganization })
  const blockOptions = useBlockOptions({ division: divs })
  const [success, setSuccess] = React.useState(false)

  const handleCloseDialog = () => {
    setOpenDialog(false)
    dispatch.ePlantation.akp.clearStateCreateAkp()
    dispatch.ePlantation.akp.clearStateDeleteAkp()
  }

  const handleCreateAkp = async (values: AkpFormData, actions: FormikHelpers<AkpFormData>) => {
    try {
      await dispatch.ePlantation.akp.createAkp(values).unwrap()
      setSuccess(true)
      actions.resetForm()
    } catch (e) {
      setError(true)
    }
  }

  const handleEditAkp = async (values: AkpFormData, actions: FormikHelpers<AkpFormData>) => {
    try {
      const dataEdit: any = {
        blockId: values.blockId,
        akpLines: values.akpLines,
        harvestDate: values.harvestDate
      }
      await dispatch.ePlantation.akp.updateAkp({ ...dataEdit, id: initEditValue?.id! }).unwrap()
      setSuccess(true)
      setTimeout(() => {
        if (props.callback) {
          props.callback()
          actions.resetForm()
          handleCloseDialog()
        }
      }, 5000)
    } catch (e) {
      setError(true)
    }
  }

  const handleSubmit = isEdit ? handleEditAkp : handleCreateAkp
  async function getBlockId(setFieldValue: any, blockId: string, values: AkpFormData) {
    const result = await dispatch.ePlantation.block.getBlockDetail({ id: blockId })
    const value = result?.payload?.data?.response
    setFieldValue("totalTreeBlock", value?.totalTree)
    setFieldValue("blockArea", value?.blockArea)
    setFieldValue("numberOfLine", value?.numberOfLine)
  }
  const minimalTree = (valueTree: number | undefined): any => {
    if (valueTree === undefined) return 0
    else if (valueTree <= 10) return 1
    return Math.ceil((valueTree) * 0.1)
  }
  React.useEffect(() => {
    if (initEditValue) {
      selectOrganization(initEditValue?.block?.division?.organization?.id)
      selectDivision(initEditValue?.block?.division?.id)
      selectBlockId(initEditValue?.block?.id)
    }
  }, [initEditValue])

  return (
    <>
      <Formik
        initialValues={initialValue}
        onSubmit={handleSubmit}
        validationSchema={ValidationSchema}
        enableReinitialize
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
                id={`${isEdit ? 'edit' : 'create'}-akp-form`}
                aria-label={'form'}
                noValidate
              >
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      required
                      placeholder={'Pilih Organisasi'}
                      id={'organization'}
                      name={'organization'}
                      onChange={formikProps.handleChange}
                      disabled={Boolean(isEdit) || Boolean(org) || loadingGetDetailAKP || loadingGetListOrganization}
                      value={org}
                      label={'Organisasi'}
                      options={organizationOptions}
                      helperText={
                        formikProps.touched.organization && errors.organization
                      }
                      className={(isEdit || org) ? `${classes.customDisable} ` : ''}
                      onBlur={formikProps.handleChange}
                      error={
                        formikProps.touched.organization &&
                        Boolean(errors.organization)
                      }
                      endAdornment={
                        <InputAdornment
                          position="end"
                          style={{ backgroundColor: '#E5E5E5' }}
                          sx={{
                            animationDuration: '550ms',
                          }}
                        >
                          {
                            (loadingGetDetailAKP || loadingGetListOrganization) ?
                              <CircularProgress color='inherit' size={20} />
                              :
                              null
                          }
                        </InputAdornment>
                      }
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'division'}
                      name={'division'}
                      label={'Divisi'}
                      placeholder={'Pilih Divisi'}
                      options={divisionOptions}
                      disabled={selectedOrganization === '' || Boolean(isEdit) || Boolean(isDetail) || loadingGetListDivision || loadingGetDetailAKP}
                      className={(selectedOrganization === '' || Boolean(isEdit) || Boolean(isDetail)) ? `${classes.customDisable}` : ''}
                      value={divs!}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.division && Boolean(errors.division)}
                      helperText={formikProps.touched.division && errors.division}
                      required
                      endAdornment={
                        <InputAdornment
                          position="end"
                          style={{ backgroundColor: '#E5E5E5' }}
                          sx={{
                            animationDuration: '550ms',
                          }}
                        >
                          {
                            (loadingGetDetailAKP || loadingGetListDivision) ?
                              <CircularProgress color='inherit' size={20} />
                              :
                              null
                          }
                        </InputAdornment>
                      }
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'blockId'}
                      name={'blockId'}
                      label={'Blok'}
                      placeholder={'Pilih Blok'}
                      disabled={Boolean(isEdit) || Boolean(isDetail)}
                      value={values.blockId}
                      onChange={(event, elm) => {
                        const value = event.target.value as string
                        if (value !== selectedBlockId) {
                          formikProps.setValues({
                            ...values,
                            blockId: value,
                            // @ts-ignore
                            totalTreeBlock: '',
                            blockArea: '',
                            numberOfLine: '',
                          })
                        }
                        selectBlockId(event.target.value as string)
                        getBlockId(setFieldValue, event.target.value as string, values)
                        setTotalTreeBlock('')
                        setBlockArea('')
                      }}
                      options={blockOptions}
                      className={(Boolean(isEdit) || Boolean(isDetail)) ? `${classes.customDisable}` : ''}
                      helperText={formikProps.touched.blockId && errors.blockId}
                      onBlur={formikProps.handleChange}
                      error={formikProps.touched.blockId && Boolean(errors.blockId)}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth={true}
                      id={`harvestDate`}
                      name={`harvestDate`}
                      placeholder={'Pilih Tanggal Panen'}
                      label={'Tanggal Panen'}
                      InputLabelProps={{ shrink: true }}
                      type={"text"}
                      className={classes?.customDisable}
                      value={values?.harvestDate ? `${getDateTimeArrayIndo(values?.harvestDate)[0]} ${getDateTimeArrayIndo(values?.harvestDate)[1]}` : ''}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.harvestDate && Boolean(errors.harvestDate)}
                      helperText={formikProps.touched.harvestDate && errors.harvestDate}
                      required
                      disabled
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      id={'totalTreeBlock'}
                      name={'totalTreeBlock'}
                      label={'Total Pokok'}
                      InputLabelProps={{ shrink: true }}
                      placeholder='Contoh: 2'
                      value={values.totalTreeBlock}
                      className={classes.customDisable}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.totalTreeBlock && Boolean(errors.totalTreeBlock)}
                      helperText={formikProps.touched.totalTreeBlock && errors.totalTreeBlock}
                      type={'number'}
                      disabled
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      id={'blockArea'}
                      name={'blockArea'}
                      label={'Luas Blok'}
                      InputLabelProps={{ shrink: true }}
                      placeholder='Contoh: 2'
                      value={values.blockArea}
                      className={classes.customDisable}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.blockArea && Boolean(errors.blockArea)}
                      helperText={formikProps.touched.blockArea && errors.blockArea}
                      type={'number'}
                      disabled
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={12}>
                    <TextField
                      id={'numberOfLine'}
                      name={'numberOfLine'}
                      label={'Total Baris'}
                      InputLabelProps={{ shrink: true }}
                      placeholder='Contoh: 2'
                      value={values.numberOfLine}
                      className={classes.customDisable}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.numberOfLine && Boolean(errors.numberOfLine)}
                      helperText={formikProps.touched.numberOfLine && errors.numberOfLine}
                      type={'number'}
                      disabled
                      required
                    />
                  </Grid>
                </Grid>
                <Grid container spacing={0}>
                  <FieldArray name="akpLines">
                    {({ insert, remove, push }) => (
                      <>
                        <Grid item xs={12} md={12} style={{ marginTop: "24px" }}>
                          <Paper elevation={0} sx={{ backgroundColor: '#F0F0F0', borderRadius: 2, paddingTop: "15px", paddingBottom: "15px", paddingLeft: "20px" }} className={'align-middle justify-between'} >
                            <Grid container>
                              <Grid item md={4} xs={12}>
                                <Typography variant={'subtitle2'}>Minimal Pokok di input</Typography>
                                <Typography className={'font-semibold'}>{(minimalTree(values.totalTreeBlock) || 0)}</Typography>
                              </Grid>
                              <Grid item md={4} xs={12}>
                                <Typography variant={'subtitle2'}>Total Pokok di input</Typography>
                                <Typography className={'font-semibold'}>{(values.akpLines ? sum(values.akpLines.map((r) => r.totalTree)) : 0) || 0}</Typography>
                              </Grid>
                              <Grid item md={4} xs={12}>
                                <Button
                                  variant="contained"
                                  color="primary"
                                  onClick={() =>
                                    push({
                                      numbersOfLines: '',
                                      totalTree: '',
                                      totalBunches: ''
                                    })
                                  }
                                >
                                  Tambah Baris
                                </Button>
                              </Grid>
                            </Grid>
                          </Paper>
                        </Grid>
                        {
                          typeof errors.akpLines === 'string' &&
                          (
                            <Grid item xs={12} md={12} sx={{ marginTop: 0.675 }}>
                              <small style={{ color: "#E95675" }}>{typeof errors?.akpLines === "string" ? `${errors?.akpLines}` : "" || ''}</small>
                            </Grid>
                          )
                        }
                        {
                          values.akpLines.map((ele, index) => {
                            return (
                              <Grid item xs={12} md={12} key={index} style={{ marginTop: '16px' }}>
                                <Paper elevation={0} sx={{ backgroundColor: 'white', margin: 0, borderRadius: 2 }}>
                                  <Box>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', background: "#D8D8D8", borderRadius: 3, position: "relative" }}>
                                      <Grid container sx={{ margin: 1 }} spacing={2} style={{ paddingBottom: '16px' }} >
                                        <Grid item xs={12} md={3.5}>
                                          <TextField
                                            fullWidth={true}
                                            value={values.akpLines[index] && values.akpLines[index].numbersOfLines}
                                            name={`akpLines.${index}.numbersOfLines`}
                                            type="number"
                                            label={"No.Baris"}
                                            // className={(isEdit || values.akpLines[index]?.isAdd === false) ? `${classes.customDisableChild}` : ''}
                                            InputLabelProps={{ shrink: true }}
                                            placeholder="Contoh: 2"
                                            onChange={formikProps.handleChange}
                                            onBlur={formikProps.handleBlur}
                                            // @ts-ignore
                                            error={
                                              (errors.akpLines && formikProps.touched.akpLines)
                                              &&
                                              (formikProps.touched.akpLines[index]?.numbersOfLines &&
                                                // @ts-ignore
                                                Boolean((errors.akpLines[index])?.numbersOfLines))
                                            }
                                            helperText={
                                              (errors.akpLines && formikProps.touched.akpLines)
                                              && (formikProps.touched.akpLines[index])?.numbersOfLines
                                              // @ts-ignore
                                              && (errors.akpLines[index])?.numbersOfLines
                                            }
                                            required
                                            // @ts-ignore
                                            onWheel={event => event.target.blur()}
                                          />
                                        </Grid>
                                        <Grid item xs={12} md={3.5}>
                                          <TextField
                                            value={values.akpLines[index] && values.akpLines[index].totalTree}
                                            name={`akpLines.${index}.totalTree`}
                                            type="number"
                                            fullWidth={true}
                                            label={"Total Pokok"}
                                            InputLabelProps={{ shrink: true }}
                                            placeholder="Contoh: 1"
                                            onChange={formikProps.handleChange}
                                            onBlur={formikProps.handleBlur}
                                            // @ts-ignore
                                            error={
                                              (errors.akpLines && formikProps.touched.akpLines)
                                              &&
                                              (formikProps.touched.akpLines[index]?.totalTree &&
                                                // @ts-ignore
                                                Boolean((errors.akpLines[index])?.totalTree))
                                            }
                                            helperText={
                                              (errors.akpLines && formikProps.touched.akpLines)
                                              && (formikProps.touched.akpLines[index])?.totalTree
                                              // @ts-ignore
                                              && (errors.akpLines[index])?.totalTree
                                            }
                                            required
                                            // @ts-ignore
                                            onWheel={event => event.target.blur()}
                                          />
                                        </Grid>
                                        <Grid item xs={12} md={3.5}>
                                          <TextField
                                            fullWidth={true}
                                            value={values.akpLines[index] && values.akpLines[index].totalBunches}
                                            name={`akpLines.${index}.totalBunches`}
                                            type="number"
                                            label={"Total Tandan"}
                                            InputLabelProps={{ shrink: true }}
                                            placeholder="Contoh: 1"
                                            onChange={formikProps.handleChange}
                                            onBlur={formikProps.handleBlur}
                                            // @ts-ignore
                                            error={
                                              (errors.akpLines && formikProps.touched.akpLines)
                                              &&
                                              (formikProps.touched.akpLines[index]?.totalBunches &&
                                                // @ts-ignore
                                                Boolean((errors.akpLines[index])?.totalBunches))
                                            }
                                            helperText={
                                              (errors.akpLines && formikProps.touched.akpLines)
                                              && (formikProps.touched.akpLines[index])?.totalBunches
                                              // @ts-ignore
                                              && (errors.akpLines[index])?.totalBunches
                                            }
                                            required
                                            // @ts-ignore
                                            onWheel={event => event.target.blur()}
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
                            )
                          })
                        }
                      </>
                    )}
                  </FieldArray>
                </Grid>
                <button type={'submit'} ref={buttonRef} className={'hidden'}>Submit</button>
              </Form>
            </MainDialog>
          )
        }}
      </Formik>
      {
        statusNetwork === 'Offline' ?
          <ConfirmationDialog
            open={error}
            title={'Periksa internet atau server anda'}
            variant={'error'}
            onClickOuterDialog={() => setError(false)}
          />
          :
          (
            (createError?.code === '409' && createError?.message === 'Total pokok kurang')
              ||
              (editError?.code === '409' && editError?.message === 'Total pokok kurang') ?
              <ConfirmationDialog
                open={error}
                title={`Anda tidak dapat ${createError ? 'menambahkan' : 'mengubah'} AKP!`}
                message={'Total pokok di input kurang dari minimal pokok.'}
                variant={createError?.severity || editError?.severity}
                onClickOuterDialog={() => setError(false)}
              /> :
              (
                (createError?.code === '409' && createError?.message === 'Akp sudah terpakai')
                  ||
                  (editError?.code === '409' && editError?.message === 'Akp sudah terpakai')
                  ?
                  <ConfirmationDialog
                    open={error}
                    title={`Anda tidak dapat ${createError ? 'menambahkan' : 'mengubah'} AKP!`}
                    message={'AKP sudah terpakai.'}
                    variant={createError?.severity || editError?.severity}
                    onClickOuterDialog={() => setError(false)}
                  />
                  :
                  (
                    (createError?.code === '409' && createError?.message === 'Jumlah total tandan melebihi kapasitas blok')
                      ||
                      (editError?.code === '409' && editError?.message === 'Jumlah total tandan melebihi kapasitas blok')
                      ?
                      <ConfirmationDialog
                        open={error}
                        title={`Anda tidak dapat ${createError ? 'menambahkan' : 'mengubah'} AKP!`}
                        message={createError?.message || editError?.message || 'Error'}
                        variant={createError?.severity || editError?.severity}
                        onClickOuterDialog={() => setError(false)}
                      />
                      :
                      <ConfirmationDialog
                        open={error}
                        title={createError?.message || editError?.message || 'Error'}
                        variant={createError?.severity || editError?.severity}
                        onClickOuterDialog={() => setError(false)}
                      />
                  )
              )
          )
      }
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

export default CreateOrEditAkpDialog

