import {useFormik} from "formik"
import React, {useEffect, useState} from "react"
import * as Yup from 'yup'
import {ComponentProps} from "@app/model/ComponentProps"
import {useOrganizationOptions} from "@domain/redux/e-plantation/organization/hook"
import SelectBox from "@app/presentation/components/select-box"
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField'
import LocalizationProvider from '@mui/lab/LocalizationProvider'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import MobileDatePicker from '@mui/lab/MobileDatePicker'
import InputAdornment from "@mui/material/InputAdornment";
import TodayIcon from '@mui/icons-material/Today'
import router from "next/router"
import Autocomplete from '@mui/material/Autocomplete'
import routes from '@app/presentation/Routes'
import {useDivisionOptions} from "@domain/redux/e-plantation/division/hook"
import {useEmployeeOptions, useEmployeeOptionsAutobox, useForemanListTopOptionProps} from '@domain/redux/e-plantation/employee/hook'
import {formatDateFromString} from "@app/presentation/utils/data"
import {Theme} from "@mui/material/styles";
import makeStyles from "@mui/styles/makeStyles";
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
export interface BKMSearchType {
  organization?: string
  division?: string
  dateBkm?: Date | null
  userLoginBKM?: any
}

const SearchBKM: React.FC<ComponentProps> = ({
  db,
  dispatch,
  ...props
}) => {
  const c = useStyles()
  const [error, setError] = useState(false)
  const [setSuccess, setStateSuccess] = useState(false)
  const [stateLoading, setStateLoading] = useState(false)
  const formik = useFormik({
    initialValues: {
      organization: '',
      division: '',
      dateBkm: null,
      userLoginBKM: '',
    },
    validationSchema: Yup.object({
      organization: Yup.string().required('Organisasi tidak boleh kosong'),
      division: Yup.string().required('Divisi tidak boleh kosong'),
      dateBkm: Yup.string().nullable().required('Tanggal tidak boleh kosong'),
      userLoginBKM: Yup.string().required('Mandor Panen tidak boleh kosong'),
    }),
    onSubmit: async (values) => {
      try {
        const dateBkm = formatDateFromString(values.dateBkm)
        if (dateBkm && values.division && values.userLoginBKM) {
          const wait = (timeToDelay: number | undefined) => new Promise((resolve) => setTimeout(resolve, timeToDelay));
          setTimeout(() => {
            setStateLoading(true)
          }, 1000)
          await wait(2000);
          const url = `${routes.bkm}/${values.division}?dateBkm=${encodeURIComponent(dateBkm)}&foremanId=${encodeURIComponent(values.userLoginBKM)}`
          await router.push(url)
          formik.resetForm()
          setStateSuccess(true)
        }
      } catch (e) {
        setError(true)
        setStateSuccess(false)
      }
    }
  })
  const organizationOptions = useOrganizationOptions({})
  const [selectOrganization, setSelectOrganization] = useState(formik.initialValues.organization)
  const [selectDivision, setSelectDivision] = useState(formik.initialValues.division)
  const divisionOptions = useDivisionOptions({organization: selectOrganization})
  const employeeOptions = useEmployeeOptionsAutobox({division: formik.values?.division})
  // phase 1
  // const employeeOptions = useForemanListTopOptionProps({ division: formik.values?.division })
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);

  useEffect(() => {
    dispatch.ePlantation.bkm.clearStateGetBkmPaging()
  }, [])

  return (
    <>
      <form
        id={`search-bkm-take-care-form`}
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
                  division: ''
                })
                setSelectOrganization(event.target.value as string)
                setSelectDivision('')
                setSelectedEmployee(null)
              }}
              options={organizationOptions}
              value={formik.values.organization}
              label={'Organisasi'}
              placeholder={'Pilih Organisasi'}
              helperText={formik.touched.organization && formik.errors.organization}
              error={formik.touched.organization && Boolean(formik.errors.organization)}
            />
          </Grid>
          <Grid item xs={12} md={12}>
            <SelectBox
              required
              id={'division'}
              name={'divisions'}
              placeholder={'Pilih Divisi'}
              className={!Boolean(selectOrganization) ? c?.customDisable : ''}
              disabled={!Boolean(selectOrganization)}
              value={formik.values.division}
              onChange={(event) => {
                formik.setValues({
                  ...formik.values,
                  division: event.target.value as string
                })
                setSelectDivision(event.target.value as string)
                setSelectedEmployee(null)
              }}
              label={'Divisi'}
              options={divisionOptions}
              helperText={formik.touched.division && formik.errors.division}
              error={formik.touched.division && Boolean(formik.errors.division)}
            />
          </Grid>
          <Grid item xs={12} md={12}>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <MobileDatePicker
                label="Tanggal BKM"
                value={formik.values.dateBkm}
                inputFormat="dd/MM/yyyy"
                onChange={(newValue) => {
                  formik.setValues({
                    ...formik.values,
                    dateBkm: newValue || null,
                  })
                }}
                renderInput={(params) => <TextField
                  {...params}
                  placeholder={'Pilih Tanggal'}
                  helperText={
                    formik.touched.dateBkm && formik.errors.dateBkm
                  }
                  required
                  InputProps={{
                    ...params.InputProps,
                    autoComplete: 'off',
                    endAdornment: (
                      <InputAdornment position={'end'}>
                        <TodayIcon />
                      </InputAdornment>
                    )
                  }}
                  InputLabelProps={{shrink: true}}
                  onBlur={formik.handleChange}
                  error={
                    formik.touched.dateBkm && Boolean(formik.errors.dateBkm)
                  } />}
              />
            </LocalizationProvider>
          </Grid>
          <Grid item xs={12} md={12}>
            <Autocomplete
              id="userLoginBKM"
              options={employeeOptions}
              disabled={formik.values.division === ''}
              className={formik.values.division === '' ? c?.customDisable : ''}
              autoHighlight
              getOptionLabel={(option) => `${option.label}`}
              value={selectedEmployee!}
              sx={{width: 'auto'}}
              onChange={(_e, newVal) => {
                formik.setValues({
                  ...formik.values,
                  userLoginBKM: newVal?.id,
                })
                setSelectedEmployee(newVal)
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label={'Mandor Panen'}
                  InputLabelProps={{shrink: true}}
                  placeholder={"Pilih Mandor"}
                  inputProps={{
                    ...params.inputProps,
                    autoComplete: 'off',
                  }}
                  onBlur={formik.handleBlur}
                  error={formik.touched.userLoginBKM && Boolean(formik.errors.userLoginBKM)}
                  helperText={formik.touched.userLoginBKM && formik.errors.userLoginBKM}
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
        >Pilih BKM</LoadingButton>
      </form>
    </>
  )

}

export default SearchBKM