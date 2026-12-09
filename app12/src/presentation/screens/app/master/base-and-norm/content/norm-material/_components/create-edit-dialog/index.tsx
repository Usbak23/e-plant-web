import React, {
  useRef, useContext, useState
} from 'react';
import { NormMaterialDetailType, NormMaterialFormData } from '@app/model/BaseAndNorm'
import { ComponentProps } from '@app/model/ComponentProps'
import MainDialog, { MainDialogProps } from '@app/presentation/components/main-dialog';
import { makeStyles } from '@mui/styles';
import { Form, Formik, FormikHelpers } from 'formik'
import Grid from '@mui/material/Grid'
import * as Yup from 'yup'
import SelectBox from '@app/presentation/components/select-box';
import CircularProgress from '@mui/material/CircularProgress'
import BaseAndNormTableContext, { BaseAndNormTableContextType } from '../../../../context';
import { useRawMaterialOptionsByOrganizationAndType } from '@domain/redux/e-plantation/raw-material/hook';
import { useUomOptions } from '@domain/redux/e-plantation/master/hook';
import TextField from '@mui/material/TextField';
import NumberFormat from "react-number-format"
import ConfirmationDialog from '@components/confirmation-dialog'
import { HTTPErrorType } from '@app/model/ResponseType'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'


export interface CreateOrEditNomrMaterialType extends ComponentProps {
  isEdit?: boolean
  isDetail?: boolean
  initEditValue?: NormMaterialDetailType
  openCloseState: Pick<MainDialogProps, 'openCloseState'>['openCloseState']
  callback?: () => void
}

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
}))

