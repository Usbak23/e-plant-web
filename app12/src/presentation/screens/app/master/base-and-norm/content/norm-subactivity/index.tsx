import React, {useState, useEffect, useRef, useContext} from 'react'
import {ComponentProps} from "@app/model/ComponentProps"
import {Box, Button, Container, Grid, IconButton, InputAdornment, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField} from '@mui/material'
import {useFormik} from 'formik';
import {NormContextParams, NormSubActivityDetailType, NormSubActivityFormData, NormSubActivityType} from "@app/model/BaseAndNorm"
import parseInt from 'lodash/parseInt'
import toNumber from 'lodash/toNumber'
import * as Yup from 'yup'
import NumberFormat from "react-number-format"
import {HTTPErrorType} from '@app/model/ResponseType';
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog';
import {Theme} from "@mui/material/styles";
import makeStyles from "@mui/styles/makeStyles";
import CreateOutlinedIcon from '@mui/icons-material/CreateOutlined'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import CircularProgress from '@mui/material/CircularProgress'
import {rupiah} from '@app/presentation/utils/data';
import SelectBox from '@app/presentation/components/select-box';
import {useTypeSubActivityRKT} from '@domain/redux/e-plantation/rkt/hook';
import SearchIcon from '@mui/icons-material/Search';
import EmptyStateModule from '@app/presentation/components/empty-state';
import MainDialog, {MainDialogProps} from '@app/presentation/components/main-dialog';
import {useSubActivityOptionsByCategory} from '@domain/redux/e-plantation/sub-activity/hook';
import {TableState} from '@domain/utils/hooks/material-table';
import BaseAndNormTableContext, {BaseAndNormTableContextType} from '../../context';
import Access from '@domain/utils/accesses';
import {useAccessValue} from '@domain/utils/hooks/access';
import {useRotationOptions} from '@domain/redux/e-plantation/base-and-norm/hook';
import {NetworkStatus as networkStatus} from '@app/presentation/utils/helper'
import {isNaN} from 'lodash';
import CreateOrEditNormSubActivity from './create-edit-dialog';

export const useStyles = makeStyles((theme: Theme) => ({
  td: {borderWidth: 0.5, borderColor: '#E5E5E5', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center"},
  th: {borderWidth: 0.5, borderColor: 'white', borderStyle: 'solid', minWidth: 100, flexWrap: "nowrap", textAlign: "center"},
  borderRightCustom: {
    "& .MuiOutlinedInput-input": {
      borderRight: "1px solid rgb(194, 193, 193)"
    }
  },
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
  },
}))

const validationSchecaHarvestSchema = Yup.object().shape({
  typeSubActivity: Yup.string().required('Jenis Sub Aktivitas tidak boleh kosong'),
  subActivityId: Yup.string().required('Sub Aktivitas tidak boleh kosong'),
  qty: Yup.number().transform((value) => (isNaN(value) ? undefined : value)).nullable()
    .typeError("HK/Ha tidak boleh kosong")
    .required("HK/Ha tidak boleh kosong")
    .moreThan(0, "HK/Ha tidak boleh kosong"),
  maintenanceCost: Yup.number()
    .typeError("Biaya Panen/Kg tidak boleh kosong")
    .required("Biaya Panen/Kg tidak boleh kosong")
    .moreThan(0, "Biaya Panen/Kg tidak boleh kosong"),
  rotation: Yup.number().transform((value) => (isNaN(value) ? undefined : value)).nullable()
    .typeError("Rotasi tidak boleh kosong")
    .required("Rotasi tidak boleh kosong")
    .moreThan(0, "Rotasi tidak boleh kosong")
    .max(12, "Rotasi maksimal 12"),
  harvestCostEachHa: Yup.number().required("Biaya Panen/Ha tidak boleh kosong").moreThan(0, "Biaya Panen/Ha tidak boleh kosong"),
})

