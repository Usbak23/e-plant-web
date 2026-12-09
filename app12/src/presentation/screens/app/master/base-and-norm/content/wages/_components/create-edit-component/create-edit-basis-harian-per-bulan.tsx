import React, { Fragment, useState } from 'react'
import * as Yup from 'yup'
import { DailyBaseMonthPanenDetailType } from "@app/model/BaseAndNorm";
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
import { monthList } from '@app/presentation/utils/data'
import { DivisionType } from '@app/model/Division';
import { LocalizationProvider, MobileDatePicker } from '@mui/lab';
import AdapterDateFns from '@mui/lab/AdapterDateFns';
import InputAdornment from "@mui/material/InputAdornment";
import TodayIcon from '@mui/icons-material/Today'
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

export interface CreateOrEditBasisPerBulanPanenProps extends ComponentProps {
  isPanen?: boolean
  rowIndex?: number
  isEdit?: boolean
  isDetail?: boolean
  initEditValue?: DailyBaseMonthPanenDetailType
  listOfUpahBasisBulanan?: DailyBaseMonthPanenDetailType[]
  setListOfUpahBasisBulanan: (params: DailyBaseMonthPanenDetailType[]) => void
  openCloseState: MainDialogProps['openCloseState']
  callback: () => void
}

// Type for createData Initialize
export interface InitializeDataType {
  organizationId?: string
  year?: string
  divisionId?: string
  division?: DivisionType
  month?: number | string
  dailyBaseMonthPanen?: DailyBaseMonthPanenDetailType[]
}

