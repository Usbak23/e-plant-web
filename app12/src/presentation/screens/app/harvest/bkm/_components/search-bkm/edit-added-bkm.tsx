import { ComponentProps } from '@app/model/ComponentProps'
import MainDialog, { MainDialogProps } from '@components/main-dialog'
import SelectBox from '@components/select-box'
import { useManagerOptions } from '@domain/utils/hooks/manager'
import Autocomplete from '@mui/material/Autocomplete'
import { useEmployeeOptionsAutobox } from '@domain/redux/e-plantation/employee/hook'
import { useRoleOptions } from '@domain/redux/user/role/hook'
import { useBlockOptions } from '@domain/redux/e-plantation/block/hook'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField'
import { Form, Formik, FormikHelpers, FieldArray } from 'formik'
import React, { useContext, useRef } from 'react'
import * as Yup from 'yup'
import ConfirmationDialog from '@components/confirmation-dialog'
import { HTTPErrorType } from '@app/model/ResponseType'
import { BkmEmployeeType, BkmFormWorkForce, BkmType, EmployeeBKM } from '@app/model/Bkm'
import { useWorkStatusOptions, usesupervisiontatusOptions } from '@domain/redux/e-plantation/master/hook'
import _ from 'lodash'
import { BKMCreateEditContext, BKMCreateEditStateContextType } from '../../create-edit/context'

export interface CreateOrEditWorkForce extends ComponentProps {
  isEdit?: boolean
  isDetail?: boolean
  initEditValue?: BkmType
  openCloseState: Pick<MainDialogProps, 'openCloseState'>['openCloseState']
  callback?: () => void
}

