import * as Yup from 'yup'
import * as _ from 'lodash'
import React, { useContext, useEffect, useRef, useState } from 'react'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import Autocomplete from '@mui/material/Autocomplete'
import CircularProgress from '@mui/material/CircularProgress'
import { ComponentProps } from '@app/model/ComponentProps'
import ConfirmationDialog from '@components/confirmation-dialog'
import { Form, Formik, FormikHelpers } from 'formik'
import { fixedTwoNum } from '@app/presentation/utils/data'
import GardenPKSTableContext, { GardenPKSTableContextType } from '../context'
import { GardenPKSFormData, GardenPKSType } from '@app/model/GardenPKS'
import Grid from '@mui/material/Grid'
import { HTTPErrorType } from '@app/model/ResponseType'
import InputAdornment from "@mui/material/InputAdornment";
import LocalizationProvider from '@mui/lab/LocalizationProvider'
import MainDialog, { MainDialogProps } from '@components/main-dialog'
import makeStyles from '@mui/styles/makeStyles'
import MobileDatePicker from '@mui/lab/MobileDatePicker'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'
import SelectBox from '@components/select-box'
import TextField from '@mui/material/TextField'
import TodayIcon from '@mui/icons-material/Today'
import { Theme } from '@mui/material/styles'
import { useItemOptionsAutoboxTwo } from '@domain/redux/e-plantation/item/hook'
import { useBlockOptions } from '@domain/redux/e-plantation/block/hook'
import { useRoleOptions } from '@domain/redux/user/role/hook'
import { useEmployeeOptions } from '@domain/redux/e-plantation/employee/hook'
import {
  usePoBoNumberOptionsByItemVehicles,
  useDecisionOptions,
  useLongStalkOptions,
  useEtcOptions,
  usePoBoNumberOptionsBySPB
} from '@domain/redux/e-plantation/garden-pks/hooks'
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import AutocompleteSingleBoxed from '@app/presentation/components/autocomplete-single-boxed'
import { useSelector } from 'react-redux'
import { RootState } from '@domain/redux/store'


