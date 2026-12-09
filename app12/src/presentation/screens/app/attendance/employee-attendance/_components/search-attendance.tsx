import { Form, Formik, FormikHelpers } from 'formik'
import React, { useEffect, useRef } from 'react'
import * as Yup from 'yup'
import { ComponentProps } from '@app/model/ComponentProps'
import SelectBox from '@components/select-box'
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import { Grid, TextField } from '@mui/material'
import { AttendanceFormDataFilter } from '@app/model/Attendance'
import LocalizationProvider from '@mui/lab/LocalizationProvider'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import MobileDatePicker from '@mui/lab/MobileDatePicker'
import InputAdornment from "@mui/material/InputAdornment";
import TodayIcon from '@mui/icons-material/Today'
import routes from '@app/presentation/Routes'
import router from 'next/router'
import LoadingButton from '@mui/lab/LoadingButton';
import toInteger from 'lodash/toInteger'

const SearchAttendance: React.FC<ComponentProps> = ({
  db,
  dispatch,
  ...props
}) => {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [stateLoading, setStateLoading] = React.useState(false)
  const initialValue: AttendanceFormDataFilter = {
    organization: '',
    dateAttendance: null,
  }
  const organizationOptions = useOrganizationOptions({})
  const [error, setError] = React.useState(false)
  const validationSchema = Yup.object({
    organization: Yup.string().required('Organisasi tidak boleh kosong'),
    dateAttendance: Yup.string().nullable().required('Tanggal tidak boleh kosong'),
  })
  const handleFilterattendance = async (
    values: AttendanceFormDataFilter,
    actions: FormikHelpers<AttendanceFormDataFilter>
  ) => {
    try {
      const dateArray = new Date(values.dateAttendance!)?.toLocaleDateString('ID-id').split('/')
      const date = {
        year: dateArray[2],
        month: dateArray[1],
        day: dateArray[0]
      }
      const monthDate = toInteger(date.month) < 10 ? `0${date.month}` : `${date.month}`
      const dayDate = toInteger(date.day) < 10 ? `0${date.day}` : `${date.day}`
      const finalDate = `${date.year}-${monthDate}-${dayDate}`
      const wait = (timeToDelay: number | undefined) => new Promise((resolve) => setTimeout(resolve, timeToDelay));
      if (dateArray) {
        setTimeout(() => {
          setStateLoading(true)
        }, 1000)
        await wait(2000)
        await router.push(routes.employeeAttendance + `/${values.organization}?dateAttendance=${finalDate}`)
        actions.resetForm()
      }
    } catch (e) {
      setStateLoading(false)
      setError(true)
    }
  }
  const handleSubmit = handleFilterattendance

  useEffect(() => {
    dispatch.ePlantation.attendance.clearStateCreateAttendance()
  }, [])

  return (
    <>
      <Formik
        initialValues={initialValue}
        onSubmit={handleSubmit}
        validationSchema={validationSchema}
        enableReinitialize
      >
        {({ values, errors, setFieldValue, ...formikProps }) => {
          return (
            <Form
              id={`search-attendance-form`}
              aria-label={'form'}
              noValidate
            >
              <Grid container spacing={3}>
                <Grid item xs={12} md={12}>
                  <SelectBox
                    required
                    id={'organization'}
                    name={'organization'}
                    onChange={(event, elm) => {
                      setFieldValue("organization", event.target.value as string)
                    }}
                    value={values.organization}
                    label={'Organisasi'}
                    options={organizationOptions}
                    placeholder={'Pilih Organisasi'}
                    helperText={
                      formikProps.touched.organization && errors.organization
                    }
                    onBlur={formikProps.handleChange}
                    error={
                      formikProps.touched.organization &&
                      Boolean(errors.organization)
                    }
                  />
                </Grid>

                <Grid item xs={12} md={12}>
                  <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <MobileDatePicker
                      label="Tanggal"
                      inputFormat="dd/MM/yyyy"
                      value={values.dateAttendance}
                      onChange={(newValue) => {
                        setFieldValue("dateAttendance", newValue || null)
                      }}
                      renderInput={(params) =>
                        < TextField
                          {...params}
                          required
                          placeholder={'Pilih Tanggal'}
                          helperText={
                            formikProps.touched.dateAttendance && errors.dateAttendance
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
                            formikProps.touched.dateAttendance && Boolean(errors.dateAttendance)
                          } />}
                    />
                  </LocalizationProvider>
                </Grid>
              </Grid>
              <LoadingButton
                disabled={!Boolean(values.organization) || (values.dateAttendance === null)}
                loading={stateLoading}
                type={'submit'}
                ref={buttonRef}
                className={"mt-24"}
                variant={'contained'}
                color={'primary'}
              >
                Pilih Absensi
              </LoadingButton>
            </Form>
          )
        }}
      </Formik>
    </>
  )
}
export default SearchAttendance