const CreateOrEditNormMaterial: React.FC<CreateOrEditNomrMaterialType> = ({ db, dispatch, isEdit, isDetail, initEditValue, ...props }) => {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const classes = useStyles()
  const statusNetwork = networkStatus()
  const openCloseState = props.openCloseState
  const [open, setOpenDialog] = openCloseState
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState(false)
  const context = useContext<BaseAndNormTableContextType>(BaseAndNormTableContext)
  const q = props.router.query as { organizationId: string, year: string }
  const optionMaterials = useRawMaterialOptionsByOrganizationAndType(q?.organizationId, context?.state?.params?.typeMaterial)
  const optionUom = useUomOptions()
  const initialValues: NormMaterialFormData = {
    rawMaterialId: initEditValue?.rawMaterial?.id || '',
    uomId: initEditValue?.rawMaterial?.uom?.id || '',
    qty: initEditValue?.qty,
    price: initEditValue?.price,
    unit: initEditValue?.unit,
    unitPokok: initEditValue?.unitPokok
  }
  const validationSchemaPupukMaterial = Yup.object({
    rawMaterialId: Yup.string().required('Material tidak boleh kosong'),
    uomId: Yup.string().required('Satuan tidak boleh kosong'),
    qty: Yup.number().moreThan(0, 'Unit/Ha minimal 1').required('Unit/Ha tidak boleh kosong').typeError('Unit/Ha tidak boleh kosong'),
    price: Yup.number().moreThan(0, 'Harga/Unit minimal 1').required('Harga/Unit tidak boleh kosong').typeError('Harga/Unit tidak boleh kosong'),
    unit: Yup.number().moreThan(0, 'Until/Unit minimal 1').required('Until/unit tidak boleh kosong').typeError('Until/Unit tidak boleh kosong'),
    unitPokok: Yup.number().moreThan(0, 'Unit/Pokok tidak boleh kosong').required('Unit/Pokok tidak boleh kosong').typeError('Unit/Pokok minimal 1'),
  })

  const validationSchemaNonPupukMaterial = Yup.object().shape({
    rawMaterialId: Yup.string().required('Material tidak boleh kosong'),
    uomId: Yup.string().required('Satuan tidak boleh kosong'),
    qty: Yup.number()
      .typeError("Unit/Ha tidak boleh kosong")
      .required("Unit/Ha tidak boleh kosong")
      .moreThan(0, "Unit/Ha minimal 1"),
    price: Yup.number()
      .typeError("Harga/Unit tidak boleh kosong")
      .required("Harga/Unit tidak boleh kosong")
      .moreThan(0, "Harga/Unit minimal 1"),
  });

  const handleEditNormMaterial = async (values: NormMaterialFormData, actions: FormikHelpers<NormMaterialFormData>) => {
    try {
      const payloadCreate = {
        organizationId: q?.organizationId,
        year: q?.year
      }
      const finalPayloadCreate = Object.assign(payloadCreate, values)
      await dispatch.ePlantation.baseAndNorm.updateNormMaterial({ id: initEditValue?.id!, ...finalPayloadCreate }).unwrap()
      setSuccess(true)
      actions.resetForm()
    } catch (e) {
      setError(true)
    }
  }

  const handleCreateNormMaterial = async (values: NormMaterialFormData, actions: FormikHelpers<NormMaterialFormData>) => {
    try {
      const payloadCreate = {
        organizationId: q?.organizationId,
        year: q?.year
      }
      const finalPayloadCreate = Object.assign(payloadCreate, values)
      await dispatch.ePlantation.baseAndNorm.createNormMaterial(finalPayloadCreate).unwrap()
      setSuccess(true)
      actions.resetForm()
    } catch (e) {
      setError(true)
    }
  }

  const handleSubmit = isEdit ? handleEditNormMaterial : handleCreateNormMaterial
  const title = isEdit ? 'Ubah Norma Material' : 'Tambah Norma Material'
  const submitButtonLabel = title
  const handleCloseDialog = () => {
    setOpenDialog(false)
    dispatch.ePlantation.baseAndNorm.clearStateCreateNormMaterial()
    dispatch.ePlantation.baseAndNorm.clearStateUpdateNormMaterial()
  }

  const createError = db.ePlantation.baseAndNorm.createNormMaterial.error as HTTPErrorType
  const updateError = db.ePlantation.baseAndNorm.updateNormMaterial.error as HTTPErrorType

  return (
    <>
      <Formik
        initialValues={initialValues}
        onSubmit={handleSubmit}
        validationSchema={context.state.params?.typeMaterial === 'Pupuk' ? validationSchemaPupukMaterial : validationSchemaNonPupukMaterial}
        enableReinitialize
      >
        {
          ({ values, errors, ...formikProps }) => {
            return (
              <MainDialog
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
                  id={`${isEdit ? 'edit' : 'create'}-base-and-norm-material-form`}
                  aria-label={'form'}
                  noValidate
                >
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                      <SelectBox
                        id={'rawMaterialId'}
                        name={'rawMaterialId'}
                        onChange={(e) => {
                          formikProps.handleChange(e)
                          const valMaterialId = e?.target?.value as string
                          // @ts-ignore
                          const valUomId = optionMaterials?.filter(r => r?.id === valMaterialId)?.map(r => r?.uomId).toString()
                          formikProps.setFieldValue('rawMaterialList', valMaterialId)
                          formikProps.setFieldValue('uomId', valUomId)
                        }}
                        onSelect={formikProps.handleChange}
                        label={'Material'}
                        onBlur={formikProps.handleBlur}
                        value={values.rawMaterialId}
                        // @ts-ignore
                        options={optionMaterials}
                        placeholder={'Pilih Material'}
                        error={formikProps.touched.rawMaterialId && Boolean(errors.rawMaterialId)}
                        helperText={formikProps.touched.rawMaterialId && errors.rawMaterialId}
                        required
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <SelectBox
                        id={'uomId'}
                        name={'uomId'}
                        className={classes.customDisable}
                        onChange={formikProps.handleChange}
                        onBlur={formikProps.handleBlur}
                        value={values?.uomId}
                        label={'Satuan'}
                        options={optionUom}
                        placeholder={'Satuan'}
                        error={formikProps.touched.uomId && Boolean(errors.uomId)}
                        helperText={formikProps.touched.uomId && errors.uomId}
                        required
                        disabled
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth={true}
                        id={`qty`}
                        name={`qty`}
                        label={'Unit/Ha'}
                        InputLabelProps={{ shrink: true }}
                        type={"number"}
                        placeholder={"Contoh : 3"}
                        value={values?.qty}
                        onChange={formikProps.handleChange}
                        onBlur={formikProps.handleBlur}
                        required
                        error={formikProps.touched.qty && Boolean(errors.qty)}
                        helperText={formikProps.touched.qty && errors.qty}
                        // @ts-ignore
                        onWheel={event => event.target.blur()}
                      />
                    </Grid>
                    {
                      context?.state?.params?.typeMaterial === 'Pupuk' &&
                      <React.Fragment>
                        <Grid item xs={12} md={6}>
                          <TextField
                            fullWidth={true}
                            id={`unitPokok`}
                            name={`unitPokok`}
                            label={'Unit/Pokok'}
                            InputLabelProps={{ shrink: true }}
                            type={"number"}
                            inputProps={{ inputMode: 'numeric', pattern: "[0-9]*" }}
                            placeholder={"Contoh : 3"}
                            value={values?.unitPokok}
                            onChange={formikProps.handleChange}
                            onBlur={formikProps.handleBlur}
                            required
                            error={formikProps.touched.unitPokok && Boolean(errors.unitPokok)}
                            helperText={formikProps.touched.unitPokok && errors.unitPokok}
                            // @ts-ignore
                            onWheel={event => event.target.blur()}
                          />
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <TextField
                            fullWidth={true}
                            id={`unit`}
                            name={`unit`}
                            label={'Until/unit'}
                            InputLabelProps={{ shrink: true }}
                            type={"number"}
                            inputProps={{ inputMode: 'numeric', pattern: "[0-9]*" }}
                            placeholder={"Contoh : 3"}
                            value={values?.unit}
                            onChange={formikProps.handleChange}
                            onBlur={formikProps.handleBlur}
                            required
                            error={formikProps.touched.unit && Boolean(errors.unit)}
                            helperText={formikProps.touched.unit && errors.unit}
                            // @ts-ignore
                            onWheel={event => event.target.blur()}
                          />
                        </Grid>
                      </React.Fragment>
                    }
                    <Grid item xs={12} md={6}>
                      <NumberFormat
                        customInput={TextField}
                        variant="outlined"
                        id={'price'}
                        name={'price'}
                        prefix="Rp. "
                        value={values.price}
                        decimalSeparator=","
                        thousandSeparator="."
                        label={'Harga/Unit'}
                        InputLabelProps={{ shrink: true }}
                        decimalScale={2}
                        isNumericString={true}
                        autoComplete="off"
                        placeholder={"Contoh Rp.15.000"}
                        onValueChange={val => formikProps.setFieldValue('price', val.floatValue)}
                        onBlur={formikProps.handleBlur}
                        error={formikProps.touched.price && Boolean(errors.price)}
                        helperText={formikProps.touched.price && errors.price}
                        required
                      />
                    </Grid>
                  </Grid>
                  <button type={'submit'} ref={buttonRef} className={'hidden'}>Submit</button>
                </Form>
              </MainDialog>
            )
          }
        }
      </Formik>
      {

        statusNetwork === "Offline" ?
          <ConfirmationDialog
            title={'Periksa internet atau server anda'}
            open={error}
            variant={createError?.severity || updateError?.severity || 'error'}
            onClickOuterDialog={() => setError(true)}
            primaryButtonProps={{
              label: 'Ok',
              onClick: () => {
                setError(false)
                if ((createError?.code === 403 || updateError?.code === 403) || (createError?.message === "you're not allowed to access" || updateError?.message === "you're not allowed to access")) {
                  props?.router?.replace("/404")
                }
              }
            }}
          />
          :
          <ConfirmationDialog
            open={error}
            title={createError?.message || updateError?.message || 'Error'}
            variant={createError?.severity || updateError?.severity || 'error'}
            onClickOuterDialog={() => setError(true)}
            primaryButtonProps={{
              label: 'Ok',
              onClick: () => {
                setError(false)
                if ((createError?.code === 403 || updateError?.code === 403) || (createError?.message === "you're not allowed to access" || updateError?.message === "you're not allowed to access")) {
                  props?.router?.replace("/404")
                }
              }
            }}
          />
      }
      <ConfirmationDialog
        disableOuterClick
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


export default CreateOrEditNormMaterial


