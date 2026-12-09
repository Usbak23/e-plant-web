import React, { Fragment, useState } from 'react'
import * as Yup from 'yup'
import { BorongBaseRawat, BoronganBaseRawatDetailType, } from "@app/model/BaseAndNorm";
import { ComponentProps } from "@app/model/ComponentProps";
import MainDialog, { MainDialogProps } from "@app/presentation/components/main-dialog";
import { useContext, useRef } from "react";
import WagesTableContextThirdVersion, { WagesTableContextThirdVersionType } from "../../contextV3";
import { Theme } from '@mui/material/styles'
import { makeStyles } from '@mui/styles'
import { Formik, Form, FormikHelpers } from 'formik';
import { CircularProgress, Grid, Typography } from '@mui/material';
import SelectBox from '@app/presentation/components/select-box';
import TextField from "@mui/material/TextField";
import NumberFormat from 'react-number-format';
import { v4 as uuidv4 } from 'uuid';
import { SubActivity } from '@domain/services/e-plantation/SubActivity';
import { StandardType } from '@app/model/Base';
import { useSubActivityOptionsByCategory2 } from '@domain/redux/e-plantation/sub-activity/hook';
import { useUomOptions } from '@domain/redux/e-plantation/master/hook';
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

export interface CreateOrEditBasisBoronganRawatProps extends ComponentProps {
  isPanen?: boolean
  rowIndex?: number
  isEdit?: boolean
  isDetail?: boolean
  initEditValue?: BoronganBaseRawatDetailType
  openCloseState: MainDialogProps['openCloseState']
  callback: () => void,
  listOfUpahBasisBoronganRawat?: BoronganBaseRawatDetailType[]
  setListOfUpahBasisBoronganRawat: (params: BoronganBaseRawatDetailType[]) => void
}

// Type for createData Initialize
export interface InitializeDataType {
  maintenanceCost?: number
  subActivity?: SubActivity
  subActivityId?: string
  uom?: StandardType
  uomId?: StandardType['id']
  boronganBaseRawat?: BoronganBaseRawatDetailType[]
}