const useStyles = makeStyles(() => ({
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
  initEditValue?: GardenPKSType
  openCloseState: Pick<MainDialogProps, 'openCloseState'>['openCloseState']
  callback?: () => void
}

const CreateOrEditPKSTonaseDialog: React.FC<CreateOrEditWorkForce> = ({ db, dispatch, isEdit, isDetail, initEditValue, ...props }) => {
  const statusNetwork = networkStatus()
  const buttonRef = useRef<HTMLButtonElement>(null)
  const c = useStyles()
  const { state } = useContext<GardenPKSTableContextType>(GardenPKSTableContext)
  const itemOption = useItemOptionsAutoboxTwo(state?.params?.organizationId || "")
  const netEdit1 = initEditValue ? initEditValue?.grossWeight! - initEditValue?.tareWeight! : 0
  const netEdit2 = initEditValue ? netEdit1 - (netEdit1 * initEditValue?.refraksi!) / 100 : 0
  const [selectSPBTonnagePODO, setSelectSPBTonnagePODO] = useState<any>(null)
  const [selectDriverPODO, setSelectDriverPODO] = useState<any>(null)
  const itemEdit = initEditValue?.item ? initEditValue?.item?.id : ''
  const longStalkOpt = useLongStalkOptions()
  const etcOpt = useEtcOptions()
  const initialValue: GardenPKSFormData = React.useMemo(() => ({
    spbId: initEditValue?.spb?.id || '',
    date: initEditValue?.date || state.params?.date || '',
    datePKS: initEditValue ? new Date(initEditValue?.date!) : (state.params?.date ? new Date(state.params.date) : null),
    transactionDate: initEditValue ? new Date(initEditValue?.transactionDate!) : new Date(),
    driver: initEditValue?.driver || '',
    itemId: initEditValue?.item?.id || '',
    grossWeight: initEditValue?.grossWeight || 0,
    tareWeight: initEditValue?.tareWeight || 0,
    nettoFirst: netEdit1 || 0,
    nettoSecond: netEdit2 || 0,
    abnormal: initEditValue?.abnormal || 0,
    decision: initEditValue?.decision || '',
    etc: initEditValue?.etc || '',
    halfRipe: initEditValue?.halfRipe || 0,
    jangkos: initEditValue?.jangkos || 0,
    janjang: initEditValue?.janjang || 0,
    bjr: initEditValue?.bjr || 0,
    lateRipe: initEditValue?.lateRipe || 0,
    longStalk: initEditValue?.longStalk || '',
    dura: initEditValue?.dura || 0,
    total: initEditValue?.total || 0,
    fruitReturned: initEditValue?.fruitReturned || 0,
    peram: initEditValue?.peram || 0,
    raw: initEditValue?.raw || 0,
    refraksi: initEditValue?.refraksi || 0,
    refraksiKg: initEditValue?.refraksiKg || 0,
    rottenLooseFruit: initEditValue?.rottenLooseFruit || 0,
    rubbish: initEditValue?.rubbish || 0,
    tenera: initEditValue?.tenera || 0
  }), [initEditValue, state.params?.date, netEdit1, netEdit2])
  const validationSchema = Yup.object({
    spbId: Yup.string().required('No. Nota (PO/DO) SPB tidak boleh kosong'),
    date: Yup.mixed().nullable().test('date-required', 'Tanggal tidak boleh kosong', function() {
      return Boolean(state.params?.date || initEditValue?.date)
    }),
    transactionDate: Yup.date().nullable().required('Tanggal Transaksi tidak boleh kosong'),
    driver: Yup.string().required('Supir tidak boleh kosong'),
    itemId: Yup.string().required('No kendaraan tidak boleh kosong'),
    decision: Yup.string().required('Keputusan tidak boleh kosong'),
    grossWeight: Yup.number().when('decision', {
      is: (value: string | undefined | any) => value === 'Ditolak',
      then: Yup.number().notRequired(),
      otherwise: Yup.number().required('Berat Groos tidak boleh kosong').typeError("Berat Gross tidak boleh kosong").min(0, "Berat Gross tidak boleh kurang dari 0").nullable()
    }),
    tareWeight: Yup.number().when('decision', {
      is: (value: string | undefined | any) => value === 'Ditolak',
      then: Yup.number().notRequired(),
      otherwise: Yup.number().required('Berat Tare tidak boleh kosong').typeError("Berat Tare tidak boleh kosong").min(0, "Berat Tare tidak boleh kurang dari 0").nullable()
    }).test('Max', 'Berat Tare Harus kurang dari atau sama dengan Berat Gross', (value, ctx) => value! <= ctx.parent.grossWeight),
    nettoFirst: Yup.number().when('decision', {
      is: (value: string | undefined | any) => value === 'Ditolak',
      then: Yup.number().notRequired(),
      otherwise: Yup.number().required('Netto 1 tidak boleh kosong').typeError("Netto 1 tidak boleh kosong").min(0, "Netto 1 tidak boleh kurang dari 0").nullable()
    }),
    refraksi: Yup.number().when('decision', {
      is: (value: string | undefined | any) => value === 'Ditolak',
      then: Yup.number().notRequired(),
      otherwise: Yup.number().required('Refraksi tidak boleh kosong').typeError("Refraksi tidak boleh kosong").min(0, "Refraksi tidak boleh kurang dari 0").nullable()
    }).test("Max", "Refraksi tidak boleh lebih dari sama dengan 100%", (value) => value! <= 100),
    nettoSecond: Yup.number().when('decision', {
      is: (value: string | undefined | any) => value === 'Ditolak',
      then: Yup.number().notRequired(),
      otherwise: Yup.number().required('Netto 2 tidak boleh kosong').typeError("Netto 2 tidak boleh kosong").min(0, "Netto 2 tidak boleh kurang dari 0").nullable()
    }),
    janjang: Yup.number().when('decision', {
      is: (value: string | undefined | any) => value === 'Ditolak',
      then: Yup.number().notRequired(),
      otherwise: Yup.number().required('Janjang tidak boleh kosong').typeError("Janjang tidak boleh kosong").min(0, "Janjang tidak boleh kurang dari 0").nullable()
    }),
    bjr: Yup.number().when('decision', {
      is: (value: string | undefined | any) => value === 'Ditolak',
      then: Yup.number().notRequired(),
      otherwise: Yup.number().required('BJR tidak boleh kosong').typeError("BJR tidak boleh kosong").min(0, "BJR tidak boleh kurang dari 0").nullable()
    }),    
    tenera: Yup.number().when('decision', {
      is: (value: string | undefined | any) => value === 'Ditolak',
      then: Yup.number().notRequired(),
      otherwise: Yup.number().required('Tenera tidak boleh kosong').typeError("Tenera tidak boleh kosong").min(0, "Tenera tidak boleh kurang dari 0").nullable()
    }),
    dura: Yup.number().when('decision', {
      is: (value: string | undefined | any) => value === 'Ditolak',
      then: Yup.number().notRequired(),
      otherwise: Yup.number().required('Dura tidak boleh kosong').typeError("Dura tidak boleh kosong").min(0, "Dura tidak boleh kurang dari 0").nullable()
    }),
    total: Yup.number().when('decision', {
      is: (value: string | undefined | any) => value === 'Ditolak',
      then: Yup.number().notRequired(),
      otherwise: Yup.number().required('Total tidak boleh kosong').typeError("Total tidak boleh kosong").min(0, 'Total tidak boleh kurang dari 0').nullable()
    }),
    halfRipe: Yup.number().when('decision', {
      is: (value: string | undefined | any) => value === 'Ditolak',
      then: Yup.number().notRequired(),
      otherwise: Yup.number().required('Mengkal tidak boleh kosong').typeError("Mengkal tidak boleh kosong").min(0, "Mengkal tidak boleh kurang dari 0").nullable()
    }),
    raw: Yup.number().when('decision', {
      is: (value: string | undefined | any) => value === 'Ditolak',
      then: Yup.number().notRequired(),
      otherwise: Yup.number().required('Mentah tidak boleh kosong').typeError("Mentah tidak boleh kosong").min(0, "Mentah tidak boleh dari 0").nullable()
    }),
    abnormal: Yup.number().when('decision', {
      is: (value: string | undefined | any) => value === 'Ditolak',
      then: Yup.number().notRequired(),
      otherwise: Yup.number().required('Abnormal tidak boleh kosong').typeError("Abnormal tidak boleh kosong").min(0, "Abnormal tidak boleh kurang dari 0").nullable()
    }),
    peram: Yup.number().when('decision', {
      is: (value: string | undefined | any) => value === 'Ditolak',
      then: Yup.number().notRequired(),
      otherwise: Yup.number().required('Peram tidak boleh kosong').typeError("Peram tidak boleh kosong").min(0, "Peram tidak boleh kurang dari 0").nullable()
    }),
    jangkos: Yup.number().when('decision', {
      is: (value: string | undefined | any) => value === 'Ditolak',
      then: Yup.number().notRequired(),
      otherwise: Yup.number().required('Jangkos tidak boleh kosong').typeError("Jangkos tidak boleh kosong").nullable()
    }),
    rottenLooseFruit: Yup.number().when('decision', {
      is: (value: string | undefined | any) => value === 'Ditolak',
      then: Yup.number().notRequired(),
      otherwise: Yup.number().required('Brondolan Busuk tidak boleh kosong').typeError("Brondolan Busuk tidak boleh kosong").min(0, "Brondolan Busuk tidak boleh kurang dari 0").nullable()
    }),
    rubbish: Yup.number().when('decision', {
      is: (value: string | undefined | any) => value === 'Ditolak',
      then: Yup.number().notRequired(),
      otherwise: Yup.number().required('Sampah tidak boleh kosong').typeError("Sampah tidak boleh kosong").min(0, "Sampah tidak boleh kurang dari 0").nullable()
    }),
    lateRipe: Yup.number().when('decision', {
      is: (value: string | undefined | any) => value === 'Ditolak',
      then: Yup.number().notRequired(),
      otherwise: Yup.number().required('Lewat Matang tidak boleh kosong').typeError("Lewat Matang tidak boleh kosong").min(0, "Lewat Matang tidak boleh kurang dari 0").nullable()
    }),
    longStalk: Yup.string().when('decision', {
      is: (value: string | undefined | any) => value === 'Ditolak',
      then: Yup.string().notRequired(),
      otherwise: Yup.string().required('Tangkai Panjang tidak boleh kosong').typeError("Tangkai Panjang tidak boleh kosong").nullable()
    }),
    etc: Yup.string().when('decision', {
      is: (value: string | undefined | any) => value === 'Ditolak',
      then: Yup.string().notRequired(),
      otherwise: Yup.string().required('Lain-lain tidak boleh kosong').typeError("Lain-lain tidak boleh kosong").nullable()
    }),
    fruitReturned: Yup.number().when('decision', {
      is: (value: string | undefined | any) => value === 'Ditolak',
      then: Yup.number().notRequired(),
      otherwise: Yup.number().required('Buah dipulangkan tidak boleh kosong').typeError("Buah dipulangkan tidak boleh kosong").min(0, "Buah dipulangkan tidak boleh kurang dari 0").nullable()
    })
  })

  const openCloseState = props.openCloseState
  const [open, setOpenDialog] = openCloseState
  const title = isEdit ? 'Ubah Tonase PKS' : 'Tambah Tonase PKS'
  const submitButtonLabel = title
  const [success, setSuccess] = React.useState(false)
  const [error, setError] = React.useState(false)
  const createError: HTTPErrorType = db.ePlantation.gardenPKS.createStatus.error
  const editError: HTTPErrorType = db.ePlantation.gardenPKS.updateStatus.error
  const castDate = !state?.params?.date ? '' : state.params?.date?.split('-')
  const dateIndexOne = _.toNumber(castDate[1]) < 10 ? `0${castDate[1]}` : `${castDate[1]}`
  const transFormDataDate = `${castDate[0]}-${dateIndexOne}-${castDate[2]}`
  const decisionOpt = useDecisionOptions()
  const [stateVehicle, setStateVehicle] = React.useState<any>(null)
  const spbOptionsArgs = React.useMemo(() => ({
    organizationId: state?.params?.organizationId,
    itemId: stateVehicle?.value
  }), [state?.params?.organizationId, stateVehicle?.value])
  const poBoNumberOptionsSPB = usePoBoNumberOptionsBySPB(spbOptionsArgs)
  const loadingSPG = useSelector((state: RootState) => state?.ePlantation?.spb?.spbList?.loading)
  const loadingItem = useSelector((state: RootState) => state?.ePlantation?.item?.itemList?.loading)
  const handleCloseDialog = () => {
    setOpenDialog(false)
    if (!isEdit) {
      setStateVehicle('')
      setSelectSPBTonnagePODO(null)
      setSelectDriverPODO(null)
    }
    dispatch.ePlantation.gardenPKS.clearStateCreateGardenPKS()
    dispatch.ePlantation.gardenPKS.clearStateUpdateGardenPKS()
  }


  const payloadDefault: GardenPKSFormData = {
    itemId: '',
    grossWeight: 0,
    tareWeight: 0,
    nettoFirst: 0,
    nettoSecond: 0,
    refraksi: 0,
    refraksiKg: 0,
    janjang: 0,
    bjr: 0,
    tenera: 0,
    dura: 0,
    total: 0,
    halfRipe: 0,
    raw: 0,
    abnormal: 0,
    peram: 0,
    jangkos: 0,
    rottenLooseFruit: 0,
    rubbish: 0,
    lateRipe: 0,
    longStalk: '',
    fruitReturned: 0,
    etc: ''
  }

  const handleCreatePKSTonnase = async (values: GardenPKSFormData, actions: FormikHelpers<GardenPKSFormData>) => {
    try {
      let payload = {}
      if (values.decision === 'Diterima') {
        payload = {
          ...payloadDefault,
          ['organizationId']: state?.params?.organizationId,
          ['spbId']: values.spbId || selectSPBTonnagePODO?.id,
          ['date']: transFormDataDate,
          ['transactionDate']: values.transactionDate?.toJSON().split("T")[0],
          ['driver']: values.driver,
          ['itemId']: values.itemId || stateVehicle?.id,
          ['decision']: values.decision,
          ['grossWeight']: values.grossWeight,
          ['tareWeight']: values.tareWeight,
          ['nettoFirst']: values.nettoFirst,
          ['nettoSecond']: values.nettoSecond,
          ['refraksi']: values.refraksi,
          ['refraksiKg']: values.refraksiKg,
          ['janjang']: values.janjang,
          ['bjr']: values.bjr,
          ['tenera']: values.tenera,
          ['dura']: values.dura,
          ['total']: values.total,
          ['halfRipe']: values.halfRipe,
          ['raw']: values.raw,
          ['abnormal']: values.abnormal,
          ['peram']: values.peram,
          ['jangkos']: values.jangkos,
          ['rottenLooseFruit']: values.rottenLooseFruit,
          ['rubbish']: values.rubbish,
          ['lateRipe']: values.lateRipe,
          ['longStalk']: values.longStalk,
          ['fruitReturned']: values.fruitReturned,
          ['etc']: values.etc,
        }
      } else if (values.decision === 'Ditolak') {
        payload = {
          ...payloadDefault,
          ['spbId']: values.spbId || selectSPBTonnagePODO?.id,
          ['organizationId']: state?.params?.organizationId || '',
          ['date']: transFormDataDate,
          ['transactionDate']: values.transactionDate?.toJSON().split("T")[0],
          ['driver']: values.driver,
          ['itemId']: values.itemId || stateVehicle?.id,
          ['decision']: values.decision,
        }
      }
      await dispatch.ePlantation.gardenPKS.createGardenPKS(payload).unwrap()
      await dispatch.ePlantation.gardenPKS.getGardenPKSPaging({
        organizationId: state?.params?.organizationId,
        date: transFormDataDate,
        page: state?.params?.page || 1,
        limit: state?.params?.limit || 10,
        sort: state?.params?.sort,
      }).unwrap()
      handleCloseDialog()
      setSuccess(true)
      actions.resetForm()
    } catch (e) {
      setError(true)
    }
  }

  const handleEditPKSTonnase = async (values: GardenPKSFormData, actions: FormikHelpers<GardenPKSFormData>) => {
    try {
      const date = values?.datePKS?.toJSON().split("T")[0]
      let payload = {}
      if (values.decision === 'Diterima') {
        payload = {
          ...payloadDefault,
          ['organizationId']: state?.params?.organizationId,
          ['spbId']: values.spbId || selectSPBTonnagePODO?.id,
          ['date']: date,
          ['transactionDate']: values.transactionDate?.toJSON().split("T")[0],
          ['driver']: values.driver,
          ['itemId']: values?.itemId,
          ['decision']: values.decision,
          ['grossWeight']: values.grossWeight,
          ['tareWeight']: values.tareWeight,
          ['nettoFirst']: values.nettoFirst,
          ['nettoSecond']: values.nettoSecond,
          ['refraksi']: values.refraksi,
          ['refraksiKg']: values.refraksiKg,
          ['janjang']: values.janjang,
          ['bjr']: values.bjr,
          ['tenera']: values.tenera,
          ['dura']: values.dura,
          ['total']: values.total,
          ['halfRipe']: values.halfRipe,
          ['raw']: values.raw,
          ['abnormal']: values.abnormal,
          ['peram']: values.peram,
          ['jangkos']: values.jangkos,
          ['rottenLooseFruit']: values.rottenLooseFruit,
          ['rubbish']: values.rubbish,
          ['lateRipe']: values.lateRipe,
          ['longStalk']: values.longStalk,
          ['fruitReturned']: values.fruitReturned,
          ['etc']: values.etc,
        }
      } else if (values.decision === 'Ditolak') {
        payload = {
          ['organizationId']: state?.params?.organizationId || '',
          ['spbId']: values.spbId || selectSPBTonnagePODO?.id,
          ['date']: date,
          ['transactionDate']: values.transactionDate?.toJSON().split("T")[0],
          ['driver']: values.driver,
          ['itemId']: values?.itemId,
          ['decision']: values.decision,
          ['longStalk']: null,
          ['etc']: null,
        }
      }
      await dispatch.ePlantation.gardenPKS.updateGardenPKS({ ...payload, id: initEditValue?.id! }).unwrap()
      if (props.callback) props.callback
      handleCloseDialog()
      setSuccess(true)
      actions.resetForm()
    } catch (e) {
      setError(true)
    }
  }

  const handleSubmit = isEdit ? handleEditPKSTonnase : handleCreatePKSTonnase

  useEffect(() => {
    if (initEditValue) {
      setStateVehicle({
        ...stateVehicle,
        id: initEditValue?.item?.id,
        value: initEditValue?.item?.id,
        displayValue: `${initEditValue?.item?.name} - ${initEditValue?.item?.serialNumber}`,
      })
      setSelectSPBTonnagePODO({
        ...selectSPBTonnagePODO,
        id: initEditValue?.spb?.id,
        value: initEditValue?.spb?.id,
        displayValue: initEditValue?.spb?.po?.poNumber
      })
      setSelectDriverPODO(initEditValue?.spb?.driver)
      dispatch?.ePlantation?.spb?.getSPBList({ organizationId: state?.params?.organizationId })
    }
  }, [initEditValue])

  return (
    <>
      <Formik
        initialValues={initialValue}
        onSubmit={handleSubmit}
        validationSchema={validationSchema}
        enableReinitialize={isEdit}
      >
        {({ values, errors, ...formikProps }) => {
          const isBaseFieldsFilled = Boolean(values.itemId && values.spbId && values.driver && values.transactionDate && values.decision)
          const isFormValid = isBaseFieldsFilled && (
            values.decision === 'Ditolak' ||
            (values.decision === 'Diterima' && Boolean(
              values.grossWeight && values.tareWeight && values.refraksi !== undefined &&
              values.janjang && values.tenera !== undefined && values.dura !== undefined &&
              values.total !== undefined && values.halfRipe !== undefined && values.raw !== undefined &&
              values.abnormal !== undefined && values.peram !== undefined && values.jangkos !== undefined &&
              values.rottenLooseFruit !== undefined && values.rubbish !== undefined &&
              values.lateRipe !== undefined && values.longStalk && values.etc &&
              values.fruitReturned !== undefined
            ))
          )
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
                disabled: formikProps.isSubmitting || !isFormValid,
                startIcon: formikProps.isSubmitting ? <CircularProgress size={20} /> : <></>
              }}
            >

              <Form id={`${isEdit ? 'edit' : 'create'} - pks - form`} aria-label={'form'} noValidate>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={12}>
                    <b>Informasi Umum</b>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <AutocompleteSingleBoxed
                      id="itemId"
                      name={"itemId"}
                      loading={loadingItem}
                      label={'Nomor Kendaraan'}
                      placeholder={"Pilih Kendaraan"}
                      isOptionEqualToValue={(option, value) => option.id === value?.id}
                      getOptionLabel={(option) => option.displayValue || ""}
                      required
                      onBlur={formikProps.handleBlur}
                      options={itemOption}
                      onChange={(event, newVal) => {
                        formikProps.setFieldValue("itemId", newVal?.id)
                        setStateVehicle(newVal)
                        setSelectSPBTonnagePODO(null)
                      }}
                      value={stateVehicle}
                      fullWidth
                      error={formikProps.touched.itemId && Boolean(errors.itemId)}
                      helperText={formikProps.touched.itemId && errors.itemId}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <AutocompleteSingleBoxed
                      id="spbId"
                      name={"spbId"}
                      loading={loadingSPG}
                      label={'No. Nota (PO/DO) SPB'}
                      placeholder={"Pilih No. Nota (PO/DO)"}
                      isOptionEqualToValue={(option, value) => option.id === value?.id}
                      getOptionLabel={(option) => option.displayValue || ""}
                      required
                      onBlur={formikProps.handleBlur}
                      options={poBoNumberOptionsSPB}
                      onChange={(event, newVal) => {
                        const v = newVal?.val as string;
                        formikProps.setValues({
                          ...values,
                          spbId: newVal?.id,
                          driver: newVal?.driver
                        })
                        setSelectSPBTonnagePODO(newVal)
                        setSelectDriverPODO(newVal?.driver)
                      }}
                      value={selectSPBTonnagePODO}
                      fullWidth
                      error={formikProps.touched.spbId && Boolean(errors.spbId)}
                      helperText={formikProps.touched.spbId && errors.spbId}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      name={`driver`}
                      label={'Supir'}
                      InputLabelProps={{ shrink: true }}
                      className={c?.customDisable}
                      placeholder={'Contoh: Super User'}
                      value={values.driver || selectDriverPODO || ''}
                      onChange={formikProps.handleChange}
                      error={formikProps.touched.driver && Boolean(errors.driver)}
                      helperText={formikProps.touched.driver && errors.driver}
                      required
                      disabled
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                      <MobileDatePicker
                        label="Tanggal Timbang Kebun"
                        value={isEdit ? values.datePKS : (state.params?.date ? new Date(state.params.date) : null)}
                        onChange={formikProps.handleChange}
                        disabled
                        inputFormat="dd/MM/yyyy"
                        renderInput={(params) => <TextField
                          className={c.customDisable}
                          name="date" {...params}
                          placeholder={'Pilih Tanggal'}
                          required
                          helperText={
                            formikProps.touched.date && errors.date
                          }
                          InputProps={{
                            ...params.InputProps,
                            endAdornment: (
                              <InputAdornment position={'end'}>
                                <TodayIcon />
                              </InputAdornment>
                            )
                          }}
                          InputLabelProps={{ shrink: true }}
                          onBlur={formikProps.handleChange}
                          error={
                            formikProps.touched.date && Boolean(errors.date)
                          }
                        />}
                      />
                    </LocalizationProvider>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                      <MobileDatePicker
                        label="Tanggal Timbang PKS"
                        value={values.transactionDate}
                        onChange={(newValue) => {
                          formikProps.setFieldValue('transactionDate', newValue)
                        }}
                        inputFormat="dd/MM/yyyy"
                        renderInput={(params) => <TextField
                          name="transactionDate" {...params}
                          placeholder={'Pilih Tanggal'}
                          required
                          helperText={
                            formikProps.touched.transactionDate && errors.transactionDate
                          }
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
                            formikProps.touched.transactionDate && Boolean(errors.transactionDate)
                          }
                        />}
                      />
                    </LocalizationProvider>
                  </Grid>
                  <Grid item xs={12} md={12}>
                    <SelectBox
                      id={'decision'}
                      name={'decision'}
                      label={'Keputusan'}
                      options={decisionOpt}
                      placeholder={'Pilih Keputusan'}
                      onChange={formikProps.handleChange}
                      error={formikProps.touched.decision && Boolean(errors.decision)}
                      helperText={formikProps.touched.decision && errors.decision}
                      value={values.decision}
                      required
                    />
                  </Grid>
                  {
                    values.decision === 'Diterima' && (
                      <Grid item xs={12} md={12}>
                        <b>Berat</b>
                      </Grid>
                    )
                  }
                  {
                    values.decision === 'Diterima' && (
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth={true}
                          id={`grossWeight`}
                          name={`grossWeight`}
                          label={'Berat Gross'}
                          InputLabelProps={{ shrink: true }}
                          type={"number"}
                          placeholder={"Contoh : 2000"}
                          value={values.decision === 'Diterima' ? fixedTwoNum(values.grossWeight || 0) : 0}
                          onChange={(e) => {
                            const v: any = values?.decision === "Diterima" ? e.target.value : 0
                            const netto1 = fixedTwoNum((v || 0) - (values?.tareWeight || 0))
                            const refraksiPercent = fixedTwoNum(((values.refraksiKg || 0) / netto1) * 100)
                            const netto2 = fixedTwoNum(netto1 - (values.refraksiKg || 0))
                            const dataBJR = fixedTwoNum((netto1)/((!values.janjang || values.janjang === 0) ? 1 : values.janjang))
                            formikProps.setValues({
                              ...values,
                              grossWeight: v,
                              nettoFirst: values?.decision === "Diterima" ? netto1 : 0,
                              refraksi: refraksiPercent,
                              nettoSecond: netto2,
                              bjr: dataBJR
                            })
                          }}
                          onBlur={formikProps.handleBlur}
                          error={formikProps.touched.grossWeight && Boolean(errors.grossWeight)}
                          helperText={formikProps.touched.grossWeight && errors.grossWeight}
                          required
                          // @ts-ignore
                          onWheel={event => event.target.blur()}
                        />
                      </Grid>
                    )
                  }
                  {
                    values.decision === 'Diterima' && (
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth={true}
                          id={`tareWeight`}
                          name={`tareWeight`}
                          label={'Berat Tare'}
                          InputLabelProps={{ shrink: true }}
                          type={"number"}
                          placeholder={"Contoh : 2000"}
                          onChange={(e) => {
                            const val: any = values?.decision === "Diterima" ? e.target.value : 0
                            const netto1 = fixedTwoNum((values?.grossWeight || 0) - (val || 0))
                            const refraksiPercent = fixedTwoNum(((values.refraksiKg || 0) / netto1) * 100)
                            const netto2 = fixedTwoNum(netto1 - (values.refraksiKg || 0))
                            const dataBJR = fixedTwoNum((netto1)/((!values.janjang || values.janjang === 0) ? 1 : values.janjang))
                            formikProps.setValues({
                              ...values,
                              tareWeight: val,
                              nettoFirst: netto1,
                              refraksi: refraksiPercent,
                              nettoSecond: netto2,
                              bjr: dataBJR
                            })
                          }}
                          value={values.decision === 'Diterima' ? fixedTwoNum(values.tareWeight || 0) : 0}
                          onBlur={formikProps.handleBlur}
                          error={formikProps.touched.tareWeight && Boolean(errors.tareWeight)}
                          helperText={formikProps.touched.tareWeight && errors.tareWeight}
                          required
                          // @ts-ignore
                          onWheel={event => event.target.blur()}
                        />
                      </Grid>
                    )
                  }
                  {
                    values.decision === 'Diterima' && (
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth={true}
                          id={`nettoFirst`}
                          name={`nettoFirst`}
                          label={'Netto 1'}
                          InputLabelProps={{ shrink: true }}
                          type={"number"}
                          className={c?.customDisable}
                          placeholder={"Contoh : 2000"}
                          value={values.decision === 'Diterima' ? fixedTwoNum(values?.nettoFirst || 0) : 0}
                          onChange={formikProps.handleChange}
                          onBlur={formikProps.handleBlur}
                          error={formikProps.touched.nettoFirst && Boolean(errors.nettoFirst)}
                          helperText={formikProps.touched.nettoFirst && errors.nettoFirst}
                          required
                          disabled
                        />
                      </Grid>
                    )
                  }
                  {
                    values.decision === 'Diterima' && (
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth={true}
                          id={`refraksiKg`}
                          name={`refraksiKg`}
                          label={'Refraksi (Kg)'}
                          InputLabelProps={{ shrink: true }}
                          type={"number"}
                          placeholder={"Contoh : 2000"}
                          value={values.decision === 'Diterima' ? fixedTwoNum(values?.refraksiKg || 0) : 0}
                          onChange={(e) => {
                            const v: any = values?.decision === "Diterima" ? e.target.value : 0
                            const netto1 = fixedTwoNum((values?.grossWeight || 0) - (values?.tareWeight || 0))
                            const refraksiPercent = fixedTwoNum((((v || 0) / netto1) * 100))
                            const netto2 = fixedTwoNum(netto1 - (v || 0))
                            formikProps.setValues({
                              ...values,
                              refraksiKg: v,
                              refraksi: refraksiPercent,
                              nettoSecond: netto2
                            })
                          }}
                          onBlur={formikProps.handleBlur}
                          error={formikProps.touched.refraksiKg && Boolean(errors.refraksiKg)}
                          helperText={formikProps.touched.refraksiKg && errors.refraksiKg}
                          required
                          // @ts-ignore
                          onWheel={event => event.target.blur()}
                        />
                      </Grid>
                    )
                  }
                  {
                    values.decision === 'Diterima' && (
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth={true}
                          id={`refraksi`}
                          name={`refraksi`}
                          label={'Refraksi (%)'}
                          InputLabelProps={{ shrink: true }}
                          type={"number"}
                          placeholder={"Contoh : 2000"}
                          value={values.decision === 'Diterima' ? fixedTwoNum(values.refraksi || 0) : 0}
                          onChange={formikProps.handleChange}
                          onBlur={formikProps.handleBlur}
                          error={formikProps.touched.refraksi && Boolean(errors.refraksi)}
                          helperText={formikProps.touched.refraksi && errors.refraksi}
                          required
                          className={c?.customDisable}
                          disabled
                          // @ts-ignore
                          onWheel={event => event.target.blur()}
                        />
                      </Grid>
                    )
                  }
                  {
                    values.decision === 'Diterima' && (
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth={true}
                          id={`nettoSecond`}
                          name={`nettoSecond`}
                          label={'Netto 2'}
                          InputLabelProps={{ shrink: true }}
                          type={"number"}
                          className={c?.customDisable}
                          placeholder={"Contoh : 2000"}
                          value={values.decision === 'Diterima' ? fixedTwoNum(values.nettoSecond || 0) : 0}
                          onChange={formikProps.handleChange}
                          onBlur={formikProps.handleBlur}
                          error={formikProps.touched.nettoSecond && Boolean(errors.nettoSecond)}
                          helperText={formikProps.touched.nettoSecond && errors.nettoSecond}
                          required
                          disabled
                        />
                      </Grid>
                    )
                  }
                  {
                    values.decision === 'Diterima' && (
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth={true}
                          id={`janjang`}
                          name={`janjang`}
                          label={'janjang'}
                          InputLabelProps={{ shrink: true }}
                          type={"number"}
                          placeholder={"Contoh : 2000"}
                          value={values.decision === 'Diterima' ? fixedTwoNum(values.janjang || 0) : '0'}
                          onChange={(event) => { 
                            const v = event?.target?.value as string;
                            formikProps?.setFieldValue("janjang", _.parseInt(v))
                            const dataBJR = (v === '' || !v) ? 0 : (!values.nettoFirst ? 0 : values.nettoFirst / _.parseInt(v || '1'))
                            formikProps.setFieldValue("bjr", dataBJR)
                          }}
                          onBlur={formikProps.handleBlur}
                          disabled={!Boolean(values?.nettoFirst)}
                          className={!Boolean(values?.nettoFirst) ? c?.customDisable : ''}
                          error={formikProps.touched.janjang && Boolean(errors.janjang)}
                          helperText={formikProps.touched.janjang && errors.janjang}
                          required
                        />
                      </Grid>
                    )
                  }
                  {
                    values.decision === 'Diterima' && (
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth={true}
                          id={`bjr`}
                          name={`bjr`}
                          label={'BJR'}
                          InputLabelProps={{ shrink: true }}
                          type={"number"}
                          className={c?.customDisable}
                          placeholder={"Contoh : 2000"}
                          value={values.decision === 'Diterima' ? fixedTwoNum(values.bjr || 0) : 0}
                          onChange={formikProps.handleChange}
                          onBlur={formikProps.handleBlur}
                          error={formikProps.touched.bjr && Boolean(errors.bjr)}
                          helperText={formikProps.touched.bjr && errors.bjr}
                          required
                          disabled
                        />
                      </Grid>
                    )
                  }
                  {
                    values.decision === 'Diterima' && (
                      <Grid item xs={12} md={12}>
                        <b>Kualitas</b>
                      </Grid>
                    )
                  }
                  {
                    values.decision === 'Diterima' && (
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth={true}
                          id={`tenera`}
                          name={`tenera`}
                          label={'Tenera (jjg)'}
                          InputLabelProps={{ shrink: true }}
                          type={"number"}
                          placeholder={"Contoh : 2"}
                          value={values.decision === 'Diterima' ? values?.tenera : 0}
                          onChange={(e) => {
                            const v: any = values?.decision === "Diterima" ? parseInt(e.target.value) : 0
                            formikProps.setFieldValue('tenera', v)
                          }}
                          onBlur={formikProps.handleBlur}
                          error={formikProps.touched.tenera && Boolean(errors.tenera)}
                          helperText={formikProps.touched.tenera && errors.tenera}
                          required
                          // @ts-ignore
                          onWheel={event => event.target.blur()}
                        />
                      </Grid>

                    )
                  }
                  {
                    values.decision === 'Diterima' && (
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth={true}
                          id={`dura`}
                          name={`dura`}
                          label={'Dura (jjg)'}
                          InputLabelProps={{ shrink: true }}
                          type={"number"}
                          placeholder={"Contoh : 2"}
                          value={values.decision === 'Diterima' ? values?.dura : 0}
                          onChange={(e) => {
                            const v: any = values?.decision === "Diterima" ? parseInt(e.target.value) : 0
                            formikProps.setFieldValue('dura', v)
                          }}
                          onBlur={formikProps.handleBlur}
                          error={formikProps.touched.dura && Boolean(errors.dura)}
                          helperText={formikProps.touched.dura && errors.dura}
                          required
                          // @ts-ignore
                          onWheel={event => event.target.blur()}
                        />
                      </Grid>
                    )
                  }
                  {
                    values.decision === 'Diterima' && (
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth={true}
                          id={`total`}
                          name={`total`}
                          label={'Total (jjg)'}
                          InputLabelProps={{ shrink: true }}
                          type={"number"}
                          placeholder={"Contoh : 2"}
                          value={values.decision === 'Diterima' ? values?.total : 0}
                          onChange={(e) => {
                            const v: any = values?.decision === "Diterima" ? parseInt(e.target.value) : 0
                            formikProps.setFieldValue('total', v)
                          }}
                          onBlur={formikProps.handleBlur}
                          error={formikProps.touched.total && Boolean(errors.total)}
                          helperText={formikProps.touched.total && errors.total}
                          required
                          // @ts-ignore
                          onWheel={event => event.target.blur()}
                        />
                      </Grid>
                    )
                  }
                  {
                    values.decision === 'Diterima' && (
                      <Grid item xs={12} md={12}>
                        <b>TBS Retur</b>
                      </Grid>
                    )
                  }
                  {
                    values.decision === 'Diterima' && (
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth={true}
                          id={`halfRipe`}
                          name={`halfRipe`}
                          label={'Mengkal (jjg)'}
                          InputLabelProps={{ shrink: true }}
                          type={"number"}
                          placeholder={"Contoh : 2"}
                          value={values.decision === 'Diterima' ? values.halfRipe : 0}
                          onChange={(e) => {
                            const v: any = values?.decision === "Diterima" ? parseInt(e.target.value) : 0
                            formikProps.setFieldValue('halfRipe', v)
                          }}
                          onBlur={formikProps.handleBlur}
                          error={formikProps.touched.halfRipe && Boolean(errors.halfRipe)}
                          helperText={formikProps.touched.halfRipe && errors.halfRipe}
                          required
                          // @ts-ignore
                          onWheel={event => event.target.blur()}
                        />
                      </Grid>
                    )
                  }
                  {
                    values.decision === 'Diterima' && (
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth={true}
                          id={`raw`}
                          name={`raw`}
                          label={'Mentah (jjg)'}
                          InputLabelProps={{ shrink: true }}
                          type={"number"}
                          placeholder={"Contoh : 2"}
                          value={values.decision === 'Diterima' ? values?.raw : 0}
                          onChange={(e) => {
                            const v: any = values?.decision === "Diterima" ? parseInt(e.target.value) : 0
                            formikProps.setFieldValue('raw', v)
                          }}
                          onBlur={formikProps.handleBlur}
                          error={formikProps.touched.raw && Boolean(errors.raw)}
                          helperText={formikProps.touched.raw && errors.raw}
                          required
                          // @ts-ignore
                          onWheel={event => event.target.blur()}
                        />
                      </Grid>
                    )
                  }
                  {
                    values.decision === 'Diterima' && (
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth={true}
                          id={`abnormal`}
                          name={`abnormal`}
                          label={'Abnormal (jjg)'}
                          InputLabelProps={{ shrink: true }}
                          type={"number"}
                          placeholder={"Contoh : 2"}
                          value={values.decision === 'Diterima' ? values?.abnormal : 0}
                          onChange={(e) => {
                            const v: any = values?.decision === "Diterima" ? parseInt(e.target.value) : 0
                            formikProps.setFieldValue('abnormal', v)
                          }}
                          onBlur={formikProps.handleBlur}
                          error={formikProps.touched.abnormal && Boolean(errors.abnormal)}
                          helperText={formikProps.touched.abnormal && errors.abnormal}
                          required
                          // @ts-ignore
                          onWheel={event => event.target.blur()}
                        />
                      </Grid>
                    )
                  }
                  {
                    values.decision === 'Diterima' && (
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth={true}
                          id={`peram`}
                          name={`peram`}
                          label={'Peram (jjg)'}
                          InputLabelProps={{ shrink: true }}
                          type={"number"}
                          placeholder={"Contoh : 2"}
                          value={values.decision === 'Diterima' ? values?.peram : 0}
                          onChange={(e) => {
                            const v: any = values?.decision === "Diterima" ? parseInt(e.target.value) : 0
                            formikProps.setFieldValue('peram', v)
                          }}
                          onBlur={formikProps.handleBlur}
                          error={formikProps.touched.peram && Boolean(errors.peram)}
                          helperText={formikProps.touched.peram && errors.peram}
                          required
                          // @ts-ignore
                          onWheel={event => event.target.blur()}
                        />
                      </Grid>
                    )
                  }
                  {
                    values.decision === 'Diterima' && (
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth={true}
                          id={`jangkos`}
                          name={`jangkos`}
                          label={'Jangkos (jjg)'}
                          InputLabelProps={{ shrink: true }}
                          type={"number"}
                          placeholder={"Contoh : 2"}
                          value={values.decision === 'Diterima' ? values?.jangkos : 0}
                          onChange={(e) => {
                            const v: any = values?.decision === "Diterima" ? parseInt(e.target.value) : 0
                            formikProps.setFieldValue('jangkos', v)
                          }}
                          onBlur={formikProps.handleBlur}
                          error={formikProps.touched.jangkos && Boolean(errors.jangkos)}
                          helperText={formikProps.touched.jangkos && errors.jangkos}
                          required
                          // @ts-ignore
                          onWheel={event => event.target.blur()}
                        />
                      </Grid>
                    )
                  }
                  {
                    values.decision === 'Diterima' && (
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth={true}
                          id={`rottenLooseFruit`}
                          name={`rottenLooseFruit`}
                          label={'Brondolan Busuk (kg)'}
                          InputLabelProps={{ shrink: true }}
                          type={"number"}
                          placeholder={"Contoh : 2"}
                          value={values.decision === 'Diterima' ? values?.rottenLooseFruit : 0}
                          onChange={formikProps.handleChange}
                          onBlur={formikProps.handleBlur}
                          error={formikProps.touched.rottenLooseFruit && Boolean(errors.rottenLooseFruit)}
                          helperText={formikProps.touched.rottenLooseFruit && errors.rottenLooseFruit}
                          required
                          // @ts-ignore
                          onWheel={event => event.target.blur()}
                        />
                      </Grid>
                    )
                  }
                  {
                    values.decision === 'Diterima' && (
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth={true}
                          id={`rubbish`}
                          name={`rubbish`}
                          label={'Sampah (kg)'}
                          InputLabelProps={{ shrink: true }}
                          type={"number"}
                          placeholder={"Contoh : 2"}
                          value={values.decision === 'Diterima' ? values?.rubbish : 0}
                          onChange={formikProps.handleChange}
                          onBlur={formikProps.handleBlur}
                          error={formikProps.touched.rubbish && Boolean(errors.rubbish)}
                          helperText={formikProps.touched.rubbish && errors.rubbish}
                          required
                          // @ts-ignore
                          onWheel={event => event.target.blur()}
                        />
                      </Grid>
                    )
                  }
                  {
                    values.decision === 'Diterima' && (
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth={true}
                          id={`lateRipe`}
                          name={`lateRipe`}
                          label={'Lewat Matang (jjg)'}
                          InputLabelProps={{ shrink: true }}
                          type={"number"}
                          placeholder={"Contoh : 2"}
                          value={values.decision === 'Diterima' ? values?.lateRipe : 0}
                          onChange={(e) => {
                            const v: any = values?.decision === "Diterima" ? parseInt(e.target.value) : 0
                            formikProps.setFieldValue('lateRipe', v)
                          }}
                          onBlur={formikProps.handleBlur}
                          error={formikProps.touched.lateRipe && Boolean(errors.lateRipe)}
                          helperText={formikProps.touched.lateRipe && errors.lateRipe}
                          required
                          // @ts-ignore
                          onWheel={event => event.target.blur()}
                        />
                      </Grid>
                    )
                  }
                  {
                    values.decision === 'Diterima' && (
                      <Grid item xs={12} md={12}>
                        <b>Lain-lain</b>
                      </Grid>
                    )
                  }
                  {
                    values.decision === 'Diterima' && (
                      <Grid item xs={12} md={6}>
                        <SelectBox
                          id={'longStalk'}
                          name={'longStalk'}
                          label={'Tangkai Panjang'}
                          options={longStalkOpt}
                          placeholder={'Pilih Tangkai'}
                          onChange={formikProps.handleChange}
                          error={formikProps.touched.longStalk && Boolean(errors.longStalk)}
                          helperText={formikProps.touched.longStalk && errors.longStalk}
                          value={values.decision === 'Diterima' ? values.longStalk : null}
                          required
                        />
                      </Grid>
                    )
                  }
                  {
                    values.decision === 'Diterima' && (
                      <Grid item xs={12} md={6}>
                        <SelectBox
                          id={'etc'}
                          name={'etc'}
                          label={'Lain-lain'}
                          options={etcOpt}
                          placeholder={'Pilih Lain-lain'}
                          onChange={formikProps.handleChange}
                          error={formikProps.touched.etc && Boolean(errors.etc)}
                          helperText={formikProps.touched.etc && errors.etc}
                          value={values.decision === 'Diterima' ? values.etc : null}
                          required
                        />
                      </Grid>
                    )
                  }
                  {
                    values.decision === 'Diterima' && (
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth={true}
                          id={`fruitReturned`}
                          name={`fruitReturned`}
                          label={'Buah Dipulangkan'}
                          InputLabelProps={{ shrink: true }}
                          type={"number"}
                          placeholder={"Contoh : 2"}
                          value={values.decision === 'Diterima' ? values?.fruitReturned : 0}
                          onChange={formikProps.handleChange}
                          onBlur={formikProps.handleBlur}
                          error={formikProps.touched.fruitReturned && Boolean(errors.fruitReturned)}
                          helperText={formikProps.touched.fruitReturned && errors.fruitReturned}
                          required
                          // @ts-ignore
                          onWheel={event => event.target.blur()}
                        />
                      </Grid>
                    )
                  }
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
          variant={'error'}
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
          variant={'error'}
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
            setSuccess(false)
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

export default CreateOrEditPKSTonaseDialog