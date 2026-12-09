import React, { useRef, useState } from 'react'
import { ComponentProps } from '@app/model/ComponentProps'
import MainDialog, { MainDialogProps } from '@app/presentation/components/main-dialog'
import { useFormik } from 'formik'
import { TextField } from '@mui/material'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog'
import { HTTPErrorType } from '@app/model/ResponseType'
import * as Yup from 'yup'
import CircularProgress from '@mui/material/CircularProgress'
import routes from '@app/presentation/Routes'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'

export interface MyProfileUpdatePassProps extends ComponentProps {
  openCloseState: Pick<MainDialogProps, 'openCloseState'>['openCloseState']
  callback?: () => void
}

const MyProfileUpdatePass: React.FC<MyProfileUpdatePassProps> = props => {
  const statusNetwork = networkStatus()

  const [open, setOpenDialog] = props.openCloseState
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState(false)
  const createError = props?.db?.user?.updatePasswordStatus?.success as HTTPErrorType
  const editError = props?.db?.user?.updatePasswordStatus?.error as HTTPErrorType
  const buttonRef = useRef<HTMLButtonElement>(null)
  const formik = useFormik({
    initialValues: {
      currentPassword: '',
      password: ''
    },
    validationSchema: Yup.object({
      currentPassword: Yup.string().required('Kata Sandi saat ini tidak boleh kosong'),
      password: Yup.string().required('Kata Sandi baru tidak boleh kosong')
        .test('not match', 'Kata Sandi baru tidak boleh sama dengan Kata Sandi saat ini', function (value) {
          const ref = Yup.ref("currentPassword")
          return value !== this.resolve(ref)
        }).required("Kata Sandi baru tidak boleh kosong")
    }),
    onSubmit: async (values) => {
      try {
        if (values) {
          const r = await props?.dispatch?.user?.profile?.updatePassword(values).unwrap()
          if (props.callback) props.callback()
          handleCloseDialog()
          setSuccess(true)
          formik.resetForm()
          await props?.dispatch?.user?.auth?.logOut({})
          props?.router?.push(routes?.home)
        }
      } catch (e) {
        setError(true)
      }
    }
  })
  const handleCloseDialog = () => {
    setOpenDialog(false)
    props.dispatch.user.profile.clearStateUpdatePasswordRequest()
  }
  return (
    <div>
      <form
        id={`update-pass-form`}
        aria-label={'form'}
        noValidate
        onSubmit={formik.handleSubmit}
      >
        <MainDialog
          openCloseState={props?.openCloseState}
          title={"Ubah Kata Sandi"}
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
                id={`currentPassword`}
                name={`currentPassword`}
                label={`Masukkan Kata Sandi Saat Ini`}
                InputLabelProps={{ shrink: true }}
                placeholder={'Contoh : AB23e*'}
                value={formik?.values?.currentPassword}
                onChange={formik?.handleChange}
                onBlur={formik.handleBlur}
                error={formik?.touched?.currentPassword && Boolean(formik?.errors?.currentPassword)}
                helperText={formik?.touched?.currentPassword && formik?.errors?.currentPassword}
                required
              />
            </div>
            <div className="mb-6" style={{ cursor: "pointer" }}>
              <TextField
                fullWidth={true}
                id={`password`}
                name={`password`}
                label={`Masukkan Kata Sandi Baru`}
                InputLabelProps={{ shrink: true }}
                placeholder={'Contoh : AB23e*'}
                value={formik?.values?.password}
                onChange={formik?.handleChange}
                onBlur={formik.handleBlur}
                error={formik?.touched?.password && Boolean(formik?.errors?.password)}
                helperText={formik?.touched?.password && formik?.errors?.password}
                required
              />
            </div>
          </div>
        </MainDialog>
        <button type={'submit'} ref={buttonRef} id="update-pass" className={'hidden'}>Submit</button>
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
        title={'Ubah Kata Sandi berhasil!'}
        variant={'success'}
        onClickOuterDialog={() => setSuccess(true)}
        primaryButtonProps={{
          label: 'Ok',
          onClick(): void | Promise<void> {
            handleCloseDialog()
            setSuccess(false)
            if (props.callback) {
              props.callback()
            }
          }
        }}
      />
    </div>
  )

}

export default MyProfileUpdatePass