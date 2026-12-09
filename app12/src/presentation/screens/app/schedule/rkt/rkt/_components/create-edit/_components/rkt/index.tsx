import { Form, Formik, FormikHelpers } from 'formik'
import React, { useContext, useEffect, useRef } from 'react'
import * as Yup from 'yup'
import { ComponentProps } from '@app/model/ComponentProps'
import SelectBox from '@components/select-box'
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import { useDivisionOptions } from '@domain/redux/e-plantation/division/hook'
import {
  useSubActivityByParam, useTypeSubActivity, useTypeSubActivityRKT
} from '@domain/redux/e-plantation/rkt/hook'
import {
  useSubActivityList,
  useSubActivityOptions,
  useSubActivityOptionsByCategory
} from '@domain/redux/e-plantation/sub-activity/hook'
import TextField from '@mui/material/TextField'
import Grid from '@mui/material/Grid'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import LocalizationProvider from '@mui/lab/LocalizationProvider'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import MobileDatePicker from '@mui/lab/MobileDatePicker'
import InputAdornment from "@mui/material/InputAdornment";
import TodayIcon from '@mui/icons-material/Today'
import Button from '@mui/material/Button'
import { RktFormType } from '@app/model/Rkt'
import {
  RKTCreateEditStateContextType,
  RKTCreateEditContext, RKTCreateEditStateType
} from '@presentation/screens/app/schedule/rkt/rkt/_components/create-edit/context'
import * as _ from "lodash"
import { SubActivityCategory } from '@app/model/SubActivity'
import { OptionProps } from '@app/model/Base'
import { Theme } from '@mui/material/styles'
import makeStyles from '@mui/styles/makeStyles'
import { useSelector } from 'react-redux'
import { RootState } from '@domain/redux/store'
import { CircularProgress } from '@mui/material'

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
    },
    background: "#E5E5E5",
  },
  customVisible: {
    "& .MuiSvgIcon-root-MuiSelect-icon": {
      visibility: 'hidden'
    },
  },
  customArrow: {
    "& .MuiSvgIcon-root": {
      display: "none !important"
    },
  }
}))