const CreateOrEditBasisBoronganRawat: React.FC<CreateOrEditBasisBoronganRawatProps> = ({ initEditValue, openCloseState, isEdit, ...props }) => {
  const c = useStyles()
  const q = props?.router?.query as { organizationId: string, year: string }
  const buttonRef = useRef<HTMLButtonElement>(null)
  const contextv3 = useContext<WagesTableContextThirdVersionType>(WagesTableContextThirdVersion)
  const [open, setOpenDialog] = openCloseState
  const subActivityList = props.db.ePlantation.subActivity.subActivityList.data
  const [containsErrors, setContainsErrors] = useState<boolean | undefined>(undefined)

  const uomList = props.db?.ePlantation?.master?.uom?.data
  const DailyBaseBoronganRawat = initEditValue && [{
    subActivity: initEditValue?.subActivity,
    uom: initEditValue?.uom,
    uomId: initEditValue?.uomId || initEditValue?.uom?.id,
    subActivityId: initEditValue?.subActivityId || initEditValue?.subActivity?.id,
    maintenanceCost: initEditValue?.maintenanceCost
  }]

  const initialValue: InitializeDataType = {
    maintenanceCost: initEditValue?.maintenanceCost,
    uomId: initEditValue?.uomId || initEditValue?.uom?.id,
    subActivityId: initEditValue?.subActivityId || initEditValue?.subActivity?.id,
    boronganBaseRawat: DailyBaseBoronganRawat || [],
  }

  const validationSchema = Yup.object({
    maintenanceCost: Yup.number().required('Biaya Rawat/Satuan tidak boleh kosong'),
    subActivity: Yup.mixed().notRequired(),
    subActivityId: Yup.string().required('Sub Aktivitas tidak boleh kosong'),
    uom: Yup.mixed().notRequired(),
    uomId: Yup.string().required('Satuan tidak boleh kosong'),
    boronganBaseRawat: Yup.array().of(
      Yup.object().shape({
        subActivity: Yup.mixed().notRequired(),
        subActivityId: Yup.string().required('Sub-Aktivitas tidak boleh kosong'),
        uom: Yup.mixed().notRequired(),
        uomId: Yup.string().required('Satuan tidak boleh kosong'),
        maintenanceCost: Yup.number().required('Biaya Rawat/Satuan tidak boleh kosong')
      })
    ).required('Upah Borongan Rawat tidak boleh kosong')
  })

  const handleEdit = async (values: InitializeDataType, actions: FormikHelpers<InitializeDataType>) => {
    try {
      const isDuplicate = checkIsAnotherSubAktivitasIsAlreadyUsed(values?.subActivityId || '', initEditValue?.id)
      if (isDuplicate) {
        setContainsErrors(true)
        return
      }
      const payloadEdit: BoronganBaseRawatDetailType = {
        id: initEditValue?.id,
        idLocal: initEditValue?.idLocal,
        subActivityId: values.subActivityId,
        subActivity: subActivityList?.find(sub => sub.id == values.subActivityId),
        uomId: initialValue?.uomId == values.uomId ? initEditValue?.uomId : values.uomId,
        uom: {
          //@ts-ignore
          id: initialValue?.uomId == values.uomId ? initEditValue?.uom?.id : values?.uom?.id,
          //@ts-ignore
          name: initialValue?.uomId == values.uomId ? initEditValue?.uom?.name : values?.uom?.displayValue
        },
        maintenanceCost: values.maintenanceCost,
        deletedAt: initEditValue?.deletedAt
      }

      const dataList = (props.listOfUpahBasisBoronganRawat || [])?.find((e) => e?.id == payloadEdit?.id)

      // @ts-ignore
      const newData = Object.assign({ ...dataList }, payloadEdit)
      const filtered = (props.listOfUpahBasisBoronganRawat || []).map(m => {
        if (m.id == payloadEdit?.id) {
          return { ...newData }
        }
        return { ...m }
      })
      props.setListOfUpahBasisBoronganRawat(filtered)
      setOpenDialog(false)
      actions.resetForm()
    } catch (err) {
      console.log('handleEdit().rawatTab: ', err)
    }
  }

  const checkIsAnotherSubAktivitasIsAlreadyUsed = (subActId: string, id?: string) => {
    const list = contextv3?.state?.params?.rawat?.boronganBaseRawat || []
    for (let i = 0; i < list.length; i++) {
      if ((list[i].subActivityId == subActId || list[i].subActivity?.id == subActId) && !Boolean(list[i].deletedAt)) {
        if (id) {
          return id != list[i].id
        }
        return true
      }
    }
    return false
  }

  const handleCreate = async (values: InitializeDataType, actions: FormikHelpers<InitializeDataType>) => {
    try {

      const isDuplicate = checkIsAnotherSubAktivitasIsAlreadyUsed(values?.subActivityId || '')
      if (isDuplicate) {
        setContainsErrors(true)
        return
      }

      const generatedId = uuidv4()
      const payloadCreate: BoronganBaseRawatDetailType = {
        id: generatedId,
        idLocal: generatedId,
        subActivityId: values.subActivityId,
        subActivity: subActivityList?.find(sub => sub.id == values.subActivityId),
        uomId: values.uomId,
        uom: {
          id: values?.uom?.id || '',
          //@ts-ignore
          name: values?.uom?.displayValue || ''
        },
        maintenanceCost: values.maintenanceCost
      }

      props.setListOfUpahBasisBoronganRawat([
        ...props?.listOfUpahBasisBoronganRawat || [],
        { ...payloadCreate }
      ])

      setOpenDialog(false)
      actions.resetForm()
    } catch (err) {
      console.log('handleCreate().boronganRawat:', err)
    }
  }

  const handleSubmit = isEdit ? handleEdit : handleCreate
  const title = isEdit ? 'Ubah Basis Borongan' : 'Tambah Basis Borongan'
  const submitButtonLabel = title
  const optionSubactivity = useSubActivityOptionsByCategory2('Rawat')
  const uomOptions = useUomOptions()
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
                id={`${isEdit ? 'edit' : 'create'}-upah-borongan-rawat`} aria-label={'form'} noValidate
              >
                <Grid container spacing={3} className={'mb-2 mt-1'}>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'subActivityId'}
                      name={'subActivityId'}
                      onChange={(event) => {
                        const v = event.target?.value as string
                        formikProps.setFieldValue('subActivityId', v)
                        const subActivityData = subActivityList?.find((e) => e?.id === v)
                        formikProps.setFieldValue('subActivity', subActivityData)
                      }}
                      value={values.subActivityId}
                      label="Sub Aktivitas"
                      options={optionSubactivity}
                      placeholder='Pilih Sub Aktivitas'
                      error={formikProps.touched.subActivityId && Boolean(errors.subActivityId)}
                      helperText={formikProps.touched.subActivityId && errors.subActivityId}
                      required
                      onBlur={formikProps.handleBlur}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'uomId'}
                      name={'uomId'}
                      onChange={(event) => {
                        const v = event.target?.value as string
                        formikProps.setFieldValue('uomId', v)
                        const uomData = uomOptions?.find((e) => e?.id === v)
                        formikProps.setFieldValue('uom', uomData)
                      }}
                      value={values.uomId}
                      label="Satuan"
                      options={uomOptions}
                      placeholder='Pilih Satuan'
                      error={formikProps.touched.uomId && Boolean(errors.uomId)}
                      helperText={formikProps.touched.uomId && errors.uomId}
                      required
                      onBlur={formikProps.handleBlur}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <NumberFormat
                      allowNegative={false}
                      customInput={TextField}
                      id={`maintenanceCost`}
                      name={`maintenanceCost`}
                      value={values.maintenanceCost}
                      decimalSeparator=","
                      thousandSeparator="."
                      label={'Biaya Rawat/Satuan'}
                      prefix={"Rp. "}
                      InputLabelProps={{ shrink: true }}
                      decimalScale={2}
                      isNumericString={true}
                      autoComplete="off"
                      placeholder={"Contoh : 3"}
                      onValueChange={val => {
                        formikProps?.setFieldValue(`maintenanceCost`, val?.floatValue)
                      }}
                      helperText={(formikProps.touched.maintenanceCost ? formikProps.touched.maintenanceCost : formikProps.submitCount > 0) && errors.maintenanceCost}
                      error={(formikProps.touched.maintenanceCost ? formikProps.touched.maintenanceCost : formikProps.submitCount > 0) && Boolean(errors.maintenanceCost)}
                      onBlur={formikProps.handleBlur}
                      required
                    />
                  </Grid>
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
        title={'Terdapat data dengan sub-aktivitas yang sama'}
        message={'Sudah ada data dengan sub-aktivitas yang sama. Lihat tabel dan edit jika ingin melakukan perubahan'}
        onClickOuterDialog={() => {
          setContainsErrors(undefined)
        }}
        primaryButtonProps={{
          label: 'Mengerti',
          onClick: () => {
            setContainsErrors(undefined)
          }
        }}
      />
    </Fragment >
  )
}

export default CreateOrEditBasisBoronganRawat