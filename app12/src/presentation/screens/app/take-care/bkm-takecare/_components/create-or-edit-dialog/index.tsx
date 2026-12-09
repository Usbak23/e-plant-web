import { BkmTakeCareFormData, BkmTakeCareFormEditData, DocsRespBkmType } from "@app/model/BkmTakeCare";
import React, { useContext, useEffect, useRef, useState } from 'react'
import MainDialog, { MainDialogProps } from '@components/main-dialog'
import { ComponentProps } from "@app/model/ComponentProps";
import { useEmployeeOptionsAutobox, useEmployeeOptions } from "@domain/redux/e-plantation/employee/hook";
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import { useRoleOptions } from "@domain/redux/user/role/hook";
import { FieldArray, Form, Formik, FormikHelpers } from 'formik'
import { useWorkStatusOptions, usesupervisiontatusOptions } from '@domain/redux/e-plantation/master/hook'
import Grid from '@mui/material/Grid'
import SelectBox from '@app/presentation/components/select-box'
import TextField from '@mui/material/TextField'
import * as Yup from 'yup'
import { useBlockOptions } from '@domain/redux/e-plantation/block/hook'
import { useDivisionOptions } from '@domain/redux/e-plantation/division/hook'
import Autocomplete from '@mui/material/Autocomplete'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import makeStyles from '@mui/styles/makeStyles'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import { getDateTimeArrayIndo } from "@app/presentation/utils/data";
import BKMTakeCareTableContext, { BKMTakeCareTableContextType } from "../../contex";
import { useRawMaterialOptionsByOrganization } from "@domain/redux/e-plantation/raw-material/hook";
import ConfirmationDialog from "@app/presentation/components/confirmation-dialog";
import CircularProgress from '@mui/material/CircularProgress'
import { OptionProps } from "@app/model/Base";
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'
import { useTypeEmployeeOptions, useWorkDayOptions } from "@domain/redux/e-plantation/bkm/hook";
import NumberFormat from "react-number-format";

