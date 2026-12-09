import {SubActivityType} from '@app/model/SubActivity'
import {OptionProps} from '@app/model/Base'
import {useEffect, useState} from 'react'
import events from '@domain/redux/events'
import {AxiosResponse} from 'axios'
import {HTTPErrorType, RESTAPIResponse} from '@app/model/ResponseType'
import {useRouter} from 'next/router'

/**
 * @description convert SubActivityType[] to OptionProps[]
 * @returns {OptionProps[]}
 * @param {SubActivityType[]} SubActivityList
 */

export const subActivityListToOptionProps = (subActivityList: SubActivityType[]): OptionProps<string, string, any>[] => {
  return subActivityList.map((sub) => ({
    id: sub.id,
    value: sub.id,
    displayValue: sub.name
  }))
}

export const subActivityListTopOptionPropsByCategory = (subActivityList: SubActivityType[]): any[] => {
  return subActivityList?.map((sub) => ({
    id: sub?.id,
    value: sub?.id,
    displayValue: sub?.name,
    categori: sub?.category?.trim(),
  }))
}


export const subActyListWithCategoryNameOpionProps = (subActivityList: SubActivityType[]): any => {
  return subActivityList.map((sub) => ({
    id: sub.id,
    value: sub.id,
    displayValue: sub.name,
    accountNumber: sub.accountNumber
  }))
}


/**
 * @description get all SubActivityType[]
 * @returns {SubActivityType[]}
*/

export const useSubActivityList = () => {
  const [loaded, setLoaded] = useState(false)
  const [subActivies, setSubActivities] = useState<SubActivityType[]>([])
  useEffect(() => {
    if (!loaded) {
      events.ePlantation.subActivity.getSubActivityList({}).unwrap()
        .then((resp: AxiosResponse<RESTAPIResponse<SubActivityType[], HTTPErrorType>>) => {
          setSubActivities(resp?.data?.response || [])
          setLoaded(true)
        })
        .catch((e) => {
          setLoaded(true)
        })
    }
  }, [])
  return subActivies
}


/**
 * @description get all SubActivityType[] From NormDetail
 * @returns {SubActivityType[]}
*/



export const useSubActivityDetailNormList = () => {
  const router = useRouter()
  const query = router.query as {organizationId: string, year: string}
  const [loaded, setLoaded] = useState(false)
  const [subActivies, setSubActivities] = useState<SubActivityType[]>([])
  useEffect(() => {
    if (!loaded) {
      events.ePlantation.rkt.detailNorma({organizationId: query.organizationId, year: 2021}).unwrap()
        .then((resp) => {
          setSubActivities(resp.data?.response || [])
          setLoaded(true)
        })
        .catch((e) => {
          setLoaded(true)
        })
    }
  }, [])
  return subActivies
}

export const useSubActivityByNormaDetailOptions = () => {
  const subActivityOptions = useSubActivityDetailNormList()
  return subActivityOptions
}

/**
 * @description get all OptionProps of SubActivityType
 * @return {OptionProps[]} optionProps of SubActivityType
 */

export const useSubActivityOptions = () => {
  const subActivityOptions = useSubActivityList()
  return subActivityListToOptionProps(subActivityOptions)
}

export const useSubActivityWithCategoryOptions = () => {
  const subActivityOptions = useSubActivityList()
  return subActyListWithCategoryNameOpionProps(subActivityOptions)
}

export const useSubActivityByTakeCareOptions = () => {
  const subActivityOptions = useSubActivityList() || []
  return subActivityOptions?.filter((e) => e.category === 'Rawat')?.map((e) => {
    return {
      id: e.id || "",
      value: e.id || "",
      displayValue: e.name || ""
    }
  })
}

export const useSubActivityByHarvestOptions = () => {
  const subActivityOptions = useSubActivityList() || []
  return subActivityOptions?.filter((e) => e.category === 'Panen')?.map((e) => {
    return {
      id: e.id || "",
      value: e.id || "",
      displayValue: e.name || ""
    }
  })
}

export const useSubActivityOptionsByCategory = (category?: string): OptionProps<string, string, string>[] => {
  const categories = useSubActivityList()
  const [data, setData] = useState([])
  useEffect(() => {
    if (category && Array.isArray(categories)) {
      const data = categories.filter(e => e?.category === category)?.map(e => ({
        id: e.id || "",
        value: e.id || "",
        displayValue: e.name || ""
      }))
    }
    setData(data)
  }, [category])

  return data || []
}


export const useSubActivityOptionsByCategory2 = (category: string): OptionProps<string, string, string>[] => {
  const categories = useSubActivityList()
  if (category && Array.isArray(categories)) {
    return categories?.filter((c) => c?.category === category)?.map((e) => ({
      id: e?.id || '',
      value: e?.id || '',
      displayValue: e?.name || ''
    }))
  } else {
    return []
  }
}