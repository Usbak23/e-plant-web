import { useFormik } from "formik";
import React, { useState } from "react"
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
import routes from '@app/presentation/Routes'
import router from 'next/router'
import LoadingButton from '@mui/lab/LoadingButton'
import { useDivisionOptions } from "@domain/redux/e-plantation/division/hook"
import { monthList } from '@app/presentation/utils/data'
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

const WarehouseManagement: React.FC<ComponentProps> = ({ db, dispatch, ...props }) => {

  const [error, setError] = useState(false)
  const classes = useStyles()
  const [stateLoading, setStateLoading] = useState(false)
  const wait = (timeToDelay: number | undefined) => new Promise((resolve) => setTimeout(resolve, timeToDelay))
  const formik = useFormik({
    initialValues: {
      organizationId: '',
      divisionId: '',
      dateWarehouseManagement: null,
      year: '',
      month: '',
    },
    validationSchema: Yup.object({
      organizationId: Yup.string().required('Organisasi tidak boleh kosong'),
      divisionId: Yup.string().required('Divisi tidak boleh kosong'),
      year: Yup.string().required('Tahun tidak boleh kosong'),
      month: Yup.string().required('Bulan tidak boleh kosong'),
    }),
    onSubmit: async (values) => {
      try {
        if (values.divisionId && values.organizationId && values.month && values.year) {
          setTimeout(() => {
            setStateLoading(true)
          }, 100)
          await wait(2000)
          await router.push(routes.warehouseManagement + `/${values.divisionId}?year=${values.year}&month=${values.month}`)
          formik.resetForm()
        }
      } catch (e) {
        setError(true)
      }
    }
  })

  const organizationOptions = useOrganizationOptions({})
  const [selectOrganization, setSelectOrganization] = useState<string | undefined>(formik.initialValues.organizationId)
  const [selectDivision, setSelectDivision] = useState(formik.initialValues.divisionId)
  const divisionOptions = useDivisionOptions({ organization: selectOrganization })

  return (
    <React.Fragment>
      <form
        id={'search-warehouseManagement'}
        aria-label={'form'}
        noValidate
        onSubmit={formik.handleSubmit}
      >
        <Grid container spacing={3}>
          <Grid item xs={12} md={12}>
            <SelectBox
              required
              id={'organizationId'}
              name={'organizationId'}
              onChange={(event, elm) => {
                formik.setValues({
                  ...formik.values,
                  organizationId: event.target.value as string,
                  divisionId: ''
                })
                setSelectOrganization(event.target.value as string)
                setSelectDivision('')
              }}
              options={organizationOptions}
              value={formik.values.organizationId}
              label={'Organisasi'}
              placeholder={'Pilih Organisasi'}
              helperText={formik.touched.organizationId && formik.errors.organizationId}
              error={formik.touched.organizationId && Boolean(formik.errors.organizationId)}
            />
          </Grid>
          <Grid item xs={12} md={12}>
            <SelectBox
              required
              id={'divisionId'}
              name={'divisionId'}
              placeholder={'Pilih Divisi'}
              disabled={Boolean(!formik.values.organizationId)}
              className={!Boolean(selectOrganization) ? classes?.customDisable : ''}
              value={formik.values.divisionId}
              onChange={(event) => {
                formik.setValues({
                  ...formik.values,
                  divisionId: event.target.value as string
                })
                setSelectDivision(event.target.value as string)
              }}
              label={'Divisi'}
              options={divisionOptions}
              helperText={formik.touched.divisionId && formik.errors.divisionId}
              error={formik.touched.divisionId && Boolean(formik.errors.divisionId)}
            />
          </Grid>
          <Grid item xs={12} md={12}>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <MobileDatePicker
                views={['year']}
                label="Tahun"
                value={formik.values.dateWarehouseManagement}
                onChange={(newValue) => {
                  formik.setValues({
                    ...formik.values,
                    dateWarehouseManagement: newValue,
                    // @ts-ignore
                    year: newValue?.getFullYear().toString(),
                  })
                }}
                renderInput={(params) =>
                  <TextField
                    name="year" {...params}
                    placeholder={'Pilih Tahun'}
                    helperText={
                      formik.touched.year && formik.errors.year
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
                    onBlur={formik.handleChange}
                    error={
                      formik.touched.year && Boolean(formik.errors.year)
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
                  formik.setValues({
                    ...formik.values,
                    month: event.target.value as string,
                  })
                }}
                value={formik.values.month}
                label={'Bulan'}
                options={monthList}
                placeholder={'Pilih Bulan'}
                helperText={
                  formik.touched.month && formik.errors.month
                }
                onBlur={formik.handleChange}
                error={
                  formik.touched.month &&
                  Boolean(formik.errors.month)
                }
              />
            </LocalizationProvider>
          </Grid>
        </Grid>
        <LoadingButton
          type={'submit'}
          style={{ margin: "50px 0" }}
          loading={stateLoading}
          variant={'contained'}
          color={'primary'}
          disabled={!Boolean(selectOrganization) || (!Boolean(selectDivision)) || formik.values.dateWarehouseManagement === null || formik.values.month === ''}
        >
          Pilih Manajemen Gudang
        </LoadingButton>
      </form>
    </React.Fragment>
  )
}

export default WarehouseManagement