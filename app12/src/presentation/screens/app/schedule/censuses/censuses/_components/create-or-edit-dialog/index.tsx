/**
 * this chaining method should be refactor due to not
 * effective see too many conditional
 *  */ 
import { ComponentProps } from "@app/model/ComponentProps";
import { CensusFormData, CensusMonth, CensusType } from "@app/model/Census";
import MainDialog, { MainDialogProps } from "@components/main-dialog";
import SelectBox from "@components/select-box";
import TextField from "@mui/material/TextField";
import Grid from "@mui/material/Grid";
import Chip from "@mui/material/Chip";
import InputLabel from "@mui/material/InputLabel";
import { Form, Formik, FormikHelpers } from 'formik'
import React, { useRef } from 'react'
import * as Yup from 'yup'
import { Theme } from '@mui/material/styles'
import { makeStyles } from '@mui/styles'
import ConfirmationDialog from '@components/confirmation-dialog'
import { ErrorType } from '@app/model/ResponseType'
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import { divisionListToOptionProps } from "@domain/redux/e-plantation/division/hook";
import { blockListToOptionProps } from "@domain/redux/e-plantation/block/hook";
import { BlockType } from "@app/model/Block";
import parseInt from "lodash/parseInt";
import * as regex from '@app/presentation/utils/regex'
import CircularProgress from '@mui/material/CircularProgress'
import { fixedTwoNum } from "@app/presentation/utils/data";
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'
import { toNumber } from "lodash";


