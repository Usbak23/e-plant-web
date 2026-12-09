import { ComponentProps } from '@app/model/ComponentProps'
import MainDialog, { MainDialogProps } from '@components/main-dialog'
import { Grid, CircularProgress } from '@mui/material'
import React, { useRef, useState } from 'react'
import * as Yup from 'yup'
import ConfirmationDialog from '@components/confirmation-dialog'
import { HTTPErrorType } from '@app/model/ResponseType'
import { EmployeeFormData, EmployeeType } from '@app/model/Employee'
import Stepper from '@mui/material/Stepper'
import Step from '@mui/material/Step'
import StepLabel from '@mui/material/StepLabel'
import GeneralInfo
  from '@presentation/screens/app/master/employees/_components/create-or-edit-dialog/_components/GeneralInfo'
import Workspace
  from '@presentation/screens/app/master/employees/_components/create-or-edit-dialog/_components/Workspace'
// import EmployeeCosts
//   from '@presentation/screens/app/master/employees/_components/create-or-edit-dialog/_components/EmployeeCosts'
import { Form, Formik, FormikHelpers } from 'formik'
import * as regex from '@presentation/utils/regex'
import { UpdateFormType } from '@app/model/Base'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

export interface CreateOrEditEmployeeDialogProps extends ComponentProps {
  isEdit?: boolean
  initEditValue?: EmployeeType
  openCloseState: MainDialogProps['openCloseState']
  callback?: () => void
}

// const __STEPS__ = ['Area Kerja', 'Informasi Umum', 'Biaya Karyawan']
const __STEPS__ = ['Area Kerja', 'Informasi Umum']

