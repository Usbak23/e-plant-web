import React, { Fragment, useState } from 'react'
import * as Yup from 'yup'
import { ComponentProps } from "@app/model/ComponentProps";
import MainDialog, { MainDialogProps } from "@app/presentation/components/main-dialog";
import { useContext, useRef } from "react";
import WagesTableContextThirdVersion, { WagesTableContextThirdVersionType } from "../../contextV3";
import { Theme } from '@mui/material/styles'
import { makeStyles } from '@mui/styles'
import { Formik, Form, FieldArray, FormikHelpers } from 'formik';
import { CircularProgress, Grid, Typography, Button, Box, IconButton } from '@mui/material';
import SelectBox from '@app/presentation/components/select-box';
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook';
import TextField from "@mui/material/TextField";
import { useDivisionOptions } from '@domain/redux/e-plantation/division/hook';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import NumberFormat from 'react-number-format';
import { LocalizationProvider, MobileDatePicker } from '@mui/lab';
import AdapterDateFns from '@mui/lab/AdapterDateFns';
import InputAdornment from "@mui/material/InputAdornment";
import TodayIcon from '@mui/icons-material/Today'
import { DivisionType } from '@app/model/Division';
import { DailyBaseMonthPanenDetailType, DailyBaseYearPanenDetailType } from '@app/model/BaseAndNorm';
import { toNumber, toString } from 'lodash';
import { v4 as uuidv4 } from 'uuid';
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog';

const useStyles = makeStyles((theme: Theme) => ({
  customDisable: {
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
    },
    "& .MuiOutlinedInput-notchedOutline": {
      border: 'none'
    }
  },
  Header: {
    display: 'flex',
    flexDirection: 'column'
  },
  itemCenters: {
    display: 'flex',
    'align-items': 'center',
    justifyContent: 'space-between'
  },
  flexRow: {
    display: 'flex',
    'align-items': 'center',
    'flex-direction': 'row'
  },
  iconInCard: {
    color: '#FFF',
    borderRadius: 10,
    marginLeft: 4,
    backgroundColor: '#24272B',
    '&:hover': {
      background: "#24272B"
    }
  },
}))

export interface CreateOrEditBasisPerTahunPanenProps extends ComponentProps {
  isPanen?: boolean
  rowIndex?: number
  isEdit?: boolean
  isDetail?: boolean
  initEditValue?: DailyBaseYearPanenDetailType
  openCloseState: MainDialogProps['openCloseState']
  listOfUpahBasisTahunan?: DailyBaseYearPanenDetailType[]
  setListOfUpahBasisTahunan: (params: DailyBaseYearPanenDetailType[]) => void
  callback: () => void
}

// Type for createData Initialize
export interface InitializeDataType {
  organizationId?: string
  year?: string
  divisionId?: string
  division?: DivisionType
  dailyBaseYearPanen?: DailyBaseYearPanenDetailType[]
}

