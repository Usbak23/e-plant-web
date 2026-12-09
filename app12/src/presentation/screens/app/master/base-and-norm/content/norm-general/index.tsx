import React, { useState, useEffect, useRef } from 'react'
import { ComponentProps } from '@app/model/ComponentProps'
import {
  Box,
  Button,
  Container,
  Grid,
  TextField,
  Typography,
} from '@mui/material'
import { useFormik } from 'formik'
import { NormFormData } from '@app/model/BaseAndNorm'
import parseInt from 'lodash/parseInt'
import toNumber from 'lodash/toNumber'
import * as Yup from 'yup'
import NumberFormat from 'react-number-format'
import { HTTPErrorType } from '@app/model/ResponseType'
import ConfirmationDialog from '@app/presentation/components/confirmation-dialog'
import { Theme } from '@mui/material/styles'
import makeStyles from '@mui/styles/makeStyles'
import Access from '@domain/utils/accesses'
import { useAccessValue } from '@domain/utils/hooks/access'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'
import Backdrop from '@mui/material/Backdrop'
import CircularProgress from '@mui/material/CircularProgress'

const useStyles = makeStyles((theme: Theme) => ({
  customDisable: {
    '& .MuiInputBase-input.Mui-disabled': {
      '-webkit-text-fill-color': 'rgba(0, 0, 0, 0.38)',
      color: '#515151',
      background: '#E5E5E5',
      borderRadius: 'inherit',
      variant: 'outlined',
    },
    '&  .MuiFormLabel-root.Mui-disabled': {
      color: '#24272B',
    },
    '& .MuiSvgIcon-root': {
      display: 'none !important',
    },
    '& .MuiOutlinedInput-notchedOutline': {
      border: 'none',
    },
  },
  backdrop: {
    zIndex: theme.zIndex.drawer + 1,
    color: '#fff',
  },
}))

const NormGeneralSchema = Yup.object().shape({
  assumtionPrice: Yup.number()
    .typeError('Asumsi Harga TBS/Kilogram tidak boleh kosong')
    .required('Asumsi Harga TBS/Kilogram tidak boleh kosong')
    .moreThan(0, 'Asumsi Harga TBS/Kilogram tidak boleh kosong'),
  hkPerHaHarvest: Yup.number()
    .typeError('HK/Ha Panen tidak boleh kosong')
    .required('HK/Ha Panen tidak boleh kosong')
    .moreThan(0, 'HK/Ha Panen tidak boleh kosong'),
  harvestCost: Yup.number()
    .typeError('Biaya Panen/Kilogram tidak boleh kosong')
    .required('Biaya Panen/Kilogram tidak boleh kosong')
    .moreThan(0, 'Biaya Panen/Kilogram tidak boleh kosong'),
})

export interface ComponentPropsWithLoader extends ComponentProps {
  counterLoading?: any
  currentTimer?: any
}

