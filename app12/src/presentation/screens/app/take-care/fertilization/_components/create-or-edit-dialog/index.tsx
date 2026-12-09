import { FertilizationFormData, FertilizationType } from "@app/model/Fertilization";
import React, { useContext, useEffect, useRef, useState } from 'react'
import MainDialog, { MainDialogProps } from '@components/main-dialog'
import { ComponentProps } from "@app/model/ComponentProps";
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import { FieldArray, Form, Formik, FormikHelpers, Field } from 'formik'
import Grid from '@mui/material/Grid'
import SelectBox from '@app/presentation/components/select-box'
import TextField from '@mui/material/TextField'
import * as Yup from 'yup'
import { useBlockListToOptionProps } from '@domain/redux/e-plantation/block/hook'
import { useDivisionOptions } from '@domain/redux/e-plantation/division/hook'
import InputAdornment from "@mui/material/InputAdornment";
import TodayIcon from '@mui/icons-material/Today'
import LocalizationProvider from '@mui/lab/LocalizationProvider'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import MobileDatePicker from '@mui/lab/MobileDatePicker'
import { Theme } from '@mui/material/styles'
import makeStyles from '@mui/styles/makeStyles'
import { fixedTwoNum, getMaxDate, months } from "@app/presentation/utils/data";
import FertilizationTableContext, { FertilizationTableContextType } from "../../contex";
import { useRawMaterialOptionsByOrganization } from "@domain/redux/e-plantation/raw-material/hook";
import ConfirmationDialog from "@app/presentation/components/confirmation-dialog";
import CircularProgress from '@mui/material/CircularProgress'
import { useTypeRequest } from "@domain/redux/e-plantation/my-request/hook";
import { useSelector } from "react-redux";
import { RootState } from "@domain/redux/store";
import { useSubActivityOptions } from "@domain/redux/e-plantation/sub-activity/hook";
import * as _ from 'lodash'
import { Subject } from 'rxjs'
import AutocompleteBoxed from "@app/presentation/components/autocomplete-boxed";
import { OptionProps } from "@app/model/Base";
import { debounceTime, distinctUntilChanged } from "rxjs";
import Chip from '@mui/material/Chip'
import { useItemOptions, useItemTransportOptions } from "@domain/redux/e-plantation/item/hook";
import { BlockType } from "@app/model/Block";
import { Box } from "@mui/material";
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

