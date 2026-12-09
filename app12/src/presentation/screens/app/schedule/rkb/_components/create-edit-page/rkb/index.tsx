import { Form, Formik, FormikFormProps, FormikHelpers, FormikValues } from 'formik'
import React, { useContext, useEffect, useRef } from 'react'
import * as Yup from 'yup'
import { ComponentProps } from '@app/model/ComponentProps'
import SelectBox from '@components/select-box'
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import { useDivisionOptions } from '@domain/redux/e-plantation/division/hook'
import { useTypeSubActivityRKT } from '@domain/redux/e-plantation/rkt/hook'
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

import {
  RKBCreateEditStateContextType,
  RKBCreateEditContext,
  RKBCreateEditStateType
} from '@presentation/screens/app/schedule/rkb/_components/create-edit-page/context'
import * as _ from "lodash"
import { SubActivityCategory } from '@app/model/SubActivity'

export type RKBFormType = RKBCreateEditStateType['step1FormData']
const FormRKB: React.FC<ComponentProps> = ({
  db,
  dispatch,
  ...props
}) => {
  const { state, setState } = useContext<RKBCreateEditStateContextType>(RKBCreateEditContext)
  const q = props.router?.query as { divisionId: string, year?: string, month?: string, subActivityId: string, typeSubActivityId: string }
  const divisionDetail = db.ePlantation.division.divisionDetail.data
  const year = q?.year ? new Date(q.year) : new Date()
  const subActivityType = state.step1FormData?.subActivityType
  const initialValue: RKBFormType = {
    organizationId: state.step1FormData?.organizationId || divisionDetail?.organization?.id,
    year: q.year,
    divisionId: state.step1FormData?.divisionId || q.divisionId,
    subActivityType: subActivityType || q?.typeSubActivityId,
    subActivityId: state.step1FormData?.subActivityId || q?.subActivityId,
    month: q.month
  }
  const [selectedTypeActivity, selectTypeActivity] = React.useState(subActivityType || q?.typeSubActivityId)
  const [optionSubActivity, setOptionSubActivity] = React.useState([])
  const organizationOptions = useOrganizationOptions({})
  const divisionOptions = useDivisionOptions({ organization: divisionDetail?.organization?.id })
  const typeSubActivityOptions = useTypeSubActivityRKT()

  const validationSchema = Yup.object({
    organizationId: Yup.string().required('Organisasi tidak boleh kosong'),
    year: Yup.string().required('Tanggal tidak boleh kosong'),
    month: Yup.string().required('Bulan tidak boleh kosong'),
    divisionId: Yup.string().required('Divisi tidak boleh kosong'),
    subActivityType: Yup.string().required('Jenis Sub Aktivitas tidak boleh kosong'),
    subActivityId: Yup.string().required('Sub Aktivitas tidak boleh kosong'),
  })

  const setStep1FormData = (form: RKBFormType) => setState({
    ...state,
    stepIndex: 1,
    step1FormData: {
      ...state?.step1FormData,
      ...form,
    }
  })
  const handleNext = (values: RKBFormType, props: FormikHelpers<RKBFormType>) => {
    setStep1FormData(values)
  }
  async function getDetailNorma() {
    const res = await dispatch.ePlantation.rkt.detailNorma({ organizationId: divisionDetail?.organization?.id, year: year.getFullYear() }).unwrap()
    const activity = res?.data?.response?.activity?.activity
    const optionSubActivity = activity?.filter((e: any) => e?.subActivity?.category === (selectedTypeActivity || q?.typeSubActivityId))?.map((e: any) => ({
      id: e.subActivity?.id || "",
      value: e.subActivity?.id || "",
      displayValue: e.subActivity?.name || ""
    }))
    setOptionSubActivity(optionSubActivity)
  }
  React.useEffect(() => {
    if (divisionDetail?.organization?.id && (selectedTypeActivity || q?.typeSubActivityId)) {
      getDetailNorma()
    }
  }, [divisionDetail?.organization?.id, (selectedTypeActivity || q?.typeSubActivityId)])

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
                <Grid item xs={12} md={6}>
                  <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <MobileDatePicker
                      disabled={true}
                      views={['year']}
                      label="Tahun"
                      value={q?.year}
                      onChange={formikProps.handleChange}
                      renderInput={(params) => <TextField
                        required
                        {...params}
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
                        onBlur={formikProps.handleChange}
                        error={
                          formikProps.touched.year && Boolean(errors.year)
                        } />}
                    />
                  </LocalizationProvider>
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    id={'month'}
                    name={'month'}
                    value={q.month}
                    onChange={formikProps.handleChange}
                    onBlur={formikProps.handleBlur}
                    required
                    helperText={
                      formikProps.touched.month && errors.month
                    }
                    label={'Bulan'}
                    error={
                      formikProps.touched.month &&
                      Boolean(errors.month)
                    }
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position={'end'}>
                          <TodayIcon />
                        </InputAdornment>
                      )
                    }}
                    disabled={true}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <SelectBox
                    required
                    disabled={true}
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
                    disabled
                    error={
                      formikProps.touched.divisionId &&
                      Boolean(errors.divisionId)
                    }
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <SelectBox
                    required
                    options={typeSubActivityOptions}
                    id={'subActivityType'}
                    name={'subActivityType'}
                    value={values.subActivityType}
                    label={'Jenis Sub Aktivitas'}
                    placeholder={'Pilih Jenis Sub Aktivitas'}
                    onBlur={formikProps.handleChange}
                    onChange={(event) => {
                      const value = event.target.value as SubActivityCategory | ''
                      if (value !== selectedTypeActivity) {
                        formikProps.setValues({
                          ...values,
                          subActivityType: value,
                          subActivityId: ""
                        })
                        setState({ ...state, typeSubActivitySelected: value })
                        selectTypeActivity(value)

                      }
                    }}
                    helperText={
                      formikProps.touched.subActivityType && errors.subActivityType
                    }
                    error={
                      formikProps.touched.subActivityType &&
                      Boolean(errors.subActivityType)
                    }
                  />
                </Grid>

                {/* Sub Aktivitas */}

                <Grid item xs={12} md={6}>
                  <SelectBox
                    required
                    disabled={!selectedTypeActivity}
                    id={'subActivityId'}
                    name={'subActivityId'}
                    label={'Sub Aktivitas'}
                    placeholder={'Pilih Sub Aktivitas'}
                    options={optionSubActivity}
                    value={values.subActivityId}
                    onChange={formikProps.handleChange}
                    onBlur={formikProps.handleBlur}
                    error={formikProps.touched.subActivityId && Boolean(errors.subActivityId)}
                    helperText={formikProps.touched.subActivityId && errors.subActivityId}
                    fullWidth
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

const RKB: React.FC<ComponentProps> = props => {
  return (
    <Container maxWidth={false} className={props.className}>
      <Box sx={{ paddingRight: 18, paddingLeft: 18 }}>
        <FormRKB {...props} />
      </Box>
    </Container>
  )
}

export default RKB