const useStyles = makeStyles(() => ({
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

export interface CreateOrEditBKMTakeCare extends ComponentProps {
  isEdit?: boolean
  isDetail?: boolean
  initEditValue?: DocsRespBkmType
  openCloseState: Pick<MainDialogProps, 'openCloseState'>['openCloseState']
  callback?: () => void
}

export interface BKMTakeCareFormData2 extends BkmTakeCareFormData {
  dateBKMTakeCare?: Date
  userId?: string
  subActivityId?: string
  typeEmployee?: string
  workday?: string
  wages?: any
  workDay?: string
  workStatusId?: string
  supervisionId?: string
}

const CreateOrEditBKMTakeCareDialog: React.FC<CreateOrEditBKMTakeCare> = ({ isEdit, dispatch, router, db, isDetail, initEditValue, ...props }) => {
  const statusNetwork = networkStatus()
  const buttonRef = useRef<HTMLButtonElement>(null)
  const context = useContext<BKMTakeCareTableContextType>(BKMTakeCareTableContext)
  const c = useStyles()
  const q = router.query as { divisionId: string, dateBKMTakeCare: string, foremanId: string }
  const roleOptions = useRoleOptions({})
  const organizationOptions = useOrganizationOptions({})
  const workdayOptions = useWorkDayOptions()
  const { data } = db.ePlantation.division.divisionDetail
  const orgId = data?.organization?.id
  const divisionOptions = useDivisionOptions({ organization: orgId })
  const employeeTypeOptions = useTypeEmployeeOptions()
  const createError = db.ePlantation.bkmTakeCare.createStatus.error
  const editError = db.ePlantation.bkmTakeCare.updateStatus.error
  const openCloseState = props.openCloseState
  const [open, setOpenDialog] = openCloseState
  const title = isEdit ? 'Ubah BKM Rawat' : 'Tambah BKM Rawat'
  const submitButtonLabel = title
  const dataDetail = db.ePlantation.employee.employeeDetail.data
  const bkmTakecareEdit = initEditValue ? [
    {
      blockId: initEditValue?.block?.id || '',
      plantingYear: initEditValue?.block?.plantingYear || [],
      blockArea: initEditValue?.block?.blockArea || 0,
      workResultHa: initEditValue?.workResultHa || 0,
      hkAmount: initEditValue?.hkAmount || 0,
      workday: initEditValue?.workDay || '',
      categoryChapel: initEditValue?.categoryChapel || '',
      bkmMaterials: initEditValue?.bkmMaterials?.map((r: any) => {
        const cont: any = {}
        cont.materialId = r?.material?.id;
        cont.materialUnit = r?.material?.uom?.name;
        cont.qty = r?.qty
        return cont;
      }) || []
    }
  ] : []
  const initialValue: BKMTakeCareFormData2 = {
    organizationId: orgId || '',
    divisionId: q.divisionId || data?.id,
    date: q.dateBKMTakeCare || '',
    subActivityId: initEditValue?.subActivity?.id || context?.state?.params?.subActivityId,
    dateBKMTakeCare: new Date(q.dateBKMTakeCare),
    foremanId: q.foremanId || dataDetail?.id,
    typeEmployee: initEditValue?.typeEmployee,
    wages: initEditValue?.wages || '',
    userId: initEditValue?.user?.id || '',
    workStatusId: initEditValue?.workStatus?.id || '',
    roleId: initEditValue?.role?.id || '',
    supervisionId: initEditValue?.supervision?.id || '',
    workday: initEditValue?.workDay || '',
    bkmEmployee: initEditValue ? bkmTakecareEdit : [] || [],
  }

  const validationSchema = Yup.object({
    divisionId: Yup.string().required('Divisi tidak boleh kosong'),
    foremanId: Yup.string().required('Mandor Rawat tidak boleh kosong'),
    date: Yup.string().required('Tanggal tidak boleh kosong'),
    userId: Yup.string().required('Nama Karyawan tidak boleh kosong'),
    roleId: Yup.string().required('Peran tidak boleh kosong'),
    workStatusId: Yup.string().required('Status Kerja tidak boleh kosong'),
    supervisionId: Yup.string().required('Supervisi tidak boleh kosong'),
    subActivityId: Yup.string().required('Sub Aktivitas tidak boleh kosong'),
    workday: Yup.string().required('Hari kerja tidak boleh kosong'),
    typeEmployee: Yup.string().required('Jenis Karyawan tidak boleh kosong'),
    wages: Yup.string().when('typeEmployee', {
      is: (value: string | undefined) => value === 'Karyawan Borongan',
      then: Yup.string().notRequired(),
      otherwise: Yup.string().notRequired()
    }),
    bkmEmployee: Yup.array().min(1, "Minimal memiliki 1 daftar blok").of(
      Yup.object().shape({
        blockId: Yup.string().required('Blok tidak boleh kosong'),
        blockArea: Yup.string().required('Luas Blok tidak boleh kosong'),
        workResultHa: Yup.number().min(0, 'Hasil Kerja minimal 0').required('Hasil kerja tidak boleh kosong')
          .test('max', 'Harus kurang dari atau sama dengan luas blok', (value, ctx) => value! <= ctx.parent.blockArea),
        hkAmount: Yup.number().min(0, 'Jumlah HK minimal 0').max(1, 'Jumlah HK maksimal 1').required('Jumlah HK tidak boleh kosong'),
        bkmMaterials: Yup.array().notRequired().of(
          Yup.object().shape({
            materialId: Yup.string().when(["blockId", "blockArea", "plantingYear", "workResultHa", "hkAmount"], {
              is: (blockId: any, blockArea: any, plantingYear: any, workResultHa: any, hkAmount: any) => {
                if (blockId || blockArea || plantingYear || workResultHa || hkAmount) {
                  return Yup.string().required('Nama Material tidak boleh kosong')
                }
              },
              then: Yup.string().notRequired()
            }),
            qty: Yup.number().when(["blockId", "blockArea", "plantingYear", "workResultHa", "hkAmount"], {
              is: (blockId: any, blockArea: any, plantingYear: any, workResultHa: any, hkAmount: any) => {
                if (blockId || blockArea || plantingYear || workResultHa || hkAmount) {
                  return Yup.number().min(0, 'Minimal Jumlah Material tidak boleh kurang dari 0').required('Jumlah Material tidak boleh kosong')
                }
              },
              then: Yup.number().notRequired()
            }),
          }).notRequired()
        )
      }).required('Blok tidak boleh kosong')
    )
  })

  const [error, setError] = useState(false)
  const [success, setSuccess] = useState(false)
  const handleCloseDialog = () => {
    setOpenDialog(false)
    dispatch.ePlantation.bkmTakeCare.clearStateCreateBkmTakeCare()
    dispatch.ePlantation.bkmTakeCare.clearStateDeleteBkmTakeCare()
    if (!isEdit) {
      setSelectUserId(null)
      setSelectRoleId(null)
    }
  }

  const handleEditBKMTakeCare = async (values: BkmTakeCareFormData, actions: FormikHelpers<BkmTakeCareFormEditData>) => {
    try {
      // @ts-ignore
      const finalMaterialData = values?.bkmEmployee![0]!?.bkmMaterials?.length > 0 ? values?.bkmEmployee![0]!?.bkmMaterials?.filter(r => r?.materialId !== '') : values?.bkmEmployee![0]!?.bkmMaterials
      const finalValues = {
        divisionId: values?.divisionId,
        date: values?.date,
        userId: values?.userId,
        supervisionId: values?.supervisionId,
        workStatusId: values?.workStatusId,
        subActivityId: values?.subActivityId,
        workday: values.workday,
        typeEmployee: values.typeEmployee,
        blockId: values?.bkmEmployee![0]!?.blockId,
        workResultHa: values?.bkmEmployee![0]!?.workResultHa,
        hkAmount: values?.bkmEmployee![0]!?.hkAmount,
        bkmMaterials: finalMaterialData,
        wages: values?.wages
      }

      await dispatch.ePlantation.bkmTakeCare.updateBkmTakeCare({ ...finalValues, id: initEditValue?.id! }).unwrap()
      if (props.callback) props.callback()
      handleCloseDialog()
      setSuccess(true)
      actions.resetForm()
    } catch (e) {
      setError(true)
    }
  }

  const handleCreateBKMTakeCare = async (values: BkmTakeCareFormData, actions: FormikHelpers<BkmTakeCareFormData>) => {
    try {
      const bkmEmployee = values?.bkmEmployee?.map((r: any) => {
        // @ts-ignore
        const finalMaterialData = r?.bkmMaterials?.length > 0 ? r?.bkmMaterials?.filter((r: any) => r?.materialId !== '') : r?.bkmMaterials
        const cont: BkmTakeCareFormEditData = {};
        cont.userId = values?.userId;
        cont.supervisionId = values?.supervisionId;
        cont.workStatusId = values?.workStatusId;
        cont.blockId = r.blockId;
        cont.workResultHa = r?.workResultHa
        cont.workday = values?.workday
        cont.hkAmount = r?.hkAmount
        cont.typeEmployee = values.typeEmployee
        cont.wages = values?.wages
        cont.bkmMaterials = finalMaterialData
        return cont
      })
      const finalValues = {
        divisionId: values?.divisionId,
        foremanId: values?.foremanId,
        subActivityId: values?.subActivityId,
        date: values?.date,
        bkmEmployee: bkmEmployee
      }
      await dispatch?.ePlantation?.bkmTakeCare?.createBkmTakeCare(finalValues)?.unwrap()
      if (props.callback) props.callback()
      handleCloseDialog()
      setSuccess(true)
      actions.resetForm()
    } catch (e) {
      setSuccess(false)
      setError(true)
    }
  }

  const useSubActivitiOptionsByCategoryNorma = (category?: string): OptionProps<string, string, string>[] => {
    const categories = db.ePlantation?.subActivity?.subActivityList?.data
    const data = categories?.filter(e => e?.category === category)?.map(e => ({
      id: e?.id || "",
      value: e?.id || "",
      displayValue: e?.name || ""
    }))
    return data || []
  }
  const optionSubactivity = useSubActivitiOptionsByCategoryNorma("Rawat")

  const handleSubmit = isEdit ? handleEditBKMTakeCare : handleCreateBKMTakeCare
  const employeeSelectOption = useEmployeeOptions({})
  const useWorkStatus = useWorkStatusOptions()
  const supervisions = usesupervisiontatusOptions()
  const [selectUserId, setSelectUserId] = useState<any>()
  const employeeOption = useEmployeeOptionsAutobox({ division: q?.divisionId })
  const [selectRoleId, setSelectRoleId] = React.useState<any | undefined>('')
  const [selectWorkStatus, setSelectWorkStatus] = React.useState('')
  const [selectSupervision, setSelectSuperVision] = React.useState('')
  const dataList = db.ePlantation.block?.blocksList?.data
  const materialList = db.ePlantation.rawMaterial?.rawMaterialList?.data
  const blockOptions = useBlockOptions({ division: q?.divisionId })
  const materialOptions = useRawMaterialOptionsByOrganization(orgId)
  useEffect(() => {
    if (initEditValue) {
      setSelectUserId({
        ...selectUserId,
        id: initEditValue?.user?.id,
        label: `${initEditValue?.user?.nip} - ${initEditValue?.user?.name}`,
        value: initEditValue?.user?.id
      })
      setSelectRoleId(initEditValue?.role?.id)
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
                  formikProps.resetForm()
                }
              }}
              submitButtonProps={{
                disabled: formikProps.isSubmitting,
                startIcon: formikProps.isSubmitting ? <CircularProgress size={20} /> : <></>
              }}
            >
              <Form
                id={`${isEdit ? 'edit' : 'create'}-bkm-take-care-form`}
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
                      value={values.organizationId}
                      label={'Organisasi'}
                      options={organizationOptions}
                      placeholder="Pilih Organisasi"
                      onBlur={formikProps.handleChange}
                      helperText={formikProps.touched.organizationId && errors.organizationId}
                      error={formikProps.touched.organizationId && Boolean(errors.organizationId)}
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
                      required
                      helperText={formikProps.touched.divisionId && errors.divisionId}
                      error={formikProps.touched.divisionId && Boolean(errors.divisionId)}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth={true}
                      disabled
                      className={c?.customDisable}
                      id={`date`}
                      name={`date`}
                      label={'Tanggal'}
                      InputLabelProps={{ shrink: true }}
                      placeholder={"Contoh : 2022-01-06"}
                      value={getDateTimeArrayIndo(values?.date! || '')[1] || ''}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      required
                      helperText={formikProps.touched.date && errors.date}
                      error={formikProps.touched.date && Boolean(errors.date)}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={"foremanId"}
                      name={"foremanId"}
                      label={"Mandor Rawat"}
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
                      className={c?.customDisable}
                      disabled
                      onChange={formikProps.handleChange}
                      value={values.subActivityId}
                      label={'Sub Aktivitas'}
                      options={optionSubactivity}
                      placeholder={'Pilih Sub Aktivitas'}
                      required
                      helperText={formikProps.touched.subActivityId && errors.subActivityId}
                      error={formikProps.touched.subActivityId && Boolean(errors.subActivityId)}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Autocomplete
                      disablePortal
                      id="userId-bkm-take-care"
                      options={employeeOption}
                      isOptionEqualToValue={(option, value) => option.id === value.id}
                      onChange={(e, newVal) => {
                        formikProps.setFieldValue("userId", newVal?.id)
                        formikProps.setFieldValue("roleId", newVal?.role)
                        formikProps.setFieldValue("typeEmployeeId", newVal?.typeEmployee)
                        setSelectUserId(newVal)
                        setSelectRoleId(newVal?.role)
                      }}
                      value={selectUserId}
                      disabled={Boolean(isEdit)}
                      renderInput={(params: any) => <TextField
                        {...params}
                        fullWidth={true} name={'userId'}
                        label={'Nama Karyawan'}
                        disabled={Boolean(isEdit)}
                        className={(Boolean(isEdit)) ? `${c.customDisable}` : ''}
                        InputLabelProps={{ shrink: true }}
                        InputProps={{
                          ...params.InputProps,
                          autoComplete: 'off'
                        }}
                        placeholder={'Dodi - 12345 - Mandor'}
                        onBlur={formikProps.handleBlur}
                        error={formikProps.touched.userId && Boolean(errors.userId)}
                        helperText={formikProps.touched.userId && errors.userId}
                        required
                      />
                      }
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'typeEmployee'}
                      name={'typeEmployee'}
                      label={'Jenis Karyawan'}
                      options={employeeTypeOptions}
                      value={values.typeEmployee}
                      placeholder={'Contoh: Kantor'}
                      onChange={formikProps.handleChange}
                      error={formikProps.touched.typeEmployee && Boolean(errors.typeEmployee)}
                      helperText={formikProps.touched.typeEmployee && errors.typeEmployee}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'roleId'}
                      name={'roleId'}
                      label={'Peran'}
                      disabled
                      className={c?.customDisable}
                      options={roleOptions}
                      value={selectRoleId}
                      placeholder={'Contoh: Super User'}
                      onChange={formikProps.handleChange}
                      error={formikProps.touched.roleId && Boolean(errors.roleId)}
                      helperText={formikProps.touched.roleId && errors.roleId}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'workStatusId'}
                      name={'workStatusId'}
                      onChange={(event, elm) => {
                        formikProps.handleChange(event)
                        setSelectWorkStatus(event.target.value as string)
                      }}
                      label={'Status Kerja'}
                      onSelect={formikProps.handleChange}
                      value={values.workStatusId}
                      options={useWorkStatus}
                      placeholder={'Pilih Status Kerja'}
                      error={formikProps.touched.workStatusId && Boolean(errors.workStatusId)}
                      helperText={formikProps.touched.workStatusId && errors.workStatusId}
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
                      options={workdayOptions}
                      value={values?.workday}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.workday && Boolean(errors.workday)}
                      helperText={formikProps.touched.workday && errors.workday}
                      required
                    />
                  </Grid>
                  {
                    values.typeEmployee === 'Karyawan Borongan' ?
                      <Grid item xs={12} md={6}>
                        <NumberFormat
                          customInput={TextField}
                          variant="outlined"
                          id={"wages"}
                          name="wages"
                          prefix="RP. "
                          value={values.wages}
                          decimalSeparator=","
                          thousandSeparator="."
                          label={`Upah Karyawan`}
                          InputLabelProps={{ shrink: true }}
                          decimalScale={2}
                          isNumericString={true}
                          autoComplete="off"
                          placeholder={"Contoh Rp.15.000"}
                          onValueChange={val => formikProps.setFieldValue('wages', val.value)}
                          onBlur={formikProps.handleBlur}
                          error={formikProps.touched.wages && Boolean(errors.wages)}
                          helperText={formikProps.touched.wages && errors.wages}
                        />
                      </Grid>
                      :
                      undefined
                  }
                </Grid>
                {typeof errors.bkmEmployee === "string" &&
                  <Grid item xs={12} md={12}>
                    <small style={{ color: "#E95675" }}>{typeof errors?.bkmEmployee === "string" ? `*${errors?.bkmEmployee}` : "" || ''}</small>
                  </Grid>
                }
                <Grid container spacing={3}>
                  <Grid item xs={12} md={12} sx={{ marginTop: 3 }}>
                    <FieldArray name="bkmEmployee">
                      {({ push, remove }) => (
                        <>
                          {!initEditValue &&
                            <Button
                              style={{ alignSelf: 'flex-start', marginBottom: '20px' }}
                              onClick={() => push({
                                blockId: '',
                                plantingYear: '',
                                blockArea: '',
                                workResultHa: '',
                                hkAmount: '',
                                bkmMaterials: []
                              })}>
                              Tambah Blok
                            </Button>
                          }
                          {
                            values.bkmEmployee?.map((row, index) => {
                              return (
                                <Grid item xs={12} md={12} key={index} sx={{ marginTop: 1, position: 'relative' }}>
                                  <Paper elevation={0} sx={{ backgroundColor: 'white', margin: 0, borderRadius: 2 }}>
                                    <Box>
                                      <Box sx={{ display: 'flex', justifyContent: 'space-between', background: "#F0F0F0", borderRadius: 3, marginBottom: 2, position: "relative", paddingTop: 1 }}>
                                        <Grid container sx={{ margin: 2 }} spacing={2} style={{ paddingRight: '16px', paddingBottom: '16px' }}>
                                          <Grid item xs={12} md={6}>
                                            <SelectBox
                                              fullWidth={true}
                                              id={`bkmEmployee.${index}.blockId`}
                                              name={`bkmEmployee.${index}.blockId`}
                                              label={'Blok'}
                                              options={blockOptions}
                                              // @ts-ignore
                                              value={values.bkmEmployee[index] && values.bkmEmployee[index].blockId}
                                              placeholder={'Pilih Blok'}
                                              onChange={(e: any) => {
                                                const val = e.target.value
                                                // @ts-ignore
                                                const blockAreaIndex = dataList.filter((e) => e.id === val).map((e) => e.blockArea)?.toString()
                                                const plantingYearIndex = dataList.filter((e) => e.id === val).map((e) => e.plantingYear).join(",")?.toString()
                                                formikProps.setFieldValue(`bkmEmployee.${index}.blockId`, val)
                                                formikProps.setFieldValue(`bkmEmployee.${index}.blockArea`, blockAreaIndex)
                                                formikProps.setFieldValue(`bkmEmployee.${index}.plantingYear`, plantingYearIndex)
                                              }}
                                              onBlur={formikProps.handleBlur}
                                              required
                                              // @ts-ignore
                                              error={(errors.bkmEmployee && formikProps.touched.bkmEmployee) && (formikProps.touched.bkmEmployee[index]?.blockId && Boolean((errors.bkmEmployee[index])?.blockId))}
                                              // @ts-ignore
                                              helperText={(errors.bkmEmployee && formikProps.touched.bkmEmployee) && (formikProps.touched.bkmEmployee[index])?.blockId && (errors.bkmEmployee[index])?.blockId}
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={6}>
                                            <TextField
                                              fullWidth={true}
                                              disabled
                                              id={`bkmEmployee.${index}.plantingYear`}
                                              name={`bkmEmployee.${index}.plantingYear`}
                                              label={'Tahun Tanam'}
                                              InputLabelProps={{ shrink: true }}
                                              placeholder={"Contoh : 2021"}
                                              className={c?.customDisable}
                                              // @ts-ignore
                                              value={values.bkmEmployee[index] && values.bkmEmployee[index].plantingYear}
                                              onChange={formikProps.handleChange}
                                              onBlur={formikProps.handleBlur}
                                              required
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={6}>
                                            <TextField
                                              disabled
                                              fullWidth={true}
                                              id={`bkmEmployee.${index}.blockArea`}
                                              name={`bkmEmployee.${index}.blockArea`}
                                              label={'Luas Blok (Ha)'}
                                              InputLabelProps={{ shrink: true }}
                                              placeholder={"Contoh : 3"}
                                              className={c?.customDisable}
                                              // @ts-ignore
                                              value={values.bkmEmployee[index] && values.bkmEmployee[index].blockArea}
                                              onChange={formikProps.handleChange}
                                              onBlur={formikProps.handleBlur}
                                              required
                                              // @ts-ignore
                                              error={(errors.bkmEmployee && formikProps.touched.bkmEmployee) && (formikProps.touched.bkmEmployee[index]?.blockArea && Boolean((errors.bkmEmployee[index])?.blockArea))}
                                              // @ts-ignore
                                              helperText={(errors.bkmEmployee && formikProps.touched.bkmEmployee) && (formikProps.touched.bkmEmployee[index])?.blockArea && (errors.bkmEmployee[index])?.blockArea}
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
                                              InputLabelProps={{ shrink: true }}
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
                                              value={values.bkmEmployee[index] && values.bkmEmployee[index].hkAmount}
                                              name={`bkmEmployee.${index}.hkAmount`}
                                              type="number"
                                              fullWidth={true}
                                              label={"Jumlah HK"}
                                              InputLabelProps={{ shrink: true }}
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
                                          <Grid item xs={12} md={12} >
                                            <FieldArray name={`bkmEmployee.${index}.bkmMaterials`}>
                                              {({ remove, push }) => (
                                                <>
                                                  <Button
                                                    style={{ alignSelf: 'flex-start', marginBottom: '20px' }}
                                                    onClick={() => push({
                                                      materialId: '',
                                                      unut: '',
                                                      qty: '',
                                                    })}>
                                                    Tambah Material
                                                  </Button>
                                                  {
                                                    row?.bkmMaterials?.map((res, i) => {
                                                      return (
                                                        <Grid item xs={12} md={12} key={index}>
                                                          <Paper elevation={0} sx={{ backgroundColor: 'white', margin: 0, borderRadius: 2 }}>
                                                            <Box>
                                                              <Box sx={{ display: 'flex', justifyContent: 'space-between', background: "#D8D8D8", borderRadius: 3, marginBottom: 2, position: "relative", paddingTop: 1 }}>
                                                                <Grid container sx={{ margin: 2 }} spacing={2} style={{ paddingRight: '16px', paddingBottom: '16px' }}>
                                                                  <Grid item xs={12} md={6}>
                                                                    <SelectBox
                                                                      fullWidth={true}
                                                                      id={`bkmEmployee.${index}.bkmMaterials.${i}.materialId`}
                                                                      name={`bkmEmployee.${index}.bkmMaterials.${i}.materialId`}
                                                                      label={'Material'}
                                                                      // @ts-ignore
                                                                      options={materialOptions}
                                                                      // @ts-ignore
                                                                      value={values.bkmEmployee[index] && values.bkmEmployee[index].bkmMaterials[i]?.materialId}
                                                                      placeholder={'Pilih Material'}
                                                                      onChange={(e: any) => {
                                                                        const val = e.target.value
                                                                        // @ts-ignore
                                                                        const blockAreaIndex = materialList.filter((e) => e.id === val).map((e) => e.uom?.name)?.toString()
                                                                        formikProps.setFieldValue(`bkmEmployee.${index}.bkmMaterials.${i}.materialId`, val)
                                                                        formikProps.setFieldValue(`bkmEmployee.${index}.bkmMaterials.${i}.materialUnit`, blockAreaIndex)
                                                                      }}
                                                                      onBlur={formikProps.handleBlur}
                                                                    />
                                                                  </Grid>
                                                                  <Grid item xs={12} md={6}>
                                                                    <TextField
                                                                      fullWidth={true}
                                                                      disabled
                                                                      className={c?.customDisable}
                                                                      id={`bkmEmployee.${index}.bkmMaterials.${i}.materialUnit`}
                                                                      name={`bkmEmployee.${index}.bkmMaterials.${i}.materialUnit`}
                                                                      label={`Satuan`}
                                                                      InputLabelProps={{ shrink: true }}
                                                                      placeholder="Contoh: Liter"
                                                                      // @ts-ignore
                                                                      value={values.bkmEmployee && values.bkmEmployee[index] && values.bkmEmployee[index].bkmMaterials[i]! && values.bkmEmployee[index].bkmMaterials[i]!.materialUnit}
                                                                      onChange={formikProps.handleChange}
                                                                      onBlur={formikProps.handleBlur}
                                                                    />
                                                                  </Grid>
                                                                  <Grid item xs={12} md={6}>
                                                                    <TextField
                                                                      fullWidth={true}
                                                                      id={`bkmEmployee.${index}.bkmMaterials.${i}.qty`}
                                                                      name={`bkmEmployee.${index}.bkmMaterials.${i}.qty`}
                                                                      // @ts-ignore
                                                                      label={`Jumlah Material (${values.bkmEmployee[index] && values.bkmEmployee[index].bkmMaterials[i]?.materialUnit || 'Satuan'})`}
                                                                      InputLabelProps={{ shrink: true }}
                                                                      placeholder={"Contoh : 20"}
                                                                      // @ts-ignore
                                                                      value={values.bkmEmployee[index] && values.bkmEmployee[index].bkmMaterials[i]?.qty}
                                                                      onChange={formikProps.handleChange}
                                                                      onBlur={formikProps.handleBlur}
                                                                      // @ts-ignore
                                                                      onWheel={event => event.target.blur()}

                                                                    />
                                                                  </Grid>
                                                                </Grid>
                                                                <IconButton style={{ position: "absolute", right: "10px", top: "10px" }} onClick={() => {
                                                                  remove(i);
                                                                }}
                                                                  className={c.iconInCard}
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
                                              )}
                                            </FieldArray>
                                          </Grid>
                                        </Grid>
                                      </Box>
                                      {
                                        !initEditValue &&
                                        <IconButton style={{ position: "absolute", right: "10px", top: "10px" }} onClick={() => {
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
                      )}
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

export default CreateOrEditBKMTakeCareDialog