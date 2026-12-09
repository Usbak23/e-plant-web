import React, {useEffect} from 'react'
import {Grid} from '@mui/material'
import {Field, FieldArray, FormikProps} from 'formik'
import {EmployeeFormData} from '@app/model/Employee'
import AutocompleteBoxed from '@components/autocomplete-boxed'
import {useSelector} from 'react-redux'
import {RootState} from '@domain/redux/store'
import {Subject} from 'rxjs'
import {debounceTime, distinctUntilChanged} from 'rxjs/operators'
import events from '@domain/redux/events'
import {organizationListToOptionProps, useOrganizationList} from '@domain/redux/e-plantation/organization/hook'
import {OptionProps} from '@app/model/Base'
import Chip from '@mui/material/Chip'
import {divisionListToOptionProps} from '@domain/redux/e-plantation/division/hook'
import {DivisionType} from '@app/model/Division'
import * as _ from 'lodash'
import {useRoleInEmployeeOptions} from '@domain/redux/user/role/hook'

const Workspace: React.FC<{formik: FormikProps<EmployeeFormData>}> = ({formik}) => {
  const {values, errors, ...formikProps} = formik

  /**
   * Organizations Autocomplete
   */
  const loadingOrganization = useSelector((state: RootState) => state.ePlantation.organization.organizationsList.loading)
  const [organizationQueryDebounced, setOrganizationQueryDebounced] = React.useState<string | null>(null)
  const [onSearchOrganization$, setOnSearchOrganization$] = React.useState<Subject<string> | null>(() => new Subject<string>())
  const [tappedOrganization, tapOrganization] = React.useState<OptionProps | null>(null)
  const orgIds = (params: any) => {
    const data = Object.values(params)
    return data.join(',')
  }
  // @ts-ignore
  const roleOptions = useRoleInEmployeeOptions({organizationId: orgIds(values.tmpListDivUniq?.length > 0 ? values?.tmpListDivUniq : values?.organizations)})

  useEffect(() => {
    const subscription = onSearchOrganization$?.pipe(
      debounceTime(800),
      distinctUntilChanged(),
    ).subscribe(setOrganizationQueryDebounced)
    return () => {
      setOrganizationQueryDebounced(null)
      setOnSearchOrganization$(null)
      tapOrganization(null)
      subscription?.unsubscribe()
    }
  }, [])

  useEffect(() => {
    events.ePlantation.organization.getOrganizationList({name: organizationQueryDebounced || ''})
  }, [organizationQueryDebounced])

  const [tmpOrg, setTmpOrg] = React.useState<any>()

  useEffect(() => {
    setTmpOrg(values)
  }, [])

  useEffect(() => {
    if (values && tmpOrg) {
      // @ts-ignore
      if (roleOptions?.find(r => r?.id === values?.roleId && values?.organizations?.find(res => res === r?.org?.id))) {
        formik?.setFieldValue('roleId', tmpOrg?.roleId)
      } else {
        formik?.setFieldValue('roleId', '')
      }
      formik?.setFieldValue('tmpListDivUniq', _.uniq(divisionList?.filter(r => values?.userDivisions?.find(res => res === r?.id))?.map(r => r?.organization?.id)))
    }
  }, [tappedOrganization])

  // const organizationList = useSelector((state: RootState) => state.ePlantation.organization.organizationsList.data || [])
  const organizationList = useOrganizationList({type: "all"})
  const organizationOptions = organizationListToOptionProps(organizationList)
  const selectedOrganizations = organizationOptions.filter((org) => values.organizations.includes(org.id))

  /**
   * Division Autocomplete
   */
  const loadingDivision = useSelector((state: RootState) => state.ePlantation.division.divisionsList.loading)

  const [divisionList, setDivisionList] = React.useState<DivisionType[]>([])
  useEffect(() => {
    const promises = []
    for (const org of values.organizations) {
      promises.push(
        events.ePlantation.division.getDivisionList({organization: org, type: "all"}).unwrap()
      )
    }
    Promise.all(promises).then((value) => {
      const merged = value.flatMap((val) => val?.data?.response || [])
      setDivisionList(merged)
    }).catch((e) => {
      // console.error(e)
    })
  }, [values.organizations])
  useEffect(() => {
    formik?.setFieldValue('tmpListDivUniq', _.uniq(divisionList?.filter(r => values?.userDivisions?.find(res => res === r?.id))?.map(r => r?.organization?.id)))
  }, [values?.userDivisions])

  const divisionOptions = divisionListToOptionProps(divisionList)
  const selectedDivisions = divisionOptions.filter((division) => values.userDivisions.includes(division.id))

  function deleteChip(selected: string) {
    const data = selectedDivisions?.filter(res => res.id !== selected)?.map(r => r.id)
    formikProps.setFieldValue("userDivisions", data)
  }

  return (
    <div className={'my-8'}>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <FieldArray
            name={'organizations'}
            render={(arrayHelper) => {
              return (
                <div>
                  <AutocompleteBoxed
                    id={'organizations'}
                    name={'organizations'}
                    options={organizationOptions}
                    label={'Organisasi'}
                    placeholder={'Cari berdasarkan nama'}
                    disabled={loadingOrganization}
                    loading={loadingOrganization}
                    clearOnBlur={true}
                    clearOnEscape={true}
                    required
                    error={formikProps.touched.organizations && Boolean(errors.organizations)}
                    helperText={formikProps.touched.organizations && errors.organizations}
                    onChange={(event, values2, reason, detail) => {
                      tapOrganization(values2)
                      if (values2) arrayHelper.push(values2.id)
                    }}
                    onBlur={formikProps.handleBlur}
                    inputTextProps={{
                      onChange: (event) => {
                        onSearchOrganization$?.next(event.target.value)
                      }
                    }}
                  />
                  {values.organizations.map((org, index) => {
                    return (
                      <div key={org + index} className={'hidden'}>
                        <Field name={`organizations.${index}`} />
                      </div>
                    )
                  })}
                  <div className={'mt-2'}>
                    {selectedOrganizations.map((org, index) => {
                      return (
                        <Chip
                          className={'mr-4'}
                          key={org.id + '__' + index}
                          size={'small'}
                          label={org.displayValue}
                          onDelete={() => {
                            const id = org?.id
                            arrayHelper.remove(index)
                            const updatedDivision = divisionList.filter((divis) => divis?.organization?.id !== id)
                            const userDivisionUpdated = _.intersection(values?.userDivisions, updatedDivision?.map(r => r?.id))
                            formikProps.setValues({
                              ...values,
                              userDivisions: userDivisionUpdated,
                              organizations: values.organizations.filter((orgId) => org.id !== orgId)
                            })
                            // @ts-ignore
                            tapOrganization(values.organizations.filter((orgId) => org.id !== orgId))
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
        <Grid item xs={12}>
          <FieldArray
            name={'userDivisions'}
            render={(arrayHelper) => {
              return (
                <div>
                  <AutocompleteBoxed
                    id={'userDivisions'}
                    name={'userDivisions'}
                    options={divisionOptions}
                    label={'Divisi'}
                    placeholder={'Cari berdasarkan nama organisasi'}
                    disabled={loadingDivision || (values.organizations?.length || 0) === 0}
                    loading={loadingDivision}
                    clearOnBlur={true}
                    clearOnEscape={true}
                    error={formikProps.touched.userDivisions && Boolean(errors.userDivisions)}
                    helperText={formikProps.touched.userDivisions && errors.userDivisions}
                    // required
                    onChange={(event, values2, reason, detail) => {
                      if (values2) {
                        if (values?.userDivisions?.includes(values2.id) === false) {
                          arrayHelper.push(values2.id)
                        }
                      }
                    }}
                    onBlur={formikProps.handleBlur}
                  />
                  {values.userDivisions.map((userDivision, index) => {
                    return (
                      <div key={userDivision + index} className={'hidden'}>
                        <Field name={`userDivisions.${index}`} />
                      </div>
                    )
                  })}
                  <div className={'mt-0'}>
                    {selectedDivisions?.sort().map((divis, index) => {
                      return (
                        <Chip
                          className={'mr-4 mt-2'}
                          key={divis.id + '__' + index}
                          size={'small'}
                          label={divis.displayValue}
                          onDelete={() => {
                            deleteChip(divis.id)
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
    </div>
  )
}

export default Workspace