const NormGeneralForm: React.FC<ComponentPropsWithLoader> = (props) => {
  const roleModules = props?.db?.user?.currentUser?.data?.role?.roleModules
  const access = {
    master: {
      baseAndNormManage: useAccessValue(
        roleModules,
        Access.BASE_AND_NORM_MANAGE
      ),
    },
  }
  const c = useStyles()
  const statusNetwork = networkStatus()
  const q = props?.router?.query as { organizationId: string; year: string }
  const [enabled, setEnable] = useState(false)
  const [status, setStatus] = useState({
    error: false,
    success: false,
  })
  const createError = props.db.ePlantation.baseAndNorm.createNorm
    .error as HTTPErrorType
  const normDetail = props?.db?.ePlantation?.baseAndNorm?.detailNorm
  const initialValues: NormFormData = {
    assumtionPrice: 0,
    hkPerHaHarvest: 0,
    harvestCost: 0,
  }
  const formik = useFormik({
    initialValues: initialValues,
    onSubmit: async (values) => {
      try {
        const queryParams = {
          year: parseInt(q?.year) || 0,
          organizationId: q?.organizationId || '',
          monthlyWageType:
            values?.monthlyWageType ?? 'Perhitungan Upah Bulanan 1',
          boronganWageType:
            values?.boronganWageType ?? 'Perhitungan Upah Borongan 1',
        }
        const val = {
          assumtionPrice: toNumber(values?.assumtionPrice),
          hkPerHaHarvest: toNumber(values?.hkPerHaHarvest),
          harvestCost: toNumber(values?.harvestCost),
        }
        const finalValues = Object.assign(val, queryParams)
        await props?.dispatch?.ePlantation?.baseAndNorm
          ?.createNorm(finalValues)
          .unwrap()
          .then(() => {
            setStatus({ ...status, success: true })
            setEnable(false)
            getDetailNorma()
          })
          .catch((e) => {
            setStatus({ ...status, error: true })
          })
      } catch (e) {
        setStatus({ ...status, error: true })
      }
    },
    validationSchema: NormGeneralSchema,
  })
  async function getDetailNorma() {
    try {
      props?.dispatch?.ePlantation?.baseAndNorm
        ?.getNormDetail({
          organizationId: q?.organizationId,
          year: parseInt(q?.year),
        })
        .unwrap()
    } catch (e) {}
  }
  useEffect(() => {
    if (q?.year && q?.organizationId) {
      getDetailNorma()
    }
  }, [q?.organizationId, q?.year])
  useEffect(() => {
    formik.setFieldValue('assumtionPrice', normDetail?.data?.assumtionPrice)
    formik.setFieldValue('hkPerHaHarvest', normDetail?.data?.hkPerHaHarvest)
    formik.setFieldValue('harvestCost', normDetail?.data?.harvestCost)
    formik.setFieldValue('monthlyWageType', normDetail?.data?.monthlyWageType)
    formik.setFieldValue('boronganWageType', normDetail?.data?.boronganWageType)
  }, [normDetail?.data])

  useEffect(() => {
    if (normDetail?.loading === true) return
    clearInterval(props?.currentTimer)
  }, [props.currentTimer, props.counterLoading])

  return (
    <Container>
      <form onSubmit={formik.handleSubmit} noValidate>
        <Grid container spacing={3}>
          <Grid item xs={12} md={12}>
            <NumberFormat
              customInput={TextField}
              className={enabled ? '' : c?.customDisable}
              variant="outlined"
              id={'assumtionPrice'}
              name={'assumtionPrice'}
              prefix="Rp. "
              value={formik.values.assumtionPrice}
              decimalSeparator=","
              thousandSeparator="."
              label={'Asumsi Harga TBS/Kilogram'}
              decimalScale={2}
              isNumericString={true}
              autoComplete="off"
              placeholder={'Contoh Rp.15.000'}
              onValueChange={(val) =>
                formik.setFieldValue('assumtionPrice', val.value)
              }
              onBlur={formik.handleBlur}
              error={
                formik.touched.assumtionPrice &&
                Boolean(formik.errors.assumtionPrice)
              }
              InputLabelProps={{ shrink: true }}
              helperText={
                formik.touched.assumtionPrice && formik.errors.assumtionPrice
              }
              required
              disabled={!enabled}
            />
          </Grid>
          <Grid item xs={12} md={12}>
            <NumberFormat
              customInput={TextField}
              className={enabled ? '' : c?.customDisable}
              variant="outlined"
              id={'harvestCost'}
              name={'harvestCost'}
              prefix="Rp. "
              value={formik.values.harvestCost}
              decimalSeparator=","
              thousandSeparator="."
              label={'Biaya Panen/Kilogram'}
              InputLabelProps={{ shrink: true }}
              decimalScale={2}
              isNumericString={true}
              autoComplete="off"
              placeholder={'Contoh Rp.15.000'}
              onValueChange={(val) =>
                formik.setFieldValue('harvestCost', val.value)
              }
              onBlur={formik.handleBlur}
              error={
                formik.touched.harvestCost && Boolean(formik.errors.harvestCost)
              }
              helperText={
                formik.touched.harvestCost && formik.errors.harvestCost
              }
              required
              disabled={!enabled}
            />
          </Grid>
          <Grid item xs={12} md={12}>
            <TextField
              fullWidth={true}
              className={enabled ? '' : c?.customDisable}
              id={`hkPerHaHarvest`}
              name={`hkPerHaHarvest`}
              label={'HK/Ha Panen'}
              InputLabelProps={{ shrink: true }}
              type={'number'}
              placeholder={'Contoh : 3'}
              value={formik?.values?.hkPerHaHarvest}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              required
              disabled={!enabled}
              error={
                formik.touched.hkPerHaHarvest &&
                Boolean(formik?.errors.hkPerHaHarvest)
              }
              helperText={
                formik.touched.hkPerHaHarvest && formik?.errors.hkPerHaHarvest
              }
              // @ts-ignore
              onWheel={(event) => event.target.blur()}
            />
          </Grid>
          <Grid item xs={12} md={12} />
          {access?.master?.baseAndNormManage && (
            <>
              <Grid item xs={12} md={6}>
                <Button
                  sx={{ width: '100%' }}
                  onClick={() => {
                    setEnable(true)
                  }}
                >
                  Ubah Norma
                </Button>
              </Grid>
              <Grid item xs={12} md={6}>
                <Button
                  sx={{ width: '100%' }}
                  type="submit"
                  disabled={!enabled}
                >
                  Simpan Norma
                </Button>
              </Grid>
            </>
          )}
        </Grid>
      </form>
      {statusNetwork === 'Offline' ? (
        <ConfirmationDialog
          open={status.error}
          title={'Periksa internet atau server anda'}
          variant={createError?.severity || 'error'}
          onClickOuterDialog={() => setStatus({ ...status, error: false })}
          primaryButtonProps={{
            label: 'Ok',
            onClick: () => {
              setStatus({ ...status, error: false })
              if (
                createError?.code === 403 ||
                createError?.message === "you're not allowed to access"
              ) {
                props?.router?.replace('/404')
              }
            },
          }}
        />
      ) : (
        <ConfirmationDialog
          open={status.error}
          title={createError?.message || 'Error'}
          variant={createError?.severity || 'error'}
          onClickOuterDialog={() => setStatus({ ...status, error: false })}
          primaryButtonProps={{
            label: 'Ok',
            onClick: () => {
              setStatus({ ...status, error: false })
              if (
                createError?.code === 403 ||
                createError?.message === "you're not allowed to access"
              ) {
                props?.router?.replace('/404')
              }
            },
          }}
        />
      )}
      <ConfirmationDialog
        open={status.success}
        title={'Norma Umum berhasil disimpan!'}
        variant={'success'}
        onClickOuterDialog={() => setStatus({ ...status, success: false })}
        primaryButtonProps={{
          label: 'Ok',
          onClick(): void | Promise<void> {
            setStatus({ ...status, success: false })
          },
        }}
      />
    </Container>
  )
}

