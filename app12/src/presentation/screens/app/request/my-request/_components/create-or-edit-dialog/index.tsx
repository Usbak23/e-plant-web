import { MyRequestFormData, MyRequestType, RequestTypeParamsWithEmptyValue } from "@app/model/MyRequest";
import React, { useContext, useEffect, useRef, useState } from 'react'
import MainDialog, { MainDialogProps } from '@components/main-dialog'
import { ComponentProps } from "@app/model/ComponentProps";
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import { FieldArray, Form, Formik, FormikHelpers, Field } from 'formik'
import Grid from '@mui/material/Grid'
import SelectBox from '@app/presentation/components/select-box'
import TextField from '@mui/material/TextField'
import * as Yup from 'yup'
import { useBlockList, useBlockListRequestToOptionProps } from '@domain/redux/e-plantation/block/hook'
import { useDivisionOptions } from '@domain/redux/e-plantation/division/hook'
import InputAdornment from "@mui/material/InputAdornment";
import TodayIcon from '@mui/icons-material/Today'
import LocalizationProvider from '@mui/lab/LocalizationProvider'
import AdapterDateFns from '@mui/lab/AdapterDateFns'
import MobileDatePicker from '@mui/lab/MobileDatePicker'
import { Theme } from '@mui/material/styles'
import makeStyles from '@mui/styles/makeStyles'
import { getMaxDate, months } from "@app/presentation/utils/data";
import { useRawMaterialOptionsByOrganization } from "@domain/redux/e-plantation/raw-material/hook";
import ConfirmationDialog from "@app/presentation/components/confirmation-dialog";
import CircularProgress from '@mui/material/CircularProgress'
import { useTypeRequest } from "@domain/redux/e-plantation/my-request/hook";
import { useSelector } from "react-redux";
import { RootState } from "@domain/redux/store";
import { useSubActivityOptions } from "@domain/redux/e-plantation/sub-activity/hook";
import toNumber from 'lodash/toNumber'
import { Subject } from 'rxjs'
import AutocompleteBoxed from "@app/presentation/components/autocomplete-boxed";
import { OptionProps } from "@app/model/Base";
import { debounceTime, distinctUntilChanged } from "rxjs";
import Chip from '@mui/material/Chip'
import { useItemOptions, useItemTransportOptions, useItemByCategoryOptionsItem, useTypeItemRequestOptions } from "@domain/redux/e-plantation/item/hook";
import NumberFormat from 'react-number-format';
import events from "@domain/redux/events";
import { uniq } from "lodash";
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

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
    },
    "& .MuiOutlinedInput-notchedOutline": {
      border: 'none'
    },
    backgroundColor: '#E5E5E5'
  },
  customArrow: {
    "& .MuiSvgIcon-root": {
      display: "none !important"
    },
  },
  customDisableArrow: {
    "& .MuiSvgIcon-root-MuiSelect-icon": {
      visibility: 'hidden'
    },
  }
}))

export interface CreateOrEditMyRequest extends ComponentProps {
  isEdit?: boolean
  isDetail?: boolean
  initEditValue?: MyRequestType
  openCloseState: Pick<MainDialogProps, 'openCloseState'>['openCloseState']
  callback?: () => void
  divisionId?: string
}