const CreateOrEditWorkForceDialog: React.FC<CreateOrEditWorkForce> = ({
  db,
  dispatch,
  isEdit,
  isDetail,
  initEditValue,
  ...props }) => {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [selectedUserId, setSelectedUserId] = React.useState<any>()
  const q = props.router.query as { divisionId: string, dateBkm: string }
  const employeeOption = useEmployeeOptionsAutobox({ division: q.divisionId })
  const [roleId, setSelectRoleId] = React.useState<any | undefined>()
  const roleOptions = useRoleOptions({})
  const supervisions = usesupervisiontatusOptions()
  const { state, setState } = useContext<BKMCreateEditStateContextType>(BKMCreateEditContext)
  const setStep2FormValuesReplace = (form: EmployeeBKM[]) => setState({
    ...state,
    stepIndex: 1,
    step2FormValues: [...form],
  })

  const initialValue: BkmFormWorkForce = {
    divisionId: initEditValue?.division?.id || '',
    userId: initEditValue?.foreman?.id || '',
    role: initEditValue?.foreman?.role?.id || '',
    workStatus: initEditValue?.workStatus?.id || '',
    supervisionId: initEditValue?.supervision?.id || '',
    blockEmployees: initEditValue?.blockEmployees || [],
  }
  const validationSchema = Yup.object({
    userId: Yup.string().required('Nama Karyawan tidak boleh kosong'),
    role: Yup.string().required('Peran tidak boleh kosong'),
    workStatus: Yup.string().required('Status Kerja tidak boleh kosong'),
    supervisionId: Yup.string().required('Supervisi tidak boleh kosong'),
    blockEmployees: Yup.array().min(1, "Minimal memiliki 1 daftar blok").of(
      Yup.object().shape({
        blockId: Yup.string().required('Blok tidak boleh kosong'),
        blockArea: Yup.string().required('Blok tidak boleh kosong'),
        workResultHa: Yup.number().min(0, 'Hasil Kerja minimal 0').required('Hasil kerja tidak boleh kosong')
          .test('max', 'Harus kurang dari atau sama dengan luas blok', (value, ctx) => value! <= ctx.parent.blockArea),
        hkAmount: Yup.number().min(0, 'Jumlah HK minimal 0').max(1, 'Jumlah HK maksimal 1').required('Jumlah HK tidak boleh kosong')
      }).required('Blok tidak boleh kosong')
    )
  })


  const openCloseState = props.openCloseState
  const [open, setOpenDialog] = openCloseState
  const title = isEdit ? 'Ubah Karyawan' : 'Tambah Karyawan'
  const submitButtonLabel = title
  const [success, setSuccess] = React.useState(false)
  const useWorkStatus = useWorkStatusOptions()
  const [selectWorkStatus, setSelectWorkStatus] = React.useState('')
  const [selectSupervision, setSelectSuperVision] = React.useState('')

  const managerOptions = useManagerOptions()
  const [error, setError] = React.useState(false)
  const createError: HTTPErrorType = db.ePlantation.bkm.createStatus.error
  const editError: HTTPErrorType = db.ePlantation.bkm.updateStatus.error

  const [selectedDivision, setSelectedDivision] = React.useState<string | undefined>(q?.divisionId || '')
  const blockOptions = useBlockOptions({ division: selectedDivision })
  const [selectedBlockId, setSelectedBBlockId] = React.useState<string | undefined>(q?.divisionId || '')

  const handleCloseDialog = () => {
    setOpenDialog(false)
    dispatch.ePlantation.organization.clearStateCreateOrganization()
    dispatch.ePlantation.organization.clearStateUpdateOrganization()
  }

  const handleCreateEditBKMWorkForce = async (values: BkmFormWorkForce, actions: FormikHelpers<BkmFormWorkForce>) => {
    try {
      const workForceData = values.blockEmployees?.map((e, i) => {
        const tempContainer: EmployeeBKM = {}
        tempContainer.userId = values.userId
        tempContainer.role = values.role
        tempContainer.supervisionId = values.supervisionId
        tempContainer.workStatusId = values.workStatus
        tempContainer.blockId = e?.blockId
        tempContainer.blockArea = dataList.filter((e) => e.id === tempContainer.blockId).map((e) => e.blockArea).join('')
        tempContainer.plantingYear = dataList.filter((e) => e.id === tempContainer.blockId).map((e) => e.plantingYear).join(', ')
        tempContainer.workResultHa = e?.workResultHa
        tempContainer.hkAmount = e?.hkAmount
        return tempContainer
      })
      const finalValuesSend = state?.step2FormValues?.filter((e: any) => !workForceData!.some((z: any) => (e?.blockId === z.blockId && e.userId === z.userId)))
      finalValuesSend.push(...workForceData!)
      setStep2FormValuesReplace(finalValuesSend || [])
      actions.resetForm()
      handleCloseDialog()
    } catch (e) {
      setError(true)
    }
  }

  const handleSubmit = handleCreateEditBKMWorkForce

  const dataList = db.ePlantation.block.blocksList.data
  React.useEffect(() => {
    if (q?.divisionId)
      dispatch.ePlantation.block.getBlockList({ division: q.divisionId })
  }, [q.divisionId])


  return (
    <>
      <Formik
        initialValues={initialValue}
        onSubmit={handleSubmit}
        enableReinitialize
        validationSchema={validationSchema}
      >
        {({ values, errors, ...formikProps }) => {
          return (
            <MainDialog
              openCloseState={openCloseState}
              title={title}
              submitButtonLabel={submitButtonLabel}
              buttonRef={buttonRef}
            >
              <Form id={`${isEdit ? 'edit' : 'create'}-bkm-form`} aria-label={'form'} noValidate>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <Autocomplete
                      disablePortal
                      id="combo-box-demo"
                      options={employeeOption}
                      onChange={(e, newVal) => {
                        formikProps.setValues({
                          ...values,
                          userId: newVal?.id,
                          role: newVal?.role,
                          blockEmployees: [...state?.step2FormValues?.filter((r: any) => r?.userId === newVal?.id)]
                        })
                        setSelectedUserId(newVal)
                        setSelectRoleId(newVal?.role)
                      }}
                      renderInput={(params: any) => <TextField {...params} fullWidth={true} name={'name'}
                        label={'Nama Karyawan'} placeholder={"Contoh : 12345 - Dedi "}
                        onBlur={formikProps.handleBlur}
                        error={formikProps.touched.userId && Boolean(errors.userId)}
                        helperText={formikProps.touched.userId && errors.userId}
                        required
                      />}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'role'}
                      name={'role'}
                      label={'Peran'}
                      disabled
                      options={roleOptions}
                      placeholder={'Contoh: Super User'}
                      onChange={formikProps.handleChange}
                      error={formikProps.touched.role && Boolean(errors.role)}
                      helperText={formikProps.touched.role && errors.role}
                      value={values.role}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'workStatus'}
                      name={'workStatus'}
                      onChange={(event, elm) => {
                        formikProps.handleChange(event)
                        setSelectWorkStatus(event.target.value as string)
                      }}
                      label={'Status Kerja'}
                      onSelect={formikProps.handleChange}
                      value={values.workStatus}
                      options={useWorkStatus}
                      placeholder={'Pilih Status Kerja'}
                      error={formikProps.touched.workStatus && Boolean(errors.workStatus)}
                      helperText={formikProps.touched.workStatus && errors.workStatus}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'supervisionId'}
                      name={'supervisionId'}
                      onChange={(event, elm) => {
                        formikProps.handleChange(event)
                        setSelectSuperVision(event.target.value as string)
                      }}
                      label={'Supervisi'}
                      onSelect={formikProps.handleChange}
                      value={values.supervisionId}
                      options={supervisions}
                      placeholder={'Pilih Supervisi'}
                      error={formikProps.touched.supervisionId && Boolean(errors.supervisionId)}
                      helperText={formikProps.touched.supervisionId && errors.supervisionId}
                      required
                    />
                  </Grid>
                  {typeof errors.blockEmployees === "string" &&
                    <Grid item xs={12} md={12}>
                      <small style={{ color: "#E95675" }}>{typeof errors?.blockEmployees === "string" ? `*${errors?.blockEmployees}` : "" || ''}</small>
                    </Grid>
                  }
                </Grid>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={12} sx={{ marginTop: 3 }}>
                    <FieldArray name="blockEmployees">
                      {({ insert, remove, push }) => (
                        <>
                          <Button
                            style={{ alignSelf: 'flex-start', marginBottom: '20px' }}
                            onClick={() => push({
                              blockId: '',
                              plantingYear: '',
                              blockArea: '',
                              workResultHa: '',
                              hkAmount: '',
                            })}>
                            Tambah Blok
                          </Button>
                          {
                            values.blockEmployees?.map((e, index) => {
                              return (
                                <Grid item xs={12} md={12} key={index}>
                                  <Paper elevation={0} sx={{ backgroundColor: 'white', margin: 0, borderRadius: 2 }}>
                                    <Box>
                                      <Box sx={{ display: 'flex', justifyContent: 'space-between', background: "#F0F0F0", borderRadius: 3, marginBottom: 2 }}>
                                        <Grid container sx={{ margin: 2 }} spacing={2} style={{ paddingRight: '16px', paddingBottom: '16px' }}>
                                          <Grid item xs={12} md={6}>
                                            <SelectBox
                                              fullWidth={true}
                                              id={`blockEmployees.${index}.blockId`}
                                              name={`blockEmployees.${index}.blockId`}
                                              label={'Blok'}
                                              options={blockOptions}
                                              // @ts-ignore
                                              value={values.blockEmployees[index] && values.blockEmployees[index].blockId}
                                              placeholder={'Pilih Blok'}
                                              onChange={(e: any) => {
                                                const val = e.target.value
                                                // @ts-ignore
                                                const blockAreaIndex = dataList.filter((e) => e.id === val).map((e) => e.blockArea)?.toString()
                                                formikProps.setFieldValue(`blockEmployees.${index}.blockId`, val)
                                                formikProps.setFieldValue(`blockEmployees.${index}.blockArea`, blockAreaIndex)
                                              }}
                                              // onChange={formikProps.handleChange}
                                              onBlur={formikProps.handleBlur}
                                              required
                                              // @ts-ignore
                                              error={(errors.blockEmployees && formikProps.touched.blockEmployees) && (formikProps.touched.blockEmployees[index]?.blockId && Boolean((errors.blockEmployees[index])?.blockId))}
                                              // @ts-ignore
                                              helperText={(errors.blockEmployees && formikProps.touched.blockEmployees) && (formikProps.touched.blockEmployees[index])?.blockId && (errors.blockEmployees[index])?.blockId}
                                            />
                                          </Grid>
                                          {/* <Grid item xs={12} md={6} /> */}
                                          {/* 
                                            <IconButton onClick={() => {
                                              remove(index);
                                            }}>
                                              <RestingIcon />
                                            </IconButton>
                                          </Grid> */}
                                          <Grid item xs={12} md={6} />
                                          <Grid item xs={12} md={6}>
                                            <TextField
                                              fullWidth={true}
                                              disabled
                                              id={`blockEmployees.${index}.plantingYear`}
                                              name={`blockEmployee.${index}.plantingYear`}
                                              label={'Tahun Tanam'}
                                              placeholder={"Contoh : 2021"}
                                              // @ts-ignore
                                              value={dataList.filter((e) => e.id === values.blockEmployees[index].blockId).map((e) => e.plantingYear).join(', ')}
                                              onChange={formikProps.handleChange}
                                              onBlur={formikProps.handleBlur}
                                              required
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={6}>
                                            <TextField
                                              disabled
                                              fullWidth={true}
                                              id={`blockEmployees.${index}.blockArea`}
                                              name={`blockEmployees.${index}.blockArea`}
                                              label={'Luas Blok (Ha)'}
                                              placeholder={"Contoh : 3"}
                                              // @ts-ignore
                                              value={dataList.filter((e) => e.id === values?.blockEmployees[index].blockId).map((e) => e.blockArea)}
                                              onChange={formikProps.handleChange}
                                              onBlur={formikProps.handleBlur}
                                              required
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={6} >
                                            <TextField
                                              // @ts-ignore
                                              value={values.blockEmployees[index] && values.blockEmployees[index].workResultHa}
                                              name={`blockEmployees.${index}.workResultHa`}
                                              type="number"
                                              fullWidth={true}
                                              label={"Hasil Kerja (Ha)"}
                                              placeholder="Contoh: 1"
                                              onChange={formikProps.handleChange}
                                              onBlur={formikProps.handleBlur}
                                              // @ts-ignore
                                              error={(errors.blockEmployees && formikProps.touched.blockEmployees) && (formikProps.touched.blockEmployees[index]?.workResultHa && Boolean((errors.blockEmployees[index])?.workResultHa))}
                                              // @ts-ignore
                                              helperText={(errors.blockEmployees && formikProps.touched.blockEmployees) && (formikProps.touched.blockEmployees[index])?.workResultHa && (errors.blockEmployees[index])?.workResultHa}
                                              required
                                            />
                                          </Grid>
                                          <Grid item xs={12} md={6} >
                                            <TextField
                                              // @ts-ignore
                                              value={values.blockEmployees[index] && values.blockEmployees[index].hkAmount}
                                              name={`blockEmployees.${index}.hkAmount`}
                                              type="number"
                                              fullWidth={true}
                                              label={"Jumlah HK"}
                                              placeholder="Contoh: 1"
                                              onChange={formikProps.handleChange}
                                              onBlur={formikProps.handleBlur}
                                              // @ts-ignore
                                              error={(errors.blockEmployees && formikProps.touched.blockEmployees) && (formikProps.touched.blockEmployees[index]?.hkAmount && Boolean((errors.blockEmployees[index])?.hkAmount))}
                                              // @ts-ignore
                                              helperText={(errors.blockEmployees && formikProps.touched.blockEmployees) && (formikProps.touched.blockEmployees[index])?.hkAmount && (errors.blockEmployees[index])?.hkAmount}
                                              required
                                            />
                                          </Grid>
                                        </Grid>
                                      </Box>
                                    </Box>
                                  </Paper>
                                </Grid>
                              )
                            })
                          }
                        </>
                      )}
                    </FieldArray>
                  </Grid>
                </Grid>
                <button type={'submit'} ref={buttonRef} className={'hidden'}>Submit</button>
              </Form>
            </MainDialog>
          )
        }}
      </Formik>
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
              props?.router?.replace("/404")
            }
          }
        }}
      />
      <ConfirmationDialog
        disableOuterClick
        open={success}
        variant={'success'}
        title={title + ' berhasil!'}
        onClickOuterDialog={() => setSuccess(true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick(): void | Promise<void> {
            setSuccess(false)
            handleCloseDialog()
          }
        }}
      />
    </>
  )
}

export default CreateOrEditWorkForceDialog