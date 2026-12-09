import { useFormik } from 'formik'
import React, { useEffect, useState } from 'react'
import * as Yup from 'yup'
import { ComponentProps } from '@app/model/ComponentProps'
import SelectBox from '@components/select-box'
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import Autocomplete from '@mui/material/Autocomplete'
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField'
import { useDivisionOptions } from '@domain/redux/e-plantation/division/hook'
import LocalizationProvider from '@mui/lab/LocalizationProvider'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import MobileDatePicker from '@mui/lab/MobileDatePicker'
import InputAdornment from "@mui/material/InputAdornment";
import TodayIcon from '@mui/icons-material/Today'
import routes from '@app/presentation/Routes'
import router from 'next/router'
import { formatDateFromString } from '@app/presentation/utils/data'
import { employeeListToOptionProps, employeeListToOptionSearch, useEmployeeOptions, useEmployeeOptionsAutobox, useForemanListTopOptionProps } from '@domain/redux/e-plantation/employee/hook'
import { Theme } from "@mui/material/styles";
import makeStyles from "@mui/styles/makeStyles";
import LoadingButton from '@mui/lab/LoadingButton';
import { useSelector } from 'react-redux'
import { RootState } from '@domain/redux/store'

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
export interface BPKBPSFormData {
  organization?: string
  divisionId?: string
  dateBPKBS?: Date | null
  userLogin?: any
}

