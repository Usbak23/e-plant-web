import React from 'react'
import { Grid, TextField } from '@mui/material'
import Alert from '@mui/material/Alert'
import AlertTitle from '@mui/material/AlertTitle'
import SelectBox from '@components/select-box'
import { useEmployeeOptions } from '@domain/utils/hooks/master'
import { useEmployeeOptionApprovers } from '@domain/redux/e-plantation/employee/hook'
import { Field, FieldArray, FormikProps } from 'formik'
import { EmployeeFormData } from '@app/model/Employee'
import SimpleRadio from '@components/simple-radio'
import { useRoleOptions, useRoleInEmployeeOptions } from '@domain/redux/user/role/hook'
import CircularProgress from '@mui/material/CircularProgress'
import InputAdornment from '@mui/material/InputAdornment'
import { useTypeEmployeeOptions } from '@domain/redux/e-plantation/master/hook'
import AutocompleteBoxed from '@components/autocomplete-boxed'
import { useSelector } from 'react-redux'
import { RootState } from '@domain/redux/store'
import { OptionProps } from '@app/model/Base'
import { makeStyles } from '@mui/styles'
import { Theme } from '@mui/material/styles'

const useStyles = makeStyles((theme: Theme) => ({
  customDisable: {
    "& .MuiSvgIcon-root-MuiSelect-icon": {
      visibility: 'hidden'
    },
  },
  customArrow: {
    "& .MuiSvgIcon-root": {
      display: "none !important"
    },
  }
}));

