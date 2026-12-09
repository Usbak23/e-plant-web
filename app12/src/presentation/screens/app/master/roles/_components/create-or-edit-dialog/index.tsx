import { ComponentProps } from '@app/model/ComponentProps'
import MainDialog, { MainDialogProps } from '@components/main-dialog'
import { Grid, TextField, FormControl, InputLabel, Select, MenuItem, FormHelperText } from '@mui/material'
import React, { useEffect, useRef } from 'react'
import * as Yup from 'yup'
import { RoleFormData, RoleType } from '@app/model/Role'
import { useRoleCategoryOptions } from '@domain/redux/e-plantation/master/hook'
import SelectBox from '@components/select-box'
import AccessPermissionCheckbox
  from '@presentation/screens/app/master/roles/_components/create-or-edit-dialog/AccessPermissionCheckbox'
import { HTTPErrorType } from '@app/model/ResponseType'
import { Formik, Form, FormikHelpers, Field, FieldArray } from 'formik'
import { useOrganizationOptions } from '@domain/redux/e-plantation/organization/hook'
import ConfirmationDialog from '@components/confirmation-dialog'
import { moduleTreeToFlat } from '@domain/redux/user/role/hook'
import CircularProgress from '@mui/material/CircularProgress'
import AutocompleteBoxed from '@app/presentation/components/autocomplete-boxed'
import { OptionProps } from '@app/model/Base'
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs'
import Chip from '@mui/material/Chip'
import { useSelector } from 'react-redux'
import { RootState } from '@domain/redux/store'
import InputAdornment from '@mui/material/InputAdornment'
import { makeStyles } from '@mui/styles'
import { Theme } from '@mui/material/styles'
import { NetworkStatus as networkStatus } from '@app/presentation/utils/helper'
import { getRoleGradeWithNumber } from '@presentation/utils/roleGrade'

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


export interface CreateOrEditRoleDialogProps extends ComponentProps {
  isEdit?: boolean
  initEditValue?: RoleType
  openCloseState: MainDialogProps['openCloseState']
  callback?: () => void
}

