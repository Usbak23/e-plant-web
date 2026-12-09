import React, { Fragment, useState } from 'react'
import * as Yup from 'yup'
import { DailyBaseRawatDetailType, BaseEmployeeWagesThirdVersionDetailType } from "@app/model/BaseAndNorm";
import { ComponentProps } from "@app/model/ComponentProps";
import MainDialog, { MainDialogProps } from "@app/presentation/components/main-dialog";
import { useContext, useRef } from "react";
import WagesTableContextThirdVersion, { WagesTableContextThirdVersionType } from "../../contextV3";
import { Theme } from '@mui/material/styles'
import { makeStyles } from '@mui/styles'
import { Formik, Form, FormikHelpers } from 'formik';
import { CircularProgress, Grid } from '@mui/material';
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook';
import TextField from "@mui/material/TextField";
import { useDivisionOptions } from '@domain/redux/e-plantation/division/hook';
import NumberFormat from 'react-number-format';
import { useBJRStaticType } from '@domain/redux/e-plantation/base-and-norm/hook';
import { v4 as uuidv4 } from 'uuid';


const useStyles = makeStyles(() => ({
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

export interface CreateOrEditBasisHarianRawatProps extends ComponentProps {
  isPanen?: boolean
  rowIndex?: number
  isEdit?: boolean
  isDetail?: boolean
  initEditValue: DailyBaseRawatDetailType[]
  setOnUpdateDailyRawat: (params: DailyBaseRawatDetailType[]) => void
  openCloseState: MainDialogProps['openCloseState']
  callback: () => void
}

// Type for createData Initialize
export interface InitializeDataType {
  id?: string
  wages?: number
}

const CreateOrEditBasisHarianRawat: React.FC<CreateOrEditBasisHarianRawatProps> = ({ initEditValue, openCloseState, isEdit, ...props }) => {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [open, setOpenDialog] = openCloseState


  const initialValue: InitializeDataType = {
    id: initEditValue[0]?.id || '',
    wages: initEditValue[0]?.wages || 0
  }

  const validationSchema = Yup.object({
    wages: Yup.number().required('Wajib diisi')
  })

  const handleEditOrCreate = async (values: InitializeDataType) => {
    try {
      if (initEditValue[0]?.id == initEditValue[0]?.idLocal && (!initEditValue[0]?.id && !initEditValue[0]?.idLocal)) {
        const generatedId = uuidv4()
        const p: DailyBaseRawatDetailType = {
          id: generatedId,
          idLocal: generatedId,
          wages: values.wages
        }
        props.setOnUpdateDailyRawat && props.setOnUpdateDailyRawat([p])
      } else {
        const p: DailyBaseRawatDetailType = {
          id: initEditValue[0]?.id || '',
          idLocal: initEditValue[0]?.idLocal || '',
          wages: values.wages
        }
        props.setOnUpdateDailyRawat && props.setOnUpdateDailyRawat([p])
      }


      setOpenDialog(false)
    } catch (e) {
      console.log('Err:', e)
    }
  }


  const handleSubmit = handleEditOrCreate
  const title = isEdit ? 'Ubah Harian Rawat' : 'Tambah Harian Rawat'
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
                }
              }}
              submitButtonProps={{
                disabled: formikProps.isSubmitting,
                startIcon: formikProps.isSubmitting ? <CircularProgress size={20} /> : <></>
              }}
            >
              <Form
                id={`${isEdit ? 'edit' : 'create'}-basis-harian-rawat`} aria-label={'form'} noValidate
              >
                <Grid container spacing={3} className={'mb-2 mt-1'}>
                  <Grid item xs={12} md={12}>
                    <NumberFormat
                      allowNegative={false}
                      customInput={TextField}
                      id={'wages'}
                      name={'wages'}
                      value={values.wages}
                      decimalSeparator=","
                      thousandSeparator="."
                      label={'Upah Harian Minimum (Rp/HK)'}
                      prefix={"Rp. "}
                      InputLabelProps={{ shrink: true }}
                      decimalScale={2}
                      isNumericString={true}
                      autoComplete="off"
                      placeholder={"Contoh : 3"}
                      onBlur={formikProps.handleBlur}
                      onValueChange={val => {
                        formikProps?.setFieldValue(`wages`, val?.floatValue || 0)
                      }}
                      error={formikProps.touched.wages && Boolean(errors.wages)}
                      helperText={formikProps.touched.wages && errors.wages}
                      required
                    />
                  </Grid>
                  <Grid container spacing={2}></Grid>
                </Grid>
                <button type={'submit'} ref={buttonRef} className={'hidden'}>Submit</button>
              </Form>
            </MainDialog>
          )
        }}
      </Formik >

    </Fragment >
  )
}

export default CreateOrEditBasisHarianRawat