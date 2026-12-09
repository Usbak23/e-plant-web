import { Form, Formik, FormikHelpers, useFormik } from 'formik'
import React, { useRef, useState } from 'react'
import * as Yup from 'yup'
import { ComponentProps } from '@app/model/ComponentProps'
import SelectBox from '@components/select-box'
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import { Grid, TextField } from '@mui/material'
import Button from '@app/presentation/components/button'
import LocalizationProvider from '@mui/lab/LocalizationProvider'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import MobileDatePicker from '@mui/lab/MobileDatePicker'
import InputAdornment from "@mui/material/InputAdornment";
import TodayIcon from '@mui/icons-material/Today'
import routes from '@app/presentation/Routes'
import router from 'next/router'
import LoadingButton from '@mui/lab/LoadingButton';


export interface RKTFormType {
  organization?: string
  dateRKT?: null | Date
  date?: string
}
const SearchRKT: React.FC<ComponentProps> = ({
  db,
  dispatch,
  ...props
}) => {
  const buttonRef = React.useRef(null)
  const [stateLoading, setStateLoading] = useState(false)
  const [value, setValue] = React.useState<Date | undefined>(new Date());
  const initialValue: RKTFormType = {
    organization: '',
    dateRKT: null,
    date: ''
  }
  const organizationOptions = useOrganizationOptions({})
  const [error, setError] = React.useState(false)
  const wait = (timeToDelay: number | undefined) => new Promise((resolve) => setTimeout(resolve, timeToDelay));
  const validationSchema = Yup.object({
    organization: Yup.string().required('Organisasi tidak boleh kosong'),
    dateRKT: Yup.string().nullable().required('Tanggal tidak boleh kosong'),
  })
  const handleFilterrkt = async (
    values: RKTFormType,
    actions: FormikHelpers<RKTFormType>
  ) => {
    try {
      setTimeout(() => {
        setStateLoading(true)
      }, 1000)
      await wait(2000);
      await router.push({
        pathname: routes.rkt + `/${values.organization}`,
        query: {
          // @ts-ignore
          year: values.dateRKT?.toJSON(),
          status: 'draft'
        }
      })
      actions.resetForm()
    } catch (e) {
      setError(true)
    }
  }
  const handleSubmit = handleFilterrkt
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
              id={`search-rkt-form`}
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
                      formikProps.setValues({
                        ...values,
                        organization: event.target.value as string,
                      })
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
                      views={['year']}
                      label="Tahun"
                      value={values.dateRKT}
                      onChange={(newValue) => {
                        if (newValue) {
                          formikProps.setValues({
                            ...values,
                            dateRKT: newValue,
                          })
                        }
                      }}
                      renderInput={(params) => <TextField
                        name="date" {...params}
                        placeholder={'Pilih Tahun'}
                        helperText={
                          formikProps.touched.dateRKT && errors.dateRKT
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
                        required
                        onBlur={formikProps.handleChange}
                        error={
                          formikProps.touched.dateRKT && Boolean(errors.dateRKT)
                        } />}
                    />
                  </LocalizationProvider>
                </Grid>
              </Grid>
              <LoadingButton
                loading={stateLoading}
                variant={'contained'}
                color={'primary'}
                type={'submit'}
                ref={buttonRef}
                disabled={values.organization === '' || values.dateRKT === null}
                className={"mt-16"}
              >
                Pilih RKT
              </LoadingButton>
            </Form>
          )
        }}
      </Formik>
    </>
  )
}
export default SearchRKT