
import { ComponentProps } from '@app/model/ComponentProps'
import MainDialog, { MainDialogProps } from '@components/main-dialog'
import { Grid, CircularProgress, Alert } from '@mui/material'
import React, { useRef, useState } from 'react'
import * as Yup from 'yup'
import ConfirmationDialog from '@components/confirmation-dialog'
import { HTTPErrorType } from '@app/model/ResponseType'
import { RkhTakeCareFormData, RkhTakeCareType } from '@app/model/RkhTakeCare'
import Stepper from '@mui/material/Stepper'
import Step from '@mui/material/Step'
import StepLabel from '@mui/material/StepLabel'
import { Form, Formik, FormikHelpers, FormikProps } from 'formik'
import RkhTakeCare from './RkhTakeCare'
import RkhMaterial from './RkhMaterial'
import { UpdateFormType } from '@app/model/Base'
import toNumber from 'lodash/toNumber'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

export interface CreateOrEditRKHTakeCareDialogProps extends ComponentProps {
  isEdit?: boolean
  initEditValue?: RkhTakeCareType
  openCloseState: MainDialogProps['openCloseState']
  callback?: () => void
}
const __STEPS__ = ['RKH Rawat', 'Material']
const CreateOrEditRKHTakeCareDialog: React.FC<CreateOrEditRKHTakeCareDialogProps> = ({ isEdit, router, initEditValue, dispatch, ...props }) => {
  const statusNetwork = networkStatus()

  const buttonRef = useRef<HTMLButtonElement>(null)
  const [error, setError] = React.useState(false)
  const [success, setSuccess] = React.useState(false)
  const [errorGreaterThanBlock, setErrorGreaterThanBlock] = React.useState(false)
  const q = router.query as { divisionId: string, rkhId: string }
  const hectaresNowEdit = initEditValue?.hectaresNow || 0
  const totalPlanHectareEdit = (isEdit && initEditValue?.hectaresTomorrow + hectaresNowEdit || 0)
  const totalHaPlan = (isEdit && initEditValue?.totalHa) || 0
  const [disableBtn, setDisableBtn] = React.useState(false)
  const initialValue = {
    rkhId: q?.rkhId,
    categotryId: (isEdit && initEditValue?.categoryId),
    blockId: (isEdit && initEditValue?.block?.id) || "",
    subActivityId: (isEdit && initEditValue?.subActivity?.id) || "",
    blockArea: (isEdit && initEditValue?.block?.blockArea) || 0,
    hectaresNow: (isEdit && initEditValue?.hectaresNow) || 0,
    totalPlanHk: (isEdit && initEditValue?.totalPlanHk) || 0,
    totalHa: (isEdit && initEditValue?.totalHa) || 0,
    hkPerHa: (isEdit && initEditValue?.hkPerHa) || 0,
    hectaresTomorrow: (isEdit && initEditValue?.hectaresTomorrow),
    totalPlanHectare: (isEdit && initEditValue?.totalPlanHectare) || 0,
    material: (isEdit && initEditValue?.rkhActivities?.material?.materials) || [],
    realizationToThisDay: (isEdit && initEditValue?.realizationToThisDay) || 0,
  } as RkhTakeCareFormData
  const notEmptyWarn = 'Tidak boleh kosong'
  const validationSchema =
    Yup.object({
      rkhId: Yup.string()
        .required(notEmptyWarn),
      blockId: Yup.string().required("Blok tidak boleh kosong"),
      blockArea: Yup.string().required("Luas Blok tidak boleh kosong"),
      subActivityId: Yup.string().required("Sub Aktivitas tidak boleh kosong"),
      realizationToThisDay: Yup.number().required("Ha Hari ini tidak boleh kosong").typeError("Ha Hari ini tidak boleh kosong").nullable(),
      hectaresTomorrow: Yup.number().typeError("Ha Esok Hari tidak boleh kosong").required("Ha Esok Hari tidak boleh kosong").min(0, "Ha Esok Hari minimal 0"),
      totalPlanHectare: Yup.number().required("Total Ha tidak boleh kosong").min(0, 'Total Ha minimal 0').test("max", "Total Ha tidak boleh lebih dari Luas Blok", (value, ctx) => value! <= toNumber(ctx.parent.blockArea)).typeError("Total Ha tidak boleh kosong"),
      totalPlanHk: Yup.number().min(0, 'Total HK minimal 0').required('Total HK tidak boleh kosong'),
    })
  const [activeStep, setActiveStep] = React.useState(0)

  const openCloseState = props.openCloseState
  const [open, setOpenDialog] = openCloseState
  const title = isEdit ? 'Ubah RKH Rawat' : 'Tambah RKH Rawat'
  const submitButtonLabel = title
  const createError: HTTPErrorType = props.db.ePlantation.rkhTakeCare.createStatus.error
  const editError: HTTPErrorType = props.db.ePlantation.rkhTakeCare.updateStatus.error
  const handleEditRKH = async (values: RkhTakeCareFormData, actions: FormikHelpers<RkhTakeCareFormData>) => {
    try {
      const datMaterial = values.material?.map((r) => {
        return {
          ['id']: r?.rawMaterial?.id,
          ['qty']: r.qty,
          ['cost']: (typeof r.cost === 'string' ? toNumber(r.cost) : r.cost)
        }
      })
      const value: RkhTakeCareFormData = {
        rkhId: values.rkhId!,
        blockId: values.blockId!,
        subActivityId: values.subActivityId!,
        hectaresTomorrow: values.hectaresTomorrow!,
        totalPlanHectare: values.totalPlanHectare!,
        realizationToThisDay: toNumber(values.realizationToThisDay!),
        hkPerHa: values.hkPerHa!,
        totalPlanHk: values.totalPlanHk!,
        material: datMaterial || []
      }
      if (value?.totalPlanHectare > values?.blockArea) {
        setError(true)
        setDisableBtn(true)
        setSuccess(false)
        setErrorGreaterThanBlock(true)
      } else {
        const formEdit = { ...value, id: initEditValue?.id } as UpdateFormType<RkhTakeCareFormData>
        await dispatch.ePlantation.rkhTakeCare.updateRKHTakeCare(formEdit).unwrap()
        actions.resetForm()
        setDisableBtn(true)
        setSuccess(true)
        setErrorGreaterThanBlock(false)
      }
    } catch (e) {
      setError(true)
      setDisableBtn(false)
      setErrorGreaterThanBlock(false)
    }
  }
  const handleCreateRkh = async (values: RkhTakeCareFormData, actions: FormikHelpers<RkhTakeCareFormData>) => {
    try {
      const datMaterial = values.material?.map((r) => ({
        ['id']: r?.rawMaterial?.id!,
        ['qty']: r.qty,
        ['cost']: (typeof r.cost === 'string' ? toNumber(r.cost) : r.cost)
      }))
      const value: RkhTakeCareFormData = {
        rkhId: values.rkhId!,
        blockId: values.blockId!,
        subActivityId: values.subActivityId!,
        hectaresTomorrow: values.hectaresTomorrow!,
        totalPlanHectare: values.totalPlanHectare!,
        hkPerHa: values.hkPerHa!,
        realizationToThisDay: toNumber(values.realizationToThisDay!),
        totalPlanHk: values.totalPlanHk!,
        material: datMaterial || []
      }
      if (value?.totalPlanHectare > values?.blockArea) {
        setError(true)
        setDisableBtn(true)
        setSuccess(false)
        setErrorGreaterThanBlock(true)
      } else {
        await dispatch.ePlantation.rkhTakeCare.createRKHTakeCare(value).unwrap()
        setDisableBtn(true)
        actions.resetForm()
        setSuccess(true)
        setErrorGreaterThanBlock(false)
      }
    } catch (e) {
      setError(true)
      setDisableBtn(false)
      setErrorGreaterThanBlock(false)
    }
  }
  const handleCloseDialog = () => {
    setOpenDialog(false)
    setActiveStep(0)
    dispatch.ePlantation.rkhTakeCare.clearStateCreateRKHTakeCare()
    dispatch.ePlantation.rkhTakeCare.clearStateUpdateTakeCare()
  }
  const handleSubmit = isEdit ? handleEditRKH : handleCreateRkh
  const handleNext = async () => {
    if (activeStep < __STEPS__.length - 1) {
      setActiveStep((prev) => prev + 1)
      return
    }
    if (buttonRef.current) buttonRef.current.click()
  }
  const handlePrev = () => {
    if (activeStep > 0) {
      setActiveStep((prev) => prev - 1)
    }
  }
  const [err, setErr] = useState(false)
  const nextLabel = activeStep < 1 ? 'Selanjutnya' : submitButtonLabel
  return (
    <>
      <Formik
        initialValues={initialValue}
        onSubmit={handleSubmit}
        validationSchema={validationSchema}
        enableReinitialize
      >
        {(formik) => {
          return (
            <MainDialog
              buttonRef={buttonRef}
              openCloseState={openCloseState}
              title={title}
              submitButtonLabel={nextLabel}
              cancelButtonLabel={'Sebelumnya'}
              submitButtonProps={{
                onClick: () => {
                  if (formik.isValid) {
                    if (activeStep < __STEPS__.length - 1) {
                      if (formik?.values?.blockId && formik?.values?.subActivityId && formik?.values?.hectaresTomorrow) {
                        setActiveStep((prev) => prev + 1)
                      } else {
                        setErr(true)
                      }
                      return
                    }
                    if (buttonRef.current) buttonRef.current.click()
                  } else {
                    if (buttonRef.current) buttonRef.current.click()
                  }
                },
                disabled: formik.isSubmitting,
                startIcon: formik.isSubmitting ? <CircularProgress size={20} /> : <></>
              }}
              cancelButtonProps={{
                className: `${activeStep === 0 ? 'hidden' : ''}`,
                onClick: handlePrev
              }}
              closeButtonProps={{
                onClick: () => {
                  handleCloseDialog()
                  formik.resetForm()
                }
              }}
            >
              <Form id={`${isEdit ? 'edit' : 'create'}-employee-form`} aria-label={'form'} noValidate>
                <Grid container spacing={0}>
                  <Grid item xs={12}>
                    {(err) &&
                      <Alert severity="error" style={{
                        position: 'absolute',
                        top: '33%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)'
                      }}
                        onClose={() => { setErr(false) }}
                      >
                        Silahkan di isi terlebih dahulu
                      </Alert>
                    }
                    <Stepper activeStep={activeStep} alternativeLabel>
                      {__STEPS__.map((label, index) => {
                        return (
                          <Step key={label}>
                            <StepLabel>{label}</StepLabel>
                          </Step>
                        )
                      })}
                    </Stepper>
                  </Grid>
                  <Grid item xs={12} className="mt-5">
                    {activeStep === 0 ? <RkhTakeCare formik={formik} db={props.db} router={router} dispatch={dispatch} isEdit={isEdit} /> : null}
                    {activeStep === 1 ? <RkhMaterial formik={formik} db={props.db} router={router} dispatch={dispatch} isEdit={isEdit} /> : null}
                  </Grid>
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
        />
        :
        <ConfirmationDialog
          open={error}
          title={createError?.message || editError?.message || 'Error'}
          variant={createError?.severity || editError?.severity || 'error'}
          onClickOuterDialog={() => setError(false)}
        />
      }
      {
        errorGreaterThanBlock === true &&
        <ConfirmationDialog
          open={error}
          title={statusNetwork === 'Offline' ? 'Periksa internet atau server anda' : `Anda tidak dapat ${isEdit ? 'mengubah' : 'menambahkan'} RKH Rawat!`}
          message={statusNetwork === 'Offline' ? 'Periksa internet atau server anda' : 'total Ha tidak boleh lebih dari Luas Blok'}
          variant={'error'}
          onClickOuterDialog={() => setError(false)}
        />
      }
      <ConfirmationDialog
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
export default CreateOrEditRKHTakeCareDialog