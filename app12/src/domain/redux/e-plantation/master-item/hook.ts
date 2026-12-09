import {OptionProps} from "@app/model/Base";
import {MasterItemListParams, MasterItemType} from "@app/model/MasterItem";
import {useEffect, useState} from 'react'
import events from '@domain/redux/events'
import {AxiosResponse} from 'axios'
import {HTTPErrorType, RESTAPIResponse} from '@app/model/ResponseType'
import * as _ from 'lodash'

export const masterItemListToOptionProps = (masterItemList: MasterItemType[]): OptionProps<string, string, any>[] => {
  return masterItemList.map((master) => ({
    id: master.id,
    value: master.id,
    displayValue: master.name
  }))
}

export const useMasterItemList = () => {
  const [loaded, setLoaded] = useState(false)
  const [masterItems, setMasterItems] = useState<MasterItemType[]>([])
  useEffect(() => {
    if (!loaded) {
      events.ePlantation.masterItem.getMasterItemList({}).unwrap()
        .then((resp: AxiosResponse<RESTAPIResponse<MasterItemType[], HTTPErrorType>>) => {
          setMasterItems(_.orderBy((resp.data?.response || []), [r => (r?.name || '').toLowerCase()], ['asc']) || [])
          setLoaded(true)
        }).catch((e) => {
          setLoaded(true)
        })
    }
  }, [])
  return masterItems
}

export const useMasterItemListWithParams = (args: MasterItemListParams): MasterItemType[] => {
  const [loaded, setLoaded] = useState(false)
  const [data, setData] = useState<MasterItemType[]>([])
  const [filteredData, setFilteredData] = useState<MasterItemType[]>([])
  const [prevArgs, setPrevArgs] = useState<MasterItemListParams | null>(null)
  useEffect(() => {
    // if (!loaded) {
    events.ePlantation.masterItem.getMasterItemList(args).unwrap()
      .then((resp: AxiosResponse<RESTAPIResponse<MasterItemType[], HTTPErrorType>>) => {
        setData(resp.data?.response || [])
        setFilteredData(resp.data?.response || [])
        setLoaded(true)
      })
      .catch((e) => {
        setLoaded(true)
      })
    // }
  }, [args.categoryId])

  useEffect(() => {
    if (!_.isEqual(args, prevArgs)) {
      const newData = data.filter((d) => {
        return (d?.categoryItem?.id === args?.categoryId)
      })
      setFilteredData(newData)
      setPrevArgs(args)
    }
  }, [args])

  return filteredData
}



export const useMasterItemWithParamsOptions = (args: MasterItemListParams): any[] => {
  const data = useMasterItemListWithParams(args)
  return masterItemListToOptionProps(data)
}

export const useMasterItemListById = (id: string) => {
  const [loaded, setLoaded] = useState(false)
  const [masterItems, setMasterItems] = useState<MasterItemType>()
  useEffect(() => {
    if (!loaded) {
      events.ePlantation.masterItem.getMasterItemDetail({id: id}).unwrap()
        .then((resp: AxiosResponse<RESTAPIResponse<MasterItemType, HTTPErrorType>>) => {
          setMasterItems(resp.data?.response || {})
          setLoaded(true)
        }).catch((e) => {
          setLoaded(true)
        })
    }
  }, [])
  return masterItems
}

export const useMasterItemOptions = () => {
  const masterItems = useMasterItemList()
  return masterItemListToOptionProps(masterItems)
}

export const useMasterItemOptionsByCategory = (category?: string): OptionProps<string, string, string>[] => {
  const categories = useMasterItemList()
  if (category && Array.isArray(categories)) {
    const data = categories.filter(e => e?.categoryItem?.id === category)?.map(e => ({
      id: e.id || "",
      value: e.id || "",
      displayValue: e.name || ""
    }))
    return data
  }
  return []
}
