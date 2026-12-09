import { ComponentProps } from '@app/model/ComponentProps'
import { ErrorType, HTTPErrorType } from '@app/model/ResponseType'
import * as regex from '@app/presentation/utils/regex'
import ArvisLogo from '@components/arvis-logo'
import Button from '@components/button'
import LoadingButton from '@mui/lab/LoadingButton';
import Checkbox from '@components/checkbox'
import ConfirmationDialog from '@components/confirmation-dialog'
import Link from '@components/link'
import { LoginErrorDetail } from '@domain/services/user/Auth'
import { Grid, IconButton, TextField, Theme, Typography } from '@mui/material'
import { makeStyles } from '@mui/styles'
import routes from '@presentation/Routes'
import InputAdornment from '@mui/material/InputAdornment';
import Cookies from 'js-cookie'
import { Form, Formik, FormikHelpers } from 'formik'
import React, { useEffect, useRef, useState } from 'react'
import * as Yup from 'yup'
import { useDispatch } from 'react-redux'
import { loginWithNipOrEmail } from '@domain/redux/user/actions'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogActions from '@mui/material/DialogActions'
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import VisibilityIcon from '@mui/icons-material/Visibility';


const initialValue = {
  email_nip: '',
  password: '',
  remember_me: false,
  showPassword: false,
}

const useStyles = makeStyles((theme: Theme) => ({
  noBorder: {
    border: 'none',
    backgroundColor: 'transparent',

  }
}))