const NormSubActivitySchema = Yup.object().shape({
  typeSubActivity: Yup.string().required('Jenis Sub Aktivitas tidak boleh kosong'),
  subActivityId: Yup.string().required('Sub Aktivitas tidak boleh kosong'),
  qty: Yup.number().transform((value) => (isNaN(value) ? undefined : value)).nullable()
    .typeError("HK/Ha tidak boleh kosong")
    .required("HK/Ha tidak boleh kosong")
    .moreThan(0, "HK/Ha tidak boleh kosong"),
  maintenanceCostRawat: Yup.number()
    .typeError("Biaya Rawat/Ha tidak boleh kosong")
    .required("Biaya Rawat/Ha tidak boleh kosong")
    .moreThan(0, "Biaya Rawat/Ha tidak boleh kosong"),
  rotation: Yup.number().transform((value) => (isNaN(value) ? undefined : value)).nullable()
    .typeError("Rotasi tidak boleh kosong")
    .required("Rotasi tidak boleh kosong")
    .moreThan(0, "Rotasi tidak boleh kosong")
    .max(12, "Rotasi maksimal 12"),
  harvestCostEachHa: Yup.number().notRequired()
  // .when("typeSubActivity", (value) => {
  //   if (value == "Panen") {
  //     return Yup.number().required("Biaya Panen/Kg tidak boleh kosong").moreThan(0, "Biaya Panen/Kg tidak boleh kosong")
  //   }
  //   if (value == "Rawat") {
  //     return Yup.number().required("Biaya Rawat/Ha tidak boleh kosong").moreThan(0, "Biaya Rawat/Ha tidak boleh kosong")
  //   }

  // })
});

export interface CreateOrEditNormSubActivityType extends ComponentProps {
  isEdit?: boolean
  isDetail?: boolean
  initEditValue?: NormSubActivityDetailType
  selectRowNull?: () => void
  openCloseState: Pick<MainDialogProps, 'openCloseState'>['openCloseState']
  callback?: () => void
}