const CreateOrEditBasisPerTahunPanen: React.FC<CreateOrEditBasisPerTahunPanenProps> = ({ initEditValue, openCloseState, isEdit, ...props }) => {
  const c = useStyles()
  const contextv3 = useContext<WagesTableContextThirdVersionType>(WagesTableContextThirdVersion)
  const q = props?.router?.query as { organizationId: string, year: string }
  const buttonRef = useRef<HTMLButtonElement>(null)
  const divisionList = props.db.ePlantation?.division?.divisionsList?.data
  const [open, setOpenDialog] = openCloseState
  const [containsErrors, setContainsError] = useState<{
    errorType: 'USED_IN_MONTHS' | 'USED_IN_PER_YEAR' | 'DUPLICATE_YEAR',
    data: DailyBaseYearPanenDetailType
  } | undefined>(undefined)
  const DailyBaseYearPanen = initEditValue && [{
    plantingYear: toString(initEditValue?.plantingYear) || 0,
    areaHa: initEditValue?.areaHa || 0,
    bunchBasisOne: initEditValue?.bunchBasisOne || 0,
    kgBasisOne: initEditValue?.kgBasisOne || 0,
    bunchBasisTwo: initEditValue?.bunchBasisTwo || 0,
    kgBasisTwo: initEditValue?.kgBasisTwo || 0,
    numberEggBasisTwo: initEditValue?.numberEggBasisTwo || 0,
    perEggRpBasisTwo: initEditValue?.perEggRpBasisTwo || 0,
    wages: initEditValue?.wages || 0,
    incentive: initEditValue?.incentive || 0,
    bjr: initEditValue?.bjr || 0
  }]

  const initialValue: InitializeDataType = {
    organizationId: q?.organizationId,
    year: q?.year,
    division: initEditValue?.division || undefined,
    // @ts-ignore
    divisionId: initEditValue?.division?.id || '',
    // @ts-ignore
    dailyBaseYearPanen: DailyBaseYearPanen || []
  }

  const validationSchema = Yup.object({
    organizationId: Yup.string().required('Nama Organisasi tidak boleh kosong'),
    year: Yup.string().required('Tahun tidak boleh kosong'),
    divisionId: Yup.string().required('Nama Divisi tidak boleh kosong'),
    division: Yup.mixed().notRequired(),
    dailyBaseYearPanen: Yup.array().min(1, "Tahun Tanam tidak boleh kosong").of(
      Yup.object().shape({
        plantingYear: Yup.mixed().required('Tahun Tanam tidak boleh kosong'),
        areaHa: Yup.number().required('Luas (Ha) tidak boleh kosong').min(0, 'Luas tidak boleh negatif'),
        bjr: Yup.number().required('BJR tidak boleh kosong').min(0, 'BJR tidak boleh negatif'),
        bunchBasisOne: Yup.number().required('Tandan Basis 1 tidak boleh kosong').min(0, 'Tandan Basis 1 tidak boleh negatif'),
        kgBasisOne: Yup.number().required('Rp/Kg Basis 1 tidak boleh kosong').min(0, 'Rp/Kg 1 tidak boleh negatif'),
        bunchBasisTwo: Yup.number().required('Tandan Basis 2 tidak boleh kosong').min(0, 'Tandan Basis 2 tidak boleh negatif'),
        kgBasisTwo: Yup.number().required('Rp/Kg Basis 2 tidak boleh kosong').min(0, 'Rp/Kg 2 tidak boleh negatif'),
        numberEggBasisTwo: Yup.number().required('Jumlah Butir Telur tidak boleh kosong').min(0, 'Jumlah butir telur tidak boleh negatif'),
        perEggRpBasisTwo: Yup.number().required('Telur per Butir (Rp) tidak boleh kosong').min(0, 'Telur per butir tidak boleh negatif'),
        wages: Yup.number().required('Upah (Rp) tidak boleh kosong').min(0, 'Upah Rp tidak boleh negatif'),
        incentive: Yup.number().required('Insentif (Rp) tidak boleh kosong').min(0, 'Insentif Rp tidak boleh negatif')
      })
    ).required('Tahun Tanam tidak boleh kosong')
  })

  const handleEdit = async (values: InitializeDataType, actions: FormikHelpers<InitializeDataType>) => {
    try {
      let isContainingThatAlreadyExists: DailyBaseYearPanenDetailType | undefined = undefined
      for (let i = 0; i < (values?.dailyBaseYearPanen || []).length; i++) {
        const y = new Date(values?.dailyBaseYearPanen ? values?.dailyBaseYearPanen[i]?.plantingYear : undefined).getFullYear()
        if (values.dailyBaseYearPanen && checkIsAlreadyExistsOnBasisPerTahun(values.division?.id || '', y, initEditValue?.id)) {
          isContainingThatAlreadyExists = values.dailyBaseYearPanen[i]
          setContainsError((v: any) => {
            return {
              ...v,
              errorType: 'USED_IN_PER_YEAR',
              data: isContainingThatAlreadyExists
            }
          })
          break
        } else if (values.dailyBaseYearPanen && checkIsAlreadyExistsOnPerBulan(values.division?.id || '', y)) {
          isContainingThatAlreadyExists = values.dailyBaseYearPanen[i]
          setContainsError((v: any) => {
            return {
              ...v,
              errorType: 'USED_IN_MONTHS',
              data: isContainingThatAlreadyExists
            }
          })
          break
        }
      }

      if (isContainingThatAlreadyExists) {
        return
      }


      const tempEditPayload: any = {}
      values.dailyBaseYearPanen?.map((e) => {
        tempEditPayload.id = initEditValue?.id
        tempEditPayload.idLocal = initEditValue?.idLocal
        tempEditPayload.areaHa = e?.areaHa
        tempEditPayload.division = values.division
        tempEditPayload.plantingYear = toNumber(new Date(e?.plantingYear)?.getFullYear())
        tempEditPayload.areaHa = e?.areaHa
        tempEditPayload.bunchBasisOne = e?.bunchBasisOne
        tempEditPayload.kgBasisOne = e?.kgBasisOne
        tempEditPayload.bunchBasisTwo = e?.bunchBasisTwo
        tempEditPayload.kgBasisTwo = e?.kgBasisTwo
        tempEditPayload.numberEggBasisTwo = e?.numberEggBasisTwo
        tempEditPayload.perEggRpBasisTwo = e?.perEggRpBasisTwo
        tempEditPayload.wages = e?.wages
        tempEditPayload.incentive = e?.incentive
        tempEditPayload.bjr = e?.bjr
        tempEditPayload.deletedAt = initEditValue?.deletedAt
        tempEditPayload.bjrkgBasisOne = parseFloat(!e?.bjr ? '0' : e?.bjr?.toString()) * parseFloat(!e?.kgBasisOne ? '0' : e?.kgBasisOne?.toString())
        tempEditPayload.bjrkgBasisTwo = parseFloat(!e?.bjr ? '0' : e?.bjr?.toString()) * parseFloat(!e?.kgBasisTwo ? '0' : e?.kgBasisTwo?.toString())
        return tempEditPayload
      })

      const dataList = (props.listOfUpahBasisTahunan || [])?.find((e) => e?.id == tempEditPayload?.id)

      // @ts-ignore
      const newData = Object.assign({ ...dataList }, tempEditPayload)
      const filtered = (props.listOfUpahBasisTahunan || []).map(m => {
        if (m.id == tempEditPayload?.id) {
          return { ...newData }
        }
        return { ...m }
      })
      props.setListOfUpahBasisTahunan(filtered)
      setOpenDialog(false)
      actions.resetForm()
    } catch (err) {
      console.log('Err:', err)
    }
  }

  const checkIsAlreadyExistsOnBasisPerTahun = (divisionId: string, year: string | number, id?: string) => {
    const existings = contextv3.state?.params?.panen?.dailyBaseYearPanen || []
    const isFound = existings.find((f) => {
      if (id) {
        return f.division?.id == divisionId && f.plantingYear == year && id != f.id && !Boolean(f.deletedAt)
      }
      return f.division?.id == divisionId && f.plantingYear == year && !Boolean(f.deletedAt)
    })
    return Boolean(isFound)
  }

  const checkIsAlreadyExistsOnPerBulan = (divisionId: string, year: string | number) => {
    const existingPerBulan = contextv3.state?.params?.panen?.dailyBaseMonthPanen || []
    const isFound = existingPerBulan.find((f) => {
      return f.division?.id == divisionId && f.plantingYear == year && !Boolean(f.deletedAt)
    })
    return Boolean(isFound)
  }


  const handleCreate = async (values: InitializeDataType, actions: FormikHelpers<InitializeDataType>) => {
    try {
      let isContainingThatAlreadyExists: DailyBaseYearPanenDetailType | undefined = undefined
      for (let i = 0; i < (values?.dailyBaseYearPanen || []).length; i++) {
        const y = new Date(values?.dailyBaseYearPanen ? values?.dailyBaseYearPanen[i]?.plantingYear : undefined).getFullYear()
        if (values.dailyBaseYearPanen && checkIsAlreadyExistsOnBasisPerTahun(values.division?.id || '', y)) {
          isContainingThatAlreadyExists = values.dailyBaseYearPanen[i]
          setContainsError((v: any) => {
            return {
              ...v,
              errorType: 'USED_IN_PER_YEAR',
              data: isContainingThatAlreadyExists
            }
          })
          break
        } else if (values.dailyBaseYearPanen && checkIsAlreadyExistsOnPerBulan(values.division?.id || '', y)) {
          isContainingThatAlreadyExists = values.dailyBaseYearPanen[i]
          setContainsError((v: any) => {
            return {
              ...v,
              errorType: 'USED_IN_MONTHS',
              data: isContainingThatAlreadyExists
            }
          })
          break
        }
      }

      if (isContainingThatAlreadyExists) {
        return
      }


      for (let i = 0; i < (values?.dailyBaseYearPanen || []).length; i++) {
        const y = new Date(values?.dailyBaseYearPanen ? values?.dailyBaseYearPanen[i]?.plantingYear : undefined).getFullYear()
        const isDuplicate = (values?.dailyBaseYearPanen || []).filter(x => {
          const xy = new Date(x.plantingYear ? x.plantingYear : undefined).getFullYear()
          return y == xy
        })
        if (isDuplicate.length > 1) {
          setContainsError((v: any) => {
            return {
              ...v,
              errorType: 'DUPLICATE_YEAR',
              data: isContainingThatAlreadyExists
            }
          })
          return
        }
      }

      const arrDailyBaseYearPanen = values?.dailyBaseYearPanen?.map((e, index) => {
        const generatedId = uuidv4()
        const DailyBase: DailyBaseYearPanenDetailType = {}
        DailyBase.id = generatedId
        DailyBase.idLocal = generatedId
        DailyBase.areaHa = e?.areaHa
        DailyBase.bunchBasisOne = e?.bunchBasisOne
        DailyBase.bunchBasisTwo = e?.bunchBasisTwo
        DailyBase.division = values.division
        DailyBase.incentive = e?.incentive
        DailyBase.kgBasisOne = e?.kgBasisOne
        DailyBase.kgBasisTwo = e?.kgBasisTwo
        DailyBase.numberEggBasisTwo = e?.numberEggBasisTwo
        DailyBase.perEggRpBasisTwo = e?.perEggRpBasisTwo
        // @ts-ignore
        DailyBase.plantingYear = (new Date(e?.plantingYear)).getFullYear()
        DailyBase.wages = e?.wages
        DailyBase.bjr = e?.bjr
        DailyBase.bjrkgBasisOne = parseFloat(!e?.bjr ? '0' : e?.bjr?.toString()) * parseFloat(!e?.kgBasisOne ? '0' : e?.kgBasisOne?.toString())
        DailyBase.bjrkgBasisTwo = parseFloat(!e?.bjr ? '0' : e?.bjr?.toString()) * parseFloat(!e?.kgBasisTwo ? '0' : e?.kgBasisTwo?.toString())
        return DailyBase
      }) || []

      props.setListOfUpahBasisTahunan([...props?.listOfUpahBasisTahunan || [], ...arrDailyBaseYearPanen])
      setOpenDialog(false)
      actions.resetForm()
    } catch (err) {
    }
  }
  const organizationOptions = useOrganizationOptions({})
  const divisionOptions = useDivisionOptions({ organization: q?.organizationId })
  const handleSubmit = isEdit ? handleEdit : handleCreate
  const title = isEdit ? 'Ubah Basis Harian per Tahun' : 'Tambah Basis Harian per Tahun'
  const submitButtonLabel = title

  return (
    <Fragment>
      <Formik
        initialValues={initialValue}
        onSubmit={handleSubmit}
        enableReinitialize
        validationSchema={validationSchema}
      >
        {({ values, errors, ...formikProps }) => {
          return (
            <MainDialog
              maxWidth="lg"
              openCloseState={openCloseState}
              title={title}
              submitButtonLabel={submitButtonLabel}
              buttonRef={buttonRef}
              closeButtonProps={{
                onClick: () => {
                  setOpenDialog(false)
                  formikProps.resetForm()
                }
              }}
              submitButtonProps={{
                disabled: formikProps.isSubmitting,
                startIcon: formikProps.isSubmitting ? <CircularProgress size={20} /> : <></>
              }}
            >
              <Form
                id={`${isEdit ? 'edit' : 'create'}-basis-harian-per-tahun`} aria-label={'form'} noValidate
              >
                <Grid container spacing={3} className={'mb-2 mt-1'}>
                  <Grid item xs={12} md={4}>
                    <SelectBox
                      id={'organizationId'}
                      name={'organizationId'}
                      label={'Nama Organisasi'}
                      options={organizationOptions}
                      placeholder={"Pilih Organisasi"}
                      value={values.organizationId}
                      onSelect={formikProps.handleChange}
                      disabled
                      className={c.customDisable}
                      onChange={(event) => {
                        const value = event?.target?.value as string
                        formikProps.setValues({
                          ...values,
                          organizationId: value
                        })
                      }}
                      onBlur={formikProps.handleBlur}
                      required
                      error={formikProps.touched.organizationId && Boolean(errors.organizationId)}
                      helperText={formikProps.touched.organizationId && errors.organizationId}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      id={'year'}
                      fullWidth={true}
                      name={'year'}
                      label={'Tahun'}
                      InputLabelProps={{ shrink: true }}
                      type="text"
                      placeholder={"Contoh: 2023"}
                      value={values.year}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.year && Boolean(errors.year)}
                      helperText={formikProps.touched.year && errors.year}
                      required
                      disabled
                      className={c.customDisable}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <SelectBox
                      id={'divisionId'}
                      name={'divisionId'}
                      label={'Nama Divisi'}
                      options={divisionOptions}
                      placeholder='Pilih Divisi'
                      value={values.divisionId}
                      onSelect={formikProps.handleChange}
                      onChange={(event) => {
                        const value = event?.target?.value as string
                        const division = divisionList.find((e) => e?.id === value)
                        formikProps.setValues({
                          ...values,
                          divisionId: value,
                          division: division
                        })
                      }}
                      onBlur={formikProps.handleBlur}
                      required
                      error={formikProps.touched.divisionId && Boolean(errors.divisionId)}
                      helperText={formikProps.touched.divisionId && errors.divisionId}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <FieldArray name="dailyBaseYearPanen">
                      {({ insert, remove, push }) => (
                        <Fragment>
                          <div className={c.Header}>
                            <div className={c.itemCenters}>
                              <div className={c.flexRow}>
                                <Typography>
                                  {'Tahun Tanam'}
                                </Typography>
                              </div>
                              {!initEditValue && <Button
                                variant="contained"
                                color="primary"
                                onClick={() => push({
                                  plantingYear: '',
                                  areaHa: '',
                                  bunchBasisOne: '',
                                  kgBasisOne: '',
                                  bunchBasisTwo: '',
                                  kgBasisTwo: '',
                                  numberEggBasisTwo: '',
                                  perEggRpBasisTwo: '',
                                  wages: '',
                                  incentive: '',
                                  bjr: ''
                                })}
                              >
                                {"Tambah Tahun Tanam"}
                              </Button>}
                            </div>
                          </div>
                          {
                            typeof errors.dailyBaseYearPanen === 'string' &&
                            (
                              <div className={c.Header}>
                                <div className={c.itemCenters}>
                                  <div className={c.flexRow} style={{ marginTop: '10px' }}>
                                    <small style={{ color: "#E95675" }}>{typeof errors?.dailyBaseYearPanen === "string" ? `${errors?.dailyBaseYearPanen}` : "" || ''}</small>
                                  </div>
                                </div>
                              </div>
                            )
                          }
                          {
                            values.dailyBaseYearPanen?.map((ele, index) => {
                              const no = index + 1
                              return (
                                <Grid item xs={12} md={12} key={index} className='my-4'>
                                  <Box sx={{ display: 'flex', justifyContent: 'space-between', background: "#FFFFFF", borderRadius: 3, marginBottom: 2, border: '1px solid #D9D9D9' }}>
                                    <Grid container sx={{ margin: 2 }} spacing={2} style={{ paddingRight: '16px', paddingBottom: '16px' }}>
                                      <Grid item xs={12} className='mb-5'>
                                        <div className={c.Header}>
                                          <div className={c.itemCenters}>
                                            <div className={c.flexRow} style={{ marginTop: '10px' }}>
                                              <label htmlFor="tahunTanam">
                                                <Typography fontWeight={'700px'}>
                                                  <b>{`Tahun Tanam ${no}`}</b>
                                                </Typography>
                                              </label>
                                            </div>
                                            {
                                              !initEditValue &&
                                              <IconButton onClick={() => {
                                                remove(index)
                                              }}
                                                className={c.iconInCard}
                                              >
                                                <DeleteOutlineOutlinedIcon />
                                              </IconButton>
                                            }
                                          </div>
                                        </div>
                                      </Grid>
                                      <Grid item xs={12} md={6}>
                                        <LocalizationProvider dateAdapter={AdapterDateFns}>
                                          <MobileDatePicker
                                            label="Tahun"
                                            inputFormat="yyyy"
                                            views={['year']}
                                            value={values.dailyBaseYearPanen && values.dailyBaseYearPanen[index].plantingYear}
                                            onChange={(newValue) => {
                                              formikProps.setFieldValue(`dailyBaseYearPanen.${index}.plantingYear`, newValue || null)
                                            }}
                                            renderInput={(params) => <TextField
                                              {...params}
                                              placeholder={'Pilih Tahun'}
                                              // @ts-ignore
                                              error={(errors.dailyBaseYearPanen && formikProps.touched.dailyBaseYearPanen) && (formikProps.touched.dailyBaseYearPanen[index]?.plantingYear && Boolean((errors.dailyBaseYearPanen[index])?.plantingYear))}
                                              // @ts-ignore
                                              helperText={(errors.dailyBaseYearPanen && formikProps.touched.dailyBaseYearPanen) && (formikProps.touched.dailyBaseYearPanen[index])?.plantingYear && (errors.dailyBaseYearPanen[index])?.plantingYear}
                                              InputProps={{
                                                ...params.InputProps,
                                                endAdornment: (
                                                  <InputAdornment position={'end'}>
                                                    <TodayIcon />
                                                  </InputAdornment>
                                                )
                                              }}
                                              InputLabelProps={{ shrink: true }}
                                              onBlur={formikProps.handleChange}
                                              required
                                            />}
                                          />
                                        </LocalizationProvider>
                                      </Grid>
                                      <Grid item xs={12} md={6}>
                                        <NumberFormat
                                          allowNegative={false}
                                          customInput={TextField}
                                          id={`dailyBaseYearPanen.${index}.areaHa`}
                                          name={`dailyBaseYearPanen.${index}.areaHa`}
                                          value={values.dailyBaseYearPanen && values.dailyBaseYearPanen[index] && values.dailyBaseYearPanen[index].areaHa}
                                          decimalSeparator=","
                                          thousandSeparator="."
                                          label={'Luas Ha'}
                                          InputLabelProps={{ shrink: true }}
                                          decimalScale={2}
                                          isNumericString={true}
                                          autoComplete="off"
                                          placeholder={"Contoh : 3"}
                                          onBlur={formikProps.handleBlur}
                                          onValueChange={val => {
                                            formikProps?.setFieldValue(`dailyBaseYearPanen.${index}.areaHa`, val?.floatValue || 0)
                                          }}
                                          // @ts-ignore
                                          error={(formikProps.touched.dailyBaseYearPanen && errors.dailyBaseYearPanen) && (formikProps.touched.dailyBaseYearPanen[index]?.areaHa && Boolean(errors.dailyBaseYearPanen[index]?.areaHa))}
                                          // @ts-ignore
                                          helperText={(formikProps.touched.dailyBaseYearPanen && errors.dailyBaseYearPanen) && (formikProps.touched.dailyBaseYearPanen[index]?.areaHa && errors.dailyBaseYearPanen[index]?.areaHa)}
                                          required
                                        />
                                      </Grid>

                                      <Grid item xs={12} md={6}>
                                        <NumberFormat
                                          allowNegative={false}
                                          customInput={TextField}
                                          id={`dailyBaseYearPanen.${index}.bjr`}
                                          name={`dailyBaseYearPanen.${index}.bjr`}
                                          value={values.dailyBaseYearPanen && values.dailyBaseYearPanen[index] && values.dailyBaseYearPanen[index].bjr}
                                          decimalSeparator=","
                                          thousandSeparator="."
                                          label={'BJR'}
                                          InputLabelProps={{ shrink: true }}
                                          decimalScale={2}
                                          isNumericString={true}
                                          autoComplete="off"
                                          placeholder={"Contoh : 3"}
                                          onBlur={formikProps.handleBlur}
                                          onValueChange={val => {
                                            formikProps?.setFieldValue(`dailyBaseYearPanen.${index}.bjr`, val?.floatValue || 0)
                                          }}
                                          // @ts-ignore
                                          error={(formikProps.touched.dailyBaseYearPanen && errors.dailyBaseYearPanen) && (formikProps.touched.dailyBaseYearPanen[index]?.bjr && Boolean(errors.dailyBaseYearPanen[index]?.bjr))}
                                          // @ts-ignore
                                          helperText={(formikProps.touched.dailyBaseYearPanen && errors.dailyBaseYearPanen) && (formikProps.touched.dailyBaseYearPanen[index]?.bjr && errors.dailyBaseYearPanen[index]?.bjr)}
                                          required
                                        />
                                      </Grid>
                                      <Grid item xs={12} className={'mt-4'}>
                                        <div className={c.Header}>
                                          <div className={c.itemCenters}>
                                            <div className={c.flexRow} >
                                              <label htmlFor="Basis 1">
                                                <b>Basis 1</b>
                                              </label>
                                            </div>
                                          </div>
                                        </div>
                                      </Grid>
                                      <Grid item xs={12} md={6}>
                                        <NumberFormat
                                          customInput={TextField}
                                          allowNegative={false}
                                          id={`dailyBaseYearPanen.${index}.bunchBasisOne`}
                                          name={`dailyBaseYearPanen.${index}.bunchBasisOne`}
                                          value={values.dailyBaseYearPanen && values.dailyBaseYearPanen[index] && values.dailyBaseYearPanen[index].bunchBasisOne}
                                          decimalSeparator=","
                                          thousandSeparator="."
                                          label={'Tandan'}
                                          InputLabelProps={{ shrink: true }}
                                          decimalScale={2}
                                          isNumericString={true}
                                          autoComplete="off"
                                          placeholder={"Contoh : 3"}
                                          onBlur={formikProps.handleBlur}
                                          onValueChange={val => {
                                            formikProps?.setFieldValue(`dailyBaseYearPanen.${index}.bunchBasisOne`, val?.floatValue || 0)
                                          }}
                                          // @ts-ignore
                                          error={(formikProps.touched.dailyBaseYearPanen && errors.dailyBaseYearPanen) && (formikProps.touched.dailyBaseYearPanen[index]?.bunchBasisOne && Boolean(errors.dailyBaseYearPanen[index]?.bunchBasisOne))}
                                          // @ts-ignore
                                          helperText={(formikProps.touched.dailyBaseYearPanen && errors.dailyBaseYearPanen) && (formikProps.touched.dailyBaseYearPanen[index]?.bunchBasisOne && errors.dailyBaseYearPanen[index]?.bunchBasisOne)}
                                          required
                                        />
                                      </Grid>
                                      <Grid item xs={12} md={6}>
                                        <NumberFormat
                                          allowNegative={false}
                                          customInput={TextField}
                                          id={`dailyBaseYearPanen.${index}.kgBasisOne`}
                                          name={`dailyBaseYearPanen.${index}.kgBasisOne`}
                                          value={values.dailyBaseYearPanen && values.dailyBaseYearPanen[index] && values.dailyBaseYearPanen[index].kgBasisOne}
                                          decimalSeparator=","
                                          prefix='Rp. '
                                          thousandSeparator="."
                                          label={'Rp/Kg'}
                                          InputLabelProps={{ shrink: true }}
                                          decimalScale={2}
                                          isNumericString={true}
                                          autoComplete="off"
                                          placeholder={"Contoh : 3"}
                                          onBlur={formikProps.handleBlur}
                                          onValueChange={val => {
                                            formikProps?.setFieldValue(`dailyBaseYearPanen.${index}.kgBasisOne`, val?.floatValue || 0)
                                          }}
                                          // @ts-ignore
                                          error={(formikProps.touched.dailyBaseYearPanen && errors.dailyBaseYearPanen) && (formikProps.touched.dailyBaseYearPanen[index]?.kgBasisOne && Boolean(errors.dailyBaseYearPanen[index]?.kgBasisOne))}
                                          // @ts-ignore
                                          helperText={(formikProps.touched.dailyBaseYearPanen && errors.dailyBaseYearPanen) && (formikProps.touched.dailyBaseYearPanen[index]?.kgBasisOne && errors.dailyBaseYearPanen[index]?.kgBasisOne)}
                                          required
                                        />
                                      </Grid>
                                      <Grid item xs={12} className={'mt-4'}>
                                        <div className={c.Header}>
                                          <div className={c.itemCenters}>
                                            <div className={c.flexRow} >
                                              <label htmlFor="Basis 2">
                                                <b>Basis 2</b>
                                              </label>
                                            </div>
                                          </div>
                                        </div>
                                      </Grid>
                                      <Grid item xs={12} md={6}>
                                        <NumberFormat
                                          allowNegative={false}
                                          customInput={TextField}
                                          id={`dailyBaseYearPanen.${index}.bunchBasisTwo`}
                                          name={`dailyBaseYearPanen.${index}.bunchBasisTwo`}
                                          value={values.dailyBaseYearPanen && values.dailyBaseYearPanen[index] && values.dailyBaseYearPanen[index].bunchBasisTwo}
                                          decimalSeparator=","
                                          thousandSeparator="."
                                          label={'Tandan'}
                                          InputLabelProps={{ shrink: true }}
                                          decimalScale={2}
                                          isNumericString={true}
                                          autoComplete="off"
                                          placeholder={"Contoh : 3"}
                                          onBlur={formikProps.handleBlur}
                                          onValueChange={val => {
                                            formikProps?.setFieldValue(`dailyBaseYearPanen.${index}.bunchBasisTwo`, val?.floatValue || 0)
                                          }}
                                          // @ts-ignore
                                          error={(formikProps.touched.dailyBaseYearPanen && errors.dailyBaseYearPanen) && (formikProps.touched.dailyBaseYearPanen[index]?.bunchBasisTwo && Boolean(errors.dailyBaseYearPanen[index]?.bunchBasisTwo))}
                                          // @ts-ignore
                                          helperText={(formikProps.touched.dailyBaseYearPanen && errors.dailyBaseYearPanen) && (formikProps.touched.dailyBaseYearPanen[index]?.bunchBasisTwo && errors.dailyBaseYearPanen[index]?.bunchBasisTwo)}
                                          required
                                        />
                                      </Grid>
                                      <Grid item xs={12} md={6}>
                                        <NumberFormat
                                          allowNegative={false}
                                          customInput={TextField}
                                          id={`dailyBaseYearPanen.${index}.kgBasisTwo`}
                                          name={`dailyBaseYearPanen.${index}.kgBasisTwo`}
                                          value={values.dailyBaseYearPanen && values.dailyBaseYearPanen[index] && values.dailyBaseYearPanen[index].kgBasisTwo}
                                          decimalSeparator=","
                                          thousandSeparator="."
                                          prefix='Rp. '
                                          label={'Rp/Kg'}
                                          InputLabelProps={{ shrink: true }}
                                          decimalScale={2}
                                          isNumericString={true}
                                          autoComplete="off"
                                          placeholder={"Contoh : 3"}
                                          onBlur={formikProps.handleBlur}
                                          onValueChange={val => {
                                            formikProps?.setFieldValue(`dailyBaseYearPanen.${index}.kgBasisTwo`, val?.floatValue || 0)
                                          }}
                                          // @ts-ignore
                                          error={(formikProps.touched.dailyBaseYearPanen && errors.dailyBaseYearPanen) && (formikProps.touched.dailyBaseYearPanen[index]?.kgBasisTwo && Boolean(errors.dailyBaseYearPanen[index]?.kgBasisTwo))}
                                          // @ts-ignore
                                          helperText={(formikProps.touched.dailyBaseYearPanen && errors.dailyBaseYearPanen) && (formikProps.touched.dailyBaseYearPanen[index]?.kgBasisTwo && errors.dailyBaseYearPanen[index]?.kgBasisTwo)}
                                          required
                                        />
                                      </Grid>
                                      <Grid item xs={12} md={6}>
                                        <NumberFormat
                                          allowNegative={false}
                                          customInput={TextField}
                                          id={`dailyBaseYearPanen.${index}.numberEggBasisTwo`}
                                          name={`dailyBaseYearPanen.${index}.numberEggBasisTwo`}
                                          value={values.dailyBaseYearPanen && values.dailyBaseYearPanen[index] && values.dailyBaseYearPanen[index].numberEggBasisTwo}
                                          decimalSeparator=","
                                          thousandSeparator="."
                                          label={'Jumlah Butir Telur'}
                                          InputLabelProps={{ shrink: true }}
                                          decimalScale={2}
                                          isNumericString={true}
                                          autoComplete="off"
                                          placeholder={"Contoh : 3"}
                                          onBlur={formikProps.handleBlur}
                                          onValueChange={val => {
                                            formikProps?.setFieldValue(`dailyBaseYearPanen.${index}.numberEggBasisTwo`, val?.floatValue || 0)
                                          }}
                                          // @ts-ignore
                                          error={(formikProps.touched.dailyBaseYearPanen && errors.dailyBaseYearPanen) && (formikProps.touched.dailyBaseYearPanen[index]?.numberEggBasisTwo && Boolean(errors.dailyBaseYearPanen[index]?.numberEggBasisTwo))}
                                          // @ts-ignore
                                          helperText={(formikProps.touched.dailyBaseYearPanen && errors.dailyBaseYearPanen) && (formikProps.touched.dailyBaseYearPanen[index]?.numberEggBasisTwo && errors.dailyBaseYearPanen[index]?.numberEggBasisTwo)}
                                          required
                                        />
                                      </Grid>
                                      <Grid item xs={12} md={6}>
                                        <NumberFormat
                                          allowNegative={false}
                                          customInput={TextField}
                                          id={`dailyBaseYearPanen.${index}.perEggRpBasisTwo`}
                                          name={`dailyBaseYearPanen.${index}.perEggRpBasisTwo`}
                                          value={values.dailyBaseYearPanen && values.dailyBaseYearPanen[index] && values.dailyBaseYearPanen[index].perEggRpBasisTwo}
                                          decimalSeparator=","
                                          thousandSeparator="."
                                          label={'Telur per Butir (Rp)'}
                                          prefix='Rp. '
                                          InputLabelProps={{ shrink: true }}
                                          decimalScale={2}
                                          isNumericString={true}
                                          autoComplete="off"
                                          placeholder={"Contoh : 3"}
                                          onBlur={formikProps.handleBlur}
                                          onValueChange={val => {
                                            formikProps?.setFieldValue(`dailyBaseYearPanen.${index}.perEggRpBasisTwo`, val?.floatValue || 0)
                                          }}
                                          // @ts-ignore
                                          error={(formikProps.touched.dailyBaseYearPanen && errors.dailyBaseYearPanen) && (formikProps.touched.dailyBaseYearPanen[index]?.perEggRpBasisTwo && Boolean(errors.dailyBaseYearPanen[index]?.perEggRpBasisTwo))}
                                          // @ts-ignore
                                          helperText={(formikProps.touched.dailyBaseYearPanen && errors.dailyBaseYearPanen) && (formikProps.touched.dailyBaseYearPanen[index]?.perEggRpBasisTwo && errors.dailyBaseYearPanen[index]?.perEggRpBasisTwo)}
                                          required
                                        />
                                      </Grid>
                                      <Grid item xs={12} className={'mt-4'}>
                                        <div className={c.Header}>
                                          <div className={c.itemCenters}>
                                            <div className={c.flexRow} >
                                              <label htmlFor="HARI MINGGU/LIBUR">
                                                <b>HARI MINGGU/LIBUR</b>
                                              </label>
                                            </div>
                                          </div>
                                        </div>
                                      </Grid>
                                      <Grid item xs={12} md={6}>
                                        <NumberFormat
                                          allowNegative={false}
                                          customInput={TextField}
                                          id={`dailyBaseYearPanen.${index}.wages`}
                                          name={`dailyBaseYearPanen.${index}.wages`}
                                          value={values.dailyBaseYearPanen && values.dailyBaseYearPanen[index] && values.dailyBaseYearPanen[index].wages}
                                          decimalSeparator=","
                                          thousandSeparator="."
                                          label={'Upah (Rp)'}
                                          InputLabelProps={{ shrink: true }}
                                          decimalScale={2}
                                          prefix={"Rp. "}
                                          isNumericString={true}
                                          autoComplete="off"
                                          placeholder={"Contoh : 3"}
                                          onBlur={formikProps.handleBlur}
                                          onValueChange={val => {
                                            formikProps?.setFieldValue(`dailyBaseYearPanen.${index}.wages`, val?.floatValue || 0)
                                          }}
                                          // @ts-ignore
                                          error={(formikProps.touched.dailyBaseYearPanen && errors.dailyBaseYearPanen) && (formikProps.touched.dailyBaseYearPanen[index]?.wages && Boolean(errors.dailyBaseYearPanen[index]?.wages))}
                                          // @ts-ignore
                                          helperText={(formikProps.touched.dailyBaseYearPanen && errors.dailyBaseYearPanen) && (formikProps.touched.dailyBaseYearPanen[index]?.wages && errors.dailyBaseYearPanen[index]?.wages)}
                                          required
                                        />
                                      </Grid>
                                      <Grid item xs={12} md={6}>
                                        <NumberFormat
                                          allowNegative={false}
                                          customInput={TextField}
                                          id={`dailyBaseYearPanen.${index}.incentive`}
                                          name={`dailyBaseYearPanen.${index}.incentive`}
                                          value={values.dailyBaseYearPanen && values.dailyBaseYearPanen[index] && values.dailyBaseYearPanen[index].incentive}
                                          decimalSeparator=","
                                          thousandSeparator="."
                                          prefix='Rp. '
                                          label={'Insentif (Rp)'}
                                          InputLabelProps={{ shrink: true }}
                                          decimalScale={2}
                                          isNumericString={true}
                                          autoComplete="off"
                                          placeholder={"Contoh : 3"}
                                          onBlur={formikProps.handleBlur}
                                          onValueChange={val => {
                                            formikProps?.setFieldValue(`dailyBaseYearPanen.${index}.incentive`, val?.floatValue || 0)
                                          }}
                                          // @ts-ignore
                                          error={(formikProps.touched.dailyBaseYearPanen && errors.dailyBaseYearPanen) && (formikProps.touched.dailyBaseYearPanen[index]?.incentive && Boolean(errors.dailyBaseYearPanen[index]?.incentive))}
                                          // @ts-ignore
                                          helperText={(formikProps.touched.dailyBaseYearPanen && errors.dailyBaseYearPanen) && (formikProps.touched.dailyBaseYearPanen[index]?.incentive && errors.dailyBaseYearPanen[index]?.incentive)}
                                          required
                                        />
                                      </Grid>
                                    </Grid>
                                  </Box>
                                </Grid>
                              )
                            })
                          }
                        </Fragment>
                      )}
                    </FieldArray>
                  </Grid>
                  <Grid container spacing={2}></Grid>
                </Grid>
                <button type={'submit'} ref={buttonRef} className={'hidden'}>Submit</button>
              </Form>
            </MainDialog>
          )
        }}
      </Formik >
      <ConfirmationDialog
        disableOuterClick
        variant={'error'}
        open={Boolean(containsErrors)}
        title={'Beberapa data yang anda masukkan sudah ada.'}
        message={
          containsErrors?.errorType == 'DUPLICATE_YEAR' ? 'Terdapat data yang memiliki tahun tanam yang sama' :
            containsErrors?.errorType == 'USED_IN_PER_YEAR' ?
              `Divisi yang dipilih dan tahun tanam yang anda masukkan ${containsErrors?.data?.plantingYear ? '(' + new Date(containsErrors?.data?.plantingYear).getFullYear() + ')' : ''} sudah anda.` :
              `Divisi yang dipilih dan tahun tanam yang anda masukkan ${containsErrors?.data?.plantingYear ? '(' + new Date(containsErrors?.data?.plantingYear).getFullYear() + ')' : ''} sudah dipakai di basis per-bulan`
        }
        onClickOuterDialog={() => {
          setContainsError(undefined)
        }}
        primaryButtonProps={{
          label: 'Mengerti',
          onClick: () => {
            setContainsError(undefined)
          }
        }}
      />
    </Fragment >
  )
}

export default CreateOrEditBasisPerTahunPanen