declare type SignInFormValueType = typeof initialValue
const LoginForm: React.FC<ComponentProps> = ({ db, router, dispatch, ...props }) => {
  const classes = useStyles()
  const [open, setOpen] = React.useState(false)
  const emailOrNipRef = useRef<HTMLInputElement>(null)
  const currentUser = db.user.currentUser
  const [stateLoading, setStateLoading] = useState(false)

  const currentUserError = currentUser.error as ErrorType
  const authStatus = db.user.authStatus
  const authError = authStatus.error as HTTPErrorType<LoginErrorDetail>
  const error = authError || currentUserError
  const validationSchema = Yup.object({
    email_nip: Yup.string()
      .required("Tidak boleh kosong")
      .min(8, 'NIP salah, mohon masukan NIP yang benar'),
    password: Yup
      .string()
      .min(8, 'Kata sandi minimal 8 karakter')
      .required('Tidak boleh kosong'),
    remember_me: Yup.string()
  })
  const handleSubmit = async (values: SignInFormValueType, actions: FormikHelpers<SignInFormValueType>) => {
    const r = await dispatch.user.auth.loginWithEmailPassword({
      nipOrEmail: values.email_nip,
      password: values.password,
      rememberMe: values.remember_me,
    })
    if (r.meta?.requestStatus === 'fulfilled') {
      await dispatch.user.profile.getCurrentUser({}).unwrap()?.then((resp) => {
        if (resp.status >= 200 && resp.status < 300) {
          const dataRoleModules = resp?.data?.response?.role?.roleModules
          localStorage.setItem("roleModules", JSON.stringify(dataRoleModules))
        }
      })
      const wait = (timeToDelay: number | undefined) => new Promise((resolve) => setTimeout(resolve, timeToDelay));
      // === Usage ===
      // Some code before
      setTimeout(() => {
        setStateLoading(true)
      }, 1000)
      await wait(2000);
      await router.push(routes.dashboard)
    } else {
      setStateLoading(false)
      setOpen(true)
    }
  }


  return (
    <>
      <Formik
        initialValues={initialValue}
        onSubmit={handleSubmit}
        validationSchema={validationSchema}
      >
        {({ values, errors, ...formikProps }) => (
          <Form id={'login-form'} aria-label={'form'} noValidate>
            <TextField
              size={'medium'}
              id="email_nip_sign_in"
              type="text"
              variant="outlined"
              name="email_nip"
              margin="normal"
              placeholder="NIP"
              value={values.email_nip}
              onChange={formikProps.handleChange}
              error={formikProps.touched.email_nip && Boolean(errors.email_nip) || Boolean(error?.errorDetail?.nipOrEmail)}
              helperText={formikProps.touched.email_nip && errors.email_nip || error?.errorDetail?.nipOrEmail}
              fullWidth
              required
              sx={{
                '& .Mui-error': { borderRadius: 3 },
              }}
              InputProps={{
                style: { backgroundColor: '#515151', color: '#fff', borderRadius: 15 },
                classes: { notchedOutline: classes.noBorder },
                ref: emailOrNipRef,
              }}
            />
            <TextField
              size={'medium'}
              id="password_sign_in"
              name="password"
              margin="normal"
              variant="outlined"
              placeholder="Password"
              type={values.showPassword ? "text" : "password"}
              value={values.password}
              onChange={formikProps.handleChange}
              error={formikProps.touched.password && Boolean(errors.password) || Boolean(error?.errorDetail?.password)}
              helperText={formikProps.touched.password && errors.password || error?.errorDetail?.password}
              fullWidth
              required
              sx={{
                '& .Mui-error': {
                  borderRadius: 3,
                }
              }}
              InputProps={{
                style: { backgroundColor: '#515151', color: '#fff', borderRadius: 15 },
                classes: { notchedOutline: classes.noBorder },
                ref: emailOrNipRef,
                endAdornment: (
                  <InputAdornment position='end'>
                    <IconButton
                      onClick={() => {
                        formikProps.setValues({ ...values, showPassword: !values.showPassword })
                      }}
                      style={{ color: '#9C9C9C' }}
                      onMouseDown={(event: any) => {
                        event.preventDefault()
                      }}
                    >
                      {values.showPassword ? <VisibilityIcon /> : <VisibilityOffIcon />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <div className="mt-4 flex flex-row">
              <div className="text-secondary" style={{ flexGrow: 1 }}>
                <Checkbox
                  name={'remember_me'}
                  label={'Ingat Saya'}
                  formControlLabelProps={{
                    className: 'text-secondary'
                  }}
                  labelProps={{
                    style: { color: '#fff' }
                  }}
                  checkboxProps={{
                    style: { color: '#fff' }
                  }}
                />
              </div>
              <div className="mt-3">
                <Link href={routes.forgotPassword} variant="subtitle1" style={{ color: '#FFF' }}>Lupa kata sandi?</Link>
              </div>
            </div>
            <Grid item xs style={{ textAlign: 'center', marginTop: 12 }}>
              <LoadingButton
                loading={stateLoading}
                className="text-sm font-medium rounded-md text-secondary"
                size={'medium'}
                type="submit"
                color="secondary"
                variant="contained"
                disabled={!formikProps.isValid || authStatus.loading}
                fullWidth
              >Masuk</LoadingButton>
            </Grid>
          </Form>
        )}
      </Formik>
      {(error?.code !== 401) || (error?.code !== 200) && (
        <ConfirmationDialog
          open={open}
          title={error?.code || 'Terjadi Kesalahan'}
          message={error?.message || 'Gagal masuk halaman anggota'}
          onClickOuterDialog={() => setOpen(false)}
          variant={'error'}
          primaryButtonProps={{
            label: 'Oke',
            onClick(): void | Promise<void> {
              setOpen(false)
            }
          }}
        />
      )
      }
    </>
  )
}

const SignInScreen: React.FC<ComponentProps> = props => {

  useEffect(() => {
    if (Cookies.get("idToken")) {
      props.dispatch.user.profile.getCurrentUser({});
    }
    return () => {
      props.dispatch.user.auth.clearStateAuthRequest()
    }
  }, [])

  return (
    <div data-cy="login-1632230921" className="min-h-screen flex flex-col justify-center bg-black-primary">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="text-center">
          <ArvisLogo />
          <Typography variant={'h2'} className="text-center text-4xl leading-9 font-bold" style={{ color: '#fff' }}>
            Masuk
          </Typography>
          <Typography className="px-4 md:px-16 mt-5 md:mt-8" style={{ color: '#fff' }}>
            {'Masukan NIP dan juga kata sandi Anda pada kolom di bawah ini'}
          </Typography>
        </div>
        <div className="mt-5 bg-white py-8 px-4 sm:px-10">
          <LoginForm {...props} />
        </div>
      </div>
    </div>
  )
}

export default SignInScreen