const CreateOrEditBasisPerBulanPanen: React.FC<CreateOrEditBasisPerBulanPanenProps> = ({ initEditValue, openCloseState, isEdit, ...props }) => {
  const c = useStyles()
  const q = props?.router?.query as { organizationId: string, year: string }
  const buttonRef = useRef<HTMLButtonElement>(null)
  const contextv3 = useContext<WagesTableContextThirdVersionType>(WagesTableContextThirdVersion)
  const [stateData, useStateData] = React.useState<DailyBaseMonthPanenDetailType[] | any>(contextv3?.state?.params?.panen?.dailyBaseMonthPanen || [])
  const [open, setOpenDialog] = openCloseState
  const [error, setError] = useState(false)
  const [success, setSuccess] = useState(false)
  //  @ts-ignore
  const [stateBulanIndex, setStateBulanIndex] = React.useState()

  const [containsErrors, setContainsError] = useState<{
    errorType: 'USED_IN_MONTHS' | 'USED_IN_PER_YEAR' | 'DUPLICATE_YEAR',
    data: DailyBaseMonthPanenDetailType
  } | undefined>(undefined)

  const DailyBaseMonthPanen = initEditValue && [{
    plantingYear: toString(initEditValue?.plantingYear),
    areaHa: initEditValue?.areaHa || 0,
    bunchBasisOne: initEditValue?.bunchBasisOne || 0,
    kgBasisOne: initEditValue?.kgBasisOne || 0,
    bunchBasisTwo: initEditValue?.bunchBasisTwo || 0,
    kgBasisTwo: initEditValue?.kgBasisTwo || 0,
    eggBasisTwo: initEditValue?.eggBasisTwo || 0,
    wages: initEditValue?.wages || 0,
    incentive: initEditValue?.incentive || 0,
    bjr: initEditValue?.bjr || 0
  }]
  const initialValue: InitializeDataType = {
    organizationId: q?.organizationId,
    year: q?.year,
    divisionId: initEditValue?.division?.id || '',
    division: initEditValue?.division || undefined,
    dailyBaseMonthPanen: DailyBaseMonthPanen || [],
    month: monthList?.find((e) => toNumber(e?.id) === initEditValue?.month)?.value
  }



  const validationSchema = Yup.object({
    organizationId: Yup.string().required('Nama Organisasi tidak boleh kosong'),
    year: Yup.string().required('Tahun tidak boleh kosong'),
    month: Yup.mixed().required('Bulan tidak boleh kosong'),
    divisionId: Yup.string().required('Nama Divisi tidak boleh kosong'),
    dailyBaseMonthPanen: Yup.array().min(1, "Tahun Tanam tidak boleh kosong").of(
      Yup.object().shape({
        plantingYear: Yup.mixed().required('Tahun Tanam tidak boleh kosong'),
        areaHa: Yup.number().required('Luas (Ha) tidak boleh kosong'),
        bjr: Yup.number().required('BJR tidak boleh kosong'),
        bunchBasisOne: Yup.number().required('Tandan Basis 1 tidak boleh kosong'),
        kgBasisOne: Yup.number().required('Rp/Kg Basis 1 tidak boleh kosong'),
        bunchBasisTwo: Yup.number().required('Tandan Basis 2 tidak boleh kosong'),
        kgBasisTwo: Yup.number().required('Rp/Kg Basis 2 tidak boleh kosong'),
        eggBasisTwo: Yup.number().required('Telur (Rp) tidak boleh kosong'),
        wages: Yup.number().required('Upah (Rp) tidak boleh kosong'),
        incentive: Yup.number().required('Insentif (Rp) tidak boleh kosong')
      })
    ).required('Tahun Tanam tidak boleh kosong')
  })

  const handleEdit = async (values: InitializeDataType, actions: FormikHelpers<InitializeDataType>) => {
    try {
      let isContainingThatAlreadyExists: DailyBaseMonthPanenDetailType | undefined = undefined
      for (let i = 0; i < (values?.dailyBaseMonthPanen || []).length; i++) {
        //@ts-ignore
        const y = new Date(values?.dailyBaseMonthPanen ? values?.dailyBaseMonthPanen[i]?.plantingYear : undefined).getFullYear()
        if (values.dailyBaseMonthPanen && checkIsAlreadyExistsOnBasisPerTahun(values.division?.id || '', y)) {
          isContainingThatAlreadyExists = values.dailyBaseMonthPanen[i]
          setContainsError((v: any) => {
            return {
              ...v,
              errorType: 'USED_IN_PER_YEAR',
              data: isContainingThatAlreadyExists
            }
          })
          break
        } else if (values.dailyBaseMonthPanen &&
          checkIsAlreadyExistsOnPerBulan(
            values.division?.id || '',
            y,
            toNumber(monthList.find((e) => e?.value?.toLowerCase() === values.month?.toString().toLowerCase())?.id),
            initEditValue?.id
          )) {
          isContainingThatAlreadyExists = values.dailyBaseMonthPanen[i]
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

      for (let i = 0; i < (values?.dailyBaseMonthPanen || []).length; i++) {
        //@ts-ignore
        const y = new Date(values?.dailyBaseMonthPanen ? values?.dailyBaseMonthPanen[i]?.plantingYear : undefined).getFullYear()
        const isDuplicate = (values?.dailyBaseMonthPanen || []).filter(x => {
          //@ts-ignore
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


      const tempEditPayload: any = {}
      values.dailyBaseMonthPanen?.map((e) => {
        tempEditPayload.id = initEditValue?.id
        tempEditPayload.idLocal = initEditValue?.idLocal
        tempEditPayload.areaHa = e?.areaHa
        tempEditPayload.division = values.division
        // @ts-ignore
        tempEditPayload.plantingYear = toNumber(new Date(e?.plantingYear)?.getFullYear())
        tempEditPayload.bunchBasisOne = e?.bunchBasisOne
        tempEditPayload.kgBasisOne = e.kgBasisOne
        tempEditPayload.bunchBasisTwo = e.bunchBasisTwo
        tempEditPayload.kgBasisTwo = e?.kgBasisTwo
        tempEditPayload.eggBasisTwo = e?.eggBasisTwo
        tempEditPayload.wages = e?.wages
        tempEditPayload.incentive = e?.incentive
        tempEditPayload.bjr = e?.bjr
        tempEditPayload.month = toNumber(monthList.find((e) => e?.value?.toLowerCase() === values.month?.toString().toLowerCase())?.id)
        tempEditPayload.deletedAt = e?.deletedAt
        tempEditPayload.bjrkgBasisOne = parseFloat(!e?.bjr ? '0' : e?.bjr?.toString()) * parseFloat(!e?.kgBasisOne ? '0' : e?.kgBasisOne?.toString())
        tempEditPayload.bjrkgBasisTwo = parseFloat(!e?.bjr ? '0' : e?.bjr?.toString()) * parseFloat(!e?.kgBasisTwo ? '0' : e?.kgBasisTwo?.toString())
        return tempEditPayload
      })
      const dataList = (props.listOfUpahBasisBulanan || []).find((e) => e?.id === tempEditPayload?.id)
      // @ts-ignore
      const newData = Object.assign({ ...dataList }, tempEditPayload)

      const filtered = (props.listOfUpahBasisBulanan || []).map(m => {
        if (m.id == tempEditPayload?.id) {
          return { ...newData }
        }
        return { ...m }
      })
      props.setListOfUpahBasisBulanan(filtered)
      setOpenDialog(false)
      setSuccess(true)
      actions.resetForm()
    } catch (err) {
      setError(true)
    }
  }

  const checkIsAlreadyExistsOnBasisPerTahun = (divisionId: string, year: string | number) => {
    const existings = contextv3.state?.params?.panen?.dailyBaseYearPanen || []
    const isFound = existings.find((f) => {
      return f.division?.id == divisionId && f.plantingYear == year && !Boolean(f.deletedAt)
    })
    return Boolean(isFound)
  }

  const checkIsAlreadyExistsOnPerBulan = (divisionId: string, year: string | number, month: string | number, id?: string) => {
    const existingPerBulan = contextv3.state?.params?.panen?.dailyBaseMonthPanen || []
    const isFound = existingPerBulan.find((f) => {
      if (id) {
        return f.division?.id == divisionId && f.plantingYear == year && f.month == month && f.id != id && !Boolean(f.deletedAt)
      }
      return f.division?.id == divisionId && f.plantingYear == year && f.month == month && !Boolean(f.deletedAt)
    })
    return Boolean(isFound)
  }

  const handleCreate = async (values: InitializeDataType, actions: FormikHelpers<InitializeDataType>) => {
    try {
      let isContainingThatAlreadyExists: DailyBaseMonthPanenDetailType | undefined = undefined
      for (let i = 0; i < (values?.dailyBaseMonthPanen || []).length; i++) {
        //@ts-ignore
        const y = new Date(values?.dailyBaseMonthPanen ? values?.dailyBaseMonthPanen[i]?.plantingYear : undefined).getFullYear()
        if (values.dailyBaseMonthPanen && checkIsAlreadyExistsOnBasisPerTahun(values.division?.id || '', y)) {
          isContainingThatAlreadyExists = values.dailyBaseMonthPanen[i]
          setContainsError((v: any) => {
            return {
              ...v,
              errorType: 'USED_IN_PER_YEAR',
              data: isContainingThatAlreadyExists
            }
          })
          break
        } else if (values.dailyBaseMonthPanen && checkIsAlreadyExistsOnPerBulan(values.division?.id || '', y, toNumber(monthList.find((e) => e?.value?.toLowerCase() === values.month?.toString().toLowerCase())?.id))) {
          isContainingThatAlreadyExists = values.dailyBaseMonthPanen[i]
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

      for (let i = 0; i < (values?.dailyBaseMonthPanen || []).length; i++) {
        //@ts-ignore
        const y = new Date(values?.dailyBaseMonthPanen ? values?.dailyBaseMonthPanen[i]?.plantingYear : undefined).getFullYear()
        const isDuplicate = (values?.dailyBaseMonthPanen || []).filter(x => {
          //@ts-ignore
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

      const arrDailyBaseMonthPanen = values.dailyBaseMonthPanen?.map((e, index) => {
        const generatedId = uuidv4()
        const DailyBaseMonth: DailyBaseMonthPanenDetailType = {}
        DailyBaseMonth.id = generatedId
        DailyBaseMonth.idLocal = generatedId
        DailyBaseMonth.bunchBasisOne = e?.bunchBasisOne
        DailyBaseMonth.areaHa = e?.areaHa
        DailyBaseMonth.division = values?.division
        DailyBaseMonth.bunchBasisTwo = e?.bunchBasisTwo
        DailyBaseMonth.eggBasisTwo = e?.eggBasisTwo
        DailyBaseMonth.incentive = e?.incentive
        DailyBaseMonth.kgBasisOne = e?.kgBasisOne
        DailyBaseMonth.kgBasisTwo = e?.kgBasisTwo
        // @ts-ignore
        DailyBaseMonth.month = toNumber(monthList.find((e) => e?.value?.toLowerCase() === values.month?.toString().toLowerCase())?.id)
        // @ts-ignore
        DailyBaseMonth.plantingYear = new Date(e.plantingYear)?.getFullYear()
        DailyBaseMonth.wages = e.wages
        DailyBaseMonth.bjr = e.bjr
        DailyBaseMonth.bjrkgBasisOne = parseFloat(!e?.bjr ? '0' : e?.bjr?.toString()) * parseFloat(!e?.kgBasisOne ? '0' : e?.kgBasisOne?.toString())
        DailyBaseMonth.bjrkgBasisTwo = parseFloat(!e?.bjr ? '0' : e?.bjr?.toString()) * parseFloat(!e?.kgBasisTwo ? '0' : e?.kgBasisTwo?.toString())
        return DailyBaseMonth
      }) || []

      props.setListOfUpahBasisBulanan([...props.listOfUpahBasisBulanan || [], ...arrDailyBaseMonthPanen])
      setOpenDialog(false)
      setSuccess(true)
      actions.resetForm()
    } catch (err) {
      setError(true)
    }
  }
  const organizationOptions = useOrganizationOptions({})
  const divisionOptions = useDivisionOptions({ organization: q?.organizationId })
  const divisionList = props.db.ePlantation.division.divisionsList.data
  const handleSubmit = isEdit ? handleEdit : handleCreate
  const title = isEdit ? 'Ubah Basis Harian per Bulan' : 'Tambah Basis Harian per Bulan'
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
                id={`${isEdit ? 'edit' : 'create'}-basis-harian-per-bulan`} aria-label={'form'} noValidate
              >
                <Grid container spacing={3} className={'mb-2 mt-1'}>
                  <Grid item xs={12} md={6}>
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
                  <Grid item xs={12} md={6}>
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
                  <Grid item xs={12} md={6}>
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
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'month'}
                      name={'month'}
                      onChange={(e) => {
                        const val = e?.target?.value as string
                        if (val) {
                          const monthNumber = monthList?.find((x: any) => x?.displayValue === val)?.id
                          formikProps.setFieldValue('month', val)
                          // @ts-ignore
                          setStateBulanIndex(monthNumber!)
                        } else {
                          formikProps.setFieldValue('month', '')
                        }
                      }}
                      value={values.month}
                      label={'Bulan'}
                      options={monthList}
                      placeholder={'Pilih Bulan'}
                      error={formikProps.touched.month && Boolean(errors.month)}
                      helperText={formikProps.touched.month && errors.month}
                      required
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <FieldArray name="dailyBaseMonthPanen">
                      {({ insert, remove, push }) => (
                        <Fragment>
                          <div className={c.Header}>
                            <div className={c.itemCenters}>
                              <div className={c.flexRow}>
                                <Typography>
                                  {'Tahun Tanam'}
                                </Typography>
                              </div>
                              {
                                !initEditValue && <Button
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
                                    eggBasisTwo: '',
                                    wages: '',
                                    incentive: '',
                                    bjr: ''
                                  })}
                                >
                                  {"Tambah Tahun Tanam"}
                                </Button>
                              }
                            </div>
                          </div>
                          {
                            typeof errors.dailyBaseMonthPanen === 'string' &&
                            (
                              <div className={c.Header}>
                                <div className={c.itemCenters}>
                                  <div className={c.flexRow} style={{ marginTop: '10px' }}>
                                    <small style={{ color: "#E95675" }}>{typeof errors?.dailyBaseMonthPanen === "string" ? `${errors?.dailyBaseMonthPanen}` : "" || ''}</small>
                                  </div>
                                </div>
                              </div>
                            )
                          }
                          {
                            values.dailyBaseMonthPanen?.map((ele, index) => {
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
                                              !initEditValue && <IconButton onClick={() => {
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
                                            value={values.dailyBaseMonthPanen && values.dailyBaseMonthPanen[index].plantingYear}
                                            onChange={(newValue) => {
                                              formikProps.setFieldValue(`dailyBaseMonthPanen.${index}.plantingYear`, newValue || null)
                                            }}
                                            renderInput={(params) => <TextField
                                              {...params}
                                              placeholder={'Pilih Tahun'}
                                              // @ts-ignore
                                              error={(errors.dailyBaseMonthPanen && formikProps.touched.dailyBaseMonthPanen) && (formikProps.touched.dailyBaseMonthPanen[index]?.plantingYear && Boolean((errors.dailyBaseMonthPanen[index])?.plantingYear))}
                                              // @ts-ignore
                                              helperText={(errors.dailyBaseMonthPanen && formikProps.touched.dailyBaseMonthPanen) && (formikProps.touched.dailyBaseMonthPanen[index])?.plantingYear && (errors.dailyBaseMonthPanen[index])?.plantingYear}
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
                                          id={`dailyBaseMonthPanen.${index}.areaHa`}
                                          name={`dailyBaseMonthPanen.${index}.areaHa`}
                                          value={values.dailyBaseMonthPanen && values.dailyBaseMonthPanen[index] && values.dailyBaseMonthPanen[index].areaHa}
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
                                            formikProps?.setFieldValue(`dailyBaseMonthPanen.${index}.areaHa`, val?.floatValue || 0)
                                          }}
                                          // @ts-ignore
                                          error={(formikProps.touched.dailyBaseMonthPanen && errors.dailyBaseMonthPanen) && (formikProps.touched.dailyBaseMonthPanen[index]?.areaHa && Boolean(errors.dailyBaseMonthPanen[index]?.areaHa))}
                                          // @ts-ignore
                                          helperText={(formikProps.touched.dailyBaseMonthPanen && errors.dailyBaseMonthPanen) && (formikProps.touched.dailyBaseMonthPanen[index]?.areaHa && errors.dailyBaseMonthPanen[index]?.areaHa)}
                                          required
                                        />
                                      </Grid>
                                      <Grid item xs={12} md={6}>
                                        <NumberFormat
                                          allowNegative={false}
                                          customInput={TextField}
                                          id={`dailyBaseMonthPanen.${index}.bjr`}
                                          name={`dailyBaseMonthPanen.${index}.bjr`}
                                          value={values.dailyBaseMonthPanen && values.dailyBaseMonthPanen[index] && values.dailyBaseMonthPanen[index].bjr}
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
                                            formikProps?.setFieldValue(`dailyBaseMonthPanen.${index}.bjr`, val?.floatValue || 0)
                                          }}
                                          // @ts-ignore
                                          error={(formikProps.touched.dailyBaseMonthPanen && errors.dailyBaseMonthPanen) && (formikProps.touched.dailyBaseMonthPanen[index]?.bjr && Boolean(errors.dailyBaseMonthPanen[index]?.bjr))}
                                          // @ts-ignore
                                          helperText={(formikProps.touched.dailyBaseMonthPanen && errors.dailyBaseMonthPanen) && (formikProps.touched.dailyBaseMonthPanen[index]?.bjr && errors.dailyBaseMonthPanen[index]?.bjr)}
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
                                          allowNegative={false}
                                          customInput={TextField}
                                          id={`dailyBaseMonthPanen.${index}.bunchBasisOne`}
                                          name={`dailyBaseMonthPanen.${index}.bunchBasisOne`}
                                          value={values.dailyBaseMonthPanen && values.dailyBaseMonthPanen[index] && values.dailyBaseMonthPanen[index].bunchBasisOne}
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
                                            formikProps?.setFieldValue(`dailyBaseMonthPanen.${index}.bunchBasisOne`, val?.floatValue || 0)
                                          }}
                                          // @ts-ignore
                                          error={(formikProps.touched.dailyBaseMonthPanen && errors.dailyBaseMonthPanen) && (formikProps.touched.dailyBaseMonthPanen[index]?.bunchBasisOne && Boolean(errors.dailyBaseMonthPanen[index]?.bunchBasisOne))}
                                          // @ts-ignore
                                          helperText={(formikProps.touched.dailyBaseMonthPanen && errors.dailyBaseMonthPanen) && (formikProps.touched.dailyBaseMonthPanen[index]?.bunchBasisOne && errors.dailyBaseMonthPanen[index]?.bunchBasisOne)}
                                          required
                                        />
                                      </Grid>
                                      <Grid item xs={12} md={6}>
                                        <NumberFormat
                                          allowNegative={false}
                                          customInput={TextField}
                                          id={`dailyBaseMonthPanen.${index}.kgBasisOne`}
                                          name={`dailyBaseMonthPanen.${index}.kgBasisOne`}
                                          value={values.dailyBaseMonthPanen && values.dailyBaseMonthPanen[index] && values.dailyBaseMonthPanen[index].kgBasisOne}
                                          decimalSeparator=","
                                          thousandSeparator="."
                                          prefix={"Rp. "}
                                          label={'Rp/Kg'}
                                          InputLabelProps={{ shrink: true }}
                                          decimalScale={2}
                                          isNumericString={true}
                                          autoComplete="off"
                                          placeholder={"Contoh : 3"}
                                          onBlur={formikProps.handleBlur}
                                          onValueChange={val => {
                                            formikProps?.setFieldValue(`dailyBaseMonthPanen.${index}.kgBasisOne`, val?.floatValue || 0)
                                          }}
                                          // @ts-ignore
                                          error={(formikProps.touched.dailyBaseMonthPanen && errors.dailyBaseMonthPanen) && (formikProps.touched.dailyBaseMonthPanen[index]?.kgBasisOne && Boolean(errors.dailyBaseMonthPanen[index]?.kgBasisOne))}
                                          // @ts-ignore
                                          helperText={(formikProps.touched.dailyBaseMonthPanen && errors.dailyBaseMonthPanen) && (formikProps.touched.dailyBaseMonthPanen[index]?.kgBasisOne && errors.dailyBaseMonthPanen[index]?.kgBasisOne)}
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
                                          id={`dailyBaseMonthPanen.${index}.bunchBasisTwo`}
                                          name={`dailyBaseMonthPanen.${index}.bunchBasisTwo`}
                                          value={values.dailyBaseMonthPanen && values.dailyBaseMonthPanen[index] && values.dailyBaseMonthPanen[index].bunchBasisTwo}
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
                                            formikProps?.setFieldValue(`dailyBaseMonthPanen.${index}.bunchBasisTwo`, val?.floatValue || 0)
                                          }}
                                          // @ts-ignore
                                          error={(formikProps.touched.dailyBaseMonthPanen && errors.dailyBaseMonthPanen) && (formikProps.touched.dailyBaseMonthPanen[index]?.bunchBasisTwo && Boolean(errors.dailyBaseMonthPanen[index]?.bunchBasisTwo))}
                                          // @ts-ignore
                                          helperText={(formikProps.touched.dailyBaseMonthPanen && errors.dailyBaseMonthPanen) && (formikProps.touched.dailyBaseMonthPanen[index]?.bunchBasisTwo && errors.dailyBaseMonthPanen[index]?.bunchBasisTwo)}
                                          required
                                        />
                                      </Grid>
                                      <Grid item xs={12} md={6}>
                                        <NumberFormat
                                          allowNegative={false}
                                          customInput={TextField}
                                          id={`dailyBaseMonthPanen.${index}.kgBasisTwo`}
                                          name={`dailyBaseMonthPanen.${index}.kgBasisTwo`}
                                          value={values.dailyBaseMonthPanen && values.dailyBaseMonthPanen[index] && values.dailyBaseMonthPanen[index].kgBasisTwo}
                                          decimalSeparator=","
                                          thousandSeparator="."
                                          prefix={"Rp. "}
                                          label={'Rp/Kg'}
                                          InputLabelProps={{ shrink: true }}
                                          decimalScale={2}
                                          isNumericString={true}
                                          autoComplete="off"
                                          placeholder={"Contoh : 3"}
                                          onBlur={formikProps.handleBlur}
                                          onValueChange={val => {
                                            formikProps?.setFieldValue(`dailyBaseMonthPanen.${index}.kgBasisTwo`, val?.floatValue || 0)
                                          }}
                                          // @ts-ignore
                                          error={(formikProps.touched.dailyBaseMonthPanen && errors.dailyBaseMonthPanen) && (formikProps.touched.dailyBaseMonthPanen[index]?.kgBasisTwo && Boolean(errors.dailyBaseMonthPanen[index]?.kgBasisTwo))}
                                          // @ts-ignore
                                          helperText={(formikProps.touched.dailyBaseMonthPanen && errors.dailyBaseMonthPanen) && (formikProps.touched.dailyBaseMonthPanen[index]?.kgBasisTwo && errors.dailyBaseMonthPanen[index]?.kgBasisTwo)}
                                          required
                                        />
                                      </Grid>
                                      <Grid item xs={12} md={6}>
                                        <NumberFormat
                                          allowNegative={false}
                                          customInput={TextField}
                                          id={`dailyBaseMonthPanen.${index}.eggBasisTwo`}
                                          name={`dailyBaseMonthPanen.${index}.eggBasisTwo`}
                                          value={values.dailyBaseMonthPanen && values.dailyBaseMonthPanen[index] && values.dailyBaseMonthPanen[index].eggBasisTwo}
                                          decimalSeparator=","
                                          thousandSeparator="."
                                          prefix={"Rp. "}
                                          label={'Telur (Rp)'}
                                          InputLabelProps={{ shrink: true }}
                                          decimalScale={2}
                                          isNumericString={true}
                                          autoComplete="off"
                                          placeholder={"Contoh : 3"}
                                          onBlur={formikProps.handleBlur}
                                          onValueChange={val => {
                                            formikProps?.setFieldValue(`dailyBaseMonthPanen.${index}.eggBasisTwo`, val?.floatValue || 0)
                                          }}
                                          // @ts-ignore
                                          error={(formikProps.touched.dailyBaseMonthPanen && errors.dailyBaseMonthPanen) && (formikProps.touched.dailyBaseMonthPanen[index]?.eggBasisTwo && Boolean(errors.dailyBaseMonthPanen[index]?.eggBasisTwo))}
                                          // @ts-ignore
                                          helperText={(formikProps.touched.dailyBaseMonthPanen && errors.dailyBaseMonthPanen) && (formikProps.touched.dailyBaseMonthPanen[index]?.eggBasisTwo && errors.dailyBaseMonthPanen[index]?.eggBasisTwo)}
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
                                          id={`dailyBaseMonthPanen.${index}.wages`}
                                          name={`dailyBaseMonthPanen.${index}.wages`}
                                          value={values.dailyBaseMonthPanen && values.dailyBaseMonthPanen[index] && values.dailyBaseMonthPanen[index].wages}
                                          decimalSeparator=","
                                          thousandSeparator="."
                                          prefix={"Rp. "}
                                          label={'Upah (Rp)'}
                                          InputLabelProps={{ shrink: true }}
                                          decimalScale={2}
                                          isNumericString={true}
                                          autoComplete="off"
                                          placeholder={"Contoh : 3"}
                                          onBlur={formikProps.handleBlur}
                                          onValueChange={val => {
                                            formikProps?.setFieldValue(`dailyBaseMonthPanen.${index}.wages`, val?.floatValue || 0)
                                          }}
                                          // @ts-ignore
                                          error={(formikProps.touched.dailyBaseMonthPanen && errors.dailyBaseMonthPanen) && (formikProps.touched.dailyBaseMonthPanen[index]?.wages && Boolean(errors.dailyBaseMonthPanen[index]?.wages))}
                                          // @ts-ignore
                                          helperText={(formikProps.touched.dailyBaseMonthPanen && errors.dailyBaseMonthPanen) && (formikProps.touched.dailyBaseMonthPanen[index]?.wages && errors.dailyBaseMonthPanen[index]?.wages)}
                                          required
                                        />
                                      </Grid>
                                      <Grid item xs={12} md={6}>
                                        <NumberFormat
                                          allowNegative={false}
                                          customInput={TextField}
                                          id={`dailyBaseMonthPanen.${index}.incentive`}
                                          name={`dailyBaseMonthPanen.${index}.incentive`}
                                          value={values.dailyBaseMonthPanen && values.dailyBaseMonthPanen[index] && values.dailyBaseMonthPanen[index].incentive}
                                          decimalSeparator=","
                                          thousandSeparator="."
                                          label={'Insentif (Rp)'}
                                          prefix={"Rp. "}
                                          InputLabelProps={{ shrink: true }}
                                          decimalScale={2}
                                          isNumericString={true}
                                          autoComplete="off"
                                          placeholder={"Contoh : 3"}
                                          onBlur={formikProps.handleBlur}
                                          onValueChange={val => {
                                            formikProps?.setFieldValue(`dailyBaseMonthPanen.${index}.incentive`, val?.floatValue || 0)
                                          }}
                                          // @ts-ignore
                                          error={(formikProps.touched.dailyBaseMonthPanen && errors.dailyBaseMonthPanen) && (formikProps.touched.dailyBaseMonthPanen[index]?.incentive && Boolean(errors.dailyBaseMonthPanen[index]?.incentive))}
                                          // @ts-ignore
                                          helperText={(formikProps.touched.dailyBaseMonthPanen && errors.dailyBaseMonthPanen) && (formikProps.touched.dailyBaseMonthPanen[index]?.incentive && errors.dailyBaseMonthPanen[index]?.incentive)}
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

export default CreateOrEditBasisPerBulanPanen