import { Form, Formik, FormikHelpers } from 'formik'
import React, { useRef } from 'react'
import * as Yup from 'yup'
import { ComponentProps } from '@app/model/ComponentProps'
import SelectBox from '@components/select-box'
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import { Grid, TextField } from '@mui/material'
import { useDivisionOptions } from '@domain/redux/e-plantation/division/hook'
import { RkhFormData } from '@app/model/Rkh'
import LocalizationProvider from '@mui/lab/LocalizationProvider'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import MobileDatePicker from '@mui/lab/MobileDatePicker'
import InputAdornment from "@mui/material/InputAdornment";
import TodayIcon from '@mui/icons-material/Today'
import routes from '@app/presentation/Routes'
import router from 'next/router'
import { monthList } from '@app/presentation/utils/data'
import LoadingButton from '@mui/lab/LoadingButton'
import { Theme } from "@mui/material/styles";
import makeStyles from "@mui/styles/makeStyles";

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
    }
  },
}))


const SearchRKH: React.FC<ComponentProps> = ({
  db,
  dispatch,
  ...props
}) => {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const c = useStyles()
  const [value, setValue] = React.useState<Date | null>(new Date());
  const [stateLoading, setStateLoading] = React.useState(false)
  const initialValue: RkhFormData = {
    organization: '',
    divisionId: '',
    dateRkh: null,
    year: '',
    month: ''
  }
  const [selectedOrganization, selectOrganization] = React.useState(
    initialValue.organization
  )
  const [selectedDivision, selectDivision] = React.useState(
    initialValue.divisionId
  )
  const organizationOptions = useOrganizationOptions({})
  const [error, setError] = React.useState(false)
  const divisionOptions = useDivisionOptions({ organization: selectedOrganization })
  const wait = (timeToDelay: number | undefined) => new Promise((resolve) => setTimeout(resolve, timeToDelay));
  const validationSchema = Yup.object({
    organization: Yup.string().required('Organisasi tidak boleh kosong'),
    divisionId: Yup.string().required('Divisi tidak boleh kosong'),
    year: Yup.string().required('Tahun tidak boleh kosong'),
    month: Yup.string().required('Bulan tidak boleh kosong'),
  })
  const handleFilterRKH = async (
    values: RkhFormData,
    actions: FormikHelpers<RkhFormData>
  ) => {
    try {
      setTimeout(() => {
        setStateLoading(true)
      }, 1000)
      await wait(2000)
      await router.push(routes.rkh + `/${values.divisionId}?month=${values.month}&year=${values.year}`)
      actions.resetForm()
    } catch (e) {
      setError(true)
    }
  }
  const handleSubmit = handleFilterRKH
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
              id={`search-rkh-form`}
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
                        divisionId: '',
                      })
                      selectOrganization(event.target.value as string)
                      selectDivision('')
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
                    id={'divisionId'}
                    name={'divisionId'}
                    disabled={!Boolean(selectedOrganization)}
                    className={!Boolean(selectedOrganization) ? c?.customDisable : ''}
                    value={values.divisionId}
                    onChange={(event, elm) => {
                      formikProps.setValues({
                        ...values,
                        divisionId: event.target.value as string,
                      })
                      selectDivision(event.target.value as string)
                    }}
                    label={'Divisi'}
                    options={divisionOptions}
                    placeholder={'Pilih Divisi'}
                    helperText={
                      formikProps.touched.divisionId && errors.divisionId
                    }
                    onBlur={formikProps.handleChange}
                    error={
                      formikProps.touched.divisionId && Boolean(errors.divisionId)
                    }
                  />
                </Grid>
                <Grid item xs={12} md={12}>
                  <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <MobileDatePicker
                      views={['year']}
                      label="Tahun"
                      value={values.dateRkh}
                      onChange={(newValue) => {
                        formikProps.setValues({
                          ...values,
                          dateRkh: newValue,
                          year: newValue?.getFullYear().toString(),
                        })
                      }}
                      renderInput={(params) => <TextField
                        name="year" {...params}
                        placeholder={'Pilih Tahun'}
                        helperText={
                          formikProps.touched.year && errors.year
                        }
                        InputLabelProps={{ shrink: true }}
                        required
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
                <Grid item xs={12} md={12}>
                  <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <SelectBox
                      required
                      id={'month'}
                      name={'month'}
                      onChange={(event, elm) => {
                        formikProps.setValues({
                          ...values,
                          month: event.target.value as string,
                        })
                      }}
                      value={values.month}
                      label={'Bulan'}
                      options={monthList}
                      placeholder={'Pilih Bulan'}
                      helperText={
                        formikProps.touched.month && errors.month
                      }
                      onBlur={formikProps.handleChange}
                      error={
                        formikProps.touched.month &&
                        Boolean(errors.month)
                      }
                    />
                  </LocalizationProvider>
                </Grid>
              </Grid>
              <LoadingButton
                type={'submit'}
                loading={stateLoading}
                ref={buttonRef}
                className={"mt-16"}
                variant={'contained'}
                color={'primary'}
                disabled={values.organization === '' || values.divisionId === '' || values.year === '' || values.month === ''}
              >
                Pilih RKH
              </LoadingButton>
            </Form>
          )
        }}
      </Formik>
    </>
  )
}
export default SearchRKH