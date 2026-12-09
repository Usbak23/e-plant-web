import { Form, Formik, FormikHelpers, FieldArray } from 'formik'
import React, { useContext, useEffect, useRef, useState } from 'react'
import * as Yup from 'yup'
import { ComponentProps } from '@app/model/ComponentProps'
import { HTTPErrorType } from '@app/model/ResponseType'
import ConfirmationDialog from '@components/confirmation-dialog'
import MainDialog, { MainDialogProps } from '@components/main-dialog'
import SelectBox from '@components/select-box'
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import Button from '@mui/material/Button'
import Autocomplete from '@mui/material/Autocomplete'
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField'
import Paper from '@mui/material/Paper'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'
import { GardenTonnageBlocksType, GardenTonnageFormData, GardenTonnageType } from '@app/model/GardenTonnage'
import GardenTonnageTableContext, { GardenTonnageTableContextType } from '../context'
import { useEmployeeOptions } from '@domain/redux/e-plantation/employee/hook'
import { fixedTwoNum, getDateTimeArrayIndo } from '@app/presentation/utils/data'
import { useItemOptionsAutobox } from '@domain/redux/e-plantation/item/hook'
import CircularProgress from '@mui/material/CircularProgress'
import { Theme } from '@mui/material/styles'
import makeStyles from '@mui/styles/makeStyles'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'
import NumberFormat from 'react-number-format'
import { System } from '@domain/services/System'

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

export interface CreateOrEditWorkForce extends ComponentProps {
  isEdit?: boolean
  isDetail?: boolean
  initEditValue?: GardenTonnageType
  openCloseState: Pick<MainDialogProps, 'openCloseState'>['openCloseState']
  callback?: () => void
}


