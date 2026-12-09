import React, { useEffect } from 'react'
import { Grid } from '@mui/material'
import { Field, FieldArray, FormikProps } from 'formik'
import AutocompleteBoxed from '@components/autocomplete-boxed'
import { useSelector } from 'react-redux'
import { RootState } from '@domain/redux/store'
import { Subject } from 'rxjs'
import { OptionProps } from '@app/model/Base'
import Chip from '@mui/material/Chip'
import { FilterSubActivityType, SubActivityType } from '@app/model/SubActivity'
import * as _ from 'lodash'
import { useRoleCategoryOptions } from '@domain/redux/e-plantation/master/hook'
import events from '@domain/redux/events'
import { subActivityListToOptionProps, subActivityListTopOptionPropsByCategory } from '@domain/redux/e-plantation/sub-activity/hook'

const General: React.FC<{ formik: FormikProps<FilterSubActivityType> }> = ({ formik }) => {
    const { values, errors, ...formikProps } = formik
    const loadingSubActivity = useSelector((state: RootState) => state?.ePlantation?.subActivity?.subActivityList?.loading)
    const roleCategoryOptions = useRoleCategoryOptions()
    const [onSearchOrganization$, setOnSearchOrganization$] = React.useState<Subject<string> | null>(() => new Subject<string>())
    const [tappedTypeCategory, tapTypeCategory] = React.useState<OptionProps | null>(null)
    const [subActivityList, setSubActivityList] = React.useState<SubActivityType[]>([])
    const subCategoryOptions = subActivityListTopOptionPropsByCategory(subActivityList)
    const selectedSubCategories = subCategoryOptions?.filter((sub) => values.subCategory?.includes(sub?.id))
    function deleteChip(selected: string) {
        const data = selectedSubCategories?.filter(res => res.id !== selected)?.map(r => r.id)
        formikProps.setFieldValue("subCategory", data)
    }

    useEffect(() => {
        const promises = []
        for (const ctgry of values.category) {
            promises?.push(
                events?.ePlantation?.subActivity?.getSubActivityList({})?.then((e) => {
                    const data = e?.payload?.data?.response?.filter((e: any) => e?.category === ctgry)
                    return [...data]
                })
            )
        }
        Promise.all(promises)?.then((val) => {
            const merged = val?.flatMap((e) => e || [])
            setSubActivityList(merged)
        })
    }, [values?.category])


    return (
        <div className={'my-8'}>
            <Grid container spacing={3}>
                <Grid item xs={12}>
                    <FieldArray
                        name={'category'}
                        render={(arrayHelper) => {
                            return (
                                <div>
                                    <AutocompleteBoxed
                                        id={'category'}
                                        name={'category'}
                                        options={roleCategoryOptions}
                                        label={'Kategori'}
                                        placeholder={'Pilih Kategori'}
                                        disabled={loadingSubActivity}
                                        loading={loadingSubActivity}
                                        clearOnBlur={true}
                                        clearOnEscape={true}
                                        onChange={(event, values2, reason, detail) => {
                                            tapTypeCategory(values2)
                                            if (values2) arrayHelper.push(values2.id)
                                        }}
                                        onBlur={formikProps.handleBlur}
                                        inputTextProps={{
                                            onChange: (event) => {
                                                onSearchOrganization$?.next(event.target.value)
                                            }
                                        }}
                                    />
                                    {
                                        values?.category?.map((category: any, index: any) => {
                                            return (
                                                <div key={category + index} className={'hidden'}>
                                                    <Field name={`category.${index}`} />
                                                </div>
                                            )
                                        })
                                    }
                                    <div className='mt-0'>
                                        {
                                            roleCategoryOptions?.filter((ctg) => values?.category?.includes(ctg?.id))?.map((category, index) => {
                                                return (
                                                    <Chip
                                                        className='mr-4 mt-2'
                                                        key={category?.id + '__' + index}
                                                        size={'small'}
                                                        label={category?.displayValue}
                                                        onDelete={() => {
                                                            const id = category?.id
                                                            arrayHelper?.remove(index)
                                                            const selectedCategory = roleCategoryOptions?.filter((e) => values?.category?.includes(e?.id))
                                                            const data = selectedCategory?.filter(res => res?.id !== category?.id)?.map(r => r?.id)
                                                            const subCategories = subCategoryOptions
                                                            const updatedSubCategory = selectedSubCategories?.filter((ctg) => ctg?.categori !== id)?.map(r => r?.id)
                                                            formikProps?.setValues({
                                                                ...values,
                                                                category: data,
                                                                subCategory: updatedSubCategory
                                                            })
                                                            // tapTypeCategory(values.category?.filter((ctg) => ctg?.id !== ))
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
                <Grid item xs={12}>
                    <FieldArray
                        name={'subCategory'}
                        render={(arrayHelper) => {
                            return (
                                <div>
                                    <AutocompleteBoxed
                                        id={'subCategory'}
                                        name={'subCategory'}
                                        options={subCategoryOptions}
                                        label={'Nama Sub Aktivitas'}
                                        placeholder={'Pilih Nama Sub Aktivitas'}
                                        disabled={loadingSubActivity || (values.category?.length || 0) === 0}
                                        loading={loadingSubActivity}
                                        clearOnBlur={true}
                                        clearOnEscape={true}
                                        onChange={(event, values2, reason, detail) => {
                                            if (values2) {
                                                if (values?.subCategory?.includes(values2.id) === false) {
                                                    arrayHelper.push(values2.id)
                                                }
                                            }
                                        }}
                                        onBlur={formikProps.handleBlur}
                                    />
                                    {values.subCategory.map((sub: any, index: any) => {
                                        return (
                                            <div key={sub + index} className={'hidden'}>
                                                <Field name={`sub.${index}`} />
                                            </div>
                                        )
                                    })}
                                    <div className={'mt-0'}>
                                        {selectedSubCategories?.sort().map((category, index) => {
                                            return (
                                                <Chip
                                                    className={'mr-4 mt-2'}
                                                    key={category.id + '__' + index}
                                                    size={'small'}
                                                    label={category.displayValue}
                                                    onDelete={() => {
                                                        deleteChip(category.id)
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

export default General