const NormSubActivityForm: React.FC<CreateOrEditNormSubActivityType> = props => {
  const openCloseState = props?.openCloseState
  const c = useStyles()
  const statusNetwork = networkStatus()
  const context = useContext<BaseAndNormTableContextType>(BaseAndNormTableContext)
  const contextTypeSubActivity = context?.state?.params?.typeSubActivity
  const buttonRef = useRef<HTMLButtonElement>(null)
  const q = props?.router?.query as {organizationId: string, year: string}
  const [enabled, setEnable] = useState(false)
  const [open, setOpenDialog] = props?.openCloseState
  const [status, setStatus] = useState({
    error: false,
    success: false
  })
  const createError = props.db.ePlantation.baseAndNorm.createNormSubActivity.error as HTTPErrorType
  const updateError = props.db.ePlantation.baseAndNorm.updateNormSubActivity.error as HTTPErrorType
  const initialValues: NormSubActivityFormData = {
    typeSubActivity: "",
    subActivityId: "",
    qty: 0,
    maintenanceCost: 0,
    harvestCostEachHa: 0,
    rotation: 0,
  }
  const validationSchema = (contextTypeSubActivity === 'Rawat' || contextTypeSubActivity === '') ? NormSubActivitySchema : validationSchecaHarvestSchema
  const formik = useFormik({
    initialValues: initialValues,
    onSubmit: async (values) => {
      try {
        const queryParams = {
          year: parseInt(q?.year) || 0,
          organizationId: q?.organizationId || '',
        }
        const val = {
          subActivityId: values?.subActivityId,
          qty: toNumber(values?.qty),
          maintenanceCost: toNumber(values?.maintenanceCost),
          rotation: toNumber(values?.rotation),
          harvestCostEachHa: 1,
        }
        const payload = values?.typeSubActivity === "Panen" ? ({...val, harvestCostEachHa: toNumber(values?.harvestCostEachHa)}) : val
        const finalValues = Object.assign(payload, queryParams)
        props?.isEdit ? await props?.dispatch?.ePlantation?.baseAndNorm?.updateNormSubActivity({id: props?.initEditValue?.id!, ...finalValues}).unwrap()
          .then(() => {
            setStatus({...status, success: true})
            formik?.resetForm()
            if (props?.callback)
              props?.callback()
          })
          .catch((e) => {
            setStatus({...status, error: true})
          })
          : await props?.dispatch?.ePlantation?.baseAndNorm?.createNormSubActivity(finalValues).unwrap()
            .then(() => {
              setStatus({...status, success: true})
              if (props?.callback)
                props?.callback()
            })
            .catch((e) => {
              setStatus({...status, error: true})
            })
      } catch (e) {
        setStatus({...status, error: true})
      }
    },
    validationSchema: validationSchema
  });
  const handleCloseDialog = () => {
    setEnable(false)
    setOpenDialog(false)
    formik?.resetForm()
    props?.dispatch.ePlantation.baseAndNorm.clearStateCreateNormSubActivity()
    props?.dispatch.ePlantation.baseAndNorm.clearStateUpdateNormSubActivity()
    if (props?.selectRowNull)
      // @ts-ignore
      props?.selectRowNull()
  }
  const optionTypeSubactivity = useTypeSubActivityRKT()
  const optionRotation = useRotationOptions(context?.state?.params?.typeSubActivity || '')
  const optionSubactivity = useSubActivityOptionsByCategory(formik?.values?.typeSubActivity)
  async function getDetailNorma() {
    try {
      props?.dispatch?.ePlantation?.baseAndNorm?.getNormDetail({
        organizationId: q?.organizationId,
        year: parseInt(q?.year)
      }).unwrap()
    } catch (e) {
    }
  }
  useEffect(() => {
    if (q?.year && q?.organizationId) {
      getDetailNorma()
    }
  }, [q?.organizationId, q?.year])
  useEffect(() => {
    formik?.setFieldValue('typeSubActivity', props?.initEditValue?.subActivity?.category)
    formik?.setFieldValue('subActivityId', props?.initEditValue?.subActivity?.id)
    formik?.setFieldValue('qty', props?.initEditValue?.qty)
    formik?.setFieldValue('maintenanceCost', props?.initEditValue?.maintenanceCost)
    formik?.setFieldValue('rotation', props?.initEditValue?.rotation)
    formik?.setFieldValue('harvestCostEachHa', props?.initEditValue?.harvestCostEachHa)
  }, [props?.initEditValue])

  useEffect(() => {
    if (context.state?.params?.typeSubActivity) {
      formik?.setFieldValue('typeSubActivity', context?.state?.params?.typeSubActivity)
    }
  }, [context?.state?.params?.typeSubActivity])


  return (
    <MainDialog
      openCloseState={openCloseState}
      title={`${props?.isEdit ? "Ubah" : "Tambah"} Norma Sub Aktivitas`}
      submitButtonLabel={`${props?.isEdit ? "Ubah" : "Tambah"} Norma`}
      buttonRef={buttonRef}
      closeButtonProps={{
        onClick: () => {
          handleCloseDialog()
        }
      }}
      submitButtonProps={{
        disabled: formik.isSubmitting,
        startIcon: formik.isSubmitting ? <CircularProgress size={20} /> : <></>
      }}
    >

      <Container>
        <form onSubmit={formik.handleSubmit} noValidate>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <SelectBox
                id={'typeSubActivity'}
                name={'typeSubActivity'}
                onChange={(e) => {
                  const val = e?.target?.value as string
                  formik?.setFieldValue('typeSubActivity', val)
                  formik?.setFieldValue('subActivityId', '')
                }}
                onBlur={formik.handleBlur}
                value={formik?.values?.typeSubActivity}
                label={'Jenis Sub Aktivitas'}
                options={optionTypeSubactivity}
                placeholder={'Pilih Jenis Sub Aktivitas'}
                error={formik.touched.typeSubActivity && Boolean(formik.errors.typeSubActivity)}
                helperText={formik.touched.typeSubActivity && formik.errors.typeSubActivity}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <SelectBox
                id={'subActivityId'}
                name={'subActivityId'}
                className={formik?.values?.typeSubActivity ? "" : c.customDisable}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik?.values?.subActivityId}
                label={'Sub Aktivitas'}
                options={optionSubactivity}
                placeholder={'Pilih Sub Aktivitas'}
                error={formik.touched.subActivityId && Boolean(formik.errors.subActivityId)}
                helperText={formik.touched.subActivityId && formik.errors.subActivityId}
                disabled={!formik?.values?.typeSubActivity}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth={true}
                id={`qty`}
                name={`qty`}
                label={'HK/Ha'}
                InputLabelProps={{shrink: true}}
                type={"number"}
                placeholder={"Contoh : 3"}
                value={formik?.values?.qty}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                required
                error={formik.touched.qty && Boolean(formik?.errors.qty)}
                helperText={formik.touched.qty && formik?.errors.qty}
                // @ts-ignore
                onWheel={event => event.target.blur()}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <NumberFormat
                customInput={TextField}
                variant="outlined"
                id={'maintenanceCost'}
                name={'maintenanceCost'}
                prefix="Rp. "
                value={formik.values.maintenanceCost}
                decimalSeparator=","
                thousandSeparator="."
                label={`Biaya ${formik?.values?.typeSubActivity === "Panen" ? "Panen/Kg" : "Rawat/Ha"}`}
                InputLabelProps={{shrink: true}}
                decimalScale={2}
                isNumericString={true}
                autoComplete="off"
                placeholder={"Contoh Rp.15.000"}
                onValueChange={val => formik.setFieldValue('maintenanceCost', val.value)}
                onBlur={formik.handleBlur}
                error={formik.touched.maintenanceCost && Boolean(formik.errors.maintenanceCost)}
                helperText={formik.touched.maintenanceCost && formik.errors.maintenanceCost}
                required
              />
            </Grid>
            {
              formik?.values?.typeSubActivity === "Panen" ?
                (
                  <Grid item xs={12} md={6}>
                    <NumberFormat
                      customInput={TextField}
                      variant="outlined"
                      id={'harvestCostEachHa'}
                      name={'harvestCostEachHa'}
                      prefix="Rp. "
                      value={formik.values.harvestCostEachHa}
                      decimalSeparator=","
                      thousandSeparator="."
                      label={`Biaya Panen/Ha`}
                      InputLabelProps={{shrink: true}}
                      decimalScale={2}
                      isNumericString={true}
                      autoComplete="off"
                      placeholder={"Contoh Rp.15.000"}
                      onValueChange={val => formik.setFieldValue('harvestCostEachHa', val.value)}
                      onBlur={formik.handleBlur}
                      error={formik.touched.harvestCostEachHa && Boolean(formik.errors.harvestCostEachHa)}
                      helperText={formik.touched.harvestCostEachHa && formik.errors.harvestCostEachHa}
                      required
                    />
                  </Grid>
                )
                :
                undefined
            }
            <Grid item xs={12} md={6}>
              <SelectBox
                id={'rotation'}
                name={'rotation'}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik?.values?.rotation}
                label={'Rotasi'}
                options={optionRotation}
                placeholder={'Pilih Rotasi'}
                error={formik.touched.rotation && Boolean(formik.errors.rotation)}
                helperText={formik.touched.rotation && formik.errors.rotation}
                required
              />
            </Grid>
            <Grid item xs={12} md={6} />
          </Grid>
          <button type={'submit'} ref={buttonRef} className={'hidden'}>Submit</button>

        </form>
        {
          statusNetwork === "Offline" ?
            <ConfirmationDialog
              title={'Periksa internet atau server anda'}
              open={status.error}
              variant={createError?.severity || updateError?.severity || 'error'}
              onClickOuterDialog={() => {
                setEnable(false)
                setStatus({...status, error: false})
              }}
              primaryButtonProps={{
                label: 'Ok',
                onClick: () => {
                  setEnable(false)
                  setStatus({...status, error: false})
                  if ((createError?.code === 403 || updateError?.code === 403) || (createError?.message === "you're not allowed to access" || updateError?.message === "you're not allowed to access")) {
                    props?.router?.replace("/404")
                  }
                }
              }}
            />
            :

            <ConfirmationDialog
              open={status.error}
              title={createError?.message || updateError?.message || 'Error'}
              variant={createError?.severity || updateError?.severity || 'error'}
              onClickOuterDialog={() => {
                setEnable(false)
                setStatus({...status, error: false})
              }}
              primaryButtonProps={{
                label: 'Ok',
                onClick: () => {
                  setEnable(false)
                  setStatus({...status, error: false})
                  if ((createError?.code === 403 || updateError?.code === 403) || (createError?.message === "you're not allowed to access" || updateError?.message === "you're not allowed to access")) {
                    props?.router?.replace("/404")
                  }
                }
              }}
            />
        }
        <ConfirmationDialog
          open={status.success}
          title={"Norma Sub Aktivitas berhasil disimpan!"}
          variant={'success'}
          onClickOuterDialog={() => {
            handleCloseDialog()
            setStatus({...status, success: false})
          }}
          primaryButtonProps={{
            label: 'Ok',
            onClick(): void | Promise<void> {
              handleCloseDialog()
              setStatus({...status, success: false})
            }
          }}
        />
      </Container>
    </MainDialog>
  )
}