const CreateOrEditRoleDialog: React.FC<CreateOrEditRoleDialogProps> = ({ db, dispatch, initEditValue, callback, openCloseState, isEdit, ...props }) => {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const classes = useStyles()
  const status = networkStatus()
  const [disableBtn, setDisableBtn] = React.useState(false)
  const title = isEdit ? 'Ubah Peran' : 'Tambah Peran'
  const initialValue: RoleFormData = {
    name: (isEdit && initEditValue?.name) || '',
    roleCategory: (isEdit && initEditValue?.roleCategory) || [],
    organizationId: (isEdit && initEditValue?.organization?.id) || '',
    modules: (isEdit && moduleTreeToFlat(initEditValue?.modules || [])) || [],
    grade: (isEdit && initEditValue?.grade !== undefined) ? initEditValue.grade : 0,
  }
  
  // Debug logging
  console.log('Edit mode:', isEdit);
  console.log('Full initEditValue:', initEditValue);
  console.log('Init grade value:', initEditValue?.grade);
  console.log('Final grade value:', initialValue.grade);
  const notEmptyWarn = 'Tidak boleh kosong'
  const validationSchema = Yup.object({
    name: Yup.string().required("Nama Peran tidak boleh kosong"),
    roleCategory: Yup.array().min(1, "Kategori Peran tidak boleh kosong").required("Kategori Peran tidak boleh kosong"),
    organizationId: Yup.string().required("Organisasi tidak boleh kosong"),
    modules: Yup.array().min(1, "Modul tidak boleh kosong").required("Modul tidak boleh kosong"),
    grade: Yup.number().min(1, "Grade tidak boleh kosong").required("Grade tidak boleh kosong"),
  })
  const [open, setOpenDialog] = openCloseState
  const [error, setError] = React.useState(false)
  const [success, setSuccess] = React.useState(false)
  const createError: HTTPErrorType = db.user.role.createStatus?.error
  const editError: HTTPErrorType = db.user.role.updateStatus?.error
  const organizationOptions = useOrganizationOptions({ type: "all" })
  const roleCategoryOptions = useRoleCategoryOptions()
  const [typeCategoryQueryDebounced, setTypeCategoryQueryDebounced] = React.useState<string | null>(null)
  const [tappedTypeCategory, tapTypeCategory] = React.useState<OptionProps | null>(null)
  const [onSearchTypeCategory$, setOnSearchOrTypeCategory$] = React.useState<Subject<string> | null>(() => new Subject<string>())
  const loadingGetOrganization = useSelector((state: RootState) => state.ePlantation.organization.organizationsList.loading)

  const handleCloseDialog = () => {
    setOpenDialog(false)
    dispatch.user.role.clearStateCreateRole()
    dispatch.user.role.clearStateUpdateRole()
  }


  function isRoleCategoryType(params: any) {
    if (params === 'null' || params === 'undefined' || params === null || params === undefined) {
      return false
    }
    return params
  }

  function removeDuplicates(arr: any[]) {
    const unique: any = {}
    arr.forEach((i: any) => {
      if (!unique[i]) {
        unique[i] = true
      }
    })
    return Object.keys(unique)?.filter(isRoleCategoryType)
  }

  const handleCreateRole = async (values: RoleFormData, actions: FormikHelpers<RoleFormData>) => {
    try {
      const valueRoleCategory: any = removeDuplicates(values.roleCategory)
      const payloadCreate: RoleFormData = {
        name: values.name,
        modules: values.modules,
        organizationId: values.organizationId,
        roleCategory: valueRoleCategory,
        grade: values.grade
      }
      await dispatch.user.role.createRole(payloadCreate).unwrap()
      setSuccess(true)
      actions.resetForm()
    } catch (e) {
      setError(true)
    }
  }

  const handleEditRole = async (values: RoleFormData, actions: FormikHelpers<RoleFormData>) => {
    try {
      const valueRoleCategory: any = removeDuplicates(values.roleCategory)
      const payloadEdit: RoleFormData = {
        name: values.name,
        modules: values.modules,
        organizationId: values.organizationId,
        roleCategory: valueRoleCategory,
        grade: values.grade
      }
      const formEdit = { ...payloadEdit, id: initEditValue?.id! }
      await dispatch.user.role.updateRole(formEdit).unwrap()
      setDisableBtn(true)
      setSuccess(true)
      // actions.resetForm()
    } catch (e) {
      setError(true)
      setDisableBtn(false)
    }
  }

  const handleSubmit = isEdit ? handleEditRole : handleCreateRole

  useEffect(() => {
    const subscription = onSearchTypeCategory$?.pipe(
      debounceTime(800),
      distinctUntilChanged(),
    ).subscribe(setTypeCategoryQueryDebounced)
    return () => {
      setTypeCategoryQueryDebounced(null)
      setOnSearchOrTypeCategory$(null)
      tapTypeCategory(null)
      subscription?.unsubscribe()
    }
  }, [])

  return (
    <>
      <Formik
        initialValues={initialValue}
        onSubmit={handleSubmit}
        validationSchema={validationSchema}
        enableReinitialize
      >
        {(formik) => {
          const { values, errors, ...formikProps } = formik
          return (
            <MainDialog
              openCloseState={openCloseState}
              title={title}
              submitButtonLabel={title}
              buttonRef={buttonRef}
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
              <Form id={`${isEdit ? 'edit' : 'create'}-role-form`} aria-label={'form'} noValidate>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <SelectBox
                      id={'organizationId'}
                      name={'organizationId'}
                      label={'Organisasi'}
                      placeholder='Pilih Organisasi'
                      value={values.organizationId}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      disabled={loadingGetOrganization}
                      error={formikProps.touched.organizationId && Boolean(errors.organizationId)}
                      helperText={formikProps.touched.organizationId && errors.organizationId}
                      options={organizationOptions}
                      className={((loadingGetOrganization === true) ? `${classes.customArrow}` : '')}
                      required
                      fullWidth
                      endAdornment={
                        <InputAdornment position="end">
                          {
                            loadingGetOrganization ?
                              <CircularProgress color={'inherit'} size={20} className={(loadingGetOrganization === true) ? `${classes.customDisable}` : ''} />
                              :
                              null
                          }
                        </InputAdornment>
                      }
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      id={'name'}
                      name={'name'}
                      label={'Nama Peran'}
                      InputLabelProps={{ shrink: true }}
                      placeholder={'Contoh : Mandor Panen'}
                      value={values.name}
                      onChange={formikProps.handleChange}
                      onBlur={formikProps.handleBlur}
                      error={formikProps.touched.name && Boolean(errors.name)}
                      helperText={formikProps.touched.name && errors.name}
                      required
                      fullWidth
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <FormControl fullWidth error={formikProps.touched.grade && Boolean(errors.grade)}>
                      <InputLabel shrink>Grade Peran *</InputLabel>
                      <Select
                        name="grade"
                        value={values.grade}
                        onChange={formikProps.handleChange}
                        onBlur={formikProps.handleBlur}
                        label="Grade Peran *"
                        displayEmpty
                      >
                        <MenuItem value={0} disabled style={{ color: 'rgba(0, 0, 0, 0.6)' }}>
                          Pilih Grade
                        </MenuItem>
                        <MenuItem value={1}>{getRoleGradeWithNumber(1)}</MenuItem>
                        <MenuItem value={2}>{getRoleGradeWithNumber(2)}</MenuItem>
                        <MenuItem value={3}>{getRoleGradeWithNumber(3)}</MenuItem>
                        <MenuItem value={4}>{getRoleGradeWithNumber(4)}</MenuItem>
                        <MenuItem value={5}>{getRoleGradeWithNumber(5)}</MenuItem>
                      </Select>
                      <FormHelperText>
                        {(formikProps.touched.grade && errors.grade) || 'Grade 1 = Tertinggi, Grade 5 = Terendah'}
                      </FormHelperText>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12}>
                    <AccessPermissionCheckbox
                      formik={formik}
                      error={formikProps.touched.modules && Boolean(errors.modules)}
                      helperText={formikProps.touched.modules && errors.modules}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <FieldArray
                      name={'roleCategory'}
                      render={(arrayHelper) => {
                        return (
                          <div>
                            <AutocompleteBoxed
                              id={'roleCategory'}
                              name={'roleCategory'}
                              label={'Kategori Peran'}
                              placeholder={'Cari berdasarkan kategori peran'}
                              options={roleCategoryOptions}
                              clearOnBlur={true}
                              clearOnEscape={true}
                              required
                              error={formikProps.touched.roleCategory && Boolean(errors.roleCategory)}
                              helperText={formikProps.touched.roleCategory && errors.roleCategory}
                              onChange={(event, values2, reasong, detail) => {
                                tapTypeCategory(values2)
                                if (values2) {
                                  arrayHelper.push(values2?.id)
                                }
                              }}
                              onBlur={formikProps.handleBlur}
                              inputTextProps={{
                                onChange: (event) => {
                                  onSearchTypeCategory$?.next(event.target.value)
                                }
                              }}
                            />
                            {
                              values.roleCategory?.map((category: any, index: any) => {
                                return (
                                  <div key={category + index} className={'hidden'}>
                                    <Field name={`category.${index}`} />
                                  </div>
                                )
                              })
                            }
                            <div className={'mt-0'}>
                              {roleCategoryOptions?.filter((cate) => values.roleCategory?.includes(cate?.id))?.map((category, index) => {
                                return (
                                  <Chip
                                    className={'mr-4 mt-2'}
                                    key={category.id + '__' + index}
                                    size={'small'}
                                    label={category.displayValue}
                                    onDelete={() => {
                                      arrayHelper.remove(index)
                                      const selectedRoleCategory = roleCategoryOptions?.filter((e) => values.roleCategory?.includes(e.id))
                                      const data = selectedRoleCategory?.filter(res => res?.id !== category?.id)?.map(r => r?.id)
                                      formikProps.setValues({
                                        ...values,
                                        roleCategory: data
                                      })
                                    }}
                                  />
                                )
                              })}
                            </div>
                          </div>
                        )
                      }}
                    />
                  </Grid>
                </Grid>
                <button type={'submit'} ref={buttonRef} className={'hidden'}>Submit</button>
              </Form>
            </MainDialog>
          )
        }}
      </Formik>
      {
        status === "Offline" ?
          <ConfirmationDialog
            open={error}
            title={'Periksa internet atau server anda'}
            variant={createError?.severity || editError?.severity || 'error'}
            onClickOuterDialog={() => setError(true)}
            primaryButtonProps={{
              label: 'Ok',
              onClick: () => {
                setError(false)
                if ((createError?.code === 403 || editError?.code === 403) || (createError?.message === "you're not allowed to access" || editError?.message === "you're not allowed to access")) {
                  props?.router?.replace("/404")
                }
              }
            }}
          />
          :
          <ConfirmationDialog
            open={error}
            title={createError?.message || editError?.message || 'Error'}
            variant={createError?.severity || editError?.severity || 'error'}
            onClickOuterDialog={() => setError(true)}
            primaryButtonProps={{
              label: 'Ok',
              onClick: () => {
                setError(false)
                if ((createError?.code === 403 || editError?.code === 403) || (createError?.message === "you're not allowed to access" || editError?.message === "you're not allowed to access")) {
                  props?.router?.replace("/404")
                }
              }
            }}
          />

      }

      <ConfirmationDialog
        open={success}
        variant={'success'}
        title={title + ' berhasil!'}
        onClickOuterDialog={() => {
          setSuccess(true)
        }}
        primaryButtonProps={{
          label: 'Ok',
          onClick(): void | Promise<void> {
            // setSuccess(false)
            // handleCloseDialog()
            // setSuccess(false)
            if (callback) {
              callback()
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

export default CreateOrEditRoleDialog