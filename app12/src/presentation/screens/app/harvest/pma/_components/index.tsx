import { useFormik } from 'formik'
import React, { useContext, useEffect, useState } from 'react'
import * as Yup from 'yup'
import { ComponentProps } from '@app/model/ComponentProps'
import SelectBox from '@components/select-box'
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField'
import Autocomplete from '@mui/material/Autocomplete'
import { useDivisionOptions } from '@domain/redux/e-plantation/division/hook'
import LocalizationProvider from '@mui/lab/LocalizationProvider'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import MobileDatePicker from '@mui/lab/MobileDatePicker'
import InputAdornment from "@mui/material/InputAdornment";
import TodayIcon from '@mui/icons-material/Today'
import routes from '@app/presentation/Routes'
import router from 'next/router'
import { formatDateFromString } from '@app/presentation/utils/data'
import { useEmployeeOptionsAutobox } from '@domain/redux/e-plantation/employee/hook'
import { Theme } from '@mui/material/styles'
import makeStyles from '@mui/styles/makeStyles'
import PMATableContext, { PMATableContextType } from '../contex'
import LoadingButton from '@mui/lab/LoadingButton';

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

export interface PMAFormData {
  organization?: string
  divisionId?: string
  datePMA?: Date | null
  userLogin?: any
}

const SearchPMA: React.FC<ComponentProps> = ({
  db,
  dispatch,
  ...props
}) => {
  const c = useStyles()
  const context = useContext<PMATableContextType>(PMATableContext)
  const [error, setError] = useState(false)
  const [setSuccess, setStateSuccess] = useState(false)
  const [stateLoading, setStateLoading] = useState(false)

  const formik = useFormik({
    initialValues: {
      organization: '',
      divisionId: '',
      datePMA: null,
      userLogin: '',
    },
    validationSchema: Yup.object({
      organization: Yup.string().required('Organisasi tidak boleh kosong'),
      divisionId: Yup.string().required('Divisi tidak boleh kosong'),
      datePMA: Yup.string().nullable().required('Tanggal PMA tidak boleh kosong'),
      userLogin: Yup.string().required('Mandor tidak boleh kosong')
    }),
    onSubmit: async (values) => {
      try {
        const date = formatDateFromString(values.datePMA)
        if (date) {
          const wait = (timeToDelay: number | undefined) => new Promise((resolve) => setTimeout(resolve, timeToDelay));
          setTimeout(() => {
            setStateLoading(true)
          }, 1000)
          await wait(2000);
          await router.push(routes.pma + `/${values.divisionId}?datePMA=${date}&foremanId=${values?.userLogin}`)
        }
        formik.resetForm()
        setStateSuccess(true)
      } catch (e) {
        setStateSuccess(false)
        setError(false)
      }
    }
  })
  const [selectForeman, setSelectForeman] = useState<any>(null)
  const employeeOptions = useEmployeeOptionsAutobox({ division: formik.values?.divisionId })
  //phase 1
  const organizationOptions = useOrganizationOptions({})
  const [selectOrganization, setSelectOrganization] = useState(formik.initialValues.organization)
  const [selectDivision, setSelectDivision] = useState(formik.initialValues.divisionId)
  const divisionOptions = useDivisionOptions({ organization: selectOrganization })

  useEffect(() => {
    dispatch.ePlantation.pma.clearStatePmaPaging()
  }, [])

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
                label="Tanggal PMA"
                value={formik.values.datePMA}
                inputFormat="dd/MM/yyyy"
                onChange={(newValue) => {
                  formik.setValues({
                    ...formik.values,
                    datePMA: newValue || null,
                  })
                }}
                renderInput={(params) => <TextField
                  {...params}
                  required
                  placeholder={'Pilih Tanggal'}
                  helperText={
                    formik.touched.datePMA && formik.errors.datePMA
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
                    formik.touched.datePMA && Boolean(formik.errors.datePMA)
                  } />}
              />
            </LocalizationProvider>
          </Grid>
          <Grid item xs={12} md={12}>
            <Autocomplete
              id="user-login-pma"
              options={employeeOptions}
              disabled={formik.values.divisionId === ''}
              className={formik.values.divisionId === '' ? c?.customDisable : ''}
              getOptionLabel={(option) => `${option.label}`}
              value={selectForeman}
              sx={{ width: 'auto' }}
              autoHighlight
              onChange={(e, newVal) => {
                formik.setValues({
                  ...formik.values,
                  userLogin: newVal?.id,
                })
                setSelectForeman(newVal)
              }}
              renderInput={(params) => (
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
          className="mt-16"
          size={'medium'}
          type="submit"
          variant="contained"
          color={'primary'}
          onClick={(e: any) => {
            context.updateContext({
              ...context.state,
              params: {
                ...context.state?.params,
                organizationId: selectOrganization,
                divisionId: selectDivision,
              }
            })
          }}
        >Pilih PMA</LoadingButton>
      </form>
    </>
  )
}
export default SearchPMA