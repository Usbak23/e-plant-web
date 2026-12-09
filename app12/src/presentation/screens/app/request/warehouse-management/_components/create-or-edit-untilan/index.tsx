import React, { useEffect, useRef, useState } from 'react'
import { ComponentProps } from '@app/model/ComponentProps'
import MainDialog, { MainDialogProps } from '@app/presentation/components/main-dialog'
import SelectBox from '@app/presentation/components/select-box'
import TextField from '@mui/material/TextField'
import Grid from '@mui/material/Grid'
import Paper from '@mui/material/Paper'
import Box from '@mui/material/Box'
import Alert from '@mui/material/Alert'
import { FieldArray, Form, Formik, FormikHelpers } from 'formik'
import * as Yup from 'yup'
import Button from '@mui/material/Button'
import { Theme } from '@mui/material/styles'
import makeStyles from '@mui/styles/makeStyles'
import CircularProgress from '@mui/material/CircularProgress'
import AutocompleteBoxed from '@app/presentation/components/autocomplete-boxed'
import { BPUSFormDataType, WarehouseBPUExtensionFormData, WarehouseBPUFormData, WarehouseManagementType } from '@app/model/WarehouseManagement'
import { useBlockListRequestToOptionProps, useBlockOptions } from '@domain/redux/e-plantation/block/hook'
import IconButton from '@mui/material/IconButton'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import { getDateTimeWithMonths } from '@app/presentation/utils/data'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog'
import { HTTPErrorType } from '@app/model/ResponseType'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