const useStyles = makeStyles((theme: Theme) => ({
  customDisable: {
    "& .MuiInputBase-input.Mui-disabled": {
      "-webkit-text-fill-color": "rgba(0, 0, 0, 0.38)",
      color: "rgba(0, 0, 0, 0.75)",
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
  }
}));

const monthList = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']

const listQuartal = [
  {
    id: 1,
    displayValue: "1",
    value: 1
  },
  {
    id: 2,
    displayValue: "2",
    value: 2
  },
  {
    id: 3,
    displayValue: "3",
    value: 3
  },
]

const listMonthQuartal = [
  {
    key: 1,
    quartal: 1,
    listMonths: [
      {
        month: 1,
      },
      {
        month: 2,
      },
      {
        month: 3,
      },
      {
        month: 4,
      },
    ]
  },
  {
    key: 1,
    quartal: 2,
    listMonths: [
      {
        month: 5,
      },
      {
        month: 6,
      },
      {
        month: 7,
      },
      {
        month: 8,
      },
    ]
  },
  {
    key: 1,
    quartal: 3,
    listMonths: [
      {
        month: 9,
      },
      {
        month: 10,
      },
      {
        month: 11,
      },
      {
        month: 12,
      },
    ]
  },
]

export interface CreateOrEditCensusDialogProps extends ComponentProps {
  isEdit?: boolean
  isDetail?: boolean
  initEditValue?: CensusType
  openCloseState: MainDialogProps['openCloseState']
  callback?: () => void
}

const CreateOrEditCensusDialog: React.FC<CreateOrEditCensusDialogProps> = ({ db, dispatch, isDetail, isEdit, initEditValue, ...props }) => {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const divisionDetail = db?.ePlantation?.division?.divisionDetail?.data
  const c = useStyles()
  const statusNetwork = networkStatus()
  const q = props?.router?.query as { year: string }
  const [block, setBlock] = React.useState<BlockType>()
  const initialValue: CensusFormData = {
    blockId: initEditValue?.block?.id || '',
    yearOfCensus: initEditValue?.yearOfCensus || q?.year || '',
    quarter: initEditValue?.quarter || 0,
    totalTree: initEditValue?.totalTree,
    totalTreeChecked: initEditValue?.totalTreeChecked || '',
    totalFruit: initEditValue?.totalFruit || '',
    averageFruit: initEditValue?.averageFruit,
    totalFruitOfBlock: initEditValue?.totalFruitOfBlock,
    bjr: initEditValue?.bjr || '',
    blockArea: initEditValue?.block?.blockArea || 0,
    totalTonnage: initEditValue?.totalTonnage,
    tonnagePerHectare: initEditValue?.tonnagePerHectare || undefined,
    censusMonth: initEditValue?.censusMonths || [
      {
        month: '',
        percentage: "",
        bjr: "",
        scatter: "",
        janjangPerMonth: "",
        yield: 0,
      },
      {
        month: '',
        percentage: "",
        bjr: "",
        scatter: "",
        janjangPerMonth: "",
        yield: 0
      },
      {
        month: '',
        percentage: "",
        bjr: "",
        scatter: "",
        janjangPerMonth: "",
        yield: 0
      },
      {
        month: '',
        percentage: "",
        bjr: "",
        scatter: "",
        janjangPerMonth: "",
        yield: 0
      },
    ],
    organizationId: initEditValue?.block?.division?.organization?.id || divisionDetail?.organization?.id || '',
    divisionId: initEditValue?.block?.division?.id || divisionDetail?.id || ''
  }
  const validationSchema = Yup.object({
    blockId: Yup.string().required("Blok tidak boleh kosong"),
    yearOfCensus: Yup.string().required("Tahun tidak boleh kosong").matches(regex.yearRegex, 'Tahun antara 1900 - 2099'),
    quarter: Yup.number().typeError("Caturwulan tidak boleh kosong").required("Caturwulan tidak boleh kosong").moreThan(0, "Kuartal tidak boleh kosong"),
    totalTree: Yup.number().typeError("Jumlah Pokok tidak boleh kosong").required("Jumlah Pokok tidak boleh kosong").moreThan(0, "Jumlah Pokok tidak boleh kosong"),
    totalTreeChecked: Yup.number().typeError("Pokok di Periksa tidak boleh kosong").required("Pokok di Periksa tidak boleh kosong").moreThan(0, "Pokok di Periksa tidak boleh kosong")
      .test('max', 'Harus kurang dari atau sama dengan jumlah pokok', (value, ctx) => value! <= ctx.parent.totalTree),
    totalFruit: Yup.number().typeError("Jumlah Janjang tidak boleh kosong").required("Jumlah Janjang tidak boleh kosong").moreThan(0, "Jumlah Janjang tidak boleh kosong"),
    averageFruit: Yup.number().typeError("Rata-rata Janjang tidak boleh kosong").required("Rata-rata Janjang tidak boleh kosong").moreThan(0, "Rata-rata Janjang tidak boleh kosong"),
    totalFruitOfBlock: Yup.number().typeError("Janjang per Blok tidak boleh kosong").required("Janjang per Blok tidak boleh kosong").moreThan(0, "Janjang per Blok tidak boleh kosong"),
    bjr: Yup.number().typeError("BJR per Blok tidak boleh kosong").required("BJR per Blok tidak boleh kosong").moreThan(0, "BJR per Blok tidak boleh kosong"),
    totalTonnage: Yup.number().typeError("Tonase per Blok tidak boleh kosong").required("Tonase per Blok tidak boleh kosong").moreThan(0, "Tonase per Blok tidak boleh kosong"),
    tonnagePerHectare: Yup.number().typeError("Ton/Ha tidak boleh kosong").required("Ton/Ha tidak boleh kosong").moreThan(0, "Ton/Ha tidak boleh kosong"),
    censusMonth: Yup.array()
      .of(Yup.object().shape({
        month: Yup.number().required("Bulan tidak boleh kosong").moreThan(0, "Bulan tidak boleh kosong"),
        percentage: Yup.number().required("Persentase tidak boleh kosong").moreThan(0, "Persentase tidak boleh kosong"),
        bjr: Yup.number().required("BJR tidak boleh kosong").moreThan(0, "BJR tidak boleh kosong"),
        scatter: Yup.number().required("Total Tonase tidak boleh kosong").moreThan(0, "Total Tonase tidak boleh kosong"),
        yield: Yup.number().required("Ton/Ha tidak boleh kosong").moreThan(0, "Ton/Ha tidak boleh kosong")
      }))
      .required("Bulan Sensus tidak boleh kosong"),
    organizationId: Yup.string().required("Organisasi tidak boleh kosong"),
    divisionId: Yup.string().required("Divisi tidak boleh kosong"),
    blockArea: Yup.number().required('Luas Blok tidak boleh kosong').typeError('Luas Blok tidak boleh kosong')
  })
  const openCloseState = props.openCloseState
  const [selectedMonthDefault, selectMonthDefault] = React.useState<CensusMonth[] | undefined>([
    {
      month: '',
      percentage: '',
      scatter: 0,
      yield: 0,
      janjangPerMonth: 0
    },
    {
      month: '',
      percentage: '',
      scatter: 0,
      yield: 0,
      janjangPerMonth: 0
    },
    {
      month: '',
      percentage: '',
      scatter: 0,
      yield: 0,
      janjangPerMonth: 0
    },
    {
      month: '',
      percentage: '',
      scatter: 0,
      yield: 0,
      janjangPerMonth: 0
    },
  ])
  const [selectedMonth, selectMonth] = React.useState<CensusMonth[] | undefined>([
    {
      month: '',
      percentage: '',
      bjr: '',
      scatter: 0,
      janjangPerMonth: 0,
      yield: 0,
    },
    {
      month: '',
      bjr: '',
      percentage: '',
      scatter: 0,
      janjangPerMonth: 0,
      yield: 0,
    },
    {
      month: '',
      bjr: '',
      percentage: '',
      scatter: 0,
      janjangPerMonth: 0,
      yield: 0,
    },
    {
      month: '',
      bjr: '',
      percentage: '',
      scatter: 0,
      janjangPerMonth: 0,
      yield: 0,
    },
  ])
  const organizationOptions = useOrganizationOptions({})
  const [open, setOpenDialog] = openCloseState
  const title = isEdit ? 'Ubah Sensus' : 'Tambah Sensus'
  const submitButtonLabel = title
  const [error, setError] = React.useState(false)
  const createError: ErrorType = db.ePlantation.census.createStatus.error
  const editError: ErrorType = db.ePlantation.census.updateStatus.error
  const divisions = db.ePlantation.division?.divisionsList?.data || []
  const divisionOptions2 = divisionListToOptionProps(divisions)
  const blocks = db.ePlantation.block?.blocksList?.data || []
  const blocksOptions2 = blockListToOptionProps(blocks)
  const [success, setSuccess] = React.useState(false)
  const clearState = () => {
    setBlock(undefined)
    if (selectedMonthDefault) {
      selectMonth([...selectedMonthDefault])
    }
  }

  const handleCloseDialog = () => {
    setOpenDialog(false)
    dispatch.ePlantation.census.clearStateCreateCensus()
    dispatch.ePlantation.census.clearStateUpdateCensus()
  }

  const handleCreateCensus = async (values: CensusFormData, actions: FormikHelpers<CensusFormData>) => {
    try {
      await dispatch.ePlantation.census.createCensus(values).unwrap()
      setSuccess(true)
      actions.resetForm()
      clearState()
    } catch (e) {
      setError(true)
    }
  }

  const handleEditCensus = async (values: CensusFormData, actions: FormikHelpers<CensusFormData>) => {
    try {
      await dispatch.ePlantation.census.updateCensus({ ...values, id: initEditValue?.id! }).unwrap()
      setSuccess(true)
      setTimeout(() => {
        if (props.callback) {
          props.callback()
          actions.resetForm()
          handleCloseDialog()
          clearState()
        }
      }, 5000)
    } catch (e) {
      setError(true)
    }
  }

  const handleSubmit = isEdit ? handleEditCensus : handleCreateCensus

  async function getBlockId(setFieldValue: any, blockId: string, values: CensusFormData) {
    const r = await dispatch.ePlantation.block.getBlockDetail({ id: blockId })
    let totalTonaseperBlock; 
    let totalJanjangperBlock;
    let totalBJRperBlock;
    let totalTonnageperHectare;
    const value = r.payload?.data?.response
    setBlock(value)
    setFieldValue("totalTree", value?.totalTree)
    if (values.totalFruit && values.totalTreeChecked) {
      const averageFruit = fixedTwoNum(calculate(Number(values.totalFruit || 0), Number(values.totalTreeChecked || 0), "devide"))
      setFieldValue("averageFruit", averageFruit)
      if (value?.totalTree) {
        const totalFruitOfBlock = fixedTwoNum(calculate(averageFruit, value?.totalTree, "multiple"))
        setFieldValue("totalFruitOfBlock", totalFruitOfBlock)
        if (values.bjr && values.totalFruitOfBlock) {
          // const totalTonnage = fixedTwoNum(calculate(totalFruitOfBlock, Number(values?.bjr || 0), "multiple"))
          // setFieldValue("totalTonnage", totalTonnage)
          if (value?.blockArea) {
            // const tonnagePerHectare = fixedTwoNum(calculate(calculate(totalTonnage, 1000, "devide"), value?.blockArea, "devide"))
            // setFieldValue("tonnagePerHectare", tonnagePerHectare)
            if (selectedMonth) {
              // const totalTonnageTmp = totalTonnage
              const totalFruitOfBlockTmp = totalFruitOfBlock
              const items = [...selectedMonth];
              const item0 = { ...items[0] };
              item0.scatter = item0?.percentage && fixedTwoNum(calculate(calculate(calculate(Number(item0?.percentage), 100, "devide"), totalFruitOfBlockTmp, "multiple"), Number(item0?.bjr || 0), "multiple")) || 0;
              item0.janjangPerMonth = item0?.percentage && fixedTwoNum(calculate(Number(item0?.percentage), 100, "devide") * (totalFruitOfBlockTmp || 0)) || 0;
              item0.yield = item0?.percentage && fixedTwoNum(calculate(calculate(calculate(calculate(Number(item0?.percentage), 100, "devide"), totalFruitOfBlockTmp, "multiple"), Number(item0?.bjr || 0), "multiple"), (block?.blockArea || 1), "devide")) || 0
              items[0] = item0;
              const item1 = { ...items[1] };
              item1.scatter = item1?.percentage && fixedTwoNum(calculate(calculate(calculate(Number(item1?.percentage), 100, "devide"), totalFruitOfBlockTmp, "multiple"), Number(item1?.bjr || 0), "multiple")) || 0;
              item1.janjangPerMonth = item1?.percentage && fixedTwoNum(calculate(Number(item1?.percentage), 100, "devide") * (totalFruitOfBlockTmp || 0)) || 0;
              item1.yield = item1.percentage && fixedTwoNum(calculate(calculate(calculate(calculate(Number(item1?.percentage), 100, "devide"), totalFruitOfBlockTmp, "multiple"), Number(item1?.bjr || 0), "multiple"), (block?.blockArea || 1), "devide")) || 0
              items[1] = item1;
              const item2 = { ...items[2] };
              item1.scatter = item1?.percentage && fixedTwoNum(calculate(calculate(calculate(Number(item1?.percentage), 100, "devide"), totalFruitOfBlockTmp, "multiple"), Number(item2?.bjr || 0), "multiple")) || 0;
              item2.janjangPerMonth = item2?.percentage && fixedTwoNum(calculate(Number(item2?.percentage), 100, "devide") * (totalFruitOfBlockTmp || 0)) || 0;
              item2.yield = item2.percentage && fixedTwoNum(calculate(calculate(calculate(calculate(Number(item2.percentage), 100, "devide"), totalFruitOfBlockTmp, "multiple"), Number(item2?.bjr || 0), "multiple"), (block?.blockArea || 1), "devide")) || 0
              items[2] = item2;
              const item3 = { ...items[3] };
              item3.scatter = item3?.percentage && fixedTwoNum(calculate(calculate(calculate(Number(item2?.percentage), 100, "devide"), totalFruitOfBlockTmp, "multiple"), Number(item3?.bjr || 0), "multiple")) || 0;
              item3.janjangPerMonth = item3?.percentage && fixedTwoNum(calculate(Number(item3?.percentage), 100, "devide") * (totalFruitOfBlockTmp || 0)) || 0;
              item3.yield  = item3?.percentage && fixedTwoNum(calculate(calculate(calculate(calculate(Number(item3.percentage), 100, "devide"), totalFruitOfBlockTmp, "multiple"), Number(item3?.bjr || 0), "multiple"), (block?.blockArea || 1), "devide")) || 0
              items[3] = item3;
              selectMonth(items)
              setFieldValue('censusMonth', items)
               totalTonaseperBlock = fixedTwoNum(Number(item0.scatter || 0) + Number(item1.scatter || 0) + Number(item2.scatter || 0) + Number(item3.scatter || 0)) || 0
               totalJanjangperBlock = fixedTwoNum(Number(item0.janjangPerMonth || 0) + Number(item1.janjangPerMonth || 0) + Number(item2.janjangPerMonth || 0) + Number(item3.janjangPerMonth || 0))  || 1
               totalBJRperBlock = fixedTwoNum(calculate(totalTonaseperBlock, totalJanjangperBlock, "devide"))
               totalTonnageperHectare = fixedTwoNum(calculate(totalTonaseperBlock, (block?.blockArea || 1), "devide")) || 0
              setFieldValue("totalTonnage", totalTonaseperBlock)
              // setFieldValue("bjr", totalBJRperBlock)
              setFieldValue('censusMonth', items)
              // setFieldValue('tonnagePerHectare', totalTonnageperHectare)
            }
          }
        }
      }
    }
  }

  function calculate(num1: number, num2: number, exp: string) {
    let r = 0;
    switch (exp) {
      case "multiple": {
        r = num1 * num2
        break;
      }
      case "devide": {
        r = num1 / num2
        break;
      }
    }
    return parseFloat(r.toFixed(3))
  }

  React.useEffect(() => {
    if (initEditValue?.block?.division?.organization?.id || divisionDetail?.organization?.id) {
      dispatch.ePlantation.division.getDivisionList({ organization: initEditValue?.block?.division?.organization?.id || divisionDetail?.organization?.id })
    }
  }, [initEditValue?.block?.division?.organization?.id || divisionDetail?.organization?.id])
  React.useEffect(() => {
    if (initEditValue?.block?.division?.id || divisionDetail?.id) {
      dispatch.ePlantation.block.getBlockList({ division: initEditValue?.block?.division?.id || divisionDetail?.id })
    }
  }, [initEditValue?.block?.division?.id || divisionDetail?.id])
  React.useEffect(() => {
    if (initEditValue?.block) {
      setBlock(initEditValue?.block)
    }
  }, [initEditValue?.block])
  React.useEffect(() => {
    if (initEditValue) {
      selectMonth(initEditValue?.censusMonths)
    }
  }, [initEditValue])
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
            <MainDialog
              maxWidth="md"
              openCloseState={openCloseState}
              title={title}
              submitButtonLabel={submitButtonLabel}
              buttonRef={buttonRef}
              closeButtonProps={{
                onClick: () => {
                  handleCloseDialog()
                  formikProps.resetForm()
                }
              }}
              submitButtonProps={{
                disabled: formikProps.isSubmitting,
                startIcon: formikProps.isSubmitting ? <CircularProgress size={20} /> : <></>
              }}
            >
              <Form
                id={`${isEdit ? 'edit' : 'create'}-census-form`} aria-label={'form'} noValidate
              >
                <Grid container className={'mt-4'}>
                  <label><b>Informasi Umum</b></label>
                </Grid>
                <Grid container spacing={3} className={'mb-2 mt-1'}>
                  <Grid item xs={12} md={4}>
                    <SelectBox
                      id={'organizationId'}
                      name={'organizationId'}
                      label={'Nama Organisasi'}
                      options={organizationOptions}
                      placeholder={'Pilih Organisasi'}
                      value={values.organizationId}
                      onSelect={formikProps.handleChange}
                      disabled
                      className={`${c.customDisable}`}
                      onChange={(event) => {
                        const value = event.target.value as string
                        formikProps.setValues({
                          ...values,
                          organizationId: value,
                          divisionId: '',
                          blockId: '',
                        })
                        setBlock(undefined)
                      }}
                      onBlur={formikProps.handleBlur}
                      required
                      error={formikProps.touched.organizationId && Boolean(errors.organizationId)}
                      helperText={formikProps.touched.organizationId && errors.organizationId}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <SelectBox
                      id={'divisionId'}
                      disabled
                      className={`${c.customDisable}`}
                      name={'divisionId'}
                      label={'Nama Divisi'}
                      options={divisionOptions2}
                      placeholder={'Pilih Divisi'}
                      value={values.divisionId}
                      onSelect={formikProps.handleChange}
                      onChange={(event) => {
                        const value = event.target.value as string
                        formikProps.setValues({
                          ...values,
                          divisionId: value,
                          blockId: '',
                        })
                        setBlock(undefined)
                      }}
                      onBlur={formikProps.handleBlur}
                      required
                      error={formikProps.touched.divisionId && Boolean(errors.divisionId)}
                      helperText={formikProps.touched.divisionId && errors.divisionId}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <SelectBox
                      id={'blockId'}
                      disabled={values?.divisionId === '' || Boolean(isEdit) || Boolean(isDetail)}
                      className={(values?.divisionId === '' || Boolean(isEdit) || Boolean(isDetail)) ? `${c.customDisable}` : ''}
                      name={'blockId'}
                      label={'Blok'}
                      options={blocksOptions2}
                      placeholder={'Pilih Blok'}
                      value={values.blockId}
                      onSelect={formikProps.handleChange}
                      onChange={(event) => {
                        const value = event.target.value as string
                        formikProps.setValues({
                          ...values,
                          blockId: value,
                        })
                        getBlockId(setFieldValue, value, values)
                      }}
                      onBlur={formikProps.handleBlur}
                      required
                      error={formikProps.touched.blockId && Boolean(errors.blockId)}
                      helperText={formikProps.touched.blockId && errors.blockId}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      id={'yearOfCensus'}
                      fullWidth={true}
                      name={'yearOfCensus'}
                      label={'Tahun'}
                      InputLabelProps={{ shrink: true }}
                      type={"text"}
                      placeholder={"Contoh : 2021"}
                      value={values.yearOfCensus}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.yearOfCensus && Boolean(errors.yearOfCensus)}
                      helperText={formikProps.touched.yearOfCensus && errors.yearOfCensus}
                      required
                      disabled
                      className={`${c.customDisable}`}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <SelectBox
                      id={'quarter'}
                      name={'quarter'}
                      label={'Caturwulan'}
                      options={listQuartal}
                      placeholder={'Pilih Caturwulan'}
                      value={values.quarter}
                      onChange={(event) => {
                        const value = event.target.value as number
                        if (value && selectedMonth) {
                          formikProps.setValues({
                            ...values,
                            quarter: value
                          })
                          const items = [...selectedMonth];
                          const item0 = { ...items[0] };
                          item0.month = parseInt(listMonthQuartal.filter((mq, i) => mq.quartal === value).map((q, i) => q.listMonths[0].month).toString())
                          items[0] = item0
                          const item1 = { ...items[1] };
                          item1.month = parseInt(listMonthQuartal.filter((mq, i) => mq.quartal === value).map((q, i) => q.listMonths[1].month).toString())
                          items[1] = item1
                          const item2 = { ...items[2] };
                          item2.month = parseInt(listMonthQuartal.filter((mq, i) => mq.quartal === value).map((q, i) => q.listMonths[2].month).toString())
                          items[2] = item2
                          const item3 = { ...items[3] };
                          item3.month = parseInt(listMonthQuartal.filter((mq, i) => mq.quartal === value).map((q, i) => q.listMonths[3].month).toString())
                          items[3] = item3
                          selectMonth(items)
                          setFieldValue('censusMonth', items)
                        }

                      }}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.quarter && Boolean(errors.quarter)}
                      helperText={formikProps.touched.quarter && errors.quarter}
                      required
                    />
                  </Grid>
                </Grid>
                <Grid container spacing={3} className={'my-2'}>
                  <Grid item xs={12} md={4}>
                    <InputLabel required={true} style={{ top: 0, left: 0 }}>Tahun Tanam</InputLabel>
                    <div className={'flex flex-wrap'}>
                      {block?.plantingYear && block?.plantingYear.map((val: boolean | React.ReactChild | React.ReactFragment | React.ReactPortal | null | undefined, index: React.Key | null | undefined) => {
                        return (
                          <div key={index} style={{ marginRight: '4px', marginTop: '4px' }}>
                            <Chip
                              variant="outlined"
                              size={'small'}
                              sx={{
                                borderRadius: '6px',
                                padding: '0px',
                              }}
                              label={val}
                            />
                          </div>
                        )
                      })}
                    </div>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      id={'blockArea'}
                      placeholder="Contoh: 0"
                      fullWidth={true}
                      name={'blockArea'}
                      label={'Luas Blok (Ha)'}
                      InputLabelProps={{ shrink: true }}
                      type={"number"}
                      value={block?.blockArea}
                      onBlur={formikProps.handleBlur}
                      required
                      className={c.customDisable}
                      disabled
                      error={formikProps.touched.blockArea && Boolean(errors.blockArea)}
                      helperText={formikProps.touched.blockArea && errors.blockArea}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      id={'totalTree'}
                      fullWidth={true}
                      name={'totalTree'}
                      label={'Jumlah Pokok'}
                      InputLabelProps={{ shrink: true }}
                      placeholder="Contoh: 0"
                      type={"number"}
                      value={values.totalTree}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.totalTree && Boolean(errors.totalTree)}
                      helperText={formikProps.touched.totalTree && errors.totalTree}
                      className={c.customDisable}
                      required
                      disabled
                    />
                  </Grid>
                </Grid>
                <Grid container className={'mt-4'}>
                  <label><b>Jumlah yang diperiksa</b></label>
                </Grid>
                <Grid container spacing={3} className={'mb-2 mt-1'}>
                  <Grid item xs={12} md={4}>
                    <TextField
                      id={'totalTreeChecked'}
                      fullWidth={true}
                      name={'totalTreeChecked'}
                      label={'Pokok Diperiksa'}
                      InputLabelProps={{ shrink: true }}
                      placeholder="Contoh: 0"
                      type={"number"}
                      value={values.totalTreeChecked}
                      onChange={(event) => {
                        const value = event.target.value as string
                        formikProps.setValues({
                          ...values,
                          totalTreeChecked: parseInt(value),
                        })
                        if (values.totalFruit && parseInt(value) > 0) {
                          const averageFruit = fixedTwoNum(calculate(Number(values.totalFruit || 0), parseInt(value), "devide"))
                          setFieldValue('averageFruit', averageFruit)
                          if (values.totalTree) {
                            const totalFruitOfBlock = fixedTwoNum(calculate(averageFruit, values.totalTree, "multiple"))
                            setFieldValue("totalFruitOfBlock", totalFruitOfBlock)
                            if (block?.blockArea && values.bjr) {
                              const totalTonnage = fixedTwoNum(calculate(totalFruitOfBlock, Number(values?.bjr || 0), "multiple"))
                              // const tonnagePerHectare = fixedTwoNum(calculate(calculate(totalTonnage, 1000, "devide"), block?.blockArea, "devide"))
                              // setFieldValue("totalTonnage", totalTonnage)
                              // setFieldValue("tonnagePerHectare", tonnagePerHectare)
                              if (selectedMonth) {
                                const totalTonnageTmp = totalTonnage
                                const totalFruitOfBlockTmp = totalFruitOfBlock
                                const items = [...selectedMonth];
                                const item0 = { ...items[0] };
                                item0.scatter = item0?.percentage && fixedTwoNum(calculate(calculate(calculate(Number(item0?.percentage), 100, "devide"), totalFruitOfBlockTmp, "multiple"), Number(item0?.bjr || 0), "multiple")) || 0;
                                item0.janjangPerMonth = item0?.percentage && fixedTwoNum(calculate(Number(item0?.percentage), 100, "devide") * (totalFruitOfBlockTmp || 0)) || 0;
                                item0.yield = item0?.percentage && fixedTwoNum(calculate(calculate(calculate(calculate(Number(item0?.percentage), 100, "devide"), totalFruitOfBlockTmp, "multiple"), Number(item0?.bjr || 0), "multiple"), (block?.blockArea || 1), "devide")) || 0
                                items[0] = item0;
                                const item1 = { ...items[1] };
                                item1.scatter = item1?.percentage && fixedTwoNum(calculate(calculate(calculate(Number(item1?.percentage), 100, "devide"), totalFruitOfBlockTmp, "multiple"), Number(item1?.bjr || 0), "multiple")) || 0;
                                item1.janjangPerMonth = item1?.percentage && fixedTwoNum(calculate(Number(item1?.percentage), 100, "devide") * (totalFruitOfBlockTmp || 0)) || 0;
                                item1.yield = item1.percentage && fixedTwoNum(calculate(calculate(calculate(calculate(Number(item1?.percentage), 100, "devide"), totalFruitOfBlockTmp, "multiple"), Number(item1?.bjr || 0), "multiple"), (block?.blockArea || 1), "devide")) || 0
                                items[1] = item1;
                                const item2 = { ...items[2] };
                                item2.scatter = item2?.percentage && fixedTwoNum(calculate(calculate(calculate(Number(item2?.percentage), 100, "devide"), totalFruitOfBlockTmp, "multiple"), Number(item2?.bjr || 0), "multiple")) || 0;
                                item2.janjangPerMonth = item2?.percentage && fixedTwoNum(calculate(Number(item2?.percentage), 100, "devide") * (totalFruitOfBlockTmp || 0)) || 0;
                                item2.yield = item2.percentage && fixedTwoNum(calculate(calculate(calculate(calculate(Number(item2.percentage), 100, "devide"), totalFruitOfBlockTmp, "multiple"), Number(item2?.bjr || 0), "multiple"), (block?.blockArea || 1), "devide")) || 0
                                items[2] = item2;
                                const item3 = { ...items[3] };
                                item3.scatter = item3?.percentage && fixedTwoNum(calculate(calculate(calculate(Number(item3?.percentage), 100, "devide"), totalFruitOfBlockTmp, "multiple"), Number(item3?.bjr || 0), "multiple")) || 0;
                                item3.janjangPerMonth = item3?.percentage && fixedTwoNum(calculate(Number(item3?.percentage), 100, "devide") * (totalFruitOfBlockTmp || 0)) || 0;
                                item3.yield  = item3?.percentage && fixedTwoNum(calculate(calculate(calculate(calculate(Number(item3.percentage), 100, "devide"), totalFruitOfBlockTmp, "multiple"), Number(item3?.bjr || 0), "multiple"), (block?.blockArea || 1), "devide")) || 0
                                items[3] = item3;
                                selectMonth(items)
                                const totalTonaseperBlock = fixedTwoNum(Number(item0.scatter || 0) + Number(item1.scatter || 0) + Number(item2.scatter || 0) + Number(item3.scatter || 0)) || 0
                                const totalJanjangperBlock = fixedTwoNum(Number(item0.janjangPerMonth || 0) + Number(item1.janjangPerMonth || 0) + Number(item2.janjangPerMonth || 0) + Number(item3.janjangPerMonth || 0))  || 1
                                const totalBJRperBlock = fixedTwoNum(calculate(totalTonaseperBlock, totalJanjangperBlock, "devide"))
                                const totalTonnageperHectare = fixedTwoNum(calculate(totalTonaseperBlock, (block?.blockArea || 1), "devide")) || 0
                                setFieldValue("totalTonnage", totalTonaseperBlock)
                                setFieldValue("bjr", totalBJRperBlock)
                                setFieldValue('censusMonth', items)
                                setFieldValue('tonnagePerHectare', totalTonnageperHectare)
                                // 
                              }
                            }
                          }
                        }
                      }}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.totalTreeChecked && Boolean(errors.totalTreeChecked)}
                      helperText={formikProps.touched.totalTreeChecked && errors.totalTreeChecked}
                      required
                      // @ts-ignore
                      onWheel={event => event.target.blur()}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      id={'totalFruit'}
                      fullWidth={true}
                      name={'totalFruit'}
                      label={'Janjang Diperiksa'}
                      InputLabelProps={{ shrink: true }}
                      placeholder="Contoh: 0"
                      type={"number"}
                      value={values.totalFruit}
                      onChange={(event) => {
                        const value = event.target.value as string
                        formikProps.setValues({
                          ...values,
                          totalFruit: parseInt(value),
                        })
                        if (values.totalTreeChecked && value) {
                          const averageFruit = fixedTwoNum(calculate(parseInt(value), Number(values.totalTreeChecked || 0), "devide"))
                          setFieldValue('averageFruit', averageFruit)
                          if (values.totalTree) {
                            const totalFruitOfBlock = fixedTwoNum(calculate(averageFruit, values.totalTree, "multiple"))
                            setFieldValue('totalFruitOfBlock', totalFruitOfBlock)
                            if (values.bjr && block?.blockArea) {
                              // const totalTonnage = fixedTwoNum(calculate(totalFruitOfBlock, Number(values?.bjr || 0), "multiple"))
                              // const tonnagePerHectare = fixedTwoNum(calculate(calculate(totalTonnage, 1000, "devide"), block?.blockArea, "devide"))
                              // setFieldValue("totalTonnage", totalTonnage)
                              // setFieldValue('tonnagePerHectare', tonnagePerHectare)
                              if (selectedMonth) {
                                // const totalTonnageTmp = totalTonnage
                                const totalFruitOfBlockTmp = totalFruitOfBlock
                                const items = [...selectedMonth];
                                const item0 = { ...items[0] };
                                item0.scatter = item0?.percentage && fixedTwoNum(calculate(calculate(calculate(Number(item0?.percentage), 100, "devide"), totalFruitOfBlockTmp, "multiple"), Number(item0?.bjr || 0), "multiple")) || 0;
                                item0.janjangPerMonth = item0?.percentage && fixedTwoNum(calculate(Number(item0?.percentage), 100, "devide") * (totalFruitOfBlockTmp || 0)) || 0;
                                item0.yield = item0?.percentage && fixedTwoNum(calculate(calculate(calculate(calculate(Number(item0?.percentage), 100, "devide"), totalFruitOfBlockTmp, "multiple"), Number(item0?.bjr || 0), "multiple"), (block?.blockArea || 1), "devide")) || 0
                                items[0] = item0;
                                const item1 = { ...items[1] };
                                item1.scatter = item1?.percentage && fixedTwoNum(calculate(calculate(calculate(Number(item1?.percentage), 100, "devide"), totalFruitOfBlockTmp, "multiple"), Number(item1?.bjr || 0), "multiple")) || 0;
                                item1.janjangPerMonth = item1?.percentage && fixedTwoNum(calculate(Number(item1?.percentage), 100, "devide") * (totalFruitOfBlockTmp || 0)) || 0;
                                item1.yield = item1.percentage && fixedTwoNum(calculate(calculate(calculate(calculate(Number(item1?.percentage), 100, "devide"), totalFruitOfBlockTmp, "multiple"), Number(item1?.bjr || 0), "multiple"), (block?.blockArea || 1), "devide")) || 0
                                items[1] = item1;
                                const item2 = { ...items[2] };
                                item2.scatter = item2?.percentage && fixedTwoNum(calculate(calculate(calculate(Number(item2?.percentage), 100, "devide"), totalFruitOfBlockTmp, "multiple"), Number(item2?.bjr || 0), "multiple")) || 0;
                                item2.janjangPerMonth = item2?.percentage && fixedTwoNum(calculate(Number(item2?.percentage), 100, "devide") * (totalFruitOfBlockTmp || 0)) || 0;
                                item2.yield = item2.percentage && fixedTwoNum(calculate(calculate(calculate(calculate(Number(item2.percentage), 100, "devide"), totalFruitOfBlockTmp, "multiple"), Number(item2?.bjr || 0), "multiple"), (block?.blockArea || 1), "devide")) || 0
                                items[2] = item2;
                                const item3 = { ...items[3] };
                                item3.scatter = item3?.percentage && fixedTwoNum(calculate(calculate(calculate(Number(item3?.percentage), 100, "devide"), totalFruitOfBlockTmp, "multiple"), Number(item3?.bjr || 0), "multiple")) || 0;
                                item3.janjangPerMonth = item3?.percentage && fixedTwoNum(calculate(Number(item3?.percentage), 100, "devide") * (totalFruitOfBlockTmp || 0)) || 0;
                                item3.yield  = item3?.percentage && fixedTwoNum(calculate(calculate(calculate(calculate(Number(item3.percentage), 100, "devide"), totalFruitOfBlockTmp, "multiple"), Number(item3?.bjr || 0), "multiple"), (block?.blockArea || 1), "devide")) || 0
                                items[3] = item3;
                                selectMonth(items)
                                const totalTonaseperBlock = fixedTwoNum(Number(item0.scatter || 0) + Number(item1.scatter || 0) + Number(item2.scatter || 0) + Number(item3.scatter || 0)) || 0
                                const totalJanjangperBlock = fixedTwoNum(Number(item0.janjangPerMonth || 0) + Number(item1.janjangPerMonth || 0) + Number(item2.janjangPerMonth || 0) + Number(item3.janjangPerMonth || 0))  || 1
                                const totalBJRperBlock = fixedTwoNum(calculate(totalTonaseperBlock, totalJanjangperBlock, "devide"))
                                const totalTonnageperHectare = fixedTwoNum(calculate(totalTonaseperBlock, (block?.blockArea || 1), "devide")) || 0
                                // tonnagePerHectare
                                setFieldValue("totalTonnage", totalTonaseperBlock)
                                setFieldValue("bjr", totalBJRperBlock)
                                setFieldValue('censusMonth', items)
                                setFieldValue('tonnagePerHectare', totalTonnageperHectare)
                              }
                            }
                          }
                        }
                      }}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.totalFruit && Boolean(errors.totalFruit)}
                      helperText={formikProps.touched.totalFruit && errors.totalFruit}
                      required
                      // @ts-ignore
                      onWheel={event => event.target.blur()}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      id={'averageFruit'}
                      fullWidth={true}
                      placeholder="Contoh: 0"
                      name={'averageFruit'}
                      label={'Rata-Rata JJG(Janjang diperiksa/pokok diperiksa)'}
                      InputLabelProps={{ shrink: true, style: { pointerEvents: "auto" } }}
                      type={"number"}
                      value={values.averageFruit}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.averageFruit && Boolean(errors.averageFruit)}
                      helperText={formikProps.touched.averageFruit && errors.averageFruit}
                      className={c.customDisable}
                      disabled
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      id={'totalFruitOfBlock'}
                      fullWidth={true}
                      placeholder="Contoh: 0"
                      name={'totalFruitOfBlock'}
                      label={'Janjang per Blok(Rata JJG x jumlah pokok'}
                      InputLabelProps={{ shrink: true }}
                      type={"number"}
                      value={values.totalFruitOfBlock}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.totalFruitOfBlock && Boolean(errors.totalFruitOfBlock)}
                      helperText={formikProps.touched.totalFruitOfBlock && errors.totalFruitOfBlock}
                      required
                      className={c.customDisable}
                      disabled
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      id={'bjr'}
                      fullWidth={true}
                      name={'bjr'}
                      label={'BJR per Blok'}
                      InputLabelProps={{ shrink: true }}
                      placeholder="Contoh: 0"
                      type={"number"}
                      // value={bjrPerBlock()}
                      value={values.bjr}
                      // onChange={(event) => {
                      //   const value = event.target.value as string
                      //   formikProps.setValues({
                      //     ...values,
                      //     bjr: fixedTwoNum(parseFloat(value)),
                      //   })
                      //   if (values.totalFruitOfBlock && value) {
                      //     const totalTonnage = fixedTwoNum(calculate(parseFloat(value), values.totalFruitOfBlock, "multiple"))
                      //     setFieldValue('totalTonnage', totalTonnage)
                      //     if (block?.blockArea) {
                      //       const tonnagePerHectare = fixedTwoNum(calculate(calculate(totalTonnage, 1000, "devide"), block.blockArea, "devide"))
                      //       setFieldValue('tonnagePerHectare', tonnagePerHectare)
                      //       if (selectedMonth) {
                      //         const totalTonnageTmp = totalTonnage
                      //         const totalFruitOfBlockTmp = fixedTwoNum(calculate(calculate(Number(values.totalFruit || 0), Number(values.totalTreeChecked || 0), "devide"), (values.totalTree || 0), "multiple"))
                      //         const items = [...selectedMonth];
                      //         const item0 = { ...items[0] };
                      //         item0.scatter = item0?.percentage && fixedTwoNum((totalTonnageTmp || 0) * calculate(Number(item0?.percentage), 100, "devide")) || 0;
                      //         item0.janjangPerMonth = item0?.percentage && fixedTwoNum(calculate(Number(item0?.percentage), 100, "devide") * (totalFruitOfBlockTmp || 0)) || 0;
                      //         items[0] = item0;
                      //         const item1 = { ...items[1] };
                      //         item1.scatter = item1?.percentage && fixedTwoNum((totalTonnageTmp || 0) * calculate(Number(item1?.percentage), 100, "devide")) || 0;
                      //         item1.janjangPerMonth = item1?.percentage && fixedTwoNum(calculate(Number(item1?.percentage), 100, "devide") * (totalFruitOfBlockTmp || 0)) || 0;
                      //         items[1] = item1;
                      //         const item2 = { ...items[2] };
                      //         item2.scatter = item2?.percentage && fixedTwoNum((totalTonnageTmp || 0) * calculate(Number(item2?.percentage), 100, "devide")) || 0;
                      //         item2.janjangPerMonth = item2?.percentage && fixedTwoNum(calculate(Number(item2?.percentage), 100, "devide") * (totalFruitOfBlockTmp || 0)) || 0;
                      //         items[2] = item2;
                      //         const item3 = { ...items[3] };
                      //         item3.scatter = item3?.percentage && fixedTwoNum((totalTonnageTmp || 0) * calculate(Number(item3?.percentage), 100, "devide")) || 0;
                      //         item3.janjangPerMonth = item3?.percentage && fixedTwoNum(calculate(Number(item3?.percentage), 100, "devide") * (totalFruitOfBlockTmp || 0)) || 0;
                      //         items[3] = item3;
                      //         selectMonth(items)
                      //         setFieldValue('censusMonth', items)
                      //       }
                      //     }
                      //   }
                      // }}
                      onChange={formikProps?.handleChange}
                      className={c.customDisable}
                      disabled
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.bjr && Boolean(errors.bjr)}
                      helperText={formikProps.touched.bjr && errors.bjr}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      id={'totalTonnage'}
                      fullWidth={true}
                      name={'totalTonnage'}
                      label={'Tonase per Blok'}
                      InputLabelProps={{ shrink: true }}
                      placeholder="Contoh: 0"
                      type={"number"}
                      value={values.totalTonnage}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.totalTonnage && Boolean(errors.totalTonnage)}
                      helperText={formikProps.touched.totalTonnage && errors.totalTonnage}
                      required
                      className={c.customDisable}
                      disabled
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <TextField
                      id={'tonnagePerHectare'}
                      fullWidth={true}
                      name={'tonnagePerHectare'}
                      label={'Yield(Ton/Ha)'}
                      InputLabelProps={{ shrink: true }}
                      placeholder="Contoh: 0"
                      type={"number"}
                      // defaultValue={0}
                      value={values.tonnagePerHectare}
                      // value={values.tonnagePerHectare = (values.totalTonnage && block?.blockArea) && calculate(values.totalTonnage,block?.blockArea,"devide")}
                      className={c.customDisable}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.tonnagePerHectare && Boolean(errors.tonnagePerHectare)}
                      helperText={formikProps.touched.tonnagePerHectare && errors.tonnagePerHectare}
                      required
                      disabled
                    />
                  </Grid>
                </Grid>
                <Grid container className={'mt-4'}>
                  <label><b>Sensus Perbulan</b></label>
                </Grid>
                <Grid container spacing={3} className={'mb-2 mt-1'}>
                  <Grid item xs={12} md={2}>
                    <TextField
                      fullWidth={true}
                      name={'censusMonth[0].month'}
                      placeholder="Contoh: Januari"
                      label={'Bulan'}
                      InputLabelProps={{ shrink: true }}
                      type={"text"}
                      value={selectedMonth && selectedMonth[0].month && monthList[Number(selectedMonth[0].month || 0) - 1]}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err0: any = err[0]
                          if (err0) {
                            return Boolean(err0.month)
                          }
                        }
                      }()}
                      helperText={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err0: any = err[0]
                          if (err0) {
                            return err0.month
                          }
                        }
                      }()}
                      className={c.customDisable}
                      required
                      disabled
                    />
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <TextField
                      fullWidth={true}
                      name={'censusMonth[0].percentage'}
                      label={'Persentase'}
                      InputLabelProps={{ shrink: true }}
                      placeholder="Contoh: 20"
                      type={"number"}
                      defaultValue={0}
                      value={values?.censusMonth && values?.censusMonth[0]?.percentage}
                      onChange={(event) => {
                        const value = event.target.value as string
                        if (selectedMonth) {
                          const items = [...selectedMonth];
                          const item = { ...items[0] };
                          const item1 = { ...items[1] }
                          const item2 = { ...items[2] }
                          const item3 = { ...items[3] }
                          if (value) {
                            item.percentage = parseFloat(value);
                            item.janjangPerMonth = fixedTwoNum((parseFloat(value) / 100) * (values?.totalFruitOfBlock || 0)) || 0;
                            item.scatter = fixedTwoNum((item.bjr === '' ? 0 : toNumber(item.bjr)) * (parseFloat(value) / 100) * (values?.totalFruitOfBlock || 0))
                            item.yield = fixedTwoNum((item.bjr === '' ? 0 : toNumber(item.bjr) * (parseFloat(value) / 100) * (values?.totalFruitOfBlock || 0)) / (block?.blockArea || 1))
                            items[0] = item;
                            selectMonth(items)
                            setFieldValue('censusMonth', items)
                            const totalTonaseperBlock = fixedTwoNum(Number(item.scatter || 0) + Number(item1.scatter || 0) + Number(item2.scatter || 0) + Number(item3.scatter || 0)) || 0
                            const totalJanjangperBlock = fixedTwoNum(Number(item.janjangPerMonth || 0) + Number(item1.janjangPerMonth || 0) + Number(item2.janjangPerMonth || 0) + Number(item3.janjangPerMonth || 0)) || 1
                            const totalBjrperBlock = fixedTwoNum(calculate(totalTonaseperBlock, totalJanjangperBlock, "devide"))
                            const totalTonnageperHectare = fixedTwoNum(calculate(totalTonaseperBlock, (block?.blockArea || 1), "devide")) || 0
                            setFieldValue("totalTonnage", totalTonaseperBlock)
                            // tonnagePerHectare
                            setFieldValue("tonnagePerHectare", totalTonnageperHectare)
                            setFieldValue("bjr", totalBjrperBlock)
                          } else {
                            item.percentage = value;
                            item.janjangPerMonth = (0 * (values?.totalFruitOfBlock || 0));
                            item.scatter = fixedTwoNum((item.bjr === '' ? 0 : toNumber(item.bjr)) * (0 * (values?.totalFruitOfBlock || 0)));
                            item.yield = fixedTwoNum((item.bjr === '' ? 0 : toNumber(item.bjr) * (0 * (values?.totalFruitOfBlock || 0))) / (block?.blockArea || 1))
                            items[0] = item;
                            selectMonth(items)
                            setFieldValue('censusMonth', items)
                            const totalTonaseperBlock = fixedTwoNum(Number(item.scatter || 0) + Number(item1.scatter || 0) + Number(item2.scatter || 0) + Number(item3.scatter || 0)) || 0
                            const totalJanjangperBlock = fixedTwoNum(Number(item.janjangPerMonth || 0) + Number(item1.janjangPerMonth || 0) + Number(item2.janjangPerMonth || 0) + Number(item3.janjangPerMonth || 0)) || 1
                            const totalBjrperBlock = fixedTwoNum(calculate(totalTonaseperBlock, totalJanjangperBlock, "devide"))
                            const totalTonnageperHectare = fixedTwoNum(calculate(totalTonaseperBlock, (block?.blockArea || 1), "devide")) || 0
                            setFieldValue("totalTonnage", totalTonaseperBlock)
                            setFieldValue("bjr", totalBjrperBlock)
                            setFieldValue("tonnagePerHectare", totalTonnageperHectare)
                          }

                        }
                      }}
                      error={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err0: any = err[0]
                          if (err0) {
                            return Boolean(err0.percentage)
                          }
                        }
                      }()}
                      helperText={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err0: any = err[0]
                          if (err0) {
                            return err0.percentage
                          }
                        }
                      }()}
                      onBlur={formikProps.handleBlur}
                      required
                      // @ts-ignore
                      onWheel={event => event.target.blur()}
                    />
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <TextField
                      fullWidth={true}
                      name={'censusMonth[0].bjr'}
                      placeholder={'Contoh: 50'}
                      label={'BJR'}
                      InputLabelProps={{ shrink: true }}
                      type={'number'}
                      defaultValue={0}
                      value={values?.censusMonth && values?.censusMonth[0]?.bjr}
                      onChange={(event) => {
                        const value = event?.target?.value as string
                        if (selectedMonth) {
                          const items = [...selectedMonth]
                          const item = { ...items[0] }
                          const item1 = { ...items[1] }
                          const item2 = { ...items[2] }
                          const item3 = { ...items[3] }
                          if (value) {
                            item.bjr = parseFloat(value)
                            item.scatter = fixedTwoNum((item.janjangPerMonth === '' ? 0 : toNumber(item.janjangPerMonth)) * ((value === '' ? 0 : parseFloat(value))))
                            // item.yield = fixedTwoNum(calculate((item.scatter || 0), toNumber(block?.blockArea || 1), "devide")) || 0
                            item.yield = fixedTwoNum((item.janjangPerMonth === '' ? 0 : toNumber(item.janjangPerMonth) * ((value === '' ? 0 : parseFloat(value)))) / (block?.blockArea || 1))
                            items[0] = item
                            selectMonth(items)
                            setFieldValue('censusMonth', items)
                            if (block?.blockArea) {
                              if (block?.blockArea > 0) {
                                // @ts-ignore
                                // setFieldValue('bjr', fixedTwoNum(calculate((selectedMonth?.reduce((acc, {scatter}) => acc + scatter, 0)), block?.blockArea, 'devide')))
                                // @ts-ignore
                                // setFieldValue('totalTonnage', fixedTwoNum(selectedMonth?.reduce((acc, {scatter}) => acc + scatter, 0)))
                                // @ts-ignore
                                // setFieldValue('tonnagePerHectare', fixedTwoNum(calculate(values.totalTonnage, block?.blockArea, 'devide')))
                              } else {
                                // @ts-ignore
                                // setFieldValue('bjr', fixedTwoNum(calculate((selectedMonth?.reduce((acc, {scatter}) => acc + scatter, 0)), 1, 'devide')))
                                // @ts-ignore
                                // setFieldValue('totalTonnage', fixedTwoNum(selectedMonth?.reduce((acc, {scatter}) => acc + scatter, 0)))
                                // @ts-ignore
                                // setFieldValue('tonnagePerHectare', fixedTwoNum(calculate(values.totalTonnage, 1, 'devide')))
                              }
                            }
                            const totalTonaseperBlock = fixedTwoNum(Number(item.scatter || 0) + Number(item1.scatter || 0) + Number(item2.scatter || 0) + Number(item3.scatter || 0)) || 0
                            const totalJanjangperBlock = fixedTwoNum(Number(item.janjangPerMonth || 0) + Number(item1.janjangPerMonth || 0) + Number(item2.janjangPerMonth || 0) + Number(item3.janjangPerMonth || 0)) || 1
                            const totalBjrperBlock = fixedTwoNum(calculate(totalTonaseperBlock, totalJanjangperBlock, "devide"))
                            const totalTonnageperHectare = fixedTwoNum(calculate(totalTonaseperBlock, (block?.blockArea || 1), "devide")) || 0
                            setFieldValue("tonnagePerHectare", totalTonnageperHectare)
                            setFieldValue("totalTonnage", totalTonaseperBlock)
                            setFieldValue("bjr", totalBjrperBlock)
                          } else {
                            item.bjr = value
                            item.scatter = fixedTwoNum(item.janjangPerMonth === '' ? 0 : toNumber(item.janjangPerMonth)) * (value === '' ? 0 : parseFloat(value))
                            item.yield = fixedTwoNum((item.janjangPerMonth === '' ? 0 : toNumber(item.janjangPerMonth) * (value === '' ? 0 : parseFloat(value)))/ (block?.blockArea || 1))
                            items[0] = item
                            selectMonth(items)
                            setFieldValue('censusMonth', items)
                            if (block?.blockArea) {
                              if (block?.blockArea > 0) {
                                // @ts-ignore
                                // setFieldValue('bjr', fixedTwoNum(calculate((selectedMonth?.reduce((acc, {scatter}) => acc + scatter, 0)), block?.blockArea, 'devide')))
                                // @ts-ignore
                                // setFieldValue('totalTonnage', fixedTwoNum(selectedMonth?.reduce((acc, {scatter}) => acc + scatter, 0)))
                              } else {
                                // @ts-ignore
                                // setFieldValue('bjr', fixedTwoNum(calculate((selectedMonth?.reduce((acc, {scatter}) => acc + scatter, 0)), 1, 'devide')))
                                // @ts-ignore
                                // setFieldValue('totalTonnage', fixedTwoNum(selectedMonth?.reduce((acc, {scatter}) => acc + scatter, 0)))
                              }
                            }
                          }

                        }
                      }}
                      error={function () {
                        const err = formikProps?.touched?.censusMonth && errors?.censusMonth
                        if (err) {
                          const err0: any = err[0]
                          if (err0) {
                            return Boolean(err0?.bjr)
                          }
                        }
                      }()}
                      helperText={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err0: any = err[0]
                          if (err0) {
                            return err0.bjr
                          }
                        }
                      }()}
                      onBlur={formikProps.handleBlur}
                      required
                      // @ts-ignore
                      onWheel={event => event.target.blur()}
                    />
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <TextField
                      fullWidth={true}
                      name={'censusMonth[0].janjangPerMonth'}
                      label={'Total Janjang'}
                      InputLabelProps={{ shrink: true }}
                      type={"number"}
                      placeholder="Contoh: 0"
                      value={selectedMonth && selectedMonth[0].janjangPerMonth}
                      className={c.customDisable}
                      onBlur={formikProps.handleBlur}
                      error={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err0: any = err[0]
                          if (err0) {
                            return Boolean(err0.janjangPerMonth)
                          }
                        }
                      }()}
                      helperText={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err0: any = err[0]
                          if (err0) {
                            return err0.janjangPerMonth
                          }
                        }
                      }()}
                      required
                      disabled
                    />
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <TextField
                      fullWidth={true}
                      name={'censusMonth[0].scatter'}
                      label={'Total Tonase'}
                      InputLabelProps={{ shrink: true }}
                      type={"number"}
                      className={c.customDisable}
                      value={selectedMonth && selectedMonth[0].scatter}
                      onBlur={formikProps.handleBlur}
                      error={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err0: any = err[0]
                          if (err0) {
                            return Boolean(err0.scatter)
                          }
                        }
                      }()}
                      helperText={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err0: any = err[0]
                          if (err0) {
                            return err0.scatter
                          }
                        }
                      }()}
                      required
                      disabled
                    />
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <TextField
                      fullWidth={true}
                      name={'censusMonth[0].yield'}
                      placeholder="Contoh: 0"
                      label={'Yield(Ton/Ha)'}
                      InputLabelProps={{ shrink: true }}
                      type={'number'}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      value={selectedMonth && selectedMonth[0].yield}
                      className={c.customDisable}
                      error={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err0: any = err[0]
                          if (err0) {
                            return Boolean(err0.yield)
                          }
                        }
                      }()}
                      helperText={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err0: any = err[0]
                          if (err0) {
                            return err0.yield
                          }
                        }
                      }()}
                      required
                      disabled
                    />
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <TextField
                      fullWidth={true}
                      name={'censusMonth[1].month'}
                      label={'Bulan'}
                      InputLabelProps={{ shrink: true }}
                      placeholder="Contoh: Februari"
                      type={"text"}
                      className={c.customDisable}
                      value={selectedMonth && selectedMonth[1].month && monthList[Number(selectedMonth[1].month || 0) - 1]}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err1: any = err[1]
                          if (err1) {
                            return Boolean(err1.month)
                          }
                        }
                      }()}
                      helperText={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err1: any = err[1]
                          if (err1) {
                            return err1.month
                          }
                        }
                      }()}
                      required
                      disabled
                    />
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <TextField
                      fullWidth={true}
                      name={'censusMonth[1].percentage'}
                      label={'Persentase'}
                      InputLabelProps={{ shrink: true }}
                      placeholder="Contoh: 30"
                      type={"number"}
                      defaultValue={0}
                      value={values?.censusMonth && values?.censusMonth[1]?.percentage}
                      onChange={(event) => {
                        const value = event.target.value as string
                        if (selectedMonth) {
                          const items = [...selectedMonth];
                          const item = { ...items[1] };
                          const item0 = { ...items[0] }
                          const item2 = { ...items[2] }
                          const item3 = { ...items[3] }
                          if (value) {
                            item.percentage = parseFloat(value);
                            item.janjangPerMonth = fixedTwoNum((parseFloat(value) / 100) * (values?.totalFruitOfBlock || 0)) || 0;
                            item.scatter = fixedTwoNum((item.bjr === '' ? 0 : toNumber(item.bjr)) * (parseFloat(value) / 100) * (values?.totalFruitOfBlock || 0))
                            item.yield = fixedTwoNum((item.bjr === '' ? 0 : toNumber(item.bjr) * (parseFloat(value) / 100) * (values?.totalFruitOfBlock || 0)) / (block?.blockArea || 1))
                            items[1] = item;
                            selectMonth(items)
                            setFieldValue('censusMonth', items)
                            const totalTonaseperBlock = fixedTwoNum(Number(item.scatter || 0) + Number(item0.scatter || 0) + Number(item2.scatter || 0) + Number(item3.scatter || 0)) || 0
                            const totalJanjangperBlock = fixedTwoNum(Number(item.janjangPerMonth || 0) + Number(item0.janjangPerMonth || 0) + Number(item2.janjangPerMonth || 0) + Number(item3.janjangPerMonth || 0)) || 1
                            const totalBjrperBlock = fixedTwoNum(calculate(totalTonaseperBlock, totalJanjangperBlock, "devide"))
                            const totalTonnageperHectare = fixedTwoNum(calculate(totalTonaseperBlock, (block?.blockArea || 1), "devide")) || 0
                            setFieldValue("totalTonnage", totalTonaseperBlock)
                            setFieldValue("tonnagePerHectare", totalTonnageperHectare)
                            setFieldValue("bjr", totalBjrperBlock)
                          } else {
                            item.percentage = value;
                            item.scatter = fixedTwoNum((item.bjr === '' ? 0 : toNumber(item.bjr)) * (0 * (values?.totalFruitOfBlock || 0)));
                            item.janjangPerMonth = (0 * (values?.totalFruitOfBlock || 0));
                            item.yield = fixedTwoNum((item.bjr === '' ? 0 : toNumber(item.bjr) * (0 * (values?.totalFruitOfBlock || 0))) / (block?.blockArea || 1))
                            items[1] = item;
                            selectMonth(items)
                            setFieldValue('censusMonth', items)
                            const totalTonaseperBlock = fixedTwoNum(Number(item.scatter || 0) + Number(item0.scatter || 0) + Number(item2.scatter || 0) + Number(item3.scatter || 0)) || 0
                            const totalJanjangperBlock = fixedTwoNum(Number(item.janjangPerMonth || 0) + Number(item0.janjangPerMonth || 0) + Number(item2.janjangPerMonth || 0) + Number(item3.janjangPerMonth || 0)) || 1
                            const totalBjrperBlock = fixedTwoNum(calculate(totalTonaseperBlock, totalJanjangperBlock, "devide"))
                            const totalTonnageperHectare = fixedTwoNum(calculate(totalTonaseperBlock, (block?.blockArea || 1), "devide")) || 0
                            setFieldValue("totalTonnage", totalTonaseperBlock)
                            setFieldValue("tonnagePerHectare", totalTonnageperHectare)
                            setFieldValue("bjr", totalBjrperBlock)
                          }
                        }
                      }}
                      error={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err1: any = err[1]
                          if (err1) {
                            return Boolean(err1.percentage)
                          }
                        }
                      }()}
                      helperText={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err1: any = err[1]
                          if (err1) {
                            return err1.percentage
                          }
                        }
                      }()}
                      onBlur={formikProps.handleBlur}
                      required
                      // @ts-ignore
                      onWheel={event => event.target.blur()}
                    />
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <TextField
                      fullWidth={true}
                      name={'censusMonth[1].bjr'}
                      placeholder={'Contoh: 50'}
                      label={'BJR'}
                      InputLabelProps={{ shrink: true }}
                      type={'number'}
                      defaultValue={0}
                      value={values?.censusMonth && values?.censusMonth[1]?.bjr}
                      onChange={(event) => {
                        const value = event?.target?.value as string
                        if (selectedMonth) {
                          const items = [...selectedMonth]
                          const item = { ...items[1] }
                          const item0 = { ...items[0] }
                          const item2 = { ...items[2] }
                          const item3 = { ...items[3] }
                          if (value) {
                            item.bjr = parseFloat(value)
                            item.scatter = fixedTwoNum((item.janjangPerMonth === '' ? 0 : toNumber(item.janjangPerMonth)) * ((value === '' ? 0 : parseFloat(value))))
                            item.yield = fixedTwoNum((item.janjangPerMonth === '' ? 0 : toNumber(item.janjangPerMonth) * ((value === '' ? 0 : parseFloat(value)))) / (block?.blockArea || 1))
                            items[1] = item
                            selectMonth(items)
                            setFieldValue('censusMonth', items)
                            if (block?.blockArea) {
                              if (block?.blockArea > 0) {
                                // @ts-ignore
                                // setFieldValue('bjr', fixedTwoNum(calculate((selectedMonth?.reduce((acc, {scatter}) => acc + scatter, 0)), block?.blockArea, 'devide')))
                                // @ts-ignore 
                                // setFieldValue('totalTonnage', fixedTwoNum(selectedMonth?.reduce((acc, {scatter}) => acc + scatter, 0)))
                                // @ts-ignore
                                // setFieldValue('tonnagePerHectare', fixedTwoNum(calculate(values.totalTonnage, block?.blockArea, 'devide')))
                              } else {
                                // @ts-ignore
                                // setFieldValue('bjr', fixedTwoNum(calculate((selectedMonth?.reduce((acc, {scatter}) => acc + scatter, 0)), 1, 'devide')))
                                // @ts-ignore
                                // setFieldValue('totalTonnage', fixedTwoNum(selectedMonth?.reduce((acc, {scatter}) => acc + scatter, 0)))
                                // @ts-ignore
                                // setFieldValue('tonnagePerHectare', fixedTwoNum(calculate(values.totalTonnage, 1, 'devide')))
                              }
                            }
                            const totalTonaseperBlock = fixedTwoNum(Number(item.scatter || 0) + Number(item0.scatter || 0) + Number(item2.scatter || 0) + Number(item3.scatter || 0)) || 0
                            const totalJanjangperBlock = fixedTwoNum(Number(item.janjangPerMonth || 0) + Number(item0.janjangPerMonth || 0) + Number(item2.janjangPerMonth || 0) + Number(item3.janjangPerMonth || 0)) || 1
                            const totalBjrperBlock = fixedTwoNum(calculate(totalTonaseperBlock, totalJanjangperBlock, "devide"))
                            const totalTonnageperHectare = fixedTwoNum(calculate(totalTonaseperBlock, (block?.blockArea || 1), "devide")) || 0
                            setFieldValue("tonnagePerHectare", totalTonnageperHectare)
                            setFieldValue("totalTonnage", totalTonaseperBlock)
                            setFieldValue("bjr", totalBjrperBlock)
                          } else {
                            item.bjr = value
                            item.scatter = fixedTwoNum(item.janjangPerMonth === '' ? 0 : toNumber(item.janjangPerMonth)) * (value === '' ? 0 : parseFloat(value))
                            item.yield = fixedTwoNum((item.janjangPerMonth === '' ? 0 : toNumber(item.janjangPerMonth) * (value === '' ? 0 : parseFloat(value)))/ (block?.blockArea || 1))
                            items[1] = item
                            selectMonth(items)
                            setFieldValue('censusMonth', items)
                            if (block?.blockArea) {
                              if (block?.blockArea > 0) {
                                // @ts-ignore
                                // setFieldValue('bjr', fixedTwoNum(calculate((selectedMonth?.reduce((acc, {scatter}) => acc + scatter, 0)), block?.blockArea, 'devide')))
                              } else {
                                // @ts-ignore
                                // setFieldValue('bjr', fixedTwoNum(calculate((selectedMonth?.reduce((acc, {scatter}) => acc + scatter, 0)), 1, 'devide')))
                              }
                            }
                          }
                        }
                      }}
                      error={function () {
                        const err = formikProps?.touched?.censusMonth && errors?.censusMonth
                        if (err) {
                          const err1: any = err[1]
                          if (err1) {
                            return Boolean(err1?.bjr)
                          }
                        }
                      }()}
                      helperText={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err1: any = err[1]
                          if (err1) {
                            return err1.bjr
                          }
                        }
                      }()}
                      onBlur={formikProps.handleBlur}
                      required
                      // @ts-ignore
                      onWheel={event => event.target.blur()}
                    />
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <TextField
                      fullWidth={true}
                      name={'censusMonth[1].janjangPerMonth'}
                      label={'Total Janjang'}
                      InputLabelProps={{ shrink: true }}
                      type={"number"}
                      placeholder="Contoh: 0"
                      value={selectedMonth && selectedMonth[1].janjangPerMonth}
                      className={c.customDisable}
                      onBlur={formikProps.handleBlur}
                      error={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err1: any = err[1]
                          if (err1) {
                            return Boolean(err1.janjangPerMonth)
                          }
                        }
                      }()}
                      helperText={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err1: any = err[1]
                          if (err1) {
                            return err1.janjangPerMonth
                          }
                        }
                      }()}
                      required
                      disabled
                    />
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <TextField
                      fullWidth={true}
                      name={'censusMonth[1].scatter'}
                      label={'Total Tonase'}
                      InputLabelProps={{ shrink: true }}
                      type={"number"}
                      value={selectedMonth && selectedMonth[1].scatter}
                      className={c.customDisable}
                      onBlur={formikProps.handleBlur}
                      error={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err1: any = err[1]
                          if (err1) {
                            return Boolean(err1.scatter)
                          }
                        }
                      }()}
                      helperText={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err1: any = err[1]
                          if (err1) {
                            return err1.scatter
                          }
                        }
                      }()}
                      required
                      disabled
                    />
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <TextField
                      fullWidth={true}
                      name={'censusMonth[1].yield'}
                      placeholder="Contoh: 0"
                      label={'Yield(Ton/Ha)'}
                      InputLabelProps={{ shrink: true }}
                      type={'number'}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      value={selectedMonth && selectedMonth[1].yield}
                      className={c.customDisable}
                      error={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err1: any = err[1]
                          if (err1) {
                            return Boolean(err1.yield)
                          }
                        }
                      }()}
                      helperText={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err1: any = err[1]
                          if (err1) {
                            return err1.yield
                          }
                        }
                      }()}
                      required
                      disabled
                    />
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <TextField
                      fullWidth={true}
                      name={'censusMonth[2].month'}
                      label={'Bulan'}
                      InputLabelProps={{ shrink: true }}
                      type={"text"}
                      placeholder="Contoh: Maret"
                      value={selectedMonth && selectedMonth[2].month && monthList[Number(selectedMonth[2].month || 0) - 1]}
                      className={c.customDisable}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err2: any = err[2]
                          if (err2) {
                            return Boolean(err2.month)
                          }
                        }
                      }()}
                      helperText={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err2: any = err[2]
                          if (err2) {
                            return err2.month
                          }
                        }
                      }()}
                      required
                      disabled
                    />
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <TextField
                      fullWidth={true}
                      name={'censusMonth[2].percentage'}
                      label={'Persentase'}
                      InputLabelProps={{ shrink: true }}
                      type={"number"}
                      // defaultValue={0}
                      placeholder="Contoh: 50"
                      value={values?.censusMonth && values?.censusMonth[2]?.percentage}
                      onChange={(event) => {
                        const value = event.target.value as string
                        if (selectedMonth) {
                          const items = [...selectedMonth];
                          const item = { ...items[2] };
                          const item1 = { ...items[1] }
                          const item0 = { ...items[0] }
                          const item3 = { ...items[3] }
                          if (value) {
                            item.percentage = parseFloat(value);
                            // item.scatter = fixedTwoNum((values?.totalTonnage || 0) * (parseFloat(value) / 100)) || 0;
                            // item.scatter = ((item.bjr === '' ? 0 : toNumber(item.bjr)) * (parseFloat(value) / 100)) || 0;
                            item.scatter = fixedTwoNum((item.bjr === '' ? 0 : toNumber(item.bjr)) * (parseFloat(value) / 100) * (values?.totalFruitOfBlock || 0))
                            item.yield = fixedTwoNum((item.bjr === '' ? 0 : toNumber(item.bjr) * (parseFloat(value) / 100) * (values?.totalFruitOfBlock || 0)) / (block?.blockArea || 1))
                            item.janjangPerMonth = fixedTwoNum((parseFloat(value) / 100) * (values?.totalFruitOfBlock || 0)) || 0;
                            items[2] = item;
                            selectMonth(items)
                            setFieldValue('censusMonth', items)
                            const totalTonaseperBlock = fixedTwoNum(Number(item.scatter || 0) + Number(item1.scatter || 0) + Number(item0.scatter || 0) + Number(item3.scatter || 0)) || 0
                            const totalJanjangperBlock = fixedTwoNum(Number(item.janjangPerMonth || 0) + Number(item1.janjangPerMonth || 0) + Number(item0.janjangPerMonth || 0) + Number(item3.janjangPerMonth || 0)) || 1
                            const totalBjrperBlock = fixedTwoNum(calculate(totalTonaseperBlock, totalJanjangperBlock, "devide"))
                            const totalTonnageperHectare = fixedTwoNum(calculate(totalTonaseperBlock, (block?.blockArea || 1), "devide")) || 0
                            setFieldValue("totalTonnage", totalTonaseperBlock)
                            setFieldValue("tonnagePerHectare", totalTonnageperHectare)
                            setFieldValue("bjr", totalBjrperBlock)
                          } else {
                            item.percentage = value;
                            // item.scatter = ((item.bjr === '' ? 0 : toNumber(item.bjr)) * (parseFloat(value) / 100)) || 0;
                            // item.scatter = (values?.totalTonnage || 0) * (0 / 100);
                            item.scatter = fixedTwoNum((item.bjr === '' ? 0 : toNumber(item.bjr)) * (0 * (values?.totalFruitOfBlock || 0)));
                            item.yield = fixedTwoNum((item.bjr === '' ? 0 : toNumber(item.bjr) * (0 * (values?.totalFruitOfBlock || 0))) / (block?.blockArea || 1))
                            item.janjangPerMonth = (0 * (values?.totalFruitOfBlock || 0));
                            items[2] = item;
                            selectMonth(items)
                            setFieldValue('censusMonth', items)
                            const totalTonaseperBlock = fixedTwoNum(Number(item.scatter || 0) + Number(item1.scatter || 0) + Number(item0.scatter || 0) + Number(item3.scatter || 0)) || 0
                            const totalJanjangperBlock = fixedTwoNum(Number(item.janjangPerMonth || 0) + Number(item1.janjangPerMonth || 0) + Number(item0.janjangPerMonth || 0) + Number(item3.janjangPerMonth || 0)) || 1
                            const totalBjrperBlock = fixedTwoNum(calculate(totalTonaseperBlock, totalJanjangperBlock, "devide"))
                            const totalTonnageperHectare = fixedTwoNum(calculate(totalTonaseperBlock, (block?.blockArea || 1), "devide")) || 0
                            setFieldValue("totalTonnage", totalTonaseperBlock)
                            setFieldValue("tonnagePerHectare", totalTonnageperHectare)
                            setFieldValue("bjr", totalBjrperBlock)
                          }
                        }
                      }}
                      error={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err2: any = err[2]
                          if (err2) {
                            return Boolean(err2.percentage)
                          }
                        }
                      }()}
                      helperText={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err2: any = err[2]
                          if (err2) {
                            return err2.percentage
                          }
                        }
                      }()}
                      onBlur={formikProps.handleBlur}
                      required
                      // @ts-ignore
                      onWheel={event => event.target.blur()}
                    />
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <TextField
                      fullWidth={true}
                      name={'censusMonth[2].bjr'}
                      placeholder={'Contoh: 50'}
                      label={'BJR'}
                      InputLabelProps={{ shrink: true }}
                      type={'number'}
                      defaultValue={0}
                      value={values?.censusMonth && values?.censusMonth[2]?.bjr}
                      onChange={(event) => {
                        const value = event?.target?.value as string
                        if (selectedMonth) {
                          const items = [...selectedMonth]
                          const item = { ...items[2] }
                          const item1 = { ...items[1] }
                          const item0 = { ...items[0] }
                          const item3 = { ...items[3] }
                          if (value) {
                            item.bjr = parseFloat(value)
                            item.scatter = fixedTwoNum((item.janjangPerMonth === '' ? 0 : toNumber(item.janjangPerMonth)) * ((value === '' ? 0 : parseFloat(value))))
                            item.yield = fixedTwoNum((item.janjangPerMonth === '' ? 0 : toNumber(item.janjangPerMonth) * ((value === '' ? 0 : parseFloat(value)))) / (block?.blockArea || 1))
                            items[2] = item
                            selectMonth(items)
                            setFieldValue('censusMonth', items)
                            if (block?.blockArea) {
                              if (block?.blockArea > 0) {
                                // @ts-ignore
                                // setFieldValue('bjr', fixedTwoNum(calculate((selectedMonth?.reduce((acc, {scatter}) => acc + scatter, 0)), block?.blockArea, 'devide')))
                                // @ts-ignore
                                // setFieldValue('totalTonnage', fixedTwoNum(selectedMonth?.reduce((acc, {scatter}) => acc + scatter, 0)))
                                // @ts-ignore

                                // setFieldValue('tonnagePerHectare', fixedTwoNum(calculate(values.totalTonnage, block?.blockArea, 'devide')))
                              } else {
                                // @ts-ignore
                                // setFieldValue('bjr', fixedTwoNum(calculate((selectedMonth?.reduce((acc, {scatter}) => acc + scatter, 0)), 1, 'devide')))
                                // @ts-ignore
                                // setFieldValue('totalTonnage', fixedTwoNum(selectedMonth?.reduce((acc, {scatter}) => acc + scatter, 0)))
                                // @ts-ignore
                                // setFieldValue('tonnagePerHectare', fixedTwoNum(calculate(values.totalTonnage, 1, 'devide')))
                              }
                            }
                            const totalTonaseperBlock = fixedTwoNum(Number(item.scatter || 0) + Number(item1.scatter || 0) + Number(item0.scatter || 0) + Number(item3.scatter || 0)) || 0
                            const totalJanjangperBlock = fixedTwoNum(Number(item.janjangPerMonth || 0) + Number(item1.janjangPerMonth || 0) + Number(item0.janjangPerMonth || 0) + Number(item3.janjangPerMonth || 0)) || 1
                            const totalBjrperBlock = fixedTwoNum(calculate(totalTonaseperBlock, totalJanjangperBlock, "devide"))
                            const totalTonnageperHectare = fixedTwoNum(calculate(totalTonaseperBlock, (block?.blockArea || 1), "devide")) || 0
                            setFieldValue("totalTonnage", totalTonaseperBlock)
                            setFieldValue("tonnagePerHectare", totalTonnageperHectare)
                            setFieldValue("bjr", totalBjrperBlock)
                          } else {
                            item.bjr = value
                            item.scatter = fixedTwoNum(item.janjangPerMonth === '' ? 0 : toNumber(item.janjangPerMonth)) * (value === '' ? 0 : parseFloat(value))
                            item.yield = fixedTwoNum((item.janjangPerMonth === '' ? 0 : toNumber(item.janjangPerMonth) * (value === '' ? 0 : parseFloat(value)))/ (block?.blockArea || 1))
                            items[2] = item
                            selectMonth(items)
                            setFieldValue('censusMonth', items)
                            if (block?.blockArea) {
                              if (block?.blockArea > 0) {
                                // @ts-ignore
                                // setFieldValue('bjr', fixedTwoNum(calculate((selectedMonth?.reduce((acc, {scatter}) => acc + scatter, 0)), block?.blockArea, 'devide')))
                                // @ts-ignore
                                // setFieldValue('totalTonnage', fixedTwoNum(selectedMonth?.reduce((acc, {scatter}) => acc + scatter, 0)))
                              } else {
                                // @ts-ignore
                                // setFieldValue('bjr', fixedTwoNum(calculate((selectedMonth?.reduce((acc, {scatter}) => acc + scatter, 0)), 1, 'devide')))
                                // @ts-ignore
                                // setFieldValue('totalTonnage', fixedTwoNum(selectedMonth?.reduce((acc, {scatter}) => acc + scatter, 0)))
                              }
                            }
                            const totalTonaseperBlock = fixedTwoNum(Number(item.scatter || 0) + Number(item1.scatter || 0) + Number(item0.scatter || 0) + Number(item3.scatter || 0)) || 0
                            const totalJanjangperBlock = fixedTwoNum(Number(item.janjangPerMonth || 0) + Number(item1.janjangPerMonth || 0) + Number(item0.janjangPerMonth || 0) + Number(item3.janjangPerMonth || 0)) || 1
                            const totalBjrperBlock = fixedTwoNum(calculate(totalTonaseperBlock, totalJanjangperBlock, "devide"))
                            const totalTonnageperHectare = fixedTwoNum(calculate(totalTonaseperBlock, (block?.blockArea || 1), "devide")) || 0
                            setFieldValue("totalTonnage", totalTonaseperBlock)
                            setFieldValue("tonnagePerHectare", totalTonnageperHectare)
                            setFieldValue("bjr", totalBjrperBlock)
                          }
                        }
                      }}
                      error={function () {
                        const err = formikProps?.touched?.censusMonth && errors?.censusMonth
                        if (err) {
                          const err2: any = err[2]
                          if (err2) {
                            return Boolean(err2?.bjr)
                          }
                        }
                      }()}
                      helperText={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err2: any = err[2]
                          if (err2) {
                            return err2.bjr
                          }
                        }
                      }()}
                      onBlur={formikProps.handleBlur}
                      required
                      // @ts-ignore
                      onWheel={event => event.target.blur()}
                    />
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <TextField
                      fullWidth={true}
                      name={'censusMonth[2].janjangPerMonth'}
                      label={'Total Janjang'}
                      InputLabelProps={{ shrink: true }}
                      type={"number"}
                      placeholder="Contoh: 0"
                      value={selectedMonth && selectedMonth[2].janjangPerMonth}
                      className={c.customDisable}
                      onBlur={formikProps.handleBlur}
                      error={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err2: any = err[2]
                          if (err2) {
                            return Boolean(err2.janjangPerMonth)
                          }
                        }
                      }()}
                      helperText={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err2: any = err[2]
                          if (err2) {
                            return err2.janjangPerMonth
                          }
                        }
                      }()}
                      required
                      disabled
                    />
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <TextField
                      fullWidth={true}
                      name={'censusMonth[2].scatter'}
                      label={'Total Tonase'}
                      InputLabelProps={{ shrink: true }}
                      type={"number"}
                      placeholder="Contoh: 0"
                      value={selectedMonth && selectedMonth[2].scatter}
                      className={c.customDisable}
                      onBlur={formikProps.handleBlur}
                      error={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err2: any = err[2]
                          if (err2) {
                            return Boolean(err2.scatter)
                          }
                        }
                      }()}
                      helperText={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err2: any = err[2]
                          if (err2) {
                            return err2.scatter
                          }
                        }
                      }()}
                      required
                      disabled
                    />
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <TextField
                      fullWidth={true}
                      name={'censusMonth[2].yield'}
                      placeholder="Contoh: 0"
                      label={'Yield(Ton/Ha)'}
                      InputLabelProps={{ shrink: true }}
                      type={'number'}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      value={selectedMonth && selectedMonth[2].yield}
                      className={c.customDisable}
                      error={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err2: any = err[2]
                          if (err2) {
                            return Boolean(err2.yield)
                          }
                        }
                      }()}
                      helperText={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err2: any = err[2]
                          if (err2) {
                            return err2.yield
                          }
                        }
                      }()}
                      required
                      disabled
                    />
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <TextField
                      fullWidth={true}
                      name={'censusMonth[3].month'}
                      label={'Bulan'}
                      InputLabelProps={{ shrink: true }}
                      type={"text"}
                      placeholder="Contoh: Maret"
                      value={selectedMonth && selectedMonth[3]?.month && monthList[Number(selectedMonth[3].month || 0) - 1]}
                      className={c.customDisable}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err3: any = err[3]
                          if (err3) {
                            return Boolean(err3.month)
                          }
                        }
                      }()}
                      helperText={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err3: any = err[3]
                          if (err3) {
                            return err3.month
                          }
                        }
                      }()}
                      required
                      disabled
                    />
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <TextField
                      fullWidth={true}
                      name={'censusMonth[3].percentage'}
                      label={'Persentase'}
                      InputLabelProps={{ shrink: true }}
                      type={"number"}
                      defaultValue={0}
                      placeholder="Contoh: 50"
                      value={values?.censusMonth && values?.censusMonth[3]?.percentage}
                      onChange={(event) => {
                        const value = event.target.value as string
                        if (selectedMonth) {
                          const items = [...selectedMonth];
                          const item = { ...items[3] };
                          const item1 = { ...items[1] }
                          const item2 = { ...items[2] }
                          const item0 = { ...items[0] }
                          if (value) {
                            item.percentage = parseFloat(value);
                            item.janjangPerMonth = fixedTwoNum((parseFloat(value) / 100) * (values?.totalFruitOfBlock || 0)) || 0;
                            // item.scatter = fixedTwoNum((values?.totalTonnage || 0) * (parseFloat(value) / 100)) || 0;
                            // item.scatter = ((item.bjr === '' ? 0 : toNumber(item.bjr)) * (parseFloat(value) / 100)) || 0;
                            item.scatter = fixedTwoNum((item.bjr === '' ? 0 : toNumber(item.bjr)) * (parseFloat(value) / 100) * (values?.totalFruitOfBlock || 0))
                            item.yield = fixedTwoNum((item.bjr === '' ? 0 : toNumber(item.bjr) * (parseFloat(value) / 100) * (values?.totalFruitOfBlock || 0)) / (block?.blockArea || 1))
                            items[3] = item;
                            selectMonth(items)
                            setFieldValue('censusMonth', items)
                            const totalTonaseperBlock = fixedTwoNum(Number(item.scatter || 0) + Number(item1.scatter || 0) + Number(item2.scatter || 0) + Number(item0.scatter || 0)) || 0
                            const totalJanjangperBlock = fixedTwoNum(Number(item.janjangPerMonth || 0) + Number(item1.janjangPerMonth || 0) + Number(item2.janjangPerMonth || 0) + Number(item0.janjangPerMonth || 0)) || 1
                            const totalBjrperBlock = fixedTwoNum(calculate(totalTonaseperBlock, totalJanjangperBlock, "devide"))
                            // setFieldValue("totalTonnage", totalTonaseperBlock)
                            const totalTonnageperHectare = fixedTwoNum(calculate(totalTonaseperBlock, (block?.blockArea || 1), "devide")) || 0
                            setFieldValue("totalTonnage", totalTonaseperBlock)
                            setFieldValue("tonnagePerHectare", totalTonnageperHectare)
                            setFieldValue("bjr", totalBjrperBlock)
                          } else {
                            item.percentage = value;
                            // item.scatter = ((item.bjr === '' ? 0 : toNumber(item.bjr)) * (parseFloat(value) / 100)) || 0;
                            // item.scatter = (values?.totalTonnage || 0) * (0 / 100);
                            item.janjangPerMonth = (0 * (values?.totalFruitOfBlock || 0));
                            item.scatter = fixedTwoNum((item.bjr === '' ? 0 : toNumber(item.bjr)) * (0 * (values?.totalFruitOfBlock || 0)));
                            item.yield = fixedTwoNum((item.bjr === '' ? 0 : toNumber(item.bjr) * (0 * (values?.totalFruitOfBlock || 0))) / (block?.blockArea || 1))
                            items[3] = item;
                            selectMonth(items)
                            setFieldValue('censusMonth', items)
                            const totalTonaseperBlock = fixedTwoNum(Number(item.scatter || 0) + Number(item1.scatter || 0) + Number(item2.scatter || 0) + Number(item0.scatter || 0)) || 0
                            const totalJanjangperBlock = fixedTwoNum(Number(item.janjangPerMonth || 0) + Number(item1.janjangPerMonth || 0) + Number(item2.janjangPerMonth || 0) + Number(item0.janjangPerMonth || 0)) || 1
                            const totalBjrperBlock = fixedTwoNum(calculate(totalTonaseperBlock, totalJanjangperBlock, "devide"))
                            // setFieldValue("totalTonnage", totalTonaseperBlock)
                            const totalTonnageperHectare = fixedTwoNum(calculate(totalTonaseperBlock, (block?.blockArea || 1), "devide")) || 0
                            setFieldValue("totalTonnage", totalTonaseperBlock)
                            setFieldValue("tonnagePerHectare", totalTonnageperHectare)
                            setFieldValue("bjr", totalBjrperBlock)
                          }
                        }
                      }}
                      error={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err3: any = err[3]
                          if (err3) {
                            return Boolean(err3.percentage)
                          }
                        }
                      }()}
                      helperText={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err3: any = err[3]
                          if (err3) {
                            return err3.percentage
                          }
                        }
                      }()}
                      onBlur={formikProps.handleBlur}
                      required
                      // @ts-ignore
                      onWheel={event => event.target.blur()}
                    />
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <TextField
                      fullWidth={true}
                      name={'censusMonth[3].bjr'}
                      placeholder={'Contoh: 50'}
                      label={'BJR'}
                      InputLabelProps={{ shrink: true }}
                      type={'number'}
                      defaultValue={0}
                      value={values?.censusMonth && values?.censusMonth[3]?.bjr}
                      onChange={(event) => {
                        const value = event?.target?.value as string
                        if (selectedMonth) {
                          const items = [...selectedMonth]
                          const item = { ...items[3] }
                          const item1 = { ...items[1] }
                          const item2 = { ...items[2] }
                          const item0 = { ...items[0] }
                          if (value) {
                            item.bjr = parseFloat(value)
                            item.scatter = fixedTwoNum((item.janjangPerMonth === '' ? 0 : toNumber(item.janjangPerMonth)) * ((value === '' ? 0 : parseFloat(value))))
                            item.yield = fixedTwoNum((item.janjangPerMonth === '' ? 0 : toNumber(item.janjangPerMonth) * ((value === '' ? 0 : parseFloat(value)))) / (block?.blockArea || 1))
                            items[3] = item
                            selectMonth(items)
                            setFieldValue('censusMonth', items)
                            if (block?.blockArea) {
                              if (block?.blockArea > 0) {
                                // @ts-ignore
                                // setFieldValue('bjr', fixedTwoNum(calculate((selectedMonth?.reduce((acc, {scatter}) => acc + scatter, 0)), block?.blockArea, 'devide')))
                                // @ts-ignore 
                                // setFieldValue('totalTonnage', fixedTwoNum(selectedMonth?.reduce((acc, {scatter}) => acc + scatter, 0)))
                                // @ts-ignore
                                // setFieldValue('tonnagePerHectare', fixedTwoNum(calculate(values.totalTonnage, block?.blockArea, 'devide')))
                              } else {
                                // @ts-ignore
                                // setFieldValue('bjr', fixedTwoNum(calculate((selectedMonth?.reduce((acc, {scatter}) => acc + scatter, 0)), 1, 'devide')))
                                // @ts-ignore 
                                // setFieldValue('totalTonnage', fixedTwoNum(selectedMonth?.reduce((acc, {scatter}) => acc + scatter, 0)))
                                // @ts-ignore
                                // setFieldValue('tonnagePerHectare', fixedTwoNum(calculate(values.totalTonnage, 1, 'devide')))
                              }
                              const totalTonaseperBlock = fixedTwoNum(Number(item.scatter || 0) + Number(item1.scatter || 0) + Number(item2.scatter || 0) + Number(item0.scatter || 0)) || 0
                              const totalJanjangperBlock = fixedTwoNum(Number(item.janjangPerMonth || 0) + Number(item1.janjangPerMonth || 0) + Number(item2.janjangPerMonth || 0) + Number(item0.janjangPerMonth || 0)) || 1
                              const totalBjrperBlock = fixedTwoNum(calculate(totalTonaseperBlock, totalJanjangperBlock, "devide"))
                              // setFieldValue("totalTonnage", totalTonaseperBlock)
                              const totalTonnageperHectare = fixedTwoNum(calculate(totalTonaseperBlock, (block?.blockArea || 1), "devide")) || 0
                              setFieldValue("totalTonnage", totalTonaseperBlock)
                              setFieldValue("tonnagePerHectare", totalTonnageperHectare)
                              setFieldValue("bjr", totalBjrperBlock)
                            }
                          } else {
                            item.bjr = value
                            item.scatter = fixedTwoNum(item.janjangPerMonth === '' ? 0 : toNumber(item.janjangPerMonth)) * (value === '' ? 0 : parseFloat(value))
                            item.yield = fixedTwoNum((item.janjangPerMonth === '' ? 0 : toNumber(item.janjangPerMonth) * (value === '' ? 0 : parseFloat(value)))/ (block?.blockArea || 1))
                            items[3] = item
                            selectMonth(items)
                            setFieldValue('censusMonth', items)
                            if (block?.blockArea) {
                              if (block?.blockArea > 0) {
                                // @ts-ignore
                                // setFieldValue('bjr', fixedTwoNum(calculate((selectedMonth?.reduce((acc, {scatter}) => acc + scatter, 0)), block?.blockArea, 'devide')))
                              } else {
                                // @ts-ignore
                                // setFieldValue('bjr', fixedTwoNum(calculate((selectedMonth?.reduce((acc, {scatter}) => acc + scatter, 0)), 1, 'devide')))
                              }
                            }
                          }
                        }
                      }}
                      error={function () {
                        const err = formikProps?.touched?.censusMonth && errors?.censusMonth
                        if (err) {
                          const err3: any = err[3]
                          if (err3) {
                            return Boolean(err3?.bjr)
                          }
                        }
                      }()}
                      helperText={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err3: any = err[3]
                          if (err3) {
                            return err3.bjr
                          }
                        }
                      }()}
                      onBlur={formikProps.handleBlur}
                      required
                      // @ts-ignore
                      onWheel={event => event.target.blur()}
                    />
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <TextField
                      fullWidth={true}
                      name={'censusMonth[3].janjangPerMonth'}
                      label={'Total Janjang'}
                      InputLabelProps={{ shrink: true }}
                      type={"number"}
                      placeholder="Contoh: 0"
                      value={selectedMonth && selectedMonth[3]?.janjangPerMonth}
                      className={c.customDisable}
                      onBlur={formikProps.handleBlur}
                      error={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err3: any = err[3]
                          if (err3) {
                            return Boolean(err3.janjangPerMonth)
                          }
                        }
                      }()}
                      helperText={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err3: any = err[3]
                          if (err3) {
                            return err3.janjangPerMonth
                          }
                        }
                      }()}
                      required
                      disabled
                    />
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <TextField
                      fullWidth={true}
                      name={'censusMonth[3].scatter'}
                      label={'Total Tonase'}
                      InputLabelProps={{ shrink: true }}
                      type={"number"}
                      placeholder="Contoh: 0"
                      value={selectedMonth && selectedMonth[3]?.scatter}
                      className={c.customDisable}
                      onBlur={formikProps.handleBlur}
                      error={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err3: any = err[3]
                          if (err3) {
                            return Boolean(err3.scatter)
                          }
                        }
                      }()}
                      helperText={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err3: any = err[3]
                          if (err3) {
                            return err3.scatter
                          }
                        }
                      }()}
                      required
                      disabled
                    />
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <TextField
                      fullWidth={true}
                      name={'censusMonth[3].yield'}
                      placeholder="Contoh: 0"
                      label={'Yield(Ton/Ha)'}
                      InputLabelProps={{ shrink: true }}
                      type={'number'}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      value={selectedMonth && selectedMonth[3].yield}
                      className={c.customDisable}
                      error={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err3: any = err[3]
                          if (err3) {
                            return Boolean(err3.yield)
                          }
                        }
                      }()}
                      helperText={function () {
                        const err = formikProps.touched.censusMonth && errors.censusMonth
                        if (err) {
                          const err3: any = err[3]
                          if (err3) {
                            return err3.yield
                          }
                        }
                      }()}
                      required
                      disabled
                    />
                  </Grid>
                </Grid>
                <button type={'submit'} ref={buttonRef} className={'hidden'}>Submit</button>
              </Form>
            </MainDialog>
          )
        }}
      </Formik>
      {
        statusNetwork === "Offline" ?
          <ConfirmationDialog
            title={'Periksa internet atau server anda'}
            open={error}
            variant={'error'}
            onClickOuterDialog={() => setError(false)}
          />
          :
          <ConfirmationDialog
            open={error}
            title={createError?.message || editError?.message || 'Error'}
            variant={createError?.severity || editError?.severity || 'error'}
            onClickOuterDialog={() => setError(false)}
          />
      }
      <ConfirmationDialog
        disableOuterClick
        open={success}
        variant={'success'}
        title={title + ' berhasil!'}
        onClickOuterDialog={() => setSuccess(true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick(): void | Promise<void> {
            if (props.callback) {
              props.callback()
              setSuccess(false)
              handleCloseDialog()
              return
            }
            setSuccess(false)
            handleCloseDialog()
          }
        }}
      />
    </>
  )
}

export default CreateOrEditCensusDialog