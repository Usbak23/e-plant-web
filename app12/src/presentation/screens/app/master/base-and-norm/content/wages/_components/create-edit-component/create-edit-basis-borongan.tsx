import React, { Fragment, useState } from 'react'
import * as Yup from 'yup'
import { BaseEmployeeWagesFormCreateThirdVersionType, BaseEmployeeWagesThirdVersionDetailType, BoronganBasePanenDetailType, } from "@app/model/BaseAndNorm";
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
import { useBJRStaticType } from '@domain/redux/e-plantation/base-and-norm/hook';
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

export interface CreateOrEditBasisBoronganPanenProps extends ComponentProps {
  isPanen?: boolean
  rowIndex?: number
  isEdit?: boolean
  isDetail?: boolean
  initEditValue?: BoronganBasePanenDetailType
  openCloseState: MainDialogProps['openCloseState']
  listOfUpahBasisPanenBorongan?: BoronganBasePanenDetailType[]
  setListOfUpahBasisPanenBorongan: (params: BoronganBasePanenDetailType[]) => void
  callback: () => void
}

// Type for createData Initialize
export interface InitializeDataType {
  organizationId?: string
  year?: string
  divisionId?: string
  month?: number | string
  boronganBasePanen?: BoronganBasePanenDetailType[]
}

