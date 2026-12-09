import React, {Fragment, useEffect} from 'react'
import {Field, FieldArray, FormikProps} from 'formik'
import AutocompleteBoxed from '@components/autocomplete-boxed'
import {Grid} from '@mui/material'
import {useSelector} from 'react-redux'
import {RootState} from '@domain/redux/store'
import {Subject} from 'rxjs'
import {debounceTime, distinctUntilChanged} from 'rxjs/operators'
import events from '@domain/redux/events'
import {organizationListToOptionProps, useOrganizationList} from '@domain/redux/e-plantation/organization/hook'
import {OptionProps} from '@app/model/Base'
import Chip from '@mui/material/Chip'
import {divisionListToOptionProps} from '@domain/redux/e-plantation/division/hook'
import {DivisionType, FilterDivType} from '@app/model/Division'
import uniq from 'lodash/uniq'
import intersection from 'lodash/intersection'
import {useRoleInEmployeeOptions} from '@domain/redux/user/role/hook'
import {employeeListToOptionProps} from '@domain/redux/e-plantation/employee/hook'
import {EmployeeType} from '@app/model/Employee'

const General: React.FC<{formik: FormikProps<FilterDivType>}> = ({formik}) => {
  const {values, errors, ...formikProps} = formik
  const loadingOrganization = useSelector((state: RootState) => state.ePlantation.organization.organizationsList.loading)
  const [organizationQueryDebounced, setOrganizationQueryDebounced] = React.useState<string | null>(null)
  const [onSearchOrganization$, setOnSearchOrganization$] = React.useState<Subject<string> | null>(() => new Subject<string>())
  const [tappedOrganization, tapOrganization] = React.useState<OptionProps | null>(null)
  // this function for get organization on string data type
  const orgIds = (params: any) => {
    const data = Object.values(params)
    return data.join(',')
  }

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

  const organizationList = useOrganizationList({type: "all"})
  const organizationOptions = organizationListToOptionProps(organizationList)
  const selectedOrganizations = organizationOptions.filter((org) => values.organizations.includes(org.id))
  const loadingDivision = useSelector((state: RootState) => state.ePlantation.division.divisionsList.loading)
  const loadingAssDiv = useSelector((state: RootState) => state?.ePlantation?.employee?.employeesList?.loading)
  const [divisionList, setDivisionList] = React.useState<DivisionType[]>([])
  const [assistDivList, setAssistDivList] = React.useState<EmployeeType[]>([])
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
    const promises = []
    for (const div of values?.divisions) {
      promises?.push(
        events?.ePlantation?.employee?.getEmployeeList({division: div})?.unwrap()
      )
    }
    Promise?.all(promises)?.then((value) => {
      const merged = value?.flatMap((val) => val?.data?.response || [])
      // only unique value in other ways avoid redundant data due to proses merge array
      const uniqueArray = [...new Map(merged?.map((item) => [item['id'], item])).values()]
      setAssistDivList(uniqueArray)
    }).catch((e) => {
    })
  }, [values?.divisions])


  useEffect(() => {
    formik?.setFieldValue('tmpListAsstDivUniq', uniq(assistDivList?.filter(ass => values?.assistantDivisions?.find((res: string) => res === ass?.id))?.map(r => console.log())))
  }, [values?.assistantDivisions])

  const divisionOptions = divisionListToOptionProps(divisionList)
  const assDivOptions = employeeListToOptionProps(assistDivList)
  const selectedDivisions = divisionOptions?.filter((div) => values?.divisions?.includes(div?.id))
  const selectedAssDivs = assDivOptions?.filter((ass) => values?.assistantDivisions?.includes(ass?.id))

  function deleteChip(selected: string) {
    const data = selectedDivisions?.filter(res => res.id !== selected)?.map(r => r.id)
    // @ts-ignore
    const selectedData = assDivOptions?.filter((e) => e?.userDivisions?.filter((e) => e?.divi))
    formikProps.setFieldValue("divisions", data)
  }

  function deleteChipAssDiv(selected: string) {
    const data = selectedAssDivs?.filter((res) => res?.id !== selected)?.map(r => r?.id)
    formikProps?.setFieldValue("assistantDivisions", data)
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
                            const id = org?.id
                            arrayHelper.remove(index)
                            const updatedDivision = divisionList.filter((divis) => divis?.organization?.id !== id)
                            const userDivisionUpdated = intersection(values?.divisions, updatedDivision?.map(r => r?.id))
                            const updatedAssDivision = assistDivList?.filter((ass) => ass?.userDivisions?.filter((use) => use?.division?.organization?.id === id))
                            // @ts-ignore
                            const selectedUser = selectedDivisions?.filter((e) => e?.userDivisions?.filter((e) => e?.division?.id !== id))
                            const assDivisionByOrg = intersection(values?.assistantDivisions, updatedAssDivision?.map(r => r?.id))
                            formikProps.setValues({
                              ...values,
                              divisions: userDivisionUpdated,
                              organizations: values.organizations.filter((orgId: string) => org.id !== orgId),
                              assistantDivisions: selectedUser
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
                            const data = selectedDivisions?.filter(res => res.id !== divis?.id)?.map(r => r.id)
                            // @ts-ignore
                            const selectedData = assDivOptions?.filter((e) => e?.userDivisions?.filter((e) => e?.divi))
                            // @ts-ignore
                            const filteredArrayAssDivi = assistDivList?.filter((element) => element?.userDivisions?.some((subElement) => subElement?.division?.id !== divis?.id))?.map((element) => {
                              // @ts-ignore
                              const n = Object.assign({}, element, {'userDivisions': element.userDivisions.filter((division) => division?.id !== divis?.id)})
                              return n
                            })
                            const updatedAssDivision = intersection(values.assistantDivisions, filteredArrayAssDivi?.map((r) => r?.id))
                            formikProps.setFieldValue("divisions", data)
                            formikProps.setFieldValue('assistantDivisions', updatedAssDivision)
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
            name={'assistantDivisions'}
            render={(arrayHelper) => {
              return (
                <Fragment>
                  <AutocompleteBoxed
                    id={'assistantDivisions'}
                    name={'assistantDivisions'}
                    label={'Pilih Asisten Divisi'}
                    disabled={loadingAssDiv || (values?.divisions?.length || 0) === 0}
                    placeholder={'Cari Asisten Divisi'}
                    options={assDivOptions}
                    loading={loadingAssDiv}
                    clearOnBlur={true}
                    clearOnEscape={true}
                    onChange={(event, values2, reason, detail) => {
                      if (values2) {
                        if (values?.assistantDivisions?.includes(values2?.id) === false) {
                          arrayHelper?.push(values2?.id)
                        }
                      }
                    }}
                    onBlur={formikProps?.handleBlur}
                  />
                  {values?.assistantDivisions?.map((ass: any, index: any) => {
                    return (
                      <div key={ass + index} className={'hidden'}>
                        <Field name={`ass?.${index}`} />
                      </div>
                    )
                  })}
                  <div className={'mt-0'}>
                    {
                      selectedAssDivs?.sort()?.map((ass, index) => {
                        return (
                          <Chip
                            className='mr-4 mt-2'
                            key={ass?.id + '__' + index}
                            size={'small'}
                            label={ass?.displayValue}
                            onDelete={() => {
                              deleteChipAssDiv(ass?.id)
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

export default General