const NormSubActivityFilter: React.FC<ComponentProps> = props => {
  const context = useContext<BaseAndNormTableContextType>(BaseAndNormTableContext)
  const c = useStyles()
  const q = props?.router?.query as {organizationId: string, year: string}
  const openCloseState = useState(false)
  const [typeSubActivity, selectTypeSubActivity] = useState("")
  const [open, setOpen] = openCloseState
  const optionTypeSubactivity = useTypeSubActivityRKT()
  async function getListNormSubactivity() {
    props?.dispatch?.ePlantation?.baseAndNorm?.getNormSubActivityList({organizationId: q?.organizationId, year: parseInt(q?.year)})?.unwrap()
  }
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      baseAndNormManage: useAccessValue(roleModules, Access.BASE_AND_NORM_MANAGE),
    },
  }

  useEffect(() => {
    getListNormSubactivity()
  }, [q?.organizationId, q?.year, context?.state?.params?.typeMaterial])

  return (
    <Box className='flex'>
      <Box className='mr-3 flex-auto'>
        <TextField
          fullWidth={true}
          InputLabelProps={{shrink: true}}
          type={"text"}
          className={c.borderRightCustom}
          placeholder={"Masukkan Kata Kunci"}
          onChange={(e) => {
            const val = e?.target?.value as string
            context?.updateContext({
              ...context.state,
              params: {
                ...context?.state?.params,
                search: val
              }
            })
          }}
          InputProps={{
            endAdornment: <InputAdornment position="end">
              <SearchIcon />
            </InputAdornment>,
          }}
          required

        />
      </Box>
      <Box className='mr-3 flex-1'>
        <SelectBox
          id={'typeSubActivity'}
          name={'typeSubActivity'}
          onChange={(e) => {
            const val = e?.target?.value as string
            selectTypeSubActivity(val)
            context?.updateContext({
              ...context.state,
              params: {
                ...context?.state?.params,
                typeSubActivity: val
              }
            })
          }}
          value={typeSubActivity}
          options={optionTypeSubactivity}
          // @ts-ignore
          placeholder={<span>Pilih Jenis Sub Aktivitas <span style={{color: "red"}}>*</span></span>}
        />
      </Box>
      {access?.master?.baseAndNormManage &&
        <Box className='mt-5'>
          <Button onClick={() => setOpen(true)} disabled={context?.state?.params?.typeSubActivity === ''}>Tambah Norma Aktivitas</Button>
          <CreateOrEditNormSubActivity {...props} callback={getListNormSubactivity} openCloseState={openCloseState} />
          {/* <NormSubActivityForm {...props} openCloseState={openCloseState} callback={getListNormSubactivity} /> */}
        </Box>
      }
    </Box>
  )
}
const DeleteNormSubActivityButton: React.FC<
  ComponentProps & {
    data: NormSubActivityDetailType
    openCloseError: [boolean, (data: boolean) => void]
    openCloseSuccess: [boolean, (data: boolean) => void]
    callback: () => void
  }
