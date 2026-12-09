import { useEffect, useState } from "react"
import events from "@domain/redux/events"
import { AxiosResponse } from 'axios'
import { HTTPErrorType, RESTAPIResponse } from '@app/model/ResponseType'
import { TPHListParams, TPHType } from "@app/model/TPH"
import { OptionProps } from '@app/model/Base'
import * as _ from 'lodash'


/**
 * @description get tph list
 * @param {TPHListParams} args
 * @return {TPHType} return its TPHType instance
 */

export const tphsListToOptionsProps = (tphList: TPHType[]): OptionProps<string, string, any>[] => {
  return tphList.map((e) => ({
    id: e.id,
    value: e.id,
    displayValue: e.name
  }))
}

export const useTPHList = (args: TPHListParams): TPHType[] => {
  const [loaded, setLoaded] = useState(false)
  const [data, setData] = useState<TPHType[]>([])
  const [filteredData, setFilteredData] = useState<TPHType[]>([])
  const [prevArgs, setPrevArgs] = useState<TPHListParams | null>(null)

  useEffect(() => {
    if (!loaded) {
      events.ePlantation.tph.getTHPList(args).unwrap()
        .then((resp: AxiosResponse<RESTAPIResponse<TPHType[], HTTPErrorType>>) => {
          setData(resp.data?.response || [])
          setFilteredData(resp.data?.response || [])
          setLoaded(true)
        })
        .catch((e) => {
          setLoaded(true)
        })
    }
  }, [args.block])

  useEffect(() => {
    if (!_.isEqual(args, prevArgs)) {
      const newData = data.filter((d) => {
        return (d?.block?.id === args?.block)
      })
      setFilteredData(newData)
      setPrevArgs(args)
    }
  }, [args])

  return filteredData
}

export const useTPHOptions = (args: TPHListParams): OptionProps[] => {
  const data = useTPHList(args)
  return tphsListToOptionsProps(data)
}