const CreateOrEditBasisBoronganPanen: React.FC<CreateOrEditBasisBoronganPanenProps> = ({ initEditValue, openCloseState, isEdit, ...props }) => {
  const c = useStyles()
  const q = props?.router?.query as { organizationId: string, year: string }
  const buttonRef = useRef<HTMLButtonElement>(null)
  const contextv3 = useContext<WagesTableContextThirdVersionType>(WagesTableContextThirdVersion)
  const [open, setOpenDialog] = openCloseState
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState(false)
  // const [stateData, useStateData] = React.useState<BoronganBasePanenDetailType[] | any>(contextv3?.state?.params?.panen?.boronganBasePanen || [])
  const [containsErrors, setContainsError] = useState<boolean>(false)

  const DailyBaseBoronganPanen = initEditValue && [{
    id: initEditValue?.id,
    plantingYear: toString(initEditValue?.plantingYear),
    plantingYearEnd: toString(initEditValue?.plantingYearEnd),
    rpKg: initEditValue?.rpKg,
    typeBjr: initEditValue?.typeBjr,
    minHk: initEditValue?.minHk,
    incentiveHk: initEditValue?.incentiveHk,
    naturaKg: initEditValue?.naturaKg,
    bjr: initEditValue?.bjr
  }]

  const initialValue: InitializeDataType = {
    organizationId: q?.organizationId,
    year: q?.year,
    // @ts-ignore
    boronganBasePanen: DailyBaseBoronganPanen || [],
  }

  const validationSchema = Yup.object({
    organizationId: Yup.string().required('Nama Organisasi tidak boleh kosong'),
    year: Yup.string().required('Tahun tidak boleh kosong'),
    boronganBasePanen: Yup.array().min(1, "Setidaknya ada satu data yang perlu diisi").of(
      Yup.object().shape({
        plantingYear: Yup.mixed().required('Tahun mulai tidak boleh kosong'),
        plantingYearEnd: Yup.mixed().required('Tahun selesai tidak boleh kosong')
          .when("plantingYear", (plantingYear: any, schema: any) => {
            return schema.test({
              test: (plantingYearEnd: any) => {
                if (!plantingYearEnd) return true;
                return plantingYearEnd > plantingYear;
              },
              message: "Tahun selesai harus lebih besar",
            });
          }),
        rpKg: Yup.number().required('Rp/Kg tidak boleh kosong').min(0, 'Rp/Kg tidak boleh negatif'),
        typeBjr: Yup.number().required('Jenis BJR tidak boleh kosong'),
        bjr: Yup.number().nullable().when("typeBjr", (typeBjr, schema) => {
          if (typeBjr != 3) {
            return schema.required("BJR wajib diisi")
          }
          return schema.nullable()
        }),
        minHk: Yup.number().required('Min HK tidak boleh kosong').min(0, 'Min HK tidak boleh negatif'),
        naturaKg: Yup.number().required('Natura (Beras) Kg tidak boleh kosong').min(0, 'Natura Kg tidak boleh negatif'),
        incentiveHk: Yup.number().required('Insentif tidak boleh kosong').min(0, 'Insentif tidak boleh negatif'),
      })
    ).required('Tahun Tanam tidak boleh kosong')
  })

  const isYearInBetweenOfTwoYear = (a: number, between: number, c: number) => {
    if (between >= a && between <= c) {
      return true
    }
    return false
  }

  const checkYearIsInBetweenOtherYears = (yearFrom: string | number, yearEnd: string | number, idEdit?: string) => {
    const dataList = contextv3?.state?.params?.panen?.boronganBasePanen || []
    let isInBetween = false
    const tahunMulai = parseInt(yearFrom.toString())
    const tahunSelesai = parseInt(yearEnd.toString())
    for (let i = 0; i < dataList.length; i++) {
      const anchorTahunMulai = parseInt(dataList[i].plantingYear)
      const anchorTahunSelesai = parseInt(dataList[i].plantingYearEnd)
      if (isYearInBetweenOfTwoYear(anchorTahunMulai, tahunMulai, anchorTahunSelesai) || isYearInBetweenOfTwoYear(anchorTahunMulai, tahunSelesai, anchorTahunSelesai)) {
        if (idEdit) {
          isInBetween = Boolean(dataList[i].id != idEdit)
          if (isInBetween) {
            break
          }
        } else {
          isInBetween = true
          break
        }
      }
    }
    return isInBetween
  }

  const handleEdit = async (values: InitializeDataType, actions: FormikHelpers<InitializeDataType>) => {
    try {
      let isContainingAlreadyInBetweenYear = false
      for (let i = 0; i < (values?.boronganBasePanen || []).length; i++) {
        //@ts-ignore
        const yearStart = new Date(values?.boronganBasePanen ? values?.boronganBasePanen[i]?.plantingYear : '').getFullYear()
        const yearEnd = new Date(values?.boronganBasePanen ? values?.boronganBasePanen[i]?.plantingYearEnd : '').getFullYear()
        if (values.boronganBasePanen && checkYearIsInBetweenOtherYears(yearStart, yearEnd, initEditValue?.id)) {
          isContainingAlreadyInBetweenYear = true
          setContainsError(true)
          break
        }
      }

      if (isContainingAlreadyInBetweenYear) {
        return
      }

      const tempEditPayload: any = {}
      values.boronganBasePanen?.map((e) => {
        tempEditPayload.id = initEditValue?.id
        tempEditPayload.idLocal = initEditValue?.idLocal
        tempEditPayload.deletedAt = initEditValue?.deletedAt
        // @ts-ignore
        tempEditPayload.plantingYear = toNumber(new Date(e?.plantingYear)?.getFullYear())
        // @ts-ignore
        tempEditPayload.plantingYearEnd = toNumber(new Date(e?.plantingYearEnd)?.getFullYear())
        tempEditPayload.rpKg = e?.rpKg
        tempEditPayload.typeBjr = e?.typeBjr
        tempEditPayload.minHk = e?.minHk
        tempEditPayload.incentiveHk = e?.incentiveHk
        tempEditPayload.naturaKg = e?.naturaKg
        tempEditPayload.bjr = e?.bjr
        return tempEditPayload
      })

      const dataList = (props.listOfUpahBasisPanenBorongan || [])?.find((e) => e?.id == tempEditPayload?.id)

      // @ts-ignore
      const newData = Object.assign({ ...dataList }, tempEditPayload)
      const filtered = (props.listOfUpahBasisPanenBorongan || []).map(m => {
        if (m.id == tempEditPayload?.id) {
          return { ...newData }
        }
        return { ...m }
      })
      props.setListOfUpahBasisPanenBorongan(filtered)
      setOpenDialog(false)
      setSuccess(true)
      actions.resetForm()
    } catch (err) {
      setError(true)
    }
  }



  const handleCreate = async (values: InitializeDataType, actions: FormikHelpers<InitializeDataType>) => {
    try {

      let isContainingAlreadyInBetweenYear = false
      for (let i = 0; i < (values?.boronganBasePanen || []).length; i++) {
        //@ts-ignore
        const yearStart = new Date(values?.boronganBasePanen ? values?.boronganBasePanen[i]?.plantingYear : '').getFullYear()
        const yearEnd = new Date(values?.boronganBasePanen ? values?.boronganBasePanen[i]?.plantingYearEnd : '').getFullYear()
        if (values.boronganBasePanen && checkYearIsInBetweenOtherYears(yearStart, yearEnd)) {
          isContainingAlreadyInBetweenYear = true
          setContainsError(true)
          break
        }
      }

      if (isContainingAlreadyInBetweenYear) {
        return
      }

      for (let i = 0; i < (values?.boronganBasePanen || []).length; i++) {
        //@ts-ignore
        const yearStart = new Date(values?.boronganBasePanen ? values?.boronganBasePanen[i]?.plantingYear : '').getFullYear()
        const yearEnd = new Date(values?.boronganBasePanen ? values?.boronganBasePanen[i]?.plantingYearEnd : '').getFullYear()

        for (let j = 0; j < (values.boronganBasePanen || []).length; j++) {
          if (j == i) {
            continue
          } else {
            const tahunMulaiPembanding = new Date(values?.boronganBasePanen ? values?.boronganBasePanen[j]?.plantingYear : '').getFullYear()
            const tahunSelesaiPembanding = new Date(values?.boronganBasePanen ? values?.boronganBasePanen[j]?.plantingYearEnd : '').getFullYear()
            if (
              isYearInBetweenOfTwoYear(tahunMulaiPembanding, yearStart, tahunSelesaiPembanding) ||
              isYearInBetweenOfTwoYear(tahunMulaiPembanding, yearEnd, tahunSelesaiPembanding)) {
              setContainsError(true)
              return
            }

          }
        }
      }



      const arrDailyBoronganPanen = values?.boronganBasePanen?.map((e) => {
        const generatedId = uuidv4()
        const DailyBaseBorongan: BoronganBasePanenDetailType = {}
        DailyBaseBorongan.id = generatedId
        DailyBaseBorongan.idLocal = generatedId
        DailyBaseBorongan.incentiveHk = e?.incentiveHk
        // @ts-ignore
        DailyBaseBorongan.plantingYear = toNumber(new Date(e?.plantingYear)?.getFullYear())
        // @ts-ignore
        DailyBaseBorongan.plantingYearEnd = toNumber(new Date(e?.plantingYearEnd)?.getFullYear())
        DailyBaseBorongan.rpKg = e?.rpKg
        DailyBaseBorongan.typeBjr = e?.typeBjr
        DailyBaseBorongan.minHk = e?.minHk
        DailyBaseBorongan.incentiveHk = e?.incentiveHk
        DailyBaseBorongan.naturaKg = e?.naturaKg
        DailyBaseBorongan.bjr = e?.bjr
        return DailyBaseBorongan
      }) || []
      props.setListOfUpahBasisPanenBorongan([...props?.listOfUpahBasisPanenBorongan || [], ...arrDailyBoronganPanen])

      // eslint-disable-next-line react-hooks/rules-of-hooks
      // useStateData(arrDailyBoronganPanen)
      // contextv3?.updateContext({
      //   ...contextv3.state,
      //   params: {
      //     ...contextv3.state?.params,
      //     // @ts-ignore
      //     panen: {
      //       ...contextv3?.state.params?.panen,
      //       boronganBasePanen: [...stateData, ...arrDailyBoronganPanen]
      //     },
      //   }
      // })
      setOpenDialog(false)
      setSuccess(true)
      actions.resetForm()
    } catch (err) {
      setError(true)
    }
  }

  const organizationOptions = useOrganizationOptions({})
  const brjTypeOptions = useBJRStaticType()
  const divisionOptions = useDivisionOptions({ organization: q?.organizationId })
  const handleSubmit = isEdit ? handleEdit : handleCreate
  const title = isEdit ? 'Ubah Basis Borongan' : 'Tambah Basis Borongan'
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
                  <Grid item xs={12}>
                    <FieldArray name="boronganBasePanen">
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
                                !initEditValue &&
                                <Button
                                  variant="contained"
                                  color="primary"
                                  onClick={() => push({
                                    plantingYear: '',
                                    plantingYearEnd: '',
                                    rpKg: '',
                                    typeBjr: '',
                                    minHk: '',
                                    naturaKg: '',
                                    incentiveHk: '',
                                    bjr: ''
                                  })}
                                >
                                  {"Tambah Tahun Tanam"}
                                </Button>
                              }
                            </div>
                          </div>
                          {
                            typeof errors.boronganBasePanen === 'string' &&
                            (
                              <div className={c.Header}>
                                <div className={c.itemCenters}>
                                  <div className={c.flexRow} style={{ marginTop: '10px' }}>
                                    <small style={{ color: "#E95675" }}>{typeof errors?.boronganBasePanen === "string" ? `${errors?.boronganBasePanen}` : "" || ''}</small>
                                  </div>
                                </div>
                              </div>
                            )
                          }
                          {
                            values.boronganBasePanen?.map((ele, index) => {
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
                                            label="Dari Tahun"
                                            inputFormat="yyyy"
                                            views={['year']}
                                            value={values.boronganBasePanen && values.boronganBasePanen[index].plantingYear}
                                            onChange={(newValue) => {
                                              formikProps.setFieldValue(`boronganBasePanen.${index}.plantingYear`, newValue || null)
                                            }}
                                            renderInput={(params) => <TextField
                                              {...params}
                                              placeholder={'Pilih Tahun'}
                                              // @ts-ignore
                                              error={(errors.boronganBasePanen && formikProps.touched.boronganBasePanen) && (formikProps.touched.boronganBasePanen[index]?.plantingYear && Boolean((errors.boronganBasePanen[index])?.plantingYear))}
                                              // @ts-ignore
                                              helperText={(errors.boronganBasePanen && formikProps.touched.boronganBasePanen) && (formikProps.touched.boronganBasePanen[index])?.plantingYear && (errors.boronganBasePanen[index])?.plantingYear}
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
                                        <LocalizationProvider dateAdapter={AdapterDateFns}>
                                          <MobileDatePicker
                                            label="Sampai Tahun"
                                            inputFormat="yyyy"
                                            views={['year']}
                                            value={values.boronganBasePanen && values.boronganBasePanen[index].plantingYearEnd}
                                            onChange={(newValue) => {
                                              formikProps.setFieldValue(`boronganBasePanen.${index}.plantingYearEnd`, newValue || null)
                                            }}
                                            renderInput={(params) => <TextField
                                              {...params}
                                              placeholder={'Pilih Tahun'}
                                              // @ts-ignore
                                              error={(errors.boronganBasePanen && formikProps.touched.boronganBasePanen) && (formikProps.touched.boronganBasePanen[index]?.plantingYearEnd && Boolean((errors.boronganBasePanen[index])?.plantingYearEnd))}
                                              // @ts-ignore
                                              helperText={(errors.boronganBasePanen && formikProps.touched.boronganBasePanen) && (formikProps.touched.boronganBasePanen[index])?.plantingYearEnd && (errors.boronganBasePanen[index])?.plantingYearEnd}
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
                                          customInput={TextField}
                                          id={`boronganBasePanen.${index}.rpKg`}
                                          name={`boronganBasePanen.${index}.rpKg`}
                                          value={values.boronganBasePanen && values.boronganBasePanen[index] && values.boronganBasePanen[index].rpKg}
                                          decimalSeparator=","
                                          thousandSeparator="."
                                          label={'Rp/Kg'}
                                          prefix={"Rp. "}
                                          InputLabelProps={{ shrink: true }}
                                          decimalScale={2}
                                          isNumericString={true}
                                          autoComplete="off"
                                          placeholder={"Contoh : 3"}
                                          onBlur={formikProps.handleBlur}
                                          onValueChange={val => {
                                            formikProps?.setFieldValue(`boronganBasePanen.${index}.rpKg`, val?.floatValue || 0)
                                          }}
                                          // @ts-ignore
                                          error={(formikProps.touched.boronganBasePanen && errors.boronganBasePanen) && (formikProps.touched.boronganBasePanen[index]?.rpKg && Boolean(errors.boronganBasePanen[index]?.rpKg))}
                                          // @ts-ignore
                                          helperText={(formikProps.touched.boronganBasePanen && errors.boronganBasePanen) && (formikProps.touched.boronganBasePanen[index]?.rpKg && errors.boronganBasePanen[index]?.rpKg)}
                                          required
                                        />
                                      </Grid>
                                      <Grid item xs={12} md={6}>
                                        <NumberFormat
                                          customInput={TextField}
                                          id={`boronganBasePanen.${index}.minHk`}
                                          name={`boronganBasePanen.${index}.minHk`}
                                          value={values.boronganBasePanen && values.boronganBasePanen[index] && values.boronganBasePanen[index].minHk}
                                          decimalSeparator=","
                                          thousandSeparator="."
                                          label={'Min HK'}
                                          InputLabelProps={{ shrink: true }}
                                          decimalScale={2}
                                          isNumericString={true}
                                          autoComplete="off"
                                          placeholder={"Contoh : 3"}
                                          onBlur={formikProps.handleBlur}
                                          onValueChange={val => {
                                            formikProps?.setFieldValue(`boronganBasePanen.${index}.minHk`, val?.floatValue || 0)
                                          }}
                                          // @ts-ignore
                                          error={(formikProps.touched.boronganBasePanen && errors.boronganBasePanen) && (formikProps.touched.boronganBasePanen[index]?.minHk && Boolean(errors.boronganBasePanen[index]?.minHk))}
                                          // @ts-ignore
                                          helperText={(formikProps.touched.boronganBasePanen && errors.boronganBasePanen) && (formikProps.touched.boronganBasePanen[index]?.minHk && errors.boronganBasePanen[index]?.minHk)}
                                          required
                                        />

                                      </Grid>
                                      <Grid item xs={12} md={6}>
                                        <SelectBox
                                          id={`boronganBasePanen.${index}.typeBjr`}
                                          name={'month'}
                                          onChange={(e) => {
                                            const val = e?.target?.value as string
                                            if (val) {
                                              formikProps.setFieldValue(`boronganBasePanen.${index}.typeBjr`, val)
                                              if (val == '3') {
                                                //tonase per rit will ignore the bjr field and set them to null
                                                formikProps.setFieldValue(`boronganBasePanen.${index}.bjr`, null)
                                              }
                                            } else {
                                              formikProps.setFieldValue(`boronganBasePanen.${index}.typeBjr`, '')
                                              formikProps.setFieldValue(`boronganBasePanen.${index}.bjr`, null)
                                            }
                                          }}
                                          value={values?.boronganBasePanen && values?.boronganBasePanen[index] && values?.boronganBasePanen[index].typeBjr}
                                          label={'Pilih Jenis BJR'}
                                          options={brjTypeOptions}
                                          placeholder={'Pilih Jenis BJR'}
                                          // @ts-ignore
                                          error={(formikProps.touched.boronganBasePanen && errors.boronganBasePanen) && (formikProps.touched.boronganBasePanen[index]?.typeBjr && Boolean(errors.boronganBasePanen[index]?.typeBjr))}
                                          // @ts-ignore
                                          helperText={(formikProps.touched.boronganBasePanen && errors.boronganBasePanen) && (formikProps.touched.boronganBasePanen[index]?.typeBjr && errors.boronganBasePanen[index]?.typeBjr)}
                                          required
                                        />
                                      </Grid>
                                      {
                                        values?.boronganBasePanen && values?.boronganBasePanen[index] && values?.boronganBasePanen[index].typeBjr != 3 &&
                                        <Grid item xs={12} md={6}>
                                          <NumberFormat
                                            allowNegative={false}
                                            customInput={TextField}
                                            id={`boronganBasePanen.${index}.bjr`}
                                            name={`boronganBasePanen.${index}.bjr`}
                                            value={values.boronganBasePanen && values.boronganBasePanen[index] && values.boronganBasePanen[index].bjr}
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
                                              formikProps?.setFieldValue(`boronganBasePanen.${index}.bjr`, val?.floatValue || 0)
                                            }}
                                            // @ts-ignore
                                            error={(formikProps.touched.boronganBasePanen && errors.boronganBasePanen) && (formikProps.touched.boronganBasePanen[index]?.bjr && Boolean(errors.boronganBasePanen[index]?.bjr))}
                                            // @ts-ignore
                                            helperText={(formikProps.touched.boronganBasePanen && errors.boronganBasePanen) && (formikProps.touched.boronganBasePanen[index]?.bjr && errors.boronganBasePanen[index]?.bjr)}
                                            required
                                          />
                                        </Grid>
                                      }


                                      <Grid item xs={12} md={6}>
                                        <NumberFormat
                                          customInput={TextField}
                                          id={`boronganBasePanen.${index}.naturaKg`}
                                          name={`boronganBasePanen.${index}.naturaKg`}
                                          value={values.boronganBasePanen && values.boronganBasePanen[index] && values.boronganBasePanen[index].naturaKg}
                                          decimalSeparator=","
                                          thousandSeparator="."
                                          label={'Natura (Beras) Kg'}
                                          InputLabelProps={{ shrink: true }}
                                          decimalScale={2}
                                          isNumericString={true}
                                          autoComplete="off"
                                          placeholder={"Contoh : 3"}
                                          onBlur={formikProps.handleBlur}
                                          onValueChange={val => {
                                            formikProps?.setFieldValue(`boronganBasePanen.${index}.naturaKg`, val?.floatValue || 0)
                                          }}
                                          // @ts-ignore
                                          error={(formikProps.touched.boronganBasePanen && errors.boronganBasePanen) && (formikProps.touched.boronganBasePanen[index]?.naturaKg && Boolean(errors.boronganBasePanen[index]?.naturaKg))}
                                          // @ts-ignore
                                          helperText={(formikProps.touched.boronganBasePanen && errors.boronganBasePanen) && (formikProps.touched.boronganBasePanen[index]?.naturaKg && errors.boronganBasePanen[index]?.naturaKg)}
                                          required
                                        />
                                      </Grid>
                                      <Grid item xs={12} md={6}>
                                        <NumberFormat
                                          customInput={TextField}
                                          id={`boronganBasePanen.${index}.incentiveHk`}
                                          name={`boronganBasePanen.${index}.incentiveHk`}
                                          value={values.boronganBasePanen && values.boronganBasePanen[index] && values.boronganBasePanen[index].incentiveHk}
                                          decimalSeparator=","
                                          thousandSeparator="."
                                          label={'Insentif (HK)'}
                                          InputLabelProps={{ shrink: true }}
                                          decimalScale={2}
                                          isNumericString={true}
                                          autoComplete="off"
                                          placeholder={"Contoh : 3"}
                                          onBlur={formikProps.handleBlur}
                                          onValueChange={val => {
                                            formikProps?.setFieldValue(`boronganBasePanen.${index}.incentiveHk`, val?.floatValue || 0)
                                          }}
                                          // @ts-ignore
                                          error={(formikProps.touched.boronganBasePanen && errors.boronganBasePanen) && (formikProps.touched.boronganBasePanen[index]?.incentiveHk && Boolean(errors.boronganBasePanen[index]?.incentiveHk))}
                                          // @ts-ignore
                                          helperText={(formikProps.touched.boronganBasePanen && errors.boronganBasePanen) && (formikProps.touched.boronganBasePanen[index]?.incentiveHk && errors.boronganBasePanen[index]?.incentiveHk)}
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
        title={'Tahun mulai atau Tahun selesai salah'}
        message={'Tahun mulai atau tahun selesai berada di dalam range data yang lain. Mohon periksa kembali data yang hendak anda masukkan'}
        onClickOuterDialog={() => {
          setContainsError(false)
        }}
        primaryButtonProps={{
          label: 'Mengerti',
          onClick: () => {
            setContainsError(false)

          }
        }}
      />
    </Fragment >
  )
}

export default CreateOrEditBasisBoronganPanen