> = ({dispatch, data, ...props}) => {
  const [open, setOpenDialog] = React.useState(false)
  const [dialogError, setDialogError] = props.openCloseError
  const handleClose = () => {
    setOpenDialog(false)
    dispatch.ePlantation.baseAndNorm?.clearStateDeleteNormSubActivity()
  }
  const handleDelete = async () => {
    try {
      await dispatch.ePlantation.baseAndNorm.deleteNormSubActivity({id: data.id || ''}).unwrap()
      props.openCloseSuccess[1](true)
      handleClose()
      props?.callback()
    } catch (e) {
      setDialogError(true)
    }
  }

  return (
    <div>
      <IconButton onClick={() => setOpenDialog(true)}>
        <DeleteOutlineOutlinedIcon />
      </IconButton>
      <ConfirmationDialog
        disableOuterClick
        variant={'error'}
        open={open}
        title={`Anda yakin ingin menghapus Norma Sub Aktivitas ${data.subActivity?.name}?`}
        message={
          'Menghapus Norma Sub Aktivitas akan menghapus data di dalamnya dan tidak dapat dikembalikan.'
        }
        onClickOuterDialog={handleClose}
        primaryButtonProps={{
          label: 'Hapus',
          onClick: handleDelete,
        }}
        secondaryButtonProps={{
          label: 'Batal',
          onClick: handleClose,
        }}
      />
    </div>
  )
}

