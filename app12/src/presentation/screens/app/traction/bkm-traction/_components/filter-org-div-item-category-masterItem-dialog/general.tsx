import React, { Fragment, useEffect, useState } from 'react'
import { Field, FieldArray, FormikProps } from 'formik'
import AutocompleteBoxed from '@app/presentation/components/autocomplete-boxed'
import { FilterBKMTractionType } from '@app/model/ItemCheckup'
import { useSelector } from 'react-redux'
import { RootState } from '@domain/redux/store'
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs'
import { OptionProps } from '@app/model/Base'
import { Chip, Grid } from '@mui/material'
import events from '@domain/redux/events'
import { organizationListToOptionProps, useOrganizationList } from '@domain/redux/e-plantation/organization/hook'
import { DivisionType } from '@app/model/Division'
import { divisionListToOptionProps } from '@domain/redux/e-plantation/division/hook'
import { intersection } from 'lodash'
import { categoryListToOptionProps, useCategoryList, useCategoryOptions } from '@domain/redux/e-plantation/category-item/hook'
import { masterItemListToOptionProps, useMasterItemList } from '@domain/redux/e-plantation/master-item/hook'
import { itemListToOptionProps, useItemList } from '@domain/redux/e-plantation/item/hook'


const General: React.FC<{ formik: FormikProps<FilterBKMTractionType> }> = ({ formik }) => {
  const { values, errors, ...formikProps } = formik
  const [organizationQueryDebounced, setOrganizationQueryDebounced] = useState<string | null>(null)
  const [onSearchOrganization$, setOnSearchOrganization$] = useState<Subject<string> | null>(() => new Subject<string>())
  const [tappedOrganization, setTappedOrganization] = useState<OptionProps | null>(null)
  const [divisionList, setDivisionList] = useState<DivisionType[]>([])
  const [categoryItemQueryDebounced, setCategoryItemDebounce] = useState<string | null>(null)
  const [tappedCategoryItem, setTappedCategoryItem] = useState<OptionProps | null>(null)
  const [onSearchCategoryItem$, setOnSearchCategoryItem$] = useState<Subject<string> | null>(() => new Subject<string>())
  //  this code provide for temporary solution not depending with categoryItem should be changed and request response from server
  const [MasterItemQueryDebounced, setMasterItemDebounce] = useState<string | null>(null)
  const [tappedMasterItem, setTappedMasterItem] = useState<OptionProps | null>(null)
  const [onSearchMasterItem$, setOnSearchMasterItem$] = useState<Subject<string> | null>(() => new Subject<string>())

  // this code provide for temporary solution not depending with masterItem and categoryItem should be change and request respons from server
  const [ItemQueryDebounced, setItemDebounce] = useState<string | null>(null)
  const [tappedItem, setTappedItem] = useState<OptionProps | null>(null)
  const [onSearchItem$, setOnSearchItem$] = useState<Subject<string> | null>(() => new Subject<string>())


  const loadingOrganizations = useSelector((state: RootState) => state?.ePlantation?.organization?.organizationsList?.loading)
  const loadingDivision = useSelector((state: RootState) => state?.ePlantation?.division?.divisionsList?.loading)
  const categoryItemOptions = useSelector((state: RootState) => state?.ePlantation?.categoryItem?.categoryItemList?.loading)
  const masterItemListLoading = useSelector((state: RootState) => state?.ePlantation?.masterItem?.masterItemList?.loading)
  const itemLoading = useSelector((state: RootState) => state?.ePlantation?.item?.itemList?.loading)
  const organizationList = useOrganizationList({ type: 'all' })
  const organizationOptions = organizationListToOptionProps(organizationList)
  const loadingCategoryItem = useSelector((state: RootState) => state?.ePlantation?.categoryItem?.categoryItemList?.loading)
  const loadingMasterItem = useSelector((state: RootState) => state?.ePlantation?.masterItem?.masterItemList?.loading)
  const loadingItem = useSelector((state: RootState) => state?.ePlantation?.item?.itemList?.loading)
  // this code should be consider if has provide by server for request response
  const dataMasterItem = useSelector((state: RootState) => state?.ePlantation?.masterItem?.masterItemList?.data)


  const categoryOptions = useCategoryOptions("Kendaraan")
  const masterItemList = useMasterItemList().filter(e => values?.categoryItems?.includes(e.categoryItem?.id))
  const masterItemOptions = masterItemListToOptionProps(masterItemList)
  const itemList = useItemList().filter(e => values?.organizations?.includes(e?.organizationId || e?.organization?.id) && values?.masterItems?.includes(e?.itemMaster?.id))
  const itemOptions = itemListToOptionProps(itemList)
  const selectedCategoryItems = categoryOptions?.filter((categotyItem) => values.categoryItems.includes(categotyItem?.id))
  const selectedOrganizations = organizationOptions?.filter((org) => values?.organizations?.includes(org?.id))
  const selectedMasterItems = masterItemOptions?.filter((master) => values?.masterItems?.includes(master?.id))
  const selectedItems = itemOptions?.filter((item) => values?.items?.includes(item?.id))
  const divisionOptions = divisionListToOptionProps(divisionList)
  const selectedDivisions = divisionOptions?.filter((div) => values.divisions?.includes(div?.id))
  useEffect(() => {
    const subscription = onSearchOrganization$?.pipe(
      debounceTime(800),
      distinctUntilChanged(),
    ).subscribe(setOrganizationQueryDebounced)
    return () => {
      setOrganizationQueryDebounced(null)
      setOnSearchOrganization$(null)
      setTappedOrganization(null)
      subscription?.unsubscribe()
    }
  }, [])

  useEffect(() => {
    const subscription = onSearchCategoryItem$?.pipe(
      debounceTime(800),
      distinctUntilChanged(),
    ).subscribe(setCategoryItemDebounce)
    return () => {
      setCategoryItemDebounce(null)
      setOnSearchCategoryItem$(null)
      setTappedCategoryItem(null)
      subscription?.unsubscribe()
    }
  }, [])

  useEffect(() => {
    const subscription = onSearchMasterItem$?.pipe(
      debounceTime(800),
      distinctUntilChanged(),
    ).subscribe(setMasterItemDebounce)
    return () => {
      setMasterItemDebounce(null)
      setOnSearchMasterItem$(null)
      setTappedMasterItem(null)
      subscription?.unsubscribe()
    }
  }, [])

  useEffect(() => {
    const subscription = onSearchItem$?.pipe(
      debounceTime(800),
      distinctUntilChanged(),
    ).subscribe(setItemDebounce)
    return () => {
      setItemDebounce(null)
      setOnSearchItem$(null)
      setTappedItem(null)
      subscription?.unsubscribe()
    }
  }, [])

  useEffect(() => {
    // this code for deliver masterItem filter by categoryItem 
    // const promises = []
    for (const ctgryItem of values.categoryItems) {
      // console.log(ctgryItem, '<<<ctgryItem')
      // console.log(dataMasterItem?.filter((e) => e?.categoryItem?.id === ctgryItem))
      // promises.push(dataMasterItem?.filter((e) =))
      // promises.push(
      //   events?.ePlantation?.masterItem?.getMasterItemList({categoryItem: ctgryItem})?.unwrap()
      // )
    }
    // Promise.all(promises).then((value) => {
    //   console.log(value, '<<<value')
    //   const merged = value?.flatMap((val) => val)
    // })
  }, [])


  useEffect(() => {
    events?.ePlantation?.organization?.getOrganizationList({ name: organizationQueryDebounced || '' })
  }, [organizationQueryDebounced])

  useEffect(() => {
    const promises = []
    for (const org of values.organizations) {
      promises?.push(events?.ePlantation?.division?.getDivisionList({ organization: org, type: 'all' }).unwrap())
    }
    Promise.all(promises).then((value) => {
      const merged = value.flatMap((val) => val?.data?.response || [])
      setDivisionList(merged)
    }).catch((e) => {

    })
  }, [values.organizations])


  return (
    <div className='my-8'>
      <Grid container spacing={3}>
        <Grid item xs={12} md={12}>
          <FieldArray
            name='organizations'
            render={(arrayHelper) => {
              return (
                <div>
                  <AutocompleteBoxed
                    id={'organizations'}
                    name={'organizations'}
                    options={organizationOptions}
                    label='Pilih Organisasi'
                    placeholder='Cari Organisasi'
                    loading={loadingOrganizations}
                    clearOnBlur={true}
                    clearOnEscape={true}
                    onChange={(event, values2, reason, detail) => {
                      setTappedOrganization(values2)
                      if (values2) arrayHelper?.push(values2?.id)
                    }}
                    onBlur={formikProps?.handleBlur}
                    inputTextProps={{
                      onChange: (event) => {
                        onSearchOrganization$?.next(event?.target?.value)
                      }
                    }}
                  />
                  {
                    values?.organizations?.map((org: any, index: number) => {
                      return (
                        <div key={org + `--${index}`} className='hidden'>
                          <Field name={`organizations.${index}`} />
                        </div>
                      )
                    })
                  }
                  <div className='mt-2'>
                    {
                      selectedOrganizations?.map((org, index) => {
                        return (
                          <Chip
                            className='mr-4'
                            key={org?.id + `--${index}`}
                            size={'small'}
                            label={org.displayValue}
                            onDelete={() => {
                              const id = org?.id
                              const updateDivision = divisionList?.filter((div) => div?.organization?.id !== id)?.map(r => r?.id)
                              const interSectionDivision = intersection(values.divisions, updateDivision)
                              formikProps?.setValues({
                                ...values,
                                organizations: values?.organizations?.filter((orgId: string) => org?.id !== orgId),
                                divisions: interSectionDivision,
                              })
                              // @ts-ignore
                              setTappedOrganization(values?.organizations?.filter((orgId) => orgId !== org?.id))
                            }}

                          />
                        )
                      })
                    }
                  </div>
                </div>
              )
            }}
          />
        </Grid>
        <Grid item xs={12} md={12}>
          <FieldArray
            name='divisions'
            render={(arrayHelper) => {
              return (
                <div>
                  <AutocompleteBoxed
                    id={'divisions'}
                    name={'divisions'}
                    options={divisionOptions}
                    label={'Pilih Divisi'}
                    placeholder={'Cari Divisi'}
                    disabled={loadingDivision || (values.organizations.length || 0) === 0}
                    loading={loadingDivision}
                    clearOnBlur={true}
                    clearOnEscape={true}
                    onChange={(event, values2, reason, detail) => {
                      if (values2) {
                        if (values?.divisions?.includes(values2?.id) === false) {
                          arrayHelper.push(values2?.id)
                        }
                      }
                    }}
                    onBlur={formikProps?.handleBlur}
                  />
                  {
                    values?.divisions?.map((div: any, index: number) => {
                      return (
                        <div key={div + `--${index}`} className={'hidden'}>
                          <Field name={`divisions.${index}`} />
                        </div>
                      )
                    })
                  }
                  <div className={'mt-0'}>
                    {selectedDivisions?.sort().map((divis, index) => {
                      return (
                        <Chip
                          className={'mr-4 mt-2'}
                          key={divis.id + '__' + index}
                          size={'small'}
                          label={divis.displayValue}
                          onDelete={() => {
                            const id = divis?.id
                            formikProps?.setValues({
                              ...values,
                              divisions: selectedDivisions?.sort()?.filter((res) => res?.id !== id)?.map((r) => r?.id)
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
        <Grid item xs={12} md={12}>
          <FieldArray
            name={'categoryItems'}
            render={(arrayHelper) => {
              return (
                <div>
                  <AutocompleteBoxed
                    id={'categoryItems'}
                    name={'categoryItems'}
                    options={categoryOptions}
                    label='Kategori Item'
                    placeholder='Cari Kategori Item'
                    loading={loadingCategoryItem}
                    clearOnBlur={true}
                    clearOnEscape={true}
                    onChange={(event, values2) => {
                      setTappedCategoryItem(values2)
                      if (values2) {
                        arrayHelper?.push(values2?.id)
                      }
                    }}
                    onBlur={formikProps?.handleBlur}
                    inputTextProps={{
                      onChange: (event) => {
                        onSearchCategoryItem$?.next(event?.target?.value)
                      }
                    }}
                  />
                  {values.categoryItems.map((categoryItem: any, index: any) => {
                    return (
                      <div key={categoryItem + index} className={'hidden'}>
                        <Field name={`categoryItems.${index}`} />
                      </div>
                    )
                  })}
                  <div className={'mt-2'}>
                    {selectedCategoryItems.map((ctgry, index) => {
                      return (
                        <Chip
                          className={'mr-4'}
                          key={ctgry.id + '__' + index}
                          size={'small'}
                          label={ctgry.displayValue}
                          onDelete={() => {
                            const id = ctgry?.id
                            arrayHelper.remove(index)
                            formikProps?.setValues({
                              ...values,
                              categoryItems: values?.categoryItems?.filter((ctg: string) => ctg !== id)
                            })
                            setTappedCategoryItem(values?.categoryItems?.filter((ctg: any) => id !== ctg))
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
        <Grid item xs={12} md={12}>
          <FieldArray
            name={'masterItems'}
            render={(arrayHelper) => {
              return (
                <div>
                  <AutocompleteBoxed
                    id={'masterItems'}
                    name={'masterItems'}
                    options={masterItemOptions}
                    label='Master Item'
                    placeholder='Cari Master Item'
                    loading={loadingMasterItem}
                    clearOnBlur={true}
                    clearOnEscape={true}
                    onChange={(event, values2) => {
                      setTappedMasterItem(values2)
                      if (values2) {
                        arrayHelper?.push(values2?.id)
                      }
                    }}
                    onBlur={formikProps?.handleBlur}
                    inputTextProps={{
                      onChange: (event) => {
                        onSearchMasterItem$?.next(event?.target?.value)
                      }
                    }}
                  />
                  {values.masterItems.map((masterItem: any, index: any) => {
                    return (
                      <div key={masterItem + index} className={'hidden'}>
                        <Field name={`masterItems.${index}`} />
                      </div>
                    )
                  })}
                  <div className={'mt-2'}>
                    {selectedMasterItems.map((masterItem, index) => {
                      return (
                        <Chip
                          className={'mr-4'}
                          key={masterItem.id + '__' + index}
                          size={'small'}
                          label={masterItem.displayValue}
                          onDelete={() => {
                            const id = masterItem?.id
                            arrayHelper.remove(index)
                            formikProps?.setValues({
                              ...values,
                              masterItems: values?.masterItems?.filter((ctg: string) => ctg !== id)
                            })
                            setTappedMasterItem(values?.masterItems?.filter((ctg: any) => id !== ctg))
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
        <Grid item xs={12} md={12}>
          <FieldArray
            name={'items'}
            render={(arrayHelper) => {
              return (
                <div>
                  <AutocompleteBoxed
                    id={'items'}
                    name={'items'}
                    options={itemOptions}
                    label='Item'
                    placeholder='Cari Item'
                    loading={itemLoading}
                    clearOnBlur={true}
                    clearOnEscape={true}
                    onChange={(event, values2) => {
                      setTappedItem(values2)
                      if (values2) {
                        arrayHelper?.push(values2?.id)
                      }
                    }}
                    onBlur={formikProps?.handleBlur}
                    inputTextProps={{
                      onChange: (event) => {
                        onSearchItem$?.next(event?.target?.value)
                      }
                    }}
                  />
                  {values.items.map((item: any, index: any) => {
                    return (
                      <div key={item + index} className={'hidden'}>
                        <Field name={`items.${index}`} />
                      </div>
                    )
                  })}
                  <div className={'mt-2'}>
                    {selectedItems.map((item, index) => {
                      return (
                        <Chip
                          className={'mr-4'}
                          key={item.id + '__' + index}
                          size={'small'}
                          label={item.displayValue}
                          onDelete={() => {
                            const id = item?.id
                            arrayHelper.remove(index)
                            formikProps?.setValues({
                              ...values,
                              items: values?.items?.filter((item: string) => item !== id)
                            })
                            setTappedItem(values?.items?.filter((item: any) => id !== item))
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
    </div >
  )

}

export default General;