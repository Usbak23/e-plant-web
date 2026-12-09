import { OfficialReportFormData, OfficialReportType } from "@app/model/OfficialReport";
import React, { useContext, useEffect, useRef, useState } from 'react'
import MainDialog, { MainDialogProps } from '@components/main-dialog'
import { ComponentProps } from "@app/model/ComponentProps";
import { useEmployeeOptionsAutobox, useEmployeeOptions } from "@domain/redux/e-plantation/employee/hook";
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import { FieldArray, Form, Formik, FormikHelpers } from 'formik'
import Grid from '@mui/material/Grid'
import SelectBox from '@app/presentation/components/select-box'
import TextField from '@mui/material/TextField'
import * as Yup from 'yup'
import { useBlockOptions } from '@domain/redux/e-plantation/block/hook'
import { useDivisionOptions } from '@domain/redux/e-plantation/division/hook'
import InputAdornment from "@mui/material/InputAdornment";
import TodayIcon from '@mui/icons-material/Today'
import LocalizationProvider from '@mui/lab/LocalizationProvider'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import MobileDatePicker from '@mui/lab/MobileDatePicker'
import Button from '@mui/material/Button'
import Box from '@mui/material/Box'
import { Theme } from '@mui/material/styles'
import makeStyles from '@mui/styles/makeStyles'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import OfficialReportTableContext, { OfficialReportTableContextType } from "../../contex";
import ConfirmationDialog from "@app/presentation/components/confirmation-dialog";
import CircularProgress from '@mui/material/CircularProgress'
import { OptionProps } from "@app/model/Base";
import UploadMultiples from "@app/presentation/components/upload-multiple";
import { useSubActivityList } from "@domain/redux/e-plantation/sub-activity/hook";
import { useCategoryOfficialReport } from "@domain/redux/e-plantation/official-report/hook";
import { Alert, LinearProgress, Typography } from "@mui/material";
import { FileIcon } from "@app/presentation/components/icons";
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'
import { getMaxDate, months } from "@app/presentation/utils/data";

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

export interface CreateOrEditOfficialReport extends ComponentProps {
  isEdit?: boolean
  isDetail?: boolean
  initEditValue?: OfficialReportType
  openCloseState: Pick<MainDialogProps, 'openCloseState'>['openCloseState']
  callback?: () => void
}