const useStyles = makeStyles((theme: Theme) => ({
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

export interface CreateOrEditFertilization extends ComponentProps {
  isEdit?: boolean
  isDetail?: boolean
  initEditValue?: FertilizationType
  openCloseState: Pick<MainDialogProps, 'openCloseState'>['openCloseState']
  callback?: () => void
  divisionId?: string
}

const CreateOrEditFertilizationDialog: React.FC<CreateOrEditFertilization> = ({ isEdit, dispatch, router, db, isDetail, initEditValue, ...props }) => {
  const statusNetwork = networkStatus()

  const buttonRef = useRef<HTMLButtonElement>(null)
  const context = useContext<FertilizationTableContextType>(FertilizationTableContext)
  const c = useStyles()
  const q = router.query as { divisionId: string, subactivity: string, month: string, year?: string }
  const monthParam = months.indexOf(q?.month) + 1 < 10 ? `0${months.indexOf(q?.month) + 1}` : months.indexOf(q?.month) + 1
  const organizationOptions = useOrganizationOptions({})
  const { data, loading } = db.ePlantation.division.divisionDetail
  const orgId = data?.organization?.id
  const [stateDivisionId, setStateDivisionId] = React.useState('')
  const [selectedBlock, selectBlock] = React.useState<any>()
  const divisionOptions = useDivisionOptions({ organization: orgId })
  const itemNameOptions = useItemOptions({ organization: orgId })
  const itemNameByTransportaionOptions = useItemTransportOptions({ organization: orgId })
  const typeOption = useTypeRequest()
  const createError = db.ePlantation.fertilization?.createStatus?.error
  const editError = db.ePlantation.fertilization?.updateStatus?.error
  const openCloseState = props.openCloseState
  const [open, setOpenDialog] = openCloseState
  const loadingGetBlockList = useSelector((state: RootState) => state.ePlantation.block.blocksList.loading)
  const title = isEdit ? 'Ubah Realisasi' : 'Tambah Realisasi'
  const submitButtonLabel = title
  const fertilizationPaging = db.ePlantation?.fertilization?.fertilizationsPaging?.data
  const rktId = fertilizationPaging?.rkt?.id
  const rotationValue = isEdit ?
    fertilizationPaging?.rkt?.rktActivities?.material?.find((r: any) => r?.block?.id === initEditValue?.block?.id)?.rotation || 0
    : fertilizationPaging?.rkt?.rktActivities?.material?.find((r: any) => r?.block?.id === (selectedBlock?.id))?.rotation || 0
  const rotatioOption = useRotatioOption(rotationValue)
  function useRotatioOption(rotation?: number) {
    const tmp = []
    for (let i = 0; i < (rotation || 0); i++) {
      const tmpData = {
        id: i + 1,
        value: i + 1,
        displayValue: i + 1
      }
      tmp.push(tmpData)
    }
    return tmp
  }

  const initialValue: FertilizationFormData = {
    rktId: initEditValue?.rkt?.id || rktId,
    blockId: initEditValue?.block?.id || '',
    date: initEditValue?.date || '',
    rotation: initEditValue?.rotation || 0,
    materialId: initEditValue ? (initEditValue?.material?.id || '') : (context?.state?.params?.materialId || ''),
    realizationKgPerPokok: initEditValue?.realizationKgPerPokok,
    realizationTonnage: initEditValue?.realizationTonnage

  }
  const validationSchema = Yup.object({
    blockId: Yup.string().required('Blok tidak boleh kosong'),
    date: Yup.string().required('Tanggal tidak boleh kosong'),
    rotation: Yup.number()
      .typeError('Rotasi tidak boleh kosong')
      .required('Rotasi tidak boleh kosong').moreThan(0, 'Rotasi tidak boleh kosong'),
    materialId: Yup.string().required('Material tidak boleh kosong'),
    realizationKgPerPokok: Yup.number()
      .typeError('Realisasi Kg/Pokok tidak boleh kosong')
      .required('Realisasi Kg/Pokok tidak boleh kosong').min(0, 'Realisasi Kg/Pokok tidak boleh kosong'),
    realizationTonnage: Yup.number()
      .typeError('Realisasi Tonase tidak boleh kosong')
      .required('Realisasi Tonase tidak boleh kosong').min(0, 'Realisasi Tonase tidak boleh kosong')
  })

  const [error, setError] = useState(false)
  const [success, setSuccess] = useState(false)
  const handleCloseDialog = () => {
    setOpenDialog(false)
    dispatch.ePlantation.fertilization.clearStateCreateFertilization()
    dispatch.ePlantation.fertilization.clearStateDeleteFertilization()
  }

  const handleCreateFertilization = async (values: FertilizationFormData, actions: FormikHelpers<FertilizationFormData>) => {
    try {
      const dateString = new Date(values.date!)?.toJSON().split('T')[0]
      const date = {
        year: dateString?.split("-")[0],
        month: dateString?.split("-")[1],
        day: dateString?.split("-")[2]
      }
      const finalDate = `${date?.year}-${date?.month}-${date?.day}`
      const finalValues = {
        rktId: values?.rktId,
        blockId: values?.blockId,
        rotation: values?.rotation,
        materialId: values?.materialId,
        date: finalDate,
        realizationKgPerPokok: values?.realizationKgPerPokok,
        realizationTonnage: values?.realizationTonnage
      }
      await dispatch.ePlantation.fertilization.createFertilization(finalValues).unwrap()
      setSuccess(true)
      actions.resetForm()
      selectBlock('')
      if (props?.callback) {
        props?.callback()
      }
    } catch (e) {
      setError(true)
    }
  }
  const handleEditFertilization = async (values: FertilizationFormData, actions: FormikHelpers<FertilizationFormData>) => {
    try {
      const dateString = new Date(values?.date!)?.toJSON().split('T')[0]
      const date = {
        year: dateString?.split("-")[0],
        month: dateString?.split("-")[1],
        day: dateString?.split("-")[2]
      }
      const finalDate = `${date?.year}-${date?.month}-${date?.day}`
      const finalValues = {
        rktId: values?.rktId,
        blockId: values?.blockId,
        rotation: values?.rotation,
        materialId: values?.materialId,
        date: finalDate,
        realizationKgPerPokok: values?.realizationKgPerPokok,
        realizationTonnage: values?.realizationTonnage
      }
      await dispatch.ePlantation.fertilization.updateFertilization({ ...finalValues, id: initEditValue?.id! }).unwrap()
      setSuccess(true)
      actions.resetForm()
      selectBlock('')
      if (props?.callback) {
        props?.callback()
      }
    } catch (e) {
      setError(true)
    }
  }

  const optionSubactivity = useSubActivityOptions()
  const handleSubmit = isEdit ? handleEditFertilization : handleCreateFertilization
  const materialOptions = useRawMaterialOptionsByOrganization(orgId)
  const divisionId = stateDivisionId === '' ? q?.divisionId : stateDivisionId
  const blockOptions = useBlockListToOptionProps({ division: divisionId })
  const [blockQueryDebounced, setBlockQueryDebounced] = React.useState<string | null>(null)
  const [stateTappedOrganization, setStateTappedBlock] = React.useState<OptionProps | null>(null)
  const [onSearchBlock$, setOnSearchBlock$] = React.useState<Subject<string> | null>(() => new Subject<string>())


  useEffect(() => {
    const subscription = onSearchBlock$?.pipe(debounceTime(800),
      distinctUntilChanged()).subscribe(setBlockQueryDebounced)
    return () => {
      setBlockQueryDebounced(null)
      setOnSearchBlock$(null)
      setStateTappedBlock(null)
      subscription?.unsubscribe()
    }
  }, [])
  useEffect(() => {
    if (initEditValue) {
      selectBlock(fertilizationPaging?.rkt?.rktActivities?.material?.find((r: any) => r?.block?.id === initEditValue?.block?.id)?.block)
    }
  }, [initEditValue])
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
              buttonRef={buttonRef}
              submitButtonLabel={submitButtonLabel}
              closeButtonProps={{
                onClick: () => {
                  handleCloseDialog()
                  if (!isEdit) {
                    selectBlock('')
                    formikProps.resetForm()
                  }
                  if (props?.callback) {
                    props?.callback()
                  }
                }
              }}
              submitButtonProps={{
                disabled: formikProps.isSubmitting,
                startIcon: formikProps.isSubmitting ? <CircularProgress size={20} /> : <></>
              }}
            >
              <Form
                id={`${isEdit ? 'edit' : 'create'}-my-request-form`}
                aria-label={'form'}
                noValidate
              >
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      required
                      id={'type'}
                      name={'type'}
                      disabled
                      className={c?.customDisable}
                      onChange={formikProps.handleChange}
                      value={values?.materialId}
                      label={'Jenis Pupuk'}
                      options={materialOptions}
                      placeholder="Pilih Jenis Pupuk"
                      onBlur={formikProps.handleBlur}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'subActivityId'}
                      name={'subActivityId'}
                      label={'Sub Aktivitas'}
                      disabled
                      className={c?.customDisable}
                      value={q?.subactivity}
                      options={optionSubactivity}
                      onChange={formikProps?.handleChange}
                      onBlur={formikProps.handleBlur}
                      placeholder={'Pilih Sub Aktivitas'}
                      required

                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'blockId'}
                      name={'blockId'}
                      label={'Blok'}
                      value={values?.blockId}
                      options={blockOptions}
                      onChange={(e) => {
                        const val = e?.target?.value as string
                        const blockList = db?.ePlantation?.block?.blocksList?.data
                        const blockFilter = blockList?.find((r) => r?.id === val)
                        const realizationTonnage = (values?.realizationKgPerPokok || 0) * (blockFilter?.totalTree || 0)
                        selectBlock(blockFilter)
                        formikProps?.setFieldValue('blockId', val)
                        formikProps?.setFieldValue("realizationKgPerPokok", (values?.realizationKgPerPokok || 0))
                        formikProps?.setFieldValue("realizationTonnage", fixedTwoNum(realizationTonnage))
                      }}
                      onBlur={formikProps.handleBlur}
                      placeholder={'Pilih Blok'}
                      required
                      disabled={Boolean(isEdit) || Boolean(isDetail)}
                      className={(Boolean(isEdit) || Boolean(isDetail)) ? `${c.customDisable}` : ''}
                      error={formikProps.touched.blockId && Boolean(errors.blockId)}
                      helperText={formikProps.touched.blockId && errors.blockId}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <label>Tahun Tanam*</label>
                    <Box className="mt-2" >{selectedBlock && selectedBlock?.plantingYear?.join(',')}</Box>
                    {/* <TextField
                      required
                      name={'plantingYear'}
                      label={'Tahun Tanam'}
                      type={'text'}
                      placeholder={'Contoh : 2022'}
                      InputLabelProps={{ shrink: true }}
                      value={selectedBlock?.plantingYear?.join(',')}
                      onChange={formikProps.handleChange}
                      className={c?.customDisable}
                      disabled
                    /> */}
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      required
                      name={'ha'}
                      label={'Ha (Luas Blok)'}
                      type={'text'}
                      placeholder={'Contoh : 0'}
                      InputLabelProps={{ shrink: true }}
                      value={selectedBlock?.blockArea}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      className={c?.customDisable}
                      disabled
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      required
                      name={'pokok'}
                      label={'Pokok'}
                      type={'text'}
                      placeholder={'Contoh : 0'}
                      InputLabelProps={{ shrink: true }}
                      value={selectedBlock?.totalTree}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      className={c?.customDisable}
                      disabled
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      required
                      name={'sph'}
                      label={'SPH'}
                      type={'text'}
                      placeholder={'Contoh : 0'}
                      InputLabelProps={{ shrink: true }}
                      value={fixedTwoNum((selectedBlock?.totalTree || 0) / (selectedBlock?.blockArea || 0)) || 0}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      className={c?.customDisable}
                      disabled
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <label>Varietas*</label>
                    <Box className="mt-2" >{selectedBlock && selectedBlock?.varieties?.join(",")}</Box>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'rotation'}
                      name={'rotation'}
                      label={'Rotasi'}
                      value={values?.rotation}
                      // @ts-ignore
                      options={rotatioOption}
                      onChange={formikProps?.handleChange}
                      onBlur={formikProps.handleBlur}
                      placeholder={'Rotasi Ke'}
                      required
                      // disabled={(Boolean(isEdit) || Boolean(isDetail) ? true : values?.rotation === 0)}
                      // className={(Boolean(isEdit) || Boolean(isDetail)) ? `${c.customDisable}` : values?.rotation === 0 ? c?.customDisable : ""}
                      //@ts-ignore
                      helperText={formikProps.touched.rotation && errors.rotation}
                      error={formikProps.touched.rotation && Boolean(errors.rotation)}
                      disabled={Boolean(isEdit) || Boolean(isDetail) ? true : values?.blockId === ""}
                      className={Boolean(isEdit) || Boolean(isDetail) ? c?.customDisable : values?.blockId === "" ? c?.customDisable : ""}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                      <MobileDatePicker
                        label="Tanggal"
                        value={values.date}
                        inputFormat="dd/MM/yyyy"
                        minDate={new Date(q?.year + '-' + monthParam)}
                        //@ts-ignore
                        maxDate={getMaxDate(q?.year + '-' + monthParam)}
                        onChange={(newValue) => {
                          formikProps.setValues({
                            ...values,
                            // @ts-ignore
                            date: newValue || null,
                          })
                        }}
                        // disabled={Boolean(isEdit)}
                        renderInput={(params) => <TextField
                          {...params}
                          name="dateString"
                          placeholder={'Pilih Tanggal'}
                          helperText={
                            formikProps?.touched.date && errors.date
                          }
                          // disabled={Boolean(isEdit) || Boolean(isDetail)}
                          // className={(Boolean(isEdit) || Boolean(isDetail)) ? `${c.customDisable}` : ''}
                          required
                          InputProps={{
                            ...params.InputProps,
                            endAdornment: (
                              <InputAdornment position={'end'}>
                                <TodayIcon />
                              </InputAdornment>
                            )
                          }}
                          InputLabelProps={{ shrink: true }}
                          onBlur={formikProps.handleBlur}
                          error={
                            formikProps.touched.date && Boolean(errors.date)
                          } />}
                      />
                    </LocalizationProvider>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      required
                      name={'realizationKgPerPokok'}
                      label={'Realisasi Kg/Pokok'}
                      type={'number'}
                      placeholder={'Contoh : 0'}
                      InputLabelProps={{ shrink: true }}
                      value={fixedTwoNum(values?.realizationKgPerPokok)}
                      onChange={(e) => {
                        const val = e?.target?.value as string
                        const realizationTonnage = parseFloat(val) * (selectedBlock?.totalTree || 0)
                        formikProps?.setFieldValue("realizationKgPerPokok", parseFloat(val))
                        formikProps?.setFieldValue("realizationTonnage", fixedTwoNum(realizationTonnage))
                      }}
                      onBlur={formikProps.handleBlur}
                      disabled={values?.blockId === ""}
                      className={values?.blockId === "" ? c?.customDisable : ""}
                      // @ts-ignore
                      onWheel={event => event.target.blur()}
                      error={formikProps.touched.realizationKgPerPokok && Boolean(errors.realizationKgPerPokok)}
                      helperText={formikProps.touched.realizationKgPerPokok && errors.realizationKgPerPokok}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      required
                      name={'realizationTonnage'}
                      label={'Realisasi Tonase'}
                      type={'number'}
                      placeholder={'Contoh : 0'}
                      InputLabelProps={{ shrink: true }}
                      value={fixedTwoNum(values?.realizationTonnage)}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      className={c?.customDisable}
                      disabled
                      // @ts-ignore
                      onWheel={event => event.target.blur()}
                      error={formikProps.touched.realizationTonnage && Boolean(errors.realizationTonnage)}
                      helperText={formikProps.touched.realizationTonnage && errors.realizationTonnage}
                    />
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
          variant={createError?.severity || editError?.severity || 'error'}
          onClickOuterDialog={() => setError(false)}
          primaryButtonProps={{
            label: 'Ok',
            onClick: () => {
              setError(false)
              if ((createError?.code === 403 || editError?.code === 403) || (createError?.message === "you're not allowed to access" || editError?.message === "you're not allowed to access")) {
                router?.replace("/404")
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
                router?.replace("/404")
              }
            }
          }}
        />
      }
      <ConfirmationDialog
        open={success}
        title={title + ' berhasil!'}
        variant={'success'}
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

export default CreateOrEditFertilizationDialog