const GeneralInfo: React.FC<{ formik: FormikProps<EmployeeFormData> } & { isEdit?: boolean, initEdit?: any }> = ({ formik, ...props }) => {
  const { values, errors, ...formikProps } = formik
  const orgIds = (params: any) => {
    if (!params || params.length === 0) return ''
    const data = Array.isArray(params) ? params : Object.values(params)
    return data.filter(Boolean).join(',')
  }
  const classes = useStyles()
  //@ts-ignore
  const organizationIds = values.tmpListDivUniq?.length > 0 ? values?.tmpListDivUniq : values?.organizations
  // Backend mendukung multiple organizationId melalui res.locals.organization
  const orgIdString = organizationIds?.length > 0 ? orgIds(organizationIds) : ''
  const roleOptions = useRoleInEmployeeOptions({ organizationId: orgIdString })
  
  console.log('🔍 GeneralInfo - organizationIds:', organizationIds, 'orgIdString:', orgIdString, 'roleOptions:', roleOptions.length)
  const employeeTypeOptions = useTypeEmployeeOptions({})
  const approvalOptions = useEmployeeOptionApprovers({})
  const approvalOptionFilterByCurrentUser = approvalOptions.filter((e) => e.id !== props?.initEdit?.id)
  const loadingGetRoles = useSelector((state: RootState) => state.user.role.roleList.loading)
  const loadingGetTypesEmployee = useSelector((state: RootState) => state.ePlantation.master.typeEmployees.loading)
  const loadingGetEmployeeList = useSelector((state: RootState) => state.ePlantation.employee.employeesList.loading)
  return (
    <div className={'my-8'}>
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <TextField
            label={`NIP`}
            placeholder={'Contoh : 1000'}
            // disabled={Boolean(props?.isEdit)}
            InputLabelProps={{ shrink: true }}
            type={'text'}
            name={'nip'}
            id={'nip'}
            value={values.nip}
            onChange={formikProps.handleChange}
            onBlur={formikProps.handleBlur}
            error={formikProps.touched.nip && Boolean(errors.nip)}
            helperText={formikProps.touched.nip && errors.nip}
            required
            fullWidth
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            label={`Nama Karyawan`}
            InputLabelProps={{ shrink: true }}
            placeholder={'Contoh : Abdi Darusman'}
            type={'text'}
            name={'name'}
            id={'name'}
            value={values.name}
            onChange={formikProps.handleChange}
            onBlur={formikProps.handleBlur}
            error={formikProps.touched.name && Boolean(errors.name)}
            helperText={formikProps.touched.name && errors.name}
            required
            fullWidth
          />
        </Grid>
        <Grid item xs={12} md={12}>
          <TextField
            label={`Alamat Karyawan`}
            InputLabelProps={{ shrink: true }}
            placeholder={'Contoh : Jl. Mangga Raya Blok B No. 78, Kec. Kebon Jeruk, Kel. Duir Kepa, jakarta Barat, DKI Jakarta 11687'}
            type={'text'}
            name={'address'}
            id={'address'}
            value={values.address}
            onChange={formikProps.handleChange}
            onBlur={formikProps.handleBlur}
            error={formikProps.touched.address && Boolean(errors.address)}
            helperText={formikProps.touched.address && errors.address}
            required
            fullWidth
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            label={`Nomor telepon`}
            InputLabelProps={{ shrink: true }}
            placeholder={'Contoh : 081234567890'}
            type={'text'}
            name={'phoneNumber'}
            id={'phoneNumber'}
            value={values.phoneNumber}
            onChange={formikProps.handleChange}
            onBlur={formikProps.handleBlur}
            error={formikProps.touched.phoneNumber && Boolean(errors.phoneNumber)}
            helperText={formikProps.touched.phoneNumber && errors.phoneNumber}
            required
            fullWidth
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <SimpleRadio
            label={'Jenis Kelamin'}
            required
            defaultValue={'L'}
            value={values.gender}
            error={formikProps.touched.gender && Boolean(errors.gender)}
            helperText={formikProps.touched.gender && errors.gender}
            onChange={formikProps.handleChange}
            options={[
              { id: 'L', value: 'L', displayValue: 'L' },
              { id: 'P', value: 'P', displayValue: 'P' },
            ]}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            label={`Email`}
            InputLabelProps={{ shrink: true }}
            placeholder={'Contoh :  abdi@mail.com'}
            type={'text'}
            name={'email'}
            id={'email'}
            value={values.email}
            onChange={formikProps.handleChange}
            onBlur={formikProps.handleBlur}
            error={formikProps.touched.email && Boolean(errors.email)}
            helperText={formikProps.touched.email && errors.email}
            fullWidth
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <SelectBox
            id={'roleId'}
            placeholder={'Karyawan Panen'}
            name={'roleId'}
            label={'Peran'}
            options={roleOptions}
            value={values.roleId}
            disabled={loadingGetRoles}
            className={((loadingGetRoles === true) ? `${classes.customArrow}` : '')}
            onChange={formikProps.handleChange}
            onBlur={formikProps.handleBlur}
            error={formikProps.touched.roleId && Boolean(errors.roleId)}
            helperText={formikProps.touched.roleId && errors.roleId}
            required
            fullWidth
            endAdornment={
              <InputAdornment position="end">
                {
                  loadingGetRoles ?
                    <CircularProgress color={'inherit'} size={20} className={(loadingGetRoles === true) ? `${classes.customDisable}` : ''} />
                    : null
                }
              </InputAdornment>
            }
          />
        </Grid>
        <Grid item xs={12} md={12}>
          <SelectBox
            id={'typeEmployeeId'}
            placeholder={'Pilih Jenis Karyawan'}
            disabled={loadingGetTypesEmployee}
            className={((loadingGetTypesEmployee === true) ? `${classes.customArrow}` : '')}
            name={'typeEmployeeId'}
            label={'Jenis Karyawan'}
            options={employeeTypeOptions}
            value={values.typeEmployeeId}
            onChange={formikProps.handleChange}
            onBlur={formikProps.handleBlur}
            error={formikProps.touched.typeEmployeeId && Boolean(errors.typeEmployeeId)}
            helperText={formikProps.touched.typeEmployeeId && errors.typeEmployeeId}
            required
            fullWidth
            endAdornment={
              <InputAdornment position="end">
                {
                  loadingGetRoles ?
                    <CircularProgress color={'inherit'} size={20} className={(loadingGetTypesEmployee === true) ? `${classes.customDisable}` : ''} />
                    : null
                }
              </InputAdornment>
            }
          />
        </Grid>
        <Grid item xs={12}>
          <FieldArray
            name={'approvers'}
            render={(arrayHelper) => {
              return (
                <>
                  <AutocompleteBoxed
                    id={'approvers'}
                    name={'approvers'}
                    disabled={loadingGetEmployeeList}
                    loading={loadingGetEmployeeList}
                    options={approvalOptionFilterByCurrentUser}
                    label={'Pemberi Persetujuan'}
                    placeholder={'Cari berdasarkan nama'}
                    multiple
                    value={approvalOptionFilterByCurrentUser.filter((a) => values.approvers.includes(a.id))}
                    error={formikProps.touched.approvers && Boolean(errors.approvers)}
                    helperText={formikProps.touched.approvers && errors.approvers}
                    onChange={(event, values2, reason, detail) => {
                      formikProps.setValues({
                        ...values,
                        approvers: values2.map((v: OptionProps) => v.id)
                      })
                    }}
                    onBlur={formikProps.handleBlur}
                  />
                  {values.approvers.map((approver, index) => {
                    return (
                      <div key={approver + index} className={'hidden'}>
                        <Field name={`approvers.${index}`} />
                      </div>
                    )
                  })}
                </>
              )
            }}
          />
        </Grid>
      </Grid>

    </div>
  )
}

export default GeneralInfo
