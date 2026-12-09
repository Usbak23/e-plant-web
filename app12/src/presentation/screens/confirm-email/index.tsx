import { ComponentProps } from '@app/model/ComponentProps'
import { ErrorType, HTTPErrorType } from '@app/model/ResponseType'
import Alert from '@components/alert'
import ArvisLogo from '@components/arvis-logo'
import ConfirmationDialog from '@components/confirmation-dialog'
import React, { useEffect, useState } from 'react'
import { Button, Grid, TextField, Theme, Typography } from '@mui/material'
import { Form, Formik, FormikHelpers } from 'formik'
import * as Yup from 'yup'
import { makeStyles } from '@mui/styles'
import * as routes from '@app/presentation/components/routes/constant'

const useStyles = makeStyles((theme: Theme) => ({
  noBorder: {
    border: "none",
  },
  noWrap: {
    whiteSpace: "nowrap"
  },
  breakText: {
    whiteSpace: "break-spaces"
  }
}))

const ConfirmEmailPasswordScreen: React.FC<ComponentProps> = props => {
  const c = useStyles()
  const q = props?.router?.query as { email: string }
  const [emailStatus, setEmailStatus] = useState(false)
  async function confirmationEmail() {
    const finalEmail = q?.email?.replace(" ", "+")
    await props.dispatch.user.profile.confirmEmail({
      email: finalEmail
    })
      .then((e) => {
        const stat = e?.payload === undefined ? false : true
        setEmailStatus(stat)
      })
  }
  useEffect(() => {
    if (q?.email) {
      confirmationEmail()
    }
  }, [q?.email])

  return (
    <div className="min-h-screen flex flex-col justify-center bg-black-primary">
      <div className="mt-4 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="text-center">
          <ArvisLogo />
          <Typography variant={'h2'} className={`text-center text-4xl text-secondary leading-9 font-bold ${c?.noWrap}`}>
            Email {emailStatus ? "Berhasil" : "Gagal"} Dikonfirmasi
          </Typography>
          <Typography className={`text-secondary px-4 md:px-16 mt-5 md:mt-8 ${c?.breakText}`}>
            {`${emailStatus ? "Selamat!!!" : "Maaf"} \n Email anda ${emailStatus ? "telah" : "belum"} terverifikasi. Anda ${!emailStatus ? "belum" : ""} dapat masuk menggunakan email ${emailStatus ? "dan password " : ""}yang terdaftar.`}
          </Typography>
        </div>
        <div className="mt-5 bg-white py-8 px-4 sm:px-10">
          <Button
            size={'large'}
            className="text-sm font-medium rounded-md text-secondary"
            color="secondary"
            variant="contained"
            fullWidth
            onClick={() => {
              props?.router?.push(routes?.SIGNIN)
            }}
          >
            Masuk
          </Button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmEmailPasswordScreen