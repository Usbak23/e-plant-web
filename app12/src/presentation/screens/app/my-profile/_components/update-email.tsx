import React, { useEffect, useRef, useState } from 'react'
import { ComponentProps } from '@app/model/ComponentProps'
import MainDialog, { MainDialogProps } from '@app/presentation/components/main-dialog'
import { useFormik } from 'formik'
import TextField from '@mui/material/TextField'
import * as Yup from 'yup'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog'
import CircularProgress from '@mui/material/CircularProgress'
import { HTTPErrorType } from '@app/model/ResponseType'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

export interface MyProfileUpdateEmailProps extends ComponentProps {
  openCloseState: Pick<MainDialogProps, 'openCloseState'>['openCloseState']
  callback?: () => void
}

const MyProfileUpdateEmail: React.FC<MyProfileUpdateEmailProps> = props => {
  const statusNetwork = networkStatus()

  const currentUser = props?.db?.user?.currentUser?.data
  const [open, setOpenDialog] = props.openCloseState
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState(false)
  const createError = props?.db?.user?.updateEmailStatus?.success as HTTPErrorType
  const editError = props?.db?.user?.updateEmailStatus?.error as HTTPErrorType
  const buttonRef = useRef<HTMLButtonElement>(null)
  const formik = useFormik({
    initialValues: {
      email: currentUser?.email || ''
    },
    validationSchema: Yup.object({
      email: Yup.string().email().required('Email tidak boleh kosong'),
    }),
    onSubmit: async (values) => {
      try {
        if (values) {
          const r = await props?.dispatch?.user?.profile?.updateEmail(values).unwrap()
          if (props.callback) props.callback()
          handleCloseDialog()
          setSuccess(true)
          formik.resetForm()
        }
      } catch (e) {
        setError(true)
      }
    }
  })
  const handleCloseDialog = () => {
    setOpenDialog(false)
    props.dispatch.user.profile.clearStateUpdateEmailRequest()
  }
  useEffect(() => {
    formik?.setFieldValue('email', currentUser?.email)
  }, [currentUser?.email])
  return (
    <div>
      <form
        id={`update-email-form`}
        aria-label={'form'}
        noValidate
        onSubmit={formik.handleSubmit}
      >
        <MainDialog
          openCloseState={props?.openCloseState}
          title={currentUser?.email ? `Ubah Email` : `Tambahkan Email`}
          submitButtonLabel={"Simpan"}
          buttonRef={buttonRef}
          closeButtonProps={{
            onClick: () => {
              handleCloseDialog()
              formik.resetForm()
            },
          }}
          submitButtonProps={{
            disabled: formik.isSubmitting,
            startIcon: formik.isSubmitting ? <CircularProgress size={20} /> : <></>
          }}
        >
          <div>
            <div className="mb-6">
              <TextField
                fullWidth={true}
                id={`email`}
                name={`email`}
                label={`Masukkan Email*`}
                InputLabelProps={{ shrink: true }}
                placeholder={'Contoh :  abdi@mail.com'}
                value={formik?.values?.email}
                onChange={formik?.handleChange}
                onBlur={formik.handleBlur}
                error={formik?.touched?.email && Boolean(formik?.errors?.email)}
                helperText={formik?.touched?.email && formik?.errors?.email}
                required
              />
            </div>
          </div>
        </MainDialog>
        <button type={'submit'} ref={buttonRef} id="update-email" className={'hidden'}>Submit</button>
      </form>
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
      <ConfirmationDialog
        open={success}
        title={'Berhasil!'}
        variant={'success'}
        onClickOuterDialog={() => setSuccess(true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick(): void | Promise<void> {
            handleCloseDialog()
            setSuccess(false)
            // if (props.callback) {
            //   props.callback()
            // }
          }
        }}
      />
    </div>
  )

}

export default MyProfileUpdateEmail