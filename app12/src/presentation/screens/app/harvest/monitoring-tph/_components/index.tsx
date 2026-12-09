import { useFormik } from 'formik'
import React, { useState } from 'react'
import * as Yup from 'yup'
import { ComponentProps } from '@app/model/ComponentProps'
import SelectBox from '@components/select-box'
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField'
import { useDivisionOptions } from '@domain/redux/e-plantation/division/hook'
import LocalizationProvider from '@mui/lab/LocalizationProvider'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import MobileDatePicker from '@mui/lab/MobileDatePicker'
import InputAdornment from '@mui/material/InputAdornment'
import TodayIcon from '@mui/icons-material/Today'
import routes from '@app/presentation/Routes'
import router from 'next/router'
import { Theme } from '@mui/material/styles'
import makeStyles from '@mui/styles/makeStyles'
import LoadingButton from '@mui/lab/LoadingButton'

const useStyles = makeStyles((theme: Theme) => ({
  customDisable: {
    '& .MuiOutlinedInput-root': {
      color: '#515151',
      background: '#E5E5E5',
    },
    '& .MuiInputBase-input.Mui-disabled': {
      '-webkit-text-fill-color': 'rgba(0, 0, 0, 0.38)',
      color: '#515151',
      background: '#E5E5E5',
      borderRadius: 'inherit',
    },
    '& .MuiFormLabel-root.Mui-disabled': {
      color: '#24272B',
    },
    '& .MuiSvgIcon-root': {
      display: 'none !important',
    },
  },
}))

const SearchMonitoringTPH: React.FC<ComponentProps> = ({ db, dispatch, ...props }) => {
  const c = useStyles()
  const [stateLoading, setStateLoading] = useState(false)

  const formik = useFormik({
    initialValues: {
      organization: '',
      divisionId: '',
      date: null as Date | null,
    },
    validationSchema: Yup.object({
      organization: Yup.string().required('Organisasi tidak boleh kosong'),
      divisionId: Yup.string().required('Divisi tidak boleh kosong'),
      date: Yup.string().nullable().required('Bulan tidak boleh kosong'),
    }),
    onSubmit: async (values) => {
      if (values.date) {
        const d = new Date(values.date as any)
        const month = d.getMonth() + 1
        const year = d.getFullYear()
        setStateLoading(true)
        await router.push(routes.monitoringTph + `/${values.divisionId}?month=${month}&year=${year}`)
      }
    },
  })

  const organizationOptions = useOrganizationOptions({})
  const [selectOrganization, setSelectOrganization] = useState('')
  const [selectDivision, setSelectDivision] = useState('')
  const divisionOptions = useDivisionOptions({ organization: selectOrganization })

  return (
    <form noValidate onSubmit={formik.handleSubmit}>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <SelectBox
            required
            id="organization"
            name="organization"
            onChange={(event) => {
              formik.setValues({ ...formik.values, organization: event.target.value as string, divisionId: '' })
              setSelectOrganization(event.target.value as string)
              setSelectDivision('')
            }}
            value={formik.values.organization}
            label="Organisasi"
            options={organizationOptions}
            placeholder="Pilih Organisasi"
            helperText={formik.touched.organization && formik.errors.organization}
            error={formik.touched.organization && Boolean(formik.errors.organization)}
          />
        </Grid>
        <Grid item xs={12}>
          <SelectBox
            required
            id="divisionId"
            name="divisionId"
            disabled={!selectOrganization}
            className={!selectOrganization ? c.customDisable : ''}
            value={formik.values.divisionId}
            onChange={(event) => {
              formik.setValues({ ...formik.values, divisionId: event.target.value as string })
              setSelectDivision(event.target.value as string)
            }}
            label="Divisi"
            options={divisionOptions}
            placeholder="Pilih Divisi"
            helperText={formik.touched.divisionId && formik.errors.divisionId}
            error={formik.touched.divisionId && Boolean(formik.errors.divisionId)}
          />
        </Grid>
        <Grid item xs={12}>
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <MobileDatePicker
              label="Bulan"
              views={['year', 'month']}
              inputFormat="MM/yyyy"
              value={formik.values.date}
              onChange={(newValue) => formik.setValues({ ...formik.values, date: newValue })}
              renderInput={(params) => (
                <TextField
                  {...params}
                  placeholder="Pilih Bulan"
                  helperText={formik.touched.date && formik.errors.date}
                  error={formik.touched.date && Boolean(formik.errors.date)}
                  InputProps={{
                    ...params.InputProps,
                    endAdornment: (
                      <InputAdornment position="end">
                        <TodayIcon />
                      </InputAdornment>
                    ),
                  }}
                  InputLabelProps={{ shrink: true }}
                  required
                />
              )}
            />
          </LocalizationProvider>
        </Grid>
      </Grid>
      <LoadingButton
        loading={stateLoading}
        disabled={!selectOrganization || !selectDivision || !formik.values.date}
        className="mt-16"
        size="medium"
        type="submit"
        variant="contained"
        color="primary"
      >
        Pilih
      </LoadingButton>
    </form>
  )
}

export default SearchMonitoringTPH
