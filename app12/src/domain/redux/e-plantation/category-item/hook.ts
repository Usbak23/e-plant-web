import { CategoryItemTakeCare, CategoryItemType } from "@app/model/CategoryItem"
import { OptionProps } from "@app/model/Base";
import { useEffect, useState } from 'react'
import events from '@domain/redux/events'
import { AxiosResponse } from 'axios'
import { HTTPErrorType, RESTAPIResponse } from '@app/model/ResponseType'

export const categoryListToOptionProps = (categoryList: CategoryItemType[]): OptionProps<string, string, any>[] => {
  return categoryList.map((category) => ({
    id: category.id,
    value: category.id,
    displayValue: category.name
  }))
}

export const useCategoryList = () => {
  const [loaded, setLoaded] = useState(false)
  const [categories, setCategories] = useState<CategoryItemType[]>([])
  useEffect(() => {
    if (!loaded) {
      events.ePlantation.categoryItem.getCategoryItemList({}).unwrap()
        .then((resp: AxiosResponse<RESTAPIResponse<CategoryItemType[], HTTPErrorType>>) => {
          setCategories(resp.data?.response || [])
          setLoaded(true)
        }).catch((e) => {
          setLoaded(true)
        })
    }
  }, [])
  return categories
}

export const useCategoryOptions = (filterBy?: string | undefined ) => {
  let categories = useCategoryList()
  if (!!filterBy) {
    categories = categories.filter(c =>  c.name?.toLowerCase()?.includes(filterBy?.toLowerCase()))
  }
  return categoryListToOptionProps(categories)
}

export const useCategoryItemTakeCareOPtions = (): OptionProps<CategoryItemTakeCare, CategoryItemTakeCare, CategoryItemTakeCare>[] => {
  return [
    { id: 'Kendaraan', value: 'Kendaraan', displayValue: 'Kendaraan' },
    { id: 'Peralatan', value: 'Peralatan', displayValue: 'Peralatan' },
    { id: 'Perlengkapan', value: 'Perlengkapan', displayValue: 'Perlengkapan' },
  ]
}