const NormSubActivityList: React.FC<ComponentProps> = props => {
  const s = useStyles()
  const context = useContext<BaseAndNormTableContextType>(BaseAndNormTableContext)
  const isContext = context?.state?.params?.search !== '' || context?.state?.params?.typeSubActivity !== ''
  const openCloseDeleteError = useState(false)
  const openCloseDeleteSuccess = useState(false)
  const [open, setOpenDialog] = React.useState(false)
  const [selectedRow, selectRow] = React.useState<any>()
  const q = props?.router?.query as {organizationId: string, year: string}
  const {data, loading} = props.db?.ePlantation?.baseAndNorm?.listNormSubActivity
  const filteredData = data?.activity?.filter((r) => context?.state?.params?.typeSubActivity === "" ? (r?.subActivity?.name?.toLowerCase()?.includes((context?.state?.params?.search || "")?.toLowerCase())) : (r?.subActivity?.category === context?.state?.params?.typeSubActivity && r?.subActivity?.name?.toLowerCase()?.includes((context?.state?.params?.search || "")?.toLowerCase())))
  const finalData = isContext ? filteredData : data?.activity
  async function getListNormSubactivity() {
    props?.dispatch?.ePlantation?.baseAndNorm?.getNormSubActivityList({organizationId: q?.organizationId, year: parseInt(q?.year)})?.unwrap()
  }
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      baseAndNormManage: useAccessValue(roleModules, Access.BASE_AND_NORM_MANAGE),
    },
  }
  useEffect(() => {
    getListNormSubactivity()
  }, [q?.organizationId, q?.year])
  return (
    <Container>
      <NormSubActivityFilter {...props} />
      {
        context?.state?.params?.typeSubActivity &&
          finalData!?.length > 0 ?
          <TableContainer component={Paper} className="my-5">
            <Table sx={{minWidth: 650}} size="small" aria-label="simple table" style={{position: "relative"}}>
              <TableHead >
                <TableRow sx={{background: "#E5E5E5", }}>
                  <TableCell className={s.th} rowSpan={2}>Sub Aktivitas</TableCell>
                  <TableCell className={s.th} rowSpan={2}>HK/Ha</TableCell>
                  <TableCell className={s.th} rowSpan={2}>Biaya {context?.state?.params?.typeSubActivity === "Panen" ? "Panen/Kg" : "Rawat/Ha"}</TableCell>
                  {
                    context?.state?.params?.typeSubActivity === "Panen"
                      ?
                      <TableCell className={s.th} rowSpan={2}>{"Biaya Panen/Ha"}</TableCell>
                      :
                      undefined
                  }
                  <TableCell className={s.th} rowSpan={2}>Rotasi</TableCell>
                  {access?.master?.baseAndNormManage &&
                    <TableCell className={s.th} rowSpan={2} width={10}>Aksi</TableCell>
                  }
                </TableRow>
              </TableHead>
              <TableBody >
                {
                  finalData?.map((row: any, i: any) => (
                    <TableRow
                      key={row?.id! + `${i}`}
                      sx={{borderWidth: 0.5, borderColor: "#E5E5E5"}}
                    >
                      <TableCell className={s.td} >{row?.subActivity?.name}</TableCell>
                      <TableCell className={s.td} >{row?.qty}</TableCell>
                      <TableCell className={s.td} >{rupiah.format(row?.maintenanceCost)}</TableCell>
                      {
                        context?.state?.params?.typeSubActivity === "Panen"
                          ?
                          <TableCell className={s.td} >{rupiah.format(row?.harvestCostEachHa)}</TableCell>
                          :
                          undefined
                      }
                      <TableCell className={s.td} >{row?.rotation}</TableCell>
                      {access?.master?.baseAndNormManage &&
                        <TableCell className={s.td} >
                          <div className="flex">
                            <div style={{flex: 1}}>
                              <IconButton
                                onClick={async () => {
                                  selectRow(row)
                                  setOpenDialog(true)
                                }}
                              >
                                <CreateOutlinedIcon />
                              </IconButton>
                            </div>
                            <div style={{flex: 1}}>
                              <DeleteNormSubActivityButton
                                {...props}
                                router={props.router}
                                data={row}
                                openCloseError={openCloseDeleteError}
                                openCloseSuccess={openCloseDeleteSuccess}
                                callback={getListNormSubactivity}
                              />
                            </div>
                          </div>
                        </TableCell>
                      }
                    </TableRow>
                  ))
                }
                {
                  loading === true && (
                    <TableRow style={{position: "absolute", top: "50%", left: "50%"}}>
                      <TableCell className={'text-center'} colSpan={12} >
                        <CircularProgress sx={{
                          position: 'absolute',
                        }}
                        />
                      </TableCell>
                    </TableRow>
                  )
                }
              </TableBody>
            </Table>
          </TableContainer>
          :
          <EmptyStateModule orgName='Norma Sub Aktivitas' moduleName='' {...props} />
      }
      {access?.master?.baseAndNormManage &&
        <CreateOrEditNormSubActivity
          {...props}
          openCloseState={[open, setOpenDialog]}
          isEdit={true}
          isDetail={true}
          initEditValue={selectedRow!}
          callback={() => {
            getListNormSubactivity()
          }}
        />
        // <NormSubActivityForm
        //   {...props}
        //   openCloseState={[open, setOpenDialog]}
        //   isEdit={true}
        //   isDetail={true}
        //   initEditValue={selectedRow!}
        //   selectRowNull={
        //     () => {
        //       selectRow(null)
        //     }
        //   }
        //   callback={() => {
        //     getListNormSubactivity()
        //     selectRow(null)
        //   }}
        // />

      }
    </Container>
  )
}



const NormSubActivity: React.FC<ComponentProps> = props => {
  const [state, updateContext] = React.useState<
    TableState<NormSubActivityType, Partial<NormContextParams>>
  >({
    refreshKey: 0, params: {
      typeSubActivity: "",
      search: "",
      categoryItem: ""
    }
  })
  return (
    <BaseAndNormTableContext.Provider value={{state, updateContext}}>
      <Container>
        <Box>
          <NormSubActivityList {...props} />
          {/* <NormSubActivityForm {...props} /> */}
        </Box>
      </Container>
    </BaseAndNormTableContext.Provider>
  )
}

export default NormSubActivity