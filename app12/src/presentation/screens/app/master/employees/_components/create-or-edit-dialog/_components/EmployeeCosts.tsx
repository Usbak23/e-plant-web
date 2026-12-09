import React from 'react'
import {FormHelperText, Grid, TextField, Typography} from '@mui/material'
import {FormikProps} from 'formik'
import {EmployeeFormData} from '@app/model/Employee'
import {useRoleDetail} from '@domain/redux/user/role/hook'
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';

const EmployeeCosts: React.FC<{formik: FormikProps<EmployeeFormData>}> = ({formik}) => {
  const {values, errors, ...formikProps} = formik
  const roleDetail = useRoleDetail(values.roleId || null)
  const unit = roleDetail?.roleCategory?.includes('Panen') ? 'Rp/Kg' : 'Rp/Ha'
  const ErrorAlert = (
    <Grid item xs={12}>
      <Alert severity="error">
        <AlertTitle>Error</AlertTitle>
        Mohon periksa kembali form Anda — <strong>data tidak valid!</strong>
      </Alert>
    </Grid>
  )
  return (
    <div className={'my-8'}>
      <Grid container spacing={3}>
        {!formik?.isValid ? ErrorAlert : null}
        <Grid item xs={12}>
          <Typography variant={'h3'}>Biaya Karyawan Borongan Panen</Typography>
        </Grid>
        <Grid item xs={12}>
          <TextField
            placeholder={'Contoh : 1000'}
            label={`Upah (${unit})`}
            type={'number'}
            name={'costEmployees.wages'}
            id={'costEmployees.wages'}
            value={values.costEmployees.wages}
            onChange={formikProps.handleChange}
            onBlur={formikProps.handleBlur}
            error={formikProps.touched.costEmployees?.wages && Boolean(errors.costEmployees?.wages)}
            helperText={formikProps.touched.costEmployees?.wages && errors.costEmployees?.wages}
            fullWidth
            required
          />
        </Grid>
        <Grid item xs={12} />
        <Grid item xs={12}>
          <Typography variant={'h3'}>Potongan Mutu Ancak</Typography>
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            placeholder={'Contoh : 1000'}
            label={`Buah Matang Tidak Dipanen (${unit})`}
            type={'number'}
            name={'costEmployees.ripeFruitNotHarvested'}
            id={'costEmployees.ripeFruitNotHarvested'}
            value={values.costEmployees.ripeFruitNotHarvested}
            onChange={formikProps.handleChange}
            onBlur={formikProps.handleBlur}
            error={formikProps.touched.costEmployees?.ripeFruitNotHarvested && Boolean(errors.costEmployees?.ripeFruitNotHarvested)}
            helperText={formikProps.touched.costEmployees?.ripeFruitNotHarvested && errors.costEmployees?.ripeFruitNotHarvested}
            fullWidth
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            placeholder={'Contoh : 100'}
            label={`Buah Matahari (${unit})`}
            type={'number'}
            name={'costEmployees.sunFruit'}
            id={'costEmployees.sunFruit'}
            value={values.costEmployees.sunFruit}
            onChange={formikProps.handleChange}
            onBlur={formikProps.handleBlur}
            error={formikProps.touched.costEmployees?.sunFruit && Boolean(errors.costEmployees?.sunFruit)}
            helperText={formikProps.touched.costEmployees?.sunFruit && errors.costEmployees?.sunFruit}
            fullWidth
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            placeholder={'Contoh : 500'}
            label={`Brondolan di Piringan & Pasar Pikul (${unit})`}
            type={'number'}
            name={'costEmployees.looseOnThePlate'}
            id={'costEmployees.looseOnThePlate'}
            value={values.costEmployees.looseOnThePlate}
            onChange={formikProps.handleChange}
            onBlur={formikProps.handleBlur}
            error={formikProps.touched.costEmployees?.looseOnThePlate && Boolean(errors.costEmployees?.looseOnThePlate)}
            helperText={formikProps.touched.costEmployees?.looseOnThePlate && errors.costEmployees?.looseOnThePlate}
            fullWidth
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            placeholder={'Contoh : 100'}
            label={`Brondolan di TPH (${unit})`}
            type={'number'}
            name={'costEmployees.looseOnTph'}
            id={'costEmployees.looseOnTph'}
            value={values.costEmployees.looseOnTph}
            onChange={formikProps.handleChange}
            onBlur={formikProps.handleBlur}
            error={formikProps.touched.costEmployees?.looseOnTph && Boolean(errors.costEmployees?.looseOnTph)}
            helperText={formikProps.touched.costEmployees?.looseOnTph && errors.costEmployees?.looseOnTph}
            fullWidth
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            placeholder={'Contoh : 500'}
            label={`Pelepah Sengkleh (${unit})`}
            type={'number'}
            name={'costEmployees.brokenMidrib'}
            id={'costEmployees.brokenMidrib'}
            value={values.costEmployees.brokenMidrib}
            onChange={formikProps.handleChange}
            onBlur={formikProps.handleBlur}
            error={formikProps.touched.costEmployees?.brokenMidrib && Boolean(errors.costEmployees?.brokenMidrib)}
            helperText={formikProps.touched.costEmployees?.brokenMidrib && errors.costEmployees?.brokenMidrib}
            fullWidth
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            placeholder={'Contoh : 500'}
            label={`Pelepah di Piringan (${unit})`}
            type={'number'}
            name={'costEmployees.midribOnThePlate'}
            id={'costEmployees.midribOnThePlate'}
            value={values.costEmployees.midribOnThePlate}
            onChange={formikProps.handleChange}
            onBlur={formikProps.handleBlur}
            error={formikProps.touched.costEmployees?.midribOnThePlate && Boolean(errors.costEmployees?.midribOnThePlate)}
            helperText={formikProps.touched.costEmployees?.midribOnThePlate && errors.costEmployees?.midribOnThePlate}
            fullWidth
          />
        </Grid>
        <Grid item xs={12} />
        <Grid item xs={12}>
          <Typography variant={'h3'}>Potongan Mutu Buah</Typography>
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            placeholder={'Contoh : 100'}
            label={`Buah Mentah (${unit})`}
            type={'number'}
            name={'costEmployees.rawFruit'}
            id={'costEmployees.rawFruit'}
            value={values.costEmployees.rawFruit}
            onChange={formikProps.handleChange}
            onBlur={formikProps.handleBlur}
            error={formikProps.touched.costEmployees?.rawFruit && Boolean(errors.costEmployees?.rawFruit)}
            helperText={formikProps.touched.costEmployees?.rawFruit && errors.costEmployees?.rawFruit}
            fullWidth
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            placeholder={'Contoh : 100'}
            label={`Buah Busuk (${unit})`}
            type={'number'}
            name={'costEmployees.rottenFruit'}
            id={'costEmployees.rottenFruit'}
            value={values.costEmployees.rottenFruit}
            onChange={formikProps.handleChange}
            onBlur={formikProps.handleBlur}
            error={formikProps.touched.costEmployees?.rottenFruit && Boolean(errors.costEmployees?.rottenFruit)}
            helperText={formikProps.touched.costEmployees?.rottenFruit && errors.costEmployees?.rottenFruit}
            fullWidth
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            placeholder={'Contoh : 100'}
            label={`Buah Lewat Matang (${unit})`}
            type={'number'}
            name={'costEmployees.overripeFruit'}
            id={'costEmployees.overripeFruit'}
            value={values.costEmployees.overripeFruit}
            onChange={formikProps.handleChange}
            onBlur={formikProps.handleBlur}
            error={formikProps.touched.costEmployees?.overripeFruit && Boolean(errors.costEmployees?.overripeFruit)}
            helperText={formikProps.touched.costEmployees?.overripeFruit && errors.costEmployees?.overripeFruit}
            fullWidth
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            placeholder={'Contoh : 100'}
            label={`Gagang Panjang (${unit})`}
            type={'number'}
            name={'costEmployees.longHandle'}
            id={'costEmployees.longHandle'}
            value={values.costEmployees.longHandle}
            onChange={formikProps.handleChange}
            onBlur={formikProps.handleBlur}
            error={formikProps.touched.costEmployees?.longHandle && Boolean(errors.costEmployees?.longHandle)}
            helperText={formikProps.touched.costEmployees?.longHandle && errors.costEmployees?.longHandle}
            fullWidth
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            placeholder={'Contoh : 100'}
            label={`Brondolan Tidak Dikutip (${unit})`}
            type={'number'}
            name={'costEmployees.looseFruitNotQuoted'}
            id={'costEmployees.looseFruitNotQuoted'}
            value={values.costEmployees.looseFruitNotQuoted}
            onChange={formikProps.handleChange}
            onBlur={formikProps.handleBlur}
            error={formikProps.touched.costEmployees?.looseFruitNotQuoted && Boolean(errors.costEmployees?.looseFruitNotQuoted)}
            helperText={formikProps.touched.costEmployees?.looseFruitNotQuoted && errors.costEmployees?.looseFruitNotQuoted}
            fullWidth
          />
        </Grid>
        {!formik?.isValid ? ErrorAlert : null}
      </Grid>
    </div>
  )
}

export default EmployeeCosts