const CreateOrEditEmployeeDialog: React.FC<CreateOrEditEmployeeDialogProps> = ({ db, dispatch, isEdit, initEditValue, ...props }) => {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const status = networkStatus()
  const [error, setError] = React.useState(false)
  const [disableBtn, setDisableBtn] = useState(false)
  const [success, setSuccess] = React.useState(false)
  const [activeStep, setActiveStep] = React.useState(0)
  const initialValue = {
    nip: (isEdit && initEditValue?.nip) || "",
    name: (isEdit && initEditValue?.name) || "",
    address: (isEdit && initEditValue?.address) || "",
    phoneNumber: (isEdit && initEditValue?.phoneNumber) || "",
    gender: (isEdit && initEditValue?.gender) || "L",
    email: (isEdit && initEditValue?.email) || "",
    roleId: (isEdit && initEditValue?.role?.id) || "",
    typeEmployeeId: (isEdit && initEditValue?.typeEmployee?.id) || "",
    // approvers: (isEdit && [initEditValue?.approver].filter(s => s)) || [],
    approvers: (isEdit && initEditValue?.approvals?.map((u) => u?.id)) || [],
    organizations: (isEdit && (initEditValue?.organization?.split(","))) || [],
    userDivisions: (isEdit && initEditValue?.userDivisions?.map((u) => u?.division?.id)) || [],
    costEmployees: {
      wages: (isEdit && initEditValue?.costEmployee?.wages) || 0,
      qtyMin: (isEdit && initEditValue?.costEmployee?.qtyMin) || 0,
      ripeFruitNotHarvested: (isEdit && initEditValue?.costEmployee?.ripeFruitNotHarvested) || 0,
      sunFruit: (isEdit && initEditValue?.costEmployee?.sunFruit) || 0,
      looseOnThePlate: (isEdit && initEditValue?.costEmployee?.looseOnThePlate) || 0,
      looseOnTph: (isEdit && initEditValue?.costEmployee?.looseOnTph) || 0,
      brokenMidrib: (isEdit && initEditValue?.costEmployee?.brokenMidrib) || 0,
      midribOnThePlate: (isEdit && initEditValue?.costEmployee?.midribOnThePlate) || 0,
      rawFruit: (isEdit && initEditValue?.costEmployee?.rawFruit) || 0,
      rottenFruit: (isEdit && initEditValue?.costEmployee?.rottenFruit) || 0,
      overripeFruit: (isEdit && initEditValue?.costEmployee?.overripeFruit) || 0,
      longHandle: (isEdit && initEditValue?.costEmployee?.longHandle) || 0,
      looseFruitNotQuoted: (isEdit && initEditValue?.costEmployee?.looseFruitNotQuoted) || 0
    }
  } as EmployeeFormData
  const notEmptyWarn = 'Tidak boleh kosong'
  const notNegativeWarn = 'Tidak boleh minus'
  const validationSchema = Yup.object({
    nip: Yup.string()
      .required("NIP tidak boleh kosong")
      .matches(regex.nip, 'NIP salah, mohon masukan NIP yang benar'),
    name: Yup.string().required("Nama Karyawan tidak boleh kosong"),
    address: Yup.string().required("Alamat Karyawan tidak boleh kosong"),
    phoneNumber: Yup.string()
      .required("Nomor telepon tidak boleh kosong")
      .min(7, 'Terlalu pendek')
      .max(15, 'Terlalu panjang')
      .matches(regex.cellurPhoneIndonesia, 'Nomor telepon tidak valid'),
    gender: Yup.string().required(notEmptyWarn),
    email: Yup.string()
      .matches(regex.email, 'Email tidak valid'),
    roleId: Yup.string().required(notEmptyWarn),
    // https://stackoverflow.com/questions/65169455/yup-validating-array-of-strings-that-can-be-empty
    typeEmployeeId: Yup.string().required(notEmptyWarn),
    // approvers: Yup.array().min(1, notEmptyWarn),
    organizations: Yup.array().min(1, notEmptyWarn),
    // userDivisions: Yup.array().min(1, notEmptyWarn),
  })
  const validationSchemaFinal = Yup.object({
    nip: Yup.string()
      .required(notEmptyWarn)
      .matches(regex.nip, 'NIP salah, mohon masukan NIP yang benar'),
    name: Yup.string().required(notEmptyWarn),
    address: Yup.string().required(notEmptyWarn),
    phoneNumber: Yup.string()
      .required(notEmptyWarn)
      .matches(regex.indonesianPhoneCelularOffice, 'Nomor telepon tidak valid'),
    gender: Yup.string().required(notEmptyWarn),
    email: Yup.string()
      .matches(regex.email, 'Email tidak valid'),
    roleId: Yup.string().required(notEmptyWarn),
    // https://stackoverflow.com/questions/65169455/yup-validating-array-of-strings-that-can-be-empty
    typeEmployeeId: Yup.string().required(notEmptyWarn),
    // approvers: Yup.array().min(1, notEmptyWarn),
    organizations: Yup.array().min(1, notEmptyWarn),
    userDivisions: Yup.array().min(1, notEmptyWarn),

    // These Code are command due to change businees process from three steppers journey with wages
    // at the fine becomes only two stepper and remove wages stepper

    // costEmployees: Yup.object().shape({
    //   wages: Yup.number().required(notEmptyWarn).min(1, "Tidak boleh kosong dan negatif"),
    //   ripeFruitNotHarvested: Yup.number().min(0, notNegativeWarn),
    //   sunFruit: Yup.number().min(0, notNegativeWarn),
    //   looseOnThePlate: Yup.number().min(0, notNegativeWarn),
    //   looseOnTph: Yup.number().min(0, notNegativeWarn),
    //   brokenMidrib: Yup.number().min(0, notNegativeWarn),
    //   midribOnThePlate: Yup.number().min(0, notNegativeWarn),
    //   rawFruit: Yup.number().min(0, notNegativeWarn),
    //   rottenFruit: Yup.number().min(0, notNegativeWarn),
    //   overripeFruit: Yup.number().min(0, notNegativeWarn),
    //   longHandle: Yup.number().min(0, notNegativeWarn),
    //   looseFruitNotQuoted: Yup.number().min(0, notNegativeWarn),
    // })
  })
  const openCloseState = props.openCloseState
  const [open, setOpenDialog] = openCloseState
  const title = isEdit ? 'Ubah Karyawan' : 'Tambah Karyawan'
  const submitButtonLabel = title
  const createError: HTTPErrorType = db.ePlantation.employee.createStatus.error
  const editError: HTTPErrorType = db.ePlantation.employee.updateStatus.error

  const handleCloseDialog = () => {
    setOpenDialog(false)
    setActiveStep(0)
    dispatch.ePlantation.employee.clearStateCreateEmployee()
    dispatch.ePlantation.employee.clearStateUpdateEmployee()
  }

  const payloadData = (values: EmployeeFormData) => {
    const payload: EmployeeFormData = {
      nip: values.nip,
      name: values.name,
      address: values.address,
      phoneNumber: values.phoneNumber,
      gender: values.gender,
      email: values.email,
      roleId: values.roleId,
      typeEmployeeId: values.typeEmployeeId,
      approvers: values.approvers,
      organizations: values.organizations,
      userDivisions: values.userDivisions,
      costEmployees: {
        wages: 1,
        qtyMin: 0,
        ripeFruitNotHarvested: 0,
        sunFruit: 0,
        looseOnThePlate: 0,
        looseOnTph: 0,
        brokenMidrib: 0,
        midribOnThePlate: 0,
        rawFruit: 0,
        rottenFruit: 0,
        overripeFruit: 0,
        longHandle: 0,
        looseFruitNotQuoted: 0,
      }
    }
    return payload
  }

  const handleCreateEmployee = async (values: EmployeeFormData, actions: FormikHelpers<EmployeeFormData>) => {
    try {
      const dataPayload = payloadData(values)
      await dispatch.ePlantation.employee.createEmployee(dataPayload).unwrap()
      setDisableBtn(true)
      setSuccess(true)
      actions.resetForm()
    } catch (e) {
      setError(true)
      setDisableBtn(false)
    }
  }

  const handleEditEmployee = async (values: EmployeeFormData, actions: FormikHelpers<EmployeeFormData>) => {
    try {
      const dataEditPayload = payloadData(values)
      const formEdit = { ...dataEditPayload, id: initEditValue?.id! } as UpdateFormType<EmployeeFormData>
      await dispatch.ePlantation.employee.updateEmployee(formEdit).unwrap()
      setDisableBtn(true)
      setSuccess(true)
      actions.resetForm()
    } catch (e) {
      setError(true)
      setDisableBtn(false)
    }
  }

  const handleSubmit = isEdit ? handleEditEmployee : handleCreateEmployee

  const handleNext = async () => {
    if (activeStep < (__STEPS__?.length || 1) - 1) {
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
  const nextLabel = activeStep < 1 ? 'Selanjutnya' : submitButtonLabel

  return (
    <>
      <Formik
        initialValues={initialValue}
        onSubmit={handleSubmit}
        validationSchema={activeStep === 2 ? validationSchemaFinal : validationSchema}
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
                onClick: handleNext,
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
                  <Grid item xs={12}>
                    {activeStep === 0 ? <Workspace formik={formik} /> : null}
                    {activeStep === 1 ? <GeneralInfo formik={formik} isEdit initEdit={initEditValue} /> : null}
                    {/* {activeStep === 2 ? <EmployeeCosts formik={formik} /> : null} */}
                  </Grid>
                </Grid>
                <button type={'submit'} ref={buttonRef} className={'hidden'}>Submit</button>
              </Form>
            </MainDialog>
          )
        }}
      </Formik>
      {
        status === "Offline" ?
          <ConfirmationDialog
            open={error}
            title={'Periksa internet atau server anda'}
            variant={createError?.severity || editError?.severity || 'error'}
            onClickOuterDialog={() => setError(true)}
            primaryButtonProps={{
              label: 'Ok',
              onClick: () => {
                setError(false)
                if ((createError?.code === 403 || editError?.code === 403) || (createError?.message === "you're not allowed to access" || editError?.message === "you're not allowed to access")) {
                  props?.router?.replace("/404")
                }
              }
            }}
          />
          :
          <ConfirmationDialog
            open={error}
            title={createError?.message || editError?.message || 'Error'}
            variant={createError?.severity || editError?.severity || 'error'}
            onClickOuterDialog={() => setError(true)}
            primaryButtonProps={{
              label: 'Ok',
              onClick: () => {
                setError(false)
                if ((createError?.code === 403 || editError?.code === 403) || (createError?.message === "you're not allowed to access" || editError?.message === "you're not allowed to access")) {
                  props?.router?.replace("/404")
                }
              }
            }}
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

export default CreateOrEditEmployeeDialog