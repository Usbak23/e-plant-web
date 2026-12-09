import { ComponentProps } from '@app/model/ComponentProps'
import { ErrorType } from '@app/model/ResponseType'
import ArvisLogo from '@components/arvis-logo'
import ConfirmationDialog from '@components/confirmation-dialog'
import routes from '@presentation/Routes'
import React from 'react'
import * as Yup from 'yup'
import { Button, Grid, TextField, Theme, Typography } from '@mui/material'
import { Form, Formik, FormikHelpers } from 'formik'
import { makeStyles } from '@mui/styles'
import { useDispatch } from 'react-redux'
import { changePassword } from '@domain/redux/user/actions'


const initialValue = {
  password: '',
  confirmPassword: ''
}

const useStyles = makeStyles((theme: Theme) => ({
  noBorder: {
    border: 'none',
  },
}))

declare type ResetFormValueType = typeof initialValue

const ResetForm: React.FC<ComponentProps> = props => {
  const router = props.router
  const q = router?.query as { email: string, token: string }
  const db = props.db
  const resetPassword = db.user.changePasswordStatus
  const error: ErrorType = resetPassword.error
  const [openSuccess, setOpenSuccess] = React.useState(false)
  const [openFailure, setOpenFailure] = React.useState(false)
  const dispatch = props.dispatch
  const classes = useStyles()
  const validationSchema = Yup.object({
    password: Yup.string().min(8, 'Kata Sandi minimal 8 karakter').required('Mohon masukan kata sandi yang benar'),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref('password'), null], 'Kata sandi tidak sesuai')
  })

  const handleSubmit = (values: ResetFormValueType, actions: FormikHelpers<ResetFormValueType>) => {
    dispatch.user.profile.changePassword({
      password: values.password,
      token: q?.token,
      email: q?.email
    }).unwrap()
      .then((_) => {
        setOpenSuccess(true)
      })
      .catch((_) => {
        setOpenFailure(true)
      })
  }

  return (
    <>
      <Formik
        initialValues={initialValue}
        onSubmit={handleSubmit}
        validationSchema={validationSchema}
      >
        {({ values, errors, ...formikProps }) => (
          <Form id={'reset-pasword-form'} aria-label={'form'} noValidate>
            <TextField
              size={'medium'}
              id="password"
              type="password"
              variant="outlined"
              name="password"
              margin="normal"
              placeholder="Kata sandi baru"
              value={values.password}
              onChange={formikProps.handleChange}
              error={formikProps.touched.password && Boolean(errors.password)}
              helperText={formikProps.touched.password && errors.password}
              fullWidth
              required
              sx={{
                '& .Mui-error': { borderRadius: 3 },
              }}
              inputProps={{
                style: { backgroundColor: '#515151', color: '#fff', borderRadius: 15 },
                classes: { notchedOutline: classes.noBorder }
              }}
            />
            <TextField
              size={'medium'}
              id="confirmPassword"
              type="password"
              variant="outlined"
              name="confirmPassword"
              margin="normal"
              placeholder="Konfirmasi kata sandi baru"
              value={values.confirmPassword}
              onChange={formikProps.handleChange}
              error={formikProps.touched.confirmPassword && Boolean(errors.confirmPassword)}
              helperText={formikProps.touched.confirmPassword && errors.confirmPassword}
              fullWidth
              required
              sx={{
                '& .Mui-error': { borderRadius: 3 },
              }}
              inputProps={{
                style: { backgroundColor: '#515151', color: '#fff', borderRadius: 15 },
                classes: { notchedOutline: classes.noBorder }
              }}
            />
            <Grid item xs style={{ textAlign: 'center', marginTop: 12 }}>
              <Button
                size={'large'}
                className="text-sm font-medium rounded-md text-secondary"
                type="submit"
                color="secondary"
                variant="contained"
                fullWidth
                disabled={!formikProps.isValid || resetPassword.loading}
              >
                Atur Ulang Kata Sandi
              </Button>
            </Grid>
          </Form>
        )}
      </Formik>
      <ConfirmationDialog
        open={openSuccess}
        title={'Password berhasil diganti'}
        message={'Silahkan masuk ke halaman untuk melanjutkan'}
        onClickOuterDialog={() => setOpenSuccess(false)}
        variant={'success'}
        disableOuterClick
        primaryButtonProps={{
          label: 'Ok',
          onClick(): void | Promise<void> {
            router.push(routes.signIn)
          }
        }}
      />
      <ConfirmationDialog
        open={openFailure}
        title={error?.code || 'Error'}
        message={error?.message || 'Gagal atur ulang kata sandi'}
        onClickOuterDialog={() => setOpenFailure(false)}
        variant={'error'}
        primaryButtonProps={{
          label: 'Oke',
          onClick(): void | Promise<void> {
            setOpenFailure(false)
          }
        }}
      />
    </>
  )
}

const ResetPasswordScreen: React.FC<ComponentProps> = props => {
  return (
    <div className="min-h-screen flex flex-col justify-center bg-black-primary">
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="text-center">
          <ArvisLogo />
          <Typography variant={'h2'} className="text-center text-4xl text-secondary leading-9 font-bold">
            Atur Ulang Kata Sandi
          </Typography>
          <Typography className="text-secondary px-4 md:px-16 mt-5 md:mt-8">
            {'Masukan kata sandi baru Anda pada kolom di bawah ini'}
          </Typography>
        </div>
        <div className="mt-5 bg-white py-8 px-4 sm:px-10">
          <ResetForm {...props} />
        </div>
      </div>
    </div>
  )
}

export default ResetPasswordScreen