const CreateOrEditOfficialReportDialog: React.FC<CreateOrEditOfficialReport> = ({ isEdit, dispatch, router, db, isDetail, initEditValue, ...props }) => {
  const statusNetwork = networkStatus()

  const c = useStyles()
  const buttonRef = useRef<HTMLButtonElement>(null)
  const context = useContext<OfficialReportTableContextType>(OfficialReportTableContext)
  const q = router.query as { divisionId: string, year: string, month: string }
  const monthParam = months.indexOf(q?.month) + 1 < 10 ? `0${months.indexOf(q?.month) + 1}` : months.indexOf(q?.month) + 1
  const currentUserName = db?.user?.currentUser?.data?.name
  const [categorySelected, setCategorySelected] = useState<string | undefined>('')
  const [file, setFile] = useState<File | null>(null)
  const [err, setErr] = React.useState({
    format: false,
    size: false,
    fileArray: false
  })
  const organizationOptions = useOrganizationOptions({})
  const { data, loading } = db.ePlantation.division.divisionDetail
  const orgId = data?.organization?.id
  const divisionOptions = useDivisionOptions({ organization: orgId })
  const categoryOption = useCategoryOfficialReport()
  const createError = db.ePlantation.officialReport.createStatus.error
  const editError = db.ePlantation.officialReport.updateStatus.error
  const openCloseState = props.openCloseState
  const [open, setOpenDialog] = openCloseState
  const title = isEdit ? 'Ubah Berita Acara' : 'Tambah Berita Acara'
  const submitButtonLabel = title

  const dataDetail = db.ePlantation.employee.employeeDetail.data
  const initialValue: OfficialReportFormData = {
    organizationId: orgId || '',
    divisionId: q?.divisionId || '',
    files: [] || null,
    blockId: initEditValue?.block?.id || '',
    subject: initEditValue?.subject || '',
    date: initEditValue?.date || '',
    category: initEditValue?.category || '',
    subActivityId: initEditValue?.subActivity?.id || '',
    description: initEditValue?.description || '',
    // @ts-ignore
    videos: initEditValue?.videos ? JSON.parse(initEditValue?.videos) : []
  }
  const URL = /^((https?|ftp):\/\/)?(www.)?(((([a-z]|\d|-|\.|_|~|[\u00A0-\uD7FF\uF900-\uFDCF\uFDF0-\uFFEF])|(%[\da-f]{2})|[!\$&'\(\)\*\+,;=]|:)*@)?(((\d|[1-9]\d|1\d\d|2[0-4]\d|25[0-5])\.(\d|[1-9]\d|1\d\d|2[0-4]\d|25[0-5])\.(\d|[1-9]\d|1\d\d|2[0-4]\d|25[0-5])\.(\d|[1-9]\d|1\d\d|2[0-4]\d|25[0-5]))|((([a-z]|\d|[\u00A0-\uD7FF\uF900-\uFDCF\uFDF0-\uFFEF])|(([a-z]|\d|[\u00A0-\uD7FF\uF900-\uFDCF\uFDF0-\uFFEF])([a-z]|\d|-|\.|_|~|[\u00A0-\uD7FF\uF900-\uFDCF\uFDF0-\uFFEF])*([a-z]|\d|[\u00A0-\uD7FF\uF900-\uFDCF\uFDF0-\uFFEF])))\.)+(([a-z]|[\u00A0-\uD7FF\uF900-\uFDCF\uFDF0-\uFFEF])|(([a-z]|[\u00A0-\uD7FF\uF900-\uFDCF\uFDF0-\uFFEF])([a-z]|\d|-|\.|_|~|[\u00A0-\uD7FF\uF900-\uFDCF\uFDF0-\uFFEF])*([a-z]|[\u00A0-\uD7FF\uF900-\uFDCF\uFDF0-\uFFEF])))\.?)(:\d*)?)(\/((([a-z]|\d|-|\.|_|~|[\u00A0-\uD7FF\uF900-\uFDCF\uFDF0-\uFFEF])|(%[\da-f]{2})|[!\$&'\(\)\*\+,;=]|:|@)+(\/(([a-z]|\d|-|\.|_|~|[\u00A0-\uD7FF\uF900-\uFDCF\uFDF0-\uFFEF])|(%[\da-f]{2})|[!\$&'\(\)\*\+,;=]|:|@)*)*)?)?(\?((([a-z]|\d|-|\.|_|~|[\u00A0-\uD7FF\uF900-\uFDCF\uFDF0-\uFFEF])|(%[\da-f]{2})|[!\$&'\(\)\*\+,;=]|:|@)|[\uE000-\uF8FF]|\/|\?)*)?(\#((([a-z]|\d|-|\.|_|~|[\u00A0-\uD7FF\uF900-\uFDCF\uFDF0-\uFFEF])|(%[\da-f]{2})|[!\$&'\(\)\*\+,;=]|:|@)|\/|\?)*)?$/i

  const validationSchema = Yup.object({
    subject: Yup.string().required('Subjek tidak boleh kosong'),
    date: Yup.string().required('Tanggal tidak boleh kosong'),
    description: Yup.string().required('Deskripsi tidak boleh kosong'),
    files: Yup.array().max(10, "Maximal memiliki 10 daftar lampiran video"),
    videos: Yup.array().of(
      Yup.string()?.url('Laman video tidak valid')?.required("Laman video tidak boleh kosong")
      // Yup.string().matches(URL, 'Laman video tidak valid')
    )
  })

  const [error, setError] = useState(false)
  const [success, setSuccess] = useState(false)
  const [progress, setProgress] = useState<any>()

  const handleCloseDialog = () => {
    setOpenDialog(false)
    dispatch.ePlantation.officialReport.clearStateCreateOfficialReport()
    dispatch.ePlantation.officialReport.clearStateDeleteOfficialReport()
    setProgress(0)
  }

  const handleCreateEditOfficialReport = async (values: OfficialReportFormData, actions: FormikHelpers<OfficialReportFormData>) => {
    try {
      const date = {
        day: values?.dateString?.split("/")[0],
        month: values?.dateString?.split("/")[1],
        year: values?.dateString?.split("/")[2]
      }
      const finalDate = `${date?.year}-${date?.month}-${date?.day}`
      const finalValues: any = {
        ...values,
        date: values?.dateString ? finalDate : initEditValue?.date,
        callback: setProgress
      }
      Object.keys(finalValues).forEach(key => {
        if (finalValues[key] === '') {
          delete finalValues[key];
        }
      });
      if (initEditValue) {
        const r = await dispatch?.ePlantation?.officialReport?.updateOfficialReport({ ...finalValues, id: initEditValue?.id })?.unwrap()
      } else {
        const r = await dispatch?.ePlantation?.officialReport?.createOfficialReport(finalValues)?.unwrap()
      }
      if (props.callback) props.callback()
      if ((progress?.loaded / progress?.total) === 1) {
        handleCloseDialog()
      }
      setSelectUserId(null)
      setSelectRoleId(null)
      setSuccess(true)
      actions.resetForm()
    } catch (e) {
      setSuccess(false)
      setError(true)
    }
  }
  const categories = db.ePlantation?.subActivity?.subActivityList?.data
  const useSubActivitiOptionsByCategoryNorma = (category?: string): OptionProps<string, string, string>[] => {
    const data = categories?.filter(e => e?.category === category)?.map(e => ({
      id: e?.id || "",
      value: e?.id || "",
      displayValue: e?.name || ""
    }))
    return data || []
  }
  const optionSubactivity = useSubActivitiOptionsByCategoryNorma(categorySelected)

  const handleSubmit = handleCreateEditOfficialReport
  const employeeSelectOption = useEmployeeOptions({})
  const [selectUserId, setSelectUserId] = useState<any>()
  const employeeOption = useEmployeeOptionsAutobox({ division: q?.divisionId })
  const [selectRoleId, setSelectRoleId] = React.useState<any | undefined>('')
  const [selectTypeEmployeeId, setSelectTypeEmployeeId] = React.useState<any | undefined>('')
  const [selectWorkStatus, setSelectWorkStatus] = React.useState('')
  const [selectSupervision, setSelectSuperVision] = React.useState('')
  const dataList = db.ePlantation.block?.blocksList?.data
  const materialList = db.ePlantation.rawMaterial?.rawMaterialList?.data
  const detailValue = db?.ePlantation?.officialReport?.officialReportDetail?.data
  const [selectedDivision, setSelectedDivision] = React.useState<string | undefined>(q?.divisionId || '')
  const blockOptions = useBlockOptions({ division: q?.divisionId })
  const subActivityList = useSubActivityList()
  useEffect(() => {
  }, [progress])

  useEffect(() => {
    if (initEditValue) {
      setCategorySelected(initEditValue?.category)
    }
  }, [initEditValue])

  return (
    <>
      <Formik
        initialValues={initialValue}
        onSubmit={handleSubmit}
        enableReinitialize
        validationSchema={validationSchema}
      >
        {({ values, errors, ...formikProps }) => {
          const isMoreThanFiveFiles = isEdit ? (values?.files?.length + (detailValue?.officialReportAttachments?.length || 0)) : values?.files?.length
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
                  <Grid item xs={12} md={12}>
                    <TextField
                      // @ts-ignore
                      value={values.subject}
                      name={`subject`}
                      fullWidth={true}
                      label={"Subjek"}
                      InputLabelProps={{ shrink: true }}
                      placeholder="Contoh : Jalan menuju lokasi terhambat"
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      helperText={formikProps.touched.subject && errors.subject}
                      error={formikProps.touched.subject && Boolean(errors.subject)}
                      required
                    />
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                      <MobileDatePicker
                        // @ts-ignore
                        name="date"
                        label="Tanggal"
                        value={values.date}
                        onChange={(newValue) => {
                          if (newValue) {
                            formikProps?.setFieldValue("date", newValue)
                          }
                        }}
                        minDate={new Date(q?.year + '-' + monthParam)}
                        //@ts-ignore
                        maxDate={getMaxDate(q?.year + '-' + monthParam)}
                        inputFormat="dd/MM/yyyy"
                        disabled={Boolean(isEdit)}
                        renderInput={(params) => <TextField
                          className={Boolean(isEdit) ? c?.customDisable : ""}
                          required
                          name="dateString" {...params}
                          placeholder={'Pilih Tanggal'}
                          helperText={
                            formikProps.touched.date && errors.date
                          }
                          InputLabelProps={{ shrink: true }}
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
                    <TextField
                      name={'user'}
                      label={'Nama Karyawan'}
                      type={'text'}
                      placeholder={'Karyawan'}
                      InputLabelProps={{ shrink: true }}
                      value={currentUserName}
                      onChange={formikProps.handleChange}
                      className={c?.customDisable}
                      disabled
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'blockId'}
                      name={'blockId'}
                      className={(Boolean(isEdit) || Boolean(isDetail)) ? `${c?.customDisable}` : ''}
                      disabled={Boolean(isEdit) || Boolean(isDetail)}
                      onChange={formikProps.handleChange}
                      value={values.blockId}
                      label={'Blok'}
                      options={blockOptions}
                      placeholder={'Pilih Blok'}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'category'}
                      name={'category'}
                      onChange={(e) => {
                        const val = e?.target?.value as string
                        setCategorySelected(val)
                        formikProps?.setFieldValue('category', val)
                        formikProps?.setFieldValue('subActivityId', '')
                      }}
                      value={values.category}
                      label={'Kategori'}
                      className={(Boolean(isEdit) || Boolean(isDetail)) ? `${c?.customDisable}` : ''}
                      disabled={Boolean(isEdit) || Boolean(isDetail)}
                      options={categoryOption}
                      placeholder={'Pilih Kategori'}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'subActivityId'}
                      name={'subActivityId'}
                      className={Boolean(isEdit) ? `${c?.customDisable}` : values?.category ? '' : c?.customDisable}
                      disabled={Boolean(isEdit) ? true : values?.category ? false : true}
                      onChange={formikProps.handleChange}
                      value={values.subActivityId}
                      label={'Sub Aktivitas'}
                      options={optionSubactivity}
                      placeholder={'Pilih Sub Aktivitas'}
                    />
                  </Grid>
                  <Grid item xs={12} md={12}>
                    <TextField
                      required
                      name={'description'}
                      label={'Deskripsi'}
                      type={'text'}
                      multiline
                      placeholder={'Masukkan alasan penolakan'}
                      InputLabelProps={{ shrink: true }}
                      value={values.description}
                      onChange={formikProps.handleChange}
                      error={formikProps.touched.description && Boolean(errors.description)}
                      helperText={formikProps.touched.description && errors.description}
                    />
                  </Grid>
                  <Grid item xs={12} md={12}>
                    {(err.format || err.size || err.fileArray) &&
                      <Alert severity="error" style={{
                        position: 'absolute',
                        top: '22%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)'
                      }}
                        onClose={() => { setErr({ format: false, size: false, fileArray: false }) }}>{err.format ? `Format file salah!` : err.size ? `File tidak boleh lebih dari 2 Mb` : err.fileArray ? `File tidak boleh lebih dari 5` : `Format file salah dan tidak boleh lebih dari 2 Mb`}</Alert>
                    }
                    <UploadMultiples
                      title="Lampiran"
                      onChange={(event, file) => {
                        if (file) {
                          const extension = file.name.split('.').pop();
                          if (extension === "xls" || extension === "xlsx" || extension === "doc" || extension === "docx" || extension === "pdf" || extension === "csv" || extension === "png" || extension === "jpg" || extension === "jpeg" || extension === "ppt" || extension === "pptx") {
                            if (file.size <= 2000000) {
                              if (isMoreThanFiveFiles >= 5) {
                                setErr({ ...err, fileArray: true })
                              } else {
                                setFile(file)
                                formikProps.setValues({
                                  ...values,
                                  files: [...values?.files, file],
                                })
                              }
                            } else {
                              setErr({ ...err, size: true })
                            }
                          } else {
                            setErr({ ...err, format: true })
                          }
                        }
                      }}
                      selectedFile={values.files}
                      initEditValue={detailValue}
                      size={2}
                      initialized={Boolean(values.files)}
                      progress={(progress?.loaded / progress?.total) * 100}
                      setFileArray={(event: any, file: any) => {
                        if (isMoreThanFiveFiles > 5) {
                          setErr({ ...err, fileArray: true })
                        } else {
                          formikProps?.setValues({ ...values, files: file })
                        }
                      }}
                    />
                    {isEdit && detailValue
                      && (detailValue?.officialReportAttachments?.length || 0) > 0
                      && detailValue?.officialReportAttachments?.map((r: any, index) => (
                        <div style={{ marginTop: 15, display: 'flex', width: '100%' }} key={`${r?.id} - ${index}`}>
                          <FileIcon />
                          <div style={{ width: '100%', marginLeft: 5 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                              <Typography variant={'subtitle2'}>
                                <b>{r?.name || 'Initialized'}</b>
                              </Typography>
                              <Typography variant={'caption'}>{100}%</Typography>
                            </div>
                            <LinearProgress
                              value={100}
                              color={'secondary'}
                              variant={'determinate'}
                            />
                          </div>
                        </div>
                      ))
                    }
                  </Grid>
                </Grid>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={12} sx={{ marginTop: 3 }}>
                    <FieldArray name="videos">
                      {({ insert, remove, push }) => (
                        <>
                          {
                            values.videos?.map((row, index) => {
                              return (
                                <Box className="mb-4" key={index}>
                                  <TextField
                                    // @ts-ignore
                                    value={values.videos[index]}
                                    name={`videos.${index}`}
                                    fullWidth={true}
                                    label={"Link Video"}
                                    InputLabelProps={{ shrink: true }}
                                    placeholder="Masukkan link video"
                                    onChange={formikProps.handleChange}
                                    onBlur={formikProps.handleBlur}
                                    // @ts-ignore
                                    error={(errors.videos && formikProps.touched.videos) && (formikProps.touched.videos[index] && Boolean((errors.videos[index])))}
                                    // @ts-ignore
                                    helperText={(errors.videos && formikProps.touched.videos) && (formikProps.touched.videos[index]) && (errors.videos[index])}
                                    required
                                    InputProps={{
                                      endAdornment: <InputAdornment position="end" sx={{ cursor: "pointer" }} onClick={() => {
                                        remove(index);
                                      }}>
                                        <DeleteOutlineOutlinedIcon />
                                      </InputAdornment>,
                                    }}
                                  />
                                </Box>
                              )
                            })
                          }
                          {
                            <Button
                              style={{ alignSelf: 'flex-start', marginBottom: '20px' }}
                              onClick={() => push('')}>
                              Tambah Lampiran Video
                            </Button>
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
              if ((progress?.loaded / progress?.total) === 1) {
                handleCloseDialog()
              }
            }
          }
        }}
      />
    </>
  )

}

export default CreateOrEditOfficialReportDialog