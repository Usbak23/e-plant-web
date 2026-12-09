import React, {Fragment, useEffect} from 'react'
import {Grid} from '@mui/material'
import {Field, FieldArray, FormikProps} from 'formik'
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
import uniq from 'lodash/uniq'
import intersection from 'lodash/intersection'
import {useRoleInEmployeeOptions} from '@domain/redux/user/role/hook'
import {employeeListToOptionProps} from '@domain/redux/e-plantation/employee/hook'
import {EmployeeType, FilterEmployeeType} from '@app/model/Employee'

const GeneralFilterEmployee: React.FC<{formik: FormikProps<FilterEmployeeType>}> = ({formik}) => {
  const {values, errors, ...formikProps} = formik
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
      formik?.setFieldValue('tmpListDivUniq', uniq(divisionList?.filter(r => values?.divisions?.find((res: string) => res === r?.id))?.map(r => r?.organization?.id)))
    }
  }, [tappedOrganization])

  const organizationList = useOrganizationList({type: "all"})
  const organizationOptions = organizationListToOptionProps(organizationList)
  const selectedOrganizations = organizationOptions.filter((org) => values.organizations.includes(org.id))
  const loadingGetEmployeeList = useSelector((state: RootState) => state.ePlantation.employee.employeesList.loading)
  const loadingDivision = useSelector((state: RootState) => state.ePlantation.division.divisionsList.loading)
  const [divisionList, setDivisionList] = React.useState<DivisionType[]>([])
  const [empList, setEmpList] = React.useState<EmployeeType[]>([])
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
    })
  }, [values.organizations])
  useEffect(() => {
    formik?.setFieldValue('tmpListDivUniq', uniq(divisionList?.filter(r => values?.divisions?.find((res: string) => res === r?.id))?.map(r => r?.organization?.id)))
    const promises = []
    for (const div of values?.divisions) {
      promises?.push(
        events?.ePlantation?.employee?.getEmployeeList({division: div})?.unwrap()
      )
    }
    Promise?.all(promises)?.then((value) => {
      const merged = value?.flatMap((v) => v?.data?.response || [])
      setEmpList(merged)
    })?.catch((e) => {
    })
  }, [values?.divisions])

  const divisionOptions = divisionListToOptionProps(divisionList)
  const selectedDivisions = divisionOptions.filter((division) => values.divisions.includes(division.id))
  function deleteChip(selected: string) {
    const data = selectedDivisions?.filter(res => res.id !== selected)?.map(r => r.id)
    formikProps.setFieldValue("divisions", data)
  }

  const employeeOptions = employeeListToOptionProps(empList)
  const selectedEmployeeOptions = employeeOptions?.filter((e) => values?.userIds?.includes(e?.id))
  function deleteEmpChip(selected: string) {
    const data = selectedEmployeeOptions?.filter(res => res.id !== selected)?.map(r => r.id)
    formikProps.setFieldValue("userIds", data)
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
                    label={'Pilih Organisasi'}
                    placeholder={'Cari Organisasi'}
                    disabled={loadingOrganization}
                    loading={loadingOrganization}
                    clearOnBlur={true}
                    clearOnEscape={true}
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
                  {values.organizations.map((org: any, index: any) => {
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
                            const id = org?.id as string;
                            arrayHelper.remove(index)
                            const updatedDivision = divisionList.filter((divis) => divis?.organization?.id !== id)
                            // console.log(updatedDivision, '<<<updatedDivision')
                            const orgDivisionUpdated = intersection(values?.divisions, updatedDivision?.map(r => r?.id))
                            // console.log(orgDivisionUpdated, '<<<userDivision')
                            // console.log(orgDivisionUpdated, '<<<orgDivisionUpdated')
                            // const updatedUser = empList?.filter((emp) => emp?.userDivisions?.filter((e) => e?.division?.organization?.id !== id))?.map((e) => e?.id)
                            // console.log(updatedUser, '<<<updatedUser')
                            // const updatedUser = empList?.map((emp) => emp?.organization?.split(',')?.filter((e) => !id.includes(e)))?.map((e) => e?.join(','))

                            // const orgUserUpdated = intersection(values?.organizations, updatedDivision)
                            // console.log(orgUserUpdated, '<<<orgUserUpdated')
                            formikProps.setValues({
                              ...values,
                              divisions: orgDivisionUpdated,
                              organizations: values.organizations.filter((orgId: string) => org.id !== orgId)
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
            name={'divisions'}
            render={(arrayHelper) => {
              return (
                <div>
                  <AutocompleteBoxed
                    id={'divisions'}
                    name={'divisions'}
                    options={divisionOptions}
                    label={'Pilih Divisi'}
                    placeholder={'Cari Divisi'}
                    disabled={loadingDivision || (values.organizations?.length || 0) === 0}
                    loading={loadingDivision}
                    clearOnBlur={true}
                    clearOnEscape={true}
                    onChange={(event, values2, reason, detail) => {
                      if (values2) {
                        if (values?.divisions?.includes(values2.id) === false) {
                          arrayHelper.push(values2.id)
                        }
                      }
                    }}
                    onBlur={formikProps.handleBlur}
                  />
                  {values.divisions.map((div: any, index: any) => {
                    return (
                      <div key={div + index} className={'hidden'}>
                        <Field name={`divisions.${index}`} />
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
        <Grid item xs={12}>
          <FieldArray
            name={'userIds'}
            render={(arrayHelper) => {
              return (
                <Fragment>
                  <AutocompleteBoxed
                    id={'userIds'}
                    name={'userIds'}
                    label={'Pilih Nama Karyawan'}
                    disabled={loadingGetEmployeeList || (values?.divisions?.length || 0) === 0}
                    placeholder={'Cari Nama Karyawan'}
                    options={employeeOptions}
                    loading={loadingGetEmployeeList}
                    clearOnBlur={true}
                    clearOnEscape={true}
                    onChange={(event, values2, reason, detail) => {
                      if (values2) {
                        if (values?.userIds?.includes(values2?.id) === false) {
                          arrayHelper?.push(values2?.id)
                        }
                      }
                    }}
                    onBlur={formikProps?.handleBlur}
                  />
                  {values?.userIds?.map((ass: any, index: any) => {
                    return (
                      <div key={ass + index} className={'hidden'}>
                        <Field name={`ass?.${index}`} />
                      </div>
                    )
                  })}
                  <div className={'mt-0'}>
                    {
                      selectedEmployeeOptions?.sort()?.map((ass, index) => {
                        return (
                          <Chip
                            className='mr-4 mt-2'
                            key={ass?.id + '__' + index}
                            size={'small'}
                            label={ass?.displayValue}
                            onDelete={() => {
                              deleteEmpChip(ass?.id)
                            }}
                          />
                        )
                      })
                    }
                  </div>
                </Fragment>
              )
            }}
          />
        </Grid>
      </Grid>
    </div>
  )
}

export default GeneralFilterEmployee