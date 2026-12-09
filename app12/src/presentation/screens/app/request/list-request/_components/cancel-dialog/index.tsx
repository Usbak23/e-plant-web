import { RequestReasonFormData, MyRequestType } from "@app/model/MyRequest";
import React, { useContext, useRef, useState } from 'react'
import MainDialog, { MainDialogProps } from '@components/main-dialog'
import { ComponentProps } from "@app/model/ComponentProps";
import { useEmployeeOptionsAutobox } from "@domain/redux/e-plantation/employee/hook";
import { useRoleOptions } from "@domain/redux/user/role/hook";
import { Form, Formik, FormikHelpers } from 'formik'
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField'
import * as Yup from 'yup'
import { useBlockOptions } from '@domain/redux/e-plantation/block/hook'
import MyRequestTableContext, { MyRequestTableContextType } from "../../contex";
import { useRawMaterialOptionsByOrganization } from "@domain/redux/e-plantation/raw-material/hook";
import ConfirmationDialog from "@app/presentation/components/confirmation-dialog";
import CircularProgress from '@mui/material/CircularProgress'
import { Typography } from "@mui/material";
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'
import { HTTPErrorType } from "@app/model/ResponseType";

export interface CreateOrEditMyRequest extends ComponentProps {
  isEdit?: boolean
  isDetail?: boolean
  initEditValue?: MyRequestType
  openCloseState: Pick<MainDialogProps, 'openCloseState'>['openCloseState']
  callback?: () => void
}

const CreateOrEditMyRequestDialog: React.FC<CreateOrEditMyRequest> = ({ isEdit, dispatch, router, db, isDetail, initEditValue, ...props }) => {
  const statusNetwork = networkStatus()

  const buttonRef = useRef<HTMLButtonElement>(null)
  const context = useContext<MyRequestTableContextType>(MyRequestTableContext)
  const q = router.query as { divisionId: string, dateMyRequest: string, foremanId: string }
  const { data, loading } = db.ePlantation.division.divisionDetail
  const orgId = data?.organization?.id
  const errorUpdate = db.ePlantation.myRequest.updateProcessMyRequest?.error as HTTPErrorType
  const openCloseState = props.openCloseState
  const [open, setOpenDialog] = openCloseState
  const title = 'Tolak Permintaan'
  const submitButtonLabel = title
  const initialValue: RequestReasonFormData = {
    status: 'Ditolak',
    notes: ''
  }

  const validationSchema = Yup.object({
    notes: Yup.string().required('Alasan tidak boleh kosong')?.typeError('Alasan tidak boleh kosong')
  })

  const [error, setError] = useState(false)
  const [success, setSuccess] = useState(false)
  const handleCloseDialog = () => {
    setOpenDialog(false)
    dispatch.ePlantation.myRequest.clearStateCreateMyRequest()
    dispatch.ePlantation.myRequest.clearStateDeleteMyRequest()
  }

  const handleEditMyRequest = async (values: RequestReasonFormData, actions: FormikHelpers<RequestReasonFormData>) => {
    try {
      await dispatch.ePlantation.myRequest.updateProcessMyRequest({ ...values, id: initEditValue?.id! }).unwrap()
      if (props.callback) props.callback()
      handleCloseDialog()
      setSelectUserId(null)
      setSelectRoleId(null)
      setSuccess(true)
      actions.resetForm()
    } catch (e) {
      setError(true)
    }
  }

  const handleSubmit = handleEditMyRequest

  const [selectUserId, setSelectUserId] = useState<any>()
  const employeeOption = useEmployeeOptionsAutobox({ division: q?.divisionId })
  const [selectRoleId, setSelectRoleId] = React.useState<any | undefined>('')
  const blockOptions = useBlockOptions({ division: q?.divisionId })
  const materialOptions = useRawMaterialOptionsByOrganization(orgId)

  return (
    <>
      <Formik
        initialValues={initialValue}
        onSubmit={handleSubmit}
        validationSchema={validationSchema}
        enableReinitialize
      >
        {({ values, errors, ...formikProps }) => {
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
                id={`${isEdit ? 'edit' : 'create'}-cancel-my-request`}
                aria-label={'form'}
                noValidate
              >
                <Grid container spacing={3}>
                  <Grid item xs={12} md={12}>
                    <Typography variant="subtitle1" sx={{ fontSize: 14 }}>Berikan alasan terhadap permintaan yang di tolak pada kolom di bawah ini.</Typography>
                  </Grid>
                  <Grid item xs={12} md={12}>
                    <TextField
                      required
                      name={'notes'}
                      label={'Alasan'}
                      type={'text'}
                      multiline
                      placeholder={'Masukkan alasan penolakan'}
                      InputLabelProps={{ shrink: true }}
                      value={values.notes}
                      onChange={formikProps.handleChange}
                      error={formikProps.touched.notes && Boolean(errors.notes)}
                      helperText={formikProps.touched.notes && errors.notes}
                    />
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
          variant={errorUpdate?.severity || 'error'}
          onClickOuterDialog={() => setError(false)}
          primaryButtonProps={{
            label: 'Ok',
            onClick: () => {
              setError(false)
              if ((errorUpdate?.code === 403) || (errorUpdate?.message === "you're not allowed to access")) {
                router?.replace("/404")
              }
            }
          }}
        />
        :
        <ConfirmationDialog
          open={error}
          title={errorUpdate?.message || 'Error'}
          variant={errorUpdate?.severity || 'error'}
          onClickOuterDialog={() => setError(false)}
          primaryButtonProps={{
            label: 'Ok',
            onClick: () => {
              setError(false)
              if (errorUpdate?.message === "you're not allowed to access") {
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