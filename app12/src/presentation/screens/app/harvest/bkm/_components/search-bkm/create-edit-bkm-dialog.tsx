import React, {useEffect, useRef, useState} from 'react'
import {ComponentProps} from '@app/model/ComponentProps'
import MainDialog, {MainDialogProps} from '@app/presentation/components/main-dialog'
import SelectBox from '@app/presentation/components/select-box'
import TextField from '@mui/material/TextField'
import Grid from '@mui/material/Grid'
import Paper from '@mui/material/Paper'
import Box from '@mui/material/Box'
import {FieldArray, Form, Formik, FormikHelpers} from 'formik'
import * as Yup from 'yup'
import {useDivisionOptions} from '@domain/redux/e-plantation/division/hook'
import Button from '@mui/material/Button'
import LocalizationProvider from '@mui/lab/LocalizationProvider'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import MobileDatePicker from '@mui/lab/MobileDatePicker'
import InputAdornment from "@mui/material/InputAdornment";
import TodayIcon from '@mui/icons-material/Today'
import {useEmployeeOptions, useEmployeeOptionsAutobox} from '@domain/redux/e-plantation/employee/hook'
import {useBlockList, useBlockOptions} from '@domain/redux/e-plantation/block/hook'
import IconButton from '@mui/material/IconButton'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import ConfirmationDialog from '@components/confirmation-dialog'
import {useWorkStatusOptions, usesupervisiontatusOptions, useCategoryChapel} from '@domain/redux/e-plantation/master/hook'
import {HTTPErrorType} from '@app/model/ResponseType'
import {BkmFormData, BkmFormWorkForce, BkmType, EmployeeBKM} from '@app/model/Bkm'
import {useOrganizationOptions} from '@domain/redux/e-plantation/organization/hook'
import {useRoleOptions} from "@domain/redux/user/role/hook";
import {Theme} from '@mui/material/styles'
import makeStyles from '@mui/styles/makeStyles'
import CircularProgress from '@mui/material/CircularProgress'
import AutocompleteBoxed from '@app/presentation/components/autocomplete-boxed'
import {useSelector} from 'react-redux'
import {RootState} from '@domain/redux/store'
import Autocomplete from '@mui/material/Autocomplete'
import {NetworkStatus as networkStatus} from '@app/presentation/utils/helper'
import {OptionProps} from '@app/model/Base'
import BkmTableContext, {BkmTableContextType} from '../../context'
import {SubActivityType} from '@app/model/SubActivity'
import {useTypeEmployeeOptions, useWorkDayOptions} from '@domain/redux/e-plantation/bkm/hook'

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
    },
    backgroundColor: '#E5E5E5'
  },
}))

export interface BlockEmployeeType {
  blockArea?: number
  blockId?: string
  hkAmount?: number
  categoryChapel?: string
  plantingYear?: string
  workResultHa?: number
  workResultKg?: number
  supervisionId?: string
  workStatusId?: string
  divisionId?: string
  date?: string
  userId?: string
  workday?: string
  typeEmployee?: string
}

export interface CreateOrEditBKMDialogProps extends ComponentProps {
  isEdit?: boolean
  isDetail?: boolean
  initEditValue?: BkmType
  openCloseState: Pick<MainDialogProps, 'openCloseState'>['openCloseState']
  callback?: () => void
}

export type BkmTypeData = {
  userId?: string
  role?: string
  workStatus?: string
  subActivity?: any
  supervisionId?: string
}

