import { useFormik } from "formik"
import React, { useEffect, useState, useContext } from "react"
import * as Yup from 'yup'
import { ComponentProps } from "@app/model/ComponentProps"
import { useOrganizationOptions } from "@domain/redux/e-plantation/organization/hook"
import SelectBox from "@app/presentation/components/select-box"
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField'
import LocalizationProvider from '@mui/lab/LocalizationProvider'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import MobileDatePicker from '@mui/lab/MobileDatePicker'
import InputAdornment from "@mui/material/InputAdornment";
import TodayIcon from '@mui/icons-material/Today'
import router from "next/router"
import routes from '@app/presentation/Routes'
import { useDivisionOptions } from "@domain/redux/e-plantation/division/hook"
import { useForemanListTopOptionProps } from '@domain/redux/e-plantation/employee/hook'
import { formatDateFromString } from "@app/presentation/utils/data"
import { Theme } from "@mui/material/styles";
import makeStyles from "@mui/styles/makeStyles";
import LoadingButton from '@mui/lab/LoadingButton';
import AkpTableContext, { AkpTableContextType } from "@app/presentation/screens/app/schedule/akp/context";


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
export interface AKPSearchType {
  organization?: string
  division?: string
  dateAKP?: Date | null
}

const SearchBKM: React.FC<ComponentProps> = ({
  db,
  dispatch,
  ...props
}) => {
  const c = useStyles()
  const context = useContext<AkpTableContextType>(AkpTableContext)
  const [error, setError] = useState(false)
  const [setSuccess, setStateSuccess] = useState(false)
  const [stateLoading, setStateLoading] = useState(false)
  const formik = useFormik({
    initialValues: {
      organization: '',
      division: '',
      dateAKP: null,
    },
    validationSchema: Yup.object({
      organization: Yup.string().required('Organisasi tidak boleh kosong'),
      division: Yup.string().required('Divisi tidak boleh kosong'),
      dateAKP: Yup.string().nullable().required('Tanggal tidak boleh kosong'),
    }),
    onSubmit: async (values) => {
      try {
        const dateAKP = formatDateFromString(values.dateAKP)
        if (dateAKP) {
          const wait = (timeToDelay: number | undefined) => new Promise((resolve) => setTimeout(resolve, timeToDelay));
          setTimeout(() => {
            setStateLoading(true)
          }, 1000)
          await wait(2000);
          await router.push(routes.akp + `/${values.division}/?dateAKP=${dateAKP}`)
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
  const divisionOptions = useDivisionOptions({ organization: selectOrganization })

  useEffect(() => {
    dispatch.ePlantation.akp.clearStateGetAKPPaging()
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
                context.updateContext({
                  ...context.state,
                  params: {
                    ...context.state?.params,
                    divisionId: event.target.value as string
                  }
                })
                setSelectDivision(event.target.value as string)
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
                label="Tanggal AKP"
                value={formik.values.dateAKP}
                inputFormat="dd/MM/yyyy"
                onChange={(newValue) => {
                  formik.setValues({
                    ...formik.values,
                    dateAKP: newValue || null,
                  })
                  if (newValue !== null) {
                    const dateAKP = formatDateFromString(newValue)
                    context.updateContext({
                      ...context.state,
                      params: {
                        ...context.state?.params,
                        date: dateAKP
                      }
                    })
                  }
                }}
                renderInput={(params) => <TextField
                  {...params}
                  placeholder={'Pilih Tanggal'}
                  helperText={
                    formik.touched.dateAKP && formik.errors.dateAKP
                  }
                  required
                  InputProps={{
                    ...params.InputProps,
                    endAdornment: (
                      <InputAdornment position={'end'}>
                        <TodayIcon />
                      </InputAdornment>
                    )
                  }}
                  InputLabelProps={{ shrink: true }}
                  onBlur={formik.handleChange}
                  error={
                    formik.touched.dateAKP && Boolean(formik.errors.dateAKP)
                  } />}
              />
            </LocalizationProvider>
          </Grid>
        </Grid>
        <LoadingButton
          loading={stateLoading}
          className="mt-16"
          size={'medium'}
          type="submit"
          variant="contained"
          color={'primary'}
          disabled={!Boolean(selectOrganization) || (!Boolean(selectDivision)) || formik.values.dateAKP === null}
        >Pilih AKP</LoadingButton>
      </form>
    </>
  )

}

export default SearchBKM