const CreateOrEditGardenTonnageDialog: React.FC<CreateOrEditWorkForce> = ({ db, dispatch, isEdit, isDetail, initEditValue, ...props }) => {
  const statusNetwork = networkStatus()
  const buttonRef = useRef<HTMLButtonElement>(null)
  const { state } = useContext<GardenTonnageTableContextType>(GardenTonnageTableContext)
  const employeeOption = useEmployeeOptions({ organization: state.params?.organizationId })
  const itemOption = useItemOptionsAutobox(state?.params?.organizationId || '')
  const [selectDriver, setSelectDriver] = useState<any>(null)
  const [selectItem, setSelectItem] = useState<any>()
  const [bpbksBlocks, setBpbksBlocks] = useState<GardenTonnageBlocksType[]>([])
  const [loadingBlocks, setLoadingBlocks] = useState(false)

  const isDraft = initEditValue?.status === 'draft'
  const isCompletingDraft = isEdit && isDraft
  // Draft carried over from an earlier day (truck stayed overnight): it is saved with the weighing (page) date
  const draftOriginalDate = isCompletingDraft ? String(initEditValue?.date || '').slice(0, 10) : ''
  const isCarriedOverDraft = Boolean(draftOriginalDate && state?.params?.date && draftOriginalDate < state.params.date)

  const itemEdit = initEditValue?.item ? initEditValue?.item?.id : ''
  const initialValue: GardenTonnageFormData = {
    poNumber: initEditValue?.poNumber || '',
    date: state?.params?.date || '',
    organizationId: state?.params?.organizationId || '',
    driver: initEditValue?.driver || '',
    itemId: itemEdit || '',
    grossWeight: initEditValue?.grossWeight || 0,
    tareWeight: initEditValue?.tareWeight || 0,
    netto: initEditValue?.netto || 0,
    janjang: initEditValue?.janjang || 0,
    bjr: initEditValue?.bjr || 0,
    gardenTonnageBlocks: [],
    status: isCompletingDraft ? 'submitted' : (initEditValue?.status || 'submitted'),
  }
  const validationSchema = Yup.object({
    poNumber: Yup.string().required('No. Nota (PO/DO) tidak boleh kosong'),
    date: Yup.string().required('Tanggal tidak boleh kosong'),
    organizationId: Yup.string().required('Organisasi tidak boleh kosong'),
    driver: Yup.string().required('Supir tidak boleh kosong').nullable(),
    itemId: Yup.string().required('No kendaraan tidak boleh kosong'),
    tareWeight: Yup.number().typeError("Berat Tare tidak boleh kosong").required("Berat Tare tidak boleh kosong").moreThan(0, "Berat Tare tidak boleh kosong"),
    grossWeight: Yup.number().when('status', {
      is: 'submitted',
      then: Yup.number().typeError("Berat Gross tidak boleh kosong").required("Berat Gross tidak boleh kosong").moreThan(0, "Berat Gross tidak boleh kosong"),
      otherwise: Yup.number().notRequired(),
    }),
    netto: Yup.number().notRequired(),
    janjang: Yup.number().notRequired(),
    bjr: Yup.number().notRequired(),
  })

  const openCloseState = props.openCloseState
  const [open, setOpenDialog] = openCloseState
  const title = isCompletingDraft ? 'Lengkapi Tonase Kebun' : isEdit ? 'Ubah Tonase Kebun' : 'Tambah Tonase Kebun'
  const submitButtonLabel = title
  const [success, setSuccess] = React.useState(false)
  const [error, setError] = React.useState(false)
  const createError: HTTPErrorType = db.ePlantation.gardenTonnage.createStatus.error
  const editError: HTTPErrorType = db.ePlantation.gardenTonnage.updateStatus.error
  const orgOptions = useOrganizationOptions({})
  const [disabledButton, setStateDisabledButton] = React.useState(false)

  const handleCloseDialog = () => {
    setOpenDialog(false)
    setSelectItem('')
    setSelectDriver('')
    setBpbksBlocks([])
    dispatch.ePlantation.organization.clearStateCreateOrganization()
    dispatch.ePlantation.organization.clearStateUpdateOrganization()
  }

  const handleCreateEditTonnage = async (values: GardenTonnageFormData, actions: FormikHelpers<GardenTonnageFormData>) => {
    try {
      setStateDisabledButton(true)
      const payload = {
        ...values,
        gardenTonnageBlocks: values.status === 'submitted' ? bpbksBlocks : [],
        janjang: bpbksBlocks.reduce((sum, b) => sum + (b.totalJanjang || 0), 0),
        netto: fixedTwoNum((values.grossWeight || 0) - (values.tareWeight || 0)),
        bjr: fixedTwoNum(((values.grossWeight || 0) - (values.tareWeight || 0)) / (bpbksBlocks.reduce((sum, b) => sum + (b.totalJanjang || 0), 0) || 1)),
      }
      initEditValue
        ? await dispatch.ePlantation.gardenTonnage.updateGardenTonnage({ ...payload, id: initEditValue?.id! }).unwrap()
        : await dispatch?.ePlantation?.gardenTonnage?.createGardenTonnage(payload).unwrap()
      await dispatch.ePlantation.gardenTonnage.getGardenTonnagePaging({
        organizationId: state?.params?.organizationId,
        date: state?.params?.date,
        page: state?.params?.page || 1,
        limit: state?.params?.limit || 10,
        sort: state?.params?.sort,
      }).unwrap()
      setSuccess(true)
      setSelectDriver(null)
      setSelectItem('')
      setBpbksBlocks([])
      handleCloseDialog()
      actions.resetForm()
      setStateDisabledButton(false)
    } catch (e) {
      setStateDisabledButton(false)
      setError(true)
    }
  }

  const handleSubmit = handleCreateEditTonnage
  const c = useStyles()

  // Load SPB Local aggregate blocks when completing a draft
  const loadBpbksAggregate = async (gardenTonnageId: string) => {
    setLoadingBlocks(true)
    try {
      // All SPB Local of this truck (default page size is 10), possibly across several days
      const res = await System.instance.ePlantation.spbLocal.list({ divisionId: '', date: '', gardenTonnageId, limit: 9999 })
      const spbLocals = res?.data?.response?.docs || []
      const blockMap: Record<string, { blockId: string; blockCode: string; totalJanjang: number }> = {}
      for (const spb of spbLocals) {
        for (const item of (spb.items || [])) {
          const blockId = item.block?.id || item.blockId
          const blockCode = item.block?.code || ''
          if (!blockMap[blockId]) blockMap[blockId] = { blockId, blockCode, totalJanjang: 0 }
          blockMap[blockId].totalJanjang += item.janjang || 0
        }
      }
      const blocks: GardenTonnageBlocksType[] = Object.values(blockMap).map((b) => ({
        blockId: b.blockId,
        block: { id: b.blockId, code: b.blockCode },
        totalJanjang: b.totalJanjang,
      }))
      setBpbksBlocks(blocks)
    } catch (e) {
      setBpbksBlocks([])
    }
    setLoadingBlocks(false)
  }

  useEffect(() => {
    if (initEditValue) {
      setSelectItem({
        ...selectItem,
        id: initEditValue?.item?.id,
        label: `${initEditValue?.item?.name} - ${initEditValue?.item?.serialNumber}`,
        value: initEditValue?.item?.id
      })
      if (initEditValue.status === 'draft' && initEditValue.id) {
        loadBpbksAggregate(initEditValue.id)
      } else if (initEditValue.status === 'submitted' && initEditValue.gardenTonnageBlocks?.length) {
        // Load existing blocks for submitted status
        setBpbksBlocks(initEditValue.gardenTonnageBlocks.map(b => ({
          blockId: b.block?.id || (b as any).blockId,
          block: b.block,
          totalJanjang: b.totalJanjang || 0,
        })))
      }
    } else {
      setBpbksBlocks([])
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
              <Form id={`${isEdit ? 'edit' : 'create'}-pma-form`} aria-label={'form'} noValidate>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth={true}
                      id={`poNumber`}
                      name={`poNumber`}
                      label={'No. Nota (PO/DO)'}
                      InputLabelProps={{ shrink: true }}
                      type={"text"}
                      placeholder={"Contoh : 3"}
                      value={values?.poNumber}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      required
                      disabled={Boolean(initEditValue)}
                      className={initEditValue ? c.customDisable : ''}
                      error={formikProps.touched.poNumber && Boolean(errors.poNumber)}
                      helperText={formikProps.touched.poNumber && errors.poNumber}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth={true}
                      id={`date`}
                      name={`date`}
                      label={'Tanggal'}
                      InputLabelProps={{ shrink: true }}
                      type={"text"}
                      className={c?.customDisable}
                      placeholder={"Contoh : 3"}
                      value={values?.date ? getDateTimeArrayIndo(values?.date)[1] : ''}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.date && Boolean(errors.date)}
                      helperText={
                        (formikProps.touched.date && errors.date) ||
                        (isCarriedOverDraft
                          ? `Draft dibuat ${getDateTimeArrayIndo(draftOriginalDate)[1]}; tanggal tonase akan disimpan sesuai tanggal penimbangan ini.`
                          : undefined)
                      }
                      required
                      disabled
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'organizationId'}
                      name={'organizationId'}
                      label={'Organisasi'}
                      options={orgOptions}
                      className={c?.customDisable}
                      placeholder={'Contoh: Super User'}
                      onChange={formikProps.handleChange}
                      error={formikProps.touched.organizationId && Boolean(errors.organizationId)}
                      helperText={formikProps.touched.organizationId && errors.organizationId}
                      value={values.organizationId}
                      required
                      disabled
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Autocomplete
                      id="driver"
                      freeSolo
                      onChange={(e, newVal) => {
                        formikProps.setFieldValue("driver", newVal)
                      }}
                      value={values?.driver || ''}
                      options={employeeOption
                        // @ts-ignore
                        ?.filter((r) => r?.roleCategory === "Transportasi")
                        ?.map((option: any) => option.displayValue)}
                      renderInput={(params) =>
                        <TextField {...params}
                          onChange={(e) => {
                            formikProps.setFieldValue("driver", e?.target?.value)
                          }}
                          InputProps={{
                            ...params.InputProps,
                            autoComplete: 'off',
                          }}
                          label={'Supir'}
                          disabled={Boolean(isEdit)}
                          className={(Boolean(isEdit)) ? `${c.customDisable}` : ''}
                          InputLabelProps={{ shrink: true }}
                          placeholder={"Contoh : 12345 - Dedi "}
                          onBlur={formikProps.handleBlur}
                          error={formikProps.touched.driver && Boolean(errors.driver)}
                          helperText={formikProps.touched.driver && errors.driver}
                          required />}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Autocomplete
                      disablePortal
                      id="itemId"
                      options={itemOption}
                      isOptionEqualToValue={(option, value) => option?.id === value?.id}
                      getOptionLabel={(option) => option?.label || ''}
                      onChange={(e, newVal) => {
                        formikProps.setFieldValue("itemId", newVal?.id)
                        setSelectItem(newVal)
                      }}
                      value={selectItem || null}
                      renderInput={(params: any) =>
                        <TextField {...params}
                          fullWidth={true} name={'userId'}
                          label={'No Kendaraan'}
                          InputProps={{
                            ...params.InputProps,
                            autoComplete: 'off',
                          }}
                          InputLabelProps={{ shrink: true }}
                          placeholder={"Contoh : Nama kendaraan"}
                          onBlur={formikProps.handleBlur}
                          error={formikProps.touched.itemId && Boolean(errors.itemId)}
                          helperText={formikProps.touched.itemId && errors.itemId}
                          required
                        />}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    {/* Gross Weight: tampil kecuali saat create baru yang dipilih simpan draft */}
                    {(isCompletingDraft || values.status !== 'draft') && (
                      <NumberFormat
                        customInput={TextField}
                        variant="outlined"
                        id={'grossWeight'}
                        name={'grossWeight'}
                        value={values.grossWeight}
                        decimalSeparator=","
                        thousandSeparator="."
                        label={'Berat Gross'}
                        InputLabelProps={{ shrink: true }}
                        decimalScale={2}
                        isNumericString={true}
                        autoComplete="off"
                        placeholder={"Contoh : 3"}
                        onValueChange={val => {
                          const totalJanjang = bpbksBlocks.reduce((sum, b) => sum + (b.totalJanjang || 0), 0)
                          formikProps.setFieldValue('grossWeight', val.floatValue)
                          formikProps.setFieldValue('netto', fixedTwoNum((val.floatValue || 0) - (values.tareWeight || 0)))
                          formikProps.setFieldValue('bjr', fixedTwoNum(((val.floatValue || 0) - (values.tareWeight || 0)) / (totalJanjang || 1)))
                        }}
                        onBlur={formikProps.handleBlur}
                        error={formikProps.touched.grossWeight && Boolean(errors.grossWeight)}
                        helperText={formikProps.touched.grossWeight && errors.grossWeight}
                        required
                      />
                    )}
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <NumberFormat
                      customInput={TextField}
                      variant="outlined"
                      id={'tareWeight'}
                      name={'tareWeight'}
                      value={values.tareWeight}
                      decimalSeparator=","
                      thousandSeparator="."
                      label={'Berat Tare'}
                      InputLabelProps={{ shrink: true }}
                      decimalScale={2}
                      isNumericString={true}
                      autoComplete="off"
                      placeholder={"Contoh : 3"}
                      onValueChange={val => {
                        const totalJanjang = bpbksBlocks.reduce((sum, b) => sum + (b.totalJanjang || 0), 0)
                        formikProps.setFieldValue('tareWeight', val.floatValue || 0)
                        formikProps.setFieldValue('netto', fixedTwoNum((values.grossWeight || 0) - (val?.floatValue || 0)))
                        formikProps.setFieldValue('bjr', fixedTwoNum(((values.grossWeight || 0) - (val?.floatValue || 0)) / (totalJanjang || 1)))
                      }}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.tareWeight && Boolean(errors.tareWeight)}
                      helperText={formikProps.touched.tareWeight && errors.tareWeight}
                      required
                    />
                  </Grid>
                  {(isCompletingDraft || values.status !== 'draft') && (
                    <>
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth={true}
                          id={`netto`}
                          name={`netto`}
                          label={'Berat Netto'}
                          InputLabelProps={{ shrink: true }}
                          type={"number"}
                          className={c?.customDisable}
                          placeholder={"Contoh : 2000"}
                          value={values?.netto}
                          onChange={formikProps.handleChange}
                          onBlur={formikProps.handleBlur}
                          required
                          disabled
                        />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth={true}
                          id={`janjang`}
                          name={`janjang`}
                          label={'Janjang'}
                          InputLabelProps={{ shrink: true }}
                          type={"number"}
                          className={c?.customDisable}
                          value={bpbksBlocks.reduce((sum, b) => sum + (b.totalJanjang || 0), 0)}
                          disabled
                        />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth={true}
                          id={`bjr`}
                          name={`bjr`}
                          label={'BJR'}
                          InputLabelProps={{ shrink: true }}
                          type={"number"}
                          className={c?.customDisable}
                          value={values?.bjr}
                          disabled
                        />
                      </Grid>
                    </>
                  )}
                </Grid>

                {/* Tombol Save Draft — hanya saat create baru */}
                {!initEditValue && (
                  <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                    <Button
                      variant="outlined"
                      color="warning"
                      onClick={() => {
                        formikProps.setFieldValue('status', 'draft')
                        setTimeout(() => buttonRef.current?.click(), 0)
                      }}
                    >
                      Simpan Draft
                    </Button>
                  </Box>
                )}

                {/* Blok dari SPB Local — tampil saat completing draft atau edit submitted */}
                {(isCompletingDraft || (isEdit && initEditValue?.status === 'submitted')) && (
                  <Grid container spacing={2} sx={{ mt: 2 }}>
                    <Grid item xs={12}>
                      <Typography variant="subtitle2" sx={{ mb: 1 }}>
                        Blok & Janjang {isCompletingDraft ? '(dari SPB Local)' : ''}
                      </Typography>
                      {loadingBlocks ? (
                        <CircularProgress size={20} />
                      ) : bpbksBlocks.length === 0 ? (
                        <Typography variant="body2" color="text.secondary">
                          Belum ada data blok yang terhubung ke tonase ini.
                        </Typography>
                      ) : (
                        bpbksBlocks.map((b, i) => (
                          <Paper key={i} elevation={0} sx={{ background: '#F0F0F0', borderRadius: 2, p: 2, mb: 1 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <Typography variant="body2">
                                <b>Blok:</b> {(b.block as any)?.code || b.blockId}
                              </Typography>
                              <Chip label={`${b.totalJanjang} janjang`} size="small" />
                            </Box>
                          </Paper>
                        ))
                      )}
                      {bpbksBlocks.length > 0 && (
                        <Box sx={{ mt: 1, textAlign: 'right' }}>
                          {/* <Typography variant="body2" fontWeight="bold">
                            Total Janjang: {bpbksBlocks.reduce((sum, b) => sum + (b.totalJanjang || 0), 0)}
                          </Typography> */}
                        </Box>
                      )}
                    </Grid>
                  </Grid>
                )} 

                <button type={'submit'} disabled={disabledButton} ref={buttonRef} className={'hidden'}>Submit</button>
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

export default CreateOrEditGardenTonnageDialog