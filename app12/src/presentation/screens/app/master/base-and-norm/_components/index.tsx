import { useFormik } from 'formik'
import React, { useEffect, useState } from 'react'
import * as Yup from 'yup'
import { ComponentProps } from '@app/model/ComponentProps'
import SelectBox from '@components/select-box'
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField'
import LocalizationProvider from '@mui/lab/LocalizationProvider'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import MobileDatePicker from '@mui/lab/MobileDatePicker'
import InputAdornment from "@mui/material/InputAdornment";
import TodayIcon from '@mui/icons-material/Today'
import routes from '@app/presentation/Routes'
import router from 'next/router'
import LoadingButton from '@mui/lab/LoadingButton';

export interface BPKBPSFormData {
  organization?: string
  divisionId?: string
  date?: Date | null
  dateString?: string
}

const SearchBaseAndNorm: React.FC<ComponentProps> = ({
  db,
  dispatch,
  ...props
}) => {
  const [error, setError] = useState(false)
  const [stateLoading, setStateLoading] = useState(false)
  const wait = (timeToDelay: number | undefined) => new Promise((resolve) => setTimeout(resolve, timeToDelay));
  const formik = useFormik({
    initialValues: {
      organization: '',
      divisionId: '',
      dateString: '',
      date: null,
      userLogin: '',
    },
    validationSchema: Yup.object({
      organization: Yup.string().required('Organisasi tidak boleh kosong'),
      date: Yup.string().nullable().required('Tanggal BPBKS tidak boleh kosong'),
    }),
    onSubmit: async (values) => {
      try {
        setTimeout(() => {
          setStateLoading(true)
        }, 1000)
        await wait(2000);
        await router.push(routes.baseAndNorm + `/${values.organization}?year=${values?.dateString}`)
      } catch (e) {
        setError(false)
      }
    }
  })
  const organizationOptions = useOrganizationOptions({})
  const [selectOrganization, setSelectOrganization] = useState(formik.initialValues.organization)
  const [selectDivision, setSelectDivision] = useState(formik.initialValues.divisionId)
  useEffect(() => {
    dispatch.ePlantation.bpbks.clearStatePagingBPBKS()
  }, [])

  return (
    <>
      <form
        id={`search-base-and-norm-form`}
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
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <MobileDatePicker
                label="Tahun"
                inputFormat="yyyy"
                views={['year']}
                value={formik.values?.date}
                onChange={(newValue) => {
                  // @ts-ignore
                  const dateString = newValue ? newValue?.getFullYear() : ""
                  formik.setValues({
                    ...formik.values,
                    date: newValue || null,
                    dateString: dateString
                  })
                }}
                renderInput={(params) => <TextField
                  {...params}
                  placeholder={'Pilih Tahun'}
                  helperText={
                    formik.touched?.date && formik.errors.date
                  }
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
                  required
                  error={
                    formik.touched?.date && Boolean(formik.errors.date)
                  } />}
              />
            </LocalizationProvider>
          </Grid>
        </Grid>
        <LoadingButton
          disabled={!Boolean(selectOrganization) || formik.values.date === null}
          loading={stateLoading}
          variant={'contained'}
          color={'primary'}
          type={'submit'}
          className={"mt-16"}
        >
          Pilih Basis
        </LoadingButton>
      </form>
    </>
  )
}
export default SearchBaseAndNorm