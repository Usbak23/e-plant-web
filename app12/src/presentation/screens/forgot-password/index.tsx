import { ComponentProps } from '@app/model/ComponentProps'
import { ErrorType, HTTPErrorType } from '@app/model/ResponseType'
import Alert from '@components/alert'
import ArvisLogo from '@components/arvis-logo'
import ConfirmationDialog from '@components/confirmation-dialog'
import React, { useEffect } from 'react'
import { Button, Grid, TextField, Theme, Typography } from '@mui/material'
import { Form, Formik, FormikHelpers } from 'formik'
import * as Yup from 'yup'
import { makeStyles } from '@mui/styles'
import * as routes from '@app/presentation/components/routes/constant'

const initialValue = {
  email: ''
}

const useStyles = makeStyles((theme: Theme) => ({
  noBorder: {
    border: "none",
  },
}))

declare type ForgotFormValueType = typeof initialValue
const ForgotPassForm: React.FC<ComponentProps> = props => {
  const classes = useStyles()
  const validationSchema = Yup.object({
    email: Yup.string().email('Email yang anda masukkan tidak valid').required('Email wajib di masukkan')
  })
  const handleSubmit = async (values: ForgotFormValueType, actions: FormikHelpers<ForgotFormValueType>) => {
    try {
      await props.dispatch.user.profile.forgotPassword({
        email: values.email,
        options: { headers: {} }
      }).unwrap()
    } catch (e) {
      setOpenDialogError(true)
    }
  }
  const forgetPasswordStatus = props.db.user.forgotPasswordStatus
  const error: HTTPErrorType = forgetPasswordStatus.error
  const [openDialogError, setOpenDialogError] = React.useState(false)

  return (
    <>
      {forgetPasswordStatus.data ?
        <Alert
          severity={'success'}
          message={'Periksa email untuk reset password'}
          code={200}
          title={'Berhasil'} >
        </Alert> : null}
      <Formik
        initialValues={initialValue}
        onSubmit={handleSubmit}
        validationSchema={validationSchema}
      >
        {({ values, errors, ...formikProps }) => (
          <Form id={'forget-password-form'} aria-label={'form'} noValidate>
            <TextField
              size={'medium'}
              id="email"
              type="text"
              name="email"
              margin="normal"
              placeholder="Email"
              value={values.email}
              onChange={formikProps.handleChange}
              error={formikProps.touched.email && Boolean(errors.email) || Boolean(error?.message)}
              helperText={formikProps.touched.email && errors.email || error?.message}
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
              <Button size={'large'} className="text-sm font-medium rounded-md text-secondary" type="submit" color="secondary" variant="contained" fullWidth disabled={!formikProps.isValid || forgetPasswordStatus.loading}>
                Atur Ulang Kata Sandi
              </Button>
            </Grid>
            <Grid item xs style={{ textAlign: 'center', marginTop: 24 }}>
              <Button className="text-sm font-medium bg-black-primary rounded-md text-secondary" variant="outlined" fullWidth component={"button"} href={routes.SIGNIN}>
                <Typography variant="subtitle1" style={{ color: '#FFF' }}>Masuk</Typography>
              </Button>
            </Grid>
          </Form>
        )}
      </Formik>
      {
        (error?.message !== 'Token sudah terkirim, Silahkan mengulangi lagi setelah 5 menit') ?
          undefined
          :
          (
            <ConfirmationDialog
              open={openDialogError}
              title={error?.message || 'Error'}
              variant={error?.severity}
              onClickOuterDialog={() => setOpenDialogError(false)}
            />
          )
      }
    </>
  )
}


const ForgotPasswordScreen: React.FC<ComponentProps> = props => {

  useEffect(() => {
    return () => {
      props.dispatch.user.profile.clearStateForgotPasswordRequest()
    }
  }, [])

  return (
    <div className="min-h-screen flex flex-col justify-center bg-black-primary">
      <div className="mt-4 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="text-center">
          <ArvisLogo />
          <Typography variant={'h2'} className="text-center text-4xl text-secondary leading-9 font-bold">
            Lupa Kata Sandi
          </Typography>
          <Typography className="text-secondary px-4 md:px-16 mt-5 md:mt-8">
            {"Silahkan hubungi Admin jika tidak memiliki email"}
          </Typography>
        </div>
        <div className="mt-5 bg-white py-8 px-4 sm:px-10">
          <ForgotPassForm {...props} />
        </div>
      </div>
    </div>
  )
}

export default ForgotPasswordScreen