export type RKTFormType = RKTCreateEditStateType['step1FormData']
const FormRkt: React.FC<ComponentProps> = ({
  db,
  dispatch,
  ...props
}) => {
  const c = useStyles()
  const { state, setState } = useContext<RKTCreateEditStateContextType>(RKTCreateEditContext)
  const q = props.router?.query as { organizationId: string, year?: string }
  const isEdit = props?.router?.asPath?.includes("update")
  const years = new Date(q?.year || '')?.getFullYear()
  const subActivityType = state.step1FormData?.subActivityType
  const [divId, setDivId] = React.useState('')
  const [typeSubId, setTypeSubId] = React.useState('')
  const initialValue: RKTFormType = {
    organizationId: state.step1FormData?.organizationId || q.organizationId, // state?.step1FormValues?.organizationId || q.organizationId,
    year: years,
    divisionId: state.step1FormData?.divisionId, // state?.step1FormValues?.divisionId || '',
    subActivityType: subActivityType, // state?.step1FormValues?.typeSubActivity || '',
    subActivityId: state.step1FormData?.subActivityId, // state?.step1FormValues?.subActivityId || '',
  }
  const [selectedTypeActivity, selectTypeActivity] = React.useState(subActivityType || "")
  const organizationOptions = useOrganizationOptions({})
  const loadingGetListOrganization = useSelector((state: RootState) => state.ePlantation.organization.organizationsList.loading)
  const divisionOptions = useDivisionOptions({ organization: q.organizationId })
  const loadingGetListDivision = useSelector((state: RootState) => state.ePlantation.division.divisionsList.loading)
  const typeSubActivityOptions = useTypeSubActivityRKT()
  const loadingGetDetailRKT = useSelector((state: RootState) => state.ePlantation.rkt.getdetailRktStatus.loading)
  const loadingGetNormSubActivity = useSelector((state: RootState) => state.ePlantation.baseAndNorm.listNormSubActivity.loading)

  const useSubActivitiOptionsByCategoryNorma = (category?: string): OptionProps<string, string, string>[] => {
    const categories = db.ePlantation.baseAndNorm.listNormSubActivity?.data
    const data = categories?.activity?.filter(e => e?.subActivity?.category === category)?.map(e => ({
      id: e.subActivity?.id || "",
      value: e.subActivity?.id || "",
      displayValue: e.subActivity?.name || ""
    }))
    return data || []
  }
  const subActivitiesOptions = useSubActivitiOptionsByCategoryNorma(selectedTypeActivity)
  const validationSchema = Yup.object({
    organizationId: Yup.string().required('Organisasi tidak boleh kosong'),
    year: Yup.string().required('Tanggal tidak boleh kosong'),
    divisionId: Yup.string().required('Divisi tidak boleh kosong'),
    subActivityType: Yup.string().required('Jenis Sub Aktivitas tidak boleh kosong'),
    subActivityId: Yup.string().required('Sub Aktivitas tidak boleh kosong'),
  })

  const setStep1FormData = (form: RKTFormType) => {
    setState({
      ...state,
      stepIndex: 1,
      step1FormData: {
        ...state?.step1FormData,
        ...form,
      },
      step2FormData: (form.divisionId !== divId || form.subActivityId !== typeSubId) ? [] : state?.step2FormData
    })
    setDivId(form?.divisionId || '')
    setTypeSubId(form?.subActivityId || '')
  }
  const handleNext = (values: RKTFormType, props: FormikHelpers<RKTFormType>) => {
    setStep1FormData(values)
  }

  React.useEffect(() => {
    setDivId(state?.step1FormData?.divisionId || '')
    setTypeSubId(state?.step1FormData?.subActivityId || '')
  }, [state?.step1FormData])

  React.useEffect(() => {
    if (q.organizationId) {
      dispatch.ePlantation.rkt.detailNorma({ organizationId: q.organizationId, year: years })
    }
  }, [q.organizationId])

  const rktDetail = db.ePlantation.rkt.getdetailRktStatus?.data
  const rktCategory = rktDetail?.subActivity?.category
  React.useEffect(() => {
    if (rktCategory) {
      selectTypeActivity(rktCategory)
    }
  }, [rktCategory])

  return (
    <>
      <Formik
        initialValues={initialValue}
        onSubmit={handleNext}
        validationSchema={validationSchema}
        enableReinitialize
      >
        {({ values, errors, setFieldValue, ...formikProps }) => {
          return (
            <Form
              id={`search-rkt-form`}
              aria-label={'form'}
              noValidate
            >
              <Grid container spacing={3}>
                {/* Tahun */}
                <Grid item xs={12} md={6}>
                  <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <MobileDatePicker
                      disabled
                      views={['year']}
                      label="Tahun"
                      value={q?.year}
                      onChange={formikProps.handleChange}
                      renderInput={(params) => <TextField
                        name="year" {...params}
                        className={c?.customDisable}
                        placeholder={'Pilih Tahun'}
                        helperText={
                          formikProps.touched.year && errors.year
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
                          formikProps.touched.year && Boolean(errors.year)
                        } />}
                    />
                  </LocalizationProvider>
                </Grid>
                {/* Organization */}
                <Grid item xs={12} md={6}>
                  <SelectBox
                    required
                    disabled
                    className={c?.customDisable}
                    id={'organizationId'}
                    name={'organizationId'}
                    onChange={formikProps.handleChange}
                    value={values.organizationId}
                    label={'Organisasi'}
                    options={organizationOptions}
                    placeholder={'Pilih Organisasi'}
                    helperText={
                      formikProps.touched.organizationId && errors.organizationId
                    }
                    onBlur={formikProps.handleBlur}
                    error={
                      formikProps.touched.organizationId &&
                      Boolean(errors.organizationId)
                    }
                    endAdornment={
                      <InputAdornment position="end" sx={{
                        animationDuration: '550ms',
                      }}>
                        {
                          loadingGetListOrganization ?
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
                    id={'divisionId'}
                    name={'divisionId'}
                    label={'Kode Divisi'}
                    options={divisionOptions}
                    value={values.divisionId}
                    placeholder={'Pilih Divisi'}
                    onChange={formikProps.handleChange}
                    onBlur={formikProps.handleBlur}
                    required
                    helperText={
                      formikProps.touched.divisionId && errors.divisionId
                    }
                    error={
                      formikProps.touched.divisionId &&
                      Boolean(errors.divisionId)
                    }
                    disabled={isEdit}
                    className={isEdit ? c?.customDisable : `${(loadingGetListDivision === true ? `${c.customArrow}` : '')}`}
                    endAdornment={
                      <InputAdornment position="end" sx={{
                        animationDuration: '550ms',
                      }}>
                        {
                          loadingGetListDivision ?
                            <CircularProgress color='inherit' size={20} className={loadingGetListDivision === true ? `${c.customVisible}` : ''} />
                            :
                            null
                        }
                      </InputAdornment>
                    }
                  />
                </Grid>

                {/* Jenis Sub Aktivitas */}
                <Grid item xs={12} md={6}>
                  <SelectBox
                    required
                    options={typeSubActivityOptions}
                    id={'subActivityType'}
                    name={'subActivityType'}
                    value={values?.subActivityType}
                    label={'Jenis Sub Aktivitas'}
                    placeholder={'Pilih Jenis Sub Aktivitas'}
                    onBlur={formikProps.handleChange}
                    onChange={(event) => {
                      const value = event.target.value as SubActivityCategory | ''
                      formikProps.setValues({
                        ...values,
                        subActivityType: value,
                        subActivityId: ""
                      })
                      selectTypeActivity(value)
                    }}
                    helperText={
                      formikProps.touched.subActivityType && errors.subActivityType
                    }
                    error={
                      formikProps.touched.subActivityType &&
                      Boolean(errors.subActivityType)
                    }
                    disabled={isEdit}
                    className={isEdit ? c?.customDisable : ''}
                    endAdornment={
                      <InputAdornment position="end" sx={{
                        animationDuration: '550ms',
                      }}>
                        {
                          loadingGetDetailRKT ?
                            <CircularProgress color='inherit' size={20} />
                            :
                            null
                        }
                      </InputAdornment>
                    }
                  />
                </Grid>

                {/* Sub Aktivitas */}

                <Grid item xs={12} md={6}>
                  <SelectBox
                    required
                    disabled={!selectedTypeActivity || isEdit}
                    className={!selectedTypeActivity || isEdit ? c?.customDisable : (loadingGetNormSubActivity === true ? `${c.customArrow}` : '')}
                    id={'subActivityId'}
                    name={'subActivityId'}
                    label={'Sub Aktivitas'}
                    placeholder={'Pilih Sub Aktivitas'}
                    options={subActivitiesOptions}
                    value={values.subActivityId}
                    onChange={formikProps.handleChange}
                    onBlur={formikProps.handleBlur}
                    error={formikProps.touched.subActivityId && Boolean(errors.subActivityId)}
                    helperText={formikProps.touched.subActivityId && errors.subActivityId}
                    fullWidth
                    endAdornment={
                      <InputAdornment position="end" sx={{
                        animationDuration: '550ms',
                      }}>
                        {
                          loadingGetNormSubActivity
                            ?
                            <CircularProgress color='inherit' size={20} className={loadingGetNormSubActivity === true ? `${c.customVisible}` : ''} />
                            :
                            null
                        }
                      </InputAdornment>
                    }
                  />
                </Grid>

              </Grid>
              <Grid container spacing={3} sx={{ pt: 3 }}>
                <Grid item xs={12} md={6}>
                  <Button disabled variant="contained" color="secondary" sx={{ width: '100%' }} >Sebelumnya</Button>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Button variant="contained" color="primary" type='submit' sx={{ width: '100%' }} >Selanjutnya</Button>
                </Grid>
              </Grid>
            </Form>
          )
        }}
      </Formik>
    </>
  )
}

const Rkt: React.FC<ComponentProps> = props => {
  return (
    <Container maxWidth={false} className={props.className}>
      <Box sx={{ paddingRight: 18, paddingLeft: 18, marginBottom: 10 }}>
        <FormRkt {...props} />
      </Box>
    </Container>
  )
}

export default Rkt