const SearchBPBKS: React.FC<ComponentProps> = ({
  db,
  dispatch,
  ...props
}) => {
  const employeesList = useSelector((state: RootState) => state.ePlantation.employee?.employeesList.data || [])

  const c = useStyles()
  const [error, setError] = useState(false)
  const [stateLoading, setStateLoading] = useState(false)

  const formik = useFormik({
    initialValues: {
      organization: '',
      divisionId: '',
      dateBPKBS: null,
      userLogin: '',
    },
    validationSchema: Yup.object({
      organization: Yup.string().required('Organisasi tidak boleh kosong'),
      divisionId: Yup.string().required('Divisi tidak boleh kosong'),
      dateBPKBS: Yup.string().nullable().required('Tanggal BPBKS tidak boleh kosong'),
      userLogin: Yup.string().required('Mandor tidak boleh kosong')
    }),
    onSubmit: async (values) => {
      try {
        const dateBPKBS = formatDateFromString(values?.dateBPKBS)
        if (dateBPKBS) {
          const wait = (timeToDelay: number | undefined) => new Promise((resolve) => setTimeout(resolve, timeToDelay));
          // === Usage ===
          // Some code before
          setTimeout(() => {
            setStateLoading(true)
          }, 1000)
          await wait(2000);
          await router.push(routes.bpbks + `/${values.divisionId}?dateBpbks=${dateBPKBS}&foremanId=${values.userLogin}`)
        }
      } catch (e) {
        setError(false)
      }
    }
  })
  const organizationOptions = useOrganizationOptions({})
  const [selectForeman, setSelectForeman] = useState<any>(null)
  // phase 1
  const employeeOptions = employeeListToOptionSearch(employeesList)
  const [selectOrganization, setSelectOrganization] = useState(formik.initialValues.organization)
  const [selectDivision, setSelectDivision] = useState(formik.initialValues.divisionId)
  const divisionOptions = useDivisionOptions({ organization: selectOrganization })
  useEffect(() => {
    dispatch.ePlantation.bpbks.clearStatePagingBPBKS()
  }, [])
  useEffect(() => {
    if (formik.values?.divisionId)
      dispatch.ePlantation.employee.getEmployeeList({ division: formik.values?.divisionId })
  }, [formik.values?.divisionId])

  return (
    <>
      <form
        id={`search-bpkbs-form`}
        aria-label={'form'}
        noValidate
        onSubmit={formik.handleSubmit}
      >
        <Grid container spacing={3}>
          <Grid item xs={12} md={12}>
            <SelectBox
              required
              id={'organization'}
              name={'organization'}
              onChange={(event, elm) => {
                formik.setValues({
                  ...formik.values,
                  organization: event.target.value as string,
                  divisionId: '',
                })
                setSelectOrganization(event.target.value as string)
                setSelectDivision('')
                setSelectForeman(null)
              }}
              value={formik.values.organization}
              label={'Organisasi'}
              options={organizationOptions}
              placeholder={'Pilih Organisasi'}
              helperText={
                formik.touched.organization && formik.errors.organization
              }
              onBlur={formik.handleChange}
              error={
                formik.touched.organization &&
                Boolean(formik.errors.organization)
              }
            />
          </Grid>
          <Grid item xs={12} md={12}>
            <SelectBox
              required
              id={'divisionId'}
              name={'divisionId'}
              disabled={!Boolean(selectOrganization)}
              className={!Boolean(selectOrganization) ? c?.customDisable : ''}
              value={formik.values.divisionId}
              onChange={(event, elm) => {
                formik.setValues({
                  ...formik.values,
                  divisionId: event.target.value as string,
                })
                setSelectDivision(event.target.value as string)
                setSelectForeman(null)
              }}
              label={'Divisi'}
              options={divisionOptions}
              placeholder={'Pilih Divisi'}
              helperText={
                formik.touched.divisionId && formik.errors.divisionId
              }
              onBlur={formik.handleChange}
              error={
                formik.touched.divisionId && Boolean(formik.errors.divisionId)
              }
            />
          </Grid>
          <Grid item xs={12} md={12}>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <MobileDatePicker
                label="Tanggal BPBKS"
                inputFormat="dd/MM/yyyy"
                value={formik.values.dateBPKBS}
                onChange={(newValue) => {
                  formik.setValues({
                    ...formik.values,
                    dateBPKBS: newValue || null,
                  })
                }}
                renderInput={(params) => <TextField
                  {...params}
                  placeholder={'Pilih Tanggal'}
                  helperText={
                    formik.touched.dateBPKBS && formik.errors.dateBPKBS
                  }
                  InputProps={{
                    ...params.InputProps,
                    autoComplete: 'off',
                    endAdornment: (
                      <InputAdornment position={'end'}>
                        <TodayIcon />
                      </InputAdornment>
                    )
                  }}
                  InputLabelProps={{ shrink: true }}
                  onBlur={formik.handleChange}
                  error={
                    formik.touched.dateBPKBS && Boolean(formik.errors.dateBPKBS)
                  }
                  required
                />}
              />
            </LocalizationProvider>
          </Grid>
          <Grid item xs={12} md={12}>
            <Autocomplete
              id="user-login-bpbks"
              options={employeeOptions}
              disabled={formik.values.divisionId === ''}
              className={formik.values.divisionId === '' ? c?.customDisable : ''}
              autoHighlight
              getOptionLabel={(option) => `${option.label}`}
              value={selectForeman}
              sx={{ width: 'auto' }}
              onChange={(_e, newVal) => {
                formik.setValues({
                  ...formik.values,
                  userLogin: newVal?.id,
                })
                setSelectForeman(newVal)
              }}
              renderInput={(params: any) => (
                <TextField
                  {...params}
                  label={'Mandor'}
                  InputLabelProps={{ shrink: true }}
                  placeholder={"Pilih Mandor"}
                  inputProps={{
                    ...params.inputProps,
                    autoComplete: 'off',
                  }}
                  onBlur={formik.handleBlur}
                  error={formik.touched.userLogin && Boolean(formik.errors.userLogin)}
                  helperText={formik.touched.userLogin && formik.errors.userLogin}
                  required
                />
              )}
            />
          </Grid>
        </Grid>
        <LoadingButton
          loading={stateLoading}
          disabled={!Boolean(selectOrganization) || (!Boolean(selectDivision)) || formik.values.dateBPKBS === null || (!Boolean(selectForeman))}
          className="mt-16"
          size={'medium'}
          type="submit"
          variant="contained"
          color={'primary'}
        >Pilih BPBKS</LoadingButton>
      </form>
    </>
  )
}
export default SearchBPBKS