const NormGeneral: React.FC<ComponentPropsWithLoader> = (props) => {
  const normDetail = props?.db?.ePlantation?.baseAndNorm?.detailNorm
  const [loadTime, setLoadTime] = useState(false)
  const c = useStyles()
  const timer = useRef(null)

  // useEffect(() => {
  //     const timer = setTimeout(() => setLoadTime(false), 1000);
  //     return () => clearTimeout(timer);
  // }, [loadTime])

  useEffect(() => {
    if (normDetail?.loading) {
      const timer = setTimeout(() => setLoadTime(true), 1000)
      return () => clearTimeout(timer)
    } else {
      setLoadTime(false)
    }
  }, [normDetail?.loading])

  return (
    <Container maxWidth={false}>
      <Box className="flex justify-center" style={{ padding: 18 }}>
        <Typography sx={{ fontSize: '24px', fontWeight: '600' }}>
          Norma Umum
        </Typography>
      </Box>
      <Box className="my-8">
        {
          <Backdrop className={c.backdrop} open={Boolean(loadTime)}>
            <CircularProgress color="inherit" />
          </Backdrop>
        }
        {
          <NormGeneralForm
            {...props}
            counterLoading={loadTime}
            currentTimer={timer.current}
          />
        }
      </Box>
    </Container>
  )
}

export default NormGeneral