const CreateOrEditMyRequestDialog: React.FC<CreateOrEditMyRequest> = ({ isEdit, dispatch, router, db, isDetail, initEditValue, ...props }) => {
  const statusNetwork = networkStatus()
  const [typeItem, setTypeItem] = useState('')
  const buttonRef = useRef<HTMLButtonElement>(null)
  const c = useStyles()
  const q = router.query as { divisionId: string, dateMyRequest: string, foremanId: string, month: string, year?: string }
  const monthParam = months.indexOf(q?.month) + 1 < 10 ? `0${months.indexOf(q?.month) + 1}` : months.indexOf(q?.month) + 1
  const organizationOptions = useOrganizationOptions({})
  const loadingGetOrganization = useSelector((state: RootState) => state.ePlantation.division?.divisionsList?.loading)
  const data = db.ePlantation.division.divisionDetail?.data
  const orgId = data?.organization?.id
  const [stateDivisionId, setStateDivisionId] = React.useState('')
  const divisionOptions = useDivisionOptions({ organization: orgId })
  const loadingGetDivision = useSelector((state: RootState) => state.ePlantation?.block?.blocksList?.loading)
  const itemNameOptions = useItemOptions({ organization: orgId })
  const itemNameByTransportaionOptions = useItemTransportOptions({ organization: orgId })
  const typeOption = useTypeRequest()
  const createError = db.ePlantation.myRequest?.createStatus?.error
  const editError = db.ePlantation.myRequest?.updateStatus?.error
  const openCloseState = props.openCloseState
  const [open, setOpenDialog] = openCloseState
  const loadingGetBlockList = useSelector((state: RootState) => state.ePlantation.block.blocksList.loading)
  const title = isEdit ? 'Ubah Permintaan' : 'Tambah Permintaan'
  const submitButtonLabel = title
  const nameUser = db.user?.currentUser?.data?.name
  const [dateValue, setDateValue] = useState<any>()

  function useItemOption(type: string) {
    const items = db?.ePlantation?.item?.itemList?.data
    if (items) {
      const list = items?.filter((e) => e.typeItem === type && e.organizationId === data?.organization?.id)?.map((e) => {
        return {
          id: e.id,
          value: e.id,
          displayValue: e.name
        }
      })
      return list
    }
  }

  const initialValue: MyRequestFormData = {
    divisionId: initEditValue?.division?.id || q?.divisionId,
    blockId: initEditValue?.requestBlocks?.map((e) => e?.block?.id) || [],
    selectBlockId: '',
    subActivityId: initEditValue?.subActivity?.id || '',
    date: initEditValue?.date || null,
    dateString: initEditValue?.date || '',
    type: initEditValue?.type,
    purpose: initEditValue?.purpose || '',
    name: initEditValue?.name || '',
    qty: initEditValue?.qty,
    user: initEditValue?.user?.name || nameUser || '',
    requestOrd: initEditValue?.requestOrd,
    itemId: initEditValue?.item?.id || '',
    materialId: initEditValue?.material?.id || ''
  }
  const validationSchema = Yup.object({
    divisionId: Yup.string().required('Divisi tidak boleh kosong'),
    date: Yup.string().required('Tanggal tidak boleh kosong')?.nullable(),
    type: Yup.string().required('Tipe Permintaan tidak boleh kosong'),
    subActivityId: Yup.string().when('type', (value) => {
      if (value === 'Material' || value === 'Transportasi') {
        return Yup.string().required('Sub Aktivitas tidak boleh kosong')?.typeError('Sub Aktivitas tidak boleh kosong')
      } else {
        return Yup.string().notRequired()
      }
    }),
    itemId: Yup.string()
      .when("type", (value) => {
        if (value === 'Alat')
          return Yup.string().required('Nama Item tidak boleh kosong')?.typeError('Nama Item tidak boleh kosong')
        else if (value === 'Transportasi')
          return Yup.string().required('Nama Transportasi tidak boleh kosong')?.typeError('Nama Transportasi tidak boleh kosong')
        else {
          return Yup.string().notRequired()
        }
      }),
    qty: Yup.number().when('type', (value) => {
      if (value === 'Alat' || value === 'Transportasi' || value === 'Material') {
        return Yup.number().required('Kuantitas tidak boleh kosong')?.min(1, 'Kuantitas tidak boleh kurang dari 1')?.typeError('Kuantitas tidak boleh kosong')
      } else {
        return Yup.number().required('Jumlah tidak boleh kosong')?.min(1, 'Jumlah tidak boleh kurang dari 1')?.typeError('Jumlah tidak boleh kosong')
      }
    }),
    blockId: Yup.mixed().when('type', (value) => {
      if (value === 'Material') {
        return Yup.array().min(1, 'Pilih minimal satu blok')?.typeError('Pilih minimal satu blok')
      } else {
        return Yup.mixed().notRequired()
      }
    }),
    materialId: Yup.string()?.when('type', {
      is: 'Material',
      then: Yup.string().required('Nama Material tidak boleh kosong')?.typeError('Nama Material tidak boleh kosong'),
      otherwise: Yup.string().notRequired()
    }),
    purpose: Yup.string().required('Tujuan Permintaan tidak boleh kosong')
  })

  const [error, setError] = useState(false)
  const [success, setSuccess] = useState(false)
  const handleCloseDialog = () => {
    setOpenDialog(false)
    dispatch.ePlantation.myRequest.clearStateCreateMyRequest()
    dispatch.ePlantation.myRequest.clearStateDeleteMyRequest()
  }
  //@ts-ignore
  const handleEditMyRequest = async (values: MyRequestFormData, actions: FormikHelpers<MyRequestFormData>) => {
    try {
      const date = {
        day: values?.dateString?.split("/")[0],
        month: values?.dateString?.split("/")[1],
        year: values?.dateString?.split("/")[2]
      }
      const finalDate = `${date?.year}-${date?.month}-${date?.day}`
      const payloadEdit: MyRequestFormData = {
        divisionId: values.divisionId,
        date: initEditValue?.date,
        purpose: values.purpose
      }
      if (values.type == 'Alat') {
        payloadEdit.type = values.type
        payloadEdit.blockId = uniq(values?.blockId)
        payloadEdit.itemId = values.itemId
        payloadEdit.qty = values.qty
      } else if (values.type == 'Material') {
        payloadEdit.type = values.type
        payloadEdit.blockId = uniq(values?.blockId)
        payloadEdit.subActivityId = values.subActivityId
        payloadEdit.materialId = values.materialId
        payloadEdit.qty = values.qty
      } else if (values.type === 'Transportasi') {
        payloadEdit.type = values.type
        payloadEdit.itemId = values.itemId
        payloadEdit.blockId = uniq(values?.blockId)
        payloadEdit.qty = values.qty
        payloadEdit.subActivityId = values.subActivityId
      } else if (values.type === 'Uang Tunai') {
        payloadEdit.type = values.type
        payloadEdit.qty = values.qty
      }
      await dispatch.ePlantation.myRequest.updateMyRequest({ ...payloadEdit, id: initEditValue?.id! }).unwrap()
      setSuccess(true)
      actions.resetForm()
    } catch (e) {
      setError(true)
    }
  }

  const handleCreateMyRequest = async (values: MyRequestFormData, actions: FormikHelpers<MyRequestFormData>) => {
    try {
      const date = {
        day: values?.dateString?.split("/")[0],
        month: values?.dateString?.split("/")[1],
        year: values?.dateString?.split("/")[2]
      }
      const finalDate = `${date?.year}-${date?.month}-${date?.day}`
      const payload: MyRequestFormData = {
        divisionId: values.divisionId,
        date: values?.dateString ? finalDate : initEditValue?.date,
        purpose: values.purpose
      }
      if (values.type == 'Alat') {
        payload.type = values.type
        payload.blockId = uniq(values?.blockId)
        payload.itemId = values.itemId
        payload.qty = values.qty
      } else if (values.type == 'Material') {
        payload.type = values.type
        payload.subActivityId = values.subActivityId
        payload.blockId = uniq(values?.blockId)
        payload.materialId = values.materialId
        payload.qty = values.qty
      } else if (values.type === 'Transportasi') {
        payload.type = values.type
        payload.itemId = values.itemId
        payload.blockId = uniq(values?.blockId)
        payload.qty = values.qty
        payload.subActivityId = values.subActivityId
      } else if (values.type === 'Uang Tunai') {
        payload.type = values.type
        payload.qty = values.qty
      }
      await dispatch?.ePlantation?.myRequest?.createMyRequest(payload)?.unwrap()
      setSuccess(true)
      actions.resetForm()
    } catch (e) {
      setSuccess(false)
      setError(true)
    }
  }

  const optionSubactivity = useSubActivityOptions()
  const loadingGetSubActivis = useSelector((state: RootState) => state.ePlantation.subActivity.subActivityList.loading)
  const handleSubmit = isEdit ? handleEditMyRequest : handleCreateMyRequest
  const materialOptions = useRawMaterialOptionsByOrganization(orgId)
  const divisionId = stateDivisionId === '' ? q?.divisionId : stateDivisionId
  const blockList = useBlockList({ division: divisionId })
  const blockOptions = useBlockListRequestToOptionProps(blockList)
  const [blockQueryDebounced, setBlockQueryDebounced] = React.useState<string | null>(null)
  const [onSearchBlock$, setOnSearchBlock$] = React.useState<Subject<string> | null>(() => new Subject<string>())
  const [tapBlock, tappedBlock] = React.useState<OptionProps | null>(null)

  // const getMaxDate = (date: any) => {
  //   const month = toNumber(monthParam);
  //   const year = toNumber(q?.year);
  //   const daysInMonth = new Date(year, month, 0).getDate();
  //   const finalDate = new Date(`${month}/${daysInMonth}/${year}`)
  //   return finalDate
  // }

  useEffect(() => {
    const subscription = onSearchBlock$?.pipe(
      debounceTime(800),
      distinctUntilChanged()
    ).subscribe(setBlockQueryDebounced)
    return () => {
      setBlockQueryDebounced(null)
      setOnSearchBlock$(null)
      tappedBlock(null)
      subscription?.unsubscribe()
    }
  }, [])

  useEffect(() => {
    events.ePlantation.block.getBlockList({ code: blockQueryDebounced || '' })
  }, [blockQueryDebounced])

  useEffect(() => {
    if (initEditValue) {
      setTypeItem(initEditValue?.item?.typeItem || '')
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
        {({ values, errors, ...formikProps }) => {
          const renderComponent = () => {
            return (
              <Grid item xs={12} md={6}>
                <FieldArray
                  name={'blockId'}
                  render={(arrayHelper) => {
                    return (
                      <div>
                        <AutocompleteBoxed
                          id={'blockId'}
                          name={'blockId'}
                          options={blockOptions}
                          label={'Blok'}
                          placeholder={'Cari Blok'}
                          disabled={loadingGetBlockList}
                          loading={loadingGetBlockList}
                          clearOnBlur={true}
                          clearOnEscape={true}
                          // @ts-ignore
                          required={values.type === 'Material' ? true : false}
                          error={formikProps.touched.blockId && Boolean(errors.blockId)}
                          helperText={formikProps.touched.blockId && errors.blockId}
                          onChange={(event, values2, reason, detail) => {
                            tappedBlock(values2)
                            if (values2) {
                              arrayHelper.push(values2.id)
                            }
                          }}
                          onBlur={formikProps.handleBlur}
                          inputTextProps={{
                            onChange: (event) => {
                              onSearchBlock$?.next(event.target.value)
                            }
                          }}
                        />
                        {
                          (values.blockId && values.blockId?.length > 0) && values.blockId?.map((block, index) => {
                            return (
                              <div key={block + index} className={'hidden'}>
                                <Field name={`block.${index}`} />
                              </div>
                            )
                          })
                        }
                        <div className={'mt-2'}>
                          {
                            blockOptions?.filter((block: any) => values.blockId?.includes(block?.id))?.map((blck: any, index: any) => {
                              return (
                                <Chip
                                  className={'mr-4 mt-2'}
                                  key={blck?.id + '__' + index}
                                  size={'small'}
                                  label={blck?.displayValue}
                                  onDelete={() => {
                                    arrayHelper.remove(index)
                                    const selectedBlock = blockOptions?.filter((e) => values.blockId?.includes(e?.id))
                                    const data = selectedBlock?.filter((res: any) => res.id !== blck?.id)?.map((r: any) => r?.id)
                                    formikProps.setValues({
                                      ...values,
                                      blockId: data
                                    })
                                  }}
                                />
                              )
                            })
                          }
                        </div>
                      </div>
                    )
                  }}
                />
              </Grid>
            )
          }

          return (
            <MainDialog
              openCloseState={openCloseState}
              title={title}
              buttonRef={buttonRef}
              submitButtonLabel={submitButtonLabel}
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
                id={`${isEdit ? 'edit' : 'create'}-my-request-form`}
                aria-label={'form'}
                noValidate
              >
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      required
                      id={'organizationId'}
                      name={'organizationId'}
                      disabled
                      className={c?.customDisable}
                      onChange={formikProps.handleChange}
                      value={data?.organization?.id}
                      label={'Organisasi'}
                      options={organizationOptions}
                      placeholder="Pilih Organisasi"
                      onBlur={formikProps.handleChange}
                      endAdornment={
                        <InputAdornment position="end"
                          style={{ backgroundColor: '#E5E5E5' }}
                          sx={{
                            animationDuration: '550ms',
                          }}
                        >
                          {
                            loadingGetOrganization ?
                              <CircularProgress size={20} color={'inherit'} />
                              :
                              null
                          }
                        </InputAdornment>
                      }
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'divisionId'}
                      name={'divisionId'}
                      label={'Divisi'}
                      disabled
                      className={c?.customDisable}
                      value={values.divisionId}
                      options={divisionOptions}
                      onChange={(e) => {
                        const v = e.target.value as string
                        formikProps.setValues({
                          ...values,
                          divisionId: v
                        })
                        setStateDivisionId(v)
                      }}
                      placeholder={'Pilih Divisi'}
                      required
                      helperText={formikProps.touched.divisionId && errors.divisionId}
                      error={formikProps.touched.divisionId && Boolean(errors.divisionId)}
                      endAdornment={
                        <InputAdornment position="end"
                          style={{ backgroundColor: '#E5E5E5' }}
                          sx={{
                            animationDuration: '550ms',
                          }}
                        >
                          {
                            loadingGetOrganization ||
                              loadingGetDivision ?
                              <CircularProgress size={20} color={'inherit'} />
                              :
                              null
                          }
                        </InputAdornment>
                      }
                    />
                  </Grid>
                  <Grid item xs={12} md={12}>
                    <TextField
                      required
                      name={'userId'}
                      label={'Pengaju'}
                      type={'text'}
                      placeholder={'Contoh : Rasidi'}
                      InputLabelProps={{ shrink: true }}
                      value={values.user}
                      onChange={formikProps.handleChange}
                      className={c?.customDisable}
                      disabled
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                      <MobileDatePicker
                        label="Tanggal"
                        value={values.date}
                        inputFormat="dd/MM/yyyy"
                        minDate={new Date()}
                        //@ts-ignore
                        maxDate={getMaxDate(q?.year + '-' + monthParam)}
                        onChange={(newValue) => {
                          formikProps.setValues({
                            ...values,
                            // @ts-ignore
                            date: newValue || null,
                          })
                          setDateValue(newValue)
                        }}
                        disabled={Boolean(isEdit)}
                        renderInput={(params) => <TextField
                          {...params}
                          name="dateString"
                          placeholder={'Pilih Tanggal'}
                          helperText={
                            formikProps?.touched.date && errors.date
                          }
                          disabled={Boolean(isEdit) || Boolean(isDetail)}
                          className={(Boolean(isEdit) || Boolean(isDetail)) ? `${c.customDisable}` : ''}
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
                          onBlur={formikProps.handleChange}
                          error={
                            formikProps.touched.date && Boolean(errors.date)
                          } />}
                      />
                    </LocalizationProvider>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={"type"}
                      name={"type"}
                      label={"Tipe Permintaan"}
                      placeholder={"Pilih Tipe Permintaan"}
                      options={typeOption}
                      type={'text'}
                      value={values?.type}
                      disabled={Boolean(isEdit) || Boolean(isDetail)}
                      className={(Boolean(isEdit) || Boolean(isDetail)) ? `${c.customDisable}` : ''}
                      onChange={(e) => {
                        const v = e.target.value as RequestTypeParamsWithEmptyValue
                        const date: any = new Date(dateValue!).toJSON()?.split('T')[0]
                        const dateString: any = date?.split('-')
                        const dateValues: any = dateString ? `${dateString[2]}/${dateString[1]}/${dateString[0]}` : ''
                        if (v === '') {
                          formikProps.resetForm()
                          if (dateValue) {
                            formikProps.setFieldValue('date', dateValue)
                            formikProps.setFieldValue('dateString', dateValues)
                          }
                        } else if (v === 'Alat') {
                          formikProps.resetForm()
                          if (dateValue) {
                            formikProps.setFieldValue('date', dateValue)
                            formikProps.setFieldValue('dateString', dateValues)
                          }
                          tappedBlock(null)
                          formikProps.setFieldValue('type', v)
                          formikProps.setFieldValue('itemId', '')
                          formikProps.setFieldValue('qty', '')
                          formikProps.setFieldValue('purpose', '')
                          formikProps.setFieldValue('blockId', [])
                        }
                        else if (v === 'Material') {
                          formikProps.resetForm()
                          if (dateValue) {
                            formikProps.setFieldValue('date', dateValue)
                            formikProps.setFieldValue('dateString', dateValues)
                          }
                          tappedBlock(null)
                          formikProps.setFieldValue('type', v)
                          formikProps.setFieldValue('subActivityId', '')
                          formikProps.setFieldValue('itemId', '')
                          formikProps.setFieldValue('materialId', '')
                          formikProps.setFieldValue('qty', '')
                          formikProps.setFieldValue('purpose', '')
                          formikProps.setFieldValue('blockId', [])
                        }
                        else if (v === 'Transportasi') {
                          formikProps.resetForm()
                          if (dateValue) {
                            formikProps.setFieldValue('date', dateValue)
                            formikProps.setFieldValue('dateString', dateValues)
                          }
                          tappedBlock(null)
                          formikProps.setValues({
                            ...values,
                            type: v,
                            subActivityId: '',
                            itemId: '',
                            materialId: '',
                            blockId: [],
                            qty: '',
                            purpose: ''
                          })
                        } else if (v === 'Uang Tunai') {
                          formikProps.setValues({
                            ...values,
                            type: v,
                            qty: '',
                            purpose: ''
                          })
                        }
                      }}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.type && Boolean(errors.type)}
                      helperText={formikProps.touched.type && errors.type}
                      required
                    />
                  </Grid>
                  {
                    (values.type === "Material" || values.type === 'Transportasi') &&
                    <Grid item xs={12} md={6}>
                      <SelectBox
                        id={'subActivityId'}
                        name={'subActivityId'}
                        value={values.subActivityId}
                        onChange={formikProps.handleChange}
                        label={'Sub Aktivitas'}
                        placeholder={'Pilih Sub Aktivitas'}
                        options={optionSubactivity}
                        required
                        className={(loadingGetSubActivis === true) ? `${c.customArrow}` : ''}
                        helperText={formikProps.touched.subActivityId && errors.subActivityId}
                        onBlur={formikProps.handleChange}
                        error={formikProps.touched.subActivityId && Boolean(errors.subActivityId)}
                        endAdornment={
                          <InputAdornment position="end"
                            style={{ backgroundColor: '#E5E5E5' }}
                            sx={{
                              animationDuration: '550ms',
                            }}
                          >
                            {
                              loadingGetSubActivis ?
                                <CircularProgress color={'inherit'} size={20} className={loadingGetSubActivis === true ? `${c.customDisableArrow}` : ''} />
                                :
                                null
                            }
                          </InputAdornment>
                        }
                      />
                    </Grid>
                  }
                  {
                    values.type === 'Alat'
                    &&
                    <Grid item xs={12} md={6}>
                      <SelectBox
                        id={'itemTypeId'}
                        name={'itemTypeId'}
                        value={typeItem}
                        label={'Tipe Item'}
                        placeholder={'Pilih Tipe Item'}
                        // @ts-ignore
                        options={useTypeItemRequestOptions()}
                        onChange={(e) => {
                          const val = e.target.value as string
                          setTypeItem(val)
                          formikProps.setFieldValue('itemId', '')
                        }}
                        onBlur={formikProps.handleBlur}
                        error={formikProps.touched.itemId && Boolean(errors.itemId)}
                        helperText={formikProps.touched.itemId && errors.itemId?.replace('Nama', 'Tipe')}
                        required
                      />
                    </Grid>
                  }
                  {
                    (values.type === "Alat")
                    &&
                    renderComponent()
                  }
                  {
                    values.type === 'Material'
                    &&
                    renderComponent()
                  }
                  {
                    values.type === 'Transportasi'
                    &&
                    renderComponent()
                  }
                  {
                    values.type === 'Alat'
                    &&
                    <Grid item xs={12} md={6}>
                      <SelectBox
                        id={'itemId'}
                        name={'itemId'}
                        value={values.itemId}
                        label={'Nama Item'}
                        placeholder={'Pilih Nama Item'}
                        // @ts-ignore
                        options={useItemOption(typeItem)}
                        onChange={formikProps.handleChange}
                        onBlur={formikProps.handleBlur}
                        error={formikProps.touched.itemId && Boolean(errors.itemId)}
                        helperText={formikProps.touched.itemId && errors.itemId}
                        required
                      />
                    </Grid>
                  }
                  {
                    values.type === 'Material' &&
                    <Grid item xs={12} md={6}>
                      <SelectBox
                        id={'materialId'}
                        name={'materialId'}
                        value={values.materialId}
                        options={materialOptions}
                        className={loadingGetOrganization === true ? `${c.customArrow}` : ''}
                        label={'Nama Material'}
                        placeholder={'Pilih Nama Material'}
                        onChange={formikProps.handleChange}
                        onBlur={formikProps.handleBlur}
                        error={formikProps.touched.materialId && Boolean(errors.materialId)}
                        helperText={formikProps.touched.materialId && errors.materialId}
                        required
                        endAdornment={
                          <InputAdornment position="end">
                            {
                              loadingGetOrganization ?
                                <CircularProgress size={20} color="inherit" className={loadingGetOrganization === true ? `${c.customDisableArrow}` : ''} />
                                :
                                null
                            }
                          </InputAdornment>
                        }
                      />
                      {values?.materialId &&
                        <small>Stok saat ini : {materialOptions?.find((r) => r?.id === values.materialId)?.qty}</small>
                      }
                    </Grid>
                  }
                  {
                    values.type === 'Transportasi' &&
                    <Grid item xs={12} md={6}>
                      <SelectBox
                        id={'itemId'}
                        name={'itemId'}
                        label={'Nama Transportasi'}
                        placeholder={'Pilih Nama Transportasi'}
                        value={values.itemId}
                        // @ts-ignore
                        options={itemNameByTransportaionOptions}
                        onChange={formikProps.handleChange}
                        onBlur={formikProps.handleBlur}
                        error={formikProps.touched.itemId && Boolean(errors.itemId)}
                        helperText={formikProps.touched.itemId && errors.itemId}
                        required
                      />
                    </Grid>
                  }
                  {
                    (values.type === 'Alat' || values.type === 'Material' || values.type === 'Transportasi')
                    &&
                    <Grid item xs={12} md={6}>
                      <TextField
                        id="qty"
                        name="qty"
                        type="number"
                        value={values.qty}
                        placeholder={`Contoh: 2`}
                        label={`Kuantitas`}
                        onChange={formikProps.handleChange}
                        InputLabelProps={{ shrink: true }}
                        onBlur={formikProps.handleBlur}
                        error={formikProps.touched.qty && Boolean(errors.qty)}
                        helperText={formikProps.touched.qty && errors.qty}
                        required
                        // @ts-ignore
                        onWheel={event => event.target.blur()}
                      />
                    </Grid>
                  }
                  {
                    values.type === 'Uang Tunai'
                    &&
                    <Grid item xs={12} md={6}>
                      <NumberFormat
                        customInput={TextField}
                        variant="outlined"
                        id={'qty'}
                        name={'qty'}
                        prefix="Rp. "
                        allowNegative={false}
                        value={values?.qty}
                        decimalSeparator=","
                        thousandSeparator="."
                        label={'Jumlah'}
                        InputLabelProps={{ shrink: true }}
                        decimalScale={2}
                        isNumericString={true}
                        autoComplete="off"
                        placeholder={"Contoh Rp.15.000"}
                        onValueChange={val => formikProps.setFieldValue('qty', val.value)}
                        onBlur={formikProps.handleBlur}
                        error={formikProps.touched.qty && Boolean(errors.qty)}
                        helperText={formikProps.touched.qty && errors.qty}
                        required
                      />
                    </Grid>

                  }
                  {
                    values.type === 'Uang Tunai'
                    &&
                    <Grid item xs={12} md={6} />
                  }
                  {
                    (values.type === 'Alat' || values.type === 'Material' || values.type === 'Transportasi' || values.type === 'Uang Tunai')
                    &&
                    <Grid item xs={12} md={12}>
                      <TextField
                        required
                        name={'purpose'}
                        label={'Tujuan Permintaan'}
                        type={'text'}
                        multiline
                        placeholder={'Contoh : Mengikuti SOP perusahaan dalam melakukan pekerjaan lapangan menggunakan helm keselamatan'}
                        InputLabelProps={{ shrink: true }}
                        value={values.purpose}
                        onChange={formikProps.handleChange}
                        error={formikProps.touched.purpose && Boolean(errors.purpose)}
                        helperText={formikProps.touched.purpose && errors.purpose}
                      />
                    </Grid>
                  }
                </Grid>
                <button type={'submit'} ref={buttonRef} className={'hidden'}>Submit</button>
              </Form>
            </MainDialog>
          )
        }}
      </Formik>
      {statusNetwork === 'Offline' ?
        <ConfirmationDialog
          open={error}
          title={'Periksa internet atau server anda'}
          variant={createError?.severity || editError?.severity || 'error'}
          onClickOuterDialog={() => setError(false)}
          primaryButtonProps={{
            label: 'Ok',
            onClick: () => {
              setError(false)
              if ((createError?.code === 403 || editError?.code === 403) || (createError?.message === "you're not allowed to access" || editError?.message === "you're not allowed to access")) {
                router?.replace("/404")
              }
            }
          }}
        />
        :
        <ConfirmationDialog
          open={error}
          title={createError?.message || editError?.message || 'Error'}
          variant={createError?.severity || editError?.severity || 'error'}
          onClickOuterDialog={() => setError(false)}
          primaryButtonProps={{
            label: 'Ok',
            onClick: () => {
              setError(false)
              if ((createError?.code === 403 || editError?.code === 403) || (createError?.message === "you're not allowed to access" || editError?.message === "you're not allowed to access")) {
                router?.replace("/404")
              }
            }
          }}
        />
      }
      <ConfirmationDialog
        open={success}
        title={title + ' berhasil!'}
        variant={'success'}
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

export default CreateOrEditMyRequestDialog