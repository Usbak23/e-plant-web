import React, { Fragment, useEffect } from 'react'
import Grid from '@mui/material/Grid'
import { Field, FieldArray, FormikProps } from 'formik'
import AutocompleteBoxed from '@components/autocomplete-boxed'
import { useSelector } from 'react-redux'
import { RootState } from '@domain/redux/store'
import { Subject } from 'rxjs'
import { debounceTime, distinctUntilChanged } from 'rxjs/operators'
import events from '@domain/redux/events'
import { organizationListToOptionProps, useOrganizationList } from '@domain/redux/e-plantation/organization/hook'
import { OptionProps } from '@app/model/Base'
import Chip from '@mui/material/Chip'
import { divisionListToOptionProps } from '@domain/redux/e-plantation/division/hook'
import { DivisionType } from '@app/model/Division'
import {BlockType, FilterBlockType} from '@app/model/Block'
import uniq from 'lodash/uniq'
import intersection  from 'lodash/intersection'
import { useRoleInEmployeeOptions } from '@domain/redux/user/role/hook'
import { useBlockListToOptionProps } from '@domain/redux/e-plantation/block/hook'

const GeneralFilterBlock: React.FC<{ formik: FormikProps<FilterBlockType> }> = ({ formik }) => {
    const { values, errors, ...formikProps } = formik
    const loadingOrganization = useSelector((state: RootState) => state.ePlantation.organization.organizationsList.loading)
    const [organizationQueryDebounced, setOrganizationQueryDebounced] = React.useState<string | null>(null)
    const [onSearchOrganization$, setOnSearchOrganization$] = React.useState<Subject<string> | null>(() => new Subject<string>())
    const [tappedOrganization, tapOrganization] = React.useState<OptionProps | null>(null)
    const orgIds = (params: any) => {
      const data = Object.values(params)
      return data.join(',')
    }
    //@ts-ignore
    const roleOptions = useRoleInEmployeeOptions({ organizationId: orgIds(values.tmpListDivUniq?.length > 0 ? values?.tmpListDivUniq : values?.organizations) })
  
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
      events.ePlantation.organization.getOrganizationList({ name: organizationQueryDebounced || '' })
    }, [organizationQueryDebounced])
  
    const [tmpOrg, setTmpOrg] = React.useState<any>()
  
    useEffect(() => {
      setTmpOrg(values)
    }, [])
  
    useEffect(() => {
      if (values && tmpOrg) {
        //@ts-ignore
        if (roleOptions?.find(r => r?.id === values?.roleId && values?.organizations?.find(res => res === r?.org?.id))) {
          formik?.setFieldValue('roleId', tmpOrg?.roleId)
        } else {
          formik?.setFieldValue('roleId', '')
        }
        formik?.setFieldValue('tmpListDivUniq', uniq(divisionList?.filter(r => values?.divisions?.find((res: string) => res === r?.id))?.map(r => r?.organization?.id)))
      }
    }, [tappedOrganization])
  
    const organizationList = useOrganizationList({ type: "all" })
    const organizationOptions = organizationListToOptionProps(organizationList)
    const selectedOrganizations = organizationOptions.filter((org) => values.organizations.includes(org.id))
    const loadingDivision = useSelector((state: RootState) => state.ePlantation.division.divisionsList.loading)
    const loadingBlock = useSelector((state: RootState) => state?.ePlantation?.block?.blocksList?.loading)
    const [divisionList, setDivisionList] = React.useState<DivisionType[]>([])
    const [blockList, setBlockList] = React.useState<BlockType[]>([])

    useEffect(() => {
      const promises = []
      for (const org of values.organizations) {
        promises.push(
          events.ePlantation.division.getDivisionList({ organization: org, type: "all" }).unwrap()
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
      formik?.setFieldValue('tmpListDivUniq', uniq(divisionList?.filter(r => values?.divisions?.find((res: string) => res === r?.id))?.map(r => r?.organization?.id)))

      const promises = []
      for (const div of values?.divisions) { 
        promises?.push(
          events?.ePlantation?.block?.getBlockList({division: div})?.unwrap()
        )
      }
      Promise?.all(promises)?.then((val) => { 
        const merged = val?.flatMap((v) => v?.data?.response || [])
        setBlockList(merged)
      })?.catch((e) => { 
      })
    }, [values?.divisions])
  
    const divisionOptions = divisionListToOptionProps(divisionList)
    const selectedDivisions = divisionOptions.filter((division) => values.divisions.includes(division.id))
    function deleteChip(selected: string) {
      const data = selectedDivisions?.filter(res => res.id !== selected)?.map(r => r.id)
      formikProps.setFieldValue("divisions", data)
    }
    const blockOptions = useBlockListToOptionProps({blocks: blockList})
    const selectedBlocks = blockOptions?.filter((blck) => values?.blocks?.includes(blck?.id))
    
    function deleteChipBlock(selected: string) { 
      const data = selectedBlocks?.filter((res) => res?.id !== selected)?.map(r => r?.id)
      formikProps?.setFieldValue("blocks", data)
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
                              const orgDivisionUpdated = intersection(values?.divisions, updatedDivision?.map(r => r?.id))
                              formikProps.setValues({
                                ...values,
                                divisions: orgDivisionUpdated,
                                organizations: values.organizations.filter((orgId: string) => org.id !== orgId)
                              })
                              //@ts-ignore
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
                name={'blocks'}
                render={(arrayHelper) => { 
                    return (
                        <Fragment>
                            <AutocompleteBoxed 
                                id={'blocks'}
                                name={'blocks'}
                                disabled={ loadingBlock ||(values?.divisions?.length || 0) === 0}
                                loading={loadingBlock}
                                // @ts-ignore
                                options={blockOptions}
                                label={'Pilih Blok'}
                                placeholder={'Cari Blok'}
                                clearOnBlur={true}
                                clearOnEscape={true}
                                onChange={(event, values2, reason, detail) => { 
                                  if (values2) { 
                                    if(values?.blocks?.includes(values2?.id) === false) { 
                                      arrayHelper?.push(values2?.id)
                                    }
                                  }
                                }}
                                onBlur={formikProps?.handleBlur}
                            />
                            {
                              values?.blocks?.map((blck: any, index: any) => { 
                                return (
                                  <div key={blck + index} className={'hidden'}>
                                    <Field name={`blck?.${index}`} />
                                  </div>
                                )
                              })
                            }
                            <div className='mt-0'>
                              {
                                selectedBlocks?.sort()?.map((blc, index) => { 
                                  return (
                                    <Chip 
                                      className='mr-4 mt-2'
                                      key={blc?.id + '__' + index}
                                      size={'small'}
                                      label={blc?.displayValue}
                                      onDelete={() => { 
                                        deleteChipBlock(blc?.id)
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
  
  export default GeneralFilterBlock