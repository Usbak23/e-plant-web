import {useFormik} from 'formik'
import React, {useState} from 'react'
import * as Yup from 'yup'
import {ComponentProps} from '@app/model/ComponentProps'
import SelectBox from '@components/select-box'
import {useOrganizationOptions} from '@domain/redux/e-plantation/organization/hook'
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField'
import Autocomplete from '@mui/material/Autocomplete'
import {useDivisionOptions} from '@domain/redux/e-plantation/division/hook'
import Button from '@app/presentation/components/button'
import LoadingButton from '@mui/lab/LoadingButton';
import LocalizationProvider from '@mui/lab/LocalizationProvider'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import MobileDatePicker from '@mui/lab/MobileDatePicker'
import InputAdornment from "@mui/material/InputAdornment";
import TodayIcon from '@mui/icons-material/Today'
import routes from '@app/presentation/Routes'
import router from 'next/router'
import {useEmployeeOptions, useEmployeeOptionsAutobox, useForemanOptionsAutobox} from '@domain/redux/e-plantation/employee/hook'
import {Theme} from '@mui/material/styles'
import makeStyles from '@mui/styles/makeStyles'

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
  dateBKMTakeCare?: Date | string

}

const SearchBKMTakeCare: React.FC<ComponentProps> = ({
  db,
  dispatch,
  ...props
}) => {
  const c = useStyles()
  const [error, setError] = useState(false)
  const [stateLoading, setStateLoading] = useState(false)
  const formik = useFormik({
    initialValues: {
      organization: '',
      divisionId: '',
      dateBKMTakeCare: null,
      dateBKMString: '',
      userBKMTakeCareId: '',
    },
    validationSchema: Yup.object({
      organization: Yup.string().required('Organisasi tidak boleh kosong'),
      divisionId: Yup.string().required('Divisi tidak boleh kosong'),
      dateBKMTakeCare: Yup.string().nullable().required('Tanggal BKM Rawat tidak boleh kosong'),
      userBKMTakeCareId: Yup.string().required('Mandor tidak boleh kosong')
    }),
    onSubmit: async (values) => {
      try {
        // @ts-ignore
        const [day, month, year] = values.dateBKMString?.split("/")
        const date = `${year}-${month}-${day}`
        setTimeout(() => {
          setStateLoading(true)
        }, 10)
        await router.push(routes.bkmRawat + `/${values.divisionId}?dateBKMTakeCare=${date}&foremanId=${values?.userBKMTakeCareId}`)
        // }
      } catch (e) {
        setError(false)
        setStateLoading(false)
      }
    }
  })
  const [selectForeman, setSelectForeman] = useState<any>()
  const employeeOption = useEmployeeOptionsAutobox({division: formik.values?.divisionId})
  // phase 1
  // const employeeOption = useForemanOptionsAutobox({ division: formik.values?.divisionId }, "Mandor Rawat")
  const organizationOptions = useOrganizationOptions({})
  const [selectOrganization, setSelectOrganization] = useState(formik.initialValues.organization)
  const [selectDivision, setSelectDivision] = useState(formik.initialValues.divisionId)
  const divisionOptions = useDivisionOptions({organization: selectOrganization})

  React.useEffect(() => {
    // dispatch.ePlantation.bkmTakeCare.clearStateGetBKMTakeCarePaging()
    // const clearStatePaging = setTimeout(() => {
    // }, 1000)
    // return () => clearTimeout(clearStatePaging)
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
                  divisionId: '',
                })
                setSelectOrganization(event.target.value as string)
                setSelectDivision('')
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
                label="Tanggal BKM"
                value={formik.values.dateBKMTakeCare}
                inputFormat='dd/MM/yyyy'
                onChange={(newValue) => {
                  formik.setValues({
                    ...formik.values,
                    dateBKMTakeCare: newValue || null,
                  })
                }}
                renderInput={(params) => <TextField
                  {...params}
                  name="dateBKMString"
                  placeholder={'Pilih Tanggal'}
                  helperText={
                    formik.touched.dateBKMTakeCare && formik.errors.dateBKMTakeCare
                  }
                  InputProps={{
                    ...params.InputProps,
                    endAdornment: (
                      <InputAdornment position={'end'}>
                        <TodayIcon />
                      </InputAdornment>
                    )
                  }}
                  required
                  InputLabelProps={{shrink: true}}
                  onBlur={formik.handleChange}
                  error={
                    formik.touched.dateBKMTakeCare && Boolean(formik.errors.dateBKMTakeCare)
                  } />}
              />
            </LocalizationProvider>
          </Grid>
          <Grid item xs={12} md={12}>
            <Autocomplete
              disabled={formik.values.divisionId === ''}
              className={formik.values.divisionId === '' ? c?.customDisable : ''}
              disablePortal
              id="userBKMTakeCareId"
              options={employeeOption}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              onChange={(e, newVal) => {
                if (typeof newVal === 'object') {
                  formik.setValues({
                    ...formik.values,
                    // @ts-ignore
                    userBKMTakeCareId: newVal?.id,
                  })
                  setSelectForeman(newVal)
                }
              }}
              // value={selectForeman}
              renderInput={(params: any) => <TextField
                {...params}
                fullWidth={true}
                name={'userBKMTakeCareId'}
                label={'Mandor'}
                InputLabelProps={{shrink: true}}
                InputProps={{
                  ...params.InputProps,
                  autoComplete: 'off'
                }}
                placeholder={"Pilih Mandor"}
                onBlur={formik.handleBlur}
                error={formik.touched.userBKMTakeCareId && Boolean(formik.errors.userBKMTakeCareId)}
                helperText={formik.touched.userBKMTakeCareId && formik.errors.userBKMTakeCareId}
                required
              />}
            />
          </Grid>
        </Grid>
        <LoadingButton
          type={'submit'}
          className={"mt-16"}
          color={'primary'}
          loading={stateLoading}
          variant={'contained'}
        >
          Pilih BKM Rawat
        </LoadingButton>
      </form>
    </>
  )
}
export default SearchBKMTakeCare