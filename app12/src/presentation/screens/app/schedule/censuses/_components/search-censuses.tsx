import { Form, Formik, FormikHelpers } from 'formik'
import React, { useEffect, useRef, useState } from 'react'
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
import * as _ from 'lodash'
import { useDivisionOptions } from '@domain/redux/e-plantation/division/hook'
import { Theme } from "@mui/material/styles";
import makeStyles from "@mui/styles/makeStyles";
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
  },
}))

const SearchAttendance: React.FC<ComponentProps> = ({
  db,
  dispatch,
  ...props
}) => {
  const c = useStyles()
  const statusNetwork = networkStatus()
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [stateLoading, setStateLoading] = React.useState(false)
  const initialValue = {
    organization: '',
    division: '',
    year: null,
  }
  const [org, setOrg] = useState('')
  const [selectDivision, setSelectDivision] = useState(initialValue.division)
  const organizationOptions = useOrganizationOptions({})
  const divisionOptions = useDivisionOptions({ organization: org })
  const [error, setError] = React.useState(false)
  const validationSchema = Yup.object({
    organization: Yup.string().required('Organisasi tidak boleh kosong'),
    division: Yup.string().required('Divisi tidak boleh kosong'),
    year: Yup.string().nullable().required('Tanggal tidak boleh kosong'),
  })
  const handleFilterattendance = async (
    values: any,
    actions: FormikHelpers<any>
  ) => {
    try {
      const finalYear = new Date(values?.year)?.getFullYear()
      if (finalYear) {
        const wait = (timeToDelay: number | undefined) => new Promise((resolve) => setTimeout(resolve, timeToDelay));
        setTimeout(() => {
          setStateLoading(true)
        }, 1000)
        await wait(2000);
        await router.push(routes.censuses + `/${values.division}?year=${finalYear}`)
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
                      setOrg(event.target.value as string)
                      setFieldValue("organization", event.target.value as string)
                      setSelectDivision('')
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
                  <SelectBox
                    required
                    id={'division'}
                    name={'division'}
                    onChange={(event, elm) => {
                      setFieldValue("division", event.target.value as string)
                      setSelectDivision(event.target.value as string)
                    }}
                    value={values.division}
                    label={'Divisi'}
                    options={divisionOptions}
                    placeholder={'Pilih Divisi'}
                    helperText={
                      formikProps.touched.division && errors.division
                    }
                    onBlur={formikProps.handleChange}
                    error={
                      formikProps.touched.division &&
                      Boolean(errors.division)
                    }
                    disabled={org === ''}
                    className={org === '' ? c?.customDisable : ''}
                  />
                </Grid>
                <Grid item xs={12} md={12}>
                  <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <MobileDatePicker
                      label="Tahun"
                      views={['year']}
                      value={values.year}
                      onChange={(newValue) => {
                        setFieldValue("year", newValue || null)
                      }}
                      renderInput={(params) =>
                        < TextField
                          {...params}
                          required
                          placeholder={'Pilih Tahun'}
                          helperText={
                            formikProps.touched.year && errors.year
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
                            formikProps.touched.year && Boolean(errors.year)
                          } />}
                    />
                  </LocalizationProvider>
                </Grid>
              </Grid>
              <LoadingButton
                loading={stateLoading}
                type={'submit'}
                ref={buttonRef}
                className={"mt-24"}
                variant={'contained'}
                color={'primary'}
                disabled={!Boolean(org) || (!Boolean(selectDivision)) || values.year === null}
              >
                Pilih Sensus
              </LoadingButton>
            </Form>
          )
        }}
      </Formik>
    </>
  )
}
export default SearchAttendance