const useStyles = makeStyles((theme: Theme) => ({
  iconInCard: {
    color: '#FFF',
    borderRadius: 10,
    marginLeft: 4,
    backgroundColor: '#24272B',
    '&:hover': {
      background: "#24272B"
    }
  },
  customDisable: {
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
}))


export interface CreateOrEditUntilanDialogProps extends ComponentProps {
  variant: 'add-untilan' | 'update-untilan'
  isEdit?: boolean
  isDetail?: boolean
  initEditValue?: WarehouseManagementType
  openCloseState: Pick<MainDialogProps, 'openCloseState'>['openCloseState']
  callback: () => void
  warehouseId?: string
}

const titleMapping = (variant: CreateOrEditUntilanDialogProps['variant']) => {
  switch (variant) {
    case 'add-untilan': return 'Tambah Untilan'
    case 'update-untilan': return 'Ubah Untilan'
  }

}


const CreateOrEditUntilanDialog: React.FC<CreateOrEditUntilanDialogProps> = ({ initEditValue, db, dispatch, isEdit, isDetail, ...props }) => {
  const statusNetwork = networkStatus()

  const classes = useStyles()
  const openCloseState = props.openCloseState
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [open, setOpenDialog] = openCloseState
  const q = props.router?.query as { divisionId: string, id: string, year: string, month: string }
  const dataDetailDivision = db.ePlantation.division?.divisionDetail?.data
  const dataDetailManagement = db.ePlantation.warehouseManagement.warehouseManagementDetail.data
  const dataNormMaterial = db.ePlantation.baseAndNorm.listNormMaterial?.data
  const kgPerPokok = dataNormMaterial?.material?.find((r) => r?.rawMaterial?.id === initEditValue?.material?.id)?.unitPokok || 0
  const BPUSEdit = initEditValue?.bpus?.map(r => {
    const tempObj: BPUSFormDataType = {}
    tempObj.blockId = r.block?.id
    tempObj.kgPerPokok = kgPerPokok
    tempObj.kgPerUntil = r.kgPerUntil
    tempObj.tonnage = r.tonnage
    return tempObj
  })
  const initialValue: WarehouseBPUExtensionFormData = {
    name: dataDetailManagement?.name! || initEditValue?.name! || '',
    date: dataDetailManagement?.date! || initEditValue?.date! || '',
    managementWarehouseId: initEditValue?.id || dataDetailManagement?.id,
    bpus: BPUSEdit || []
  }

  const validationSchema = Yup.object({
    name: Yup.string().required('Nama Permintaan tidak boleh kosong'),
    date: Yup.string().required('Tanggal Permintaan tidak boleh kosong'),
    bpus: Yup.array().of(
      Yup.object().shape({
        blockId: Yup.string().required('Blok tidak boleh kosong'),
        kgPerPokok: Yup.number().required('Kg/Pokok tidak boleh kosong')?.min(0, 'Kg/Pokok minimal 0'),
        tonnage: Yup.number().required('Tonnase tidak boleh kosong').min(0, 'Tonnase tidak boleh kosong'),
        kgPerUntil: Yup.number().required('Kg/Until tidak boleh kosong').min(0, 'Kg/Until tidak boleh kosong')
      })
    )
  })
  const listBlock = dataDetailManagement?.request?.requestBlocks?.map(r => r?.block)
  //@ts-ignore
  const blockOptions = useBlockListRequestToOptionProps(listBlock || [])
  // const blockOptions = useBlockOptions({ division: q?.divisionId || dataDetailDivision?.id })

  const [success, setSuccess] = React.useState(false)
  const [error, setError] = React.useState(false)
  const handleCloseDialog = () => {
    setOpenDialog(false)
    dispatch.ePlantation.warehouseManagement.clearStateCreateBPU()
  }

  const handleSubmit = async (values: WarehouseBPUFormData, actions: FormikHelpers<WarehouseBPUFormData>) => {
    try {
      await dispatch.ePlantation.warehouseManagement.createBPU(values).unwrap()
      setSuccess(true)
      actions.resetForm()
    } catch (e) {
      setError(true)
    }
  }
  //@ts-ignore
  const title = titleMapping(dataDetailManagement?.bpus?.length > 0 ? 'update-untilan' : 'add-untilan')
  const [err, setErr] = useState({
    error: false,
    text: 0
  })
  const dataList = db.ePlantation.block.blocksList.data
  const errorCreateEdit: HTTPErrorType = db.ePlantation.warehouseManagement?.createBPUStatus?.error

  useEffect(() => {
    if (dataDetailDivision?.organization?.id && q?.year) {
      dispatch.ePlantation.baseAndNorm?.getNormMaterialList({ organizationId: dataDetailDivision.organization.id!, year: parseInt(q.year!) })
    }
  }, [dataDetailDivision?.organization?.id, q?.year])

  // useEffect(() => {
  //   if (props.warehouseId) {
  //     dispatch.ePlantation.warehouseManagement?.getWarehouseManagementDetail({ id: props.warehouseId! })
  //   }
  // }, [props.warehouseId])
  return (
    <React.Fragment>
      <Formik
        initialValues={initialValue}
        onSubmit={handleSubmit}
        validationSchema={validationSchema}
        enableReinitialize
      >
        {({ values, errors, setFieldValue, ...formikProps }) => {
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
              <Form
                id={`${isEdit ? 'edit' : 'create'}-untilan-form`}
                aria-label={'form'}
                noValidate
              >
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <TextField
                      disabled
                      fullWidth={true}
                      id={`name`}
                      name={`name`}
                      label={'Nama Pupuk'}
                      className={classes?.customDisable}
                      InputLabelProps={{ shrink: true }}
                      placeholder={"Contoh : 3"}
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
                      disabled
                      fullWidth={true}
                      id={`date`}
                      name={`date`}
                      label={'Tanggal Permintaan'}
                      className={classes?.customDisable}
                      InputLabelProps={{ shrink: true }}
                      placeholder={"Contoh : 26 April 2022"}
                      value={getDateTimeWithMonths(values.date!)}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.date && Boolean(errors.date)}
                      helperText={formikProps.touched.date && errors.date}
                      required
                    />
                  </Grid>
                </Grid>
                {/* {
                  typeof errors.bpus === 'string' &&
                  (
                    <Grid item xs={12} md={12} sx={{ marginTop: 1, }}>
                      <small style={{ color: "#E95675" }}>{typeof errors?.bpus === "string" ? `*${errors?.bpus}` : "" || ''}</small>
                    </Grid>
                  )
                } */}
                <Grid container spacing={3}>
                  <Grid item xs={12} md={12} sx={{ marginTop: 2 }}>
                    <FieldArray name="bpus">
                      {({ insert, remove, push }) => {
                        return (
                          <>
                            {
                              <Button
                                style={{ alignSelf: 'flex-start', marginBottom: '20px' }}
                                onClick={() => {
                                  //@ts-ignore
                                  if (values?.bpus?.length < blockOptions?.length) {
                                    push({
                                      blockId: '',
                                      kgPerPokok: kgPerPokok,
                                      tonnage: 0,
                                      kgPerUntil: 0,
                                    })
                                  } else {
                                    setErr({ ...err, error: true, text: 1 })
                                  }
                                }}
                              >
                                Tambah Blok
                              </Button>
                            }
                            {(err?.error) &&
                              <Alert severity="error" className='mb-2'
                                onClose={() => { setErr({ ...err, error: false }) }}
                              >
                                {err?.text === 1 ? "Tidak boleh lebih dari jumlah blok permintaan" : err?.text === 2 ? "Blok tidak boleh sama" : ""}
                              </Alert>
                            }
                            {
                              values.bpus?.map((e, index) => {
                                return (
                                  <Grid item xs={12} md={12} key={index} sx={{ marginTop: 0 }}>
                                    <Paper elevation={0} sx={{ backgroundColor: 'white', margin: 0, borderRadius: 2 }}>
                                      <Box>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', background: "#F0F0F0", borderRadius: 3, marginBottom: 2, position: 'relative' }}>
                                          <Grid container sx={{ margin: 2 }} spacing={2} style={{ paddingRight: '16px', paddingBottom: '16px', paddingTop: '10px' }}>
                                            {/* <Grid item xs={12} md={6} />
                                            <Grid item xs={12} md={4} /> */}
                                            {/* <Grid item xs={12} md={2}> */}
                                            {/* {!initEditValue && */}
                                            {/* <Grid item xs={12} md={12} className={'flex justify-end'} style={{ paddingTop: 0 }}>
                                                <IconButton onClick={() => {
                                                  remove(index)
                                                }}
                                                  className={classes.iconInCard}
                                                >
                                                  <DeleteOutlineOutlinedIcon />
                                                </IconButton>
                                              </Grid> */}
                                            {/* } */}
                                            {/* </Grid> */}

                                            <Grid item xs={12} md={6}>
                                              <SelectBox
                                                fullWidth={true}
                                                id={`bpus.${index}.blockId`}
                                                name={`bpus.${index}.blockId`}
                                                label={'Blok'}
                                                options={blockOptions}
                                                // @ts-ignore
                                                value={values?.bpus[index] && values?.bpus[index].blockId}
                                                placeholder={'Pilih Blok'}
                                                onChange={(e: any) => {
                                                  const val = e.target.value as string
                                                  if (values?.bpus?.find((r) => r?.blockId === val)) {
                                                    setErr({ ...err, error: true, text: 2 })
                                                  } else {
                                                    setFieldValue(`bpus.${index}.blockId`, val)
                                                    // setFieldValue(`bpus.${index}.blockArea`, blockAreaIndex)
                                                    setErr({ ...err, error: false })
                                                  }
                                                }}
                                                onBlur={formikProps.handleChange}
                                                required
                                                error={(errors?.bpus && formikProps.touched?.bpus && formikProps.touched.bpus)
                                                  // @ts-ignore
                                                  && (formikProps.touched?.bpus[index]?.blockId && Boolean((errors.bpus[index])?.blockId))}
                                                helperText={(errors.bpus && formikProps.touched.bpus) &&
                                                  // @ts-ignore
                                                  (formikProps.touched.bpus[index])?.blockId && (errors.bpus[index])?.blockId}
                                              />
                                            </Grid>
                                            <Grid item xs={12} md={6}>
                                              <TextField
                                                fullWidth={true}
                                                id={`bpus.${index}.kgPerPokok`}
                                                name={`bpus.${index}.kgPerPokok`}
                                                label={'Kg/Pokok'}
                                                InputLabelProps={{ shrink: true }}
                                                disabled
                                                className={classes.customDisable}
                                                // @ts-ignore
                                                value={values?.bpus[index] && values?.bpus[index].kgPerPokok}
                                                placeholder={'Contoh 2'}
                                                onChange={formikProps.handleChange}
                                                onBlur={formikProps.handleChange}
                                                required
                                                error={(errors?.bpus && formikProps.touched?.bpus && formikProps.touched.bpus)
                                                  // @ts-ignore
                                                  && (formikProps.touched?.bpus[index]?.kgPerPokok && Boolean((errors.bpus[index])?.kgPerPokok))}
                                                helperText={(errors.bpus && formikProps.touched.bpus) &&
                                                  // @ts-ignore
                                                  (formikProps.touched.bpus[index])?.kgPerPokok && (errors.bpus[index])?.kgPerPokok}
                                              />
                                            </Grid>
                                            <Grid item xs={12} md={6}>
                                              <TextField
                                                fullWidth={true}
                                                id={`bpus.${index}.tonnage`}
                                                name={`bpus.${index}.tonnage`}
                                                label={'Tonase'}
                                                // @ts-ignore
                                                value={values?.bpus[index] && values?.bpus[index].tonnage}
                                                InputLabelProps={{ shrink: true }}
                                                placeholder={'Contoh 1'}
                                                onChange={formikProps.handleChange}
                                                onBlur={formikProps.handleChange}
                                                required
                                                error={(errors?.bpus && formikProps.touched?.bpus && formikProps.touched.bpus)
                                                  // @ts-ignore
                                                  && (formikProps.touched?.bpus[index]?.tonnage && Boolean((errors.bpus[index])?.tonnage))}
                                                helperText={(errors.bpus && formikProps.touched.bpus) &&
                                                  // @ts-ignore
                                                  (formikProps.touched.bpus[index])?.tonnage && (errors.bpus[index])?.tonnage}
                                              />
                                            </Grid>
                                            <Grid item xs={12} md={6}>
                                              <TextField
                                                fullWidth={true}
                                                id={`bpus.${index}.kgPerUntil`}
                                                name={`bpus.${index}.kgPerUntil`}
                                                InputLabelProps={{ shrink: true }}
                                                label={'Kg/Until'}
                                                // @ts-ignore
                                                value={values?.bpus[index] && values?.bpus[index].kgPerUntil}
                                                placeholder={'Contoh 1'}
                                                onChange={formikProps.handleChange}
                                                onBlur={formikProps.handleChange}
                                                required
                                                error={(errors?.bpus && formikProps.touched?.bpus && formikProps.touched.bpus)
                                                  // @ts-ignore
                                                  && (formikProps.touched?.bpus[index]?.kgPerUntil && Boolean((errors.bpus[index])?.kgPerUntil))}
                                                helperText={(errors.bpus && formikProps.touched.bpus) &&
                                                  // @ts-ignore
                                                  (formikProps.touched.bpus[index])?.kgPerUntil && (errors.bpus[index])?.kgPerUntil}
                                              />
                                            </Grid>
                                          </Grid>
                                          <IconButton style={{ position: 'absolute', right: '10px', top: '10px' }} onClick={() => {
                                            remove(index)
                                          }}
                                            className={classes.iconInCard}
                                          >
                                            <DeleteOutlineOutlinedIcon />
                                          </IconButton>
                                        </Box>
                                      </Box>
                                    </Paper>
                                  </Grid>
                                )
                              })
                            }
                          </>
                        )
                      }}
                    </FieldArray>
                  </Grid>
                </Grid>
                <button type={'submit'} ref={buttonRef} className={'hidden'}>Submit</button>
              </Form>
            </MainDialog>
          )
        }}
      </Formik>
      {statusNetwork === 'Offline' ?
        <ConfirmationDialog
          open={error}
          title={'Periksa internet atau server anda'}
          variant={errorCreateEdit?.severity || 'error'}
          onClickOuterDialog={() => setError(true)}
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
          title={errorCreateEdit?.message || 'Error'}
          variant={errorCreateEdit?.severity || 'error'}
          onClickOuterDialog={() => setError(true)}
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
export default CreateOrEditUntilanDialog