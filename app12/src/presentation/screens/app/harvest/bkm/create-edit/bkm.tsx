import {Form, Formik, FormikHelpers} from 'formik'
import React, {useContext, useRef, useState} from 'react'
import * as Yup from 'yup'
import {ComponentProps} from '@app/model/ComponentProps'
import SelectBox from '@components/select-box'
import {useOrganizationOptions} from '@domain/redux/e-plantation/organization/hook'
import {useDivisionOptions} from '@domain/redux/e-plantation/division/hook'
import TextField from '@mui/material/TextField'
import Grid from '@mui/material/Grid'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import LocalizationProvider from '@mui/lab/LocalizationProvider'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import MobileDatePicker from '@mui/lab/MobileDatePicker'
import InputAdornment from "@mui/material/InputAdornment";
import TodayIcon from '@mui/icons-material/Today'
import Button from '@mui/material/Button'
import {BKMCreateEditContext, BKMCreateEditStateContextType} from './context'
import {useBlockForemanOptions} from '@domain/redux/e-plantation/block/hook'

export interface BKMFormType {
  organizationId?: string
  divisionId?: string
  dateBkm?: Date | null
  foremanId?: string
}
const BKMHarvestForemanForm: React.FC<ComponentProps> = ({
  db,
  dispatch,
  ...props
}) => {
  const {state, setState} = useContext<BKMCreateEditStateContextType>(BKMCreateEditContext)
  const setStep1FormValues = (form: BKMFormType) => setState({
    ...state,
    stepIndex: 1,
    step1FormValues: {
      ...state?.step1FormValues,
      ...form,
    }
  })
  const q = props.router.query as {dateBkm: string, divisionId: string}
  const [value, setValue] = React.useState<Date | undefined>(new Date(q.dateBkm));
  const division = db.ePlantation.division.divisionDetail.data
  const initialValue: BKMFormType = {
    organizationId: division?.organization?.id,
    dateBkm: q?.dateBkm ? new Date(q.dateBkm) : undefined,
    divisionId: q?.divisionId,
    foremanId: state.step1FormValues?.foremanId || '',
  }
  const organizationOptions = useOrganizationOptions({})
  const divisionOptions = useDivisionOptions({organization: division?.organization?.id})
  const blockForemanOptions = useBlockForemanOptions({division: division?.id})
  // @ts-ignore
  const [foremanId, setForemanId] = React.useState('')
  const validationSchema = Yup.object({
    dateBkm: Yup.string().required('Tanggal tidak boleh kosong'),
    divisionId: Yup.string().required('Divisi tidak boleh kosong'),
    foremanId: Yup.string().required('Mandor tidak boleh kosong'),
  })

  return (
    <>
      <Formik
        initialValues={initialValue}
        onSubmit={(values: BKMFormType): void => {
          setStep1FormValues(values)
        }}
        validationSchema={validationSchema}
        enableReinitialize
      >
        {({values, errors, setFieldValue, ...formikProps}) => {
          return (
            <Form
              id={`create-bkm-form`}
              aria-label={'form'}
              noValidate
            >
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <MobileDatePicker
                      label="Tanggal BKM"
                      value={values.dateBkm}
                      disabled
                      onChange={(newValue) => {
                        if (newValue) {
                          formikProps.setValues({
                            ...values,
                            dateBkm: newValue,
                          })
                        }
                      }}
                      inputFormat="dd/MM/yyyy"
                      renderInput={(params) => <TextField
                        disabled
                        name="dateBkm" {...params}
                        placeholder={'Pilih Tahun'}
                        helperText={
                          formikProps.touched.dateBkm && errors.dateBkm
                        }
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
                          formikProps.touched.dateBkm && Boolean(errors.dateBkm)
                        } />}
                    />
                  </LocalizationProvider>
                </Grid>
                {/* Organization */}
                <Grid item xs={12} md={6}>
                  <SelectBox
                    required
                    id={'organizationId'}
                    disabled
                    name={'organizationId'}
                    onChange={formikProps.handleChange}
                    value={division?.organization?.id}
                    label={'Organisasi'}
                    options={organizationOptions}
                    placeholder={'Pilih Organisasi'}
                    // helperText={
                    //   formikProps.touched.organizationId && errors.organizationId
                    // }
                    onBlur={formikProps.handleChange}
                  // error={
                  //   formikProps.touched.organizationId &&
                  //   Boolean(errors.organizationId)
                  // }
                  />
                </Grid>
                {/* Division */}
                <Grid item xs={12} md={6}>
                  <SelectBox
                    id={'divisionId'}
                    name={'divisionId'}
                    label={'Kode Divisi'}
                    value={values.divisionId}
                    disabled
                    options={divisionOptions}
                    onChange={(event, elm) => {
                      formikProps.setValues({
                        ...values,
                        divisionId: event.target.value as string,
                      })
                    }}
                    placeholder={'Pilih Divisi'}
                    onBlur={formikProps.handleBlur}
                    required
                    helperText={
                      formikProps.touched.divisionId && errors.divisionId
                    }
                    error={
                      formikProps.touched.divisionId &&
                      Boolean(errors.divisionId)
                    }
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <SelectBox
                    required
                    options={blockForemanOptions}
                    id={'foremanId'}
                    name={'foremanId'}
                    value={values.foremanId}
                    label={'Mandor'}
                    placeholder={'Pilih Mandor'}
                    onBlur={formikProps.handleChange}
                    onChange={(event, elm) => {
                      formikProps.setValues({
                        ...values,
                        foremanId: event.target.value as string,
                      })
                      setForemanId(event.target.value as string)
                    }}
                    helperText={
                      formikProps.touched.foremanId && errors.foremanId
                    }
                    error={
                      formikProps.touched.foremanId &&
                      Boolean(errors.foremanId)
                    }
                  />
                </Grid>
              </Grid>
              <Grid container spacing={3} sx={{pt: 3}}>
                <Grid item xs={12} md={6}>
                  <Button disabled variant="contained" color="secondary" sx={{width: '100%'}} >Sebelumnya</Button>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Button variant="contained" color="primary" type='submit' sx={{width: '100%'}} >Selanjutnya</Button>
                </Grid>
              </Grid>
            </Form>
          )
        }}
      </Formik>
    </>
  )
}

const BKM: React.FC<ComponentProps> = props => {
  return (
    <Container maxWidth={false}>
      <Box sx={{paddingRight: 18, paddingLeft: 18}}>
        <BKMHarvestForemanForm {...props} />
      </Box>
    </Container>
  )
}

export default BKM