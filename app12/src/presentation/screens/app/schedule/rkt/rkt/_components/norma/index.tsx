import { Form, Formik, FormikHelpers } from 'formik'
import React, { useRef } from 'react'
import * as Yup from 'yup'
import { ComponentProps } from '@app/model/ComponentProps'
import SelectBox from '@components/select-box'
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import TextField from '@mui/material/TextField'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import Paper from "@mui/material/Paper"
import LocalizationProvider from '@mui/lab/LocalizationProvider'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import MobileDatePicker from '@mui/lab/MobileDatePicker'
import InputAdornment from "@mui/material/InputAdornment";
import TodayIcon from '@mui/icons-material/Today'
import routes from '@app/presentation/Routes'
import router from 'next/router'
import CreateNormaScreen from './_components'
import { useSubActivityOptionsByCategory } from '@domain/redux/e-plantation/sub-activity/hook'
import { NormType, RktFormNormaDetailType, RktFormNormaType } from '@app/model/Rkt'
import * as _ from 'lodash'

export interface CreateNormaProps extends ComponentProps {
  initEditValue?: NormType
  isEdit?: Boolean
}

export interface RKTFormType {
  organization?: string
  dateRKT?: Date
  assumtionPrice?: number
  hkPerHaHarvest?: number
  harvestCost?: number
  maintenanceCost?: number
}
const FormNorma: React.FC<CreateNormaProps> = ({
  db,
  dispatch,
  initEditValue,
  isEdit,
  ...props
}) => {
  const paramUrl = props.router?.query as { organizationId: string, year?: string }
  const yearDate = paramUrl?.year && new Date(paramUrl?.year) || null
  const yearNumber = paramUrl?.year && new Date(paramUrl?.year)?.getFullYear() || 0
  const [initVal, setInitVal] = React.useState<RktFormNormaDetailType>()
  const activityEdit: RktFormNormaType = {
    activity: initVal?.activity?.activity?.map(r => ({
      subActivityId: r.subActivity?.id,
      subActivityName: r.subActivity?.name,
      qty: r.qty,
      rotation: r.rotation
    })) || [],
    material: initVal?.activity?.material?.map(r => ({
      rawMaterialId: r.rawMaterial?.id,
      rawMaterialName: r.rawMaterial?.name,
      uomId: r.rawMaterial?.uom?.id,
      uom: r.rawMaterial?.uom?.name,
      qty: r.qty,
      price: r.price
    })) || [],
    itemMaster: initVal?.activity?.item?.map(r => ({
      itemMasterId: r.itemMaster?.id,
      itemMasterName: r.itemMaster?.name,
      qty: r.qty,
      price: r.price
    })) || [],
  }
  const initialValue: RktFormNormaType = {
    organizationId: paramUrl?.organizationId,
    year: yearNumber,
    dateNorma: yearDate || undefined,
    assumtionPrice: initVal?.assumtionPrice || 0,
    hkPerHaHarvest: initVal?.hkPerHaHarvest || 0,
    harvestCost: initVal?.harvestCost || 0,
    maintenanceCost: initVal?.maintenanceCost || 0,
    activity: activityEdit?.activity || [],
    material: activityEdit?.material || [],
    itemMaster: activityEdit?.itemMaster || []
  }
  const [selectedOrganization, selectOrganization] = React.useState(
    initialValue.organizationId
  )
  // const params = props.router.query as { year?: string }
  // const divisionParamId = params.id && params.id.includes("&&") ? params.id?.split('&&')[0] : undefined
  // const [selectedDivision, selectDivision] = React.useState<string | undefined>(divisionParamId)
  const organizationOptions = useOrganizationOptions({})
  const subActivityByCategories = useSubActivityOptionsByCategory('Panen')
  const [error, setError] = React.useState(false)
  const validationSchema = Yup.object({
    organizationId: Yup.string().required('Organisasi tidak boleh kosong'),
    year: Yup.string().required('Tanggal tidak boleh kosong'),
    dateNorma: Yup.string().required('Tanggal tidak boleh kosong'),
    assumtionPrice: Yup.number().typeError("Asumsi Harga tidak boleh kosong").required("Asumsi Harga tidak boleh kosong").moreThan(0, "Asumsi Harga tidak boleh kosong"),
    hkPerHaHarvest: Yup.number().typeError("HK/HA Panen tidak boleh kosong").required("HK/HA Panen tidak boleh kosong").moreThan(0, "HK/HA Panen tidak boleh kosong"),
    harvestCost: Yup.number().typeError("Biaya Panen tidak boleh kosong").required("Biaya Panen tidak boleh kosong").moreThan(0, "Biaya Panen tidak boleh kosong"),
    maintenanceCost: Yup.number().typeError("Biaya Rawat tidak boleh kosong").required("Biaya Rawat tidak boleh kosong").moreThan(0, "Biaya Rawat tidak boleh kosong"),
  })
  const handleCreateNorma = async (
    values: RktFormNormaType,
    actions: FormikHelpers<RktFormNormaType>
  ) => {
    try {
      const finalValues = {
        organizationId: values?.organizationId || '',
        year: values?.dateNorma?.getFullYear() || 0,
        assumtionPrice: values?.assumtionPrice || 0,
        hkPerHaHarvest: values?.hkPerHaHarvest || 0,
        harvestCost: values?.harvestCost || 0,
        maintenanceCost: values?.maintenanceCost || 0,
        activity: values?.activity || [],
        material: values?.material || [],
        itemMaster: values?.itemMaster || []
      }
      await dispatch.ePlantation.rkt.createNorma(finalValues).unwrap()
      actions.resetForm()
      router.push(`${routes.rkt}/${paramUrl?.organizationId}/?year=${paramUrl?.year}`)
    } catch (e) {
      setError(true)
    }
  }

  async function getDetailNorma() {
    const r = await dispatch.ePlantation.rkt.detailNorma({ organizationId: paramUrl?.organizationId, year: yearNumber })
    setInitVal(r.payload?.data?.response)
  }

  const handleSubmit = handleCreateNorma

  React.useEffect(() => {
    if (paramUrl?.organizationId && paramUrl?.year) {
      getDetailNorma()
    }
  }, [paramUrl?.organizationId, paramUrl?.year])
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
              id={`search-rkt-form`}
              aria-label={'form'}
              style={{ marginBottom: "20px" }}
              noValidate
            >
              <div className={'flex flex-row-reverse'}>
                <Button sx={{
                  background: "#24272B", '&:hover': {
                    background: '#24272B'
                  }
                }} className="px-14 my-8" type="submit">Simpan Norma</Button>
              </div>
              <Paper className={'mx-0 my-2 p-8'} elevation={0} sx={{ backgroundColor: '#f0f0f0', margin: 0 }}>
                <Box className={'text-center my-1 mb-5'}>
                  <Typography variant={'h3'} component={'h2'} className={'whitespace-nowrap'}>Tambah Norma</Typography>
                </Box>
                <Grid container spacing={3}>
                  <Grid item xs={6} md={4}>
                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                      <MobileDatePicker
                        disabled
                        views={['year']}
                        label="Tahun"
                        value={values.dateNorma}
                        onChange={(newValue) => {
                          if (newValue) {
                            formikProps.setValues({
                              ...values,
                              dateNorma: newValue,
                            })
                          }
                        }}
                        renderInput={(params) => <TextField
                          name="dateNorma" {...params}
                          placeholder={'Pilih Tahun'}
                          helperText={
                            formikProps.touched.dateNorma && errors.dateNorma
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
                            formikProps.touched.dateNorma && Boolean(errors.dateNorma)
                          } />}
                      />
                    </LocalizationProvider>
                  </Grid>
                  <Grid item xs={6} md={4}>
                    <SelectBox
                      required
                      disabled
                      id={'organization'}
                      name={'organization'}
                      onChange={(event, elm) => {
                        formikProps.setValues({
                          ...values,
                          organizationId: event.target.value as string,
                        })
                        selectOrganization(event.target.value as string)
                      }}
                      value={values.organizationId}
                      label={'Organisasi'}
                      options={organizationOptions}
                      placeholder={'Pilih Organisasi'}
                      helperText={
                        formikProps.touched.organizationId && errors.organizationId
                      }
                      onBlur={formikProps.handleChange}
                      error={
                        formikProps.touched.organizationId &&
                        Boolean(errors.organizationId)
                      }
                    />
                  </Grid>
                  <Grid item xs={6} md={4}>
                    <TextField
                      required
                      type="number"
                      id={'assumtionPrice'}
                      name={'assumtionPrice'}
                      value={values.assumtionPrice}
                      label={'Asumsi Harga TBS/Kilogram'}
                      placeholder={'Contoh Rp.2000'}
                      onChange={formikProps.handleChange}
                      helperText={
                        formikProps.touched.assumtionPrice && errors.assumtionPrice
                      }
                      onBlur={formikProps.handleChange}
                      error={
                        formikProps.touched.assumtionPrice &&
                        Boolean(errors.assumtionPrice)
                      }
                    />
                  </Grid>
                  <Grid item xs={6} md={4}>
                    <TextField
                      required
                      type="number"
                      id={'hkPerHaHarvest'}
                      name={'hkPerHaHarvest'}
                      value={values.hkPerHaHarvest}
                      label={'HK/Ha Panen'}
                      placeholder={'Contoh 0.18'}
                      onChange={formikProps.handleChange}
                      helperText={
                        formikProps.touched.hkPerHaHarvest && errors.hkPerHaHarvest
                      }
                      onBlur={formikProps.handleChange}
                      error={
                        formikProps.touched.hkPerHaHarvest &&
                        Boolean(errors.hkPerHaHarvest)
                      }
                    />
                  </Grid>
                  <Grid item xs={6} md={4}>
                    <TextField
                      required
                      type="number"
                      id={'harvestCost'}
                      name={'harvestCost'}
                      value={values.harvestCost}
                      label={'Biaya Panen/Kilogram'}
                      placeholder={'Contoh Rp.95.00'}
                      onChange={formikProps.handleChange}
                      helperText={
                        formikProps.touched.harvestCost && errors.harvestCost
                      }
                      onBlur={formikProps.handleChange}
                      error={
                        formikProps.touched.harvestCost &&
                        Boolean(errors.harvestCost)
                      }
                    />
                  </Grid>
                  <Grid item xs={6} md={4}>
                    <TextField
                      required
                      type="number"
                      id={'maintenanceCost'}
                      name={'maintenanceCost'}
                      value={values.maintenanceCost}
                      label={'Biaya Rawat/Ha'}
                      placeholder={'Contoh Rp.95.00'}
                      onChange={formikProps.handleChange}
                      helperText={
                        formikProps.touched.maintenanceCost && errors.maintenanceCost
                      }
                      onBlur={formikProps.handleChange}
                      error={
                        formikProps.touched.maintenanceCost &&
                        Boolean(errors.maintenanceCost)
                      }
                    />
                  </Grid>
                </Grid>
              </Paper>
              <CreateNormaScreen values={values} formikProps={formikProps} />
            </Form>
          )
        }}
      </Formik>
    </>
  )
}

const NormaScreen: React.FC<ComponentProps> = props => {
  return (
    <Container maxWidth={false}>
      <FormNorma {...props} />
    </Container>
  )
}

export default NormaScreen