const CreateOrEditBKMDialog: React.FC<CreateOrEditBKMDialogProps> = ({initEditValue, isEdit, isDetail, db, router, dispatch, ...props}) => {
  const statusNetwork = networkStatus()
  const context = React.useContext<BkmTableContextType>(BkmTableContext)
  const q = router.query as {divisionId: string, dateBkm: string, foremanId: string}
  const dataDetailDivision = db.ePlantation.division.divisionDetail.data
  const date = q.dateBkm?.split('-')
  const dateInd = date !== undefined ? `${date[0]}-${date[1]}-${date[2]}` : undefined
  const createError = db.ePlantation.bkm.createStatus.error as HTTPErrorType
  const editError = db.ePlantation.bkm.updateStatus.error as HTTPErrorType
  const org = dataDetailDivision?.organization?.id
  const c = useStyles()

  const BmkEmployeeEdit = initEditValue && [{
    blockId: initEditValue?.block?.id || '',
    code: initEditValue?.block?.code || '',
    plantingYear: initEditValue?.plantingYear || '',
    blockArea: initEditValue?.block?.blockArea || 0,
    workResultHa: initEditValue?.workResultHa || 0,
    workResultKg: initEditValue?.workResultKg || 0,
    hkAmount: initEditValue?.hkAmount || 0,
    categoryChapel: initEditValue?.categoryChapel || ""
  }]


  const initialValue: BkmFormData & BkmTypeData = {
    divisionId: q?.divisionId || dataDetailDivision?.id,
    foremanId: q?.foremanId || '',
    date: dateInd || '',
    userId: initEditValue?.user?.id || '',
    role: initEditValue?.role?.id || '',
    workStatus: initEditValue?.workStatus?.id || '',
    supervisionId: initEditValue?.supervision?.id || '',
    subActivityId: initEditValue?.subActivity?.id || context?.state?.params?.subActivityId,
    workday: initEditValue?.workDay || '',
    typeEmployee: initEditValue?.typeEmployee || '',
    bkmEmployee: BmkEmployeeEdit || [],
  }

  const validationSchema = Yup.object({
    userId: Yup.string().required('Nama Karyawan tidak boleh kosong'),
    role: Yup.string().required('Peran tidak boleh kosong'),
    typeEmployee: Yup.string().required('Jenis Karyawan tidak boleh kosong'),
    workStatus: Yup.string().required('Status Kerja tidak boleh kosong'),
    supervisionId: Yup.string().required('Supervisi tidak boleh kosong'),
    subActivityId: Yup.string().required('Sub Aktivitas tidak boleh kosong'),
    workday: Yup.string().required('Hari kerja tidak boleh kosong'),
    bkmEmployee: Yup.array().min(1, "Minimal memiliki 1 daftar Blok").of(
      Yup.object().shape({
        blockId: Yup.string().required('Blok tidak boleh kosong'),
        plantingYear: Yup.string().required('Tahun tanam tidak boleh kosong'),
        blockArea: Yup.string().required('Blok tidak boleh kosong'),
        workResultHa: Yup.number().min(0, 'Hasil Kerja minimal 0').required('Hasil kerja tidak boleh kosong')
          .test('max', 'Harus kurang dari atau sama dengan luas blok', (value, ctx) => value! <= ctx.parent.blockArea),
        workResultKg: Yup.number().required('Janjang (kg) tidak boleh kosong'),
        hkAmount: Yup.number().min(0, 'Jumlah HK minimal 0').max(1, 'Jumlah HK maksimal 1').required('Jumlah HK tidak boleh kosong'),
        categoryChapel: Yup.string().required('Periode Panen tidak boleh kosong'),
      }).required('Blok tidak boleh kosong')
    )
  })

  const [success, setSuccess] = React.useState(false)
  const useWorkStatus = useWorkStatusOptions()
  const [selectSupervision, setSelectSuperVision] = React.useState('')

  const [error, setError] = React.useState(false)
  const [selectedDivision, setSelectedDivision] = React.useState<string | undefined>(q?.divisionId || '')
  const blockOptions = useBlockOptions({division: q?.divisionId || dataDetailDivision?.id})


  const {data, loading} = db.ePlantation.division.divisionDetail
  const [selectedBlockId, setSelectedBBlockId] = React.useState<string | undefined>(q?.divisionId || data?.id)
  const [stateDivisionId, setStateDivisionId] = React.useState(q?.divisionId || "")
  const [selectTypeEmployeeId, setSelectTypeEmployeeId] = React.useState<any | undefined>('')
  const employeeOption = useEmployeeOptionsAutobox({division: selectedDivision!})
  const divisionOptions = useDivisionOptions({organization: ''})
  const categoryChapelOptions = useCategoryChapel({})
  const workdayOPtions = useWorkDayOptions()
  const typeEmpOptions = useTypeEmployeeOptions()
  const loadingGetOrganization = useSelector((state: RootState) => state.ePlantation.organization.organizationsList.loading)
  const handleCloseDialog = () => {
    setOpenDialog(false)
    dispatch.ePlantation.bkm.clearStateCreateBkm()
    dispatch.ePlantation.bkm.clearStateUpdateBkm()
    if (!isEdit) {
      setSelectEmployee(null)
    }
  }
  const dataList = db.ePlantation.block.blocksList.data
  React.useEffect(() => {
    if (q?.divisionId) {
      dispatch.ePlantation.block.getBlockList({division: q.divisionId})
    }
    dispatch.ePlantation.division.getDivisionDetail({id: q.divisionId})
  }, [q.divisionId])

  React.useEffect(() => {
    if (!q?.divisionId || dataDetailDivision?.id) {
      setSelectedDivision(initialValue.divisionId)
    }
  }, [initialValue.divisionId])
  useEffect(() => {
    if (initEditValue) {
      setSelectEmployee({
        ...selectEmployee,
        id: initEditValue?.user?.id,
        label: `${initEditValue?.user?.name} - ${initEditValue?.user?.nip}`,
        value: initEditValue?.user?.id,
      })
      setSelectRole(initEditValue?.role?.id)
      setSelectTypeEmployeeId(initEditValue?.user?.typeEmployee?.id)
    }
  }, [initEditValue])
  useEffect(() => {
    if (q?.divisionId) {
      setStateDivisionId(q?.divisionId)
    }
  }, [q?.divisionId])

  const useSubAtivityOptionsByCategoryNorma = (category?: string): OptionProps<string, string, string>[] => {
    const categories = db?.ePlantation?.subActivity?.subActivityList?.data
    const data = categories?.filter((e) => e?.category === category)?.map((e) => ({
      id: e?.id || '',
      value: e?.id || '',
      displayValue: e?.name || ""
    }))
    return data || []
  }

  const optionSubactivity = useSubAtivityOptionsByCategoryNorma('Panen')
  const handleCreateBKM = async (values: BkmFormWorkForce, actions: FormikHelpers<BkmFormWorkForce>) => {
    try {
      const bkmEmployeeData = values.bkmEmployee?.map((e, index) => {
        const tempContainer: EmployeeBKM = {}
        tempContainer.userId = values.userId
        tempContainer.supervisionId = values.supervisionId
        tempContainer.blockId = e.blockId
        tempContainer.plantingYear = e?.plantingYear
        tempContainer.workStatusId = values.workStatus
        tempContainer.hkAmount = e.hkAmount
        tempContainer.categoryChapel = e.categoryChapel
        tempContainer.workResultHa = e.workResultHa
        tempContainer.workResultKg = e?.workResultKg
        tempContainer.typeEmployee = values?.typeEmployee
        tempContainer.workday = values?.workday
        return tempContainer
      })
      const payload: BkmFormData = {
        divisionId: values.divisionId,
        foremanId: q.foremanId,
        date: dateInd,
        subActivityId: values.subActivityId,
        // typeEmployee: values.typeEmployee,
        bkmEmployee: bkmEmployeeData,
        // workday: values.workday,
      }
      await dispatch.ePlantation.bkm.createBkm(payload).unwrap()
      if (props.callback) props.callback()
      handleCloseDialog()
      setSuccess(true)
      setSelectEmployee(null)
      actions.resetForm()
    } catch (e) {
      setError(true)
    }
  }

  const handleEditBKM = async (values: BkmFormWorkForce, actions: FormikHelpers<BkmFormWorkForce>) => {
    try {
      const tempEditPayload: BlockEmployeeType = {}
      const payloadEmployee: any = values.bkmEmployee?.map((e) => {
        tempEditPayload.divisionId = values.divisionId
        tempEditPayload.date = values.date
        tempEditPayload.userId = values.userId
        tempEditPayload.supervisionId = values.supervisionId
        tempEditPayload.workStatusId = values.workStatus
        tempEditPayload.blockId = e.blockId
        tempEditPayload.plantingYear = e?.plantingYear

        tempEditPayload.workResultHa = e.workResultHa
        tempEditPayload.workResultKg = e?.workResultKg
        tempEditPayload.hkAmount = e.hkAmount
        tempEditPayload.categoryChapel = e.categoryChapel
        tempEditPayload.workday = values?.workday
        tempEditPayload.typeEmployee = values?.typeEmployee
        return tempEditPayload
      })
      await dispatch.ePlantation.bkm.updateBkm({...tempEditPayload, id: initEditValue?.id!}).unwrap()
      setSuccess(true)
      setSelectEmployee(null)
      actions.resetForm()
    } catch (e) {
      setError(true)
    }
  }

  const [selectEmployee, setSelectEmployee] = useState<any>()
  const [selectRole, setSelectRole] = useState<any>()
  const [selectWorkStatus, setSelectWorkStatus] = React.useState('')
  const handleSubmit = isEdit ? handleEditBKM : handleCreateBKM
  const openCloseState = props.openCloseState
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [open, setOpenDialog] = openCloseState

  const plantingYearOptions = () => {

  }

  const title = isEdit ? 'Ubah BKM' : 'Tambah BKM'
  const submitButtonLabel = title
  const organizationOptions = useOrganizationOptions({})
  const employeeSelectOption = useEmployeeOptions({})
  const roleOptions = useRoleOptions({})
  const supervisions = usesupervisiontatusOptions()
  return (
    <>
      <Formik
        initialValues={initialValue}
        onSubmit={handleSubmit}
        validationSchema={validationSchema}
        enableReinitialize
      >
        {({values, errors, setFieldValue, ...formikProps}) => {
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
                id={`${isEdit ? 'edit' : 'create'}-bkm-form`}
                aria-label={'form'}
                noValidate
              >
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      required
                      id={'organizationId'}
                      disabled
                      className={c?.customDisable}
                      name={'organizationId'}
                      onChange={formikProps.handleChange}
                      value={org}
                      label={'Organisasi'}
                      options={organizationOptions}
                      placeholder={'Pilih Organisasi'}
                      onBlur={formikProps.handleChange}
                      helperText={
                        formikProps.touched.organizationId && errors.organizationId
                      }
                      error={
                        formikProps.touched.organizationId &&
                        Boolean(errors.organizationId)
                      }
                      endAdornment={
                        <InputAdornment position="end" sx={{
                          animationDuration: '550ms'
                        }}>
                          {
                            loadingGetOrganization ?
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
                      label={'Divisi'}
                      disabled
                      className={c?.customDisable}
                      value={values.divisionId}
                      options={divisionOptions}
                      onChange={formikProps.handleChange}
                      placeholder={'Pilih Divisi'}
                      onBlur={formikProps.handleBlur}
                      onSelect={formikProps.handleChange}
                      required
                      helperText={
                        formikProps.touched.divisionId && errors.divisionId
                      }
                      error={
                        formikProps.touched.divisionId &&
                        Boolean(errors.divisionId)
                      }
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                      <MobileDatePicker
                        label="Tanggal"
                        value={values.date}
                        disabled
                        onChange={(newValue) => {
                          if (newValue) {
                            formikProps.setValues({
                              ...values,
                              date: newValue,
                            })
                          }
                        }}
                        inputFormat="dd/MM/yyyy"
                        renderInput={(params) => <TextField
                          disabled
                          className={c?.customDisable}
                          name="date" {...params}
                          placeholder={'Pilih Tahun'}
                          InputLabelProps={{shrink: true}}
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
                          onBlur={formikProps.handleChange}
                          error={
                            formikProps.touched.date && Boolean(errors.date)
                          } />}
                      />
                    </LocalizationProvider>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={"foremanId"}
                      name={"foremanId"}
                      label={"Mandor Panen"}
                      className={c?.customDisable}
                      placeholder={"Dedi - 12345 - Mandor Panen"}
                      options={employeeSelectOption}
                      type={'text'}
                      value={values?.foremanId}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.foremanId && Boolean(errors.foremanId)}
                      helperText={formikProps.touched.foremanId && errors.foremanId}
                      required
                      disabled
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'subActivity'}
                      name={'subActivity'}
                      className={c.customDisable}
                      disabled
                      onChange={formikProps?.handleChange}
                      value={values?.subActivityId}
                      label={'Sub Aktivitas'}
                      options={optionSubactivity}
                      placeholder={'Pilih Sub Aktivitas'}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Autocomplete
                      disablePortal
                      id="userId-bkm-take"
                      options={employeeOption}
                      isOptionEqualToValue={(option, value) => option.id === value.id}
                      onChange={(e, newVal) => {
                        formikProps.setValues({
                          ...values,
                          userId: newVal?.id,
                          role: newVal?.role,
                        })
                        setSelectEmployee(newVal)
                        setSelectRole(newVal?.role)
                      }}
                      value={selectEmployee}
                      disabled={Boolean(isEdit)}
                      renderInput={(params: any) => <TextField {...params}
                        fullWidth={true} name={'userId'}
                        InputLabelProps={{shrink: true}}
                        inputProps={{
                          ...params.inputProps,
                          autoComplete: 'off',
                        }}
                        className={Boolean(isEdit) ? `${c.customDisable}` : ''}
                        label={'Nama Karyawan'}
                        placeholder={'Dodi - 12345 - Mandor'}
                        onBlur={formikProps.handleBlur}
                        error={formikProps.touched.userId && Boolean(errors.userId)}
                        helperText={formikProps.touched.userId && errors.userId}
                        required
                      />
                      }
                    />
                    {/* <AutocompleteBoxed
                      id={'userId'}
                      name={'userId'}
                      options={employeeOption}
                      label="Nama Karyawan"
                      value={selectEmployee}
                      placeholder={'Cari Nama Karyawan'}
                      onBlur={formikProps.handleBlur}
                      disabled={Boolean(isEdit)}
                      className={(Boolean(isEdit)) ? `${c.customDisable}` : ''}
                      error={formikProps.touched.userId && Boolean(errors.userId)}
                      helperText={formikProps.touched.userId && errors.userId}
                      onChange={(e, newVal) => {
                        if (newVal?.id !== '') {
                          formikProps.setValues({
                            ...values,
                            userId: newVal?.id,
                            role: newVal?.role,
                          })
                          setSelectEmployee(newVal)
                          setSelectRole(newVal?.role)
                        } else {
                          setSelectEmployee(null)
                          setSelectRole(null)
                        }
                      }}
                    /> */}
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'typeEmployee'}
                      name={'typeEmployee'}
                      label={'Jenis Karyawan'}
                      options={typeEmpOptions}
                      value={values.typeEmployee}
                      placeholder='Contoh: Kantor'
                      onChange={formikProps.handleChange}
                      error={formikProps.touched.typeEmployee && Boolean(errors.typeEmployee)}
                      helperText={formikProps.touched.typeEmployee && errors.typeEmployee}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'role'}
                      name={'role'}
                      label={'Peran'}
                      disabled
                      className={c?.customDisable}
                      options={roleOptions}
                      placeholder={'Contoh: Super User'}
                      onChange={formikProps.handleChange}
                      error={formikProps.touched.role && Boolean(errors.role)}
                      helperText={formikProps.touched.role && errors.role}
                      value={values.role}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'workStatus'}
                      name={'workStatus'}
                      onChange={(event, elm) => {
                        formikProps.handleChange(event)
                        setSelectWorkStatus(event.target.value as string)
                      }}
                      label={'Status Kerja'}
                      onSelect={formikProps.handleChange}
                      value={values.workStatus}
                      options={useWorkStatus}
                      placeholder={'Pilih Status Kerja'}
                      error={formikProps.touched.workStatus && Boolean(errors.workStatus)}
                      helperText={formikProps.touched.workStatus && errors.workStatus}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'supervisionId'}
                      name={'supervisionId'}
                      onChange={(event, elm) => {
                        formikProps.handleChange(event)
                        setSelectSuperVision(event.target.value as string)
                      }}
                      label={'Supervisi'}
                      onSelect={formikProps.handleChange}
                      value={values.supervisionId}
                      options={supervisions}
                      placeholder={'Pilih Supervisi'}
                      error={formikProps.touched.supervisionId && Boolean(errors.supervisionId)}
                      helperText={formikProps.touched.supervisionId && errors.supervisionId}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      fullWidth
                      id={'workday'}
                      name={'workday'}
                      label={'Hari Kerja'}
                      placeholder='Pilih Hari Kerja'
                      options={workdayOPtions}
                      value={values?.workday}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.workday && Boolean(errors.workday)}
                      helperText={formikProps.touched.workday && errors.workday}
                      required
                    />
                  </Grid>
                </Grid>
                {
                  typeof errors.bkmEmployee === 'string' &&
                  (
                    <Grid item xs={12} md={12} sx={{marginTop: 1, }}>
                      <small style={{color: "#E95675"}}>{typeof errors?.bkmEmployee === "string" ? `*${errors?.bkmEmployee}` : "" || ''}</small>
                    </Grid>
                  )
                }
                <Grid container spacing={3}>
                  <Grid item xs={12} md={12} sx={{marginTop: 3}}>
                    <FieldArray name="bkmEmployee">{({insert, remove, push}) => {
                      return (
                        <>{!initEditValue &&
                          <Button
                            style={{alignSelf: 'flex-start', marginBottom: '20px'}}
                            onClick={() => push({
                              blockId: '',
                              code: '',
                              plantingYear: '',
                              blockArea: '',
                              workResultHa: '',
                              workResultKg: '',
                              hkAmount: '',
                              categoryChapel: '',
                            })}
                          >
                            Tambah Blok
                          </Button>
                        }
                          {
                            values?.bkmEmployee?.map((e, index) => {
                              return (
                                <Grid item xs={12} md={12} key={index} sx={{marginTop: 1, position: 'relative'}}>
                                  <Paper elevation={0} sx={{backgroundColor: 'white', margin: 0, borderRadius: 2}}>
                                    <Box>
                                      <Box sx={{display: 'flex', justifyContent: 'space-between', background: "#F0F0F0", borderRadius: 3, marginBottom: 2}}>
                                        <Grid container sx={{margin: 2}} spacing={2} style={{paddingRight: '16px', paddingBottom: '16px', paddingTop: 6}}>
                                          <Grid item xs={12} md={6}>
                                            <SelectBox
                                              fullWidth={true}
                                              id={`bkmEmployee.${index}.blockId`}
                                              name={`bkmEmployee.${index}.blockId`}
                                              label={'Blok'}
                                              options={blockOptions}
                                              // @ts-ignore
                                              value={values?.bkmEmployee[index] && values?.bkmEmployee[index].blockId}
                                              placeholder={'Pilih Blok'}
                                              onChange={(e: any) => {
                                                const val = e.target.value as string
                                                const blockAreaIndex = dataList.filter((e) => e.id === val).map((e) => e.blockArea)?.toString()
                                                const codeIndex = dataList.filter((e) => e.id === val).map((e) => e.code)?.toString()
                                                setFieldValue(`bkmEmployee.${index}.blockId`, val)
                                                setFieldValue(`bkmEmployee.${index}.code`, codeIndex)
                                                setFieldValue(`bkmEmployee.${index}.blockArea`, blockAreaIndex)
                                              }}
                                              onBlur={formikProps.handleChange}
                                              required
                                              error={(errors?.bkmEmployee && formikProps.touched?.bkmEmployee && formikProps.touched.bkmEmployee)
                                                // @ts-ignore
                                                && (formikProps.touched?.bkmEmployee[index]?.blockId && Boolean((errors.bkmEmployee[index])?.blockId))}
                                              helperText={(errors.bkmEmployee && formikProps.touched.bkmEmployee) &&
                                                // @ts-ignore
                                                (formikProps.touched.bkmEmployee[index])?.blockId && (errors.bkmEmployee[index])?.blockId}
                                            />
                                          </Grid>
                                          {/* <Grid item xs={12} md={4} />
                                          <Grid item xs={12} md={2}>
                                            {!initEditValue &&
                                              <Grid item xs={12} md={12} className={'flex justify-end'} style={{ paddingTop: 0 }}>
                                                <IconButton onClick={() => {
                                                  remove(index)
                                                }}
                                                  className={c.iconInCard}
                                                >
                                                  <DeleteOutlineOutlinedIcon />
                                                </IconButton>
                                              </Grid>
                                            }
                                          </Grid> */}
                                          <Grid item xs={12} md={6}>
                                            {/* <TextField
                                              fullWidth={true}
                                              disabled
                                              id={`bkmEmployee.${index}.plantingYear`}
                                              name={`bkmEmployee.${index}.plantingYear`}
                                              label={'Tahun Tanam'}
                                              className={c?.customDisable}
                                              InputLabelProps={{shrink: true}}
                                              placeholder={"Contoh : 2021"}
                                              // @ts-ignore
                                              value={dataList.filter((e) => e.id === values.bkmEmployee[index].blockId).map((e) => e.plantingYear).join(', ')}
                                              onChange={formikProps.handleChange}
                                              onBlur={formikProps.handleBlur}
                                              required
                                            /> */}
                                            <SelectBox
                                              fullWidth={true}
                                              id={`bkmEmployee.${index}.plantingYear`}
                                              name={`bkmEmployee.${index}.plantingYear`}
                                              label={'Tahun Tanam'}
                                              options={dataList.filter((e) => e.id === (values.bkmEmployee && values.bkmEmployee[index] && values.bkmEmployee[index].blockId)).flatMap(e => e?.plantingYear?.map((e: string | undefined) => ({
                                                id: e || '-',
                                                value: e || '-',
                                                displayValue: e || '-'
                                              })))}
                                              value={values?.bkmEmployee && values?.bkmEmployee[index] && values?.bkmEmployee[index].plantingYear}
                                              placeholder={'Pilih Tahun Tanam'}
                                              onChange={(e: any) => {
                                                const val = e.target.value as string
                                                setFieldValue(`bkmEmployee.${index}.plantingYear`, val)
                                              }}
                                              onBlur={formikProps.handleChange}
                                              required
                                              error={(errors?.bkmEmployee && formikProps.touched?.bkmEmployee && formikProps.touched.bkmEmployee)
                                                // @ts-ignore
                                                && (formikProps.touched?.bkmEmployee[index]?.plantingYear && Boolean((errors.bkmEmployee[index])?.plantingYear))}
                                              helperText={(errors.bkmEmployee && formikProps.touched.bkmEmployee) &&
                                                // @ts-ignore
                                                (formikProps.touched.bkmEmployee[index])?.plantingYear && (errors.bkmEmployee[index])?.plantingYear}
                                            />
                                          </Grid>

                                          <Grid item xs={12} md={6}>
                                            <TextField
                                              disabled
                                              fullWidth={true}
                                              id={`bkmEmployee.${index}.blockArea`}
                                              name={`bkmEmployee.${index}.blockArea`}
                                              label={'Luas Blok (Ha)'}
                                              className={c?.customDisable}
                                              InputLabelProps={{shrink: true}}
                                              placeholder={"Contoh : 3"}
                                              // @ts-ignore
                                              value={dataList.filter((e) => e.id === values?.bkmEmployee[index].blockId).map((e) => e.blockArea)}
                                              onChange={formikProps.handleChange}
                                              onBlur={formikProps.handleBlur}
                                              required
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={6} >
                                            <TextField
                                              // @ts-ignore
                                              value={values.bkmEmployee[index] && values.bkmEmployee[index].workResultHa}
                                              name={`bkmEmployee.${index}.workResultHa`}
                                              type="number"
                                              fullWidth={true}
                                              label={"Hasil Kerja (Ha)"}
                                              InputLabelProps={{shrink: true}}
                                              placeholder="Contoh: 1"
                                              onChange={formikProps.handleChange}
                                              onBlur={formikProps.handleBlur}
                                              // @ts-ignore
                                              error={(errors.bkmEmployee && formikProps.touched.bkmEmployee) && (formikProps.touched.bkmEmployee[index]?.workResultHa && Boolean((errors.bkmEmployee[index])?.workResultHa))}
                                              // @ts-ignore
                                              helperText={(errors.bkmEmployee && formikProps.touched.bkmEmployee) && (formikProps.touched.bkmEmployee[index])?.workResultHa && (errors.bkmEmployee[index])?.workResultHa}
                                              required
                                              // @ts-ignore
                                              onWheel={event => event.target.blur()}
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={6} >
                                            <TextField
                                              // @ts-ignore
                                              value={values.bkmEmployee[index] && values.bkmEmployee[index].workResultKg}
                                              name={`bkmEmployee.${index}.workResultKg`}
                                              type="number"
                                              fullWidth={true}
                                              label={"Janjang (Kg)"}
                                              InputLabelProps={{shrink: true}}
                                              placeholder="Contoh: 1"
                                              onChange={formikProps.handleChange}
                                              onBlur={formikProps.handleBlur}
                                              // @ts-ignore
                                              error={(errors.bkmEmployee && formikProps.touched.bkmEmployee) && (formikProps.touched.bkmEmployee[index]?.workResultKg && Boolean((errors.bkmEmployee[index])?.workResultKg))}
                                              // @ts-ignore
                                              helperText={(errors.bkmEmployee && formikProps.touched.bkmEmployee) && (formikProps.touched.bkmEmployee[index])?.workResultKg && (errors.bkmEmployee[index])?.workResultKg}
                                              required
                                              // @ts-ignore
                                              onWheel={event => event.target.blur()}
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={6} >
                                            <TextField
                                              // @ts-ignore
                                              value={values.bkmEmployee[index] && values.bkmEmployee[index].hkAmount}
                                              name={`bkmEmployee.${index}.hkAmount`}
                                              type="number"
                                              fullWidth={true}
                                              label={"Jumlah HK"}
                                              InputLabelProps={{shrink: true}}
                                              placeholder="Contoh: 1"
                                              onChange={formikProps.handleChange}
                                              onBlur={formikProps.handleBlur}
                                              // @ts-ignore
                                              error={(errors.bkmEmployee && formikProps.touched.bkmEmployee) && (formikProps.touched.bkmEmployee[index]?.hkAmount && Boolean((errors.bkmEmployee[index])?.hkAmount))}
                                              // @ts-ignore
                                              helperText={(errors.bkmEmployee && formikProps.touched.bkmEmployee) && (formikProps.touched.bkmEmployee[index])?.hkAmount && (errors.bkmEmployee[index])?.hkAmount}
                                              required
                                              // @ts-ignore
                                              onWheel={event => event.target.blur()}
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={6}>
                                            <SelectBox
                                              required
                                              id={`bkmEmployee.${index}.categoryChapel`}
                                              name={`bkmEmployee.${index}.categoryChapel`}
                                              label={'Periode Panen'}
                                              options={categoryChapelOptions}
                                              // @ts-ignore
                                              value={values?.bkmEmployee[index] && values?.bkmEmployee[index].categoryChapel}
                                              onChange={formikProps.handleChange}
                                              onBlur={formikProps.handleChange}
                                              placeholder="Pilih Periode Panen"
                                              disabled={Boolean(isEdit)}
                                              className={(Boolean(isEdit)) ? `${c.customDisable}` : ''}
                                              error={(errors?.bkmEmployee && formikProps.touched?.bkmEmployee && formikProps.touched.bkmEmployee)
                                                // @ts-ignore
                                                && (formikProps.touched?.bkmEmployee[index]?.categoryChapel && Boolean((errors.bkmEmployee[index])?.categoryChapel))}
                                              helperText={(errors.bkmEmployee && formikProps.touched.bkmEmployee) &&
                                                // @ts-ignore
                                                (formikProps.touched.bkmEmployee[index])?.categoryChapel && (errors.bkmEmployee[index])?.categoryChapel}
                                            />
                                          </Grid>
                                        </Grid>
                                      </Box>
                                      {!initEditValue &&
                                        <IconButton style={{position: "absolute", right: "10px", top: "10px"}} onClick={() => {
                                          remove(index)
                                        }}
                                          className={c.iconInCard}
                                        >
                                          <DeleteOutlineOutlinedIcon />
                                        </IconButton>
                                      }
                                    </Box>
                                  </Paper>
                                </Grid>
                              )
                            })
                          }
                        </>
                      )
                    }}</FieldArray>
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

export default CreateOrEditBKMDialog